// ============================================================================================
// COMPETITIVE CAPABILITY MATRIX — Data Source
// ============================================================================================
//
// This file is the single source of truth for competitive capability claims surfaced on Page 6.
//
// Design goals:
//   1. Honest by default. Slots start empty (`unknown` status, no claim text). The view explicitly
//      marks them "Awaiting data" so missing analysis is visible, not hidden.
//   2. Append-only. The source operating_model.json is NEVER edited; competitor capability claims
//      live here and grow as we author them.
//   3. Scope-aware. Each competitor has a declared scope (category + in-scope dimensions);
//      cells where a competitor is out of scope are marked N/A, not empty.
//   4. Deep enough for meaningful comparison. The schema captures mechanism, maturity, evidence,
//      strengths/weaknesses, vs-Red-Hat positioning, commercial terms, and strategic signals —
//      so a filled cell answers "what does this product do for this REQ, how well, and how
//      does it compare to Red Hat / IBM?" beyond a binary verdict.
//
// To fill a cell:
//   1. Find the REQ id (e.g. "REQ-001") below — or add a new entry.
//   2. Add a competitor id (matches the `id` field in COMPETITORS) as the key.
//   3. Set as many fields of the CapabilityClaim as you have evidence for. Fields are optional;
//      partial data still renders.
//
// See TEMPLATE at the bottom of this file for a fully-populated example to copy.
//
// ============================================================================================

// --------------------------------------------------------------------------------------------
// 1. Types
// --------------------------------------------------------------------------------------------

export type ClaimStatus =
  | "native"      // The product solves the REQ directly with its own native construct.
  | "partial"     // Partial coverage; gaps acknowledged.
  | "composed"    // Covered only by composing with another product / external service.
  | "gap"         // Product does not address the REQ today.
  | "unknown";    // Default for empty slots — no analysis on file yet.

export type MechanismType =
  | "operator"          // Kubernetes operator
  | "controller"        // Kubernetes controller (non-operator)
  | "agent"             // Sidecar / DaemonSet / host agent
  | "external_service"  // External SaaS / on-prem service
  | "saas"              // Multi-tenant cloud SaaS
  | "library"           // SDK / library embedded in apps
  | "cli"               // Command-line tool
  | "ui"                // UI-only feature (portal page, admin console)
  | "api"               // Programmatic API
  | "composition"       // Combination of multiple products / mechanisms
  | "other";

export type ProductMaturity =
  | "ga"                // Generally available
  | "tech_preview"      // Tech preview / preview
  | "beta"
  | "alpha"
  | "roadmap"           // Announced; not yet shipping
  | "acquired"          // Acquired but not yet integrated
  | "third_party"       // Via third-party plugin / extension
  | "sunset"            // Being retired
  | "unknown";

export type VsRedHat =
  | "better"            // Clearly better than Red Hat's answer for this REQ
  | "equivalent"        // Functional parity
  | "weaker"            // Clearly weaker than Red Hat's answer
  | "different"         // Different approach; hard to compare directly
  | "not_applicable"    // Comparison doesn't make sense (e.g., the products aren't substitutable)
  | "unknown";

export type Confidence =
  | "high"              // Validated against docs AND customer interview / hands-on test
  | "medium"            // Based on docs only
  | "low"               // Inferred or anecdotal
  | "unknown";

// --------------------------------------------------------------------------------------------
// 2. The deep CapabilityClaim
// --------------------------------------------------------------------------------------------

export interface CapabilityClaim {
  // === Required: coverage assessment ===
  status: ClaimStatus;

  // === Mechanism (HOW the product addresses the REQ) ===
  /** Primary construct/feature name (e.g., "Calm Self-Service Catalog"). */
  mechanism?: string;
  /** Architectural class of the mechanism. */
  mechanism_type?: MechanismType;
  /** E.g., "pull-based eventual-consistency", "push-based synchronous", "webhook-driven". */
  architecture_pattern?: string;

  // === Maturity & versioning ===
  maturity?: ProductMaturity;
  /** E.g., "NCM 5.4+", "Rancher 2.8+". */
  available_from_version?: string;
  /** Notes on version-specific gaps. */
  version_constraints?: string;

  // === Evidence ===
  /** 1-3 sentence narrative shown in compact cell view. */
  evidence?: string;
  /** Multi-paragraph deep analysis shown in the side panel. */
  evidence_detailed?: string;
  /** URLs to public docs, blog posts, marketing pages. */
  public_references?: string[];
  /** Field interview notes, internal artifacts, customer call notes. */
  internal_references?: string[];
  /** Short citation shown at the bottom of the cell ("Nutanix docs §4.2 · 2026-06-08"). */
  source?: string;

  // === Strengths & weaknesses ===
  strengths?: string[];
  weaknesses?: string[];
  /** Known constraints / limitations (mirrors known_constraints semantics on edges). */
  friction_points?: string[];
  /** Other products / services required to make this complete. */
  composition_required?: string[];

  // === Competitive positioning vs Red Hat / IBM ===
  vs_redhat?: VsRedHat;
  /** One-line statement of what makes this distinctly different (good or bad). */
  key_differentiator?: string;
  /** What this product would need to add to match Red Hat / IBM. */
  gap_to_close?: string;

  // === Commercial ===
  /** E.g., "Per-cluster, Enterprise tier". */
  licensing_model?: string;
  /** Tier of the product where this capability becomes available. */
  tier_required?: string;
  /** Pricing comparison gotchas, bundling, hidden costs. */
  commercial_notes?: string;

  // === Strategic signals ===
  /** Stated roadmap intent (vendor announcements, RFEs). */
  roadmap_signal?: string;
  /** Real-world adoption observations (reference customer count, deployment data). */
  adoption_signal?: string;

  // === Authoring metadata ===
  authored_by?: string;
  /** ISO date (e.g., "2026-06-08"). */
  authored_date?: string;
  confidence?: Confidence;
}

// --------------------------------------------------------------------------------------------
// 3. Competitor categories
// --------------------------------------------------------------------------------------------

export type CompetitorCategory =
  | "platform_fleet"      // vs OpenShift + RHACM
  | "developer_portal"    // vs RHDH
  | "security"            // vs RHACS
  | "registry"            // vs Quay + RHTAS
  | "observability"       // vs Instana
  | "cost_optimization"   // vs Turbonomic + Cost Mgmt
  | "ai_platform"         // vs OpenShift AI
  | "iac"                 // vs Terraform + Cluster API
  | "secrets"             // vs Vault
  | "itsm_automation";    // vs AAP + ServiceNow integration

export interface CompetitorCategoryMeta {
  id: CompetitorCategory;
  label: string;
  /** Plain-language description shown above the matrix when this category is selected. */
  description: string;
  /** Red Hat / IBM products this category contends against (node_ids in the graph). */
  contends_with: string[];
}

export const COMPETITOR_CATEGORIES: CompetitorCategoryMeta[] = [
  {
    id: "platform_fleet",
    label: "Platform & fleet management",
    description:
      "Kubernetes runtime, cluster lifecycle, and fleet control. Compares against OpenShift + RHACM. Nutanix NKP, Rancher, Tanzu, Anthos, EKS-A, AKS-Arc.",
    contends_with: ["ocp", "rhacm"],
  },
  {
    id: "developer_portal",
    label: "Developer portal / IDP",
    description:
      "Internal developer platform — catalog, golden paths, day-2 actions. Compares against RHDH. Backstage-DIY, Cortex, Port. Nutanix NCM plays as the engine BEHIND any portal in this category.",
    contends_with: ["rhdh"],
  },
  {
    id: "security",
    label: "Security & posture",
    description:
      "Admission, runtime, vulnerability scanning, compliance posture. Compares against RHACS. Snyk, Sysdig Secure, Aqua, Wiz, Prisma Cloud.",
    contends_with: ["rhacs"],
  },
  {
    id: "registry",
    label: "Registry & supply chain",
    description:
      "Container image registry, CVE scanning, signing. Compares against Quay + RHTAS. Harbor, JFrog, GitHub Container Registry, Sigstore (standalone).",
    contends_with: ["quay", "rhtas"],
  },
  {
    id: "observability",
    label: "Observability & APM",
    description:
      "Application + infrastructure observability, traces, logs, metrics, alerting. Compares against Instana. Datadog, Dynatrace, New Relic, Honeycomb, Grafana Cloud.",
    contends_with: ["instana"],
  },
  {
    id: "cost_optimization",
    label: "Cost & resource optimization",
    description:
      "Cost visibility, attribution, automated rightsizing, recommendations. Compares against Turbonomic + OpenShift Cost Management. Cast AI, Kubecost (standalone), Spot.io, Aria Operations, Apptio Cloudability.",
    contends_with: ["turbonomic", "cost-mgmt"],
  },
  {
    id: "ai_platform",
    label: "AI/ML platform",
    description:
      "Notebook, training, model registry, inference serving. Compares against OpenShift AI. AWS SageMaker, Google Vertex AI, Databricks, Anyscale.",
    contends_with: ["openshift-ai"],
  },
  {
    id: "iac",
    label: "Infrastructure-as-Code",
    description:
      "Declarative cloud + on-prem infrastructure provisioning. Compares against Terraform + Cluster API. Pulumi, OpenTofu, Crossplane.",
    contends_with: ["terraform", "cluster-api"],
  },
  {
    id: "secrets",
    label: "Secrets & identity",
    description:
      "Centralized secret storage + injection. Compares against HashiCorp Vault. AWS Secrets Manager, Azure Key Vault, Infisical, External Secrets Operator.",
    contends_with: ["vault"],
  },
  {
    id: "itsm_automation",
    label: "ITSM & automation bridges",
    description:
      "External ITSM systems and the imperative-automation bridge connecting them to clusters. Compares against AAP + ServiceNow integration. Jira Service Management, Freshservice, BMC Helix.",
    contends_with: ["aap", "servicenow"],
  },
];

// --------------------------------------------------------------------------------------------
// 4. Competitors
// --------------------------------------------------------------------------------------------

export interface Competitor {
  id: string;
  name: string;
  vendor: string;
  category: CompetitorCategory;
  /** 1-line scope description shown in the column header and as the NA reason. */
  scope: string;
  /** Long-form scope explanation shown on hover / in the side panel. */
  scopeNote?: string;
  /** Dimensions this competitor is in scope for. If undefined → broad scope across all dimensions. */
  inScopeDimensions?: string[];
  /** Optional: which Red Hat product node_ids this competitor primarily contends with. */
  primarily_contends_with?: string[];
}

// All operating-model dimensions (used for the broader competitors).
const ALL_OM_DIMENSIONS = [
  "Self-service",
  "Infra-as-product",
  "Lifecycle",
  "Hybrid Orchestration",
  "Event-driven",
  "Cost / FinOps",
  "AIOps & Capacity",
  "Policy & RBAC",
  "Pre-provisioning approval",
];

// Substrate-touching dimensions (used for runtime / fleet products).
const SUBSTRATE_DIMENSIONS = ["Hybrid Orchestration", "Infra-as-product", "Lifecycle"];

export const COMPETITORS: Competitor[] = [
  // ===== Platform / fleet management =====
  {
    id: "ncm",
    name: "Nutanix NCM",
    vendor: "Nutanix",
    category: "developer_portal", // NCM is the workflow/governance engine behind the portal
    scope: "Operating-model layer · Governance pillar",
    scopeNote:
      "NCM plays in platform operations / operating-model layer. It is the engine behind any customer-preferred Developer Control & Delivery surface — it does not replace RHDH as a portal, but it owns the workflow / governance / approval engine that sits beneath the portal. Scope covers what RHDH does in the operating-model layer and what RHACM contributes for governance (NOT fleet control — that's NKP).",
    inScopeDimensions: ALL_OM_DIMENSIONS,
    primarily_contends_with: ["rhdh", "rhacm"],
  },
  {
    id: "nkp",
    name: "Nutanix NKP",
    vendor: "Nutanix",
    category: "platform_fleet",
    scope: "Resource plane · Platform runtime",
    scopeNote:
      "NKP owns the Kubernetes runtime (substitute for OCP at the runtime layer) and the resource-plane / fleet control of clusters (substitute for RHACM's fleet role). NKP is the substrate; it is not the operating-model engine (that's NCM).",
    inScopeDimensions: SUBSTRATE_DIMENSIONS,
    primarily_contends_with: ["ocp", "rhacm"],
  },
  {
    id: "rancher",
    name: "SUSE Rancher",
    vendor: "SUSE",
    category: "platform_fleet",
    scope: "Multi-cluster management & K8s runtime (RKE2 / K3s)",
    scopeNote:
      "Rancher provides multi-cluster management, lifecycle (provisioning + upgrade), policy distribution (via Fleet), and a built-in Kubernetes runtime (RKE2 for downstream / K3s for edge). Competes against OpenShift's runtime + RHACM's fleet control.",
    inScopeDimensions: SUBSTRATE_DIMENSIONS,
    primarily_contends_with: ["ocp", "rhacm"],
  },
  {
    id: "tanzu",
    name: "VMware Tanzu Platform",
    vendor: "Broadcom (VMware)",
    category: "platform_fleet",
    scope: "Kubernetes platform & multi-cluster (Tanzu Mission Control)",
    scopeNote:
      "Tanzu Platform includes TKGS / TKGI runtimes plus Tanzu Mission Control for fleet management. Pivotal to vSphere-anchored shops.",
    inScopeDimensions: SUBSTRATE_DIMENSIONS,
    primarily_contends_with: ["ocp", "rhacm"],
  },
  {
    id: "anthos",
    name: "Google Anthos / GKE Fleet",
    vendor: "Google Cloud",
    category: "platform_fleet",
    scope: "GKE + fleet attach for hybrid",
    scopeNote:
      "GKE Fleet Manager + Anthos Config Management + Connect Gateway. Hybrid-cloud K8s management anchored on Google Cloud.",
    inScopeDimensions: SUBSTRATE_DIMENSIONS,
    primarily_contends_with: ["ocp", "rhacm"],
  },
  {
    id: "eks_anywhere",
    name: "AWS EKS + EKS Anywhere",
    vendor: "AWS",
    category: "platform_fleet",
    scope: "EKS managed clusters + on-prem variant",
    scopeNote:
      "EKS-A brings the EKS distribution on-premises; combined with EKS Fleet Manager for multi-region governance. Anchored on AWS IAM and Marketplace.",
    inScopeDimensions: SUBSTRATE_DIMENSIONS,
    primarily_contends_with: ["ocp", "rhacm"],
  },
  {
    id: "aks_arc",
    name: "Azure AKS + Arc",
    vendor: "Microsoft",
    category: "platform_fleet",
    scope: "AKS managed clusters + Azure Arc for hybrid",
    scopeNote:
      "Azure Arc-enabled Kubernetes brings non-AKS clusters into Azure's management plane (policy, monitoring, GitOps via Flux). Strong in Azure-anchored hybrid.",
    inScopeDimensions: SUBSTRATE_DIMENSIONS,
    primarily_contends_with: ["ocp", "rhacm"],
  },

  // ===== Developer portal / IDP =====
  {
    id: "backstage_diy",
    name: "Backstage (DIY)",
    vendor: "CNCF (Spotify origin)",
    category: "developer_portal",
    scope: "Open-source IDP framework",
    scopeNote:
      "The upstream Backstage project, self-hosted, self-maintained. Customers run their own scaffolder, write their own plugins, manage their own Software Catalog. Compares against RHDH at framework level but lacks Red Hat productization, Verified Plug-in Catalog, and dynamic plug-in mechanism.",
    inScopeDimensions: ALL_OM_DIMENSIONS,
    primarily_contends_with: ["rhdh"],
  },
  {
    id: "cortex",
    name: "Cortex",
    vendor: "Cortex (cortex.io)",
    category: "developer_portal",
    scope: "SaaS IDP with strong scorecard model",
    scopeNote:
      "SaaS IDP with focus on Engineering Excellence Scorecards (production readiness, security posture, ownership) and service catalog. Higher-level abstraction than Backstage; less catalog-extensibility.",
    inScopeDimensions: ALL_OM_DIMENSIONS,
    primarily_contends_with: ["rhdh"],
  },
  {
    id: "port",
    name: "Port",
    vendor: "Port Labs",
    category: "developer_portal",
    scope: "SaaS IDP with strong data model",
    scopeNote:
      "SaaS IDP with declarative blueprints describing entities and relations. Strong in self-service action flows and bulk admin. Less code-centric than Backstage.",
    inScopeDimensions: ALL_OM_DIMENSIONS,
    primarily_contends_with: ["rhdh"],
  },

  // ===== Security =====
  {
    id: "snyk",
    name: "Snyk",
    vendor: "Snyk",
    category: "security",
    scope: "Developer-centric SAST + SCA + container + IaC scanning",
    scopeNote:
      "Pure SaaS, developer-tool integration first (IDE, GitHub PR checks). Stronger in pre-merge / dev-loop scanning; weaker in admission + runtime posture compared to RHACS.",
    inScopeDimensions: ["Policy & RBAC", "Lifecycle"],
    primarily_contends_with: ["rhacs"],
  },
  {
    id: "sysdig_secure",
    name: "Sysdig Secure",
    vendor: "Sysdig",
    category: "security",
    scope: "Runtime threat detection + posture (Falco-based)",
    scopeNote:
      "Falco-based runtime detection; CNAPP posture and vulnerability management. Strong on runtime + cloud posture; less integrated with admission policy distribution than RHACS.",
    inScopeDimensions: ["Policy & RBAC", "AIOps & Capacity"],
    primarily_contends_with: ["rhacs"],
  },
  {
    id: "aqua",
    name: "Aqua Security",
    vendor: "Aqua Security",
    category: "security",
    scope: "Full-stack container + cloud security platform",
    scopeNote:
      "End-to-end container security platform: image scanning, runtime, posture, supply chain. Mature on-prem story. Comparable scope to RHACS; less native OpenShift integration.",
    inScopeDimensions: ["Policy & RBAC", "Lifecycle"],
    primarily_contends_with: ["rhacs"],
  },
  {
    id: "wiz",
    name: "Wiz",
    vendor: "Wiz",
    category: "security",
    scope: "Agentless cloud + Kubernetes security graph",
    scopeNote:
      "Agentless cloud-native security via snapshot scanning + graph correlation. Very strong on cloud posture / attack path analysis; lighter on runtime + admission policy enforcement.",
    inScopeDimensions: ["Policy & RBAC"],
    primarily_contends_with: ["rhacs"],
  },
  {
    id: "prisma_cloud",
    name: "Prisma Cloud",
    vendor: "Palo Alto Networks",
    category: "security",
    scope: "CNAPP — cloud + Kubernetes + supply chain",
    scopeNote:
      "Broad CNAPP from Palo Alto: posture, runtime, supply chain, IaC. Comparable scope to RHACS; commonly chosen in Palo-Alto-anchored shops.",
    inScopeDimensions: ["Policy & RBAC", "Lifecycle"],
    primarily_contends_with: ["rhacs"],
  },

  // ===== Registry & supply chain =====
  {
    id: "harbor",
    name: "Harbor",
    vendor: "CNCF",
    category: "registry",
    scope: "Open-source OCI registry with Clair / Trivy + Notary",
    scopeNote:
      "Mature CNCF registry. Self-hosted, free, broadly used. Compares against Quay's core registry features; less commercial support and weaker integration with Sigstore / SLSA story than Quay + RHTAS.",
    inScopeDimensions: ["Lifecycle"],
    primarily_contends_with: ["quay"],
  },
  {
    id: "jfrog",
    name: "JFrog Artifactory",
    vendor: "JFrog",
    category: "registry",
    scope: "Universal artifact registry (OCI + Maven + npm + …)",
    scopeNote:
      "Universal artifact repository — OCI is one of many types. Strong supply chain story via JFrog Xray. Heavier commercial license; broader than container registry alone.",
    inScopeDimensions: ["Lifecycle"],
    primarily_contends_with: ["quay"],
  },
  {
    id: "ghcr",
    name: "GitHub Container Registry",
    vendor: "GitHub (Microsoft)",
    category: "registry",
    scope: "OCI registry tied to GitHub repositories",
    scopeNote:
      "Tightly coupled to GitHub. Strong for source-coupled workflows; weaker for standalone enterprise registries.",
    inScopeDimensions: ["Lifecycle"],
    primarily_contends_with: ["quay"],
  },
  {
    id: "sigstore_standalone",
    name: "Sigstore (standalone)",
    vendor: "OpenSSF / community",
    category: "registry",
    scope: "Open-source signing / transparency log",
    scopeNote:
      "Direct use of Sigstore (Fulcio + Rekor + Cosign) without Red Hat productization (RHTAS). Lower cost, more operational burden.",
    inScopeDimensions: ["Lifecycle"],
    primarily_contends_with: ["rhtas"],
  },

  // ===== Observability & APM =====
  {
    id: "datadog",
    name: "Datadog",
    vendor: "Datadog",
    category: "observability",
    scope: "SaaS unified observability + security + cost",
    scopeNote:
      "SaaS-first unified observability platform. Strong APM, infra, logs, RUM. Pricing model favors broad adoption; cost growth concern at scale. Compares directly to Instana.",
    inScopeDimensions: ["AIOps & Capacity", "Cost / FinOps"],
    primarily_contends_with: ["instana"],
  },
  {
    id: "dynatrace",
    name: "Dynatrace",
    vendor: "Dynatrace",
    category: "observability",
    scope: "AI-driven full-stack observability",
    scopeNote:
      "Single-agent (OneAgent) full-stack APM with strong AI causal analysis. Enterprise heavyweight; mature on-prem story.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["instana"],
  },
  {
    id: "newrelic",
    name: "New Relic",
    vendor: "New Relic",
    category: "observability",
    scope: "Full-stack observability with usage-based pricing",
    scopeNote:
      "Usage-based (user + data ingest) pricing post-2020 redesign. Strong for application telemetry; broader integration footprint than Instana in some segments.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["instana"],
  },
  {
    id: "honeycomb",
    name: "Honeycomb",
    vendor: "Honeycomb",
    category: "observability",
    scope: "Event-based observability for high-cardinality data",
    scopeNote:
      "Specialized for high-cardinality, exploratory debugging. Strong for engineering teams comfortable with structured event data; narrower scope than traditional APM.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["instana"],
  },
  {
    id: "grafana_cloud",
    name: "Grafana Cloud",
    vendor: "Grafana Labs",
    category: "observability",
    scope: "Grafana + Loki + Tempo + Mimir as SaaS",
    scopeNote:
      "Open-source-anchored observability stack as SaaS. Strong dashboards + flexibility; lighter native APM than Dynatrace/Datadog/Instana.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["instana"],
  },

  // ===== Cost & resource optimization =====
  {
    id: "cast_ai",
    name: "Cast AI",
    vendor: "Cast AI",
    category: "cost_optimization",
    scope: "Automated Kubernetes cost optimization + spot autoscaling",
    scopeNote:
      "Autonomous Kubernetes cost optimization — spot management, autoscaling, rightsizing. Strong on automated execution; weaker on broader IT cost governance compared to Turbonomic.",
    inScopeDimensions: ["Cost / FinOps", "AIOps & Capacity"],
    primarily_contends_with: ["turbonomic"],
  },
  {
    id: "kubecost_standalone",
    name: "Kubecost (standalone)",
    vendor: "IBM (Kubecost.com)",
    category: "cost_optimization",
    scope: "Kubernetes cost monitoring + rightsizing",
    scopeNote:
      "Direct use of Kubecost (now IBM-owned) without Turbonomic integration. Strong visibility, limited automated action.",
    inScopeDimensions: ["Cost / FinOps"],
    primarily_contends_with: ["cost-mgmt"],
  },
  {
    id: "spot_io",
    name: "Spot.io (NetApp)",
    vendor: "NetApp",
    category: "cost_optimization",
    scope: "Spot instance + autoscaling optimization",
    scopeNote:
      "Spot/Preemptible instance optimization across cloud providers. Strong in compute cost arbitrage; less broad than Turbonomic for non-cloud workloads.",
    inScopeDimensions: ["Cost / FinOps", "AIOps & Capacity"],
    primarily_contends_with: ["turbonomic"],
  },
  {
    id: "aria_operations",
    name: "VMware Aria Operations",
    vendor: "Broadcom (VMware)",
    category: "cost_optimization",
    scope: "VMware-native capacity + cost analytics",
    scopeNote:
      "Strong on vSphere/Tanzu workload analytics; the canonical capacity tool in VMware shops.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["turbonomic"],
  },
  {
    id: "cloudability",
    name: "Apptio Cloudability",
    vendor: "IBM (Apptio)",
    category: "cost_optimization",
    scope: "Unified FinOps platform across multi-cloud",
    scopeNote:
      "Enterprise FinOps platform with chargeback/showback, budget management, recommendations. Stronger unified hybrid cost story than the OpenShift Cost Management chain.",
    inScopeDimensions: ["Cost / FinOps"],
    primarily_contends_with: ["cost-mgmt"],
  },

  // ===== AI/ML platform =====
  {
    id: "sagemaker",
    name: "AWS SageMaker",
    vendor: "AWS",
    category: "ai_platform",
    scope: "Managed ML platform on AWS",
    scopeNote:
      "Most mature managed ML platform — notebooks, training, registry, inference. AWS-anchored. Compares against OpenShift AI for cloud-native ML workloads.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["openshift-ai"],
  },
  {
    id: "vertex_ai",
    name: "Google Vertex AI",
    vendor: "Google Cloud",
    category: "ai_platform",
    scope: "Managed ML platform on Google Cloud",
    scopeNote:
      "Google's unified ML platform with strong tie to Google's foundation models. Vertex Pipelines, Model Registry, Feature Store.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["openshift-ai"],
  },
  {
    id: "databricks",
    name: "Databricks",
    vendor: "Databricks",
    category: "ai_platform",
    scope: "Unified data + ML platform",
    scopeNote:
      "Lakehouse + ML in one platform. Strong for data-anchored ML workflows; less Kubernetes-native than OpenShift AI / Anyscale.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["openshift-ai"],
  },
  {
    id: "anyscale",
    name: "Anyscale (Ray)",
    vendor: "Anyscale",
    category: "ai_platform",
    scope: "Ray-native distributed compute for ML",
    scopeNote:
      "Managed Ray for distributed training and inference. Strong for distributed Python workloads; narrower than full MLOps platforms.",
    inScopeDimensions: ["AIOps & Capacity"],
    primarily_contends_with: ["openshift-ai"],
  },

  // ===== IaC =====
  {
    id: "pulumi",
    name: "Pulumi",
    vendor: "Pulumi",
    category: "iac",
    scope: "IaC in general-purpose languages (TS, Python, Go)",
    scopeNote:
      "IaC in real programming languages instead of HCL. Strong developer experience; less ubiquitous than Terraform.",
    inScopeDimensions: ["Infra-as-product", "Lifecycle"],
    primarily_contends_with: ["terraform"],
  },
  {
    id: "opentofu",
    name: "OpenTofu",
    vendor: "Linux Foundation",
    category: "iac",
    scope: "OSS Terraform fork (post-BSL)",
    scopeNote:
      "Community fork of Terraform after BSL relicensing. Drop-in replacement for license-neutral organizations.",
    inScopeDimensions: ["Infra-as-product", "Lifecycle"],
    primarily_contends_with: ["terraform"],
  },
  {
    id: "crossplane",
    name: "Crossplane",
    vendor: "CNCF (Upbound origin)",
    category: "iac",
    scope: "Kubernetes-native control plane for cloud + services",
    scopeNote:
      "Kubernetes-native control plane — manage cloud infrastructure via K8s CRDs and reconciliation loops. Strong for K8s-anchored teams; smaller provider ecosystem than Terraform.",
    inScopeDimensions: ["Infra-as-product", "Lifecycle"],
    primarily_contends_with: ["terraform", "cluster-api"],
  },

  // ===== Secrets =====
  {
    id: "aws_secrets_manager",
    name: "AWS Secrets Manager",
    vendor: "AWS",
    category: "secrets",
    scope: "Managed secret store on AWS",
    scopeNote:
      "AWS-native secret store with KMS integration. Strong for AWS-anchored shops; less hybrid-cloud than Vault.",
    inScopeDimensions: ["Policy & RBAC"],
    primarily_contends_with: ["vault"],
  },
  {
    id: "azure_key_vault",
    name: "Azure Key Vault",
    vendor: "Microsoft",
    category: "secrets",
    scope: "Managed secret + key + certificate store on Azure",
    scopeNote:
      "Azure-native secret + key + cert store. Strong for Azure-anchored shops.",
    inScopeDimensions: ["Policy & RBAC"],
    primarily_contends_with: ["vault"],
  },
  {
    id: "infisical",
    name: "Infisical",
    vendor: "Infisical",
    category: "secrets",
    scope: "Open-source secret manager with developer focus",
    scopeNote:
      "Open-source secret manager with strong developer ergonomics. Newer entrant; smaller install base.",
    inScopeDimensions: ["Policy & RBAC"],
    primarily_contends_with: ["vault"],
  },
  {
    id: "external_secrets_operator",
    name: "External Secrets Operator",
    vendor: "CNCF (community)",
    category: "secrets",
    scope: "K8s operator that mirrors external secrets into K8s Secrets",
    scopeNote:
      "Not a secret store itself — bridges external stores (Vault, AWS SM, Azure KV) into K8s Secrets. Often used together with cloud-native stores as a Vault alternative path.",
    inScopeDimensions: ["Policy & RBAC"],
    primarily_contends_with: ["vault"],
  },

  // ===== ITSM / automation =====
  {
    id: "jira_sm",
    name: "Jira Service Management",
    vendor: "Atlassian",
    category: "itsm_automation",
    scope: "ITSM tied to the Atlassian stack",
    scopeNote:
      "Common in Atlassian-anchored organizations; weaker enterprise-grade approval flows than ServiceNow.",
    inScopeDimensions: ["Pre-provisioning approval", "Policy & RBAC"],
    primarily_contends_with: ["servicenow"],
  },
  {
    id: "freshservice",
    name: "Freshservice",
    vendor: "Freshworks",
    category: "itsm_automation",
    scope: "Mid-market ITSM with strong UX",
    scopeNote:
      "Strong UX, mid-market sweet spot; smaller integration surface area than ServiceNow.",
    inScopeDimensions: ["Pre-provisioning approval"],
    primarily_contends_with: ["servicenow"],
  },
  {
    id: "bmc_helix",
    name: "BMC Helix ITSM",
    vendor: "BMC",
    category: "itsm_automation",
    scope: "Enterprise ITSM + workflow",
    scopeNote:
      "Enterprise-grade ITSM; strong in traditional IT operations. Comparable to ServiceNow for many use cases.",
    inScopeDimensions: ["Pre-provisioning approval"],
    primarily_contends_with: ["servicenow"],
  },
];

// --------------------------------------------------------------------------------------------
// 5. Helpers
// --------------------------------------------------------------------------------------------

/** Whether a competitor is in-scope for a given REQ dimension. */
export function isInScope(competitor: Competitor, dimension: string | undefined): boolean {
  if (!competitor.inScopeDimensions || competitor.inScopeDimensions.length === 0) return true;
  if (!dimension) return false;
  return competitor.inScopeDimensions.includes(dimension);
}

export function competitorById(id: string): Competitor | undefined {
  return COMPETITORS.find((c) => c.id === id);
}

export function competitorsByCategory(category: CompetitorCategory): Competitor[] {
  return COMPETITORS.filter((c) => c.category === category);
}

// --------------------------------------------------------------------------------------------
// 6. Status display metadata
// --------------------------------------------------------------------------------------------

export const STATUS_META: Record<ClaimStatus, { label: string; symbol: string }> = {
  native: { label: "Native", symbol: "✓" },
  partial: { label: "Partial", symbol: "~" },
  composed: { label: "Via composition", symbol: "+" },
  gap: { label: "Gap", symbol: "—" },
  unknown: { label: "Awaiting data", symbol: "?" },
};

export const VS_REDHAT_LABEL: Record<VsRedHat, string> = {
  better: "Better than Red Hat / IBM",
  equivalent: "Equivalent",
  weaker: "Weaker than Red Hat / IBM",
  different: "Different approach",
  not_applicable: "Not directly comparable",
  unknown: "Unknown",
};

export const MATURITY_LABEL: Record<ProductMaturity, string> = {
  ga: "GA",
  tech_preview: "Tech Preview",
  beta: "Beta",
  alpha: "Alpha",
  roadmap: "Roadmap",
  acquired: "Acquired (not integrated)",
  third_party: "Third-party plugin",
  sunset: "Sunset",
  unknown: "Unknown",
};

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  high: "High — validated against docs + customer / hands-on",
  medium: "Medium — based on docs",
  low: "Low — inferred or anecdotal",
  unknown: "Unknown",
};

// --------------------------------------------------------------------------------------------
// 7. CAPABILITY CLAIMS — fill these in over time
// --------------------------------------------------------------------------------------------
//
// Empty by default. The matrix view will show "Awaiting data" for every cell where a competitor
// is in scope but no entry exists below.
//
// Structure: CAPABILITY_CLAIMS[reqId][competitorId] = CapabilityClaim
//
// See the TEMPLATE block below for a fully-populated example to copy.

export const CAPABILITY_CLAIMS: Record<string, Record<string, CapabilityClaim>> = {
  // === SELF-SERVICE REQs (REQ-001 .. REQ-006, REQ-007 .. REQ-011, REQ-021) ===
  // Add entries here as analysis lands.

  // === INFRA-AS-PRODUCT REQs (REQ-012, REQ-013, REQ-014-C/-VM, REQ-015-C/-VM, REQ-041, etc.) ===

  // === HYBRID ORCHESTRATION REQs ===

  // === LIFECYCLE REQs ===

  // === POLICY & RBAC REQs ===

  // === EVENT-DRIVEN REQs ===

  // === COST / FINOPS REQs ===

  // === AIOPS & CAPACITY REQs ===

  // === PRE-PROVISIONING APPROVAL REQs (REQ-023-C, REQ-023-VM) ===
};

// --------------------------------------------------------------------------------------------
// 8. TEMPLATE — copy + adapt this block for any new claim
// --------------------------------------------------------------------------------------------
/*
"REQ-001": {
  // For each competitor id, one CapabilityClaim. Multiple competitors per REQ is fine.
  ncm: {
    status: "partial",                            // native | partial | composed | gap | unknown

    // === Mechanism ===
    mechanism: "Calm Self-Service Catalog (NCM Calm)",
    mechanism_type: "ui",                         // operator | controller | agent | external_service | saas | library | cli | ui | api | composition | other
    architecture_pattern: "UI-driven Blueprint instantiation invokes downstream provisioners",

    // === Maturity & versioning ===
    maturity: "ga",                               // ga | tech_preview | beta | alpha | roadmap | acquired | third_party | sunset | unknown
    available_from_version: "NCM 5.x",
    version_constraints: "Self-service catalog requires Calm; NCM Starter editions exclude Calm.",

    // === Evidence ===
    evidence: "NCM Calm exposes a catalog of pre-approved Blueprints to end users; users instantiate them with parameter overrides. Comparable to RHDH's Software Catalog at the consumption layer.",
    evidence_detailed: "[Multi-paragraph deep dive]",
    public_references: [
      "https://portal.nutanix.com/page/documents/details?targetId=Nutanix-Calm-Admin-Operations-Guide",
    ],
    internal_references: [
      "Field interview: Customer X (2026-04-22)",
    ],
    source: "Nutanix Calm docs §4.2 · 2026-06-08",

    // === Strengths & weaknesses ===
    strengths: [
      "Mature self-service catalog with project-based scoping.",
      "Tight integration with Nutanix substrate APIs.",
    ],
    weaknesses: [
      "Calm UX is operator-centric, not developer-centric.",
      "No Backstage-style entity model for software services.",
    ],
    friction_points: [
      "Blueprint authoring requires Calm DSL knowledge.",
    ],
    composition_required: [
      "Nutanix Prism Central as control plane.",
    ],

    // === Competitive positioning vs Red Hat ===
    vs_redhat: "different",                       // better | equivalent | weaker | different | not_applicable | unknown
    key_differentiator: "Calm is substrate-oriented; RHDH is workflow + plugin-oriented.",
    gap_to_close: "Catalog entity model + plugin ecosystem comparable to Backstage's.",

    // === Commercial ===
    licensing_model: "Per-VM / per-vCPU; Calm included in NCM Pro+",
    tier_required: "NCM Pro",
    commercial_notes: "NCM Starter does not include Calm; customers need Pro upgrade.",

    // === Strategic signals ===
    roadmap_signal: "Nutanix .NEXT 2026 announced expanded self-service catalog scope.",
    adoption_signal: "3 of 10 reference customers actively use Calm for developer self-service.",

    // === Authoring metadata ===
    authored_by: "Kandarp Thakar",
    authored_date: "2026-06-08",
    confidence: "medium",                         // high | medium | low | unknown
  },
},
*/
