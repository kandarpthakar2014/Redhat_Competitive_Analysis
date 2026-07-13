import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from "react";
import "./App.css";
import { loadIndex } from "./data";
import type { RelationshipIndex } from "./types";
import { navigate, useRoute } from "./router";
import Page1 from "./pages/Page1";
import Overview from "./pages/Overview";
import Page2 from "./pages/Page2";
import Page3 from "./pages/Page3";
import Page4 from "./pages/Page4";
import Page5 from "./pages/Page5";
import Page6 from "./pages/Page6";

// Error boundary that catches crashes inside a page (e.g. missing data on stub products).
// The app shell + top nav bar stay rendered so the user can always navigate away.
interface PageErrorBoundaryState {
  hasError: boolean;
  message?: string;
}
class PageErrorBoundary extends Component<{ routeKey: string; children: ReactNode }, PageErrorBoundaryState> {
  constructor(props: { routeKey: string; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(err: Error): PageErrorBoundaryState {
    return { hasError: true, message: err.message };
  }
  componentDidCatch(err: Error, info: ErrorInfo) {
    console.error("Page crash:", err, info);
  }
  // Reset the error state when the user navigates to a different route.
  componentDidUpdate(prevProps: { routeKey: string }) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false, message: undefined });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="page-error">
          <h1>This page couldn&apos;t render.</h1>
          <p>
            Something went wrong rendering this view. The navigation bar above still works — pick
            another page or go to the Overview.
          </p>
          {this.state.message && (
            <pre className="mono page-error-detail">{this.state.message}</pre>
          )}
          <div className="page-error-actions">
            <button onClick={() => navigate({ name: "overview" })}>Back to Overview</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const route = useRoute();
  const [index, setIndex] = useState<RelationshipIndex | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    loadIndex()
      .then((idx) => alive && setIndex(idx))
      .catch((e) => alive && setError(String(e)));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <div className="fatal">Failed to load data: {error}</div>;
  if (!index) return <div className="loading">Loading relationship-index.json…</div>;

  return (
    <div className="app">
      <header className="app-header">
        <div>
          <div className="app-title">Red Hat / IBM management stack</div>
          <div className="app-subtitle">
            Competitive map · {index.index_summary.total_nodes} nodes ·{" "}
            {index.index_summary.total_edges} edges · {index.index_summary.total_flows} flow(s)
          </div>
        </div>
        <nav className="app-nav">
          <NavLink
            active={route.name === "overview"}
            onClick={() => navigate({ name: "overview" })}
          >
            Overview
          </NavLink>
          <NavLink
            active={route.name === "page1"}
            onClick={() => navigate({ name: "page1" })}
          >
            1 · Stack
          </NavLink>
          <NavLink
            active={route.name === "page2"}
            onClick={() => navigate({ name: "page2" })}
          >
            2 · Dimensions + DAG
          </NavLink>
          <NavLink
            active={route.name === "page3"}
            onClick={() => navigate({ name: "page3" })}
          >
            3 · Product
          </NavLink>
          <NavLink
            active={route.name === "page4"}
            onClick={() => navigate({ name: "page4" })}
          >
            4 · Traces
          </NavLink>
          <NavLink
            active={route.name === "page5"}
            onClick={() => navigate({ name: "page5" })}
          >
            5 · Heatmap
          </NavLink>
          <NavLink
            active={route.name === "page6"}
            onClick={() => navigate({ name: "page6" })}
          >
            6 · Nutanix Compare
          </NavLink>
        </nav>
      </header>
      <main className="app-main">
        <PageErrorBoundary routeKey={JSON.stringify(route)}>
          {route.name === "overview" && <Overview index={index} />}
          {route.name === "page1" && <Page1 index={index} />}
          {route.name === "page2" && (
            <Page2
              index={index}
              initialDimensionId={route.dimensionId}
              tab={route.tab}
              initialReqId={route.reqId}
              onTabChange={(tab) => navigate({ name: "page2", tab })}
            />
          )}
          {route.name === "page3" && (
            <Page3 index={index} productId={route.productId} edgeId={route.edgeId} />
          )}
          {route.name === "page4" && <Page4 index={index} initialFlowId={route.flowId} />}
          {route.name === "page5" && <Page5 index={index} />}
          {route.name === "page6" && <Page6 index={index} />}
        </PageErrorBoundary>
      </main>
    </div>
  );
}

function NavLink({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  if (disabled) {
    return (
      <a
        className={active ? "active" : ""}
        style={{ pointerEvents: "none", color: "var(--text-disabled)" }}
      >
        {children}
      </a>
    );
  }
  return (
    <a
      className={active ? "active" : ""}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      href="#"
    >
      {children}
    </a>
  );
}
