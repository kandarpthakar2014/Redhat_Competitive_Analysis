// ============================================================================================
// Structured product descriptions — 4-section "What / Problem / Mechanism / Value" per product
// Sourced from the build1-product-*.md data sheets and foundational-doc-2 mechanism breakdowns.
//
// Page 3 renders these as the lead block (above strategic context) so SVPs see what a product
// is + what it solves + how it works + what it delivers — before any positioning or membership.
// ============================================================================================

export interface ProductDescription {
  product_id: string;
  what_it_is: string;        // 1-2 sentence elevator pitch
  problem_it_solves: string; // why does this product exist?
  mechanism: string;         // how does it work structurally?
  value: string;             // what does it deliver in practice?
  data_sheet_ref?: string;   // pointer to the source md file
}

export const PRODUCT_DESCRIPTIONS: Record<string, ProductDescription> = {
  rhdh: {
    product_id: "rhdh",
    what_it_is:
      "Red Hat's commercial distribution of Backstage — a developer portal that aggregates and exposes platform capabilities through a centralized catalog, software templates, docs-as-code, and a plugin system.",
    problem_it_solves:
      "The Kubernetes API is hostile to developers. Devs face massive cognitive load switching between Git, CI/CD, monitoring, and infrastructure tools. Onboarding new teams takes weeks because no single surface aggregates the platform's capabilities into an opinionated developer experience.",
    mechanism:
      "RHDH acts as an aggregation + execution facade. Software Templates scaffold Golden Paths that auto-provision Git repositories and base manifests with corporate security libraries. The Software Catalog inventories services, owners, APIs, and dependencies. Plugins (Argo CD, Tekton, Kubernetes, RHACS, ServiceNow) surface upstream state on entity pages.",
    value:
      "Standardizes corporate security libraries and reduces team onboarding from weeks to minutes. RHDH owns 10 REQs in the catalog — most of any single product. But it possesses zero native multi-stage business or financial approval state logic, forcing organizations to wire it to external ITSM. Backstage is UI, not a state machine.",
    data_sheet_ref: "build1-product-developer-hub.md",
  },

  rhacm: {
    product_id: "rhacm",
    what_it_is:
      "Multi-cluster management overlay for OpenShift — fleet provisioning, policy distribution + reporting, multicluster observability rollup, and DR orchestration across the cluster fleet.",
    problem_it_solves:
      "Native etcd raft consensus cannot tolerate high-latency WAN links — single OCP clusters are operationally myopic. Customers running 50+ clusters across regions need fleet-scale visibility, policy uniformity, and coordinated cluster lifecycle that single-cluster tooling cannot provide.",
    mechanism:
      "Asynchronous Hub-and-Spoke management overlay using klusterlet pull-based agents. The Hub never requires direct push connectivity to managed clusters — work items are pulled, state reports flow back via the same agent. Provisioning uses Cluster API providers (CAPA, CAPV, CAPX for Nutanix). Policies distributed via PolicyGenTemplate.",
    value:
      "Platform teams guarantee 100% policy uniformity across 3,500-cluster scale telco reference designs. Auditor demands for global compliance state are satisfied via Multicluster Global Hub (2024). DR scope ends at the K8s cluster boundary by design — external traffic routing (F5, Route53, GSLB) requires AAP bridging.",
    data_sheet_ref: "build1-sample-template-rhacm.md",
  },

  rhacs: {
    product_id: "rhacs",
    what_it_is:
      "Container-runtime security platform — admission-time policy enforcement, runtime threat detection, network topology visualization, vulnerability management, and compliance posture reporting.",
    problem_it_solves:
      "Native container engines execute any valid OCI image but cannot inspect real-time process execution inside pods, nor can they graphically map network traffic paths. Kubernetes treats network rules as YAML — human auditing of complex environments is nearly impossible.",
    mechanism:
      "Deploys low-overhead kernel-level eBPF probes across the host infrastructure to monitor system call activity. Dynamically maps live L3/L4 traffic into an interactive application topology graph. Admission webhook enforces content-based constraints (image policy, privileged level). Multicluster Global Hub (2024) federates posture across the fleet.",
    value:
      "SecOps visually validates micro-segmentation, mathematically proves network isolation to auditors, and actively kills anomalous runtime processes (e.g. rogue shell spawns) at the kernel tier. Scope: container runtime + admission only. Out of scope: business approval, cost, heterogeneous (VM + external) workload security — those need the operating-model layer.",
    data_sheet_ref: "build1-product-rhacs.md",
  },

  "ocp-virt": {
    product_id: "ocp-virt",
    what_it_is:
      "OpenShift Virtualization (KubeVirt) — bare-metal hypervisor encapsulated inside Kubernetes pods. Runs full VM workloads on OCP nodes alongside containers under one scheduler.",
    problem_it_solves:
      "Standard Kubernetes schedulers only understand Linux cgroups and container namespaces; they cannot execute legacy monolithic operating systems or interface directly with hardware hypervisors. Customers migrating off VMware need a path that keeps VMs running on the same hardware as their container workloads.",
    mechanism:
      "Encapsulates a full KVM hypervisor inside a standard Kubernetes pod via KubeVirt. Translates native Kubernetes API calls and persistent volume claims into libvirt API calls to boot full guest operating systems directly on bare-metal worker nodes. ODF provides the shared storage required for live migration.",
    value:
      "Run legacy VMs side-by-side with modern microservices on the same hardware pool and SDN. Live compute migrations without dropping active database connections. Eliminates the need for a parallel VMware control plane. But VMs remain K8s-API-scoped — 'container + VM + external gateway' as one governed entity is not natively expressible.",
    data_sheet_ref: "—",
  },

  "argo-cd": {
    product_id: "argo-cd",
    what_it_is:
      "OpenShift GitOps (Argo CD) — declarative state reconciliation engine for Kubernetes. Continuously syncs cluster state to an external Git repository as the source of truth.",
    problem_it_solves:
      "Imperative CLI commands (kubectl apply) cause configuration drift, making the cluster state un-auditable, fragile, and vulnerable to manual deletion or rogue mutation. At scale, no team can keep track of what diverged.",
    mechanism:
      "Reverses the deployment vector. Instead of pushing to the cluster, Argo CD runs a continuous reconciliation loop inside the cluster, watching an external Git repository (the declarative source of truth) and aggressively overwriting any out-of-band cluster changes back to the Git state. selfHeal=true is the strict mode.",
    value:
      "Guarantees the active environment matches the audited codebase. Enables instant disaster recovery via Git redeployment. Forces all infrastructure changes through auditable pull requests. Imperative tools (Turbonomic) collide with this loop — the most consequential composition concern in the catalog (Insight 5.2). Identifiers must be stamped at manifest-generation time to survive reconciliation.",
    data_sheet_ref: "—",
  },

  rhtas: {
    product_id: "rhtas",
    what_it_is:
      "Red Hat Trusted Software Supply Chain — Tekton Chains cryptographic signing of build artifacts via Sigstore, plus the Fulcio CA and Rekor transparency log infrastructure.",
    problem_it_solves:
      "A container image pulled from the internet is a black box. The runtime has no native way to prove the image wasn't maliciously altered between CI build and production deployment. Auditors demand cryptographic provenance.",
    mechanism:
      "Tekton Chains cryptographically signs build pipeline artifacts using Sigstore. Provenance attestations are pushed to Quay alongside the images. Fulcio mints keyless short-lived signing certificates; Rekor stores a tamper-evident transparency log. Air-gapped deployments require self-hosted Fulcio + Rekor.",
    value:
      "Software supply-chain security. SecOps can definitively prove to an auditor that the exact bytes running in production were built by the authorized CI system and have not been tampered with. SBOM + signing + attestation form the cryptographic chain.",
    data_sheet_ref: "—",
  },

  terraform: {
    product_id: "terraform",
    what_it_is:
      "Out-of-band Infrastructure-as-Code engine — provisions external cloud and substrate resources (VPCs, subnets, load balancers, IAM) before Kubernetes boots. IBM-owned post-HashiCorp acquisition.",
    problem_it_solves:
      "The Kubernetes API only understands internal cluster resources. It cannot natively provision the underlying public cloud VPCs, subnets, or hardware load balancers required for the cluster to physically exist. Day-0 infrastructure is its own discipline.",
    mechanism:
      "Out-of-band declarative state engine. Resolves dependency graphs and executes against external cloud provider APIs (AWS, Azure, GCP). Stands up prerequisite infrastructure perimeter before OpenShift boots. Now under BSL 1.1 license (OpenTofu is the open-source fork).",
    value:
      "Automates the Day-0 infrastructure perimeter as version-controlled code. Customers concerned about BSL licensing face a compounding risk: both Terraform and Vault now ship under the same vendor under the same license — OpenTofu + OpenBao together represent a vendor-independent stack.",
    data_sheet_ref: "build1-product-terraform.md",
  },

  oadp: {
    product_id: "oadp",
    what_it_is:
      "OpenShift API Data Protection — backup and restore orchestration framework wrapping the Velero engine into a native Kubernetes API. Backs up etcd state and CSI snapshots to object storage.",
    problem_it_solves:
      "Kubernetes is inherently ephemeral. While Persistent Volumes hold data, the thousands of YAML manifests defining how that data connects to applications are volatile. Namespace deletion instantly destroys routing and configuration; without backup, recovery is bespoke.",
    mechanism:
      "Wraps Velero into a K8s-native API. Takes point-in-time snapshots of both the ETCD state (stateless YAML) and the underlying CSI storage blocks. Streams snapshots to a remote S3-compatible object store (NooBaa, AWS S3, Azure Blob). For OCP Virtualization, captures KubeVirt VM disk state via CSI snapshots.",
    value:
      "Exact namespace-level restoration after accidental deletion. Migrating an entire stateful application payload to a secondary site during a DR event. Forms the canonical data-protection triangle with ODF + KubeVirt — none alone is sufficient for VM backup at scale.",
    data_sheet_ref: "—",
  },

  aap: {
    product_id: "aap",
    what_it_is:
      "Cross-system imperative automation platform — bridges Kubernetes to legacy infrastructure (network gear, bare-metal servers, databases, ITSM) via SSH/WinRM playbook execution. Largest certified Collection ecosystem in enterprise automation.",
    problem_it_solves:
      "The cluster boundary is an airgap to legacy hardware. Kubernetes cannot natively SSH into a physical Cisco switch to open a firewall port or restart an external Oracle database. Workflows that span container + legacy systems need a bridging engine.",
    mechanism:
      "Automation Mesh (Receptor-based) enables Execution Nodes at remote sites and across network boundaries via Hop Nodes. Event-Driven Ansible (EDA) listens for telemetry webhooks (Prometheus, ServiceNow, K8s events); triggers AAP to run imperative, sequential playbooks across external boundaries.",
    value:
      "Bridges the declarative container world with the imperative legacy world. Closed-loop remediation for incidents spanning outside the Kubernetes perimeter. Imperative-only by design — declarative state reconciliation is out of scope (Argo CD / Flux are required for that). Multi-day financial approval flows belong in ServiceNow, not AAP workflow nodes.",
    data_sheet_ref: "build1-product-aap.md",
  },

  eda: {
    product_id: "eda",
    what_it_is:
      "Event-Driven Ansible — event-reactive automation layer for AAP. Listens to event sources via plugins and triggers AAP playbook execution when patterns match.",
    problem_it_solves:
      "Auto-remediation requires a bridge between observation tools (Prometheus, ServiceNow, K8s API) and execution engines. Polling is expensive and slow; webhook-driven event subscription is the de-facto cross-product pattern in the Red Hat / IBM ecosystem.",
    mechanism:
      "Three dominant trigger patterns: webhook (`ansible.eda.webhook` source — used by ServiceNow), Alertmanager (Prometheus-driven), and K8s API events (cluster-native). Maintains short-lived working memory in a Drools-equivalent rule engine. Triggers AAP playbooks via Ansible Spoke or webhook.",
    value:
      "Closes the loop between observation and action. ServiceNow → EDA webhook integration (Nov 2025) bypasses the IntegrationHub Pro/Enterprise tier requirement entirely — materially changing the cost calculus for ITSM-driven automation. Drools holds short-lived memory, not business state.",
    data_sheet_ref: "build1-product-eda.md",
  },

  instana: {
    product_id: "instana",
    what_it_is:
      "IBM's distributed tracing + Application Performance Monitoring platform — captures application-layer transaction traces with auto-instrumenting bytecode agents.",
    problem_it_solves:
      "Microservices shatter monolithic execution paths into thousands of disjointed network hops. Standard K8s metrics (CPU/RAM) indicate a pod is struggling but not why an end-user's checkout button takes 5 seconds to load. Developers do not want to manually instrument code.",
    mechanism:
      "Injects auto-instrumenting bytecode agents directly into application runtime tiers (Java, Node, etc.). Traces exact code execution paths across distributed boundaries, capturing 100% of transaction traces without requiring developers to instrument code. Feeds business-transaction context into Turbonomic for resource optimization.",
    value:
      "Deterministic root-cause analysis. Pinpoints the exact SQL query loop causing latency on a specific microservice. The Instana + Turbonomic integrated pair covers ground neither covers alone — IBM positions them together for business-aware optimization.",
    data_sheet_ref: "build1-product-instana.md",
  },

  turbonomic: {
    product_id: "turbonomic",
    what_it_is:
      "Algorithmic resource optimization engine — calculates safe right-sizing and scaling recommendations across container, VM, and cloud workloads using a multi-layer economic model.",
    problem_it_solves:
      "Developers predictably over-provision CPU/memory requests to prevent out-of-memory kills, resulting in massive cloud waste. Kubernetes schedulers blindly allocate what is requested with no concept of financial efficiency.",
    mechanism:
      "Continuously ingests runtime telemetry across the stack (App → Container → VM → Cloud). Multi-layer economic algorithmic engine calculates safe downsize recommendations or automated scaling actions. Without APM context (Instana), it optimizes on infrastructure metrics only. Now adds OpenShift Virtualization DRS-like VM placement (Nov 2025) and Kubecost dollar-value context (Dec 2025).",
    value:
      "Dynamically right-sizes workloads based on actual historical usage, recovering unused cloud spend while guaranteeing application performance. But: imperative API mutations collide with Argo CD's selfHeal reconciliation — the most consequential composition concern in the catalog (Insight 5.2). Recommendations get rolled back; savings unrealized.",
    data_sheet_ref: "build1-product-turbonomic.md",
  },

  vault: {
    product_id: "vault",
    what_it_is:
      "HashiCorp Vault — out-of-band cryptographic identity broker. Generates short-lived dynamic credentials and manages secret lifecycle outside the cluster. IBM-owned post-HashiCorp acquisition.",
    problem_it_solves:
      "Native Kubernetes Secrets are merely base64-encoded strings stored in etcd, vulnerable to cluster admin snooping and lacking automated lifecycle or rotation. Production-grade workloads need zero-trust secret management.",
    mechanism:
      "Operates as an out-of-band cryptographic identity broker. Dynamically generates short-lived, single-use database credentials. Injects them directly into pod memory at runtime via a mutating admission webhook. Four products in the catalog (Terraform, Argo CD, AAP, RHDH) actively consume Vault — horizontal capability.",
    value:
      "Eliminates hardcoded credentials. Revokes access instantly upon pod death. Guarantees zero-trust secret rotation satisfying strict regulatory compliance audits. Now under BSL 1.1 license (OpenBao is the open-source fork). Customers without enterprise secrets management face the same gap across four products simultaneously.",
    data_sheet_ref: "—",
  },

  quay: {
    product_id: "quay",
    what_it_is:
      "Container registry + supply-chain cryptography surface — image storage with geographic distribution, vulnerability scanning, and provenance attestation. Part of Platform Plus bundle.",
    problem_it_solves:
      "Containers need a trusted distribution surface. Without geo-replicated storage, air-gapped delivery, and CVE scanning, customers cannot operate at fleet scale or in regulated environments where image provenance must be cryptographically proven.",
    mechanism:
      "Centralized image storage with access control. Vulnerability scanning via Clair (different from RHACS's Trivy-derived scanner — two scanners co-exist intentionally). Quay scans for inventory; RHACS scans for admission enforcement. Geographic distribution + air-gapped delivery built in.",
    value:
      "Secures the software supply chain. Provides the geo-replicated registry that Tekton Chains attestations get pushed to. From an operating-model perspective, Quay is a system-of-record for image provenance facts — NCM correlates Quay metadata onto the entity; it does not displace Quay.",
    data_sheet_ref: "build1-product-quay.md",
  },

  "openshift-ai": {
    product_id: "openshift-ai",
    what_it_is:
      "Red Hat OpenShift AI (RHOAI) — AI/ML workload platform. GPU orchestration, model serving, training pipelines, feature store, and model registry tooling on top of OpenShift.",
    problem_it_solves:
      "Standard pods share CPU scheduling. Large Language Models require exclusive access to massive VRAM pools, specialized CUDA layers, and continuous batching logic that the standard Kubernetes scheduler does not possess. Data scientists do not want to engineer hardware scheduling.",
    mechanism:
      "Integrates specialized serving engines (vLLM, KServe) and tensor parallelism (llm-d) to span a single model across multiple physical GPU nodes. Optimizes token generation throughput. Manages model registry lineage. Pushes catalog data INTO RHDH (unusual reverse direction — Insight 3.3) to surface AI assets in the developer catalog.",
    value:
      "Transforms a standard container platform into an AI factory. Data scientists train, deploy, and monitor algorithmic drift without engineering the underlying hardware scheduling. But: no native business approval, no native cost attribution, no native composite-entity governance — those need the operating-model layer above RHOAI.",
    data_sheet_ref: "build1-product-openshift-ai.md",
  },

  servicenow: {
    product_id: "servicenow",
    what_it_is:
      "External ITSM platform — enterprise system of record for business approval, ownership, asset tracking (CMDB), and compliance audit. Operates entirely outside the K8s cluster boundary.",
    problem_it_solves:
      "Kubernetes provisions instantly upon receiving a valid API request. It possesses zero concept of organizational hierarchy, budget cycles, or business risk sign-offs. Multi-day human approval workflows cannot be encoded in synchronous K8s admission webhooks without locking the API server.",
    mechanism:
      "Out-of-band human-driven state machine. Halts the provisioning pipeline until designated personnel click 'Approve.' Stores the approval ticket, ownership records, and CMDB correlation_ids. Table API allows full CRUD writes; IRE IdentificationEngine.createOrUpdateCI() makes external systems authoritative discovery sources.",
    value:
      "Satisfies the Operating Model requirement for financial governance. Provides definitive proof of who authorized the spend before the machine was allowed to build it. Bidirectional integration has a financial dimension — AAP → ServiceNow is free; ServiceNow → AAP requires IntegrationHub Pro tier (Insight 4.1). Nov 2025 webhook bypass (Insight 4.2) removes the tier requirement for EDA.",
    data_sheet_ref: "build1-product-servicenow.md",
  },

  ocp: {
    product_id: "ocp",
    what_it_is:
      "Red Hat OpenShift Container Platform — Red Hat's enterprise Kubernetes distribution. The substrate that every Red Hat management product runs on or against. CoreOS immutable nodes, built-in OAuth, OVN-Kubernetes networking, automated OTA upgrades.",
    problem_it_solves:
      "Vanilla Kubernetes requires substantial engineering to be enterprise-ready: security defaults, multi-tenancy, networking, identity, upgrade discipline. Customers don't want to assemble their own platform — they want production-grade Kubernetes with corporate security defaults.",
    mechanism:
      "Opinionated CoreOS immutable nodes. Built-in OAuth + RBAC + SCCs + LDAP/OIDC federation. OVN-Kubernetes networking + Routes + Istio service mesh. Cluster Version Operator handles automated OTA upgrades. Owns 36 REQs in the catalog — namespace tenancy, RBAC, day-2 actions, node affinity.",
    value:
      "Production-grade Kubernetes with corporate security defaults. Foundation for every other Red Hat platform product. NCM does not displace OCP — it composes governance on top. NCM competes with the operating-model surface that wraps around OCP (RHDH + RHACM + RHACS + Cost Management + ServiceNow), not with OCP itself.",
    data_sheet_ref: "build1-product-openshift-container-platform.md",
  },
};
