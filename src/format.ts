// Shared formatting helpers — keep all user-facing string conversions in one place.

// Known acronyms in this corpus. Keys are lowercase tokens; values are the cased form to show.
const ACRONYMS: Record<string, string> = {
  rbac: "RBAC",
  aiops: "AIOps",
  secops: "SecOps",
  devops: "DevOps",
  sre: "SRE",
  api: "API",
  itsm: "ITSM",
  finops: "FinOps",
  dr: "DR",
  gitops: "GitOps",
  cicd: "CI/CD",
  ocp: "OCP",
  rhdh: "RHDH",
  rhacm: "RHACM",
  rhacs: "RHACS",
  odf: "ODF",
  oadp: "OADP",
  rhtas: "RHTAS",
  aap: "AAP",
  eda: "EDA",
  opa: "OPA",
  idp: "IDP",
  crd: "CRD",
  oidc: "OIDC",
};

// Multi-word patterns in the data that, when fused, match a single acronym entry above.
// Example: data uses `dev_ops` but the acronym entry is `devops` → DevOps. We anchor on the
// start of the string OR an underscore on each side, since \b treats `_` as a word character
// and would skip patterns sandwiched between underscores (like `..._dev_ops_...`).
const PRE_FUSE: Array<[RegExp, string]> = [
  [/(^|_)dev_ops(_|$)/g, "$1devops$2"],
  [/(^|_)sec_ops(_|$)/g, "$1secops$2"],
  [/(^|_)ai_ops(_|$)/g, "$1aiops$2"],
  [/(^|_)fin_ops(_|$)/g, "$1finops$2"],
  [/(^|_)git_ops(_|$)/g, "$1gitops$2"],
  [/(^|_)ci_cd(_|$)/g, "$1cicd$2"],
];

// Title-case a single token while respecting the acronym dictionary.
function casedToken(token: string): string {
  if (!token) return "";
  const lower = token.toLowerCase();
  if (ACRONYMS[lower]) return ACRONYMS[lower];
  // Pure numeric token stays as-is.
  if (/^\d+$/.test(token)) return token;
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

// snake_case → "Snake Case", but acronym-aware. Used for personas, dimensions, industries,
// phases, pillars, observation categories, and most user-facing display of snake_case ids.
export function humanizeSnakeCase(s: string | undefined): string {
  if (!s) return "";
  let work = s.toLowerCase();
  for (const [re, fused] of PRE_FUSE) work = work.replace(re, fused);
  return work
    .split("_")
    .map(casedToken)
    .join(" ");
}

// Same as humanizeSnakeCase — kept under a separate name for call-site clarity at interaction
// rows ("Interaction: Control Invocation").
export function humanizeInteractionType(t: string | undefined): string {
  return humanizeSnakeCase(t);
}
