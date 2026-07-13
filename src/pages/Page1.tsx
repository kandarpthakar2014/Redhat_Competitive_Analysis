import { useState } from "react";
import type {
  GraphNode,
  RelationshipIndex,
} from "../types";
import { navigate } from "../router";
import {
  DIM_6_DEF,
  DIM_9_TO_6,
  L5_LAYERS,
  L5_OWNER_COLOR,
  L5_OWNER_LABEL,
  PRODUCT_L5,
  productsAtLayer,
  type L5LayerId,
  type ProductL5,
} from "../data/layer-and-dim-mapping";

interface Props {
  index: RelationshipIndex;
}

interface Selection {
  kind: "layer" | "product" | null;
  layerId?: string;        // L5LayerId in v11+ (L1-L5)
  productId?: string;
}

function chipLabel(node: GraphNode | undefined, fallback: string): string {
  if (!node) return fallback;
  return node.short_name || node.product_name || fallback;
}

function fullName(node: GraphNode | undefined, fallback: string): string {
  if (!node) return fallback;
  return node.product_name || node.short_name || fallback;
}

export default function Page1({ index }: Props) {
  const [selection, setSelection] = useState<Selection>({ kind: null });

  return (
    <div className="page1">
      <div className="page1-left">
        <div className="page-intro">
          <h1>Management stack — L1–L5 view</h1>
          <p>
            Five-layer architectural model. <strong>L4 = NCM&apos;s domain.</strong> L3 + L2 = NKP / Flow
            territory. L1 = substrate. {index.index_summary.total_products_scored} catalog products
            mapped. Boundary products (RHACM / RHACS / OADP / RHTAS / Vault) contribute a thin policy
            / fact slice at L4 with the bulk staying at L3. The{" "}
            <button
              className="link-inline"
              onClick={() => navigate({ name: "page2", tab: "dag" })}
              style={{ background: "none", border: 0, color: "var(--accent)", cursor: "pointer", padding: 0, font: "inherit" }}
            >
              Composition DAG
            </button>{" "}
            moved to Page 2 (Dimensions).
          </p>
        </div>

        <L5StackCanvas
          index={index}
          selection={selection}
          onSelect={setSelection}
        />
      </div>

      <DetailPanel index={index} selection={selection} />
    </div>
  );
}

// --------------------------------------------------------------------------------------------
// L5StackCanvas — 5-layer (L1-L5) view. Top: L5 Dev Experience. Bottom: L1 Infra.
// Each band shows primary products (live at this layer) and boundary slice (products that
// contribute a thin slice here while their bulk lives at L3).
// --------------------------------------------------------------------------------------------

function L5StackCanvas({
  index,
  selection,
  onSelect,
}: {
  index: RelationshipIndex;
  selection: Selection;
  onSelect: (s: Selection) => void;
}) {
  const layers = L5_LAYERS;

  return (
    <div className="l5-stack">
      <div className="l5-stack-note">
        <span className="rail-label">Stack convention</span>
        <p>
          Reading top-to-bottom: <strong>L5 Dev Experience</strong> → <strong>L4 Platform
          Operations (NCM)</strong> → <strong>L3 Platform Control (NKP)</strong> →
          <strong> L2 Platform Runtime</strong> → <strong>L1 Infrastructure</strong>. NCM lives at
          L4 by design; default = NKP for L3 substrate. Boundary products show their thin L4 slice in
          a separate band within L4. Per-product integration edges live on{" "}
          <span className="mono">Page 3</span>; REQ dependencies live on the{" "}
          <span className="mono">Composition DAG</span> tab.
        </p>
      </div>

      <div className="l5-bands">
        {layers.map((layer) => (
          <L5LayerBand
            key={layer.id}
            layerId={layer.id}
            layerName={layer.name}
            layerOneLiner={layer.one_liner}
            defaultOwner={layer.default_owner}
            nodes={index.graph_indices.nodes_by_id}
            selection={selection}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

function L5LayerBand({
  layerId,
  layerName,
  layerOneLiner,
  defaultOwner,
  nodes,
  selection,
  onSelect,
}: {
  layerId: L5LayerId;
  layerName: string;
  layerOneLiner: string;
  defaultOwner: ProductL5["owner"];
  nodes: Record<string, GraphNode>;
  selection: Selection;
  onSelect: (s: Selection) => void;
}) {
  // Primary products live at this layer
  const primary = productsAtLayer(layerId, false);
  // Boundary products have their secondary_layer === this layer (i.e. the slice lives here)
  const boundary = Object.values(PRODUCT_L5).filter(
    (p) => p.secondary_layer === layerId && p.primary_layer !== layerId
  );

  const isSelected = selection.kind === "layer" && selection.layerId === layerId;
  const accent = L5_OWNER_COLOR[defaultOwner];

  return (
    <article
      className={`l5-band l5-band-${layerId} ${isSelected ? "selected" : ""}`}
      style={{ borderLeftColor: accent }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest(".product-tile")) return;
        onSelect({ kind: "layer", layerId });
      }}
    >
      <div className="l5-band-meta">
        <div className="l5-band-id-row">
          <span className="l5-band-id mono">{layerId}</span>
          <span
            className="l5-band-owner"
            style={{ background: accent }}
          >
            {L5_OWNER_LABEL[defaultOwner]}
          </span>
        </div>
        <div className="l5-band-name">{layerName}</div>
        <div className="l5-band-oneliner">{layerOneLiner}</div>
        <div className="l5-band-count mono">
          {primary.length} primary{boundary.length > 0 ? ` · ${boundary.length} boundary slice` : ""}
        </div>
      </div>

      <div className="l5-band-products-area">
        <div className="l5-band-products">
          {primary.map((p) => (
            <ProductTile
              key={p.product_id}
              prod={p}
              node={nodes[p.product_id]}
              selection={selection}
              onSelect={onSelect}
              layerId={layerId}
            />
          ))}
          {primary.length === 0 && (
            <span className="l5-band-empty mono">No primary products at this layer.</span>
          )}
        </div>
        {boundary.length > 0 && (
          <div className="l5-band-boundary">
            <div className="l5-band-boundary-head mono">
              Boundary slice — bulk lives at L3
            </div>
            <div className="l5-band-products">
              {boundary.map((p) => (
                <ProductTile
                  key={p.product_id}
                  prod={p}
                  node={nodes[p.product_id]}
                  selection={selection}
                  onSelect={onSelect}
                  layerId={layerId}
                  isBoundarySlice
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}

function ProductTile({
  prod,
  node,
  selection,
  onSelect,
  layerId,
  isBoundarySlice = false,
}: {
  prod: ProductL5;
  node: GraphNode | undefined;
  selection: Selection;
  onSelect: (s: Selection) => void;
  layerId: L5LayerId;
  isBoundarySlice?: boolean;
}) {
  const isProductSelected =
    selection.kind === "product" && selection.productId === prod.product_id;
  const label = chipLabel(node, prod.product_id);
  const full = fullName(node, prod.product_id);
  const accent = L5_OWNER_COLOR[prod.owner];

  return (
    <button
      data-product-id={prod.product_id}
      className={`product-tile l5-tile ${isProductSelected ? "selected" : ""} ${
        isBoundarySlice ? "boundary" : ""
      }`}
      style={{ borderLeft: `3px solid ${accent}` }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect({ kind: "product", productId: prod.product_id, layerId });
      }}
      title={`${prod.product_id} · ${full}${
        prod.boundary_note ? "\n\n" + prod.boundary_note : ""
      }`}
    >
      <span className="pt-name">{label}</span>
      <span className="pt-l5-owner mono" style={{ color: accent }}>
        {L5_OWNER_LABEL[prod.owner]}
      </span>
    </button>
  );
}

function DetailPanel({ index, selection }: { index: RelationshipIndex; selection: Selection }) {
  if (selection.kind === null) {
    return (
      <aside className="detail-panel">
        <div className="empty">Select a layer or product on the left.</div>
      </aside>
    );
  }
  if (selection.kind === "layer" && selection.layerId) {
    return <L5LayerDetail layerId={selection.layerId as L5LayerId} nodes={index.graph_indices.nodes_by_id} />;
  }
  if (selection.kind === "product" && selection.productId) {
    return <ProductDetail index={index} productId={selection.productId} />;
  }
  return null;
}

function L5LayerDetail({
  layerId,
  nodes,
}: {
  layerId: L5LayerId;
  nodes: Record<string, GraphNode>;
}) {
  const layer = L5_LAYERS.find((l) => l.id === layerId);
  if (!layer) {
    return <aside className="detail-panel"><div className="empty">Unknown layer.</div></aside>;
  }
  const primary = productsAtLayer(layerId, false);
  const boundary = Object.values(PRODUCT_L5).filter(
    (p) => p.secondary_layer === layerId && p.primary_layer !== layerId
  );

  return (
    <aside className="detail-panel">
      <div className="kicker mono">{layerId}</div>
      <h2>{layer.name}</h2>
      <div className="meta-line">
        <span
          className="dp-table-tag"
          style={{ background: L5_OWNER_COLOR[layer.default_owner], color: "#fff", padding: "2px 8px", borderRadius: 2, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}
        >
          {L5_OWNER_LABEL[layer.default_owner]}
        </span>
        <span style={{ marginLeft: 8 }}>
          {primary.length} primary · {boundary.length} boundary slice
        </span>
      </div>
      <p className="desc">{layer.one_liner}</p>

      <h3>Primary products at {layerId}</h3>
      <table className="dp-table">
        <tbody>
          {primary.map((p) => (
            <tr key={p.product_id}>
              <td>
                <span className="id mono">{p.product_id}</span>{" "}
                <span style={{ marginLeft: 6 }}>{nodes[p.product_id]?.product_name || p.product_id}</span>
              </td>
              <td className="role">
                <span style={{ color: L5_OWNER_COLOR[p.owner], fontWeight: 600 }}>
                  {L5_OWNER_LABEL[p.owner]}
                </span>
              </td>
            </tr>
          ))}
          {primary.length === 0 && (
            <tr><td colSpan={2} style={{ color: "var(--text-3)" }}>None.</td></tr>
          )}
        </tbody>
      </table>

      {boundary.length > 0 && (
        <>
          <h3>Boundary slice (bulk at L3)</h3>
          <table className="dp-table">
            <tbody>
              {boundary.map((p) => (
                <tr key={p.product_id}>
                  <td>
                    <span className="id mono">{p.product_id}</span>{" "}
                    <span style={{ marginLeft: 6 }}>{nodes[p.product_id]?.product_name || p.product_id}</span>
                  </td>
                  <td className="role" style={{ fontSize: "var(--fz-xs)" }}>
                    {p.ncm_slice ?? "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </aside>
  );
}

function ProductDetail({ index, productId }: { index: RelationshipIndex; productId: string }) {
  const node = index.graph_indices.nodes_by_id[productId];
  const pv = index.product_centric_view[productId];

  if (!node) {
    return (
      <aside className="detail-panel">
        <div className="empty">Unknown product: {productId}</div>
      </aside>
    );
  }

  const isExternal = node.node_type !== "catalog_product";
  const membership = pv?.membership;
  const dimensionIds = membership?.operating_model_dimensions ?? [];

  // 6-dim memberships derived from the 9-dim catalog data
  const dim6Set = new Set<number>();
  for (const d of dimensionIds) {
    const six = DIM_9_TO_6[d];
    if (six) dim6Set.add(six);
  }
  const dim6 = Array.from(dim6Set).sort();

  const outboundCount = pv?.outbound_edges?.length ?? 0;
  const inboundCount = pv?.inbound_edges?.length ?? 0;
  const flowsCount = pv?.flows_appearing_in?.length ?? 0;
  const reqsCount = pv?.reqs_owned?.length ?? node.reqs_owned?.length ?? 0;

  // L1-L5 placement
  const l5 = PRODUCT_L5[productId];

  return (
    <aside className="detail-panel">
      <div className="kicker mono">{productId}</div>
      <h2>{node.product_name}</h2>
      <div className="meta-line">
        {node.vendor ? `${node.vendor} · ` : ""}
        {isExternal ? "external stub" : "catalog product"}
        {node.short_name && node.short_name !== node.product_name ? ` · ${node.short_name}` : ""}
      </div>

      {l5 && (
        <div style={{ margin: "10px 0", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span
            style={{
              background: "var(--bg-alt)",
              border: "1px solid var(--border)",
              padding: "3px 8px",
              borderRadius: 2,
              fontSize: 11,
              fontWeight: 700,
              fontFamily: "var(--font-mono)",
            }}
          >
            {l5.primary_layer}
          </span>
          <span
            style={{
              background: L5_OWNER_COLOR[l5.owner],
              color: "#fff",
              padding: "3px 8px",
              borderRadius: 2,
              fontSize: 10,
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            {L5_OWNER_LABEL[l5.owner]}
          </span>
          {l5.secondary_layer && (
            <span
              style={{
                background: "var(--bg-alt)",
                border: "1px dashed var(--border)",
                padding: "3px 8px",
                borderRadius: 2,
                fontSize: 11,
                fontFamily: "var(--font-mono)",
              }}
            >
              + slice at {l5.secondary_layer}
            </span>
          )}
        </div>
      )}

      {membership?.primary_role && <p className="desc">{membership.primary_role}</p>}

      {l5?.boundary_note && (
        <div
          style={{
            background: "var(--surface-alt)",
            borderLeft: "3px solid var(--text-3)",
            padding: "8px 12px",
            fontSize: "var(--fz-sm)",
            color: "var(--text-2)",
            margin: "var(--sp-2) 0",
            lineHeight: 1.5,
          }}
        >
          <strong>Boundary product.</strong> {l5.boundary_note}
        </div>
      )}

      {l5?.is_boundary && (l5.ncm_slice || l5.nkp_slice) && (
        <>
          <h3>Decomposition</h3>
          <table className="dp-table">
            <tbody>
              {l5.ncm_slice && (
                <tr>
                  <td style={{ width: 80 }}>
                    <span style={{ color: L5_OWNER_COLOR.ncm, fontWeight: 700, fontSize: 11 }}>
                      NCM (L4)
                    </span>
                  </td>
                  <td className="role">{l5.ncm_slice}</td>
                </tr>
              )}
              {l5.nkp_slice && (
                <tr>
                  <td style={{ width: 80 }}>
                    <span style={{ color: L5_OWNER_COLOR.nkp, fontWeight: 700, fontSize: 11 }}>
                      NKP (L3)
                    </span>
                  </td>
                  <td className="role">{l5.nkp_slice}</td>
                </tr>
              )}
            </tbody>
          </table>
        </>
      )}

      <h3>At-a-glance</h3>
      <table className="dp-table">
        <tbody>
          <tr><td>Edges (out / in)</td><td className="mono">{outboundCount} / {inboundCount}</td></tr>
          <tr><td>REQs owned</td><td className="mono">{reqsCount}</td></tr>
          <tr><td>Flows appearing in</td><td className="mono">{flowsCount}</td></tr>
        </tbody>
      </table>

      {dim6.length > 0 && (
        <>
          <h3>6-dimension memberships</h3>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {dim6.map((n) => {
              const def = DIM_6_DEF.find((d) => d.num === n);
              if (!def) return null;
              return (
                <button
                  key={n}
                  onClick={() => navigate({ name: "page2", dimensionId: def.catalog_subdimensions[0] })}
                  style={{
                    background: "var(--bg-alt)",
                    border: "1px solid var(--border)",
                    borderLeft: "3px solid var(--accent)",
                    padding: "4px 10px",
                    borderRadius: 2,
                    fontSize: "var(--fz-xs)",
                    color: "var(--text-1)",
                    cursor: "pointer",
                  }}
                >
                  <span className="mono" style={{ fontWeight: 700, marginRight: 6, color: "var(--accent)" }}>
                    D{n}
                  </span>
                  {def.short_name}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div style={{ marginTop: "var(--sp-4)" }}>
        <button
          className="primary-link"
          onClick={() => navigate({ name: "page3", productId })}
        >
          Open full product page →
        </button>
      </div>
    </aside>
  );
}

