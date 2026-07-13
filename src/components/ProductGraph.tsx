import { useMemo, useState } from "react";
import type { GraphEdge, RelationshipIndex } from "../types";
import { navigate } from "../router";

interface Props {
  index: RelationshipIndex;
}

interface SimNode {
  id: string;
  label: string;
  external: boolean;
  // Position + velocity for the tiny force simulation.
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface SimEdge {
  source: string;
  target: string;
  edge: GraphEdge;
  has_constraints: boolean;
}

// Deterministic pseudo-random seeded by node id so initial positions don't shift across reloads.
function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 0xffffffff;
}

// Run a basic force-directed layout: pairwise repulsion + spring forces along edges + gentle
// gravity toward the canvas center. Settles in ~300 iterations for 37 nodes.
function simulate(nodes: SimNode[], edges: SimEdge[], W: number, H: number, iters = 320) {
  const cx = W / 2;
  const cy = H / 2;
  const REPEL = 12000; // node-pair repulsion strength
  const LINK = 0.04; // spring stiffness on edges
  const LINK_LEN = 140; // ideal edge length
  const GRAVITY = 0.012; // pull toward center
  const DAMP = 0.78; // velocity damping per iteration

  const byId = new Map<string, SimNode>();
  nodes.forEach((n) => byId.set(n.id, n));

  for (let iter = 0; iter < iters; iter++) {
    // Repulsion
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist2 = Math.max(dx * dx + dy * dy, 50);
        const force = REPEL / dist2;
        const dist = Math.sqrt(dist2);
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }
    // Spring on edges
    for (const e of edges) {
      const a = byId.get(e.source);
      const b = byId.get(e.target);
      if (!a || !b) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
      const force = LINK * (dist - LINK_LEN);
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      a.vx += fx;
      a.vy += fy;
      b.vx -= fx;
      b.vy -= fy;
    }
    // Gravity + integrate
    for (const n of nodes) {
      n.vx += (cx - n.x) * GRAVITY;
      n.vy += (cy - n.y) * GRAVITY;
      n.vx *= DAMP;
      n.vy *= DAMP;
      n.x += n.vx;
      n.y += n.vy;
      // Clamp to canvas bounds with margin.
      n.x = Math.max(40, Math.min(W - 40, n.x));
      n.y = Math.max(40, Math.min(H - 40, n.y));
    }
  }
}

export default function ProductGraph({ index }: Props) {
  const W = 900;
  const H = 560;

  // Compute the final layout once on mount. We seed positions deterministically.
  const layout = useMemo(() => {
    const nodes: SimNode[] = Object.values(index.graph_indices.nodes_by_id).map((n) => {
      const external = n.node_type !== "catalog_product";
      // Initial position: deterministic ring based on hash of node_id.
      const t = hashSeed(n.node_id) * Math.PI * 2;
      const r = external ? 220 : 130;
      return {
        id: n.node_id,
        label: n.short_name || n.product_name || n.node_id,
        external,
        x: W / 2 + Math.cos(t) * r,
        y: H / 2 + Math.sin(t) * r,
        vx: 0,
        vy: 0,
      };
    });
    const edges: SimEdge[] = Object.values(index.graph_indices.edges_by_id).map((e) => ({
      source: e.source,
      target: e.target,
      edge: e,
      has_constraints: !!e.known_constraints,
    }));
    simulate(nodes, edges, W, H);
    return { nodes, edges };
  }, [index]);

  const [hoverId, setHoverId] = useState<string | null>(null);

  // For dimming: which nodes are connected to the hovered one?
  const connected = useMemo(() => {
    if (!hoverId) return null;
    const s = new Set<string>([hoverId]);
    for (const e of layout.edges) {
      if (e.source === hoverId) s.add(e.target);
      if (e.target === hoverId) s.add(e.source);
    }
    return s;
  }, [hoverId, layout.edges]);

  const nodesById = new Map(layout.nodes.map((n) => [n.id, n]));

  // Constraint-edge count for the legend
  const constraintCount = layout.edges.filter((e) => e.has_constraints).length;

  return (
    <section className="ov-section">
      <div className="ov-section-head">
        <h2>Product integration map — all {layout.nodes.length} products × {layout.edges.length} edges</h2>
        <p className="ov-section-help">
          The same visual primitives as the per-product radial graph on Page 3, rendered across the
          full graph. Edges are directional (source → target) with arrowheads. Amber dots flag edges
          with documented{" "}
          <span className="mono">known_constraints</span> ({constraintCount} / {layout.edges.length}).
          Catalog products are filled; external stubs (cloud providers, Git SCMs, ITSM, etc.) are
          outlined. Hover a node to highlight its neighborhood; click to open the product page.
        </p>
      </div>
      <div className="pg-wrap">
        <svg
          className="pg-svg"
          width="100%"
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Product integration map"
        >
          <defs>
            <marker
              id="pg-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e40af" />
            </marker>
          </defs>

          {/* Edges */}
          <g className="pg-edges">
            {layout.edges.map((e, i) => {
              const a = nodesById.get(e.source);
              const b = nodesById.get(e.target);
              if (!a || !b) return null;
              const isFocus =
                !!hoverId && (e.source === hoverId || e.target === hoverId);
              const isDim = !!hoverId && !isFocus;

              // Trim endpoints so the arrowhead lands at the node edge, not its center.
              const dx = b.x - a.x;
              const dy = b.y - a.y;
              const dist = Math.sqrt(dx * dx + dy * dy) || 1;
              const sourceR = (nodesById.get(e.source)?.external ? 5 : 7) + 1.5;
              const targetR = (nodesById.get(e.target)?.external ? 5 : 7) + 4; // +arrow space
              const x1 = a.x + (dx / dist) * sourceR;
              const y1 = a.y + (dy / dist) * sourceR;
              const x2 = b.x - (dx / dist) * targetR;
              const y2 = b.y - (dy / dist) * targetR;

              return (
                <g key={i}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#1e40af"
                    strokeWidth={isFocus ? 2.0 : 1.1}
                    opacity={isDim ? 0.08 : isFocus ? 0.85 : 0.4}
                    markerEnd="url(#pg-arrow)"
                  />
                  {e.has_constraints && (
                    <circle
                      cx={(a.x + b.x) / 2}
                      cy={(a.y + b.y) / 2}
                      r={3.5}
                      fill="#b45309"
                      stroke="#fff"
                      strokeWidth={1}
                      opacity={isDim ? 0.15 : 0.95}
                    />
                  )}
                </g>
              );
            })}
          </g>
          {/* Nodes */}
          <g className="pg-nodes">
            {layout.nodes.map((n) => {
              const isHover = hoverId === n.id;
              const isConnected = connected?.has(n.id) ?? null;
              const isDim = !!hoverId && isConnected === false;
              const r = n.external ? 5 : 7;
              return (
                <g
                  key={n.id}
                  className={`pg-node ${isHover ? "hover" : ""} ${isDim ? "dim" : ""}`}
                  onClick={() => navigate({ name: "page3", productId: n.id })}
                  onMouseEnter={() => setHoverId(n.id)}
                  onMouseLeave={() => setHoverId(null)}
                  style={{ cursor: "pointer" }}
                  opacity={isDim ? 0.25 : 1}
                >
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r={r}
                    fill={n.external ? "#ffffff" : "#1e40af"}
                    stroke={n.external ? "#777" : "#1e40af"}
                    strokeWidth={1.3}
                  />
                  <text
                    x={n.x + r + 3}
                    y={n.y + 3}
                    className="pg-label"
                    fontSize={isHover ? 12 : 10}
                    fontWeight={isHover ? 600 : 400}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        <div className="pg-legend mono">
          <span className="pg-legend-item">
            <span className="pg-legend-dot catalog" /> catalog product
          </span>
          <span className="pg-legend-item">
            <span className="pg-legend-dot external" /> external stub
          </span>
          <span className="pg-legend-item">
            <svg width="36" height="10" viewBox="0 0 36 10" style={{ verticalAlign: "middle" }}>
              <line x1="0" y1="5" x2="28" y2="5" stroke="#1e40af" strokeWidth="1.5" markerEnd="url(#pg-arrow-legend)" />
              <defs>
                <marker id="pg-arrow-legend" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e40af" />
                </marker>
              </defs>
            </svg>
            directed integration edge
          </span>
          <span className="pg-legend-item">
            <span className="pg-legend-constraint" /> known_constraints
          </span>
        </div>
      </div>
    </section>
  );
}
