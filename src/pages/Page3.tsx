import { useEffect, useMemo, useState } from "react";
import type {
  CapabilityScoreMap,
  GraphEdge,
  GraphNode,
  RelationshipIndex,
} from "../types";
import { navigate } from "../router";
import { humanizeInteractionType } from "../format";
import TermHelp from "../components/TermHelp";
import {
  DIM_6_DEF,
  DIM_9_TO_6,
  L5_OWNER_COLOR,
  L5_OWNER_LABEL,
  PILLAR_DEF,
  PRODUCT_L5,
  type PillarId,
} from "../data/layer-and-dim-mapping";
import { PRODUCT_DESCRIPTIONS } from "../data/product-descriptions";
import { STRUCTURAL_PATTERNS, type StructuralPattern } from "../data/ncm-synthesis";

// Simple keyword → insight match. Returns the most-relevant integration-graph insight
// for a piece of strategic context text (constraint, differentiator, etc.) so we can
// tie the product's reality back to a known structural pattern.
function findRelatedInsights(text: string): StructuralPattern[] {
  const lower = text.toLowerCase();
  const triggers: Array<[string, string[]]> = [
    ["5.2", ["gitops", "argo cd", "selfheal", "imperative", "declarative", "reconcil"]],
    ["4.1", ["servicenow", "integrationhub", "itsm tier"]],
    ["4.2", ["webhook", " eda"]],
    ["7.1", ["vault", "secret"]],
    ["5.4", ["kubecost", "hybrid cost", "cost mgmt", "cost management", "cost attribution"]],
    ["3.3", ["openshift ai", "rhdh", "catalog_sync", "developer hub"]],
    ["2.4", ["dr scope", "external traffic", "cluster boundary", "f5", "gslb", "route53"]],
    ["1.4", ["multicluster global hub", "rhacs central", "fleet rollup", "rhacm 2024"]],
    ["7.2", ["identity federation", "per-cluster", "oauth idp", "per-instance"]],
    ["version", ["rhacm 2.16", "rhdh 1.9", "nov 2025", "dec 2025", "march 2026", "(2024)"]],
  ];
  const out: StructuralPattern[] = [];
  const seen = new Set<string>();
  for (const [insightId, keywords] of triggers) {
    if (keywords.some((k) => lower.includes(k))) {
      const p = STRUCTURAL_PATTERNS.find((sp) => sp.insight_id === insightId);
      if (p && !seen.has(p.insight_id)) {
        out.push(p);
        seen.add(p.insight_id);
      }
    }
  }
  return out;
}

interface Props {
  index: RelationshipIndex;
  productId?: string;
  // Optional edge anchor — if present we scroll to that edge card and flash it.
  edgeId?: string;
}

// 4 dimensions from the brief. Anchors are comparative-relative.
interface DimMeta {
  id: string;
  label: string;
  anchor5: string; // product_id that is the anchor 5 (best)
  anchor1: string; // product_id that is the anchor 1 (worst)
}
const DIMENSIONS: DimMeta[] = [
  { id: "api_quality", label: "API Quality", anchor5: "ocp", anchor1: "pagerduty" },
  { id: "ecosystem_depth", label: "Ecosystem Depth", anchor5: "rhdh", anchor1: "rhtas" },
  { id: "config_control", label: "Config Control", anchor5: "rhacs", anchor1: "kubecost" },
  { id: "data_freedom", label: "Data Freedom", anchor5: "argo-cd", anchor1: "servicenow" },
];

// Same top-to-bottom order used on Page 1.
const LAYER_ORDER: string[] = [
  "developer_control_delivery",
  "operating_model",
  "enterprise_integrations",
  "runtime",
  "resource_plane",
  "infrastructure",
];

export default function Page3({ index, productId, edgeId }: Props) {
  const productIds = Object.keys(index.product_centric_view).sort();
  const selectedId = productId && index.product_centric_view[productId] ? productId : productIds[0];

  // When an edgeId is in the route, scroll the matching edge card into view and flash it.
  // The page renders the radial graph first, then the cards — wait for that to settle before
  // we try to find + scroll the target card.
  useEffect(() => {
    if (!edgeId) return;
    let cancelled = false;
    const scrollWhenReady = (attempts = 0) => {
      if (cancelled) return;
      const el = document.querySelector(`[data-edge-id="${edgeId}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("flash-anchor");
        window.setTimeout(() => {
          if (!cancelled) el.classList.remove("flash-anchor");
        }, 1800);
        return;
      }
      // Element not in DOM yet — retry up to ~600ms total (15 frames at 40ms).
      if (attempts < 15) {
        window.setTimeout(() => scrollWhenReady(attempts + 1), 40);
      }
    };
    scrollWhenReady();
    return () => {
      cancelled = true;
    };
  }, [edgeId, selectedId]);

  // Group products by primary management_layer for the selector.
  const groups = useMemo(() => {
    const byLayer: Record<string, string[]> = {};
    for (const pid of productIds) {
      const layers = index.product_centric_view[pid].membership?.management_layers || [];
      const primary = layers[0] || "unassigned";
      (byLayer[primary] ||= []).push(pid);
    }
    return byLayer;
  }, [productIds, index]);

  const orderedLayerKeys = useMemo(() => {
    const keys = Object.keys(groups);
    return keys.sort((a, b) => {
      const ai = LAYER_ORDER.indexOf(a);
      const bi = LAYER_ORDER.indexOf(b);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });
  }, [groups]);

  const node = index.graph_indices.nodes_by_id[selectedId];
  const pv = index.product_centric_view[selectedId];

  // 6-dim memberships derived from catalog 9-dim
  const dim9 = pv.membership?.operating_model_dimensions || [];
  const dim6Set = new Set<number>();
  for (const d of dim9) {
    const six = DIM_9_TO_6[d];
    if (six) dim6Set.add(six);
  }
  const dim6 = Array.from(dim6Set).sort();

  return (
    <div className="page3">
      <div className="page3-header">
        <div className="page3-title-row">
          <div title={selectedId}>
            <h1>{node.product_name}</h1>
            <div className="meta-line">
              {node.vendor ? `${node.vendor} · ` : ""}
              <span>
                {node.node_type === "catalog_product" ? "catalog product" : "external stub"}
                <TermHelp term="node_type" label="catalog product / external stub" />
              </span>
              {node.short_name && node.short_name !== node.product_name
                ? ` · ${node.short_name}`
                : ""}
            </div>
            {pv.membership?.primary_role && (
              <p className="desc page3-role">{pv.membership.primary_role}</p>
            )}
          </div>
          <div className="product-selector">
            <label className="dp-group-label" htmlFor="product-sel">Switch product</label>
            <select
              id="product-sel"
              value={selectedId}
              onChange={(e) => navigate({ name: "page3", productId: e.target.value })}
            >
              {orderedLayerKeys.map((layer) => (
                <optgroup key={layer} label={layerLabel(index, layer)}>
                  {groups[layer]
                    .slice()
                    .sort()
                    .map((pid) => (
                      <option key={pid} value={pid}>
                        {index.graph_indices.nodes_by_id[pid]?.product_name || pid}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="page3-body">
        <Section0WhatIsIt productId={selectedId} />
        <Section1Scores
          productId={selectedId}
          scores={pv.capability_scores}
          allProducts={index.product_centric_view}
        />
        <Section2Edges index={index} pv={pv} productId={selectedId} />
        <Section3Memberships index={index} pv={pv} productId={selectedId} />
        <Section4Flows index={index} pv={pv} />
        <Section5Strategic node={node} productId={selectedId} dim6={dim6} />
      </div>
    </div>
  );
}

function layerLabel(index: RelationshipIndex, layerId: string): string {
  return index.layer_centric_view[layerId]?.name || layerId;
}

function Section1Scores({
  productId,
  scores,
  allProducts,
}: {
  productId: string;
  scores: CapabilityScoreMap | undefined;
  allProducts: Record<string, { node_data: GraphNode }>;
}) {
  const hasAnyScores = scores && Object.keys(scores).length > 0;
  if (!hasAnyScores) {
    return (
      <section className="p3-section">
        <h2>Capability scores</h2>
        <p className="section-help" style={{ color: "var(--text-3)" }}>
          No capability scores on file for this product. External stubs and supporting components are not scored against the catalog rubric.
        </p>
      </section>
    );
  }
  return (
    <section className="p3-section">
      <h2>Capability scores</h2>
      <p className="section-help">
        Comparative-relative scoring (1–5) against anchored exemplars. Evidence inline.
      </p>
      <div className="score-grid">
        {DIMENSIONS.map((d) => {
          const s = scores![d.id];
          const isAnchor5 = productId === d.anchor5;
          const isAnchor1 = productId === d.anchor1;
          const anchor5Name = allProducts[d.anchor5]?.node_data?.short_name || d.anchor5;
          const anchor1Name = allProducts[d.anchor1]?.node_data?.short_name || d.anchor1;
          return (
            <div key={d.id} className="score-card">
              <div className="score-dim-label">{d.label}</div>
              <div className="score-value-row">
                <span className="score-value mono">{s ? s.score : "—"}</span>
                <span className="score-of">/ 5</span>
                {isAnchor5 && <span className="anchor-pill anchor-best">anchor 5</span>}
                {isAnchor1 && <span className="anchor-pill anchor-worst">anchor 1</span>}
              </div>
              <div className="score-anchors mono">
                5: {anchor5Name} · 1: {anchor1Name}
              </div>
              <p className="score-evidence">
                {s?.evidence || (
                  <span style={{ color: "var(--text-3)" }}>No evidence on file.</span>
                )}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Section2Edges({
  index,
  pv,
  productId,
}: {
  index: RelationshipIndex;
  pv: { outbound_edges: string[]; inbound_edges: string[] };
  productId: string;
}) {
  const edgesById = index.graph_indices.edges_by_id;
  const nodesById = index.graph_indices.nodes_by_id;
  const outbound = pv.outbound_edges.map((id) => edgesById[id]).filter(Boolean);
  const inbound = pv.inbound_edges.map((id) => edgesById[id]).filter(Boolean);

  const [focusEdgeId, setFocusEdgeId] = useState<string | null>(null);

  return (
    <section className="p3-section">
      <h2>Integration edges</h2>
      <p className="section-help">
        <span className="mono">known_constraints</span> are the friction signal. The dot on a line
        marks an edge that carries them — click the line or its card to focus.
      </p>

      <EdgeGraph
        productId={productId}
        outbound={outbound}
        inbound={inbound}
        nodes={nodesById}
        focusEdgeId={focusEdgeId}
        onFocus={setFocusEdgeId}
      />

      <div className="edges-two-col" style={{ marginTop: "var(--sp-4)" }}>
        <EdgeColumn
          title={`Outbound (${outbound.length})`}
          help={`${productId} → other product`}
          edges={outbound}
          direction="outbound"
          nodes={nodesById}
          focusEdgeId={focusEdgeId}
          onFocus={setFocusEdgeId}
          onNav={(pid) => navigate({ name: "page3", productId: pid })}
        />
        <EdgeColumn
          title={`Inbound (${inbound.length})`}
          help={`other product → ${productId}`}
          edges={inbound}
          direction="inbound"
          nodes={nodesById}
          focusEdgeId={focusEdgeId}
          onFocus={setFocusEdgeId}
          onNav={(pid) => navigate({ name: "page3", productId: pid })}
        />
      </div>
    </section>
  );
}

// Radial integration-edges graph. Central product node, outbound on the right semicircle,
// inbound on the left. Lines colored by maturity; an amber dot midline marks edges that carry
// known_constraints.
function EdgeGraph({
  productId,
  outbound,
  inbound,
  nodes,
  focusEdgeId,
  onFocus,
}: {
  productId: string;
  outbound: GraphEdge[];
  inbound: GraphEdge[];
  nodes: Record<string, GraphNode>;
  focusEdgeId: string | null;
  onFocus: (edgeId: string | null) => void;
}) {
  // De-dupe by other-product (a pair may have multiple edges between same products).
  const groupedOut = useMemo(() => groupByOther(outbound, "outbound"), [outbound]);
  const groupedIn = useMemo(() => groupByOther(inbound, "inbound"), [inbound]);

  // Geometry. Width scales with number of neighbors so big hubs stay readable.
  const maxSide = Math.max(groupedOut.length, groupedIn.length, 1);
  const W = 740;
  const H = Math.max(260, 90 + maxSide * 44);
  const cx = W / 2;
  const cy = H / 2;
  const r = Math.min(W / 2 - 160, H / 2 - 40); // radial radius for neighbors

  const arrangeAngles = (count: number, base: number, spread: number): number[] => {
    if (count === 0) return [];
    if (count === 1) return [base];
    // Distribute angles symmetrically around `base` within ±spread.
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      out.push(base - spread + 2 * spread * t);
    }
    return out;
  };

  // 0 rad points right (+x). Outbound goes on right half, inbound on left half.
  const outAngles = arrangeAngles(groupedOut.length, 0, Math.PI * 0.42);
  const inAngles = arrangeAngles(groupedIn.length, Math.PI, Math.PI * 0.42);

  const outPoints = groupedOut.map((g, i) => ({
    g,
    x: cx + Math.cos(outAngles[i]) * r,
    y: cy + Math.sin(outAngles[i]) * r,
    angle: outAngles[i],
  }));
  const inPoints = groupedIn.map((g, i) => ({
    g,
    x: cx + Math.cos(inAngles[i]) * r,
    y: cy + Math.sin(inAngles[i]) * r,
    angle: inAngles[i],
  }));

  return (
    <div className="edge-graph-wrap">
      <svg className="edge-graph-svg" width="100%" viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <marker
            id="eg-out"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e40af" />
          </marker>
          <marker
            id="eg-in"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#b45309" />
          </marker>
        </defs>

        {/* Outbound lines (center → neighbor) */}
        {outPoints.map(({ g, x, y }) => {
          const hasConstraints = g.edges.some((e) => !!e.known_constraints);
          const focused = focusEdgeId !== null && g.edges.some((e) => e.edge_id === focusEdgeId);
          const dimmed = focusEdgeId !== null && !focused;
          return (
            <g key={`out-${g.other}`} className={`eg-edge ${focused ? "focus" : ""} ${dimmed ? "dim" : ""}`}>
              <line
                x1={cx}
                y1={cy}
                x2={x}
                y2={y}
                stroke="#1e40af"
                strokeWidth={focused ? 2.4 : 1.4}
                opacity={dimmed ? 0.12 : 0.7}
                markerEnd="url(#eg-out)"
                onClick={() => onFocus(g.edges[0].edge_id)}
                style={{ cursor: "pointer" }}
              />
              {hasConstraints && (
                <circle
                  cx={(cx + x) / 2}
                  cy={(cy + y) / 2}
                  r={4}
                  fill="#b45309"
                  stroke="#fff"
                  strokeWidth={1}
                  onClick={() => onFocus(g.edges[0].edge_id)}
                  style={{ cursor: "pointer" }}
                />
              )}
            </g>
          );
        })}

        {/* Inbound lines (neighbor → center) */}
        {inPoints.map(({ g, x, y }) => {
          const hasConstraints = g.edges.some((e) => !!e.known_constraints);
          const focused = focusEdgeId !== null && g.edges.some((e) => e.edge_id === focusEdgeId);
          const dimmed = focusEdgeId !== null && !focused;
          return (
            <g key={`in-${g.other}`} className={`eg-edge ${focused ? "focus" : ""} ${dimmed ? "dim" : ""}`}>
              <line
                x1={x}
                y1={y}
                x2={cx}
                y2={cy}
                stroke="#b45309"
                strokeWidth={focused ? 2.4 : 1.4}
                opacity={dimmed ? 0.12 : 0.7}
                markerEnd="url(#eg-in)"
                onClick={() => onFocus(g.edges[0].edge_id)}
                style={{ cursor: "pointer" }}
              />
              {hasConstraints && (
                <circle
                  cx={(cx + x) / 2}
                  cy={(cy + y) / 2}
                  r={4}
                  fill="#b45309"
                  stroke="#fff"
                  strokeWidth={1}
                  onClick={() => onFocus(g.edges[0].edge_id)}
                  style={{ cursor: "pointer" }}
                />
              )}
            </g>
          );
        })}

        {/* Neighbor nodes */}
        {[...outPoints.map((p) => ({ ...p, dir: "out" as const })),
          ...inPoints.map((p) => ({ ...p, dir: "in" as const }))].map(({ g, x, y, dir, angle }) => {
          const label = nodes[g.other]?.short_name || nodes[g.other]?.product_name || g.other;
          // Anchor text on the outer side of the node so it doesn't overlap the center.
          const onLeft = Math.cos(angle) < 0;
          const textX = onLeft ? x - 14 : x + 14;
          const anchor = onLeft ? "end" : "start";
          return (
            <g
              key={`node-${dir}-${g.other}`}
              className="eg-node"
              onClick={() => navigate({ name: "page3", productId: g.other })}
              style={{ cursor: "pointer" }}
            >
              <circle cx={x} cy={y} r={9} fill="#ffffff" stroke="#111" strokeWidth={1.2} />
              <text
                x={textX}
                y={y + 4}
                textAnchor={anchor}
                className="eg-node-label"
              >
                {label}
              </text>
              <text
                x={textX}
                y={y + 16}
                textAnchor={anchor}
                className="eg-node-id mono"
              >
                {g.other}
              </text>
              {g.edges.length > 1 && (
                <text
                  x={x}
                  y={y - 14}
                  textAnchor="middle"
                  className="eg-node-multi mono"
                >
                  ×{g.edges.length}
                </text>
              )}
            </g>
          );
        })}

        {/* Central product node */}
        <g className="eg-center">
          <rect
            x={cx - 50}
            y={cy - 18}
            width={100}
            height={36}
            rx={2}
            fill="#111"
            stroke="#111"
          />
          <text x={cx} y={cy - 2} textAnchor="middle" className="eg-center-label">
            {nodes[productId]?.short_name || productId}
          </text>
          <text x={cx} y={cy + 12} textAnchor="middle" className="eg-center-id mono">
            {productId}
          </text>
        </g>

        {/* Direction labels */}
        <text x={cx + r + 80} y={20} textAnchor="end" className="eg-dir-label mono">
          OUTBOUND →
        </text>
        <text x={cx - r - 80} y={20} textAnchor="start" className="eg-dir-label mono">
          ← INBOUND
        </text>
      </svg>

      <div className="eg-legend mono">
        <span className="legend-line out" /> outbound &nbsp;·&nbsp;
        <span className="legend-line in" /> inbound &nbsp;·&nbsp;
        <span className="legend-dot constraints" /> known_constraints present
      </div>
    </div>
  );
}

interface EdgeGroup {
  other: string;
  edges: GraphEdge[];
}
function groupByOther(edges: GraphEdge[], dir: "outbound" | "inbound"): EdgeGroup[] {
  const map = new Map<string, GraphEdge[]>();
  for (const e of edges) {
    const other = dir === "outbound" ? e.target : e.source;
    if (!map.has(other)) map.set(other, []);
    map.get(other)!.push(e);
  }
  return Array.from(map.entries()).map(([other, edges]) => ({ other, edges }));
}

function EdgeColumn({
  title,
  help,
  edges,
  direction,
  nodes,
  focusEdgeId,
  onFocus,
  onNav,
}: {
  title: string;
  help: string;
  edges: GraphEdge[];
  direction: "outbound" | "inbound";
  nodes: Record<string, GraphNode>;
  focusEdgeId: string | null;
  onFocus: (edgeId: string | null) => void;
  onNav: (productId: string) => void;
}) {
  return (
    <div className="edge-col">
      <div className="edge-col-title">{title}</div>
      <div className="edge-col-help">{help}</div>
      {edges.length === 0 && (
        <div className="edge-empty">No {direction} edges in the catalog.</div>
      )}
      <ul className="edge-list">
        {edges.map((e) => {
          const other = direction === "outbound" ? e.target : e.source;
          const otherName = nodes[other]?.short_name || nodes[other]?.product_name || other;
          const isFocus = focusEdgeId === e.edge_id;
          return (
            <li
              key={e.edge_id}
              data-edge-id={e.edge_id}
              className={`edge-card ${isFocus ? "focus" : ""}`}
              onMouseEnter={() => onFocus(e.edge_id)}
              onMouseLeave={() => onFocus(null)}
            >
              <div className="edge-card-head" title={`${other} · ${e.edge_id}`}>
                <div className="edge-card-name">
                  <button className="edge-other-link" onClick={() => onNav(other)}>
                    {otherName}
                  </button>
                </div>
                {e.maturity && (
                  <span className={`edge-maturity mat-${e.maturity.toLowerCase().replace(/[^a-z]/g, "-")}`} title="Integration maturity">
                    {e.maturity}
                  </span>
                )}
              </div>
              <div className="edge-card-meta">
                <span className="edge-meta-label">
                  Interaction
                  <TermHelp term="interaction_type" label="interaction type" />
                </span>
                <span className="edge-meta-val">{humanizeInteractionType(e.interaction_type)}</span>
              </div>
              {e.interaction_name && <div className="edge-interaction-name">{e.interaction_name}</div>}
              {e.known_constraints && (
                <div className="edge-constraints">
                  <span className="constraints-label mono">
                    known constraints
                    <TermHelp term="known_constraints" label="known constraints" />
                  </span>
                  <span>{e.known_constraints}</span>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Section0WhatIsIt({ productId }: { productId: string }) {
  const d = PRODUCT_DESCRIPTIONS[productId];
  if (!d) return null;
  return (
    <section className="p3-section p3-section-whatisit">
      <h2>What it is + what it solves</h2>
      <div className="p3-whatisit-grid">
        <article className="p3-whatisit-card">
          <div className="p3-whatisit-label mono">What it is</div>
          <p>{d.what_it_is}</p>
        </article>
        <article className="p3-whatisit-card">
          <div className="p3-whatisit-label mono">Problem it solves</div>
          <p>{d.problem_it_solves}</p>
        </article>
        <article className="p3-whatisit-card">
          <div className="p3-whatisit-label mono">How it works</div>
          <p>{d.mechanism}</p>
        </article>
        <article className="p3-whatisit-card">
          <div className="p3-whatisit-label mono">What it delivers</div>
          <p>{d.value}</p>
        </article>
      </div>
      {d.data_sheet_ref && d.data_sheet_ref !== "—" && (
        <div className="p3-whatisit-source mono">Source data sheet: {d.data_sheet_ref}</div>
      )}
    </section>
  );
}

function Section3Memberships({
  index,
  pv,
}: {
  index: RelationshipIndex;
  pv: { membership: { management_layers: string[]; operating_model_dimensions: string[]; cross_cutting_pillars: string[] } };
  productId: string;
}) {
  const catalogDims = pv.membership?.operating_model_dimensions || [];
  const pillars = (pv.membership?.cross_cutting_pillars || []) as PillarId[];

  // 6-dim rollup from the catalog 9-dim memberships
  const dim6Set = new Set<number>();
  for (const d of catalogDims) {
    const six = DIM_9_TO_6[d];
    if (six) dim6Set.add(six);
  }
  const dim6 = Array.from(dim6Set).sort();

  return (
    <section className="p3-section">
      <h2>Memberships</h2>
      <p className="section-help" style={{ fontSize: "var(--fz-xs)", color: "var(--text-3)", marginTop: 0 }}>
        L1–L5 architectural placement lives in the <strong>Strategic context</strong> section below.
        This block focuses on 6-dim rollup + cross-cutting pillars.
      </p>

      <div className="p3-mem-block">
        <div className="dp-group-label">
          Operating-model dimensions — 6-dim rollup ({dim6.length}) + catalog 9-dim ({catalogDims.length})
        </div>
        {dim6.length > 0 && (
          <div className="p3-mem-dim6">
            {dim6.map((n) => {
              const def = DIM_6_DEF.find((d) => d.num === n);
              if (!def) return null;
              return (
                <button
                  key={n}
                  className="p3-mem-dim6-chip"
                  onClick={() => navigate({ name: "page2", dimensionId: def.catalog_subdimensions[0] })}
                  title={def.name}
                >
                  <span className="mono">D{n}</span> {def.short_name}
                </button>
              );
            })}
          </div>
        )}
        {catalogDims.length > 0 && (
          <ul className="p3-mem-dim9">
            {catalogDims.map((did) => {
              const num = DIM_9_TO_6[did];
              return (
                <li key={did}>
                  <button
                    className="p3-mem-dim9-link"
                    onClick={() => navigate({ name: "page2", dimensionId: did })}
                    title={`${did} — open on Page 2`}
                  >
                    <span className="mono p3-mem-dim9-arrow">↳</span>
                    <span>{index.dimension_centric_view[did]?.name || did}</span>
                    {num && (
                      <span className="p3-mem-dim9-rollup mono" title={`rolls up to D${num}`}>
                        D{num}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="p3-mem-block">
        <div className="dp-group-label">
          Cross-cutting pillars ({pillars.length}) — NCM / NKP role per pillar
        </div>
        {pillars.length === 0 ? (
          <div className="pill-empty">—</div>
        ) : (
          <div className="p3-mem-pillars">
            {pillars.map((pid) => {
              const def = PILLAR_DEF[pid];
              if (!def) {
                return (
                  <div key={pid} className="p3-mem-pillar">
                    <span className="p3-mem-pillar-name">{pid}</span>
                  </div>
                );
              }
              return (
                <article key={pid} className="p3-mem-pillar" style={{ borderLeftColor: def.color }}>
                  <div className="p3-mem-pillar-head">
                    <span className="p3-mem-pillar-name" style={{ color: def.color }}>
                      {def.display}
                    </span>
                    <span className="p3-mem-pillar-dims">
                      {def.primary_dims.map((n) => (
                        <span key={n} className="p3-mem-pillar-d mono">
                          D{n}
                        </span>
                      ))}
                    </span>
                  </div>
                  <p className="p3-mem-pillar-one">{def.one_liner}</p>
                  <div className="p3-mem-pillar-row">
                    <span className="p3-mem-pillar-label mono" style={{ color: L5_OWNER_COLOR.ncm }}>
                      NCM (L4)
                    </span>
                    <span>{def.ncm_role}</span>
                  </div>
                  <div className="p3-mem-pillar-row">
                    <span className="p3-mem-pillar-label mono" style={{ color: L5_OWNER_COLOR.nkp }}>
                      NKP (L3)
                    </span>
                    <span>{def.nkp_role}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function Section4Flows({
  index,
  pv,
}: {
  index: RelationshipIndex;
  pv: { flows_appearing_in: string[] };
}) {
  const flows = pv.flows_appearing_in || [];
  return (
    <section className="p3-section">
      <h2>Flows referencing this product ({flows.length})</h2>
      {flows.length === 0 ? (
        <p className="section-help">Not currently referenced by any authored flow.</p>
      ) : (
        <ul className="flow-list">
          {flows.map((fid) => {
            const f = index.flow_indices.flows_by_id[fid];
            return (
              <li
                key={fid}
                className="flow-row clickable"
                onClick={() => navigate({ name: "page4", flowId: fid })}
                title={`${fid} — open trace on Page 4`}
              >
                <span className="flow-name">{f?.flow_name || fid}</span>
                <span className="flow-meta mono">
                  {f?.participating_personas?.join(", ") || ""}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Section5Strategic({
  node,
  productId,
  dim6,
}: {
  node: GraphNode;
  productId: string;
  dim6: number[];
}) {
  const l5 = PRODUCT_L5[productId];
  const hasContent =
    !!node.key_differentiator ||
    (node.constraints?.length ?? 0) > 0 ||
    (node.external_dependencies?.length ?? 0) > 0 ||
    !!l5;
  if (!hasContent) return null;

  return (
    <section className="p3-section">
      <h2>Strategic context</h2>

      {l5 && (
        <div className="p3-strat-placement">
          <div className="p3-strat-placement-head mono">Architectural placement</div>
          <div className="p3-strat-placement-row">
            <span className="page3-l5-id mono">{l5.primary_layer}</span>
            <span
              className="page3-l5-owner"
              style={{ background: L5_OWNER_COLOR[l5.owner] }}
            >
              {L5_OWNER_LABEL[l5.owner]}
            </span>
            {l5.secondary_layer && (
              <span className="page3-l5-slice mono">
                + slice at {l5.secondary_layer}
              </span>
            )}
            {dim6.length > 0 && (
              <span className="p3-strat-dims">
                <span className="p3-strat-dims-label mono">Dimensions</span>
                {dim6.map((n) => {
                  const def = DIM_6_DEF.find((d) => d.num === n);
                  if (!def) return null;
                  return (
                    <button
                      key={n}
                      className="page3-l5-dim-chip"
                      onClick={() =>
                        navigate({
                          name: "page2",
                          dimensionId: def.catalog_subdimensions[0],
                        })
                      }
                      title={def.name}
                    >
                      <span className="mono">D{n}</span> {def.short_name}
                    </button>
                  );
                })}
              </span>
            )}
          </div>
          {l5.is_boundary && (l5.ncm_slice || l5.nkp_slice) && (
            <div className="p3-strat-boundary">
              <div className="p3-strat-boundary-row">
                <span
                  className="p3-strat-boundary-label mono"
                  style={{ color: L5_OWNER_COLOR.ncm }}
                >
                  NCM (L4)
                </span>
                <span>{l5.ncm_slice}</span>
              </div>
              <div className="p3-strat-boundary-row">
                <span
                  className="p3-strat-boundary-label mono"
                  style={{ color: L5_OWNER_COLOR.nkp }}
                >
                  NKP (L3)
                </span>
                <span>{l5.nkp_slice}</span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="p3-strat-grid">
        {node.key_differentiator && (
          <div className="p3-strat-card">
            <div className="p3-strat-card-head mono">Key differentiator</div>
            <p>{node.key_differentiator}</p>
            <InsightTags insights={findRelatedInsights(node.key_differentiator)} />
          </div>
        )}

        {node.constraints && node.constraints.length > 0 && (
          <div className="p3-strat-card">
            <div className="p3-strat-card-head mono">
              Product constraints ({node.constraints.length})
            </div>
            <ul className="p3-strat-bullets">
              {node.constraints.map((c, i) => {
                const insights = findRelatedInsights(c);
                return (
                  <li key={i}>
                    <span>{c}</span>
                    {insights.length > 0 && <InsightTags insights={insights} small />}
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {node.external_dependencies && node.external_dependencies.length > 0 && (
          <div className="p3-strat-card">
            <div className="p3-strat-card-head mono">
              External dependencies ({node.external_dependencies.length})
            </div>
            <ul className="p3-strat-bullets">
              {node.external_dependencies.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {node.data_sheet_ref && (
        <p className="section-help" style={{ marginTop: "var(--sp-3)" }}>
          Source data sheet: <span className="mono">{node.data_sheet_ref}</span>
        </p>
      )}
    </section>
  );
}

function InsightTags({
  insights,
  small = false,
}: {
  insights: StructuralPattern[];
  small?: boolean;
}) {
  if (!insights.length) return null;
  return (
    <div className={`p3-strat-insights ${small ? "p3-strat-insights-small" : ""}`}>
      {insights.map((p) => (
        <span key={p.insight_id} className="p3-strat-insight" title={p.body}>
          <span className="p3-strat-insight-id mono">Insight {p.insight_id}</span>
          <span className="p3-strat-insight-title">{p.short_title}</span>
        </span>
      ))}
    </div>
  );
}
