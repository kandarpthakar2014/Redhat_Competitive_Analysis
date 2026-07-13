// ============================================================================================
// L1-L5 layer mapping + 9-to-6 dimension mapping
// ============================================================================================
// Two app-code overlays on the catalog data:
//   1. PRODUCT_L5 — map each catalog product (graph node) to a layer in the L1-L5 model
//      (L5 Dev Experience, L4 Platform Operations / NCM, L3 Platform Control / NKP,
//       L2 Platform Runtime, L1 Infra). Boundary products get a thin L4 slice + L3 bulk.
//   2. DIM_9_TO_6 + DIM_6_DEF — consolidate the catalog's 9 operating-model dimensions
//      into the agreed 6-dimension model (per the v10 alignment).
//
// Source data (relationship-index.json) is NOT edited. These are presentation-layer maps.
// ============================================================================================

export type L5LayerId = "L5" | "L4" | "L3" | "L2" | "L1";

export type L5Owner =
  | "ncm"
  | "nkp"
  | "substrate"
  | "customer_choice"
  | "external";

export interface ProductL5 {
  product_id: string;
  primary_layer: L5LayerId;
  secondary_layer?: L5LayerId;     // for boundary products
  owner: L5Owner;
  is_boundary?: boolean;            // true for the 5 named boundary products
  boundary_note?: string;
  ncm_slice?: string;               // what NCM owns at L4 (boundary products)
  nkp_slice?: string;               // what NKP / substrate owns at L3 (boundary products)
}

// --------------------------------------------------------------------------------------------
// Per-product mapping. Covers all 37 catalog node ids.
// --------------------------------------------------------------------------------------------

export const PRODUCT_L5: Record<string, ProductL5> = {
  // --- L5 Developer Experience & Developer Tools (customer's choice; NCM = engine) ---
  rhdh: {
    product_id: "rhdh",
    primary_layer: "L5",
    owner: "customer_choice",
  },
  backstage: {
    product_id: "backstage",
    primary_layer: "L5",
    owner: "customer_choice",
  },
  github: {
    product_id: "github",
    primary_layer: "L5",
    owner: "external",
  },
  gitlab: {
    product_id: "gitlab",
    primary_layer: "L5",
    owner: "external",
  },

  // --- L4 Platform Operations (NCM's domain — pure L4) ---
  aap: {
    product_id: "aap",
    primary_layer: "L4",
    owner: "ncm",
  },
  eda: {
    product_id: "eda",
    primary_layer: "L4",
    owner: "ncm",
  },
  "cost-mgmt": {
    product_id: "cost-mgmt",
    primary_layer: "L4",
    owner: "ncm",
  },
  instana: {
    product_id: "instana",
    primary_layer: "L4",
    owner: "ncm",
  },
  turbonomic: {
    product_id: "turbonomic",
    primary_layer: "L4",
    owner: "ncm",
  },
  servicenow: {
    product_id: "servicenow",
    primary_layer: "L4",
    owner: "external",
    boundary_note: "External system of record (ITSM) NCM writes to via Table API / IRE.",
  },
  pagerduty: {
    product_id: "pagerduty",
    primary_layer: "L4",
    owner: "external",
    boundary_note: "External notification target NCM can dispatch facts to.",
  },

  // --- L3/L4 Boundary products (bulk at L3 NKP; thin slice at L4 NCM) ---
  rhacm: {
    product_id: "rhacm",
    primary_layer: "L3",
    secondary_layer: "L4",
    owner: "nkp",
    is_boundary: true,
    boundary_note:
      "Bulk at L3: cluster lifecycle, klusterlet pull-based reconciliation, policy distribution, DR orchestration. NCM slice at L4: policy intent authoring + bundle-level compliance fact rollup.",
    ncm_slice:
      "Policy intent at L4 (business-stated rules) + bundle-level compliance fact rollup.",
    nkp_slice:
      "Fleet lifecycle, klusterlet pull, policy distribution, multicluster observability rollup.",
  },
  rhacs: {
    product_id: "rhacs",
    primary_layer: "L3",
    secondary_layer: "L4",
    owner: "nkp",
    is_boundary: true,
    boundary_note:
      "Bulk at L3: eBPF runtime probes, admission webhook, scanner, Multicluster Global Hub federation. NCM slice at L4: compliance verdicts + threat events as facts on the entity.",
    ncm_slice:
      "Compliance verdicts + threat events as facts on the bundle. Pre-prov approval consumes the facts.",
    nkp_slice:
      "eBPF probes, runtime threat detection, admission enforcement, scanner.",
  },
  oadp: {
    product_id: "oadp",
    primary_layer: "L3",
    secondary_layer: "L4",
    owner: "nkp",
    is_boundary: true,
    boundary_note:
      "Bulk at L3: Velero engine + CSI snapshots. NCM slice at L4: backup policy intent + DR posture as a fact on the entity.",
    ncm_slice:
      "Backup policy intent on the bundle. DR posture (RPO/RTO, last successful backup) as a fact.",
    nkp_slice: "Velero execution + CSI snapshot driver.",
  },
  rhtas: {
    product_id: "rhtas",
    primary_layer: "L3",
    secondary_layer: "L4",
    owner: "nkp",
    is_boundary: true,
    boundary_note:
      "Bulk at L3: Sigstore (Fulcio + Rekor) + Tekton Chains. NCM slice at L4: supply chain policy + provenance fact rollup.",
    ncm_slice:
      "Supply chain policy + provenance attestation as a fact on the bundle.",
    nkp_slice: "Sigstore + Tekton Chains execution.",
  },
  vault: {
    product_id: "vault",
    primary_layer: "L3",
    secondary_layer: "L4",
    owner: "nkp",
    is_boundary: true,
    boundary_note:
      "Bulk at L3: dynamic secret retrieval via mutating webhook. NCM slice at L4: rotation policy + access governance fact.",
    ncm_slice: "Secret rotation policy + access governance as facts on the bundle.",
    nkp_slice: "Retrieval + mutating webhook injection at pod startup.",
  },

  // --- L3 Platform Control & Platform Services (NKP territory) ---
  "argo-cd": {
    product_id: "argo-cd",
    primary_layer: "L3",
    owner: "nkp",
  },
  tekton: {
    product_id: "tekton",
    primary_layer: "L3",
    owner: "nkp",
  },
  quay: {
    product_id: "quay",
    primary_layer: "L3",
    owner: "nkp",
  },
  olm: {
    product_id: "olm",
    primary_layer: "L3",
    owner: "nkp",
  },
  "cluster-api": {
    product_id: "cluster-api",
    primary_layer: "L3",
    owner: "nkp",
  },
  prometheus: {
    product_id: "prometheus",
    primary_layer: "L3",
    owner: "nkp",
  },
  kubecost: {
    product_id: "kubecost",
    primary_layer: "L3",
    owner: "nkp",
  },
  kubeflow: {
    product_id: "kubeflow",
    primary_layer: "L3",
    owner: "nkp",
  },
  terraform: {
    product_id: "terraform",
    primary_layer: "L3",
    owner: "nkp",
    boundary_note: "Substrate-adjacent IaC; operates at L3 / L1 boundary.",
  },
  sigstore: {
    product_id: "sigstore",
    primary_layer: "L3",
    owner: "nkp",
  },
  odf: {
    product_id: "odf",
    primary_layer: "L3",
    owner: "nkp",
  },

  // --- L2 Platform Runtime ---
  ocp: {
    product_id: "ocp",
    primary_layer: "L2",
    owner: "nkp",
    boundary_note:
      "Runtime substrate. Has surfaces at L5 (console) but the structural role is L2 runtime.",
  },
  "ocp-virt": {
    product_id: "ocp-virt",
    primary_layer: "L2",
    owner: "nkp",
  },
  "openshift-ai": {
    product_id: "openshift-ai",
    primary_layer: "L2",
    owner: "nkp",
  },

  // --- L1 Infrastructure Layer (substrate) ---
  "nutanix-ahv": {
    product_id: "nutanix-ahv",
    primary_layer: "L1",
    owner: "substrate",
    boundary_note: "Nutanix HCI hypervisor — the substrate NCM/NKP run on.",
  },
  "nvidia-gpu": {
    product_id: "nvidia-gpu",
    primary_layer: "L1",
    owner: "substrate",
  },
  aws: { product_id: "aws", primary_layer: "L1", owner: "substrate" },
  azure: { product_id: "azure", primary_layer: "L1", owner: "substrate" },
  gcp: { product_id: "gcp", primary_layer: "L1", owner: "substrate" },
  "ibm-cloud": { product_id: "ibm-cloud", primary_layer: "L1", owner: "substrate" },
  vsphere: { product_id: "vsphere", primary_layer: "L1", owner: "substrate" },
};

// --------------------------------------------------------------------------------------------
// L1-L5 layer definitions (display metadata for the Stack view)
// --------------------------------------------------------------------------------------------

export interface L5LayerDef {
  id: L5LayerId;
  name: string;
  one_liner: string;
  default_owner: L5Owner;
}

export const L5_LAYERS: L5LayerDef[] = [
  {
    id: "L5",
    name: "Developer Experience & Developer Tools",
    one_liner: "Customer's portal of choice. NCM is the engine, not the UI (R3).",
    default_owner: "customer_choice",
  },
  {
    id: "L4",
    name: "Platform Operations (NCM)",
    one_liner: "Operating-model layer above the runtime. NCM's domain.",
    default_owner: "ncm",
  },
  {
    id: "L3",
    name: "Platform Control & Platform Services (NKP)",
    one_liner: "Cluster lifecycle, runtime enforcement, control-plane services. NKP's domain.",
    default_owner: "nkp",
  },
  {
    id: "L2",
    name: "Platform Runtime",
    one_liner: "The cluster runtime itself — scheduler, kubelet, KVM hypervisor.",
    default_owner: "nkp",
  },
  {
    id: "L1",
    name: "Infrastructure Layer",
    one_liner: "Hardware + storage + networking substrate.",
    default_owner: "substrate",
  },
];

export const L5_OWNER_LABEL: Record<L5Owner, string> = {
  ncm: "NCM",
  nkp: "NKP",
  substrate: "Substrate",
  customer_choice: "Customer choice",
  external: "External",
};

export const L5_OWNER_COLOR: Record<L5Owner, string> = {
  ncm: "#15803d",            // green — NCM's domain
  nkp: "#1e40af",            // blue — NKP's domain
  substrate: "#525252",      // gray — substrate
  customer_choice: "#854d0e",// yellow-800 — customer's choice (NCM = engine)
  external: "#6b21a8",       // purple — external system of record
};

// --------------------------------------------------------------------------------------------
// Helper — get all products at a layer, optionally including secondary-layer participants
// --------------------------------------------------------------------------------------------

export function productsAtLayer(layerId: L5LayerId, includeSecondary = true): ProductL5[] {
  return Object.values(PRODUCT_L5).filter((p) => {
    if (p.primary_layer === layerId) return true;
    if (includeSecondary && p.secondary_layer === layerId) return true;
    return false;
  });
}

// --------------------------------------------------------------------------------------------
// 9-dimension catalog → 6-dimension agreed model
// --------------------------------------------------------------------------------------------

export type Dim6Id = 1 | 2 | 3 | 4 | 5 | 6;

export interface Dim6Def {
  num: Dim6Id;
  name: string;
  short_name: string;
  one_liner: string;
  ncm_slice: string;
  nkp_slice: string;
  catalog_subdimensions: string[];   // 9-dim ids that fold into this 6-dim
}

export const DIM_6_DEF: Dim6Def[] = [
  {
    num: 1,
    name: "Self-Service Consumption",
    short_name: "Self-Service",
    one_liner: "Catalog + App-Centric View (6 facts on the bundle) + Day-2 actions + request lifecycle visibility.",
    ncm_slice:
      "Consumption catalog + App-Centric View + Day-2 + lifecycle visibility. NCM is engine; portal stays customer's choice.",
    nkp_slice: "Cluster-side execution of consumed actions (scale / restart / sync).",
    catalog_subdimensions: ["self_service"],
  },
  {
    num: 2,
    name: "Infra as a Product",
    short_name: "Infra-as-Product",
    one_liner: "Authoring engine — Blueprints, Runbooks, templates, task types, native integrations.",
    ncm_slice:
      "Authoring engine (Blueprints / Runbooks / Templates), task types (Helm / OpenTofu / Git), native integrations (ServiceNow / Backstage / custom provider).",
    nkp_slice: "—",
    catalog_subdimensions: ["infra_as_product"],
  },
  {
    num: 3,
    name: "AIOps, Capacity & Lifecycle Management",
    short_name: "AIOps + Lifecycle",
    one_liner:
      "Entity health rollup, lifecycle intent, DR posture, anomaly correlation to bundle, GPU attribution.",
    ncm_slice:
      "Entity health rollup, lifecycle intent (TTL / reclamation), DR intent, anomaly correlation, GPU attribution per bundle.",
    nkp_slice:
      "Cluster-side metrics + logs + Prometheus + tracing, Velero backup execution, autoscaler.",
    catalog_subdimensions: ["aiops_capacity", "lifecycle"],
  },
  {
    num: 4,
    name: "FinOps and Cost",
    short_name: "FinOps",
    one_liner:
      "Entity-altitude cost fact, budget gate at provisioning, cross-substrate chargeback rollup.",
    ncm_slice:
      "Entity-altitude cost fact, budget gate, cross-substrate chargeback, tagging discipline at provisioning.",
    nkp_slice: "Kubecost / OpenCost telemetry source at the cluster.",
    catalog_subdimensions: ["cost_finops"],
  },
  {
    num: 5,
    name: "Hybrid Orchestration & Automation",
    short_name: "Hybrid Orch",
    one_liner:
      "Cross-system workflow engine, pre-prov approval orchestration, day-2 runbooks, event-driven triggers.",
    ncm_slice:
      "Cross-system workflow, pre-prov approval orchestration, day-2 runbooks, multi-step workflows with compensating rollback. Webhook bridge to non-Nutanix (R3).",
    nkp_slice: "Argo CD / Flux declarative reconciliation.",
    catalog_subdimensions: ["hybrid_orchestration", "event_driven"],
  },
  {
    num: 6,
    name: "Security, Governance & Compliance",
    short_name: "Security & Gov",
    one_liner:
      "Pre-prov approval (whitespace), policy intent, compliance verdicts as facts, audit chain.",
    ncm_slice:
      "Pre-prov approval (whitespace), policy intent authoring, compliance verdicts as facts on the entity, audit chain (approval → runtime evidence), supply chain policy + provenance, secret rotation policy.",
    nkp_slice:
      "Runtime enforcement (RHACS-class scanner + admission webhook), Flow eBPF (in-flight, TBD), fleet security rollup, Vault retrieval, RHTAS execution.",
    catalog_subdimensions: ["policy_rbac", "pre_provisioning_approval"],
  },
];

// Reverse lookup — 9-dim catalog id → 6-dim number
export const DIM_9_TO_6: Record<string, Dim6Id> = DIM_6_DEF.reduce(
  (acc, d) => {
    for (const sub of d.catalog_subdimensions) {
      acc[sub] = d.num;
    }
    return acc;
  },
  {} as Record<string, Dim6Id>
);

// Get 6-dim def by number
export const DIM_6_BY_NUM: Record<number, Dim6Def> = Object.fromEntries(
  DIM_6_DEF.map((d) => [d.num, d])
);

// --------------------------------------------------------------------------------------------
// Product → 6-dimension memberships (derived from catalog dimension_centric_view at runtime
// in the page, but the structural anchor is here)
// --------------------------------------------------------------------------------------------

export function productDimensions6(
  catalogDimsForProduct: string[]
): Dim6Id[] {
  const set = new Set<Dim6Id>();
  for (const d of catalogDimsForProduct) {
    const six = DIM_9_TO_6[d];
    if (six) set.add(six);
  }
  return Array.from(set).sort((a, b) => a - b) as Dim6Id[];
}

// --------------------------------------------------------------------------------------------
// Cross-cutting pillars — NCM/NKP framing per pillar
// Catalog has 3 pillars (observability, security, governance). For each we surface what NCM
// owns at L4 vs what NKP / Flow / substrate owns at L3, and which 6-dim it primarily threads.
// --------------------------------------------------------------------------------------------

export type PillarId = "observability" | "security" | "governance";

export interface PillarDef {
  id: PillarId;
  display: string;
  one_liner: string;
  ncm_role: string;        // What NCM at L4 owns for this pillar
  nkp_role: string;        // What NKP / substrate at L3 owns
  primary_dims: Dim6Id[];  // Which 6-dim this pillar primarily threads through
  color: string;
}

// --------------------------------------------------------------------------------------------
// Per-dimension Build / Partner / Acquire breakdown — opinionated for the bet layer.
// For each of the 6 L4 dimensions, declares what NCM owns at L4 + how it slices to L1 (engine
// to substrate) and L3 (intent / synthesis with NKP), then breaks delivery into 3 buckets:
//
//   BUILD   — NCM has sufficient foundation; we own it outright at L4 (or L1 via Flow / NCM Runbooks).
//   PARTNER — Integrate / bridge; preserves competitive differentiation without losing focus.
//             Default for systems-of-record (ServiceNow, Vault, Argo, Instana) per Rules 3 + 4.
//   ACQUIRE — Depth gap NCM / NKP cannot credibly fast-follow on. Used sparingly — there is
//             really only one true ACQUIRE candidate (RHACS Central + Multicluster Global Hub
//             analog at L3 fleet security rollup).
// --------------------------------------------------------------------------------------------

export interface DimSlice {
  capability: string;
  rationale: string;
  layer: "L4" | "L3" | "L1";
}

export interface DimBuildBreakdown {
  dimension_number: Dim6Id;
  build_label: "BUILD" | "BUILD + PARTNER" | "BUILD + ACQUIRE + PARTNER";
  l4_ownership: string;
  l1_engine_slice: string;
  l3_intent_slice: string;
  build: DimSlice[];
  partner: DimSlice[];
  acquire: DimSlice[];
}

export const DIM_BUILD_BREAKDOWN: DimBuildBreakdown[] = [
  {
    dimension_number: 1,
    build_label: "BUILD",
    l4_ownership:
      "Consumption catalog + App-Centric View (6 facts on the bundle) + Day-2 actions + request lifecycle visibility. The entity primitive (Bet 1) is the foundation that makes the App-Centric View possible.",
    l1_engine_slice:
      "Cross-substrate provisioning — AHV VMs + NDB databases + NAI inference + CN-AOS storage — exposed as bundle members through NCM's authoring engine. Unique to Nutanix HCI.",
    l3_intent_slice:
      "Cluster-side execution of consumed Day-2 actions (NKP runs scale / restart / sync). NCM holds the intent + visibility at bundle altitude.",
    build: [
      { capability: "App-Centric View (6 facts on every bundle)", rationale: "Visible payoff of the entity primitive; foundation is in place.", layer: "L4" },
      { capability: "Day-2 actions API", rationale: "Existing NCM Self-Service surface extends naturally.", layer: "L4" },
      { capability: "Request lifecycle visibility (approval / provisioning / errors)", rationale: "Required to land the SVP demo; we hold the state.", layer: "L4" },
      { capability: "Catalog discoverability + RBAC scope + adoption analytics", rationale: "Differentiates platform team's offering; existing Self-Service code path.", layer: "L4" },
    ],
    partner: [
      { capability: "Backstage / RHDH portal plug-in", rationale: "Rule 3 — NCM is the golden-path engine, not the UI. Customer's portal stays customer's choice.", layer: "L4" },
    ],
    acquire: [],
  },
  {
    dimension_number: 2,
    build_label: "BUILD",
    l4_ownership:
      "Authoring engine — NCM Blueprints + Runbooks + Templates. Task types, native integrations, customer-extensible framework.",
    l1_engine_slice:
      "Native provider against Nutanix HCI APIs (AHV, AOS, CN-AOS, NDB). NCM is the engine that talks to substrate; replaces AAP for Nutanix-resident execution.",
    l3_intent_slice:
      "K8s task types (Helm / OpenTofu / Git) compose against NKP clusters. NKP runs the workloads; NCM is the authoring surface above.",
    build: [
      { capability: "Helm / OpenTofu / Native Git task types (Astra)", rationale: "Already in roadmap; meets customers' adopted patterns.", layer: "L4" },
      { capability: "Custom Provider framework", rationale: "Differentiator vs. RHDH; lets customers extend NCM without forking.", layer: "L4" },
      { capability: "Template versioning + deprecation lifecycle + reusable libraries", rationale: "Operational maturity gap; closed by extending existing Blueprint engine.", layer: "L4" },
      { capability: "Native provider for Nutanix HCI APIs", rationale: "L1 substrate access NCM Runbooks already use; deepen the integration.", layer: "L1" },
    ],
    partner: [
      { capability: "ServiceNow Table API connector", rationale: "ServiceNow is system of record for Approval + Ownership. We write to CMDB; we don't replace.", layer: "L4" },
      { capability: "Backstage / RHDH plug-in surface", rationale: "Rule 3 — engine not UI. Customer's portal invokes our APIs.", layer: "L4" },
      { capability: "GitHub / GitLab integration for template repos", rationale: "Standard pattern across the ecosystem; we consume as Git source.", layer: "L4" },
    ],
    acquire: [],
  },
  {
    dimension_number: 3,
    build_label: "BUILD + PARTNER",
    l4_ownership:
      "Entity health rollup, lifecycle intent (TTL / expiry / reclamation), anomaly correlation to bundle, GPU attribution per bundle.",
    l1_engine_slice:
      "Substrate observability — Nutanix HCI gives unique unified signal across VM + container + DB + AI that no competing platform sees integrated. Surfaced via NCM's substrate provider.",
    l3_intent_slice:
      "Cluster metrics (Prometheus), logs (Loki), traces — NKP delivers; NCM rolls up at bundle altitude and attaches as facts on the entity.",
    build: [
      { capability: "Entity health rollup at the bundle altitude", rationale: "Unique to NCM's altitude — no incumbent provides bundle-level rollup.", layer: "L4" },
      { capability: "TTL / expiry policy + reclamation automation", rationale: "Foundation in place via NCM lifecycle state; differentiator for cost-conscious customers.", layer: "L4" },
      { capability: "GPU attribution per model bundle (AI lifecycle)", rationale: "AI-first segment must-have; Nutanix HCI gives unified GPU+CPU+storage view.", layer: "L4" },
      { capability: "Bundle-level composite health view", rationale: "Natural extension of the App-Centric View from D1.", layer: "L4" },
    ],
    partner: [
      { capability: "Deep APM / distributed tracing", rationale: "Rule 4 — integrate Instana / Datadog / Dynatrace, don't build. NCM and NKP already provide fullstack observability; APM gap is integration not depth.", layer: "L4" },
      { capability: "Cluster-side metrics (Prometheus / Loki) via NKP", rationale: "NKP delivers L3 telemetry; we ingest as facts on the entity.", layer: "L3" },
    ],
    acquire: [],
  },
  {
    dimension_number: 4,
    build_label: "BUILD",
    l4_ownership:
      "Entity-altitude cost fact, budget gate at provisioning, cross-substrate chargeback rollup, tagging discipline enforcement at the provisioning gate.",
    l1_engine_slice:
      "Full hybrid cost surface — AHV VMs + NDB databases + NAI GPUs + CN-AOS storage — only Nutanix gets this unified at the substrate. The FinOps wedge depends on this.",
    l3_intent_slice:
      "Kubecost / OpenCost K8s telemetry sourced from NKP cluster; NCM rolls up to bundle altitude and attaches Cost fact on entity.",
    build: [
      { capability: "Letos — K8s + infra cost merge", rationale: "Already in roadmap; foundation for the broader chargeback story.", layer: "L4" },
      { capability: "Bundle-level chargeback authority across NKP + AHV + NDB + NAI + cloud", rationale: "Insight 5.4 — hybrid cost has no end-to-end owner. Nutanix HCI is the only substrate where this is structurally possible.", layer: "L4" },
      { capability: "Budget gate at provisioning (cost-aware approval)", rationale: "Hooks into Bet 1 lifecycle state machine; whitespace cross-product with pre-prov approval.", layer: "L4" },
      { capability: "Tagging discipline enforcement at provisioning gate", rationale: "Without consistent tags, all downstream cost attribution fails. We hold the gate.", layer: "L4" },
      { capability: "GPU cost attribution per model bundle", rationale: "AI-first segment must-have; tied to D3 GPU attribution.", layer: "L4" },
      { capability: "Substrate cost surface via Nutanix HCI", rationale: "Engine slice — the unique substrate view no other vendor has.", layer: "L1" },
    ],
    partner: [
      { capability: "Cloud cost APIs (AWS / Azure / GCP) for hybrid visibility", rationale: "Rule 4 — surface bundle cost; don't ingest invoices. We consume cost APIs as facts.", layer: "L4" },
      { capability: "Kubecost / OpenCost telemetry source", rationale: "L3 NKP-side telemetry feeds our rollup.", layer: "L3" },
    ],
    acquire: [],
  },
  {
    dimension_number: 5,
    build_label: "BUILD",
    l4_ownership:
      "Cross-system workflow engine, pre-prov approval orchestration, day-2 runbooks, multi-step workflows with compensating rollback.",
    l1_engine_slice:
      "Native imperative execution on Nutanix infra APIs via NCM Runbooks (Hercules + Epsilon) — displaces AAP / EDA for Nutanix-resident workloads.",
    l3_intent_slice:
      "Pre-prov approval gates ahead of Argo / Flux reconciliation. Bulk fleet ops via NKP fleet API. NCM authors intent; NKP executes at cluster.",
    build: [
      { capability: "Pre-provisioning approval orchestration (multi-stage, multi-party)", rationale: "Whitespace WIN today — closes the structural gap in the RH stack.", layer: "L4" },
      { capability: "Day-2 runbooks (DR drills, patching, cert renewals)", rationale: "Composite-workload demo (Trace B, 9 frictions) lands here. Foundation in place via NCM Runbooks.", layer: "L4" },
      { capability: "Multi-step workflows with compensating rollback", rationale: "Cross-product transaction integrity; differentiator vs single-system runbook engines.", layer: "L4" },
      { capability: "Bulk fleet operations", rationale: "L4 intent (NCM authors), L3 execution (NKP fleet API runs).", layer: "L4" },
      { capability: "Event-driven trigger surface (webhook / Alertmanager / K8s API events)", rationale: "Insight 4.3 — the three dominant trigger patterns in the ecosystem.", layer: "L4" },
      { capability: "NCM Runbooks for Nutanix-native execution", rationale: "L1 engine — substrate API calls. Already mature.", layer: "L1" },
    ],
    partner: [
      { capability: "AAP / EDA bridge for non-Nutanix customers (webhook)", rationale: "Rule 3 — don't displace AAP / EDA for non-Nutanix. Bridge via the standard webhook pattern.", layer: "L4" },
      { capability: "Argo CD / Flux GitOps stamp-in (identifier in manifest at creation)", rationale: "Insight 5.2 — manifest-stamped identifier survives reconciliation. We integrate; Argo / Flux remain the GitOps engines.", layer: "L3" },
      { capability: "ServiceNow trigger / writeback (Insight 4.2 webhook bypasses IntegrationHub tier)", rationale: "Free path via webhook; we don't pay the tier or duplicate ITSM workflow logic.", layer: "L4" },
    ],
    acquire: [],
  },
  {
    dimension_number: 6,
    build_label: "BUILD + ACQUIRE + PARTNER",
    l4_ownership:
      "Pre-prov approval (whitespace WIN), policy intent authoring, compliance fact rollup on the entity, audit chain (approval → runtime evidence), supply chain policy, secret rotation policy.",
    l1_engine_slice:
      "Substrate-level micro-segmentation via Flow (whitespace WIN — below the K8s API). Flow eBPF runtime in-flight at the substrate.",
    l3_intent_slice:
      "Runtime enforcement at the cluster — RHACS-class scanner + admission webhook, Vault secret retrieval, RHTAS execution. NKP territory; NCM consumes verdicts as facts.",
    build: [
      { capability: "Pre-provisioning approval (mature today)", rationale: "Whitespace WIN — RH has no native product. NCM owns the gate.", layer: "L4" },
      { capability: "Policy intent authoring framework", rationale: "NCM authors business-stated rules; RHACM-equivalent / RHACS-class enforce.", layer: "L4" },
      { capability: "Compliance fact rollup at bundle altitude", rationale: "Bundle-level compliance state — RHACS / RHACM provide cluster-side; NCM rolls up.", layer: "L4" },
      { capability: "Audit chain (approval → runtime evidence — Trace D)", rationale: "Closes Primitive #1 + #4 together. Foundation is the identifier from Bet 1.", layer: "L4" },
      { capability: "Supply chain policy + provenance fact rollup", rationale: "RHTAS / Sigstore execute; NCM holds the policy + fact.", layer: "L4" },
      { capability: "Secret rotation policy on the entity", rationale: "Vault retrieves; NCM holds the rotation intent + access fact.", layer: "L4" },
      { capability: "Flow micro-segmentation (whitespace WIN today)", rationale: "Below K8s API — Nutanix-specific substrate capability.", layer: "L1" },
      { capability: "Flow eBPF runtime (in-flight, timing TBD)", rationale: "The one truly Nutanix-side runtime depth investment.", layer: "L1" },
    ],
    partner: [
      { capability: "Vault integration as fifth consumer", rationale: "Insight 7.1 — Vault is horizontal (4 products consume it). Rule 4: we don't replace systems of record. Integrate.", layer: "L3" },
      { capability: "RHTAS / Sigstore for provenance facts", rationale: "Rule 1 — don't build a signing platform. Consume attestations as facts on the bundle.", layer: "L3" },
      { capability: "RHACS-class scanner — ingest findings, not build", rationale: "Rule 4. NKP Insights (Falco / Trivy) + RHACS-equivalent run; NCM holds verdicts.", layer: "L3" },
    ],
    acquire: [
      { capability: "Fleet security rollup (RHACS Central + Multicluster Global Hub analog) at L3", rationale: "The one true ACQUIRE candidate in the entire NCM roadmap. NKP cannot credibly fast-follow on RHACS Central + Multicluster Global Hub (2024 capability) within the FY27 / FY28 window. Acquire if a credible target makes commercial sense; build internally otherwise but at significant engineering cost.", layer: "L3" },
    ],
  },
];

// --------------------------------------------------------------------------------------------
// Diagram-only REQ proposals — REQs referenced in composition_phases but missing from the
// catalog flat[]. Proposed names below pending validation; mirror these into the source
// operating_model.json once approved.
// --------------------------------------------------------------------------------------------

export interface ProposedReq {
  id: string;
  name: string;
  proposed_dimension: string;
  proposed_category: string;
  rationale: string;
  /** REQ ids this proposed REQ depends on. Walked by the DAG edge overlay so arcs render
   *  to/from PROPOSED REQs just like catalog REQs. Match the dependency arrows in the
   *  composition-phase source image. */
  depends_on?: string[];
}

export const PROPOSED_REQS: Record<string, ProposedReq> = {
  "REQ-039": {
    id: "REQ-039",
    name: "Network Isolation (per-tenant NetworkPolicy)",
    proposed_dimension: "Policy & RBAC",
    proposed_category: "Governance, Security & Compliance",
    rationale:
      "Compliant Shell phase names 'network isolation' as part of the tenancy boundary at REQ-039. OVN-Kubernetes NetworkPolicy is the substrate enforcement; this REQ owns the policy intent rolled up to the bundle.",
    // Per source image: child of REQ-036 (Namespace Tenancy). REQ-042 (cluster-scope network policy)
    // extends from per-tenant isolation at the higher altitude.
    depends_on: ["REQ-036"],
  },
  "REQ-040": {
    id: "REQ-040",
    name: "Pod Security (Pod Security Standards enforcement)",
    proposed_dimension: "Policy & RBAC",
    proposed_category: "Governance, Security & Compliance",
    rationale:
      "Compliant Shell phase names 'pod security' as a tenancy-boundary capability at REQ-040. Sits alongside REQ-036 (Namespace Tenancy) + REQ-037 (Quotas) + REQ-053 (Data Sovereignty).",
    depends_on: ["REQ-036"],
  },
  "REQ-042": {
    id: "REQ-042",
    name: "Network Policy (cluster-scope policy intent)",
    proposed_dimension: "Policy & RBAC",
    proposed_category: "Governance, Security & Compliance",
    rationale:
      "Platform Services phase names 'network policy' explicitly at REQ-042. Cluster-altitude policy intent that compiles down to OVN-Kubernetes / Calico enforcement; rolls up as a fact on the entity.",
    // Cluster-scope network policy depends on the per-tenant Network Isolation foundation (REQ-039)
    // as well as Namespace Tenancy (REQ-036) — the image shows REQ-036 → REQ-042 directly; we also
    // wire REQ-039 → REQ-042 as the natural altitude chain (tenant → cluster).
    depends_on: ["REQ-036", "REQ-039"],
  },
  "REQ-043": {
    id: "REQ-043",
    name: "Segmentation Visualization (micro-segmentation topology)",
    proposed_dimension: "Policy & RBAC",
    proposed_category: "Governance, Security & Compliance",
    rationale:
      "Platform Services phase names 'segmentation visualization' at REQ-043. RHACS shows topology at L3; Flow at L1 substrate is the whitespace WIN. Surfaces as a posture fact on the bundle.",
    // Image shows REQ-042 → REQ-043 (segmentation visualization rendered as child of network policy).
    depends_on: ["REQ-042"],
  },
  "REQ-045": {
    id: "REQ-045",
    name: "Ingress & DNS (external traffic routing)",
    proposed_dimension: "Hybrid Orchestration",
    proposed_category: "Architecture & Delivery",
    rationale:
      "Platform Services phase names 'ingress' as a platform-provided service at REQ-045. OCP Routes / Ingress Controller; cross-cluster traffic + DNS routing is the RHACM DR-scope gap (Insight 2.4).",
    depends_on: ["REQ-036"],
  },
  "REQ-050": {
    id: "REQ-050",
    name: "Zero-Trust Service Mesh (mTLS + traffic management)",
    proposed_dimension: "Hybrid Orchestration",
    proposed_category: "Architecture & Delivery",
    rationale:
      "Platform Services phase names 'zero-trust service mesh' at REQ-050. Istio (OCP Service Mesh) / Linkerd at the cluster altitude; NCM expresses mTLS + traffic policy intent above and rolls posture up to the bundle.",
    // mTLS + traffic management is the runtime expression of cluster-scope network policy.
    depends_on: ["REQ-036", "REQ-042"],
  },
};

export const PILLAR_DEF: Record<PillarId, PillarDef> = {
  observability: {
    id: "observability",
    display: "Observability",
    one_liner:
      "Telemetry across the stack to detect anomalies, plan capacity, attribute cost, and prove compliance.",
    ncm_role:
      "Holds facts at the entity altitude — cost, capacity headroom, compliance posture, health rollup, GPU attribution. Attaches them to the bundle by stable identifier (Bet 1). Does not run scans; does not collect telemetry from the cluster directly.",
    nkp_role:
      "Cluster-side metrics + logs + tracing (Prometheus, Loki, distributed tracing), Velero backup execution, Kubecost/OpenCost per-pod cost telemetry. The data source.",
    primary_dims: [3, 4],
    color: "#0f766e",
  },
  security: {
    id: "security",
    display: "Security",
    one_liner:
      "Admission-time policy, runtime threat detection, network segmentation, supply chain attestation, compliance posture.",
    ncm_role:
      "Policy intent authoring (business-stated rules). Compliance verdicts + threat events as facts on the entity. Pre-provisioning approval gate that consumes the facts. Audit chain from approval → runtime evidence. Secrets rotation policy.",
    nkp_role:
      "Runtime enforcement — admission webhook, eBPF probes (Flow runtime, in-flight), scanner (RHACS-class), Multicluster fleet rollup, Vault secret retrieval at pod startup, RHTAS / Sigstore execution.",
    primary_dims: [6],
    color: "#b91c1c",
  },
  governance: {
    id: "governance",
    display: "Governance",
    one_liner:
      "Approval, ownership, lifecycle, compliance, audit — the human business state that constrains runtime execution.",
    ncm_role:
      "NCM-led at L4. Approval workflows (multi-stage, multi-party), audit chains, identity governance at the operating-model layer, lifecycle state machine (approved → onboarded → expiring → reclaimed), ownership facts, supply chain policy.",
    nkp_role:
      "Cluster RBAC enforcement, policy distribution (RHACM-class), runtime enforcement of the policy NCM authors. Substrate-side execution of governance intent.",
    primary_dims: [5, 6],
    color: "#6b21a8",
  },
};
