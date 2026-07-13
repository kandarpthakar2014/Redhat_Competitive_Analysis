import { useMemo, useState } from "react";
import type { CapabilityScoreMap, RelationshipIndex } from "../types";
import { navigate } from "../router";
import TermHelp from "../components/TermHelp";

interface Props {
  index: RelationshipIndex;
}

interface DimMeta {
  id: string;
  label: string;
  anchor5: string;
  anchor1: string;
}
const DIMENSIONS: DimMeta[] = [
  { id: "api_quality", label: "API Quality", anchor5: "ocp", anchor1: "pagerduty" },
  { id: "ecosystem_depth", label: "Ecosystem Depth", anchor5: "rhdh", anchor1: "rhtas" },
  { id: "config_control", label: "Config Control", anchor5: "rhacs", anchor1: "kubecost" },
  { id: "data_freedom", label: "Data Freedom", anchor5: "argo-cd", anchor1: "servicenow" },
];

type SortKey = "product" | "sum" | string;
type SortDir = "asc" | "desc";

interface CellSelection {
  productId: string;
  dimensionId: string;
}

export default function Page5({ index }: Props) {
  const productIds = useMemo(
    () =>
      Object.keys(index.product_centric_view).filter((pid) => {
        const cs = index.product_centric_view[pid].capability_scores;
        return cs && Object.keys(cs).length > 0;
      }),
    [index]
  );
  const [sortKey, setSortKey] = useState<SortKey>("product");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [selected, setSelected] = useState<CellSelection | null>(null);
  const [hoverProduct, setHoverProduct] = useState<string | null>(null);
  const [hoverDimension, setHoverDimension] = useState<string | null>(null);

  const sorted = useMemo(() => {
    const arr = productIds.slice();
    arr.sort((a, b) => {
      const cmp = compareBy(a, b, sortKey, index);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return arr;
  }, [productIds, sortKey, sortDir, index]);

  const onHeaderClick = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setSortDir(k === "product" ? "asc" : "desc");
    }
  };

  // Per-dimension score distribution {1..5 → count}
  const distributions = useMemo(() => {
    const out: Record<string, number[]> = {};
    for (const d of DIMENSIONS) {
      const counts = [0, 0, 0, 0, 0, 0]; // index 0 = unused, 1..5
      for (const pid of productIds) {
        const s = index.product_centric_view[pid].capability_scores[d.id]?.score;
        if (s && s >= 1 && s <= 5) counts[s]++;
      }
      out[d.id] = counts;
    }
    return out;
  }, [productIds, index]);

  return (
    <div className="page5">
      <div className="page5-left">
        <div className="page-intro">
          <h1>Capability heatmap</h1>
          <p>
            {productIds.length} products × {DIMENSIONS.length} dimensions.{" "}
            <strong>Comparative-relative</strong>
            <TermHelp term="comparative_relative" label="comparative-relative" /> scoring against
            anchored exemplars
            <TermHelp term="anchor" label="anchor 5 / anchor 1" /> — a 1 doesn't mean bad in
            absolute terms, it means relatively weakest among this catalog. Summing or averaging
            across dimensions is meaningless.
          </p>
        </div>

        <div className="anchors-strip">
          {DIMENSIONS.map((d) => (
            <div
              key={d.id}
              className={`anchor-cell ${hoverDimension === d.id ? "hl" : ""}`}
              onMouseEnter={() => setHoverDimension(d.id)}
              onMouseLeave={() => setHoverDimension(null)}
            >
              <div className="anchor-dim mono">{d.label}</div>
              <div className="anchor-vals">
                <div>
                  <span className="anchor-pill anchor-best">5</span>{" "}
                  <button
                    className="anchor-name-link"
                    onClick={() => navigate({ name: "page3", productId: d.anchor5 })}
                    title={d.anchor5}
                  >
                    {index.graph_indices.nodes_by_id[d.anchor5]?.short_name || d.anchor5}
                  </button>
                </div>
                <div>
                  <span className="anchor-pill anchor-worst">1</span>{" "}
                  <button
                    className="anchor-name-link"
                    onClick={() => navigate({ name: "page3", productId: d.anchor1 })}
                    title={d.anchor1}
                  >
                    {index.graph_indices.nodes_by_id[d.anchor1]?.short_name || d.anchor1}
                  </button>
                </div>
              </div>
              <Distribution dist={distributions[d.id]} />
            </div>
          ))}
        </div>

        <div className="heatmap-scroll">
          <table className="heatmap-table">
            <thead>
              <tr>
                <th
                  className={`sortable product-col-th ${
                    sortKey === "product" ? `sorted-${sortDir}` : ""
                  }`}
                  onClick={() => onHeaderClick("product")}
                >
                  Product {sortKey === "product" && <SortGlyph dir={sortDir} />}
                </th>
                {DIMENSIONS.map((d) => (
                  <th
                    key={d.id}
                    className={`sortable score-th ${
                      sortKey === d.id ? `sorted-${sortDir}` : ""
                    } ${hoverDimension === d.id ? "hl" : ""}`}
                    onClick={() => onHeaderClick(d.id)}
                    onMouseEnter={() => setHoverDimension(d.id)}
                    onMouseLeave={() => setHoverDimension(null)}
                  >
                    <div>{d.label}</div>
                    {sortKey === d.id && <SortGlyph dir={sortDir} />}
                  </th>
                ))}
                <th
                  className={`sortable score-th sum-th ${
                    sortKey === "sum" ? `sorted-${sortDir}` : ""
                  }`}
                  onClick={() => onHeaderClick("sum")}
                  title="Sum is shown for sort convenience only. Comparative-relative scores should not be added together."
                >
                  <div>
                    Σ <span style={{ color: "var(--text-3)" }}>(sort only)</span>
                    <TermHelp term="sum_sort_only" label="Σ (sort only)" />
                  </div>
                  {sortKey === "sum" && <SortGlyph dir={sortDir} />}
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((pid) => {
                const node = index.graph_indices.nodes_by_id[pid];
                const scores = index.product_centric_view[pid].capability_scores;
                const sum = sumScores(scores);
                const isAnyAnchor5 = DIMENSIONS.some((d) => pid === d.anchor5);
                const isAnyAnchor1 = DIMENSIONS.some((d) => pid === d.anchor1);
                const rowHover = hoverProduct === pid;
                return (
                  <tr
                    key={pid}
                    className={`hm-row ${rowHover ? "hl" : ""} ${
                      isAnyAnchor5 ? "any-anchor-best" : ""
                    } ${isAnyAnchor1 ? "any-anchor-worst" : ""}`}
                    onMouseEnter={() => setHoverProduct(pid)}
                    onMouseLeave={() => setHoverProduct(null)}
                  >
                    <th className="product-cell" title={pid}>
                      <button
                        className="product-link"
                        onClick={() => navigate({ name: "page3", productId: pid })}
                      >
                        {node?.short_name || node?.product_name || pid}
                      </button>
                    </th>
                    {DIMENSIONS.map((d) => {
                      const score = scores[d.id]?.score;
                      const isAnchor5 = pid === d.anchor5;
                      const isAnchor1 = pid === d.anchor1;
                      const isSel =
                        selected?.productId === pid && selected?.dimensionId === d.id;
                      const colHl = hoverDimension === d.id;
                      return (
                        <td
                          key={d.id}
                          className={`score-cell score-${score || 0} ${
                            isSel ? "selected" : ""
                          } ${isAnchor5 ? "anchor-best-cell" : ""} ${
                            isAnchor1 ? "anchor-worst-cell" : ""
                          } ${colHl ? "hl-col" : ""}`}
                          onClick={() => setSelected({ productId: pid, dimensionId: d.id })}
                          onMouseEnter={() => setHoverDimension(d.id)}
                          onMouseLeave={() => setHoverDimension(null)}
                          title={score ? `${score} / 5` : "no score"}
                        >
                          <span className="score-num mono">{score ?? "—"}</span>
                        </td>
                      );
                    })}
                    <td className="sum-cell mono">{sum}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <CellDetail index={index} selected={selected} />
    </div>
  );
}

// Tiny inline distribution bar (counts of 1..5 scores per dimension).
function Distribution({ dist }: { dist: number[] }) {
  const total = dist.reduce((acc, x) => acc + x, 0);
  if (total === 0) return null;
  return (
    <div className="distribution">
      <div className="distribution-label mono">distribution</div>
      <div className="distribution-bars" title={`1..5 counts: ${dist.slice(1).join(" / ")}`}>
        {[1, 2, 3, 4, 5].map((n) => {
          const count = dist[n];
          const pct = total > 0 ? (count / total) * 100 : 0;
          return (
            <div key={n} className={`dist-segment score-${n}`} style={{ flexGrow: count }}>
              {count > 0 && <span className="dist-segment-count mono">{count}</span>}
              <span className="dist-segment-tick mono">{n}</span>
              <span className="dist-segment-pct mono" style={{ opacity: 0 }}>
                {pct.toFixed(0)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SortGlyph({ dir }: { dir: SortDir }) {
  return <span className="sort-glyph mono">{dir === "asc" ? "▲" : "▼"}</span>;
}

function compareBy(a: string, b: string, key: SortKey, index: RelationshipIndex): number {
  if (key === "product") return a.localeCompare(b);
  if (key === "sum") {
    return (
      sumScores(index.product_centric_view[a]?.capability_scores) -
      sumScores(index.product_centric_view[b]?.capability_scores)
    );
  }
  const sa = index.product_centric_view[a]?.capability_scores?.[key]?.score ?? 0;
  const sb = index.product_centric_view[b]?.capability_scores?.[key]?.score ?? 0;
  return sa - sb;
}

function sumScores(s?: CapabilityScoreMap): number {
  if (!s) return 0;
  return DIMENSIONS.reduce((acc, d) => acc + (s[d.id]?.score ?? 0), 0);
}

function CellDetail({
  index,
  selected,
}: {
  index: RelationshipIndex;
  selected: CellSelection | null;
}) {
  if (!selected) {
    return (
      <aside className="detail-panel">
        <div className="empty">Click a cell to see the evidence behind that score.</div>
      </aside>
    );
  }
  const node = index.graph_indices.nodes_by_id[selected.productId];
  const dim = DIMENSIONS.find((d) => d.id === selected.dimensionId);
  const score =
    index.product_centric_view[selected.productId]?.capability_scores?.[selected.dimensionId];
  const isAnchor5 = selected.productId === dim?.anchor5;
  const isAnchor1 = selected.productId === dim?.anchor1;

  const anchor5Name =
    index.graph_indices.nodes_by_id[dim?.anchor5 || ""]?.short_name || dim?.anchor5;
  const anchor1Name =
    index.graph_indices.nodes_by_id[dim?.anchor1 || ""]?.short_name || dim?.anchor1;

  return (
    <aside className="detail-panel" title={`${selected.productId} · ${selected.dimensionId}`}>
      <h2>
        {node?.product_name || selected.productId}{" "}
        <span style={{ color: "var(--text-3)", fontWeight: 400 }}>·</span>{" "}
        <span style={{ fontWeight: 500 }}>{dim?.label}</span>
      </h2>
      <div className="meta-line">
        {score ? (
          <>
            score: <span className="mono">{score.score} / 5</span>
            {isAnchor5 && <span className="anchor-pill anchor-best" style={{ marginLeft: 8 }}>anchor 5</span>}
            {isAnchor1 && <span className="anchor-pill anchor-worst" style={{ marginLeft: 8 }}>anchor 1</span>}
          </>
        ) : (
          "no score on file"
        )}
      </div>
      {dim && (
        <div className="meta-line" style={{ marginTop: 4 }}>
          {dim.label} anchors — best: {anchor5Name}, weakest: {anchor1Name}
        </div>
      )}

      <h3>Evidence</h3>
      <p className="desc" style={{ margin: 0 }}>
        {score?.evidence || (
          <span style={{ color: "var(--text-3)" }}>No evidence on file.</span>
        )}
      </p>

      <p style={{ marginTop: "var(--sp-4)", color: "var(--text-3)", fontSize: "var(--fz-xs)" }}>
        Full product page →{" "}
        <button
          className="product-link"
          onClick={() => navigate({ name: "page3", productId: selected.productId })}
          style={{ fontSize: "var(--fz-xs)" }}
        >
          Page 3
        </button>
      </p>
    </aside>
  );
}
