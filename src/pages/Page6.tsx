import { useState } from "react";
import type { RelationshipIndex } from "../types";
import { navigate } from "../router";
import {
  BET_KIND_COLOR,
  BET_KIND_LABEL,
  BUILD_ACTION_COLOR,
  BUILD_ACTION_LABEL,
  FEASIBILITY_COLOR,
  FEASIBILITY_LABEL,
  FEASIBILITY_PRIMITIVES,
  FIVE_LAYER_STACK,
  FY27_FY28_INVESTMENTS,
  LAYER_OWNER_COLOR,
  LAYER_OWNER_LABEL,
  NATIVE_ENGINE_PLAYS,
  NCM_FOUNDATION_WINS,
  OPINIONATED_BETS,
  PRIORITY_COLOR,
  PRIORITY_LABEL,
  Q1_STRUCTURAL_NOTE,
  Q1_TIERS,
  Q2_RUNTIME_NOTE,
  Q2_WORKLOAD_STACKS,
  Q3_PRIORITY_COLS,
  Q3_SEGMENT_FLIPS,
  SIX_DIMENSIONS,
  TENETS,
  type OpinionatedBet,
} from "../data/ncm-synthesis";
import { DIM_BUILD_BREAKDOWN } from "../data/layer-and-dim-mapping";

interface Props {
  index: RelationshipIndex;
}

export default function Page6({ index: _index }: Props) {
  return (
    <div className="page6">
      <div className="page6-body">
        <Header />
        <TenetsSection />
        <WhereAndWithWhomSection />
        <PerCapabilityPostureSection />
        <PerProductPostureSection />
        <PortfolioLeapfrogSection />
        <RailsSection />
      </div>
    </div>
  );
}

// --------------------------------------------------------------------------------------------
// Tenets — 6 principles fusing layer placement + decomposition rule + construction rules
// --------------------------------------------------------------------------------------------

function TenetsSection() {
  return (
    <section className="p6-section p6-tenets-section">
      <SectionHead kicker="Tenets" title="How NCM plays" />
      <div className="p6-tenets-grid">
        {TENETS.map((t) => (
          <article key={t.number} className="p6-tenet-card">
            <div className="p6-tenet-head">
              <span className="p6-tenet-num mono">T{t.number}</span>
              <span className="p6-tenet-source mono">{t.source}</span>
            </div>
            <h3 className="p6-tenet-title">{t.title}</h3>
            <p className="p6-tenet-body">{t.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

// --------------------------------------------------------------------------------------------
// FY27 / FY28 investment recommendations — driven by 6-dim NCM slice × must/nice priority
// --------------------------------------------------------------------------------------------

function FY27FY28InvestmentsSection() {
  return (
    <div className="p6-fy-investments">
      <div className="p6-subsection-head mono">
        FY27 / FY28 deliverables — investment recommendations by dimension (driven by NCM slice × priority)
      </div>
      <div className="p6-fy-table">
        <div className="p6-fy-header">
          <div>Dimension</div>
          <div>Priority</div>
          <div>FY27 H1</div>
          <div>FY27 H2</div>
          <div>FY28 H1</div>
          <div>FY28 H2</div>
        </div>
        {FY27_FY28_INVESTMENTS.map((row) => (
          <article key={row.dimension_number} className="p6-fy-row">
            <div className="p6-fy-dim">
              <span className="p6-fy-dim-num mono">{row.dimension_number}</span>
              <span className="p6-fy-dim-name">{row.dimension_name}</span>
            </div>
            <div>
              <span
                className="p6-fy-priority"
                style={{ background: PRIORITY_COLOR[row.priority] }}
              >
                {PRIORITY_LABEL[row.priority]}
              </span>
            </div>
            <div className="p6-fy-cell">{row.fy27_h1 || "—"}</div>
            <div className="p6-fy-cell">{row.fy27_h2 || "—"}</div>
            <div className="p6-fy-cell">{row.fy28_h1 || "—"}</div>
            <div className="p6-fy-cell">{row.fy28_h2 || "—"}</div>
          </article>
        ))}
      </div>
      <div className="p6-fy-rationales">
        <div className="p6-subsection-head mono">Rationale per dimension</div>
        {FY27_FY28_INVESTMENTS.map((row) => (
          <div key={row.dimension_number} className="p6-fy-rationale">
            <span className="p6-fy-rationale-num mono">D{row.dimension_number}</span>
            <span className="p6-fy-rationale-text">{row.rationale}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// --------------------------------------------------------------------------------------------
// 5-layer architectural stack — the SVP-readable competitive map
// --------------------------------------------------------------------------------------------

function ArchitecturalStack() {
  return (
    <div className="p6-arch-stack">
      <div className="p6-subsection-head mono">
        5-layer architectural map — where each product sits
      </div>
      <div className="p6-arch-stack-table">
        <div className="p6-arch-stack-header">
          <div>Layer</div>
          <div>RH / IBM products</div>
          <div>Nutanix products</div>
        </div>
        {FIVE_LAYER_STACK.map((layer) => (
          <article
            key={layer.id}
            className="p6-arch-layer-row"
            style={{ borderLeftColor: LAYER_OWNER_COLOR[layer.owner] }}
          >
            <div className="p6-arch-layer-meta">
              <div className="p6-arch-layer-id-row">
                <span className="p6-arch-layer-id mono">{layer.id}</span>
                <span
                  className="p6-arch-layer-owner"
                  style={{ background: LAYER_OWNER_COLOR[layer.owner] }}
                >
                  {LAYER_OWNER_LABEL[layer.owner]}
                </span>
              </div>
              <div className="p6-arch-layer-name">{layer.name}</div>
              <div className="p6-arch-layer-one-liner">{layer.one_liner}</div>
              {layer.boundary_note && (
                <div className="p6-arch-layer-boundary mono">{layer.boundary_note}</div>
              )}
            </div>
            <div className="p6-arch-layer-products">
              {layer.rh_products.map((p, i) => (
                <span key={i} className="p6-arch-product p6-arch-product-rh">
                  {p}
                </span>
              ))}
            </div>
            <div className="p6-arch-layer-products">
              {layer.nutanix_products.map((p, i) => (
                <span key={i} className="p6-arch-product p6-arch-product-nx">
                  {p}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

// --------------------------------------------------------------------------------------------
// Section 3 — Per-capability posture: per-dimension Build / Partner / Acquire + FY27/28 deliverables
// (formerly Q4 — surgical decisions at the capability altitude)
// --------------------------------------------------------------------------------------------

function PerCapabilityPostureSection() {
  return (
    <section className="p6-section">
      <SectionHead
        kicker="Section 3"
        title="Per-capability posture — what NCM does for each of the 6 dimensions"
      />
      <SixDimensionPositioning />
      <FY27FY28InvestmentsSection />
      <BuildPartnerAcquireSection />
    </section>
  );
}

// --------------------------------------------------------------------------------------------
// Build / Partner / Acquire per dimension — opinionated breakdown that explains the bets.
// For each dimension: NCM's L4 ownership + L1 engine slice + L3 intent slice, then the
// BUILD / PARTNER / ACQUIRE lists with rationale.
// --------------------------------------------------------------------------------------------

function BuildPartnerAcquireSection() {
  const [openDim, setOpenDim] = useState<number | null>(null);
  return (
    <div className="p6-bpa">
      <div className="p6-subsection-head mono">
        Per dimension — Build / Partner / Acquire breakdown (NCM L4 ownership + L1 engine + L3 intent)
      </div>
      <p className="p6-section-intro" style={{ marginBottom: "var(--sp-3)" }}>
        For each dimension, this is the opinionated read on what NCM should <strong>build</strong> outright (we have
        the foundation at L4 or L1), what we <strong>partner / integrate</strong> on (preserves differentiation
        without losing focus — Rules 3 and 4), and what we&apos;d need to <strong>acquire</strong> (depth gaps NKP
        cannot credibly fast-follow). There is really only one true ACQUIRE candidate across the whole roadmap.
      </p>
      <div className="p6-bpa-list">
        {DIM_BUILD_BREAKDOWN.map((d) => {
          const isOpen = openDim === d.dimension_number;
          return (
            <article key={d.dimension_number} className="p6-bpa-card">
              <button
                className="p6-bpa-head"
                onClick={() =>
                  setOpenDim(isOpen ? null : d.dimension_number)
                }
                aria-expanded={isOpen}
              >
                <span className="p6-bpa-num mono">D{d.dimension_number}</span>
                <span className="p6-bpa-name">
                  {SIX_DIMENSIONS.find((s) => s.number === d.dimension_number)?.name}
                </span>
                <span className="p6-bpa-label-pill mono">{d.build_label}</span>
                <span className="p6-bpa-counts mono">
                  Build {d.build.length} · Partner {d.partner.length} · Acquire {d.acquire.length}
                </span>
                <span className="p6-bpa-chev mono">{isOpen ? "▾" : "▸"}</span>
              </button>
              {isOpen && (
                <div className="p6-bpa-body">
                  <div className="p6-bpa-ownership">
                    <div className="p6-bpa-ownership-row">
                      <span className="p6-bpa-ownership-label mono">L4 ownership</span>
                      <span>{d.l4_ownership}</span>
                    </div>
                    <div className="p6-bpa-ownership-row">
                      <span className="p6-bpa-ownership-label mono p6-bpa-ownership-l1">
                        L1 engine slice
                      </span>
                      <span>{d.l1_engine_slice}</span>
                    </div>
                    <div className="p6-bpa-ownership-row">
                      <span className="p6-bpa-ownership-label mono p6-bpa-ownership-l3">
                        L3 intent slice (with NKP)
                      </span>
                      <span>{d.l3_intent_slice}</span>
                    </div>
                  </div>

                  <div className="p6-bpa-triple">
                    <div className="p6-bpa-col p6-bpa-col-build">
                      <div className="p6-bpa-col-head mono">Build ({d.build.length})</div>
                      <ul>
                        {d.build.map((b, i) => (
                          <li key={i}>
                            <div className="p6-bpa-cap">
                              <span className="p6-bpa-layer-pill mono">{b.layer}</span>
                              <span>{b.capability}</span>
                            </div>
                            <div className="p6-bpa-rationale">{b.rationale}</div>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="p6-bpa-col p6-bpa-col-partner">
                      <div className="p6-bpa-col-head mono">Partner / Integrate ({d.partner.length})</div>
                      {d.partner.length === 0 ? (
                        <div className="p6-bpa-empty">None.</div>
                      ) : (
                        <ul>
                          {d.partner.map((b, i) => (
                            <li key={i}>
                              <div className="p6-bpa-cap">
                                <span className="p6-bpa-layer-pill mono">{b.layer}</span>
                                <span>{b.capability}</span>
                              </div>
                              <div className="p6-bpa-rationale">{b.rationale}</div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="p6-bpa-col p6-bpa-col-acquire">
                      <div className="p6-bpa-col-head mono">Acquire ({d.acquire.length})</div>
                      {d.acquire.length === 0 ? (
                        <div className="p6-bpa-empty">None.</div>
                      ) : (
                        <ul>
                          {d.acquire.map((b, i) => (
                            <li key={i}>
                              <div className="p6-bpa-cap">
                                <span className="p6-bpa-layer-pill mono">{b.layer}</span>
                                <span>{b.capability}</span>
                              </div>
                              <div className="p6-bpa-rationale">{b.rationale}</div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

// --------------------------------------------------------------------------------------------
// Q5 — Leapfrog: distinct from Q4 by altitude. Q4 = per-dim surgical Build/Partner/Acquire.
// Q5 = portfolio-level Organic-vs-Acquisition decision + Tenet-anchored "won't leapfrog into" rails.
// --------------------------------------------------------------------------------------------

// Bet-level leapfrog mode. Derived inline rather than living in data because it's a Q5-specific framing.
type LeapfrogMode = "organic" | "mixed_acquire";

const BET_LEAPFROG_MODE: Record<string, LeapfrogMode> = {
  bet_entity_primitive: "organic",
  bet_security_depth: "mixed_acquire",
  bet_cost_attribution: "organic",
};

const LEAPFROG_MODE_LABEL: Record<LeapfrogMode, string> = {
  organic: "Organic build",
  mixed_acquire: "Mixed — acquisition candidate inside",
};

const LEAPFROG_MODE_COLOR: Record<LeapfrogMode, string> = {
  organic: "#15803d",        // green — foundation sufficient
  mixed_acquire: "#b45309",  // amber — timing window forces acquisition
};

// One-line justification for each bet's mode — anchored to existing foundation or competitive window.
const LEAPFROG_MODE_RATIONALE: Record<string, string> = {
  bet_entity_primitive:
    "Foundation = NCM provisioning gate + ServiceNow Table API + Argo/Flux protected-annotation pattern. All three are documented APIs. No acquisition compresses this meaningfully.",
  bet_security_depth:
    "Flow eBPF runtime extends organically from the substrate WIN we already have. Fleet security rollup analog (RHACS Central + Multicluster Global Hub, 2024 GA) is the bar — org build cedes the window. Acquire or build, explicitly tagged INVEST/ACQUIRE in Section 10.",
  bet_cost_attribution:
    "Letos is already on the roadmap; Kubecost/OpenCost are documented telemetry sources. NCM only needs to add the bundle-altitude rollup. No acquisition target adds altitude we don't already own.",
};

// Tenet-anchored "won't leapfrog into" rails. Each entry pulls the don't-build line from a bet
// and tags it with the Tenet number(s) that justify the rail. Shown as a single dense panel.
interface LeapfrogRail {
  source_bet_number: 1 | 2 | 3;
  tenets: number[];
  category: string;
  body: string;
}

const LEAPFROG_RAILS: LeapfrogRail[] = [
  {
    source_bet_number: 1,
    tenets: [4, 6],
    category: "Portal / CMDB / GitOps controller",
    body:
      "No new CMDB. No portal product. No GitOps controller. ServiceNow is the system of record for Approval + Ownership; Backstage / RHDH is the portal customers already use; Argo / Flux dominate runtime reconciliation. NCM is the engine behind the portal (T4), correlating to systems of record (T6).",
  },
  {
    source_bet_number: 2,
    tenets: [2, 6],
    category: "Scanner / SIEM / security console UI",
    body:
      "No vulnerability scanner (Trivy / Falco already in NKP Insights). No SIEM. No security console UI separate from NCM Self-Service. RHACS-class image scanning is not a build — integrate where possible. Runtime depth lives at L3 (NKP / Flow), facts land at L4 (T2 — govern the boundary; T6 — attach facts honestly).",
  },
  {
    source_bet_number: 3,
    tenets: [3, 6],
    category: "FinOps platform / cloud-bill ingestion",
    body:
      "No FinOps platform. No cloud-bill ingestion engine. NCM surfaces what the bundle costs across whatever the customer is paying; we don't ingest invoices. The bundle-altitude rollup abstracts (T3); the underlying cost slices stay with their owners (T6).",
  },
];

// --------------------------------------------------------------------------------------------
// Section 4 — Per-product compete posture: how NCM displaces, coexists with, or stays out
// of scope on each RH product. Compete frame is primary; the hybrid-customer mode is secondary.
// --------------------------------------------------------------------------------------------

type ComputePosture = "displace" | "coexist" | "out_of_scope";

const PRODUCT_POSTURE: Record<string, ComputePosture> = {
  "OpenShift Container Platform": "displace",
  "RHACM (Fleet)": "displace",
  "RHACS (Security)": "displace",
  "AAP (Ansible)": "displace",
  "EDA": "displace",
  "Quay (Registry)": "coexist",
  "Developer Hub (RHDH)": "coexist",
  "OpenShift AI": "out_of_scope",
};

const POSTURE_LABEL: Record<ComputePosture, string> = {
  displace: "Displace",
  coexist: "Coexist (Tenet-bound)",
  out_of_scope: "Out of NCM scope",
};

const POSTURE_COLOR: Record<ComputePosture, string> = {
  displace: "#b91c1c",      // red — we take the seat
  coexist: "#1e40af",       // blue — share the customer journey
  out_of_scope: "#737373",  // grey — different team owns this
};

// The Tenet that pins the posture — short, citable.
const PRODUCT_POSTURE_TENET: Record<string, string> = {
  "OpenShift Container Platform":
    "T1 — NCM owns L4, NKP owns L3, HCI owns L1; the OCP+RHACM+RHACS bundle has a native Nutanix equivalent.",
  "RHACM (Fleet)":
    "T3 — fleet state abstracts upward into the bundle entity. NKP Fleet replaces RHACM for Nutanix-resident clusters.",
  "RHACS (Security)":
    "T2 + T6 — runtime depth lives at L3 (NKP / Flow eBPF); compliance verdicts attach at L4 as facts. Fleet rollup is the explicit acquisition candidate in Section 5 Bet 2.",
  "AAP (Ansible)":
    "T3 — the provisioning gate is at L4; NCM Runbooks (Hercules + Epsilon) executes imperative actions natively against Nutanix infra APIs.",
  "EDA":
    "T3 — operating-model events belong at L4 with the lifecycle state machine; NCM Runbook triggers consume them natively.",
  "Quay (Registry)":
    "T6 — Quay is the image-registry system of record; NCM correlates image metadata as facts, never displaces.",
  "Developer Hub (RHDH)":
    "T4 — NCM is the golden-path engine, not the golden-path UI. RHDH's plug-in ecosystem is broader than Nutanix could realistically match.",
  "OpenShift AI":
    "Cross-product scope — NAI handles inference on Nutanix; NCM governs the model bundle above. Out of cloud-native NCM scope per memo §10.",
};

// Order RH products by posture: Displace first (the compete meat), then Coexist, then Out-of-scope.
const POSTURE_ORDER: ComputePosture[] = ["displace", "coexist", "out_of_scope"];

const POSTURE_BUCKET_HEAD: Record<ComputePosture, string> = {
  displace:
    "Displace — direct compete. NCM (with NKP / Flow / Runbooks) takes the seat for Nutanix-resident; integrate path is the hybrid fallback only.",
  coexist:
    "Coexist — a Tenet pins us out of the seat (registry SoR / portal UI). NCM correlates or sits behind the customer's existing tool.",
  out_of_scope:
    "Out of scope — a different Nutanix team or a workload category that isn't NCM's territory.",
};

function PerProductPostureSection() {
  const playsByPosture = POSTURE_ORDER.map((posture) => ({
    posture,
    plays: NATIVE_ENGINE_PLAYS.filter((p) => PRODUCT_POSTURE[p.rh_product] === posture),
  }));
  return (
    <section className="p6-section">
      <SectionHead
        kicker="Section 4"
        title="Per-product compete posture — where NCM displaces, coexists, or stays out of scope"
      />
      <p className="p6-section-intro">
        The goal of NCM at the operating-model layer is to <strong>compete</strong> with the OpenShift management
        stack — that means <strong>build</strong> the native answer or <strong>acquire</strong> where the window
        closes faster than we can build (Section 5). For each RH product on the field, the primary read below is
        the compete posture; the hybrid-customer integration mode is the secondary fallback we ship only because
        customers are mid-migration. Non-RH systems of record (ServiceNow, Vault, Kubecost, Backstage) are covered
        in the per-capability integrate rows on each NCM foundation win in Section 5.
      </p>
      {playsByPosture.map(({ posture, plays }) =>
        plays.length === 0 ? null : (
          <div key={posture} className="p6-pp-bucket">
            <div className="p6-subsection-head mono p6-pp-bucket-head">
              <span
                className="p6-pp-bucket-badge mono"
                style={{ background: POSTURE_COLOR[posture] }}
              >
                {POSTURE_LABEL[posture]} ({plays.length})
              </span>
              <span className="p6-pp-bucket-tagline">{POSTURE_BUCKET_HEAD[posture]}</span>
            </div>
            <div className="p6-pp-list">
              {plays.map((p) => (
                <article
                  key={p.rh_product}
                  className="p6-pp-card"
                  style={{ borderLeftColor: POSTURE_COLOR[posture] }}
                >
                  <div className="p6-pp-head">
                    <span className="p6-pp-product">{p.rh_product}</span>
                    {p.product_id && (
                      <button
                        className="p6-pp-deeplink mono"
                        onClick={() => navigate({ name: "page3", productId: p.product_id! })}
                      >
                        product page →
                      </button>
                    )}
                  </div>
                  <div className="p6-pp-tenet">
                    <span className="p6-pp-tenet-label mono">Why this posture</span>
                    <span>{PRODUCT_POSTURE_TENET[p.rh_product]}</span>
                  </div>
                  <div className="p6-pp-compete">
                    <span className="p6-pp-compete-label mono">
                      {posture === "displace"
                        ? "How NCM competes (native answer)"
                        : posture === "coexist"
                        ? "How NCM relates without displacing"
                        : "Why NCM doesn't own this"}
                    </span>
                    <p>{p.native_play}</p>
                  </div>
                  <div className="p6-pp-hybrid">
                    <span className="p6-pp-hybrid-label mono">Hybrid-customer fallback (integrate mode)</span>
                    <p>{p.integrate_play}</p>
                  </div>
                  <div className="p6-pp-quote">{p.source_section10_quote}</div>
                </article>
              ))}
            </div>
          </div>
        )
      )}
    </section>
  );
}

// --------------------------------------------------------------------------------------------
// Section 5 — Portfolio leapfrog: NCM-only foundation + 4 primitives + 3 bets (Organic vs Acquisition)
// (formerly Q5 — NCM foundation now sourced from NCM_FOUNDATION_WINS, not WHITESPACE_WINS)
// --------------------------------------------------------------------------------------------

function PortfolioLeapfrogSection() {
  return (
    <section className="p6-section p6-q5-section">
      <SectionHead
        kicker="Section 5"
        title="Portfolio leapfrog — Organic vs Acquisition"
      />

      <p className="p6-section-intro">
        Section 3 was the per-dimension surgical decision. Section 5 is the portfolio-altitude leapfrog
        decision: where the NCM foundation is sufficient to build organically, where the competitive window
        forces acquisition. Every choice below must satisfy T3 (abstracts or enhances), T2 (govern the
        boundary), and T6 (don&apos;t displace the system of record).
      </p>

      {/* Today's NCM-only foundation — what we ship at the operating-model altitude today */}
      <div className="p6-subsection-head mono">
        Today&apos;s NCM foundation — what NCM (not the broader Nutanix stack) ships at GA
      </div>
      <div className="p6-wins-grid">
        {NCM_FOUNDATION_WINS.map((w) => (
          <article key={w.id} className="p6-win-card">
            <h3 className="p6-win-title">{w.title}</h3>
            <div className="p6-win-compare">
              <div className="p6-win-side rh">
                <div className="p6-win-side-label mono">Red Hat / IBM gap</div>
                <div className="p6-win-icon">×</div>
                <div className="p6-win-text">{w.rh_gap_one_liner}</div>
              </div>
              <div className="p6-win-side nx">
                <div className="p6-win-side-label mono">NCM today</div>
                <div className="p6-win-icon">✓</div>
                <div className="p6-win-text">{w.ncm_one_liner}</div>
              </div>
            </div>
            <div className="p6-win-integrate">
              <span className="p6-win-integrate-label mono">For customers with an existing tool of record</span>
              <p>{w.integrate_mode_one_liner}</p>
            </div>
          </article>
        ))}
      </div>

      {/* The 4 primitives — all organic at the primitive level; the bets translate them to programs */}
      <div className="p6-subsection-head mono p6-primitives-head">
        The 4 primitives we close — all organic at the primitive level (acquisition decision lives at the bet altitude below)
      </div>
      <div className="p6-primitives-strip">
        {FEASIBILITY_PRIMITIVES.map((p) => (
          <article key={p.number} className="p6-primitive-mini">
            <div className="p6-primitive-mini-head">
              <span className="p6-primitive-mini-num mono">#{p.number}</span>
              <span
                className="p6-primitive-mini-verdict"
                style={{ background: FEASIBILITY_COLOR[p.verdict] }}
              >
                {FEASIBILITY_LABEL[p.verdict]}
              </span>
            </div>
            <div className="p6-primitive-mini-name">{p.primitive_name}</div>
            <div className="p6-primitive-mini-line">{p.one_line}</div>
          </article>
        ))}
      </div>

      {/* The 3 bets — re-rendered with explicit Organic vs Acquisition mode */}
      <LeapfrogDecisionBlock />
    </section>
  );
}

// --------------------------------------------------------------------------------------------
// Section 6 — Rails: what we won't build, anchored to Tenets.
// Promoted to top-level — was previously buried at the bottom of Q5.
// --------------------------------------------------------------------------------------------

function RailsSection() {
  return (
    <section className="p6-section p6-q5-section">
      <SectionHead
        kicker="Section 6"
        title="What we won't build — Tenet-anchored rails"
      />
      <p className="p6-section-intro">
        The decisions in Sections 3, 4, and 5 work because of what we explicitly refuse to build. Each rail
        below is tied to the Tenet that justifies it. These aren&apos;t footnotes — they&apos;re the reason
        the rest of the portfolio fits in a focused roadmap.
      </p>
      <LeapfrogRailsBlock />
    </section>
  );
}

// --------------------------------------------------------------------------------------------
// LeapfrogDecisionBlock — bets framed as the Organic-vs-Acquisition decision Q5 promises
// --------------------------------------------------------------------------------------------

function LeapfrogDecisionBlock() {
  const [openBet, setOpenBet] = useState<string | null>(null);
  return (
    <>
      <div className="p6-subsection-head mono">
        Leapfrog decision per bet — Organic vs Acquisition (NCM cloud-native focus; AI governance is the NAI team&apos;s scope)
      </div>
      <div className="p6-bets">
        {OPINIONATED_BETS.map((bet) => {
          const mode = BET_LEAPFROG_MODE[bet.id] ?? "organic";
          return (
            <div key={bet.id} className="p6-bet-with-mode">
              <div
                className="p6-bet-mode-strip"
                style={{ borderLeftColor: LEAPFROG_MODE_COLOR[mode] }}
              >
                <span
                  className="p6-bet-mode-badge mono"
                  style={{ background: LEAPFROG_MODE_COLOR[mode] }}
                >
                  {LEAPFROG_MODE_LABEL[mode]}
                </span>
                <p className="p6-bet-mode-rationale">{LEAPFROG_MODE_RATIONALE[bet.id]}</p>
              </div>
              <BetCard
                bet={bet}
                isOpen={openBet === bet.id}
                onToggle={() => setOpenBet(openBet === bet.id ? null : bet.id)}
              />
            </div>
          );
        })}
      </div>
    </>
  );
}

// --------------------------------------------------------------------------------------------
// LeapfrogRailsBlock — the explicit "what we won't leapfrog into", anchored to Tenets
// --------------------------------------------------------------------------------------------

function LeapfrogRailsBlock() {
  return (
    <>
      <div className="p6-subsection-head mono p6-rails-head">
        What we won&apos;t leapfrog into — Tenet-anchored rails
      </div>
      <div className="p6-rails-grid">
        {LEAPFROG_RAILS.map((rail) => (
          <article key={rail.source_bet_number} className="p6-rail-card">
            <div className="p6-rail-head">
              <span className="p6-rail-source mono">from Bet {rail.source_bet_number}</span>
              <div className="p6-rail-tenets">
                {rail.tenets.map((n) => (
                  <span key={n} className="p6-rail-tenet mono">T{n}</span>
                ))}
              </div>
            </div>
            <h3 className="p6-rail-category">{rail.category}</h3>
            <p className="p6-rail-body">{rail.body}</p>
          </article>
        ))}
      </div>
    </>
  );
}

// --------------------------------------------------------------------------------------------
// Header
// --------------------------------------------------------------------------------------------

function Header() {
  return (
    <header className="p6-header">
      <h1>Nutanix Compare</h1>
      <p>
        The operating-model layer above Kubernetes — answered against the Red Hat / IBM stack and translated into
        what NCM should focus on building, grounded in Nutanix HCI reality and the four construction rules.
      </p>
    </header>
  );
}

// --------------------------------------------------------------------------------------------
// Section 2 — Where & with whom: territory, tiers, workload stacks, priority lens (merged Q1+Q2+Q3)
// --------------------------------------------------------------------------------------------

function WhereAndWithWhomSection() {
  return (
    <section className="p6-section">
      <SectionHead
        kicker="Section 2"
        title="Where & with whom — the territory NCM plays in"
      />
      <p className="p6-section-intro">
        Three lenses on the same field: the 5-layer architectural stack (who sits where), 14 RH products by
        commercial tier (what customers buy), and how each segment ranks must / nice / optional. The
        per-product Integrate vs Native decision in Section 4 follows from this map.
      </p>
      <ArchitecturalStack />
      <div className="p6-subsection-head mono" style={{ marginTop: "var(--sp-4)" }}>
        Same products, viewed by commercial tier — 14 products across 5 licensing tiers
      </div>
      <div className="p6-q1-tiers">
        {Q1_TIERS.map((t) => (
          <article
            key={t.tier_label}
            className="p6-tier-row"
            style={{ borderLeftColor: t.tier_color }}
          >
            <div className="p6-tier-meta">
              <div className="p6-tier-label">{t.tier_label}</div>
              <div className="p6-tier-action mono">{t.customer_action}</div>
            </div>
            <div className="p6-tier-products">
              {t.products.map((p, i) =>
                p.product_id ? (
                  <button
                    key={i}
                    className="p6-tier-product p6-tier-product-link"
                    onClick={() => navigate({ name: "page3", productId: p.product_id! })}
                  >
                    {p.name} →
                  </button>
                ) : (
                  <span key={i} className="p6-tier-product">
                    {p.name}
                  </span>
                )
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Workload stacks — container / VM / AI inference */}
      <div className="p6-subsection-head mono" style={{ marginTop: "var(--sp-4)" }}>
        Workload stacks — how OpenShift answers, what NCM adds above
      </div>
      <div className="p6-q2-grid">
        {Q2_WORKLOAD_STACKS.map((w) => (
          <article key={w.workload} className="p6-q2-card">
            <h3 className="p6-q2-workload">{w.workload}</h3>
            <div className="p6-q2-row">
              <span className="p6-q2-row-label mono">OCP runtime</span>
              <span>{w.ocp_runtime}</span>
            </div>
            <div className="p6-q2-row">
              <span className="p6-q2-row-label mono">NCM&apos;s role above</span>
              <span>{w.ncm_role_above}</span>
            </div>
            {w.evidence.length > 0 && (
              <div className="p6-evidence-chips">
                {w.evidence.map((e, i) => (
                  <button key={i} className="p6-evidence-chip" onClick={() => navigate(e.route)}>
                    {e.label} →
                  </button>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Priority lens — must / nice / optional + segment flips */}
      <div className="p6-subsection-head mono" style={{ marginTop: "var(--sp-4)" }}>
        Priority lens — must-have / nice-to-have / optional, and how segments flip the table
      </div>
      <div className="p6-q3-grid">
        {Q3_PRIORITY_COLS.map((c) => (
          <article key={c.label} className={`p6-q3-col p6-q3-col-${c.label}`}>
            <h3 className="p6-q3-col-label">{c.display_label}</h3>
            <ul className="p6-q3-examples">
              {c.examples.map((ex, i) => (
                <li key={i}>{ex}</li>
              ))}
            </ul>
            <div className="p6-q3-rationale">{c.rationale}</div>
          </article>
        ))}
      </div>
      <div className="p6-q3-flips">
        <div className="p6-q3-flips-head mono">Segment flips</div>
        <div className="p6-q3-flips-grid">
          {Q3_SEGMENT_FLIPS.map((f, i) => (
            <div key={i} className="p6-q3-flip">
              <div className="p6-q3-flip-segment">{f.segment}</div>
              <div className="p6-q3-flip-text">{f.flip}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Consolidated bottom note — both structural notes + cross-page deeplinks */}
      <div className="p6-q1-note">
        <span className="p6-q1-note-label mono">Structural notes</span>
        <p>{Q1_STRUCTURAL_NOTE}</p>
        <p style={{ marginTop: "var(--sp-2)" }}>{Q2_RUNTIME_NOTE}</p>
        <div className="p6-q1-deeplinks">
          <button className="p6-evidence-chip" onClick={() => navigate({ name: "page1" })}>
            Open stack view →
          </button>
          <button className="p6-evidence-chip" onClick={() => navigate({ name: "page2", tab: "dag" })}>
            Composition DAG →
          </button>
          <button className="p6-evidence-chip" onClick={() => navigate({ name: "overview" })}>
            Product map (force-directed) →
          </button>
          <button className="p6-evidence-chip" onClick={() => navigate({ name: "page4" })}>
            Traces — F00–F22 →
          </button>
        </div>
      </div>
    </section>
  );
}

function SixDimensionPositioning() {
  const [openDim, setOpenDim] = useState<number | null>(null);
  return (
    <div className="p6-six-dim">
      <div className="p6-subsection-head mono">
        6 dimensions of platform operations (L4) — NCM&apos;s domain
      </div>
      <div className="p6-six-dim-table">
        <div className="p6-six-dim-header">
          <div>#</div>
          <div>Dimension</div>
          <div>Action</div>
          <div>RH analog</div>
          <div>NCM slice (L4)</div>
          <div>NKP slice (L3)</div>
        </div>
        {SIX_DIMENSIONS.map((d) => {
          const isOpen = openDim === d.number;
          return (
            <div key={d.number} className="p6-six-dim-row-wrap">
              <button
                className="p6-six-dim-row"
                onClick={() => setOpenDim(isOpen ? null : d.number)}
                aria-expanded={isOpen}
              >
                <div className="p6-six-dim-num mono">{d.number}</div>
                <div className="p6-six-dim-name">{d.name}</div>
                <div>
                  <span
                    className="p6-six-dim-action"
                    style={{ background: BUILD_ACTION_COLOR[d.build_action] }}
                  >
                    {BUILD_ACTION_LABEL[d.build_action]}
                  </span>
                </div>
                <div className="p6-six-dim-rh">
                  {d.rh_analog_products.map((p, i) => (
                    <span key={i} className="p6-six-dim-chip">
                      {p}
                    </span>
                  ))}
                </div>
                <div className="p6-six-dim-ncm">{d.ncm_slice}</div>
                <div className="p6-six-dim-nkp">{d.nkp_slice || "—"}</div>
              </button>
              {isOpen && (
                <div className="p6-six-dim-detail">
                  <div className="p6-six-dim-detail-row">
                    <span className="p6-detail-label mono">Status today</span>
                    <p>{d.status_today}</p>
                  </div>
                  <div className="p6-six-dim-detail-row">
                    <span className="p6-detail-label mono">Customer needs (JTBDs)</span>
                    <ul className="p6-bullet-list">
                      {d.customer_needs.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                  {d.note && (
                    <div className="p6-six-dim-detail-row">
                      <span className="p6-detail-label mono">Note</span>
                      <p>{d.note}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// BetCard — used by BetsBlock in Q5
// --------------------------------------------------------------------------------------------

function BetCard({
  bet,
  isOpen,
  onToggle,
}: {
  bet: OpinionatedBet;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const accent = BET_KIND_COLOR[bet.kind];
  return (
    <article
      id={`p6-bet-${bet.number}`}
      className={`p6-bet-card ${isOpen ? "open" : ""}`}
      style={{ borderLeftColor: accent }}
    >
      <button className="p6-bet-head" onClick={onToggle} aria-expanded={isOpen}>
        <div className="p6-bet-head-top">
          <span className="p6-bet-num mono">Bet {bet.number}</span>
          <span className="p6-bet-kind" style={{ background: accent }}>
            {BET_KIND_LABEL[bet.kind]}
          </span>
          <span className="p6-bet-horizon mono">{bet.horizon}</span>
          <span className="p6-bet-rule mono">Rule {bet.rule_invoked}</span>
          {bet.primitives_closed.length > 0 && (
            <span className="p6-bet-prims mono">
              closes #{bet.primitives_closed.join(", #")}
            </span>
          )}
          <span className="p6-score-chev mono" style={{ marginLeft: "auto" }}>
            {isOpen ? "▾" : "▸"}
          </span>
        </div>
        <h3 className="p6-bet-title">{bet.title}</h3>
        <p className="p6-bet-one-liner">{bet.one_liner}</p>
      </button>

      {isOpen && (
        <div className="p6-bet-detail">
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono">Buyer</span>
            <p>{bet.buyer}</p>
          </div>
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono">Why this, now</span>
            <p>{bet.why_this_now}</p>
          </div>
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono">What makes this Nutanix-specific</span>
            <p>{bet.what_makes_this_nutanix_specific}</p>
          </div>
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono">What we build</span>
            <ul className="p6-bullet-list">
              {bet.what_we_build.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono warn">What we don&apos;t build inside this bet</span>
            <p>{bet.what_we_dont_build_inside_this_bet}</p>
          </div>
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono">Competitive pressure</span>
            <p>{bet.competitive_pressure}</p>
          </div>
          <div className="p6-bet-detail-row">
            <span className="p6-detail-label mono">Traces this fixes</span>
            <div className="p6-bet-trace-chips">
              {bet.traces_addressed.map((tid) => (
                <span key={tid} className="p6-bet-trace-chip mono">
                  Trace {tid}
                </span>
              ))}
            </div>
          </div>
          {bet.evidence.length > 0 && (
            <div className="p6-evidence-chips">
              {bet.evidence.map((e, i) => (
                <button key={i} className="p6-evidence-chip" onClick={() => navigate(e.route)}>
                  {e.label} →
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

// Section head
// --------------------------------------------------------------------------------------------

function SectionHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="p6-section-head">
      <span className="p6-section-kicker mono">{kicker}</span>
      <h2>{title}</h2>
    </div>
  );
}
