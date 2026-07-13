import { useEffect, useMemo, useRef, useState } from "react";
import type { DimensionView, RelationshipIndex } from "../types";
import { navigate } from "../router";
import { humanizeInteractionType } from "../format";
import TermHelp from "../components/TermHelp";
import { DagCanvas, DagDetailPanel, type DagSelection } from "./Page1Dag";
import {
  DIM_6_DEF,
  DIM_9_TO_6,
  type Dim6Id,
} from "../data/layer-and-dim-mapping";

interface Props {
  index: RelationshipIndex;
  initialDimensionId?: string;
  tab?: "dimensions" | "dag";
  initialReqId?: string;
  onTabChange?: (tab: "dimensions" | "dag") => void;
}

// Requirement entries as they live inside dimension_centric_view[*].requirements_in_dimension.
interface DimReq {
  req_id: string;
  req_name: string;
  description: string;
  customer_need: string;
  products_per_catalog?: string[];
  native_constructs?: string[];
  solution_rationale?: string;
  personas?: string[];
  workload_types?: string[];
}
interface DimViewExt extends DimensionView {
  operating_model_reqs?: string[];
  honest_notes?: string;
  requirements_in_dimension?: DimReq[];
  requirement_ids?: string[];
}

export default function Page2({ index, initialDimensionId, tab = "dimensions", initialReqId, onTabChange }: Props) {
  const dimensions = Object.values(index.dimension_centric_view) as DimViewExt[];
  const groupedBy6 = useMemo(() => groupByDim6(dimensions), [dimensions]);

  // DAG selection state (only relevant in DAG tab)
  const [dagSel, setDagSel] = useState<DagSelection>(() =>
    initialReqId ? { kind: "req", reqId: initialReqId } : { kind: null }
  );
  useEffect(() => {
    if (initialReqId) setDagSel({ kind: "req", reqId: initialReqId });
  }, [initialReqId]);

  // Resolve initial selection from deep link if it points to a known dimension.
  const seeded = initialDimensionId && index.dimension_centric_view[initialDimensionId]
    ? initialDimensionId
    : dimensions[0]?.dimension_id || "";

  const [selectedId, setSelectedId] = useState<string>(seeded);

  // If the deep-linked dimension changes after mount (user pastes a new URL or hits back),
  // update the selection.
  useEffect(() => {
    if (initialDimensionId && index.dimension_centric_view[initialDimensionId]) {
      setSelectedId(initialDimensionId);
    }
  }, [initialDimensionId, index]);

  // Selecting from the left rail also updates the URL so reload/back work.
  const selectDimension = (id: string) => {
    setSelectedId(id);
    navigate({ name: "page2", dimensionId: id });
  };

  const dim = index.dimension_centric_view[selectedId] as DimViewExt | undefined;
  const flowsForDim = index.flow_indices.flows_by_dimension[selectedId] || [];

  // Scroll main panel to top whenever a different dimension is selected.
  const mainRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (mainRef.current) mainRef.current.scrollTop = 0;
  }, [selectedId]);

  // DAG view — full-width canvas; detail sidebar only appears once the user clicks a card / phase.
  if (tab === "dag") {
    const hasSelection = dagSel.kind !== null;
    return (
      <div className={`page1 ${hasSelection ? "" : "no-sidebar"}`}>
        <div className="page1-left">
          <div className="page-intro">
            <h1>Composition DAG — phases × REQs × dependencies</h1>
            <p>
              REQ dependency graph organized into 4 composition phases (Platform Foundation →
              Compliant Shell → Platform Services → Dev/Ops/Security Workloads). Each REQ shows
              its 6-dimension D-badge. Hover to preview a REQ&apos;s inbound dependencies; click
              to make the focus sticky and open the drill-down panel. Click <em>Clear selection</em>
              {" "}in the panel to drop it.
            </p>
            <div className="tab-bar">
              <button
                className={tab === ("dimensions" as string) ? "active" : ""}
                onClick={() => onTabChange?.("dimensions")}
              >
                Dimensions view
              </button>
              <button
                className={tab === ("dag" as string) ? "active" : ""}
                onClick={() => onTabChange?.("dag")}
              >
                Composition DAG
              </button>
            </div>
          </div>
          <DagCanvas
            index={index}
            sel={dagSel}
            onSelect={setDagSel}
            initialReqId={initialReqId}
          />
        </div>
        {hasSelection && (
          <DagDetailPanel
            index={index}
            sel={dagSel}
            onClear={() => setDagSel({ kind: null })}
          />
        )}
      </div>
    );
  }

  return (
    <div className="page2">
      <div className="page2-top">
        <div className="page-intro page2-intro">
          <h1>Operating-model dimensions — 6 categories of L4 (NCM&apos;s domain)</h1>
          <p>
            Six dimensions break down the L4 Platform Operations layer (NCM&apos;s domain) into MECE-ish
            customer-need containers. Underneath, the catalog has 9 sub-dimensions; they fold cleanly
            into these 6. The pre-provisioning-approval row is the structural gap — no native Red Hat
            product owns it (Whitespace WIN).
          </p>
          <div className="tab-bar">
            <button className="active" onClick={() => onTabChange?.("dimensions")}>
              Dimensions view
            </button>
            <button onClick={() => onTabChange?.("dag")}>Composition DAG</button>
          </div>
        </div>
        <DimProductMatrix
          index={index}
          dimensions={dimensions}
          selectedId={selectedId}
          onSelect={selectDimension}
        />
      </div>
      <div className="page2-left">
        <div className="page-intro page2-rail-intro">
          <div className="rail-label">6 dimensions of L4 / NCM</div>
        </div>
        <div className="dim-rail">
          {DIM_6_DEF.map((d6) => {
            const subDims = groupedBy6[d6.num] || [];
            return (
              <div key={d6.num} className="dim-cat dim-cat-6">
                <div className="dim-cat-label dim-cat-6-head">
                  <span className="dim-cat-6-num mono">D{d6.num}</span>
                  <span className="dim-cat-6-name">{d6.short_name}</span>
                  <span className="dim-cat-6-full">{d6.name}</span>
                </div>
                <ul>
                  {subDims.map((d) => {
                    const isSel = d.dimension_id === selectedId;
                    const isGap = d.dimension_id === "pre_provisioning_approval";
                    return (
                      <li
                        key={d.dimension_id}
                        className={`dim-row ${isSel ? "selected" : ""} ${isGap ? "gap" : ""}`}
                        onClick={() => selectDimension(d.dimension_id)}
                        title={d.dimension_id}
                      >
                        <span className="dim-name">↳ {d.name}</span>
                        <span className="dim-count mono">
                          {d.products?.length ?? 0}p
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      <div className="page2-main" ref={mainRef}>
        {!dim ? (
          <div className="empty">Select a dimension on the left.</div>
        ) : (
          <DimensionPanel
            index={index}
            dim={dim}
            flowsForDim={flowsForDim}
          />
        )}
      </div>
    </div>
  );
}

// Compact dimension × product matrix sitting under the intro. Each filled cell means the product
// participates in that dimension. The pre_provisioning_approval row is the documented gap.
function DimProductMatrix({
  index,
  dimensions,
  selectedId,
  onSelect,
}: {
  index: RelationshipIndex;
  dimensions: DimViewExt[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  // Collect all unique product ids across all dimensions, ordered by total membership count
  // (most-cross-cutting first).
  const productIds = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const d of dimensions) {
      for (const pid of d.products || []) counts[pid] = (counts[pid] || 0) + 1;
    }
    return Object.keys(counts).sort((a, b) => {
      const cmp = counts[b] - counts[a];
      if (cmp !== 0) return cmp;
      return a.localeCompare(b);
    });
  }, [dimensions]);

  const [hoverPid, setHoverPid] = useState<string | null>(null);

  return (
    <div className="dpm-wrap">
      <div className="dpm-title">
        <span className="rail-label">Dimension × product matrix</span>
        <span className="dpm-help">
          {productIds.length} products across the catalog&apos;s {dimensions.length} sub-dimensions
          (which roll up to the 6 dimensions on the left) · click any cell or row to drill in
        </span>
      </div>
      <div className="dpm-scroll">
        <table className="dpm-table">
          <thead>
            <tr>
              <th className="dpm-corner" />
              {productIds.map((pid) => {
                const node = index.graph_indices.nodes_by_id[pid];
                const label = node?.short_name || node?.product_name || pid;
                return (
                  <th
                    key={pid}
                    className={`dpm-col-th ${hoverPid === pid ? "hl" : ""}`}
                    onMouseEnter={() => setHoverPid(pid)}
                    onMouseLeave={() => setHoverPid(null)}
                    title={`${label} (${pid})`}
                  >
                    <div className="dpm-col-th-inner">{label}</div>
                  </th>
                );
              })}
              <th className="dpm-count-th mono">N</th>
            </tr>
          </thead>
          <tbody>
            {dimensions.map((d) => {
              const products = new Set(d.products || []);
              const isGap = d.dimension_id === "pre_provisioning_approval";
              const isSel = d.dimension_id === selectedId;
              return (
                <tr
                  key={d.dimension_id}
                  className={`dpm-row ${isSel ? "selected" : ""} ${isGap ? "gap" : ""}`}
                >
                  <th
                    className="dpm-row-th"
                    onClick={() => onSelect(d.dimension_id)}
                    title={d.dimension_id}
                  >
                    <span>{d.name}</span>
                  </th>
                  {productIds.map((pid) => {
                    const owns = products.has(pid);
                    const role = (d.products_role || {})[pid];
                    return (
                      <td
                        key={pid}
                        className={`dpm-cell ${owns ? "owns" : ""} ${
                          hoverPid === pid ? "hl-col" : ""
                        }`}
                        onClick={() => onSelect(d.dimension_id)}
                        onMouseEnter={() => setHoverPid(pid)}
                        onMouseLeave={() => setHoverPid(null)}
                        title={owns ? `${pid} — ${role || "participates"}` : ""}
                      />
                    );
                  })}
                  <td className={`dpm-count mono ${isGap ? "gap-count" : ""}`}>
                    {(d.products || []).length}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function groupByDim6(dims: DimViewExt[]): Record<Dim6Id, DimViewExt[]> {
  const out: Record<Dim6Id, DimViewExt[]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const d of dims) {
    const num = DIM_9_TO_6[d.dimension_id];
    if (num) out[num].push(d);
  }
  return out;
}

function DimensionPanel({
  index,
  dim,
  flowsForDim,
}: {
  index: RelationshipIndex;
  dim: DimViewExt;
  flowsForDim: string[];
}) {
  const isGap = dim.dimension_id === "pre_provisioning_approval";
  const productsRole = dim.products_role || {};
  const reqs = dim.requirements_in_dimension || [];

  // Group REQs by customer_need
  const byCustomerNeed = useMemo(() => {
    const m = new Map<string, DimReq[]>();
    for (const r of reqs) {
      const cn = r.customer_need || "—";
      if (!m.has(cn)) m.set(cn, []);
      m.get(cn)!.push(r);
    }
    return Array.from(m.entries());
  }, [reqs]);

  // Edges relevant to this dimension: those that reference any REQ in this dimension
  // via flows. (No direct REQ→edge link; we approximate by collecting edges traversed
  // in flows that exercise this dimension.)
  const relevantEdges = useMemo(() => {
    const set = new Set<string>();
    for (const fid of flowsForDim) {
      const f = index.flow_indices.flows_by_id[fid];
      if (!f) continue;
      for (const step of f.steps || []) {
        for (const eid of step.edges_traversed || []) set.add(eid);
      }
    }
    return Array.from(set);
  }, [flowsForDim, index]);

  // 6-dim rollup for this catalog dimension
  const dim6Num = DIM_9_TO_6[dim.dimension_id];
  const dim6 = dim6Num ? DIM_6_DEF.find((d) => d.num === dim6Num) : undefined;

  return (
    <div className="dim-panel">
      <div className="dim-panel-head" title={dim.dimension_id}>
        {dim6 && (
          <div className="dim-rollup-banner">
            <span className="dim-rollup-label mono">Rolls up to</span>
            <span className="dim-rollup-num mono">D{dim6.num}</span>
            <span className="dim-rollup-name">{dim6.name}</span>
            <span className="dim-rollup-slice">
              <span className="dim-rollup-slice-label mono">NCM (L4)</span>
              {dim6.ncm_slice}
            </span>
          </div>
        )}
        <h2>{dim.name}</h2>
        <div className="meta-line">
          {dim.category}
          {dim.licensing_note ? ` · ${dim.licensing_note}` : ""}
        </div>
        {dim.description && <p className="desc">{dim.description}</p>}
        {dim.tagline_from_diagram && (
          <div className="dim-tagline mono">"{dim.tagline_from_diagram}"</div>
        )}
      </div>

      {isGap && (
        <div className="gap-callout">
          <div className="gap-label mono">structural gap</div>
          <div className="gap-title">No native Red Hat / IBM product owns this dimension</div>
          <div className="gap-body">
            Customers compose <strong>ServiceNow + RHDH + AAP</strong> (or ServiceNow approval gate
            → AAP execution → GitOps sync) to fill the pre-provisioning-approval gap. This is a
            documented composition pattern, not a single-product offering.
          </div>
          <div className="gap-footer">
            <span className="mono">Flows that exercise the gap-fill pattern:</span>
            {flowsForDim.length === 0 && <span className="mono">none in catalog</span>}
            {flowsForDim.map((fid) => (
              <button
                key={fid}
                className="flow-pill"
                onClick={() => navigate({ name: "page4", flowId: fid })}
                title="Open trace on Page 4"
              >
                {fid}
              </button>
            ))}
          </div>
        </div>
      )}

      {dim.honest_notes && (
        <section className="p2-section">
          <h3>
            Honest notes
            <TermHelp term="honest_notes" label="honest notes" />
          </h3>
          <p className="desc">{dim.honest_notes}</p>
        </section>
      )}

      <section className="p2-section">
        <h3>
          Customer needs
          <TermHelp term="customer_need" label="customer need" /> &amp; requirements
          <TermHelp term="req" label="REQ" /> ({reqs.length})
        </h3>
        {byCustomerNeed.length === 0 && (
          <p className="section-help">No requirements recorded for this dimension.</p>
        )}
        <div className="cn-groups">
          {byCustomerNeed.map(([cn, rs]) => (
            <div key={cn} className="cn-group">
              <div className="cn-header">{cn}</div>
              <ul className="req-rows">
                {rs.map((r) => (
                  <li
                    key={r.req_id}
                    className="req-row clickable"
                    title={`${r.req_id} — open in Composition DAG`}
                    onClick={() => navigate({ name: "page2", tab: "dag", reqId: r.req_id })}
                  >
                    <div className="req-row-head">
                      <span className="req-name">{r.req_name}</span>
                    </div>
                    <p className="req-desc">{r.description}</p>
                    <div className="req-attrs">
                      {r.products_per_catalog && r.products_per_catalog.length > 0 && (
                        <div className="req-attr">
                          <span className="req-attr-label mono">products</span>
                          <span>{r.products_per_catalog.join(", ")}</span>
                        </div>
                      )}
                      {r.native_constructs && r.native_constructs.length > 0 && (
                        <div className="req-attr">
                          <span className="req-attr-label mono">constructs</span>
                          <span>{r.native_constructs.join(", ")}</span>
                        </div>
                      )}
                      {r.personas && r.personas.length > 0 && (
                        <div className="req-attr">
                          <span className="req-attr-label mono">personas</span>
                          <span>{r.personas.join(", ")}</span>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="p2-section">
        <h3>Products solving ({dim.products?.length ?? 0})</h3>
        {(dim.products ?? []).length === 0 ? (
          <p className="section-help">
            {isGap
              ? "Zero — this is the gap. See callout above."
              : "No products recorded against this dimension."}
          </p>
        ) : (
          <ul className="product-roles">
            {dim.products!.map((pid) => (
              <li key={pid} className="product-role-row" title={pid}>
                <div className="product-role-head">
                  <button
                    className="product-link"
                    onClick={() => navigate({ name: "page3", productId: pid })}
                  >
                    {index.graph_indices.nodes_by_id[pid]?.product_name || pid}
                  </button>
                </div>
                {productsRole[pid] && <div className="product-role">{productsRole[pid]}</div>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="p2-section">
        <h3>Flows exercising this dimension ({flowsForDim.length})</h3>
        {flowsForDim.length === 0 ? (
          <p className="section-help">No flows reference this dimension.</p>
        ) : (
          <ul className="flow-list">
            {flowsForDim.map((fid) => {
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

      <section className="p2-section">
        <h3>Relevant integration edges ({relevantEdges.length})</h3>
        {relevantEdges.length === 0 ? (
          <p className="section-help">No edges surfaced via flows in this dimension.</p>
        ) : (
          <ul className="edge-summary-list">
            {relevantEdges.slice(0, 25).map((eid) => {
              const e = index.graph_indices.edges_by_id[eid];
              if (!e) return null;
              const srcName =
                index.graph_indices.nodes_by_id[e.source]?.short_name ||
                index.graph_indices.nodes_by_id[e.source]?.product_name ||
                e.source;
              const tgtName =
                index.graph_indices.nodes_by_id[e.target]?.short_name ||
                index.graph_indices.nodes_by_id[e.target]?.product_name ||
                e.target;
              return (
                <li key={eid} className="edge-summary-row" title={eid}>
                  <span className="edge-summary-flow">
                    <span>{srcName}</span>
                    <span className="edge-summary-arrow">→</span>
                    <span>{tgtName}</span>
                  </span>
                  <span className="edge-summary-it">
                    {humanizeInteractionType(e.interaction_type)}
                  </span>
                </li>
              );
            })}
            {relevantEdges.length > 25 && (
              <li className="section-help">
                + {relevantEdges.length - 25} more — full edge detail on Page 3 per product.
              </li>
            )}
          </ul>
        )}
      </section>
    </div>
  );
}
