import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { CompositionPhase, RelationshipIndex, Requirement } from "../types";
import TermHelp from "../components/TermHelp";
import { DIM_9_TO_6, DIM_6_DEF, PROPOSED_REQS } from "../data/layer-and-dim-mapping";

// Map human-readable Requirement.dimension display names → catalog snake_case ids
// (so we can look up the 6-dim mapping by id).
const DIM_NAME_TO_ID: Record<string, string> = {
  "Self-service": "self_service",
  "Infra-as-product": "infra_as_product",
  "Lifecycle": "lifecycle",
  "Hybrid Orchestration": "hybrid_orchestration",
  "Event-driven": "event_driven",
  "Cost / FinOps": "cost_finops",
  "AIOps & Capacity": "aiops_capacity",
  "Policy & RBAC": "policy_rbac",
  "Pre-provisioning approval": "pre_provisioning_approval",
};

export type DagSelection =
  | { kind: "phase"; phaseId: string }
  | { kind: "req"; reqId: string }
  | { kind: null };

interface SubCluster {
  name: string;
  operating_model_reqs: string[];
}
interface PhaseExt extends CompositionPhase {
  sub_clusters?: SubCluster[];
}

function reqsForPhase(p: PhaseExt): string[] {
  if (p.operating_model_reqs?.length) return p.operating_model_reqs;
  if (p.sub_clusters) return p.sub_clusters.flatMap((s) => s.operating_model_reqs);
  return [];
}

interface Props {
  index: RelationshipIndex;
  sel: DagSelection;
  onSelect: (s: DagSelection) => void;
  // Optional REQ to scroll into view + flash on mount/change. Driven by route param.
  initialReqId?: string;
}

// Phase tint colors — subtle background per phase column.
const PHASE_TINT: Record<string, string> = {
  phase_1_platform_foundation: "rgba(184,212,239,0.10)",
  phase_2_compliant_shell: "rgba(190,219,232,0.12)",
  phase_3_platform_services: "rgba(235,222,180,0.20)",
  phase_4_dev_ops_security_workloads: "rgba(220,210,235,0.16)",
};

const PHASE_ACCENT: Record<string, string> = {
  phase_1_platform_foundation: "#2563eb",
  phase_2_compliant_shell: "#0e7490",
  phase_3_platform_services: "#92400e",
  phase_4_dev_ops_security_workloads: "#6b21a8",
};

interface Edge {
  from: string; // dependency (must come first)
  to: string; // requirement that depends on it
}

export function DagCanvas({ index, sel, onSelect, initialReqId }: Props) {
  const phases = index.membership.composition_phases as PhaseExt[];
  const flat = index.requirements.flat;

  // When initialReqId arrives via the route, scroll the matching REQ card into view and flash
  // it. We retry briefly because the card may not be in the DOM the instant we mount.
  useEffect(() => {
    if (!initialReqId) return;
    let cancelled = false;
    const tryScroll = (attempts = 0) => {
      if (cancelled) return;
      const el = document.querySelector(`[data-req-id="${initialReqId}"]`);
      if (el instanceof HTMLElement) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.classList.add("flash-anchor");
        window.setTimeout(() => {
          if (!cancelled) el.classList.remove("flash-anchor");
        }, 1800);
        return;
      }
      if (attempts < 15) {
        window.setTimeout(() => tryScroll(attempts + 1), 40);
      }
    };
    tryScroll();
    return () => {
      cancelled = true;
    };
  }, [initialReqId]);

  // Compute REQ→REQ depends_on edges. Stored as (from = the dep, to = the dependent REQ).
  const edges: Edge[] = useMemo(() => {
    const out: Edge[] = [];
    // Collect every REQ id that appears in the DAG (catalog REQs + phase-listed REQs).
    const dagReqIds = new Set<string>();
    for (const p of phases) for (const r of reqsForPhase(p)) dagReqIds.add(r);
    // Walk depends_on per req in flat catalog. Only keep edges whose endpoints both live in the DAG.
    for (const [rid, r] of Object.entries(flat)) {
      const meta = (r.metadata ?? {}) as Record<string, unknown>;
      const deps = (meta.depends_on as string[] | undefined) ?? [];
      for (const dep of deps) {
        if (dagReqIds.has(rid) && dagReqIds.has(dep)) {
          out.push({ from: dep, to: rid });
        }
      }
    }
    // Also walk PROPOSED_REQS so arcs render to/from diagram-only REQs (e.g. REQ-039 Network
    // Isolation). The catalog has no entry for these so the loop above misses them.
    for (const [rid, proposed] of Object.entries(PROPOSED_REQS)) {
      const deps = proposed.depends_on ?? [];
      for (const dep of deps) {
        if (dagReqIds.has(rid) && dagReqIds.has(dep)) {
          out.push({ from: dep, to: rid });
        }
      }
    }
    return out;
  }, [flat, phases]);

  const orphans = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const p of phases) {
      const reqs = reqsForPhase(p);
      let miss = 0;
      for (const r of reqs) if (!flat[r]) miss++;
      totals[p.phase_id] = miss;
    }
    return totals;
  }, [phases, flat]);

  // Refs to every REQ card so we can measure positions for the overlay.
  const cardRefs = useRef<Map<string, HTMLElement>>(new Map());
  const canvasRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Hover highlight target — independent of selection.
  const [hoverReq, setHoverReq] = useState<string | null>(null);

  // Re-measure on resize, scroll, or layout change.
  const [layoutTick, setLayoutTick] = useState(0);
  useLayoutEffect(() => {
    const onResize = () => setLayoutTick((t) => t + 1);
    window.addEventListener("resize", onResize);
    const ro = new ResizeObserver(onResize);
    if (gridRef.current) ro.observe(gridRef.current);
    return () => {
      window.removeEventListener("resize", onResize);
      ro.disconnect();
    };
  }, []);

  // Bump the tick once after first paint so we have positions.
  useEffect(() => {
    const id = requestAnimationFrame(() => setLayoutTick((t) => t + 1));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="dag-canvas" ref={canvasRef}>
      <div className="dag-grid" ref={gridRef}>
        {phases.map((p, i) => (
          <PhaseColumn
            key={p.phase_id}
            phase={p}
            flat={flat}
            isLast={i === phases.length - 1}
            orphansCount={orphans[p.phase_id]}
            sel={sel}
            hoverReq={hoverReq}
            onHover={setHoverReq}
            onSelect={onSelect}
            registerRef={(rid, el) => {
              if (el) cardRefs.current.set(rid, el);
              else cardRefs.current.delete(rid);
            }}
          />
        ))}
        <EdgesOverlay
          gridRef={gridRef}
          cardRefs={cardRefs}
          edges={edges}
          hoverReq={hoverReq}
          selectedReq={sel.kind === "req" ? sel.reqId : null}
          tick={layoutTick}
          phaseAccents={PHASE_ACCENT}
          reqPhase={reqPhaseMap(phases)}
        />
      </div>
    </div>
  );
}

function reqPhaseMap(phases: PhaseExt[]): Record<string, string> {
  const m: Record<string, string> = {};
  for (const p of phases) for (const r of reqsForPhase(p)) m[r] = p.phase_id;
  return m;
}

function PhaseColumn({
  phase,
  flat,
  isLast,
  orphansCount,
  sel,
  hoverReq,
  onHover,
  onSelect,
  registerRef,
}: {
  phase: PhaseExt;
  flat: Record<string, Requirement>;
  isLast: boolean;
  orphansCount: number;
  sel: DagSelection;
  hoverReq: string | null;
  onHover: (rid: string | null) => void;
  onSelect: (s: DagSelection) => void;
  registerRef: (rid: string, el: HTMLElement | null) => void;
}) {
  const isPhaseSelected = sel.kind === "phase" && sel.phaseId === phase.phase_id;
  const reqCount = reqsForPhase(phase).length;
  const tint = PHASE_TINT[phase.phase_id];
  const accent = PHASE_ACCENT[phase.phase_id];
  return (
    <div
      className={`phase-col ${isPhaseSelected ? "selected" : ""}`}
      style={{ background: tint, borderTop: `2px solid ${accent}` }}
    >
      <button
        className="phase-header"
        onClick={() => onSelect({ kind: "phase", phaseId: phase.phase_id })}
      >
        <span className="phase-num mono" style={{ color: accent }}>
          phase {phase.phase_number}
        </span>
        <span className="phase-name">{phase.name}</span>
        <span className="phase-meta mono">
          {reqCount} REQ{reqCount === 1 ? "" : "s"}
          {orphansCount > 0 ? ` · ${orphansCount} diagram-only` : ""}
        </span>
      </button>

      {!isLast && <div className="phase-arrow" style={{ borderColor: accent }} aria-hidden="true" />}

      {phase.sub_clusters ? (
        <div className="phase-body">
          {phase.sub_clusters.map((sc) => (
            <div key={sc.name} className="sub-cluster">
              <div className="sub-cluster-name" style={{ color: accent }}>
                {sc.name}
              </div>
              <ReqList
                reqs={sc.operating_model_reqs}
                flat={flat}
                sel={sel}
                hoverReq={hoverReq}
                onHover={onHover}
                onSelect={onSelect}
                registerRef={registerRef}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="phase-body">
          <ReqList
            reqs={phase.operating_model_reqs || []}
            flat={flat}
            sel={sel}
            hoverReq={hoverReq}
            onHover={onHover}
            onSelect={onSelect}
            registerRef={registerRef}
          />
        </div>
      )}
    </div>
  );
}

function ReqList({
  reqs,
  flat,
  sel,
  hoverReq,
  onHover,
  onSelect,
  registerRef,
}: {
  reqs: string[];
  flat: Record<string, Requirement>;
  sel: DagSelection;
  hoverReq: string | null;
  onHover: (rid: string | null) => void;
  onSelect: (s: DagSelection) => void;
  registerRef: (rid: string, el: HTMLElement | null) => void;
}) {
  return (
    <ul className="req-list">
      {reqs.map((rid) => {
        const r = flat[rid];
        const inCatalog = !!r;
        const isSel = sel.kind === "req" && sel.reqId === rid;
        const isHover = hoverReq === rid;
        return (
          <li
            key={rid}
            ref={(el) => registerRef(rid, el)}
            data-req-id={rid}
            className={`req-card ${inCatalog ? "" : "orphan"} ${isSel ? "selected" : ""} ${
              isHover ? "hover" : ""
            }`}
            onClick={() => onSelect({ kind: "req", reqId: rid })}
            onMouseEnter={() => onHover(rid)}
            onMouseLeave={() => onHover(null)}
            title={rid}
          >
            <span
              className="req-id-badge mono"
              style={{
                display: "inline-block",
                fontSize: 9,
                fontWeight: 700,
                color: "var(--text-3)",
                background: "var(--surface-alt)",
                border: "1px solid var(--border-subtle)",
                padding: "1px 5px",
                borderRadius: 2,
                marginRight: 6,
                whiteSpace: "nowrap",
              }}
            >
              {rid}
            </span>
            <span className="req-name">
              {r?.name ?? (
                PROPOSED_REQS[rid] ? (
                  <span>
                    {PROPOSED_REQS[rid].name}
                    <span
                      className="mono"
                      title={PROPOSED_REQS[rid].rationale}
                      style={{
                        marginLeft: 6,
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#854d0e",
                        background: "rgba(133, 77, 14, 0.12)",
                        padding: "1px 5px",
                        borderRadius: 2,
                      }}
                    >
                      PROPOSED
                    </span>
                  </span>
                ) : (
                  <span style={{ color: "var(--text-3)" }}>
                    diagram-only, not in catalog
                    <TermHelp term="diagram_only" label="diagram-only REQ" />
                  </span>
                )
              )}
            </span>
            {(() => {
              const displayName = (r as Requirement | undefined)?.dimension as string | undefined;
              let catalogDim = displayName ? DIM_NAME_TO_ID[displayName] : undefined;
              // Fall back to PROPOSED_REQS proposed_dimension if catalog has no entry
              if (!catalogDim && PROPOSED_REQS[rid]) {
                catalogDim = DIM_NAME_TO_ID[PROPOSED_REQS[rid].proposed_dimension];
              }
              const dim6Num = catalogDim ? DIM_9_TO_6[catalogDim] : undefined;
              const dim6 = dim6Num ? DIM_6_DEF.find((d) => d.num === dim6Num) : undefined;
              if (!dim6) return null;
              return (
                <span
                  className="req-dim6 mono"
                  title={`${dim6.name} (D${dim6.num})`}
                  style={{
                    display: "inline-block",
                    fontSize: 9,
                    fontWeight: 700,
                    color: "var(--accent)",
                    background: "var(--accent-soft)",
                    padding: "1px 5px",
                    borderRadius: 2,
                    marginLeft: 6,
                  }}
                >
                  D{dim6.num}
                </span>
              );
            })()}
          </li>
        );
      })}
    </ul>
  );
}

// SVG arc overlay — draws REQ→REQ depends_on edges on top of the grid.
function EdgesOverlay({
  gridRef,
  cardRefs,
  edges,
  hoverReq,
  selectedReq,
  tick,
  phaseAccents,
  reqPhase,
}: {
  gridRef: React.RefObject<HTMLDivElement | null>;
  cardRefs: React.RefObject<Map<string, HTMLElement>>;
  edges: Edge[];
  hoverReq: string | null;
  selectedReq: string | null;
  tick: number;
  phaseAccents: Record<string, string>;
  reqPhase: Record<string, string>;
}) {
  // Compute arc paths from current card positions.
  const paths = useMemo(() => {
    const grid = gridRef.current;
    const map = cardRefs.current;
    if (!grid || !map) return [];
    const gridRect = grid.getBoundingClientRect();
    const out: Array<{
      from: string;
      to: string;
      d: string;
      color: string;
      sameColumn: boolean;
    }> = [];
    for (const e of edges) {
      const a = map.get(e.from);
      const b = map.get(e.to);
      if (!a || !b) continue;
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      // Anchor for vertical flow: bottom-mid of source, top-mid of target.
      const ax = ar.left + ar.width / 2 - gridRect.left;
      const ay = ar.bottom - gridRect.top;
      const bx = br.left + br.width / 2 - gridRect.left;
      const by = br.top - gridRect.top;
      // Same-row = both cards are in the same horizontal band of their phase grid.
      const sameRow = Math.abs(ar.top - br.top) < 4;
      const color = phaseAccents[reqPhase[e.from]] || "#6b6b6b";
      let d: string;
      if (sameRow) {
        // Same-row edge: detour down, sweep across, come back up to target.
        const detour = 28;
        const yBelow = Math.max(ar.bottom, br.bottom) - gridRect.top + detour;
        d = `M ${ax} ${ay} C ${ax} ${yBelow}, ${bx} ${yBelow}, ${bx} ${br.bottom - gridRect.top}`;
      } else {
        // Smooth vertical cubic for cross-row / cross-phase edges.
        const dy = Math.max(40, (by - ay) * 0.5);
        d = `M ${ax} ${ay} C ${ax} ${ay + dy}, ${bx} ${by - dy}, ${bx} ${by}`;
      }
      out.push({ from: e.from, to: e.to, d, color, sameColumn: sameRow });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [edges, tick]);

  const grid = gridRef.current;
  if (!grid) return null;
  const W = grid.scrollWidth;
  const H = grid.scrollHeight;

  // Decide focus set — the highlighted REQ casts: incoming (where to===focus) + outgoing (where from===focus).
  // Selection takes priority over hover so a clicked REQ stays focused while the user reviews
  // (hovers over) each of its dependencies; hover only drives focus when nothing is selected.
  const focus = selectedReq || hoverReq;

  return (
    <svg className="dag-edges-overlay" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      <defs>
        <marker
          id="dag-arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
        </marker>
      </defs>
      {paths.map((p, i) => {
        const isFocused = !!focus && (p.from === focus || p.to === focus);
        const dimmed = !!focus && !isFocused;
        return (
          <path
            key={`${p.from}->${p.to}-${i}`}
            d={p.d}
            className={`dag-arc ${isFocused ? "focus" : ""} ${dimmed ? "dim" : ""}`}
            stroke={p.color}
            fill="none"
            strokeWidth={isFocused ? 1.6 : 0.9}
            opacity={dimmed ? 0.06 : isFocused ? 0.9 : 0.32}
            color={p.color}
            markerEnd="url(#dag-arrow)"
          />
        );
      })}
    </svg>
  );
}

export function DagDetailPanel({
  index,
  sel,
  onClear,
}: {
  index: RelationshipIndex;
  sel: DagSelection;
  onClear?: () => void;
}) {
  if (sel.kind === null) {
    return (
      <aside className="detail-panel">
        <div className="empty">Select a phase or REQ on the left. Hover a card to highlight its dependency arcs.</div>
      </aside>
    );
  }
  // Clear button — shown at the top of the panel whenever something is selected. Lets the user
  // explicitly drop the sticky selection without having to know which card to click again.
  const ClearButton = onClear ? (
    <button
      className="detail-clear mono"
      onClick={onClear}
      title="Clear selection (returns to hover-driven highlight)"
    >
      × Clear selection
    </button>
  ) : null;
  if (sel.kind === "phase") {
    const p = index.membership.composition_phases.find((x) => x.phase_id === sel.phaseId) as
      | PhaseExt
      | undefined;
    if (!p) return null;
    const reqs = reqsForPhase(p);
    const missing = reqs.filter((r) => !index.requirements.flat[r]);
    return (
      <aside className="detail-panel">
        {ClearButton}
        <div className="kicker mono">{p.phase_id}</div>
        <h2>{p.name}</h2>
        <div className="meta-line">
          phase #{p.phase_number} · {reqs.length} REQs
          {missing.length > 0 ? ` · ${missing.length} diagram-only` : ""}
        </div>
        <p className="desc">{p.description}</p>
        {p.honest_notes && (
          <>
            <h3>Honest notes</h3>
            <p className="desc" style={{ margin: 0 }}>{p.honest_notes}</p>
          </>
        )}
        {missing.length > 0 && (
          <>
            <h3>Diagram-only REQs</h3>
            <div className="meta-line mono">{missing.join(", ")}</div>
            <p className="desc" style={{ margin: 0, color: "var(--text-2)" }}>
              These REQ ids appear in the composition-phase DAG but are not in the catalog
              operating_model.json. Rendered for diagram fidelity.
            </p>
          </>
        )}
      </aside>
    );
  }

  const r = index.requirements.flat[sel.reqId];
  if (!r) {
    return (
      <aside className="detail-panel">
        {ClearButton}
        <div className="kicker mono">{sel.reqId}</div>
        <h2 style={{ color: "var(--text-2)" }}>Diagram-only REQ</h2>
        <p className="desc">
          This REQ id appears in the composition-phase DAG but is not in the catalog
          operating_model.json.
        </p>
      </aside>
    );
  }
  const meta = (r.metadata ?? {}) as Record<string, unknown>;
  const personas = (meta.personas as string[] | undefined) ?? [];
  const products = (meta.products as string[] | undefined) ?? [];
  const dependsOn = (meta.depends_on as string[] | undefined) ?? [];
  const constructs = (meta.native_constructs as string[] | undefined) ?? [];
  return (
    <aside className="detail-panel">
      {ClearButton}
      <div className="kicker mono">{sel.reqId}</div>
      <h2>{r.name}</h2>
      <div className="meta-line">
        {r.dimension ? `${r.dimension}` : ""}
        {r.category ? ` · ${r.category}` : ""}
        {r.layer ? ` · ${r.layer}` : ""}
      </div>
      <p className="desc">{r.description}</p>
      {r.customer_need && (
        <>
          <h3>Customer need</h3>
          <p className="desc" style={{ margin: 0 }}>{r.customer_need as string}</p>
        </>
      )}
      {products.length > 0 && (
        <>
          <h3>Products</h3>
          <div className="meta-line mono">{products.join(", ")}</div>
        </>
      )}
      {personas.length > 0 && (
        <>
          <h3>Personas</h3>
          <div className="meta-line mono">{personas.join(", ")}</div>
        </>
      )}
      {constructs.length > 0 && (
        <>
          <h3>Native constructs</h3>
          <div className="meta-line mono">{constructs.join(", ")}</div>
        </>
      )}
      {dependsOn.length > 0 && (
        <>
          <h3>Depends on</h3>
          <div className="meta-line mono">{dependsOn.join(", ")}</div>
        </>
      )}
      {typeof meta.solution_rationale === "string" && (
        <>
          <h3>Solution rationale</h3>
          <p className="desc" style={{ margin: 0 }}>{meta.solution_rationale as string}</p>
        </>
      )}
    </aside>
  );
}
