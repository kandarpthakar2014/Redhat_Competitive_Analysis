// ============================================================================================
// NCM STRATEGY SYNTHESIS — Page 6 "Nutanix Compare"
// ============================================================================================
//
// Scope: answers two questions only.
//   Q4. Where are we good today, and what could we deliver in FY27 / FY28?
//   Q5. What can we leapfrog on — organically or through acquisition?
//
// Questions answered elsewhere in the app:
//   Q1. What does OpenShift have for management?         → Page 1 (Stack view)
//   Q2. VM / container / AI inference workload stack?    → Page 1 + Page 3 (workload_types)
//   Q3. Must-have / nice-to-have / optional?             → Page 1 display_priority + Glossary
//
// Terminology:
//   - NCM alone everywhere — never "NCM Calm" / "Beam" / "Intelligent Ops" / "Security Central"
//   - Distinct Nutanix products preserved: NKP, Flow, CN-AOS, NDK
//   - Roadmap milestones: Letos, Astra
//   - eBPF work in Flow is in-flight, TBD timing
// ============================================================================================

import type { Route } from "../router";

// --------------------------------------------------------------------------------------------
// Types
// --------------------------------------------------------------------------------------------

export type Bucket =
  | "ncm_led"
  | "nkp_led"
  | "joint"
  | "whitespace_win"
  | "investment"
  | "out_of_scope";

export type FeasibilityVerdict =
  | "confirmed_feasible"  // strongest — evidence-backed
  | "winnable"            // structurally winnable; design-conditional
  | "lowest_risk"         // NCM owns the state directly
  | "partial"             // derivative; scope out the hard tail
  | "blocked";

export type InvestmentMode =
  | "build"      // organic build
  | "acquire"    // acquisition or partnership
  | "in_flight"  // already being built (Flow eBPF, etc.)
  | "tbd";       // mode not yet decided

export type InvestmentPositioning = "whitespace" | "parity";

export type RoadmapMilestone = "letos" | "astra" | "in_flight_tbd";

export type Section = "cluster_lifecycle" | "platform_operations";

export type OcpLicense =
  | "included"
  | "separate"
  | "ibm_separate"
  | "third_party"
  | "na";

export interface EvidenceLink {
  label: string;
  route: Route;
}

// --------------------------------------------------------------------------------------------
// Section: NCM FOUNDATION WINS — what NCM (not the broader Nutanix stack) ships today
// User direction: this list must be NCM-only. Flow, AHV, NDB, NAI, NKP belong to the substrate
// or L3 story; they're not NCM. The "Integrate" path for customers already on ServiceNow / RHACS
// is told in NATIVE_ENGINE_PLAYS, not here.
// --------------------------------------------------------------------------------------------

export interface NcmFoundationWin {
  id: string;
  title: string;
  // What's missing or split across products in the Red Hat / IBM stack.
  rh_gap_one_liner: string;
  // What NCM ships today (GA) at the operating-model altitude.
  ncm_one_liner: string;
  // How customers with an existing tool of record (ServiceNow, RHDH, etc.) consume this.
  // This is the bit Page 6 was previously missing — answers the "we already use ServiceNow" question.
  integrate_mode_one_liner: string;
  evidence: EvidenceLink[];
}

export const NCM_FOUNDATION_WINS: NcmFoundationWin[] = [
  {
    id: "pre_provisioning_approval",
    title: "Pre-provisioning approval gate",
    rh_gap_one_liner:
      "No native product. Customers compose ServiceNow + RHDH + AAP — and none of them sit at the provisioning edge with authority to block creation.",
    ncm_one_liner:
      "NCM's native engine: multi-level approvals with AD / LDAP, pre-provisioning gates on cost / policy / sign-off. GA.",
    integrate_mode_one_liner:
      "For customers on ServiceNow: NCM orchestrates the ServiceNow approval as a step (Table API + IRE), then is the engine that actually enforces the gate at provisioning. ServiceNow stays the system of record for Approval (T6).",
    evidence: [
      { label: "Structural finding #1 — pre-prov approval gap", route: { name: "overview" } },
      { label: "Dimension drill-down", route: { name: "page2", dimensionId: "pre_provisioning_approval" } },
      { label: "F03 — composed gap-fill pattern", route: { name: "page4", flowId: "F03-onboard-new-tenant-team" } },
    ],
  },
  {
    id: "blueprint_authoring",
    title: "Blueprint authoring engine",
    rh_gap_one_liner:
      "RHDH Scaffolder templates are forms over runtime; AAP playbooks are imperative scripts. No single product authors a governed manifest with identity stamped in.",
    ncm_one_liner:
      "NCM Blueprints — templated provisioning that emits the governed manifest with identifier stamped at generation time. GA.",
    integrate_mode_one_liner:
      "For customers on RHDH: the Scaffolder template invokes NCM Blueprints as a backend step. RHDH keeps owning the developer UI (T4 — engine, not UI); NCM owns the governed-manifest authoring.",
    evidence: [
      { label: "Insight 5.2 — manifest-stamped identifier survives GitOps", route: { name: "overview" } },
      { label: "RHDH — composite request limitation", route: { name: "page3", productId: "rhdh" } },
    ],
  },
  {
    id: "runbook_engine",
    title: "Runbook engine (Hercules + Epsilon)",
    rh_gap_one_liner:
      "Red Hat splits this across AAP (imperative) and EDA (event-driven). Two products, two licenses, no shared state with the approval gate.",
    ncm_one_liner:
      "NCM Runbooks — imperative actions against Nutanix infra APIs with the same identifier + state machine the approval gate uses. GA (Hercules); event triggers (Epsilon) on roadmap.",
    integrate_mode_one_liner:
      "For customers on AAP / EDA: NCM fires webhooks to AAP for imperative scripts and emits events to EDA for downstream automation. Both can coexist; for Nutanix-resident workloads Runbooks executes natively.",
    evidence: [
      { label: "AAP — the imperative companion", route: { name: "page3", productId: "aap" } },
      { label: "EDA — the event companion", route: { name: "page3", productId: "eda" } },
    ],
  },
  {
    id: "lifecycle_state_machine",
    title: "Bundle lifecycle state machine",
    rh_gap_one_liner:
      "Kubernetes is amnesiac — no concept of approved / onboarded / expiring / reclaimed. K8s reconciles desired state; it cannot represent business state.",
    ncm_one_liner:
      "NCM owns this state and depends on nothing external to correlate. Already a foundation today; the entity work in Bet 1 extends it to the heterogeneous bundle.",
    integrate_mode_one_liner:
      "For customers on RHACM / RHACS / Cost Mgmt: NCM ingests fleet / threat / cost as facts on the entity keyed by the identifier. The systems-of-record continue to run (T6); NCM correlates them onto the bundle.",
    evidence: [
      { label: "Structural finding #1 — pre-provisioning approval gap", route: { name: "overview" } },
      { label: "Pre-prov approval dimension", route: { name: "page2", dimensionId: "pre_provisioning_approval" } },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// Section: FEASIBILITY SCORECARD — Q5 leapfrog defensibility
// --------------------------------------------------------------------------------------------

export interface FeasibilityPrimitive {
  number: 1 | 2 | 3 | 4;
  primitive_name: string;
  verdict: FeasibilityVerdict;
  one_line: string;
  // Drill-down content shown when expanded. Kept short by design.
  why_rh_gap: string;
  why_ncm_can: string;
  key_risk: string;
  // New for Card #1: durability symmetry across three sides.
  three_side_durability?: Array<{ side: string; mechanism: string }>;
  // New for Card #1: ServiceNow-side research evidence.
  itsm_evidence?: string[];
  residual_constraints?: string[];
  evidence: EvidenceLink[];
}

export const FEASIBILITY_PRIMITIVES: FeasibilityPrimitive[] = [
  {
    number: 1,
    primitive_name: "Durable cross-system identifier",
    verdict: "confirmed_feasible",
    one_line:
      "Provisioning-gate ownership + identifier stamped at manifest-generation time. Durable on all three sides — cluster, ITSM, FinOps.",
    why_rh_gap:
      "Federated product ownership. RHACM stamps clusters, RHDH stamps catalog entries, ServiceNow owns approvals, Cost Management owns cost. No product sits at the provisioning edge with authority to mint one identifier and stamp it into all three.",
    why_ncm_can:
      "NCM sits at the provisioning gate. The identifier is minted at approval and written into the manifest, the ServiceNow record via REST, and the cost tag.",
    key_risk:
      "Must be stamped in the manifest, not post-hoc. GitOps reconciliation re-applies a manifest-stamped identifier and strips a post-hoc one. Same applies on the ITSM and FinOps sides — stamp-at-creation + claim authority.",
    three_side_durability: [
      { side: "Cluster", mechanism: "Protected annotation in the GitOps manifest → reconciliation re-applies it" },
      { side: "ITSM", mechanism: "ServiceNow CMDB correlation_id (built-in foreign-ID slot) → IRE reconciliation rules protect it" },
      { side: "FinOps", mechanism: "Cost-allocation label / tag at provisioning time" },
    ],
    itsm_evidence: [
      "ServiceNow Table API: full CRUD via POST /now/table/{t}, PATCH /now/table/{t}/{sys_id}",
      "CMDB correlation_id: purpose-built slot for 'the id of this record in a different system'",
      "IRE IdentificationEngine.createOrUpdateCI() makes NCM an authoritative discovery source",
    ],
    residual_constraints: [
      "correlation_id is single-valued and limited-table OOB — multi-system needs a custom attribute or IRE config",
      "ServiceNow REST is rate-limited (HTTP 429 + Retry-After per integration user) — backoff + dedicated integration user required",
    ],
    evidence: [
      { label: "Insight 5.2 — GitOps imperative-vs-declarative collision", route: { name: "overview" } },
      { label: "Turbonomic → OCP edge (the collision)", route: { name: "page3", productId: "turbonomic", edgeId: "e-turbonomic-to-ocp-001" } },
    ],
  },
  {
    number: 2,
    primitive_name: "Heterogeneous application definition",
    verdict: "winnable",
    one_line:
      "NCM defines the entity above the runtime — references members by identifier, doesn't run them.",
    why_rh_gap:
      "Every Red Hat product is runtime-scoped (RHACS=containers, OpenShift Virt=VMs inside K8s, RHACM=clusters). RHDH cannot express 'container + VM + external gateway' as one governed request.",
    why_ncm_can:
      "Operating-model entity defined above the runtime, referencing members by identifier. A bundle is a pure operating-model object.",
    key_risk:
      "Bundle is only as strong as its weakest correlation — external / non-Nutanix members need integration connectors. CMDB CI quality for external gateways is the soft spot.",
    evidence: [
      { label: "Heterogeneous app honesty (Findings & insights)", route: { name: "overview" } },
      { label: "RHACM DR-scope edge (the boundary)", route: { name: "page3", productId: "rhacm", edgeId: "e-rhacm-to-odf-001" } },
    ],
  },
  {
    number: 3,
    primitive_name: "Stateful business boundary",
    verdict: "lowest_risk",
    one_line:
      "NCM creates and owns this state. Already a whitespace WIN today.",
    why_rh_gap:
      "By design. Kubernetes is amnesiac. EDA / Drools hold short-lived memory. AAP approval nodes are basic. Real state lives in ServiceNow, not wired to the provisioning gate.",
    why_ncm_can:
      "NCM itself creates this state — approved → onboarded → expiring → reclaimed. Depends on nothing external to correlate.",
    key_risk:
      "Enforcement leaks if resources are created out-of-band. Needs an admission-level backstop.",
    evidence: [
      { label: "Structural finding #1 — Pre-provisioning approval gap", route: { name: "overview" } },
      { label: "Pre-provisioning approval dimension", route: { name: "page2", dimensionId: "pre_provisioning_approval" } },
    ],
  },
  {
    number: 4,
    primitive_name: "Unified telemetry correlation",
    verdict: "partial",
    one_line:
      "Derivative of #1. Attach telemetry as facts keyed by the stable identifier; don't build a correlation platform.",
    why_rh_gap:
      "Structural and genuinely hard. Isolated tagging schemas, eventual consistency, cost-attribution failures without label discipline.",
    why_ncm_can:
      "Skip the platform. Attach telemetry as facts on the entity, keyed by the identifier from #1. Deep correlation stays with the telemetry owners.",
    key_risk:
      "Telemetry quality is bounded by source-system tagging discipline. NCM enforces consistent tagging at provisioning time.",
    evidence: [
      { label: "Structural finding #6 — Observability silos question", route: { name: "overview" } },
      { label: "Insight 5.4 — Cost attribution chain has no owner", route: { name: "overview" } },
    ],
  },
];

export const STRATEGIC_THESIS = {
  headline: "The single bet",
  body:
    "NCM at the provisioning gate. Identifier stamped at manifest-generation time so GitOps re-applies it on the cluster, ServiceNow IRE reconciliation protects it in the CMDB, and the cost label survives. Same principle on all three sides — stamp-at-creation + claim authority.",
};

export const HEADLESS_ENGINE_LINE =
  "NCM is the golden-path engine, not the golden-path UI.";

// --------------------------------------------------------------------------------------------
// LAYER FRAMING BAND — industry-defined operating-model layer
// Source: ncm-operating-model-findings-memo §4. Anchors the page so SVP doesn't read it as Nutanix marketing.
// --------------------------------------------------------------------------------------------

export const LAYER_FRAMING = {
  band_label: "Operating-model layer — above the runtime",
  industry_claim:
    "The operating-model layer is industry-defined, not a Nutanix construct. It emerges from the convergence of three independently established disciplines with governance threading through all three.",
  disciplines: [
    {
      name: "Infrastructure orchestration",
      gloss:
        "Templated provisioning, Day-2 operations, self-service across on-prem / cloud / edge. Distinct from K8s: orchestrates services across tools and domains, not containers onto nodes.",
    },
    {
      name: "Cloud financial management (FinOps)",
      gloss: "Attributing, governing, optimizing infra spend by tenant, app, team. Established Gartner category.",
    },
    {
      name: "AIOps & capacity intelligence",
      gloss: "Telemetry across the stack to detect anomalies, plan capacity, right-size workloads.",
    },
  ],
  governance_line:
    "Governance threads through all three. An approval that doesn't gate provisioning isn't governance. A cost attribution that doesn't tie to ownership isn't governance.",
  sources: [
    "platformengineering.org — five-plane internal developer platform reference",
    "CNCF — The Autonomous Enterprise and the Four Pillars of Platform Control (2026)",
    "Gartner — Market Guides on AIOps, FinOps, Container Management",
  ],
  boundary_line: "We govern the boundary. We don't enter the runtime.",
  golden_path_line: "NCM is the golden-path engine, not the golden-path UI.",
};

// --------------------------------------------------------------------------------------------
// THE SIX FACTS — what the operating-model entity holds, per the memo §8
// "For every workload running on the customer's stack, NCM can say…"
// --------------------------------------------------------------------------------------------

export const SIX_FACTS_PREAMBLE =
  "For every workload running on the customer's stack, NCM can say —";
export const SIX_FACTS_DISCLAIMER =
  "— without owning the machine that runs it.";

export interface EntityFact {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  fact_label: string;
  one_line_question: string;
  source_of_truth: string;
  ncm_role: string;
}

export const SIX_FACTS: EntityFact[] = [
  {
    number: 1,
    fact_label: "Approved By",
    one_line_question: "Who approved this workload and on what basis?",
    source_of_truth: "ITSM (ServiceNow) — change record",
    ncm_role: "Stamps approval at the provisioning gate; writes to CMDB via REST.",
  },
  {
    number: 2,
    fact_label: "Cost",
    one_line_question: "What does it cost and who pays?",
    source_of_truth: "Cost Management / Kubecost / Turbonomic",
    ncm_role: "Attaches cost label at creation; correlates by stable identifier.",
  },
  {
    number: 3,
    fact_label: "Composition",
    one_line_question: "What is it made of — container + VM + external members?",
    source_of_truth: "NCM (operating-model entity)",
    ncm_role: "Defines the bundle above the runtime; references members by identifier.",
  },
  {
    number: 4,
    fact_label: "Compliance",
    one_line_question: "Is it compliant — CIS / PCI / HIPAA / NIST?",
    source_of_truth: "RHACS / NKP Insights / policy engines",
    ncm_role: "Attaches policy verdicts as facts on the entity, doesn't re-run scans.",
  },
  {
    number: 5,
    fact_label: "Expiry",
    one_line_question: "When does it expire or get reclaimed?",
    source_of_truth: "NCM (lifecycle state)",
    ncm_role: "Owns the state directly: approved → onboarded → expiring → reclaimed.",
  },
  {
    number: 6,
    fact_label: "Ownership",
    one_line_question: "Who in the enterprise owns it?",
    source_of_truth: "RHDH catalog / CMDB / NCM",
    ncm_role: "Stamps the owning team at the gate; survives via CMDB correlation_id.",
  },
];

// --------------------------------------------------------------------------------------------
// CONSTRUCTION DISCIPLINE — 4 rules from memo §9 (verbatim titles)
// These are anti-drift rules, not aspirations. Every PRD is checked against them.
// --------------------------------------------------------------------------------------------

export interface ConstructionRule {
  number: 1 | 2 | 3 | 4;
  rule_title: string;     // The exact rule from memo §9
  rule_one_liner: string; // What it means operationally
  what_it_prevents: string; // The drift it stops
}

export const CONSTRUCTION_RULES: ConstructionRule[] = [
  {
    number: 1,
    rule_title: "We never build the resource. We govern its creation.",
    rule_one_liner:
      "K8s operators, Helm, Argo, the OpenShift stack are dominant at runtime execution. NCM generates the governed manifest, gates it, and lets native patterns execute.",
    what_it_prevents: "Replacing the operator path.",
  },
  {
    number: 2,
    rule_title: "We never sit in the runtime loop. We gate the edges of it.",
    rule_one_liner:
      "NCM acts at choice boundaries — before provisioning (approval), at onboarding (the entity), at expiry (reclamation), at cost change (attribution). Not continuous reconciliation.",
    what_it_prevents: "Drifting into runtime control where K8s/OpenShift are dominant.",
  },
  {
    number: 3,
    rule_title: "We meet the customer in their world, not ours.",
    rule_one_liner:
      "Customers use Backstage, ServiceNow, Git, their own portals. NCM bridges via plug-ins, PR comments, labels. NCM is the golden-path engine, not the golden-path UI.",
    what_it_prevents: "Acquiring or building a developer portal product.",
  },
  {
    number: 4,
    rule_title: "We attach a fact, and we attach it honestly.",
    rule_one_liner:
      "Each fact has a true source of truth elsewhere. NCM correlates without claiming to be the system of record for facts it doesn't own. Write to CMDB; integrate with Turbonomic, Kubecost, Vault, ServiceNow.",
    what_it_prevents: "Displacing systems we should be integrating with.",
  },
];

// --------------------------------------------------------------------------------------------
// Q1 — What does OpenShift have for management?
// 14 products across 5 commercial tiers (memo §5 table, verbatim).
// --------------------------------------------------------------------------------------------

export interface CommercialTier {
  tier_label: string;
  tier_color: string;
  products: Array<{ name: string; product_id?: string }>;
  customer_action: string;
}

export const Q1_TIERS: CommercialTier[] = [
  {
    tier_label: "OCP Base Defaults",
    tier_color: "#15803d",
    products: [
      { name: "GitOps (Argo)" },
      { name: "Pipelines (Tekton)" },
      { name: "OADP (Backup)" },
      { name: "Virtualization (KubeVirt)" },
    ],
    customer_action: "Included with OpenShift",
  },
  {
    tier_label: "Platform Plus Bundle",
    tier_color: "#1e40af",
    products: [
      { name: "RHACM (Fleet)", product_id: "rhacm" },
      { name: "RHACS (Security)", product_id: "rhacs" },
      { name: "Quay (Registry)" },
    ],
    customer_action: "Add bundle to OpenShift",
  },
  {
    tier_label: "Red Hat Separately Licensed",
    tier_color: "#6b21a8",
    products: [
      { name: "Developer Hub", product_id: "rhdh" },
      { name: "Ansible AAP / EDA" },
      { name: "OpenShift AI" },
      { name: "OpenShift Serverless" },
    ],
    customer_action: "Purchase individually",
  },
  {
    tier_label: "IBM-Owned, Separately Licensed",
    tier_color: "#854d0e",
    products: [
      { name: "Terraform" },
      { name: "HashiCorp Vault", product_id: "vault" },
      { name: "Instana", product_id: "instana" },
      { name: "Turbonomic", product_id: "turbonomic" },
    ],
    customer_action: "Purchase individually",
  },
  {
    tier_label: "External Systems",
    tier_color: "#525252",
    products: [
      { name: "ITSM (ServiceNow) — pre-provisioning business approval" },
    ],
    customer_action: "Customer-provided",
  },
];

export const Q1_STRUCTURAL_NOTE =
  "Portfolio is deliberately federated. The OCP v3→v4 evolution decomposed a unified operating-model surface into separately branded products. Re-consolidating it would require Red Hat to walk back a strategic portfolio decision — structural, not temporary.";

// --------------------------------------------------------------------------------------------
// Q2 — VM / container / AI inference workload stacks
// Each: the OCP runtime answer + NCM's role above
// --------------------------------------------------------------------------------------------

export interface WorkloadStack {
  workload: string;
  ocp_runtime: string;
  ncm_role_above: string;
  evidence: EvidenceLink[];
}

export const Q2_WORKLOAD_STACKS: WorkloadStack[] = [
  {
    workload: "Containers",
    ocp_runtime: "OCP + RHACS (security) + RHACM (fleet)",
    ncm_role_above:
      "Stamps the entity, holds approval / cost / ownership facts. NKP delivers the cluster substrate.",
    evidence: [
      { label: "RHACS — runtime security", route: { name: "page3", productId: "rhacs" } },
      { label: "F03 — onboard tenant team", route: { name: "page4", flowId: "F03-onboard-new-tenant-team" } },
    ],
  },
  {
    workload: "VMs",
    ocp_runtime: "OpenShift Virtualization (KubeVirt) — VMs scheduled as K8s pods, runtime-scoped only",
    ncm_role_above:
      "Above the runtime: governs heterogeneous bundles spanning container + VM + external members by identifier.",
    evidence: [
      { label: "Stack — runtime layer", route: { name: "page1" } },
    ],
  },
  {
    workload: "AI inference",
    ocp_runtime: "RHOAI on OCP (training + serving inside K8s)",
    ncm_role_above:
      "Holds the model bundle — approval, cost, GPU attribution, ownership — across model registry / cluster / cost / ITSM. Four-system correlation today; no entity unifies.",
    evidence: [
      { label: "Stack — RHOAI placement", route: { name: "page1" } },
    ],
  },
];

export const Q2_RUNTIME_NOTE =
  "All three are runtime-scoped — RHACS=containers, OpenShift Virtualization=VMs in-cluster, RHOAI=AI in-cluster. No RH product expresses 'container + VM + external gateway' as one governed unit. That's primitive #2 missing.";

// --------------------------------------------------------------------------------------------
// Q3 — Must-have / nice-to-have / optional + segment flips
// --------------------------------------------------------------------------------------------

export interface PriorityCol {
  label: "must_have" | "nice_to_have" | "optional";
  display_label: string;
  examples: string[];
  rationale: string;
}

export const Q3_PRIORITY_COLS: PriorityCol[] = [
  {
    label: "must_have",
    display_label: "Must-have",
    examples: [
      "Multi-tenancy + project isolation (Dim 1, 6)",
      "Identity, SSO, RBAC at the platform layer (Dim 6)",
      "Pre-provisioning business approval (Dim 5, 6)",
      "Admission-time policy enforcement (Dim 6)",
      "Runtime security baseline — vulnerability + threat detection (Dim 6)",
      "Backup, restore, DR posture (Dim 3, 6)",
      "Self-service catalog + Day-2 actions (Dim 1)",
      "Production-grade secrets management (Dim 6)",
    ],
    rationale:
      "Required for production. Without these the platform isn't safe for shared multi-tenant workloads or regulated environments.",
  },
  {
    label: "nice_to_have",
    display_label: "Nice-to-have",
    examples: [
      "Developer portal experience (Dim 1)",
      "Deep APM / distributed tracing (Dim 3)",
      "Capacity intelligence + algorithmic right-sizing (Dim 3)",
      "Hybrid cost attribution at bundle altitude (Dim 4)",
      "Cross-system event-driven automation (Dim 5)",
      "Fleet-wide policy distribution + compliance rollup (Dim 6)",
    ],
    rationale:
      "Material value once must-haves are stable. Differentiates the platform team's offering but not strictly required to ship.",
  },
  {
    label: "optional",
    display_label: "Optional",
    examples: [
      "Serverless runtime (Dim 2)",
      "Event-driven automation engine (Dim 5)",
      "Advanced supply-chain attestation depth (Dim 6)",
      "Carbon / sustainability reporting (Dim 4)",
      "Multi-cloud reservation / commitment management (Dim 4)",
    ],
    rationale:
      "Workload- or segment-specific. Few customers need all of these together; depends on segment and maturity.",
  },
];

export const Q3_SEGMENT_FLIPS = [
  {
    segment: "Regulated (financial / healthcare / public)",
    flip:
      "Pre-provisioning approval flips from nice-to-have → must-have. Supply-chain attestation depth flips from optional → must-have. Audit log retention + SIEM forwarding flips from nice → must.",
  },
  {
    segment: "Sovereign / air-gapped",
    flip:
      "Enterprise secrets management flips from must-have → in-cluster requirement (no SaaS substitute). Telemetry correlation flips from nice → must. Disconnected supply-chain attestation flips from optional → must.",
  },
  {
    segment: "AI-first",
    flip:
      "Cost attribution + GPU governance flip from nice → must. Model bundle compliance + lineage flip from optional → must. The model bundle becomes the unit of audit.",
  },
];

// --------------------------------------------------------------------------------------------
// FY27 / FY28 investment recommendations — driven by 6-dim NCM slice × must/nice priority
// Replaces the old roadmap-card view (Letos / Astra / Flow eBPF as cards).
// --------------------------------------------------------------------------------------------

export type InvestmentPriority = "must_have" | "nice_to_have" | "mixed";

export interface FYInvestment {
  dimension_number: 1 | 2 | 3 | 4 | 5 | 6;
  dimension_name: string;
  priority: InvestmentPriority;
  fy27_h1?: string;
  fy27_h2?: string;
  fy28_h1?: string;
  fy28_h2?: string;
  rationale: string;
}

export const FY27_FY28_INVESTMENTS: FYInvestment[] = [
  {
    dimension_number: 1,
    dimension_name: "Self-Service Consumption",
    priority: "must_have",
    fy27_h1: "App-Centric View (6 facts on the bundle) — the entity surfacing.",
    fy27_h2: "Day-2 actions API + request lifecycle visibility (status, approval, errors).",
    fy28_h1: "Catalog discoverability + RBAC scope + adoption analytics.",
    rationale:
      "Must-have priority. App-Centric View is the visible payoff of the entity primitive (Bet 1) — has to land first. Catalog RBAC + adoption analytics differentiate the platform team's offering.",
  },
  {
    dimension_number: 2,
    dimension_name: "Infra as a Product",
    priority: "must_have",
    fy27_h1: "Helm / OpenTofu / Native Git task types in Runbook engine (Astra).",
    fy27_h2: "Native ServiceNow + Backstage + custom-provider integrations.",
    fy28_h1: "Template versioning + deprecation lifecycle + reusable libraries / examples.",
    rationale:
      "Must-have. Meets customers where they are (R3 — golden-path engine, not UI). Astra delivers the K8s task types; ServiceNow + Backstage integrations close the seam Bet 1 depends on.",
  },
  {
    dimension_number: 3,
    dimension_name: "AIOps, Capacity & Lifecycle",
    priority: "mixed",
    fy27_h1: "Entity health rollup at the bundle altitude.",
    fy27_h2: "TTL / expiry policy + reclamation automation.",
    fy28_h1: "Partner integration for deep APM (Instana / Datadog / Dynatrace) — integrate, don't build.",
    fy28_h2: "Backup / DR posture as a fact on the entity (intent at L4; OADP / NDK execute at L3).",
    rationale:
      "Mixed priority. Lifecycle + reclamation = must-have. Deep APM = nice-to-have, integrate not build (R4). Bundle-level health rollup is unique to NCM's altitude.",
  },
  {
    dimension_number: 4,
    dimension_name: "FinOps and Cost",
    priority: "must_have",
    fy27_h1: "Letos — K8s + infra cost merge (already in roadmap).",
    fy27_h2: "Tagging discipline enforcement at the provisioning gate + cost-aware budget gate.",
    fy28_h1: "Bundle-level chargeback authority across NKP + AHV + NDB + cloud.",
    fy28_h2: "Anomaly detection on spend + cost forecasting.",
    rationale:
      "Must-have for regulated / cost-conscious segments. FinOps wedge — Insight 5.4 says no one owns hybrid cost at bundle altitude. NCM is positioned uniquely via the HCI substrate.",
  },
  {
    dimension_number: 5,
    dimension_name: "Hybrid Orchestration & Automation",
    priority: "must_have",
    fy27_h1: "Pre-provisioning approval workflow orchestration (multi-stage, multi-party).",
    fy27_h2: "Day-2 runbooks + multi-step workflows with compensating rollback (if step N fails, undo steps 1..N-1) for composite workloads.",
    fy28_h1: "Bulk fleet operations + reusable workflow components.",
    fy28_h2: "Webhook bridge to non-Nutanix AAP / EDA (R3 — bridge, don't displace).",
    rationale:
      "Must-have. Pre-prov approval is the Whitespace WIN — orchestration belongs here, not in dim 6. Composite-workload multi-step workflow (Trace B, 9 frictions) is the demo wedge.",
  },
  {
    dimension_number: 6,
    dimension_name: "Security, Governance & Compliance",
    priority: "must_have",
    fy27_h1: "Compliance fact rollup at the bundle altitude + audit chain (approval → runtime evidence).",
    fy27_h2: "Policy-intent authoring framework (NCM authors; RHACM-equivalent distributes; RHACS-class enforces).",
    fy28_h1: "Flow eBPF runtime — L3 / NKP work in-flight, NCM consumes verdicts.",
    fy28_h2: "Fleet security rollup analog (acquire or build at L3 — Flow / NKP), supply-chain policy + provenance fact rollup at L4.",
    rationale:
      "Must-have. The only dimension with both whitespace WINs (pre-prov approval — Dim 5; Flow microseg — substrate) and a depth investment (Flow eBPF + fleet rollup at L3). NCM holds the facts; Flow / NKP do the build.",
  },
];

export const PRIORITY_LABEL: Record<InvestmentPriority, string> = {
  must_have: "Must-have",
  nice_to_have: "Nice-to-have",
  mixed: "Mixed",
};

export const PRIORITY_COLOR: Record<InvestmentPriority, string> = {
  must_have: "#b91c1c",     // red — required
  nice_to_have: "#1e40af",  // blue — material
  mixed: "#854d0e",         // yellow-800 — split
};

// --------------------------------------------------------------------------------------------
// EMPIRICAL ANCHOR — 40 friction points across 7 scenarios → 4 primitives (memo §6, §7)
// --------------------------------------------------------------------------------------------

export const EMPIRICAL_ANCHOR = {
  headline: "40 friction points across 7 operational scenarios collapse to 4 missing primitives",
  scenarios: [
    { name: "Team onboarding → first governed deployment", products: 10, frictions: 4 },
    { name: "Composite workload (container + VM + external gateway)", products: 10, frictions: 9 },
    { name: "Production incident with external root cause", products: 7, frictions: 5 },
    { name: "Fleet-wide compliance audit", products: 8, frictions: 5 },
    { name: "AI model — training to governed production", products: 9, frictions: 6 },
    { name: "Catastrophic site failover & recovery", products: 7, frictions: 6 },
    { name: "Algorithmic right-sizing vs declarative state", products: 5, frictions: 5 },
  ],
  total_frictions: 40,
  collapse_line:
    "Grouped by underlying cause rather than symptom: the 40 reduce to 4 missing structural primitives. Not 14 feature gaps — 4 primitives the portfolio doesn't contain at any altitude.",
};

// --------------------------------------------------------------------------------------------
// INVESTMENT THEMES at layer altitude (replaces feature-altitude programs)
// Three themes; tactical INVESTMENT_ITEMS nest under the appropriate theme.
// --------------------------------------------------------------------------------------------

export type ThemeKind = "own_the_entity" | "security_depth" | "integrate_dont_rebuild";

export interface InvestmentTheme {
  id: string;
  kind: ThemeKind;
  number: 1 | 2 | 3;
  title: string;
  one_liner: string;
  why_this_is_layer_altitude: string;
  primitives_addressed: number[];   // which of the 4 primitives this theme owns
  investment_ids: string[];         // refs into INVESTMENT_ITEMS — tactical work nested
  evidence: EvidenceLink[];
}

export const INVESTMENT_THEMES: InvestmentTheme[] = [
  {
    id: "theme_own_entity",
    kind: "own_the_entity",
    number: 1,
    title: "Own the operating-model entity",
    one_liner:
      "Build the durable identifier + the heterogeneous-app definition + the stateful boundary. These are the structural primitives only NCM can hold from the provisioning gate.",
    why_this_is_layer_altitude:
      "This is not a feature — it's the layer itself. The entity holds the six facts; everything else hangs off it. Primitives #1, #2, #3.",
    primitives_addressed: [1, 2, 3],
    investment_ids: [],
    evidence: [
      { label: "Primitive #1 — durable identifier", route: { name: "page6" } },
      { label: "Primitive #2 — heterogeneous app", route: { name: "page6" } },
      { label: "Primitive #3 — stateful boundary", route: { name: "page6" } },
    ],
  },
  {
    id: "theme_security_depth",
    kind: "security_depth",
    number: 2,
    title: "Cloud-native security depth",
    one_liner:
      "The one true depth gap. Flow eBPF runtime (in-flight, TBD) + a fleet security rollup analogous to RHACS Central + Multicluster Global Hub. Most other gaps are integrations; this one is build.",
    why_this_is_layer_altitude:
      "RHACS sets the bar: deep image scan + runtime behavioral + segmentation, federated across the fleet. No integration closes this; it requires engineering depth at the substrate.",
    primitives_addressed: [],
    investment_ids: ["runtime_threat_detection"],
    evidence: [
      { label: "RHACS — the benchmark", route: { name: "page3", productId: "rhacs" } },
      { label: "Insight 1.4 — RHACS-RHACM federation", route: { name: "overview" } },
    ],
  },
  {
    id: "theme_integrate",
    kind: "integrate_dont_rebuild",
    number: 3,
    title: "Integrate, don't rebuild",
    one_liner:
      "Default position for everything else. Wire NCM to Backstage / RHDH for portal, Vault for secrets, Instana / Datadog for tracing, ServiceNow for ITSM. Bridges (plug-ins, PR comments, labels) — not replacements.",
    why_this_is_layer_altitude:
      "Construction Rule 3 + Rule 4. We meet the customer in their world; we attach facts honestly without claiming to be the system of record. Most 'gaps' people will pitch are integrations, not builds.",
    primitives_addressed: [4],
    investment_ids: ["portal", "vault", "apm_tracing"],
    evidence: [
      { label: "Vault — 4 consumers", route: { name: "page3", productId: "vault" } },
      { label: "Instana — APM benchmark", route: { name: "page3", productId: "instana" } },
      { label: "RHDH — portal characteristic", route: { name: "page3", productId: "rhdh" } },
    ],
  },
];

export const THEME_KIND_LABEL: Record<ThemeKind, string> = {
  own_the_entity: "Own the entity",
  security_depth: "Security depth",
  integrate_dont_rebuild: "Integrate, don't rebuild",
};

export const THEME_KIND_COLOR: Record<ThemeKind, string> = {
  own_the_entity: "#15803d",          // green — the structural bet
  security_depth: "#6b21a8",          // purple — depth gap
  integrate_dont_rebuild: "#1e40af",  // blue — default posture
};

// Tactical investment items inside Theme 3 should be reframed as integrations, not builds.
// The portal/secrets/APM items are kept for evidence but their framing is now via theme.

// =============================================================================================
// v7 — first-order PM POV. Grounded in:
//   - 7 traces × 40 friction points (memo v1 §5–§6)
//   - 27 integration insights (product-integration-graph-insights.md)
//   - Section 10 draft thinking on each Tier-1 product (Integrate vs Native duality)
//   - The 4 Construction Rules (memo §9)
//   - Nutanix HCI/infra reality (AHV + CN-AOS + NDB + NAI + NKP + Flow + NCM)
//
// Editorial register: declarative, plain, no AI fluff. Every claim cites evidence.
// =============================================================================================

// --------------------------------------------------------------------------------------------
// The core conflict — machine automation vs human business governance (memo v1 §2)
// --------------------------------------------------------------------------------------------

export const CORE_CONFLICT = {
  title: "The core conflict — machine automation vs human business governance",
  body:
    "Kubernetes is engineered as an eventual-consistency automation loop: take a declarative state, manipulate the runtime to match it in milliseconds. It is amnesiac by design — no concept of human time, organizational hierarchy, or financial budget state.",
  failure_mode:
    "Customers try to encode business state into runtime primitives — custom admission controllers, mutating webhooks, long-running controllers — to halt provisioning for human approval or budget validation.",
  what_breaks: [
    "Multi-day approval workflow forced into a synchronous admission webhook locks the cluster API server and times out.",
    "Volatile cloud spend mapped onto mutable pod namespace labels produces brittle, un-auditable dependencies in the machine's execution path.",
    "The runtime keeps machines healthy. It cannot hold the state of a human business decision.",
  ],
  conclusion:
    "The operating-model layer is the boundary product that holds business state without entering the runtime loop. That is what is missing in the incumbent portfolio.",
};

// --------------------------------------------------------------------------------------------
// Structural patterns from the integration graph (top 10 insights, distilled)
// Sourced from product-integration-graph-insights.md — these are evidence, not opinion.
// --------------------------------------------------------------------------------------------

export interface StructuralPattern {
  insight_id: string;        // e.g. "5.2"
  short_title: string;
  body: string;
  why_it_matters: string;
  evidence: EvidenceLink[];
}

export const STRUCTURAL_PATTERNS: StructuralPattern[] = [
  {
    insight_id: "5.2",
    short_title: "GitOps imperative-vs-declarative collision",
    body:
      "Turbonomic's imperative API mutations and Argo CD's selfHeal reconciliation actively fight. An identifier stamped post-hoc on a workload gets stripped by reconciliation; the same identifier stamped in the manifest survives.",
    why_it_matters:
      "Design constraint for Primitive #1. The identifier must be minted at manifest-generation time, not after the resource exists.",
    evidence: [
      { label: "Turbonomic → OCP edge (the collision)", route: { name: "page3", productId: "turbonomic", edgeId: "e-turbonomic-to-ocp-001" } },
    ],
  },
  {
    insight_id: "4.1",
    short_title: "ServiceNow ↔ AAP asymmetry has a financial dimension",
    body:
      "AAP → ServiceNow (writeback via Certified Collection) is free. ServiceNow → AAP (trigger via IntegrationHub Ansible Spoke) requires IntegrationHub Professional/Enterprise tier.",
    why_it_matters:
      "Customers commonly assume bidirectional integration is uniformly priced. The writeback path is what NCM needs for Approval + Ownership facts — it's free. The tier gate sits on the inbound trigger direction.",
    evidence: [
      { label: "ServiceNow product detail", route: { name: "page3", productId: "servicenow" } },
    ],
  },
  {
    insight_id: "4.2",
    short_title: "ServiceNow → EDA webhook bypasses the tier gate (Nov 2025)",
    body:
      "The Nov 2025 ServiceNow ↔ EDA integration uses ServiceNow's outbound webhook application — does NOT require IntegrationHub Professional/Enterprise. EDA's webhook source receives events and fires AAP playbooks.",
    why_it_matters:
      "Material change to the cost calculus. The IntegrationHub tier requirement is often cited as a barrier; this newer path removes it.",
    evidence: [
      { label: "EDA product detail", route: { name: "page3", productId: "eda" } },
    ],
  },
  {
    insight_id: "7.1",
    short_title: "Vault is horizontal — four products consume it",
    body:
      "Terraform, Argo CD, AAP, and RHDH actively consume Vault for secret retrieval. Without an enterprise secrets management strategy, the same gap surfaces across all four products.",
    why_it_matters:
      "Vault (or equivalent) is functionally non-optional for production-grade deployments. NCM integrates as a consumer, not a replacement.",
    evidence: [
      { label: "Vault product detail — 4 consumers", route: { name: "page3", productId: "vault" } },
    ],
  },
  {
    insight_id: "5.4",
    short_title: "Hybrid cost attribution has no end-to-end owner",
    body:
      "OpenShift Cost Management, Kubecost, and Turbonomic each own a slice. Prometheus → Cost-Mgmt + AWS → Cost-Mgmt + Kubecost → Turbonomic together describe a chain assembled from multiple sources. No single product owns hybrid cost end-to-end.",
    why_it_matters:
      "FinOps wedge for NCM at the bundle altitude — Kubecost is K8s-only, Turbonomic is right-sizing not chargeback, CloudHealth is cloud-only.",
    evidence: [
      { label: "Cost / FinOps dimension", route: { name: "page2", dimensionId: "cost_finops" } },
    ],
  },
  {
    insight_id: "3.3",
    short_title: "OpenShift AI → RHDH push direction signals AI catalog convergence",
    body:
      "Most RHDH edges are RHDH-pulls-state (catalog_sync FROM RHDH TO product). OpenShift AI Connector is the opposite — OAI PUSHES catalog data INTO RHDH. Workbenches, Model Registry, KServe deployments, Data Science Pipelines become RHDH catalog entities.",
    why_it_matters:
      "Red Hat acknowledges the AI catalog gap and is filling it via RHDH UI. The opportunity for NCM is the same gap at the operating-model layer — model bundles as governed entities, not catalog UI tiles.",
    evidence: [
      { label: "RHDH product detail", route: { name: "page3", productId: "rhdh" } },
    ],
  },
  {
    insight_id: "2.4",
    short_title: "RHACM DR ends at the K8s cluster boundary",
    body:
      "The rhacm → odf DR orchestration edge explicitly notes cross-cluster failover covers only Kubernetes-side state. External traffic routing (F5, Route53, GSLB) is out of RHACM's scope by design.",
    why_it_matters:
      "Most cited architectural finding in customer DR conversations. RHACM is bounded by the K8s API. Heterogeneous DR (containers + VMs + external) requires composing across products — which is the entity primitive.",
    evidence: [
      { label: "RHACM product detail", route: { name: "page3", productId: "rhacm" } },
    ],
  },
  {
    insight_id: "version",
    short_title: "Five recent-capability claims (12–18 months)",
    body:
      "Multicluster Global Hub (2024), RHACM 2.16 ArgoCD add-on (March 2026), RHDH 1.9 multiple capabilities, Turbonomic Nov 2025 OpenShift Virtualization support, Kubecost-Turbonomic (Dec 2025).",
    why_it_matters:
      "RH stack story in 2026 depends materially on capabilities introduced in the last 12-18 months. Customers on older versions face meaningfully different reality from marketing claims.",
    evidence: [
      { label: "Overview — known constraints by product", route: { name: "overview" } },
    ],
  },
  {
    insight_id: "1.4",
    short_title: "Multicluster Global Hub is the 2024 federation mechanism",
    body:
      "Before 2024, RHACS-to-RHACM rollup required per-cluster linkage. Multicluster Global Hub introduced in 2024 is the canonical federation mechanism for fleet-of-fleets deployments.",
    why_it_matters:
      "Customer-facing claims about fleet-wide security visibility depend on this recent capability. The 'fleet security rollup' gap is the genuine depth investment alongside Flow eBPF.",
    evidence: [
      { label: "RHACS product detail", route: { name: "page3", productId: "rhacs" } },
    ],
  },
  {
    insight_id: "7.2",
    short_title: "Identity federation is uniform but per-instance configuration overhead",
    body:
      "OCP and RHDH both support broad IDP federation (LDAP, GitHub, GitLab, Google, OIDC, etc.). The pattern is uniform; configuration is per-cluster (OCP) and per-instance (RHDH).",
    why_it_matters:
      "Fleet-scale identity is an operational discipline, not a product feature. Federation is configured, not inherent. Each product authenticates independently.",
    evidence: [
      { label: "Glossary — identity federation", route: { name: "overview" } },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// Trace specifics — the 7 operational scenarios with the actual friction-point narrative
// (Used by the empirical anchor section to give depth beyond just the count)
// --------------------------------------------------------------------------------------------

export interface TraceSpec {
  trace_id: string;
  scenario: string;
  friction_points: number;
  kpi: string;
  key_break: string;
  customer_impact: string;
  primitive_that_closes: number[];
  evidence_route: Route;
}

export const TRACE_SPECS: TraceSpec[] = [
  {
    trace_id: "A",
    scenario: "Team onboarding → first governed deployment",
    friction_points: 4,
    kpi: "Time from team request to first deployment",
    key_break:
      "Developer Hub has no native approval engine. ServiceNow approval cannot natively trigger OCP provisioning. Customer builds custom webhook glue.",
    customer_impact:
      "Multi-day human latency × triggered daily × every team = massive aggregate drag. Bleeds Time-to-First-Deployment for every new team in the enterprise.",
    primitive_that_closes: [3],
    evidence_route: { name: "page4", flowId: "F03-onboard-new-tenant-team" },
  },
  {
    trace_id: "B",
    scenario: "Composite workload deployment (container + VM + external gateway)",
    friction_points: 9,
    kpi: "Manual integration steps per composite",
    key_break:
      "Developer Hub cannot express 'container + VM + external gateway' as one governed request. Developer manually configures connection strings; Platform Admin manually wires cluster network segmentation.",
    customer_impact:
      "Application delivery time stalls. The most painful scenario in the seven (9 frictions across 10 products) — the strongest demo of the entity thesis.",
    primitive_that_closes: [2, 1],
    evidence_route: { name: "page4" },
  },
  {
    trace_id: "C",
    scenario: "Production incident with external root cause",
    friction_points: 5,
    kpi: "Mean time to resolution",
    key_break:
      "Out-of-cluster cache failure triggers 5,000+ container alerts. Instana sees container symptoms but cannot query external physical servers. EDA executes infra playbooks but is blind to GitOps sync state.",
    customer_impact:
      "SRE manually pieces together incident timeline across four disjointed tool control planes. MTTR compromised.",
    primitive_that_closes: [4, 1],
    evidence_route: { name: "page4" },
  },
  {
    trace_id: "D",
    scenario: "Fleet-wide compliance audit",
    friction_points: 5,
    kpi: "Time to produce evidence package",
    key_break:
      "Approval records in ServiceNow cannot be mapped to runtime container telemetry. Auditor question 'who approved the GPU spend on this model' requires manual cross-referencing across four systems.",
    customer_impact:
      "Audit evidence assembly takes days, not hours. Auditor cannot trace from business decision to runtime evidence.",
    primitive_that_closes: [1, 4],
    evidence_route: { name: "page4" },
  },
  {
    trace_id: "E",
    scenario: "AI model — training to governed production",
    friction_points: 6,
    kpi: "Time to governed endpoint; GPU utilization",
    key_break:
      "Model artifact + GPU cost attribution + business approval + compliance posture are not one entity. Cost per model is not natively allocable to a specific OpenShift AI Model Registry entry.",
    customer_impact:
      "AI inference promotion is bespoke per organization. GPU spend not attributable to model owner.",
    primitive_that_closes: [2, 1],
    evidence_route: { name: "page4" },
  },
  {
    trace_id: "F",
    scenario: "Catastrophic site failover and recovery",
    friction_points: 6,
    kpi: "RTO and RPO",
    key_break:
      "RHACM DR scope ends at the K8s cluster boundary (Insight 2.4). External traffic routing (F5, Route53, GSLB) and external infra require AAP bridging.",
    customer_impact:
      "RTO depends on manual coordination across K8s state, storage, external traffic. RPO bounded by the slowest of multiple replication streams.",
    primitive_that_closes: [2, 3],
    evidence_route: { name: "page4" },
  },
  {
    trace_id: "G",
    scenario: "Algorithmic right-sizing vs declarative state",
    friction_points: 5,
    kpi: "Recommendations enacted without rollback",
    key_break:
      "Turbonomic mutates OCP imperatively; Argo CD reconciles declaratively (Insight 5.2). The same workload gets re-mutated on every reconciliation cycle.",
    customer_impact:
      "Turbonomic recommendations rolled back; FinOps savings unrealized. Most-cited composition concern.",
    primitive_that_closes: [3, 1],
    evidence_route: { name: "page3", productId: "turbonomic", edgeId: "e-turbonomic-to-ocp-001" },
  },
];

// --------------------------------------------------------------------------------------------
// FIVE OPINIONATED BETS — the PM POV
// Ordered by priority. Each is a layer-altitude bet, not a feature.
// --------------------------------------------------------------------------------------------

export type BetKind =
  | "entity_primitive"
  | "keystone_integrations"
  | "security_depth"
  | "cost_attribution";

export interface OpinionatedBet {
  id: string;
  number: 1 | 2 | 3;
  kind: BetKind;
  title: string;
  one_liner: string;
  horizon: "FY27 H1" | "FY27" | "FY27 / FY28" | "FY28" | "FY28+";
  buyer: string;
  why_this_now: string;
  what_makes_this_nutanix_specific: string;
  what_we_build: string[];
  what_we_dont_build_inside_this_bet: string;
  competitive_pressure: string;
  primitives_closed: number[];
  traces_addressed: string[];     // trace_ids — what this bet fixes
  rule_invoked: 1 | 2 | 3 | 4;
  evidence: EvidenceLink[];
}

export const OPINIONATED_BETS: OpinionatedBet[] = [
  {
    id: "bet_entity_primitive",
    number: 1,
    kind: "entity_primitive",
    title: "The operating-model entity (and the 2 keystone integrations it depends on)",
    one_liner:
      "The identifier + the heterogeneous bundle + the lifecycle state + the six-facts data model. Plus the ServiceNow CMDB write-back and Argo/Flux manifest stamp-in that anchor it. Foundation — nothing else functions without all of this.",
    horizon: "FY27 H1",
    buyer: "Platform / SRE leadership",
    why_this_now:
      "Memo §7: primitives #1, #2, #3 are interdependent. Identifier without a bundle is a UUID. Bundle without a state machine cannot enforce. Composite workload (Trace B, 9 frictions, worst of seven) collapses to one governed flow. The entity also has nowhere to live without ServiceNow write-back (Approval + Ownership system of record) and GitOps stamp-in (Insight 5.2 — manifest-stamped identifier survives reconciliation; post-hoc gets stripped).",
    what_makes_this_nutanix_specific:
      "Heterogeneous app definition is structurally possible on Nutanix and not on Red Hat. OpenShift Virtualization is KubeVirt — VMs as K8s pods, runtime-scoped. Nutanix HCI (AHV + CN-AOS + NDB + NAI + NKP + Flow) treats VM + container + DB + AI as equal citizens at the substrate. NCM defines bundles across them; Red Hat cannot without bridging across separately-licensed products.",
    what_we_build: [
      "Durable cross-system identifier minted at the provisioning gate; manifest-resident (Insight 5.2 — survives GitOps reconciliation).",
      "Heterogeneous bundle composition schema spanning AHV VMs + NKP containers + CN-AOS storage + NDB databases + NAI model bundles + external members, referenced by identifier.",
      "Lifecycle state machine (approved → onboarded → expiring → reclaimed).",
      "Six-facts data model (Approved By, Cost, Composition, Compliance, Expiry, Ownership) on every bundle.",
      "ServiceNow Table API connector — write Approval, Ownership, CMDB correlation_id at the gate via IRE IdentificationEngine.createOrUpdateCI().",
      "Argo CD / Flux protected-annotation pattern — identifier in the manifest, reconciliation re-applies.",
    ],
    what_we_dont_build_inside_this_bet:
      "A new CMDB. A portal product. A GitOps controller. ServiceNow is the system of record for Approval; Backstage / RHDH is the portal customers already use. Rules 3 + 4.",
    competitive_pressure:
      "No incumbent at this altitude. RH portfolio has no equivalent (the structural moat). Operating-model layer is industry-defined (platformengineering.org), not a Nutanix construct.",
    primitives_closed: [1, 2, 3, 4],
    traces_addressed: ["A", "B", "D", "E", "F", "G"],
    rule_invoked: 1,
    evidence: [
      { label: "Trace B — composite workload (9 frictions)", route: { name: "page4" } },
      { label: "Insight 5.2 — GitOps collision", route: { name: "page3", productId: "turbonomic", edgeId: "e-turbonomic-to-ocp-001" } },
      { label: "ServiceNow — system of record", route: { name: "page3", productId: "servicenow" } },
      { label: "RHDH — composite request limitation", route: { name: "page3", productId: "rhdh" } },
    ],
  },
  {
    id: "bet_security_depth",
    number: 2,
    kind: "security_depth",
    title: "Cloud-native runtime security depth — portfolio bet (Flow + NKP execute, NCM holds facts)",
    one_liner:
      "Flow eBPF runtime + fleet security rollup analog (RHACS Central + Multicluster Global Hub) run at L3 — NKP / Flow territory. NCM's slice at L4 is compliance verdicts + threat events as facts on the entity, plus the pre-prov approval gate that consumes them. The only true *build* investment lives at substrate, not at the operating-model layer.",
    horizon: "FY27 / FY28",
    buyer: "SecOps / CISO",
    why_this_now:
      "Section 10 RHACS draft thinking explicitly tags this as 'INVEST / ACQUIRE — cloud-native eBPF runtime security is a Nutanix gap.' RHACS sets the bar: eBPF probes, runtime topology, federated rollup via Multicluster Global Hub (Insight 1.4, the 2024 capability). Flow handles substrate segmentation; runtime + fleet rollup is the remaining gap.",
    what_makes_this_nutanix_specific:
      "Flow operates below the K8s API at the substrate (one of the two whitespace WINs today). The runtime depth investment extends what we already win at, into the runtime layer the user explicitly told us is Nutanix's gap.",
    what_we_build: [
      "Flow + NKP (L3): Flow eBPF runtime — finish in-flight; timing TBD.",
      "Flow + NKP (L3): Fleet security rollup analog (RHACS Central + Multicluster Global Hub) — acquire or build.",
      "NCM (L4): Compliance verdicts + runtime threat events as facts on the entity, keyed by identifier from Bet 1.",
      "NCM (L4): Pre-provisioning approval gate that consumes facts (block bundle creation on CVE / runtime violation).",
      "NCM (L4): Audit chain — approval → runtime evidence (Trace D).",
    ],
    what_we_dont_build_inside_this_bet:
      "A vulnerability scanner (Trivy / Falco already in NKP Insights). A SIEM. A security console UI separate from NCM Self-Service. RHACS-class image scanning is not a build; integrate where possible.",
    competitive_pressure:
      "RHACS Central + Multicluster Global Hub — federated security story is the bar.",
    primitives_closed: [],
    traces_addressed: ["C", "D"],
    rule_invoked: 1,
    evidence: [
      { label: "RHACS — the benchmark", route: { name: "page3", productId: "rhacs" } },
      { label: "Insight 1.4 — Multicluster Global Hub (2024)", route: { name: "page6" } },
      { label: "Policy & RBAC dimension", route: { name: "page2", dimensionId: "policy_rbac" } },
    ],
  },
  {
    id: "bet_cost_attribution",
    number: 3,
    kind: "cost_attribution",
    title: "Bundle-level cost attribution — portfolio bet (Letos + Kubecost telemetry, NCM = chargeback anchor)",
    one_liner:
      "Letos (NCM roadmap) delivers K8s + infra cost merge. Kubecost / OpenCost telemetry comes from the cluster (L3). NCM's slice at L4: entity-altitude cost fact + budget gate at provisioning + cross-substrate chargeback rollup. No one else owns the bundle altitude.",
    horizon: "FY27 / FY28",
    buyer: "FinOps team / CFO office (separate buyer)",
    why_this_now:
      "Insight 5.4 — hybrid cost has no single owner. Kubecost is K8s-only. Turbonomic is right-sizing not chargeback. CloudHealth is cloud-only. NCM holding the Cost fact across the Nutanix HCI surface plus cloud is empty whitespace at the right altitude.",
    what_makes_this_nutanix_specific:
      "Cost surface is unique on Nutanix — NKP + AHV VMs + NDB databases + NAI inference + CN-AOS storage all run on one substrate. NCM gets the full hybrid cost picture in a way no other vendor can. Letos roadmap delivers the K8s + infra merge; this bet extends to chargeback authority.",
    what_we_build: [
      "Letos (L4 roadmap): K8s + infra cost merge in one view.",
      "Kubecost / OpenCost (L3): per-pod cost telemetry as the source.",
      "NCM (L4): bundle-level chargeback — cost per entity (Bet 1), not per pod / VM / namespace.",
      "NCM (L4): budget gate at provisioning — approval before resource creation. Hooks into the Bet-1 lifecycle state machine.",
      "NCM (L4): cross-substrate cost rollup across NKP + AHV + NDB + NAI + cloud.",
    ],
    what_we_dont_build_inside_this_bet:
      "A FinOps platform. A cloud-bill ingestion engine. We surface what the bundle costs across whatever the customer is paying; we don't ingest invoices. Rule 4.",
    competitive_pressure:
      "Kubecost (K8s only), Turbonomic (right-sizing not chargeback), CloudHealth (cloud only), Apptio Cloudability (cloud only).",
    primitives_closed: [4],
    traces_addressed: ["D", "E", "G"],
    rule_invoked: 4,
    evidence: [
      { label: "Insight 5.4 — hybrid cost has no owner", route: { name: "page2", dimensionId: "cost_finops" } },
      { label: "Letos in the roadmap", route: { name: "page6" } },
      { label: "Turbonomic — right-sizing not chargeback", route: { name: "page3", productId: "turbonomic" } },
    ],
  },
  // Bet 4 (AI governance entity) removed in v10. NAI team owns AI workload governance;
  // NCM stays focused on cloud-native (NKP + Helm) surface per memo §10 cross-product scope.
];

export const BET_KIND_LABEL: Record<BetKind, string> = {
  entity_primitive: "Entity primitive",
  keystone_integrations: "Keystone integrations",
  security_depth: "Security depth",
  cost_attribution: "Cost attribution",
};

export const BET_KIND_COLOR: Record<BetKind, string> = {
  entity_primitive: "#15803d",      // deep green — the foundation
  keystone_integrations: "#1e40af", // blue — integration default
  security_depth: "#6b21a8",        // purple — the depth bet
  cost_attribution: "#854d0e",      // yellow-800 — wedge
};

// --------------------------------------------------------------------------------------------
// NATIVE ENGINE PLAYS — the Integrate vs Native duality from Section 10 thinking
// User direction: don't use "Bridge / Own" terms. Surface the duality honestly.
// --------------------------------------------------------------------------------------------

export interface NativeEnginePlay {
  rh_product: string;
  product_id?: string;
  integrate_play: string;     // What NCM does for non-Nutanix customers (Bridge)
  native_play: string;        // What Nutanix-first stack does (Own)
  source_section10_quote: string;
}

export const NATIVE_ENGINE_PLAYS: NativeEnginePlay[] = [
  {
    rh_product: "OpenShift Container Platform",
    product_id: "ocp",
    integrate_play:
      "NCM composes governance on top of OCP. NCM doesn't displace; it owns the operating-model layer above the substrate.",
    native_play:
      "NCM + NKP on Nutanix HCI infrastructure replaces the OCP + RHACM + RHACS bundle for Nutanix-resident workloads.",
    source_section10_quote:
      "NCM competes with the operating-model surface that wraps around OCP, not OCP itself.",
  },
  {
    rh_product: "RHACM (Fleet)",
    product_id: "rhacm",
    integrate_play:
      "NCM correlates RHACM fleet state as inputs to the entity (compliance verdicts, policy posture). RHACM continues as fleet governance.",
    native_play:
      "NKP Fleet on Nutanix infrastructure delivers fleet lifecycle natively. No RHACM dependency for Nutanix-resident clusters.",
    source_section10_quote:
      "RHACM is cluster-and-policy-scoped; NCM aims to be application-and-grant-scoped. Different abstractions.",
  },
  {
    rh_product: "RHACS (Security)",
    product_id: "rhacs",
    integrate_play:
      "NCM ingests RHACS findings (CVE, runtime violation, compliance posture) as facts on the entity. RHACS continues to run.",
    native_play:
      "Flow eBPF + fleet rollup (Bet 3) replaces RHACS on Nutanix. The investment recommendation surfaces from this play.",
    source_section10_quote:
      "INVEST / ACQUIRE: cloud-native eBPF runtime security is a Nutanix gap.",
  },
  {
    rh_product: "Quay (Registry)",
    integrate_play:
      "NCM attaches Quay image metadata (digest, scan status, signatures) as facts on the entity. Never displace.",
    native_play:
      "Same — Quay is infrastructure-substrate-agnostic and stays as system of record for image provenance.",
    source_section10_quote:
      "Quay is not a competitive target — it is a system of record that NCM correlates to.",
  },
  {
    rh_product: "AAP (Ansible)",
    product_id: "aap",
    integrate_play:
      "NCM fires webhooks to AAP to run imperative scripts as part of governed deployments. Complementary.",
    native_play:
      "NCM Runbooks (Hercules + Epsilon execution) natively execute imperative actions against Nutanix infra APIs. AAP not required for Nutanix-resident.",
    source_section10_quote:
      "Both can coexist in a hybrid customer environment. AAP's strength is breadth of integration; NCM Runbooks' strength is tight Nutanix integration.",
  },
  {
    rh_product: "EDA",
    product_id: "eda",
    integrate_play:
      "NCM emits events to EDA via webhook (approval granted, lifecycle expired, drift). EDA reacts and invokes AAP.",
    native_play:
      "NCM Runbook event triggers natively. EDA not required for Nutanix-native event-driven flows.",
    source_section10_quote:
      "EDA represents a category NCM does not own and does not need to displace.",
  },
  {
    rh_product: "OpenShift AI",
    product_id: "openshift-ai",
    integrate_play:
      "NCM correlates OAI metadata (model registry, KServe InferenceServices, GPU consumption) as inputs to a model bundle.",
    native_play:
      "NAI handles inference on Nutanix; NDH handles data hub. NCM is the governance layer above (Bet 5).",
    source_section10_quote:
      "OpenShift AI is a workload, not a competitive surface for NCM.",
  },
  {
    rh_product: "Developer Hub (RHDH)",
    product_id: "rhdh",
    integrate_play:
      "NCM and RHDH coexist. RHDH renders Golden Path forms; NCM is invoked from Scaffolder template steps to handle governed provisioning. Rule 3.",
    native_play:
      "NCM Self-Service UI is alternative portal for Nutanix-resident workloads. TechDocs not displaced (content mgmt is not infrastructure governance).",
    source_section10_quote:
      "NCM is the golden-path engine, not the golden-path UI. RHDH's plug-in ecosystem is broader than Nutanix could match without years of investment.",
  },
];

// --------------------------------------------------------------------------------------------
// EXPLICIT NON-GOALS — rule-grounded anti-list
// Discipline through subtraction. Every "popular bet" surfaces here with the rule that prevents it.
// --------------------------------------------------------------------------------------------

export interface NonGoal {
  what_we_wont_build: string;
  why_short: string;
  rule_invoked: 1 | 2 | 3 | 4;
  evidence_link?: EvidenceLink;
}

export const NON_GOALS: NonGoal[] = [
  {
    what_we_wont_build: "Developer portal product (Backstage / RHDH analog)",
    why_short:
      "We meet the customer in their world. NCM is the engine RHDH / Backstage / customer-built portals invoke. Memo v1 FAQ #5 — Backstage is UI, not state machine.",
    rule_invoked: 3,
    evidence_link: { label: "RHDH — the catalog characteristic", route: { name: "page3", productId: "rhdh" } },
  },
  {
    what_we_wont_build: "Standalone CMDB / ITSM replacement",
    why_short:
      "ServiceNow is the system of record for Approval and Ownership. We write to CMDB correlation_id via Table API + IRE IdentificationEngine.",
    rule_invoked: 4,
    evidence_link: { label: "ServiceNow — system of record", route: { name: "page3", productId: "servicenow" } },
  },
  {
    what_we_wont_build: "Distributed tracing / APM product (Instana analog)",
    why_short:
      "Integrate Instana / Datadog / Dynatrace. NCM and NKP already deliver fullstack observability; the deep APM gap is integration, not build.",
    rule_invoked: 4,
    evidence_link: { label: "Instana — APM benchmark", route: { name: "page3", productId: "instana" } },
  },
  {
    what_we_wont_build: "Enterprise secrets management (Vault analog)",
    why_short:
      "Insight 7.1 — Vault is horizontal. Four products (Terraform, Argo CD, AAP, RHDH) consume it. We integrate as a fifth consumer.",
    rule_invoked: 4,
    evidence_link: { label: "Vault — horizontal capability", route: { name: "page3", productId: "vault" } },
  },
  {
    what_we_wont_build: "FinOps cloud-bill ingestion engine",
    why_short:
      "We surface what the bundle costs across whatever the customer is paying. We don't ingest invoices. Rule 4 — attach facts honestly.",
    rule_invoked: 4,
  },
  {
    what_we_wont_build: "GitOps controller / declarative state engine",
    why_short:
      "Argo CD and Flux dominate runtime reconciliation. NCM stamps identity in the manifest at creation; reconciliation re-applies it (Insight 5.2).",
    rule_invoked: 1,
  },
  {
    what_we_wont_build: "ML training platform / model registry",
    why_short:
      "NAI runs models. KServe / vLLM / Kubeflow / TrustyAI are best-of-breed open-source primitives. NCM is the governance entity above (Bet 5).",
    rule_invoked: 1,
  },
  {
    what_we_wont_build: "Replace AAP / EDA for non-Nutanix customers",
    why_short:
      "Bridge via webhook for non-Nutanix; NCM Runbooks for Nutanix-resident. Both coexist. Don't force displacement.",
    rule_invoked: 3,
  },
  {
    what_we_wont_build: "SIEM / security console",
    why_short:
      "Bet 3 builds runtime depth + fleet rollup but does not become a security console. NKP Insights + RHACS-class capabilities run; NCM attaches facts.",
    rule_invoked: 1,
  },
  {
    what_we_wont_build: "Replace OCP / Kubernetes runtime",
    why_short:
      "NCM does not enter the runtime loop. NKP delivers K8s on Nutanix; NCM governs above.",
    rule_invoked: 2,
  },
];

// --------------------------------------------------------------------------------------------
// BUILD SEQUENCE — when each bet ships
// --------------------------------------------------------------------------------------------

export interface SequenceRow {
  horizon: string;
  bets: Array<{ bet_id: string; phase: string }>;
}

export const BUILD_SEQUENCE: SequenceRow[] = [
  {
    horizon: "FY27 H1",
    bets: [
      { bet_id: "bet_entity_primitive", phase: "Entity primitive + ServiceNow / Argo / Flux integrations" },
    ],
  },
  {
    horizon: "FY27 H2",
    bets: [
      { bet_id: "bet_cost_attribution", phase: "Letos — K8s + infra cost merge" },
      { bet_id: "bet_security_depth", phase: "Flow eBPF runtime (in-flight)" },
    ],
  },
  {
    horizon: "FY28 H1",
    bets: [
      { bet_id: "bet_cost_attribution", phase: "Bundle-level chargeback across NKP + AHV + NDB + NAI + cloud" },
      { bet_id: "bet_security_depth", phase: "Fleet security rollup — acquire or build" },
      { bet_id: "bet_entity_primitive", phase: "Second-wave connectors — Backstage / Vault / Instana" },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// HARD QUESTIONS — the 5 FAQs from memo v1 §G. Answers to inbound pushback.
// --------------------------------------------------------------------------------------------

export interface HardQuestion {
  number: 1 | 2 | 3 | 4 | 5;
  question_short: string;
  question_full: string;
  answer: string;
  trace_evidence: string;
  rule_invoked?: 1 | 2 | 3 | 4;
}

// =============================================================================================
// v10 — Tenets (fusion of layer placement + decomposition rule + construction rules)
// =============================================================================================

export interface Tenet {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  title: string;
  body: string;
  source: string; // brief tag — "Layer principle" / "Rule N" / "Industry"
}

export const TENETS: Tenet[] = [
  {
    number: 1,
    title: "L4 is NCM. L3 is NKP. Substrate is HCI.",
    body:
      "The operating-model layer above the K8s runtime (L4) is industry-defined — platformengineering.org's five-plane reference, Gartner's AIOps + FinOps category guides. L4 = NCM's domain. L3 Platform Control + L2 Runtime = NKP / Flow territory. L1 = Nutanix HCI substrate. We didn't invent the layer; we govern it.",
    source: "Layer principle (Industry)",
  },
  {
    number: 2,
    title: "We govern the boundary; we don't enter the runtime",
    body:
      "K8s is an amnesiac eventual-consistency loop — no concept of human time, budgets, or organizational hierarchy. NCM holds business state at the boundary (approval, expiry, ownership). Inside the reconciliation loop is NKP territory; we never sit in it.",
    source: "Construction Rule 2",
  },
  {
    number: 3,
    title: "Default = NKP. NCM takes a slice only when it abstracts or enhances.",
    body:
      "Abstraction = raising altitude (cluster fact → bundle fact). Enhancement = business meaning the cluster cannot deliver on its own (approval, ownership, audit chain, budget gate). If neither, the capability stays at L3 with NKP / Flow / substrate.",
    source: "Decomposition rule",
  },
  {
    number: 4,
    title: "NCM is the golden-path engine, not the golden-path UI",
    body:
      "Customer's portal — Backstage / RHDH / customer-built — is their choice and stays in their world. NCM provides the backend primitives (entity, six facts, approval state, lifecycle) the portal invokes. We never acquire or build a portal product.",
    source: "Construction Rule 3",
  },
  {
    number: 5,
    title: "Govern creation; don't build the resource",
    body:
      "K8s operators, Helm, Argo / Flux dominate at runtime execution. NCM generates the governed manifest, stamps identity in it, gates the approval — then native patterns reconcile. We never replace the operator path or build a GitOps controller.",
    source: "Construction Rule 1",
  },
  {
    number: 6,
    title: "Attach facts honestly; never displace the system of record",
    body:
      "ServiceNow holds Approval and Ownership. Cost Mgmt / Kubecost / Turbonomic hold cost slices. RHACS-class tools hold compliance and threat verdicts. Vault holds secrets. NCM correlates and writes back via documented APIs (CMDB correlation_id, IRE IdentificationEngine); we do not become the system of record for facts we don't own.",
    source: "Construction Rule 4",
  },
];

// =============================================================================================
// v9 — 5-layer architectural stack + 6-dimension positioning + portfolio bet reframe
// Decomposition rule (locked):
//   Default = NKP for substrate / cluster altitude.
//   NCM only takes a slice if it ABSTRACTS (raises altitude to the entity) or
//   ENHANCES (adds business meaning the cluster cannot deliver on its own).
// =============================================================================================

// --------------------------------------------------------------------------------------------
// 5-layer architectural stack — the SVP-readable competitive map
// --------------------------------------------------------------------------------------------

export type LayerOwner = "ncm" | "nkp" | "substrate" | "customer_choice";

export interface ArchitecturalLayer {
  id: "L5" | "L4" | "L3" | "L2" | "L1";
  name: string;
  one_liner: string;
  owner: LayerOwner;
  rh_products: string[];          // RH/IBM products at this layer
  nutanix_products: string[];     // Nutanix products at this layer
  boundary_note?: string;         // For layers with boundary-product slices
}

export const FIVE_LAYER_STACK: ArchitecturalLayer[] = [
  {
    id: "L5",
    name: "Developer Experience & Developer Tools",
    one_liner:
      "Where the developer types code, reviews PRs, requests environments, sees catalog cards.",
    owner: "customer_choice",
    rh_products: ["RHDH (Backstage)", "IDEs / Git providers / DevSpaces"],
    nutanix_products: [
      "NCM Self-Service surface (alternative for Nutanix-resident)",
      "NCM = engine behind customer's portal (R3)",
    ],
    boundary_note:
      "Customer's choice — RHDH, Backstage, customer-built. NCM is the engine, not the UI (Rule 3).",
  },
  {
    id: "L4",
    name: "Platform Operations (NCM's domain)",
    one_liner:
      "Operating-model layer. Authoring engine + governance + entity + facts. We govern the boundary; we don't enter the runtime.",
    owner: "ncm",
    rh_products: [
      "AAP / EDA (cross-system automation)",
      "RHACM policy intent slice",
      "RHACS compliance fact rollup slice",
      "OADP DR intent slice",
      "RHTAS supply chain policy slice",
      "Vault rotation policy slice",
      "OpenShift Cost Management",
      "Instana facts ingestion",
      "Turbonomic facts ingestion",
    ],
    nutanix_products: [
      "NCM Self-Service",
      "NCM Blueprints + Runbooks (Hercules / Epsilon)",
      "NCM Cost Governance",
      "Letos (K8s + infra cost merge — roadmap)",
      "Astra (K8s tasks in Runbook engine — roadmap)",
    ],
    boundary_note:
      "Boundary products (RHACM / RHACS / OADP / RHTAS / Vault) contribute a thin policy-intent or fact-rollup slice at L4; bulk stays at L3.",
  },
  {
    id: "L3",
    name: "Platform Control & Platform Services (NKP's domain)",
    one_liner:
      "Cluster lifecycle, runtime enforcement, control-plane services. Default territory: NKP.",
    owner: "nkp",
    rh_products: [
      "RHACM (execution + klusterlet)",
      "RHACS (runtime probes + scanner)",
      "OADP (Velero + CSI snapshots)",
      "RHTAS (Sigstore + Tekton Chains exec)",
      "Vault (retrieval + mutating webhook)",
      "Quay (registry)",
      "Argo CD / Flux / Tekton",
      "OperatorHub / OLM",
    ],
    nutanix_products: [
      "NKP (cluster lifecycle, fleet, runtime)",
      "Flow (substrate microsegmentation; eBPF in-flight)",
      "CN-AOS (cloud-native storage)",
      "NDB (databases)",
      "NAI (AI inference)",
      "NDH (data hub)",
    ],
    boundary_note:
      "NCM only takes a slice if it abstracts to the entity or enhances with business meaning.",
  },
  {
    id: "L2",
    name: "Platform Runtime",
    one_liner:
      "The cluster runtime itself — scheduler, kubelet, KVM hypervisor, AI runtime.",
    owner: "nkp",
    rh_products: [
      "OCP (cluster runtime)",
      "OpenShift Virtualization (KubeVirt — VMs in K8s pods)",
      "OpenShift AI runtime (KServe + vLLM + Kubeflow)",
    ],
    nutanix_products: [
      "NKP runtime",
      "AHV (Nutanix-native VM hypervisor — no KubeVirt indirection)",
      "NAI inference runtime",
    ],
  },
  {
    id: "L1",
    name: "Infrastructure Layer",
    one_liner:
      "Hardware + storage + networking substrate. Where workloads physically run.",
    owner: "substrate",
    rh_products: [
      "Cloud substrate (AWS / Azure / GCP via Terraform)",
      "vSphere / bare metal",
    ],
    nutanix_products: [
      "Nutanix HCI substrate (AHV + AOS + CN-AOS + Files + Objects + Volumes)",
    ],
  },
];

export const LAYER_OWNER_LABEL: Record<LayerOwner, string> = {
  ncm: "NCM",
  nkp: "NKP",
  substrate: "Substrate",
  customer_choice: "Customer choice",
};

export const LAYER_OWNER_COLOR: Record<LayerOwner, string> = {
  ncm: "#15803d",            // green — NCM's domain
  nkp: "#1e40af",            // blue — NKP's domain
  substrate: "#525252",      // gray — infra substrate
  customer_choice: "#854d0e",// yellow-800 — customer chooses; NCM is engine behind
};

// --------------------------------------------------------------------------------------------
// 6-dimension positioning — NCM's L4 domain broken down
// Each dimension: RH analog products + Build/Buy/Partner action + NCM slice + NKP slice
// --------------------------------------------------------------------------------------------

export type BuildAction =
  | "build"
  | "build_partner"
  | "build_acquire_partner"
  | "have_today";

export interface DimensionRow {
  number: 1 | 2 | 3 | 4 | 5 | 6;
  name: string;
  customer_needs: string[];               // jobs to be done in this dimension
  rh_analog_products: string[];           // territory
  build_action: BuildAction;
  ncm_slice: string;                      // what NCM owns (abstraction / enhancement)
  nkp_slice: string;                      // what NKP owns (execution / substrate)
  status_today: string;
  note?: string;
}

export const SIX_DIMENSIONS: DimensionRow[] = [
  {
    number: 1,
    name: "Self-Service Consumption",
    customer_needs: [
      "Catalog for automation workflows",
      "Catalog for Golden Path app templates",
      "App-Centric View — 6 facts per bundle (owner / approval / composition / cost / compliance / health)",
      "Day-2 self-service actions + request lifecycle visibility",
    ],
    rh_analog_products: ["RHDH (Backstage)"],
    build_action: "build",
    ncm_slice:
      "Consumption catalog, App-Centric View (6 facts on the bundle), Day-2 actions, request lifecycle visibility. NCM is engine; portal stays customer's choice.",
    nkp_slice:
      "Cluster-side execution of consumed actions (scale / restart / sync).",
    status_today: "NCM Self-Service today; needs App-Centric View to differentiate at SVP level.",
    note: "Foundation for the entity primitive (Bet 1).",
  },
  {
    number: 2,
    name: "Infra as a Product",
    customer_needs: [
      "Author + publish automation workflows",
      "Author Golden Path templates",
      "Task types for widely adopted patterns: Helm, OpenTofu, Native Git",
      "Native integrations / plug-ins: ServiceNow, Git, Custom Provider, IDP scaffoldings",
      "Open-source examples for collaboration",
    ],
    rh_analog_products: ["AAP / EDA", "Terraform", "OperatorHub / OLM"],
    build_action: "build",
    ncm_slice:
      "Authoring engine (Blueprints / Runbooks / Templates), task types, native integrations, customer-extensible framework.",
    nkp_slice: "—",
    status_today:
      "NCM Blueprints + Runbooks today. Add: Helm tasks, OpenTofu tasks, Native Git tasks (Astra). Build native ServiceNow / Backstage / custom provider integrations.",
  },
  {
    number: 3,
    name: "AIOps, Capacity & Lifecycle Management",
    customer_needs: [
      "Full-stack observability + monitoring (entity-altitude rollup)",
      "APM data ingestion for correlation",
      "Anomaly detection",
      "Root-cause analysis",
      "Resource optimization (right-sizing)",
      "Lifecycle management — decommission to reclaim resources (TTL + usage patterns)",
      "Incident creation + routing automation",
      "Backup / Restore / DR posture as a fact on the entity",
      "GPU / accelerator-specific lifecycle (MIG slicing, model bundle reclamation)",
      "SLI / SLO management",
      "Bundle health rollup",
    ],
    rh_analog_products: [
      "Instana (deep APM)",
      "Turbonomic (capacity / right-sizing)",
      "OADP (backup/DR)",
      "RHACM Observability (multicluster)",
    ],
    build_action: "build_partner",
    ncm_slice:
      "Entity-altitude health rollup, lifecycle intent (TTL, expiry policy), DR intent on the entity, anomaly correlation to bundle, GPU attribution per model bundle.",
    nkp_slice:
      "Cluster-side metrics + logs + Prometheus + tracing, Velero backup execution, Cluster Autoscaler, runtime telemetry sources.",
    status_today:
      "Have: fullstack observability + capacity intelligence today. Partner: deep APM / distributed tracing (integrate Instana / Datadog / Dynatrace, not build).",
  },
  {
    number: 4,
    name: "FinOps and Cost",
    customer_needs: [
      "KubeCost / OpenCost data ingestion + correlation",
      "Cost governance + analysis",
      "Budget — showback and chargeback",
      "Cloud-bill ingestion (AWS / Azure / GCP) for hybrid visibility",
      "Pre-provisioning budget gate (cost-aware approval)",
      "Tagging / labeling discipline at provisioning",
      "Spend anomaly detection",
      "GPU cost attribution per model bundle",
    ],
    rh_analog_products: [
      "OpenShift Cost Management",
      "Kubecost",
      "Turbonomic (right-sizing)",
    ],
    build_action: "build",
    ncm_slice:
      "Entity-altitude cost fact, budget gate at provisioning, cross-substrate chargeback rollup, tagging discipline enforcement.",
    nkp_slice:
      "Kubecost / OpenCost telemetry source at the cluster.",
    status_today:
      "NCM Cost Governance today. Letos in roadmap for K8s + infra cost merge. Build: bundle-level chargeback authority across NKP + AHV + NDB + NAI + cloud.",
    note: "Whitespace at hybrid bundle altitude — Insight 5.4.",
  },
  {
    number: 5,
    name: "Hybrid Orchestration & Automation",
    customer_needs: [
      "Multi-tenancy creation + mapping + compliance across products",
      "Cross-system workflow orchestration",
      "Pre-provisioning approval workflow (multi-stage, multi-party)",
      "Day-2 runbooks (DR drills, patching, cert renewals)",
      "Cross-product transaction integrity — multi-step workflows with compensating rollback (if step 3 of 5 fails, coordinated rollback of steps 1–2)",
      "Event-driven trigger surface (webhook, Alertmanager, K8s API events)",
      "Bulk fleet operations",
      "Conditional branching, retry, approval-gates-inside-workflows",
    ],
    rh_analog_products: ["AAP / EDA", "RHACM (intent slice)"],
    build_action: "build",
    ncm_slice:
      "Cross-system workflow engine, pre-provisioning approval orchestration, day-2 runbooks, multi-step workflows with compensating rollback. Webhook bridge to non-Nutanix (R3 — don't replace AAP / EDA for non-Nutanix customers).",
    nkp_slice:
      "Argo CD / Flux declarative reconciliation, RHACM-equivalent policy distribution.",
    status_today:
      "NCM Runbooks + Playbook automation today. Astra adds K8s API task types + Helm tasks.",
  },
  {
    number: 6,
    name: "Security, Governance & Compliance",
    customer_needs: [
      "Pre-provisioning approval (Whitespace WIN — no RH native product)",
      "Admission-time policy enforcement",
      "Runtime threat detection",
      "Vulnerability management",
      "Drift detection + compliance",
      "Regulatory compliance + audit (CIS / PCI / HIPAA / NIST)",
      "Network policy / micro-segmentation (Whitespace WIN — Flow at substrate)",
      "Secrets management governance (Vault integration)",
      "Supply chain attestation (SBOM / signing / provenance)",
      "Identity + access governance (RBAC at L4)",
      "Compliance posture rollup at the bundle altitude",
      "Audit log aggregation + SIEM forwarding",
      "Approval delegation / escalation / expiry / recertification",
    ],
    rh_analog_products: [
      "RHACS (admission + runtime)",
      "RHACM Policy (fleet)",
      "Vault (secrets)",
      "RHTAS (supply chain)",
      "OPA / Gatekeeper / Kyverno",
    ],
    build_action: "build_acquire_partner",
    ncm_slice:
      "Pre-prov approval (whitespace), policy intent authoring, compliance verdicts as facts on the entity, audit chain (approval → runtime evidence), supply chain policy + provenance fact, secret rotation policy.",
    nkp_slice:
      "Runtime enforcement (RHACS-class scanner + admission webhook), Flow eBPF (in-flight, TBD), fleet security rollup (RHACS Central + Multicluster Global Hub analog — acquire or build), Vault retrieval, RHTAS execution.",
    status_today:
      "Whitespace WINs today: pre-prov approval + Flow microseg (substrate). Flow eBPF in-flight. Acquire / partner: fleet rollup analog at NKP altitude.",
    note:
      "The only dimension with both whitespace WINs (NCM-led) AND a depth investment (Flow + NKP at L3, not NCM).",
  },
];

export const BUILD_ACTION_LABEL: Record<BuildAction, string> = {
  build: "Build",
  build_partner: "Build + Partner",
  build_acquire_partner: "Build / Acquire / Partner",
  have_today: "Have today",
};

export const BUILD_ACTION_COLOR: Record<BuildAction, string> = {
  build: "#1e40af",
  build_partner: "#0f766e",
  build_acquire_partner: "#6b21a8",
  have_today: "#15803d",
};

// --------------------------------------------------------------------------------------------
// Bet reframe — portfolio attribution (which Nutanix product delivers what)
// --------------------------------------------------------------------------------------------

export interface PortfolioAttribution {
  bet_number: 1 | 2 | 3;
  ncm_slice: string;       // what NCM specifically delivers
  nkp_slice?: string;      // what NKP / Flow / substrate delivers
  letos_slice?: string;    // what Letos delivers
  ai_slice?: string;       // what NAI / NDH deliver
}

export const PORTFOLIO_ATTRIBUTION: Record<string, PortfolioAttribution> = {
  bet_entity_primitive: {
    bet_number: 1,
    ncm_slice:
      "All of it. Pure NCM bet — the identifier, the bundle, the lifecycle state, the six-facts data model, ServiceNow Table API connector, Argo / Flux manifest stamp-in.",
  },
  bet_security_depth: {
    bet_number: 2,
    ncm_slice:
      "Compliance verdicts + runtime threat events as facts on the entity (sourced from RHACS-equivalent / NKP Insights). Pre-provisioning approval gate that consumes these facts. Audit chain from approval → runtime evidence (Trace D).",
    nkp_slice:
      "Flow eBPF runtime depth (in-flight, TBD). Fleet security rollup analog (RHACS Central + Multicluster Global Hub) — acquire or build. RHACS-class image scanning. All execution at substrate / cluster altitude.",
  },
  bet_cost_attribution: {
    bet_number: 3,
    ncm_slice:
      "Entity-altitude cost fact, budget gate at provisioning, cross-substrate chargeback rollup, tagging discipline enforcement at the gate.",
    nkp_slice:
      "Kubecost / OpenCost telemetry source per K8s cluster.",
    letos_slice:
      "K8s + infra cost merge via API ingestion (in roadmap).",
  },
  // bet_ai_governance removed in v10 — NAI team owns AI governance.
};

// --------------------------------------------------------------------------------------------
// Hard questions section continues below.
// --------------------------------------------------------------------------------------------

export const HARD_QUESTIONS: HardQuestion[] = [
  {
    number: 1,
    question_short: "Incumbent depth",
    question_full:
      "IBM and Red Hat have massive engineering organizations dedicated to these 14 products. How can we claim their stack is fundamentally flawed?",
    answer:
      "We don't. Their individual products are not flawed — they are vertically siloed. Friction exists in the seams between vertical domains. Trace G — Turbonomic's imperative scaling logic collides directly with Argo CD's declarative reconciliation. The individual tools work according to their own design; at enterprise scale they fight each other because no horizontal product holds shared business state (Primitive #3). We exploit the horizontal integration vacuum, not compete with vertical depth.",
    trace_evidence: "Trace G — algorithmic right-sizing vs declarative state (Insight 5.2)",
  },
  {
    number: 2,
    question_short: "Customer maturity",
    question_full:
      "Are we building a crutch for low-maturity organizations that don't know how to write custom Kubernetes operators?",
    answer:
      "The opposite. Friction disproportionately impacts HIGH-maturity organizations operating at Day-2 scale. Low-maturity teams with a handful of clusters can afford manual YAML and spreadsheet cost tracking. The breaks mapped — tenant-level GPU costs to a specific Model Registry entry (Trace E), correlating an external cache failure with 5,000 downstream container alerts (Trace C) — only paralyze mature multi-cluster heterogeneous environments. The more mature FinOps and GitOps practices become, the more severe the architectural collision documented.",
    trace_evidence: "Trace C (5 frictions), Trace E (6 frictions)",
  },
  {
    number: 3,
    question_short: "Scope discipline",
    question_full:
      "The analysis identifies 40 distinct friction points. Fixing all of this implies a massive product scope. How do we avoid drowning in integration debt?",
    answer:
      "We adhere to the four Construction Rules. We don't resolve the 40 friction points by rebuilding 14 products. We resolve them by injecting the four missing architectural primitives into the ecosystem. Trace D — customer experiences deep friction because ServiceNow approval records cannot be mapped to runtime container telemetry. Rule 4 dictates: we attach a fact honestly. NCM provides the durable cross-system identifier (Primitive #1); existing tools join their data through it. Product scope is constrained to correlation and state management, avoiding execution-layer technical debt.",
    trace_evidence: "Trace D — fleet-wide compliance audit (5 frictions)",
    rule_invoked: 4,
  },
  {
    number: 4,
    question_short: "Right to play",
    question_full:
      "OpenShift is the incumbent. Why would an enterprise trust Nutanix to provide the operating model layer above an IBM / Red Hat stack?",
    answer:
      "Nutanix's market credibility was built on abstracting fragmented, complex infrastructure into a unified operational model (HCI). NCM applies that same strategic wedge to the cloud-native layer. Trace B — a modern enterprise app spans containers, VMs, external APIs. RHACM is bounded by the Kubernetes API; it cannot natively govern external VMs or legacy infra without bridging to separate products (AAP). Nutanix's right to play stems from architectural neutrality. We sit above the cluster boundary and treat a VM and a container as equal citizens in one business service — Primitive #2 (heterogeneous application definition).",
    trace_evidence: "Trace B — composite workload (9 frictions, worst of seven)",
  },
  {
    number: 5,
    question_short: "Backstage is good enough",
    question_full:
      "Won't customers just write their own internal developer portals (IDPs) using Backstage to solve this?",
    answer:
      "Backstage / RHDH is a UI layer, not a state machine. Trace A — Developer Hub reduces cognitive load for scaffolding repositories but possesses zero native capability to hold multi-stage financial approvals or halt a runtime environment based on budget lease expiration. Customers solving the operating-model gap by standing up a portal discover they still have to build and maintain the underlying stateful integration layer themselves. NCM provides the backend primitives that actually power the portal — Rule 3: we meet the customer in their world, not ours.",
    trace_evidence: "Trace A — team onboarding (4 frictions × highest volume)",
    rule_invoked: 3,
  },
];

// --------------------------------------------------------------------------------------------
// Section: WHERE WE'RE GOOD TODAY — Q4 part 1
// --------------------------------------------------------------------------------------------

export interface LayerSummaryRow {
  bucket: Bucket;
  label: string;
  dimensions: string[];
}

export const LAYER_SUMMARY: LayerSummaryRow[] = [
  {
    bucket: "whitespace_win",
    label: "Whitespace WINs — lead with these",
    dimensions: ["Pre-provisioning approval (NCM)", "Workload micro-segmentation (Flow)"],
  },
  {
    bucket: "joint",
    label: "Joint plays — NCM at infra altitude + NKP at cluster altitude",
    dimensions: ["Self-service", "Infra-as-product", "Lifecycle", "AIOps & Capacity", "Cost / FinOps", "Policy & RBAC"],
  },
  {
    bucket: "ncm_led",
    label: "NCM-led",
    dimensions: ["Event-driven"],
  },
  {
    bucket: "nkp_led",
    label: "NKP-led (head-to-head)",
    dimensions: ["Hybrid Orchestration"],
  },
];

export interface DimensionPositioning {
  dimension_id: string;
  dimension_name: string;
  rh_short: string;       // 1 short phrase
  ncm_short: string;      // 1 short phrase
  nkp_short: string;      // 1 short phrase
  bucket: Bucket;
  evidence: EvidenceLink[];
}

// Compressed cells: each is a phrase, not a paragraph.
export const DIMENSION_POSITIONING: DimensionPositioning[] = [
  {
    dimension_id: "self_service",
    dimension_name: "Self-service",
    rh_short: "RHDH",
    ncm_short: "Marketplace + approvals + project RBAC",
    nkp_short: "Namespace-as-a-Service + app catalog",
    bucket: "joint",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "self_service" } },
      { label: "RHDH", route: { name: "page3", productId: "rhdh" } },
    ],
  },
  {
    dimension_id: "infra_as_product",
    dimension_name: "Infra-as-product",
    rh_short: "RHDH + Terraform + CAPI",
    ncm_short: "Blueprints + Python DSL",
    nkp_short: "Cluster API",
    bucket: "joint",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "infra_as_product" } },
      { label: "F02 — provision new cluster", route: { name: "page4", flowId: "F02-provision-new-ocp-cluster" } },
    ],
  },
  {
    dimension_id: "hybrid_orchestration",
    dimension_name: "Hybrid Orchestration",
    rh_short: "AAP + RHACM",
    ncm_short: "Cross-cloud app orchestration",
    nkp_short: "Workspaces + Flux + Kyverno",
    bucket: "nkp_led",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "hybrid_orchestration" } },
      { label: "RHACM", route: { name: "page3", productId: "rhacm" } },
    ],
  },
  {
    dimension_id: "lifecycle",
    dimension_name: "Lifecycle",
    rh_short: "AAP + OLM + Vault + OADP + ODF + RHTAS",
    ncm_short: "Runbooks + scheduler",
    nkp_short: "Cluster upgrades + NDK backup + SealedSecrets",
    bucket: "joint",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "lifecycle" } },
      { label: "Vault", route: { name: "page3", productId: "vault" } },
    ],
  },
  {
    dimension_id: "event_driven",
    dimension_name: "Event-driven",
    rh_short: "EDA",
    ncm_short: "Playbook automation (infra) + Astra adds K8s",
    nkp_short: "Insights anomaly (emerging)",
    bucket: "ncm_led",
    evidence: [{ label: "Dimension", route: { name: "page2", dimensionId: "event_driven" } }],
  },
  {
    dimension_id: "aiops_capacity",
    dimension_name: "AIOps & Capacity",
    rh_short: "Instana + Turbonomic",
    ncm_short: "Fullstack observability + right-sizing",
    nkp_short: "Fullstack observability + AI Navigator",
    bucket: "joint",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "aiops_capacity" } },
      { label: "Instana", route: { name: "page3", productId: "instana" } },
    ],
  },
  {
    dimension_id: "cost_finops",
    dimension_name: "Cost / FinOps",
    rh_short: "Cost Management + Kubecost",
    ncm_short: "Cost governance + chargeback + Letos adds K8s merge",
    nkp_short: "OpenCost / Kubecost",
    bucket: "joint",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "cost_finops" } },
      { label: "Insight 5.4 — assembled chain has no owner", route: { name: "overview" } },
    ],
  },
  {
    dimension_id: "policy_rbac",
    dimension_name: "Policy & RBAC",
    rh_short: "RHACS + OPA",
    ncm_short: "Security + Flow micro-seg + approvals + Letos K8s policy",
    nkp_short: "Kyverno + Gatekeeper + Trivy",
    bucket: "joint",
    evidence: [
      { label: "Dimension", route: { name: "page2", dimensionId: "policy_rbac" } },
      { label: "RHACS", route: { name: "page3", productId: "rhacs" } },
    ],
  },
  {
    dimension_id: "pre_provisioning_approval",
    dimension_name: "Pre-provisioning approval",
    rh_short: "(none — structural gap)",
    ncm_short: "Approval policies — mature, GA",
    nkp_short: "—",
    bucket: "whitespace_win",
    evidence: [
      { label: "Dimension (the gap)", route: { name: "page2", dimensionId: "pre_provisioning_approval" } },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// Section: FY27 / FY28 DELIVERABLES — Q4 part 2
// --------------------------------------------------------------------------------------------

export interface RoadmapItem {
  milestone: RoadmapMilestone;
  title: string;
  capability: string;
  targeted_dimensions: string[];
  evidence: EvidenceLink[];
}

export const ROADMAP_ITEMS: RoadmapItem[] = [
  {
    milestone: "letos",
    title: "Letos",
    capability: "K8s-specific conditions in policy engine + unified K8s + infra cost merge via API ingestion.",
    targeted_dimensions: ["Cost / FinOps", "Policy & RBAC"],
    evidence: [
      { label: "Cost / FinOps dimension", route: { name: "page2", dimensionId: "cost_finops" } },
      { label: "Insight 5.4 — cost chain has no owner", route: { name: "overview" } },
    ],
  },
  {
    milestone: "astra",
    title: "Astra",
    capability: "K8s API task types + Helm tasks (Install / Upgrade / Rollback / Delete / GetDetails) in the Runbook engine.",
    targeted_dimensions: ["Event-driven", "Infra-as-product"],
    evidence: [
      { label: "Event-driven dimension", route: { name: "page2", dimensionId: "event_driven" } },
    ],
  },
  {
    milestone: "in_flight_tbd",
    title: "Flow eBPF (in-flight, TBD)",
    capability: "Runtime security via eBPF in Flow. Work ongoing; timing and full scope TBD.",
    targeted_dimensions: ["Policy & RBAC"],
    evidence: [
      { label: "RHACS (the benchmark)", route: { name: "page3", productId: "rhacs" } },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// Section: INVESTMENTS — Q5 build vs acquire
// --------------------------------------------------------------------------------------------

export interface InvestmentItem {
  id: string;
  name: string;
  one_line: string;
  competitive_pressure_class: string;
  competes_with: string[];
  positioning: InvestmentPositioning;
  mode: InvestmentMode;
  closes_structural_finding?: string;
  closes_graph_insight?: string;
  evidence: EvidenceLink[];
}

export const INVESTMENT_ITEMS: InvestmentItem[] = [
  {
    id: "portal",
    name: "Portal integration (Backstage / RHDH / customer-chosen)",
    one_line:
      "Construction Rule 3 — meet the customer in their world. NCM is the engine; the portal stays the customer's choice. Plug-ins, PR comments, labels — not a replacement product.",
    competitive_pressure_class: "Backstage / RHDH",
    competes_with: ["rhdh"],
    positioning: "parity",
    mode: "build",
    evidence: [
      { label: "RHDH — Backstage characteristic", route: { name: "page3", productId: "rhdh" } },
      { label: "catalog_sync pattern", route: { name: "overview" } },
    ],
  },
  {
    id: "vault",
    name: "Vault integration (enterprise secrets)",
    one_line:
      "Four Red Hat products consume Vault. NCM integrates as the consumer; it does not displace Vault. Construction Rule 4.",
    competitive_pressure_class: "Vault",
    competes_with: ["vault"],
    positioning: "parity",
    mode: "build",
    closes_graph_insight: "7.1",
    evidence: [
      { label: "Vault — 4 consumers in the stack", route: { name: "page3", productId: "vault" } },
    ],
  },
  {
    id: "apm_tracing",
    name: "APM / distributed tracing integration",
    one_line:
      "NCM and NKP already deliver fullstack observability. The gap is Instana-class distributed tracing — integrate with the customer's tracing tool (Instana / Datadog / Dynatrace), don't rebuild.",
    competitive_pressure_class: "Instana",
    competes_with: ["instana"],
    positioning: "parity",
    mode: "build",
    closes_structural_finding: "membership_finding_6",
    evidence: [
      { label: "Instana — APM benchmark", route: { name: "page3", productId: "instana" } },
      { label: "Observability silos finding", route: { name: "overview" } },
    ],
  },
  {
    id: "runtime_threat_detection",
    name: "Container runtime threat detection + fleet security rollup",
    one_line:
      "The one true depth gap. Flow eBPF is in-flight (timing TBD); fleet security rollup (RHACS Central + Multicluster Global Hub analog) is the remaining need. Build, not integrate.",
    competitive_pressure_class: "RHACS Central + Multicluster Global Hub",
    competes_with: ["rhacs"],
    positioning: "parity",
    mode: "in_flight",
    evidence: [
      { label: "RHACS — the benchmark", route: { name: "page3", productId: "rhacs" } },
      { label: "Insight 1.4 — RHACS-RHACM federation", route: { name: "overview" } },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// Section: 23 JTBDs — collapsible evidence layer
// --------------------------------------------------------------------------------------------

export interface JTBD {
  serial: number;
  section: Section;
  job: string;
  nutanix_solution: string;
  redhat_state: string;
  ocp_license: OcpLicense;
  notes?: string;
  bucket: Bucket;
}

export const JTBDS: JTBD[] = [
  // ===== Section 1: Cluster Lifecycle Management & Platform Services =====
  {
    serial: 1,
    section: "cluster_lifecycle",
    job: "Deploy and manage K8s clusters on virtualized infra, public cloud, bare metal",
    nutanix_solution: "NKP",
    redhat_state: "OCP IPI/UPI installer + Assisted Installer; opinionated CoreOS immutable nodes",
    ocp_license: "included",
    bucket: "nkp_led",
  },
  {
    serial: 2,
    section: "cluster_lifecycle",
    job: "Deploy K8s clusters in edge locations (OT / manufacturing)",
    nutanix_solution: "NKP (partial today; rest roadmap)",
    redhat_state: "SNO + MicroShift for resource-constrained edge; ARM support",
    ocp_license: "included",
    bucket: "nkp_led",
  },
  {
    serial: 3,
    section: "cluster_lifecycle",
    job: "Persistent storage for K8s workloads",
    nutanix_solution: "CN-AOS",
    redhat_state: "ODF (Ceph-based) or third-party CSI",
    ocp_license: "separate",
    bucket: "nkp_led",
  },
  {
    serial: 4,
    section: "cluster_lifecycle",
    job: "Cluster networking and ingress",
    nutanix_solution: "Flow CNI + Cilium + Traefik (BYOCNI)",
    redhat_state: "OVN-Kubernetes + Routes + Istio service mesh",
    ocp_license: "included",
    bucket: "nkp_led",
  },
  {
    serial: 5,
    section: "cluster_lifecycle",
    job: "K8s runtime and cluster upgrade lifecycle",
    nutanix_solution: "NKP",
    redhat_state: "Immutable CoreOS + automated OTA upgrades via Cluster Version Operator",
    ocp_license: "included",
    bucket: "nkp_led",
  },
  {
    serial: 6,
    section: "cluster_lifecycle",
    job: "Fleet management",
    nutanix_solution: "NKP",
    redhat_state: "RHACM imports EKS / AKS but cannot natively provision cloud clusters",
    ocp_license: "separate",
    notes: "NKP advantage: native cross-substrate provisioning, not just import.",
    bucket: "nkp_led",
  },
  {
    serial: 7,
    section: "cluster_lifecycle",
    job: "Platform services catalog",
    nutanix_solution: "NKP Catalog",
    redhat_state: "OperatorHub (300+ certified operators)",
    ocp_license: "included",
    bucket: "nkp_led",
  },

  // ===== Section 2: Platform Operations =====
  {
    serial: 8,
    section: "platform_operations",
    job: "Identity management and SSO",
    nutanix_solution: "NKP DEX (LDAP / OIDC)",
    redhat_state: "Built-in OAuth + RBAC + SCCs + LDAP / OIDC / AD federation",
    ocp_license: "included",
    notes: "NCM governs shared IT RBAC; NKP governs cluster app RBAC. Same identity source, different scope.",
    bucket: "joint",
  },
  {
    serial: 9,
    section: "platform_operations",
    job: "Tenant onboarding and multi-tenancy automation",
    nutanix_solution: "NKP + NCM",
    redhat_state: "Ansible required; OCP Projects = namespace isolation only",
    ocp_license: "separate",
    notes: "NKP isolation + NCM governance (form → approval → workspace → policy → audit).",
    bucket: "joint",
  },
  {
    serial: 10,
    section: "platform_operations",
    job: "Self-service environment provisioning with governance",
    nutanix_solution: "NCM",
    redhat_state: "Developer Hub (Backstage); no built-in approval or cost gates",
    ocp_license: "separate",
    bucket: "joint",
  },
  {
    serial: 11,
    section: "platform_operations",
    job: "Application deployment templates",
    nutanix_solution: "NCM Blueprints",
    redhat_state: "OCP Templates + S2I + Developer Hub software templates",
    ocp_license: "included",
    notes: "Astra adds Helm tasks and OCI repo management.",
    bucket: "joint",
  },
  {
    serial: 12,
    section: "platform_operations",
    job: "Cross-platform (Container + VM + Data) app provisioning and lifecycle",
    nutanix_solution: "NCM",
    redhat_state: "Ansible required to orchestrate across product silos; no native composition engine",
    ocp_license: "separate",
    notes: "Composing NKP + NDB + NAI + AHV in one governed workflow.",
    bucket: "ncm_led",
  },
  {
    serial: 13,
    section: "platform_operations",
    job: "Full-stack observability, insights, correlation across stack",
    nutanix_solution: "NCM",
    redhat_state: "COO + CMO + Network Observability + RHACM + Instana; correlation is customer's responsibility",
    ocp_license: "separate",
    bucket: "investment",
  },
  {
    serial: 14,
    section: "platform_operations",
    job: "Capacity forecasting and right-sizing",
    nutanix_solution: "NCM",
    redhat_state: "IBM Turbonomic + RHACM recommendations",
    ocp_license: "ibm_separate",
    bucket: "joint",
  },
  {
    serial: 15,
    section: "platform_operations",
    job: "Cost attribution, chargeback / showback, budgeting",
    nutanix_solution: "NKP Catalog (OpenCost) + NCM",
    redhat_state: "Kubecost provides attribution but no chargeback / budget enforcement",
    ocp_license: "ibm_separate",
    notes: "Letos brings K8s + infra cost merge via API.",
    bucket: "joint",
  },
  {
    serial: 16,
    section: "platform_operations",
    job: "Cross-system IT automation, event-driven remediation",
    nutanix_solution: "NCM",
    redhat_state: "Ansible Automation Platform (separate license)",
    ocp_license: "separate",
    notes: "Astra adds K8s API + Helm tasks to Runbook engine.",
    bucket: "ncm_led",
  },
  {
    serial: 17,
    section: "platform_operations",
    job: "Centralized log aggregation",
    nutanix_solution: "NKP (Loki + Grafana + FluentBit)",
    redhat_state: "Loki / EFK in OCP; multi-cluster needs RHACM",
    ocp_license: "included",
    notes: "NCM = infra + governance audit logs; NKP = K8s app + platform logs.",
    bucket: "joint",
  },
  {
    serial: 18,
    section: "platform_operations",
    job: "Backup and DR for stateful workloads",
    nutanix_solution: "NDK + Velero",
    redhat_state: "OADP framework + partners (Kasten, Velero, Trilio)",
    ocp_license: "included",
    notes: "NDK = synchronous / asynchronous replication tied to AOS.",
    bucket: "nkp_led",
  },
  {
    serial: 19,
    section: "platform_operations",
    job: "IT config + policy assessment (incl. pre-provisioning approval)",
    nutanix_solution: "Gatekeeper + admission webhooks + NCM Approval Policies",
    redhat_state: "Gatekeeper runtime rejection only — no pre-provisioning human approval",
    ocp_license: "na",
    notes: "Letos adds K8s-specific conditions to engine.",
    bucket: "whitespace_win",
  },
  {
    serial: 20,
    section: "platform_operations",
    job: "Runtime container and VM security (threat detection)",
    nutanix_solution: "NKP Insights (Falco / Trivy / Pluto) + NCM",
    redhat_state: "RHACS for deep image scanning + runtime behavioral analysis + segmentation policies",
    ocp_license: "separate",
    notes: "Nutanix portfolio gap — deep runtime scanning not yet at RHACS level. Flow eBPF in-flight, TBD.",
    bucket: "investment",
  },
  {
    serial: 21,
    section: "platform_operations",
    job: "Workload micro-segmentation",
    nutanix_solution: "NCM + Flow",
    redhat_state: "No native OCP capability; Calico / third-party only",
    ocp_license: "third_party",
    notes: "Flow operates below K8s — RH has no native equivalent at this layer.",
    bucket: "whitespace_win",
  },
  {
    serial: 22,
    section: "platform_operations",
    job: "Regulatory compliance (CIS, PCI, HIPAA, NIST)",
    nutanix_solution: "NKP Insights (CIS) + NCM",
    redhat_state: "RHACS compliance + Lightspeed OS-level monitoring",
    ocp_license: "separate",
    notes: "Letos unifies infra + K8s compliance view.",
    bucket: "joint",
  },
  {
    serial: 23,
    section: "platform_operations",
    job: "Supply chain security (image governance, SBOM)",
    nutanix_solution: "NKP Insights — Trivy",
    redhat_state: "RHACS + Advanced Developer Suite for SBOM + signing",
    ocp_license: "separate",
    notes: "Out of scope for NCM — belongs to dev / platform security toolchain.",
    bucket: "out_of_scope",
  },
];

// --------------------------------------------------------------------------------------------
// Q1-Q3 reference TABLE — high-level answer with deep links into the app
// (Q1-Q3 are answered on other pages; we summarize and point here.)
// --------------------------------------------------------------------------------------------

export interface ReferenceRow {
  question_id: string;
  question: string;
  short_answer: string;
  links: EvidenceLink[];
}

export const REFERENCE_ROWS: ReferenceRow[] = [
  {
    question_id: "q1",
    question: "What does OpenShift have for management?",
    short_answer:
      "RHACM (multi-cluster) + RHACS (security) + RHDH (developer portal) + AAP (automation) + Instana / Turbonomic / Cost Management (observability+capacity+cost) + RHOAI + Vault. Federation pattern across four altitudes; no product owns the provisioning edge.",
    links: [
      { label: "Stack view — all 4 layers", route: { name: "page1" } },
      { label: "Composition DAG — how they wire", route: { name: "page2", tab: "dag" } },
      { label: "Product map (force-directed)", route: { name: "overview" } },
    ],
  },
  {
    question_id: "q2",
    question: "VM / container / AI inference workload stack?",
    short_answer:
      "Containers via OCP+RHACS; VMs via OpenShift Virtualization in-cluster (KubeVirt); AI inference via RHOAI on OCP. All three are runtime-scoped — no product expresses 'container + VM + external gateway' as one governed unit.",
    links: [
      { label: "Product workload_types per product", route: { name: "page3" } },
      { label: "F03 — onboard new tenant team trace", route: { name: "page4", flowId: "F03-onboard-new-tenant-team" } },
      { label: "Stack view — runtime layer", route: { name: "page1" } },
    ],
  },
  {
    question_id: "q3",
    question: "Must-have / nice-to-have / optional?",
    short_answer:
      "Each product tile carries display_priority (primary / secondary / context). 22 customer traces (F00–F22) show which products are critical to which flow — the 'must-haves' surface as the ones that appear in nearly every trace.",
    links: [
      { label: "Stack — see priority via tile weight", route: { name: "page1" } },
      { label: "Glossary — what priority means", route: { name: "overview" } },
      { label: "Traces — F00–F22 product coverage", route: { name: "page4" } },
    ],
  },
];

// Back-compat — kept for any older imports (none should reach here).
export const REFERENCE_CHIPS = REFERENCE_ROWS.map((r) => ({
  question_id: r.question_id,
  question: r.question,
  answered_at: r.links[0]?.label ?? "",
  route: r.links[0]?.route ?? ({ name: "overview" } as Route),
}));

// --------------------------------------------------------------------------------------------
// SYNTHESIS CASCADE — the spine of the page.
// Ties RH structural pattern  →  the missing architectural primitive  →  NCM bet that closes it.
// This is the "synthesis altitude" — connects findings from Overview to bets on this page.
// --------------------------------------------------------------------------------------------

export interface CascadeRow {
  id: string;
  finding_label: string;        // Short pattern phrase (RH stack)
  finding_explain: string;      // 1 sentence — what we observed
  primitive_number: 1 | 2 | 3 | 4;
  primitive_short: string;      // Missing primitive name
  bet_short: string;            // NCM bet that closes it
  finding_route: Route;         // Where the finding is detailed (Overview)
  primitive_anchor: string;     // anchor id within scorecard (for in-page jump)
}

export const SYNTHESIS_CASCADE: CascadeRow[] = [
  {
    id: "casc1",
    finding_label: "Federated product ownership",
    finding_explain:
      "RHACM owns clusters, RHDH owns catalog entries, ServiceNow owns approvals, Cost Management owns cost. No product at the provisioning edge claims authority across all four.",
    primitive_number: 1,
    primitive_short: "Durable cross-system identifier",
    bet_short:
      "Stamp identifier at manifest-generation time → durable on cluster (GitOps), ITSM (CMDB correlation_id), FinOps (cost tag).",
    finding_route: { name: "overview" },
    primitive_anchor: "p1",
  },
  {
    id: "casc2",
    finding_label: "Runtime-scoped products only",
    finding_explain:
      "Every RH product is runtime-scoped — RHACS=containers, OpenShift Virtualization=VMs in-cluster, RHACM=clusters. Nothing defines an entity above the runtime.",
    primitive_number: 2,
    primitive_short: "Heterogeneous application definition",
    bet_short:
      "Operating-model entity above runtime — bundle members by identifier. A bundle is a pure operating-model object.",
    finding_route: { name: "overview" },
    primitive_anchor: "p2",
  },
  {
    id: "casc3",
    finding_label: "Pre-provisioning approval — no native owner",
    finding_explain:
      "Customers compose ServiceNow + RHDH + AAP. K8s itself is amnesiac; EDA / Drools hold short-lived memory only.",
    primitive_number: 3,
    primitive_short: "Stateful business boundary",
    bet_short:
      "NCM owns the lifecycle state directly (approved → onboarded → expiring → reclaimed). Already a whitespace WIN today.",
    finding_route: { name: "overview" },
    primitive_anchor: "p3",
  },
  {
    id: "casc4",
    finding_label: "Cost / telemetry chains have no owner",
    finding_explain:
      "Cost Management → Kubecost → Turbonomic chain has no end-to-end owner. Observability silos question persists: COO + CMO + Network Observability + RHACM + Instana — correlation is the customer's job.",
    primitive_number: 4,
    primitive_short: "Unified telemetry correlation",
    bet_short:
      "Don't build a correlation platform. Attach telemetry as facts on the entity, keyed by the stable identifier from #1.",
    finding_route: { name: "overview" },
    primitive_anchor: "p4",
  },
];

// --------------------------------------------------------------------------------------------
// STRATEGIC PROGRAMS — investments at strategic altitude (Q5 build/acquire/in-flight)
// Each program groups 1-2 tactical investment items (defined separately below).
// --------------------------------------------------------------------------------------------

export type ProgramKind = "whitespace_exposure" | "enterprise_tablestakes" | "security_frontier";

export interface StrategicProgram {
  id: string;
  kind: ProgramKind;
  title: string;
  one_liner: string;
  why_now: string;
  investment_ids: string[];   // refs into INVESTMENT_ITEMS.id
  mode_mix: InvestmentMode[]; // visible mode mix at program altitude
  evidence: EvidenceLink[];
}

export const STRATEGIC_PROGRAMS: StrategicProgram[] = [
  {
    id: "prog_expose_engine",
    kind: "whitespace_exposure",
    title: "Surface the engine",
    one_liner:
      "NCM is the golden-path engine. Customers can't see it. Build a portal surface — or partner-OEM Backstage — so NCM is exposed at the developer point of truth.",
    why_now:
      "Without a portal layer, NCM's provisioning-gate authority remains invisible to the developer. RHDH is the demo magnet; we lose the room without an answer.",
    investment_ids: ["portal"],
    mode_mix: ["build"],
    evidence: [
      { label: "RHDH — Backstage characteristic", route: { name: "page3", productId: "rhdh" } },
      { label: "catalog_sync pattern", route: { name: "overview" } },
    ],
  },
  {
    id: "prog_tablestakes",
    kind: "enterprise_tablestakes",
    title: "Production-grade tablestakes",
    one_liner:
      "Deals stall on Vault-grade enterprise secrets and Instana-class deep APM / distributed tracing. Build the secrets surface; acquire the tracing surface.",
    why_now:
      "Both are required to play at enterprise / regulated scale. Neither differentiates — they prevent loss. Vault is consumed by four Red Hat products in the reference stack; Instana is the de-facto APM benchmark.",
    investment_ids: ["vault", "apm_tracing"],
    mode_mix: ["build", "acquire"],
    evidence: [
      { label: "Vault — 4 consumers in the stack", route: { name: "page3", productId: "vault" } },
      { label: "Instana — the benchmark", route: { name: "page3", productId: "instana" } },
      { label: "Insight 7.1 — secrets gap", route: { name: "overview" } },
    ],
  },
  {
    id: "prog_security_frontier",
    kind: "security_frontier",
    title: "Security frontier",
    one_liner:
      "Flow eBPF is in-flight (timing TBD); the fleet security rollup (RHACS Central + Multicluster Global Hub analog) still has no owner.",
    why_now:
      "RHACS sets the bar: deep image scan + runtime behavioral + segmentation policies, federated across the fleet. Flow handles substrate segmentation already; the runtime + fleet rollup is the remaining gap.",
    investment_ids: ["runtime_threat_detection"],
    mode_mix: ["in_flight", "acquire"],
    evidence: [
      { label: "RHACS — the benchmark", route: { name: "page3", productId: "rhacs" } },
      { label: "Insight 1.4 — RHACS-RHACM federation", route: { name: "overview" } },
    ],
  },
];

export const PROGRAM_KIND_LABEL: Record<ProgramKind, string> = {
  whitespace_exposure: "Whitespace exposure",
  enterprise_tablestakes: "Enterprise tablestakes",
  security_frontier: "Security frontier",
};

export const PROGRAM_KIND_COLOR: Record<ProgramKind, string> = {
  whitespace_exposure: "#854d0e",      // yellow-800 — whitespace (AA-safe with white text)
  enterprise_tablestakes: "#1e40af",   // blue — parity
  security_frontier: "#6b21a8",        // purple — frontier
};

// --------------------------------------------------------------------------------------------
// Display metadata
// --------------------------------------------------------------------------------------------

export const BUCKET_LABEL: Record<Bucket, string> = {
  ncm_led: "NCM-led",
  nkp_led: "NKP-led",
  joint: "Joint",
  whitespace_win: "Whitespace WIN",
  investment: "Investment",
  out_of_scope: "Out of scope",
};

// Note: badge bg colors are sized to meet WCAG AA against white text at 11px / 700.
// Tailwind yellow-700 (#a16207) fails ~4.1:1 with white; yellow-800 (#854d0e) passes at ~5.4:1.
export const BUCKET_COLOR: Record<Bucket, string> = {
  ncm_led: "#0f766e",
  nkp_led: "#6b21a8",
  joint: "#1e40af",
  whitespace_win: "#854d0e",
  investment: "#b91c1c",
  out_of_scope: "#525252",
};

export const FEASIBILITY_LABEL: Record<FeasibilityVerdict, string> = {
  confirmed_feasible: "Confirmed feasible",
  winnable: "Winnable",
  lowest_risk: "Lowest risk",
  partial: "Partial",
  blocked: "Blocked",
};

export const FEASIBILITY_COLOR: Record<FeasibilityVerdict, string> = {
  confirmed_feasible: "#15803d",  // deeper green — evidence-backed
  winnable: "#0f766e",            // teal
  lowest_risk: "#0f766e",
  partial: "#854d0e",             // yellow-800 (AA-safe with white text at 11px / 700)
  blocked: "#b91c1c",
};

export const INVESTMENT_MODE_LABEL: Record<InvestmentMode, string> = {
  build: "Build",
  acquire: "Acquire",
  in_flight: "In-flight",
  tbd: "TBD",
};

export const INVESTMENT_MODE_COLOR: Record<InvestmentMode, string> = {
  build: "#1e40af",
  acquire: "#6b21a8",
  in_flight: "#854d0e",
  tbd: "#525252",
};

export const ROADMAP_LABEL: Record<RoadmapMilestone, string> = {
  letos: "Letos",
  astra: "Astra",
  in_flight_tbd: "In-flight · TBD",
};

export const ROADMAP_COLOR: Record<RoadmapMilestone, string> = {
  letos: "#1e40af",
  astra: "#0f766e",
  in_flight_tbd: "#854d0e",
};

export const OCP_LICENSE_LABEL: Record<OcpLicense, string> = {
  included: "Included with OCP",
  separate: "Separately licensed (Red Hat)",
  ibm_separate: "Separately licensed (IBM)",
  third_party: "Third-party / OSS",
  na: "N/A — no native product",
};
