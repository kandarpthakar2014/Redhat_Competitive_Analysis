import type { Route } from "../router";

// Each card the Overview surfaces. Group A = strategic framings (from the findings memo);
// Group B = architectural patterns (from the integration-graph insights summary).
// `links` produces deep-links into other pages; the chip label is the human-readable destination.
export interface FindingLink {
  label: string;
  route: Route;
}
export interface FindingBullet {
  // A short bold heading for the bullet (e.g. "(1) Durable Cross-System Identifier").
  heading?: string;
  // Body text for the bullet.
  body: string;
  // Optional deep-links specifically for this bullet.
  links?: FindingLink[];
}
export interface FindingCard {
  id: string;
  group: "framing" | "pattern";
  claim: string;
  // Card-level body text shown above the bullets (or alone if no bullets).
  body: string;
  // Optional bullets — when present, rendered as a list under the body.
  bullets?: FindingBullet[];
  source: string;
  // Card-level links shown at the bottom (additional to per-bullet links).
  links: FindingLink[];
}

export const FINDING_CARDS: FindingCard[] = [
  // ===== Group A — Strategic framings (from management-stack-findings-memo-v1.0.md) =====
  {
    id: "framing-bifurcation",
    group: "framing",
    claim: "The management stack bifurcates: Runtime Engine vs Operating-Model Layer",
    body:
      "Kubernetes solves the machine-to-machine runtime loop (commodity). The operating-model layer — where human approvals, budgets, ownership, and compliance meet the runtime — is the unconsolidated frontier. The runtime is amnesiac; it cannot hold the state of a human business decision. Confusing the two altitudes is the root of most fragmentation.",
    source: "Findings memo §2",
    links: [
      { label: "See the stack", route: { name: "page1" } },
      { label: "9 operating-model dimensions", route: { name: "page2" } },
    ],
  },
  {
    id: "framing-14-products",
    group: "framing",
    claim: "14 products × 5 commercial tiers to cover the operating model on OpenShift",
    body:
      "To cover the 18 core operating-model use cases on OpenShift, a customer assembles 14 distinct products across five separately-licensed tiers. The runtime has consolidated; the layer above it has not. (This app's catalog is broader — 23 scored Red Hat / IBM products plus 14 external stubs — because the integration graph needs all endpoints to be honest, including the externals customers must bring.)",
    bullets: [
      {
        heading: "OCP Base bundle",
        body: "OpenShift GitOps (Argo CD), Pipelines (Tekton), OADP (Backup), Virtualization (KubeVirt).",
        links: [
          { label: "Argo CD", route: { name: "page3", productId: "argo-cd" } },
          { label: "Tekton", route: { name: "page3", productId: "tekton" } },
        ],
      },
      {
        heading: "Platform Plus add-on",
        body: "RHACM (fleet), RHACS (security), Quay (registry).",
        links: [
          { label: "RHACM", route: { name: "page3", productId: "rhacm" } },
          { label: "RHACS", route: { name: "page3", productId: "rhacs" } },
        ],
      },
      {
        heading: "Separately licensed (Red Hat)",
        body: "Developer Hub, AAP / EDA, OpenShift AI, OpenShift Serverless.",
        links: [
          { label: "RHDH", route: { name: "page3", productId: "rhdh" } },
          { label: "AAP", route: { name: "page3", productId: "aap" } },
        ],
      },
      {
        heading: "Separately licensed (IBM)",
        body: "Terraform, Vault, Instana, Turbonomic — post-acquisition IBM portfolio.",
        links: [
          { label: "Terraform", route: { name: "page3", productId: "terraform" } },
          { label: "Vault", route: { name: "page3", productId: "vault" } },
        ],
      },
      {
        heading: "External (customer-provided)",
        body: "ServiceNow for pre-provisioning business approval — explicitly outside the OpenShift portfolio.",
        links: [
          { label: "ServiceNow", route: { name: "page3", productId: "servicenow" } },
        ],
      },
    ],
    source: "Findings memo §4 / Appendix A",
    links: [
      { label: "Heatmap (all 23 scored)", route: { name: "page5" } },
    ],
  },
  {
    id: "framing-friction-points",
    group: "framing",
    claim: "40 friction points across 7 operational traces, refined into 20 step-by-step flows",
    body:
      "Lean Value Stream Mapping across 7 scenarios produced 40 distinct friction points. Those traces (A–G in the memo) were the precursor framing; this app's Page 4 carries the refined implementation as 20 flows (F01–F20), each citing edges and REQs by id. Friction lives in the seams between products, not within them — vertical depth is fine, horizontal integration is the gap.",
    bullets: [
      {
        heading: "Trace A — Team onboarding",
        body: "From request to first governed deployment. Mapped to F03 (onboard new tenant team) — fills the pre-provisioning-approval gap via ServiceNow + RHDH + AAP composition.",
        links: [{ label: "F03 trace", route: { name: "page4", flowId: "F03-onboard-new-tenant-team" } }],
      },
      {
        heading: "Trace B — Composite workload deployment",
        body: "Container + VM + external gateway. 9 integration breaks because the systems do not bind into one business service.",
      },
      {
        heading: "Trace C — Production incident with external root cause",
        body: "MTTR compromised when an out-of-cluster cache failure cascades across 5,000+ namespace alerts. Visible in F08 (production incident response).",
        links: [{ label: "F08 trace", route: { name: "page4", flowId: "F08-production-incident-response" } }],
      },
      {
        heading: "Trace G — Algorithmic right-sizing vs declarative state",
        body: "Captured at edge level in this corpus: the turbonomic → ocp edge carries the GitOps imperative-vs-declarative collision as a known_constraint (insight 5.2).",
        links: [{ label: "The collision edge", route: { name: "page3", productId: "turbonomic", edgeId: "e-turbonomic-to-ocp-001" } }],
      },
    ],
    source: "Findings memo §5 / Appendix B",
    links: [
      { label: "All 20 flows", route: { name: "page4" } },
    ],
  },
  {
    id: "framing-missing-primitives",
    group: "framing",
    claim: "4 missing architectural primitives across the incumbent ecosystem",
    body:
      "The 40 friction points distill to four missing primitives. Each is grounded in specific edges, dimensions, or findings in this corpus — open the chips to see where the gap shows up.",
    bullets: [
      {
        heading: "(1) Durable Cross-System Identifier",
        body: "No stable key joins ITSM approvals to cluster telemetry to FinOps records. The ServiceNow ↔ AAP licensing asymmetry (insight 4.1) and the multi-product cost attribution chain (insight 5.4) are the most visible symptoms — neither carries a correlation key forward.",
        links: [
          { label: "ServiceNow edges", route: { name: "page3", productId: "servicenow" } },
          { label: "Cost / FinOps dimension", route: { name: "page2", dimensionId: "cost_finops" } },
        ],
      },
      {
        heading: "(2) Heterogeneous Application Definition — honestly framed",
        body: "Inside the cluster, OpenShift Virtualization unifies containers + VMs as first-class K8s resources (same scheduler, RBAC, Argo CD sync, RHACS admission), and RHDH catalogs heterogeneous entities at the portal layer. The gap appears at the cluster boundary: no product governs a business service spanning K8s workloads AND external systems (gateways, legacy DBs, SaaS APIs) as one entity with shared policy, telemetry, and cost. RHACM's DR scope explicitly ends at the K8s API — insight 2.4 captures this.",
        links: [
          { label: "OpenShift Virtualization", route: { name: "page3", productId: "ocp-virt" } },
          { label: "RHDH (catalog surface)", route: { name: "page3", productId: "rhdh" } },
          { label: "RHACM DR-scope edge", route: { name: "page3", productId: "rhacm", edgeId: "e-rhacm-to-odf-001" } },
        ],
      },
      {
        heading: "(3) Stateful Business Boundary",
        body: "Runtime cannot pause for human decisions. Pre-provisioning approval has zero native products — the dimension is the gap. F03 and F15 show the composed workaround (ServiceNow approval gate → RHDH orchestration → AAP execution).",
        links: [
          { label: "The gap dimension", route: { name: "page2", dimensionId: "pre_provisioning_approval" } },
          { label: "F03 (onboard tenant)", route: { name: "page4", flowId: "F03-onboard-new-tenant-team" } },
        ],
      },
      {
        heading: "(4) Unified Telemetry Correlation Layer",
        body: "Observation lives in isolated tagging schemas. Two-scanner co-existence (Quay Clair + RHACS Scanner — insight 1.3), the documented Observability silos question (structural finding #6: COO vs Instana), and the assembled cost chain (5.4) all show the gap.",
        links: [
          { label: "Instana", route: { name: "page3", productId: "instana" } },
          { label: "Observability silos finding", route: { name: "overview" } },
        ],
      },
    ],
    source: "Findings memo §6 · cross-referenced to graph insights 1.3, 2.4, 4.1, 5.2, 5.4",
    links: [],
  },

  // ===== Group B — Architectural patterns (from product-integration-graph-insights.md summary) =====
  {
    id: "pattern-version-matters",
    group: "pattern",
    claim: "Five recent capabilities the 2026 story depends on",
    body:
      "The Red Hat / IBM ecosystem story in 2026 depends materially on capabilities introduced in the last 12–18 months: Multicluster Global Hub (2024) for RHACS fleet rollup; RHACM 2.16 ArgoCD add-on (March 2026); RHDH 1.9 (ServiceNow without infra changes, multi-instance Quay, multi-cluster Argo CD); Turbonomic OpenShift Virtualization placement (Nov 2025); Kubecost → Turbonomic dollar-value optimization (Dec 2025). Customers on older versions face a meaningfully different reality than the marketing claim.",
    source: "Graph insight summary §1",
    links: [
      { label: "RHACM", route: { name: "page3", productId: "rhacm" } },
      { label: "RHDH", route: { name: "page3", productId: "rhdh" } },
      { label: "Turbonomic", route: { name: "page3", productId: "turbonomic" } },
    ],
  },
  {
    id: "pattern-gitops-collision",
    group: "pattern",
    claim: "GitOps imperative-vs-declarative collision is the single most consequential composition concern",
    body:
      "Turbonomic's imperative API mutations fundamentally conflict with Argo CD's selfHeal reconciliation. Captured as a known_constraint on the turbonomic → ocp edge; visible in any flow that traverses both. Customers must deliberately architect: scope reconciliation, ignore specific fields, or accept that Turbonomic-managed resources are excluded from GitOps.",
    source: "Graph insight 5.2",
    links: [
      { label: "The specific edge", route: { name: "page3", productId: "turbonomic", edgeId: "e-turbonomic-to-ocp-001" } },
    ],
  },
  {
    id: "pattern-servicenow-aap-asymmetry",
    group: "pattern",
    claim: "ServiceNow ↔ AAP integration has a licensing asymmetry",
    body:
      "AAP → ServiceNow (writeback via the ansible.itsm Collection) is free. ServiceNow → AAP (trigger via IntegrationHub Ansible Spoke) requires IntegrationHub Professional or Enterprise tier. Customers commonly assume bidirectional integration is uniformly free or uniformly paid — the reality is direction-specific.",
    source: "Graph insight 4.1",
    links: [
      { label: "AAP edges", route: { name: "page3", productId: "aap" } },
      { label: "ServiceNow edges", route: { name: "page3", productId: "servicenow" } },
    ],
  },
  {
    id: "pattern-servicenow-eda-bypass",
    group: "pattern",
    claim: "ServiceNow → EDA (Nov 2025) bypasses the IntegrationHub tier requirement",
    body:
      "The November 2025 ServiceNow ↔ EDA integration uses ServiceNow's outbound webhook application — a feature that does NOT require IntegrationHub Professional/Enterprise. EDA's ansible.eda.webhook source receives the event and fires AAP playbooks. Lowers the cost gate for event-driven ServiceNow-to-Ansible automation.",
    source: "Graph insight 4.2",
    links: [
      { label: "EDA", route: { name: "page3", productId: "eda" } },
    ],
  },
  {
    id: "pattern-rhdh-catalog-sync",
    group: "pattern",
    claim: "catalog_sync is RHDH-characteristic — plugin-based state reading",
    body:
      "Five of nine RHDH edges in Batch 3 use catalog_sync — distinct from data_aggregation, telemetry_export, and artifact_consumption. Plugins read state from upstream products and surface it on entity pages, with optional control actions overlaid. ServiceNow is the one RHDH edge using control_invocation (active workflow), not catalog_sync.",
    source: "Graph insights 3.1, 3.6",
    links: [
      { label: "RHDH (10 outbound edges)", route: { name: "page3", productId: "rhdh" } },
    ],
  },
  {
    id: "pattern-vault-horizontal",
    group: "pattern",
    claim: "Vault is a horizontal capability — four products consume it",
    body:
      "Terraform, Argo CD, AAP, and RHDH all retrieve secrets from Vault. Production-grade deployment is effectively gated on enterprise secrets management — without an EQ (Vault, AWS Secrets Manager via External Secrets Operator, Azure Key Vault) the same gap reappears across all four products. The graph captures the most material edges; the consumer set is broader still.",
    source: "Graph insights 4.5, 7.1",
    links: [
      { label: "Vault", route: { name: "page3", productId: "vault" } },
    ],
  },
  {
    id: "pattern-openshift-ai-rhdh",
    group: "pattern",
    claim: "OpenShift AI → RHDH direction is unusual and deliberate",
    body:
      "Most RHDH integrations are RHDH-pulls-state. The OpenShift AI Connector inverts that — AI workbenches, Model Registry entries, KServe deployments, and Data Science Pipelines get pushed INTO RHDH's catalog. Red Hat is unifying developer experience for software and AI/ML assets through a single portal. Customers running one without the other miss this unification.",
    source: "Graph insight 3.3",
    links: [
      { label: "The connector edge", route: { name: "page3", productId: "openshift-ai", edgeId: "e-openshift-ai-to-rhdh-001" } },
    ],
  },
  {
    id: "pattern-cost-assembly",
    group: "pattern",
    claim: "Hybrid cost attribution has no single owner — it's an assembled chain",
    body:
      "Prometheus (OCP utilization) → OpenShift Cost Management; cloud cost APIs (AWS, Azure, GCP) → Cost Management; Kubecost → Turbonomic for per-resource dollar context. No product owns end-to-end. Unified FinOps platforms like Apptio and Cloudability have a single-product story; the Red Hat / IBM answer is multi-product composition.",
    source: "Graph insight 5.4",
    links: [
      { label: "Cost / FinOps dimension", route: { name: "page2", dimensionId: "cost_finops" } },
      { label: "OpenShift Cost Management", route: { name: "page3", productId: "cost-mgmt" } },
    ],
  },
  {
    id: "pattern-identity-federation",
    group: "pattern",
    claim: "Identity federation is uniform pattern, per-instance operational overhead",
    body:
      "OCP and RHDH both support broad IDP federation (LDAP, GitHub/GitLab, Google, OIDC, htpasswd, Keystone). The interaction pattern is uniform; the operational reality is per-cluster (OCP) and per-RHDH-instance configuration. RHACM PolicyGenTemplate can distribute consistent OCP IDP config across managed clusters — but the underlying authentication remains per-cluster. Federation is configured, not inherent.",
    source: "Graph insight 7.2",
    links: [
      { label: "OCP", route: { name: "page3", productId: "ocp" } },
      { label: "RHDH", route: { name: "page3", productId: "rhdh" } },
    ],
  },
  {
    id: "pattern-cloud-density",
    group: "pattern",
    claim: "Cloud-provider density creates shared IAM exposure",
    body:
      "AWS as a target appears across 7 edges from 7 catalog products: cluster-api → aws, aap → aws, oadp → aws, odf → aws, terraform → aws, turbonomic → aws, aws → cost-mgmt. Each requires distinct credential scoping. Customers running OpenShift on AWS have IAM exposure across at least 7 products simultaneously — no single product owns the IAM design.",
    source: "Graph insight 7.5",
    links: [
      { label: "AWS (external stub)", route: { name: "page3", productId: "aws" } },
    ],
  },
];
