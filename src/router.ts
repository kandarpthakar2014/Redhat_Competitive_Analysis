import { useEffect, useState } from "react";

export type Route =
  | { name: "overview" }
  | { name: "page1" }
  | { name: "page2"; tab?: "dimensions" | "dag"; dimensionId?: string; reqId?: string }
  | { name: "page3"; productId?: string; edgeId?: string }
  | { name: "page4"; flowId?: string }
  | { name: "page5" }
  | { name: "page6" };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#\/?/, "").trim();
  if (h.startsWith("overview")) return { name: "overview" };
  // Legacy redirect: #/page1/dag/REQ-X → Page 2 DAG (the DAG moved to Page 2)
  if (h.startsWith("page1/dag")) {
    const parts = h.split("/");
    const reqId = parts[2] || undefined;
    return { name: "page2", tab: "dag", reqId };
  }
  if (!h || h.startsWith("page1") || h === "") {
    return { name: "page1" };
  }
  if (h.startsWith("page2")) {
    const parts = h.split("/");
    // #/page2 → dimensions tab
    // #/page2/dag → dag tab
    // #/page2/dag/REQ-X → dag tab + REQ anchor
    // #/page2/<dimId> → dimensions tab + selected dim
    const segment = parts[1];
    if (segment === "dag") {
      return { name: "page2", tab: "dag", reqId: parts[2] || undefined };
    }
    return { name: "page2", tab: "dimensions", dimensionId: segment };
  }
  if (h.startsWith("page3")) {
    const parts = h.split("/");
    const productId = parts[1];
    // Optional edge anchor: #/page3/<pid>/<edgeId>. Edge ids contain dashes (`-`) not slashes
    // so this is unambiguous.
    const edgeId = parts.slice(2).join("/") || undefined;
    return { name: "page3", productId, edgeId };
  }
  if (h.startsWith("page4")) {
    const flowId = h.split("/").slice(1).join("/");
    return { name: "page4", flowId: flowId || undefined };
  }
  if (h.startsWith("page5")) return { name: "page5" };
  if (h.startsWith("page6")) return { name: "page6" };
  return { name: "page1" };
}

export function routeToHash(r: Route): string {
  switch (r.name) {
    case "overview":
      return `#/overview`;
    case "page1":
      return `#/page1`;
    case "page2":
      if (r.tab === "dag") {
        return r.reqId ? `#/page2/dag/${r.reqId}` : `#/page2/dag`;
      }
      return r.dimensionId ? `#/page2/${r.dimensionId}` : `#/page2`;
    case "page3":
      if (!r.productId) return `#/page3`;
      return r.edgeId
        ? `#/page3/${r.productId}/${r.edgeId}`
        : `#/page3/${r.productId}`;
    case "page4":
      return r.flowId ? `#/page4/${r.flowId}` : `#/page4`;
    case "page5":
      return `#/page5`;
    case "page6":
      return `#/page6`;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export function navigate(r: Route) {
  const h = routeToHash(r);
  if (window.location.hash !== h) window.location.hash = h;
}
