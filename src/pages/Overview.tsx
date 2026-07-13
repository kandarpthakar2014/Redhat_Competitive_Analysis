import { useEffect, useMemo, useState } from "react";
import type { RelationshipIndex } from "../types";
import { navigate } from "../router";
import { humanizeInteractionType } from "../format";
import ProductGraph from "../components/ProductGraph";

interface Props {
  index: RelationshipIndex;
}

// One search result row. `kind` decides which destination + icon, `score` ranks hits.
interface SearchHit {
  kind: "product" | "dimension" | "flow" | "req" | "edge" | "finding" | "glossary";
  id: string;
  title: string;
  subtitle?: string;
  // The text snippet where the match landed (with marks).
  snippet: string;
  // Open this result.
  navigate: () => void;
}

// Glossary entries. Each gets an `id` so inline ?-icons can deep-link to it
// (Phase D will wire that up).
export interface GlossaryEntry {
  id: string;
  term: string;
  group: "layers" | "scoring" | "requirements" | "integrations" | "flows";
  body: string;
  whereItAppears?: string;
}

export const GLOSSARY: GlossaryEntry[] = [
  // Layers & products
  {
    id: "display_priority",
    term: "Display priority",
    group: "layers",
    body: "How prominently a product is shown within a layer. Five tiers: primary focus, primary, secondary, honesty layer, substrate. Drives border weight, color, and opacity in the Stack view.",
    whereItAppears: "Stack tiles, layer headers",
  },
  {
    id: "primary_focus",
    term: "Primary focus",
    group: "layers",
    body: "The differentiating products in that layer — what the management story is actually about. Rendered with the strongest visual weight.",
  },
  {
    id: "honesty_layer",
    term: "Honesty layer",
    group: "layers",
    body: "Products that genuinely belong in the picture but are not the differentiating surface (e.g. OCP as the console in Developer Tools). Rendered dashed and dimmed so the diagram stays honest without overstating their role.",
    whereItAppears: "Stack tiles in Runtime / Resource Plane",
  },
  {
    id: "substrate",
    term: "Substrate",
    group: "layers",
    body: "The raw underlying compute / storage / network (cloud providers, hypervisors). Present in the diagram for context; rendered most-deemphasized so it can't be mistaken for the differentiating layer.",
    whereItAppears: "Infrastructure layer tiles",
  },
  {
    id: "multilayer",
    term: "Multi-layer (↕ N)",
    group: "layers",
    body: "A product that appears in N different layers. The badge shows how many. Common examples: rhdh in 2 layers, ocp in 4. Reflects that the same product plays different roles at different altitudes of the stack.",
    whereItAppears: "Stack tiles",
  },

  // Scoring
  {
    id: "anchor",
    term: "Anchor 5 / Anchor 1",
    group: "scoring",
    body: "Each capability dimension has an anchor product at score 5 (best in catalog) and score 1 (weakest in catalog). All other products are scored comparatively against these. Anchors are picked deliberately — see Page 5 Heatmap for the four chosen anchors.",
    whereItAppears: "Page 5 anchor strip, score evidence panel",
  },
  {
    id: "comparative_relative",
    term: "Comparative-relative scoring",
    group: "scoring",
    body: "Scores are relative to the products in THIS catalog, not absolute quality judgments. A score of 1 doesn't mean a product is bad — it means it is relatively weakest among the ones we benchmarked. Summing or averaging across dimensions is meaningless.",
    whereItAppears: "Page 5 intro, Page 3 capability section",
  },
  {
    id: "sum_sort_only",
    term: "Σ (sort only)",
    group: "scoring",
    body: "Sum of scores is shown on Page 5 strictly for sort convenience — sort by Σ to see the row with the most-aligned dimensions. It is NOT a total quality score. Comparative-relative scores cannot be meaningfully added.",
    whereItAppears: "Page 5 heatmap last column",
  },

  // Requirements & flows
  {
    id: "req",
    term: "REQ (requirement)",
    group: "requirements",
    body: "A single operating-model requirement in the catalog (e.g. REQ-001 'Self-service request from catalog'). 58 catalog REQs total, organized by dimension and customer need. Some REQ ids appear in the composition DAG but are not in the catalog (see diagram-only).",
    whereItAppears: "Pages 2, 4 (REQs exercised), DAG view",
  },
  {
    id: "customer_need",
    term: "Customer need",
    group: "requirements",
    body: "A higher-level grouping of REQs by what the customer is trying to accomplish (e.g. 'Request from Catalog, Parameterized Provisioning' groups REQ-001 and REQ-002). Reflects the business framing above the technical requirement.",
    whereItAppears: "Page 2 dimension drill-down",
  },
  {
    id: "honest_notes",
    term: "Honest notes",
    group: "requirements",
    body: "Editorial notes the corpus author added directly to a dimension or phase, written deliberately as observations (not marketing). Surface known caveats, alternatives, or composition concerns.",
    whereItAppears: "Page 2 dimension panel, Page 1 DAG phase panel",
  },
  {
    id: "composition_phase",
    term: "Composition phase",
    group: "requirements",
    body: "Four ordered phases (Platform Foundation → Compliant Shell → Platform Services → Dev/Ops/Security Workloads) that describe what must exist before what. A REQ in phase N depends on the foundations of phases 1..N-1.",
    whereItAppears: "Page 1 Composition DAG tab",
  },
  {
    id: "diagram_only",
    term: "Diagram-only (not in catalog)",
    group: "requirements",
    body: "A REQ id that appears in the composition-phase DAG diagram but is not in the catalog operating_model.json (e.g. REQ-039, REQ-040, REQ-042, REQ-043, REQ-045, REQ-050). Rendered with a dashed border + italic so the diagram stays complete without inventing requirements that don't exist.",
    whereItAppears: "Page 1 Composition DAG REQ cards",
  },

  // Integrations
  {
    id: "interaction_type",
    term: "Interaction type",
    group: "integrations",
    body: "What kind of integration connects two products. Examples: catalog_sync (catalog ingest), control_invocation (one product invokes another's API), artifact_consumption (image pull / artifact read), telemetry_export (metrics flow). Displayed humanized as 'Catalog Sync', 'Control Invocation', etc.",
    whereItAppears: "Page 3 edge cards, Page 4 step edges",
  },
  {
    id: "interaction_maturity",
    term: "Interaction maturity",
    group: "integrations",
    body: "Maturity of the integration: GA (generally available, blue badge), Tech Preview / Dev Preview (amber badge). Some edges note specific versions where maturity changes (e.g. 'GA in RHDH 1.7+').",
    whereItAppears: "Page 3 edge cards, Page 4 step edges",
  },
  {
    id: "known_constraints",
    term: "Known constraints",
    group: "integrations",
    body: "Documented limitations of an integration that customers must architect around. This is the friction signal — the entire reason the corpus exists. Always surfaced inline (warm callout) rather than tooltipped.",
    whereItAppears: "Page 3 edge cards, Page 4 step edges, Overview accordion",
  },
  {
    id: "node_type",
    term: "Catalog product vs external stub",
    group: "integrations",
    body: "Catalog products (catalog_product) are the Red Hat / IBM products in scope for the competitive map. External stubs (cloud providers, Git SCMs, ITSM systems) appear in the graph because they are integration endpoints, but they aren't subjects of the competitive evaluation themselves.",
    whereItAppears: "Page 3 meta line",
  },

  // Flows
  {
    id: "use_case_category",
    term: "Use case category",
    group: "flows",
    body: "What kind of workflow a flow represents. Examples: cloud_native_delivery, tenancy_provisioning, fleet_management, incident_response, cost_governance. Used on Page 4 to group flows under a persona.",
    whereItAppears: "Page 4 rail (USE CASE)",
  },
  {
    id: "industry_context",
    term: "Industry context",
    group: "flows",
    body: "Which industry segments a flow applies to: standard_hybrid_cloud, regulated_financial_services, government_defense_sovereign. Same flow shape, different policy bundles per segment.",
    whereItAppears: "Page 4 trace head INDUSTRIES pill",
  },
  {
    id: "persona",
    term: "Persona",
    group: "flows",
    body: "The role of the person executing or affected by a flow. Six personas in this corpus: Platform/K8s Admin, DevOps/SRE, FinOps/Finance, Compliance/Auditor, Developer/Application Team, SecOps/Security. A flow can involve multiple personas without primacy assigned.",
    whereItAppears: "Page 4 rail, trace head personas pill, step personas on stage",
  },
];

const GROUP_ORDER: Array<{ id: GlossaryEntry["group"]; label: string }> = [
  { id: "layers", label: "Layers & products" },
  { id: "scoring", label: "Scoring" },
  { id: "requirements", label: "Requirements & flows" },
  { id: "integrations", label: "Integrations" },
  { id: "flows", label: "Flow concepts" },
];

const RESULT_GROUP_ORDER: Array<{ kind: SearchHit["kind"]; label: string }> = [
  { kind: "product", label: "Products" },
  { kind: "dimension", label: "Dimensions" },
  { kind: "flow", label: "Flows" },
  { kind: "req", label: "Requirements" },
  { kind: "edge", label: "Integration edges" },
  { kind: "finding", label: "Structural findings" },
  { kind: "glossary", label: "Glossary" },
];

// Escape HTML so user input never breaks rendering.
function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Wrap matched substrings in <mark> tags, case-insensitive.
function highlight(text: string, q: string): string {
  if (!q) return esc(text);
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  // Tokenize once so we don't escape the mark tags.
  return esc(text).replace(re, "<mark>$1</mark>");
}

// Return a short snippet around the first match (up to N chars), with highlight.
function snippet(text: string | undefined, q: string, max = 220): string {
  if (!text) return "";
  const lower = text.toLowerCase();
  const lq = q.toLowerCase();
  const idx = lower.indexOf(lq);
  if (idx < 0) return highlight(text.slice(0, max), q) + (text.length > max ? "…" : "");
  const start = Math.max(0, idx - 60);
  const end = Math.min(text.length, idx + lq.length + 140);
  const slice = (start > 0 ? "…" : "") + text.slice(start, end) + (end < text.length ? "…" : "");
  return highlight(slice, q);
}

function matches(text: string | undefined, q: string): boolean {
  if (!text) return false;
  return text.toLowerCase().includes(q.toLowerCase());
}

function groupHits(hits: SearchHit[]): Record<SearchHit["kind"], SearchHit[]> {
  const out: Record<SearchHit["kind"], SearchHit[]> = {
    product: [],
    dimension: [],
    flow: [],
    req: [],
    edge: [],
    finding: [],
    glossary: [],
  };
  for (const h of hits) out[h.kind].push(h);
  return out;
}

function buildHits(index: RelationshipIndex, q: string): SearchHit[] {
  if (q.length < 2) return [];
  const out: SearchHit[] = [];

  // 1. Products — by name, vendor, role, key_differentiator, constraints
  for (const [pid, pv] of Object.entries(index.product_centric_view)) {
    const node = pv.node_data || index.graph_indices.nodes_by_id[pid];
    if (!node) continue;
    const haystack = [
      node.product_name,
      node.short_name,
      node.vendor,
      pv.membership?.primary_role,
      node.key_differentiator,
      ...(node.constraints || []),
      ...(node.external_dependencies || []),
    ]
      .filter(Boolean)
      .join(" ");
    if (!matches(haystack, q)) continue;
    out.push({
      kind: "product",
      id: pid,
      title: node.product_name || pid,
      subtitle: node.vendor,
      snippet: snippet(haystack, q),
      navigate: () => navigate({ name: "page3", productId: pid }),
    });
  }

  // 2. Dimensions — name, description, honest_notes, tagline
  for (const [did, dim] of Object.entries(index.dimension_centric_view)) {
    const d = dim as Record<string, unknown>;
    const haystack = [
      dim.name,
      dim.description,
      d.tagline_from_diagram as string | undefined,
      d.honest_notes as string | undefined,
      d.licensing_note as string | undefined,
    ]
      .filter(Boolean)
      .join(" ");
    if (!matches(haystack, q)) continue;
    out.push({
      kind: "dimension",
      id: did,
      title: dim.name,
      subtitle: dim.category,
      snippet: snippet(haystack, q),
      navigate: () => navigate({ name: "page2", dimensionId: did }),
    });
  }

  // 3. Flows — name, summary, trigger, outcome, observations, step names
  for (const [fid, flow] of Object.entries(index.flow_indices.flows_by_id)) {
    const stepText = (flow.steps || [])
      .map((s) => [s.step_name, s.observations, s.inputs, s.outputs].filter(Boolean).join(" "))
      .join(" ");
    const obsText = (flow.flow_observations || [])
      .map((o) => `${o.title} ${o.description}`)
      .join(" ");
    const haystack = [
      flow.flow_name,
      flow.flow_summary,
      flow.trigger,
      flow.outcome,
      stepText,
      obsText,
    ]
      .filter(Boolean)
      .join(" ");
    if (!matches(haystack, q)) continue;
    out.push({
      kind: "flow",
      id: fid,
      title: flow.flow_name,
      subtitle: flow.use_case_category
        ? flow.use_case_category.replace(/_/g, " ")
        : undefined,
      snippet: snippet(haystack, q),
      navigate: () => navigate({ name: "page4", flowId: fid }),
    });
  }

  // 4. REQs — name, description, customer_need
  for (const [rid, r] of Object.entries(index.requirements.flat)) {
    const meta = (r.metadata ?? {}) as Record<string, unknown>;
    const haystack = [
      r.name,
      r.description,
      r.customer_need as string | undefined,
      r.dimension as string | undefined,
      meta.solution_rationale as string | undefined,
      ...((meta.products as string[] | undefined) || []),
    ]
      .filter(Boolean)
      .join(" ");
    if (!matches(haystack, q)) continue;
    out.push({
      kind: "req",
      id: rid,
      title: r.name || rid,
      subtitle: (r.dimension as string | undefined) || undefined,
      snippet: snippet(haystack, q),
      navigate: () => {
        // No dedicated REQ page; surface via Page 2 dimension drill-down when we can map it.
        const dimName = r.dimension as string | undefined;
        const did = dimName
          ? Object.values(index.dimension_centric_view).find((d) => d.name === dimName)
              ?.dimension_id
          : undefined;
        if (did) navigate({ name: "page2", dimensionId: did });
        else navigate({ name: "page2" });
      },
    });
  }

  // 5. Edges — interaction_name, mechanism, known_constraints
  for (const [eid, e] of Object.entries(index.graph_indices.edges_by_id)) {
    const haystack = [
      e.interaction_name,
      e.mechanism,
      e.known_constraints,
      e.data_carried,
      e.auth_model,
      humanizeInteractionType(e.interaction_type),
    ]
      .filter(Boolean)
      .join(" ");
    if (!matches(haystack, q)) continue;
    const srcName =
      index.graph_indices.nodes_by_id[e.source]?.short_name ||
      index.graph_indices.nodes_by_id[e.source]?.product_name ||
      e.source;
    const tgtName =
      index.graph_indices.nodes_by_id[e.target]?.short_name ||
      index.graph_indices.nodes_by_id[e.target]?.product_name ||
      e.target;
    out.push({
      kind: "edge",
      id: eid,
      title: `${srcName} → ${tgtName}`,
      subtitle: humanizeInteractionType(e.interaction_type),
      snippet: snippet(haystack, q),
      // Edges live on Page 3 — open the source product page where the edge is listed.
      navigate: () => navigate({ name: "page3", productId: e.source }),
    });
  }

  // 6. Structural findings
  for (const f of index.membership.structural_findings) {
    const haystack = `${f.name} ${f.description} ${f.category}`;
    if (!matches(haystack, q)) continue;
    out.push({
      kind: "finding",
      id: f.finding_id,
      title: f.name,
      subtitle: f.category.replace(/_/g, " "),
      snippet: snippet(f.description, q),
      // Findings live on Overview; scroll to the findings list.
      navigate: () => {
        const el = document.getElementById("ov-findings-anchor");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      },
    });
  }

  // 7. Glossary entries
  for (const g of GLOSSARY) {
    const haystack = `${g.term} ${g.body} ${g.whereItAppears || ""}`;
    if (!matches(haystack, q)) continue;
    out.push({
      kind: "glossary",
      id: g.id,
      title: g.term,
      subtitle: g.whereItAppears,
      snippet: snippet(g.body, q),
      navigate: () => {
        window.location.hash = `#/overview`;
        // Use a sub-anchor by setting location.hash with the glossary id; browser will jump.
        window.setTimeout(() => {
          const el = document.getElementById(`gloss-${g.id}`);
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      },
    });
  }

  return out;
}

export default function Overview({ index }: Props) {
  // Search state — text input, debounced query, computed hits.
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(query.trim()), 120);
    return () => window.clearTimeout(id);
  }, [query]);

  const hits = useMemo(() => buildHits(index, debounced), [index, debounced]);
  const grouped = useMemo(() => groupHits(hits), [hits]);

  return (
    <div className="overview">
      <div className="page-intro overview-intro">
        <h1>Overview</h1>
        <p>
          Three things only: a corpus-wide search, the full product integration map, and the
          glossary. Strategic findings, per-product constraints, and competitive insights live on
          their own pages now — pointers below.
        </p>
      </div>

      <section className="ov-section ov-where">
        <div className="ov-section-head">
          <h2>Where to find each thing</h2>
          <p className="ov-section-help">
            Findings, constraints, insights, and competitive bets used to live here. They now live
            with the data they describe.
          </p>
        </div>
        <ul className="ov-where-list">
          <li>
            <span className="ov-where-label mono">Architectural model · L1–L5 · NCM vs NKP</span>
            <button className="ov-where-btn" onClick={() => navigate({ name: "page1" })}>
              Page 1 — Stack view →
            </button>
          </li>
          <li>
            <span className="ov-where-label mono">6 dimensions of L4 · per-dim REQs · DAG</span>
            <button className="ov-where-btn" onClick={() => navigate({ name: "page2" })}>
              Page 2 — Dimensions →
            </button>
          </li>
          <li>
            <span className="ov-where-label mono">Product definition · constraints · insight tags · memberships</span>
            <button className="ov-where-btn" onClick={() => navigate({ name: "page3" })}>
              Page 3 — Product →
            </button>
          </li>
          <li>
            <span className="ov-where-label mono">7 traces · 40 friction points · persona flows</span>
            <button className="ov-where-btn" onClick={() => navigate({ name: "page4" })}>
              Page 4 — Traces →
            </button>
          </li>
          <li>
            <span className="ov-where-label mono">Capability heatmap · anchored scoring</span>
            <button className="ov-where-btn" onClick={() => navigate({ name: "page5" })}>
              Page 5 — Heatmap →
            </button>
          </li>
          <li>
            <span className="ov-where-label mono">Tenets · 5-layer competitive map · 6-dim build/partner/acquire · 3 bets</span>
            <button className="ov-where-btn" onClick={() => navigate({ name: "page6" })}>
              Page 6 — Nutanix Compare →
            </button>
          </li>
        </ul>
      </section>

      <section className="ov-section">
        <div className="ov-section-head">
          <h2>Search the corpus</h2>
          <p className="ov-section-help">
            Matches across products, dimensions, flows, REQs, integration edges, structural
            findings, and glossary. Click a result to jump to its page.
          </p>
        </div>
        <div className="ov-search-box">
          <input
            type="search"
            className="ov-search-input"
            placeholder="Type 2+ characters — e.g. 'RHACS', 'pre-provisioning', 'SLSA', 'tenant'"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              className="ov-search-clear"
              onClick={() => setQuery("")}
              title="Clear search"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <div className="ov-search-stats mono">
            {debounced.length < 2
              ? "type to search"
              : `${hits.length} match${hits.length === 1 ? "" : "es"}`}
          </div>
        </div>

        {debounced.length >= 2 && hits.length === 0 && (
          <div className="ov-search-empty">
            No matches for <strong>"{debounced}"</strong>. Try a shorter phrase or a different term.
          </div>
        )}

        {debounced.length >= 2 && hits.length > 0 && (
          <div className="ov-search-results">
            {RESULT_GROUP_ORDER.filter((g) => grouped[g.kind]?.length).map((g) => (
              <div key={g.kind} className="ov-search-group">
                <div className="ov-search-group-head">
                  <span className="ov-search-group-label">{g.label}</span>
                  <span className="ov-search-group-count mono">{grouped[g.kind].length}</span>
                </div>
                <ul className="ov-search-list">
                  {grouped[g.kind].slice(0, 10).map((h) => (
                    <li key={`${h.kind}:${h.id}`} className="ov-search-row" onClick={h.navigate}>
                      <div className="ov-search-row-title">{h.title}</div>
                      {h.subtitle && (
                        <div className="ov-search-row-sub">{h.subtitle}</div>
                      )}
                      <div
                        className="ov-search-row-snippet"
                        dangerouslySetInnerHTML={{ __html: h.snippet }}
                      />
                    </li>
                  ))}
                  {grouped[g.kind].length > 10 && (
                    <li className="ov-search-row more">
                      + {grouped[g.kind].length - 10} more — narrow your search to see them
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <ProductGraph index={index} />

      <section className="ov-section">
        <div className="ov-section-head">
          <h2>Glossary</h2>
          <p className="ov-section-help">
            Definitions for terms that appear across pages. Inline <span className="mono">?</span>{" "}
            icons on each page link to the matching entry here.
          </p>
        </div>
        <div className="ov-glossary">
          {GROUP_ORDER.filter((g) => GLOSSARY.some((e) => e.group === g.id)).map((g) => (
            <div key={g.id} className="ov-gloss-group">
              <h3 className="ov-gloss-group-label">{g.label}</h3>
              <dl className="ov-gloss-list">
                {GLOSSARY.filter((e) => e.group === g.id).map((e) => (
                  <div key={e.id} className="ov-gloss-entry" id={`gloss-${e.id}`}>
                    <dt className="ov-gloss-term">{e.term}</dt>
                    <dd className="ov-gloss-body">
                      <p>{e.body}</p>
                      {e.whereItAppears && (
                        <div className="ov-gloss-where">
                          <span className="ov-gloss-where-label mono">Where</span>
                          <span>{e.whereItAppears}</span>
                        </div>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

