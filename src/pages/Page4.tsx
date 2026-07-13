import { useEffect, useMemo, useRef, useState } from "react";
import type { Flow, FlowStep, GraphEdge, RelationshipIndex } from "../types";
import { navigate } from "../router";
import { humanizeInteractionType, humanizeSnakeCase } from "../format";
import TermHelp from "../components/TermHelp";
import { L5_OWNER_COLOR, L5_OWNER_LABEL, PRODUCT_L5 } from "../data/layer-and-dim-mapping";

interface Props {
  index: RelationshipIndex;
  initialFlowId?: string;
}

const OBS_CATEGORY_ORDER = [
  "structural",
  "composition_concern",
  "version_dependency",
  "industry_variance",
  "pre_provisioning_approval_gap",
  "pre_provisioning_approval_gap_filled",
];

export default function Page4({ index, initialFlowId }: Props) {
  const personas = index.flow_indices.personas;

  // Resolve initialFlowId → derived persona + use_case so the rail matches the deep link.
  const seed = useMemo(() => {
    if (!initialFlowId) return null;
    const f = index.flow_indices.flows_by_id[initialFlowId];
    if (!f) return null;
    const persona = f.participating_personas?.[0] || personas[0]?.persona_id || "";
    const useCase = f.use_case_category || null;
    return { persona, useCase, flowId: initialFlowId };
  }, [initialFlowId, index, personas]);

  const [personaId, setPersonaId] = useState<string>(seed?.persona || personas[0]?.persona_id || "");
  const [useCase, setUseCase] = useState<string | null>(seed?.useCase ?? null);
  const [flowId, setFlowId] = useState<string | null>(seed?.flowId ?? null);

  // If the deep-linked flow id changes after mount (user clicks another deep link), update.
  useEffect(() => {
    if (!seed) return;
    setPersonaId(seed.persona);
    setUseCase(seed.useCase);
    setFlowId(seed.flowId);
  }, [seed]);

  // Flows that include this persona.
  const flowsForPersona = useMemo(() => {
    return index.flow_indices.flows_by_persona[personaId] || [];
  }, [personaId, index]);

  // Use cases that show up under this persona's flows.
  const useCasesForPersona = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const fid of flowsForPersona) {
      const f = index.flow_indices.flows_by_id[fid];
      const uc = f?.use_case_category || "uncategorized";
      if (!m.has(uc)) m.set(uc, []);
      m.get(uc)!.push(fid);
    }
    return Array.from(m.entries());
  }, [flowsForPersona, index]);

  // Reset use case + flow when persona changes (keeping current if still valid).
  useEffect(() => {
    if (useCasesForPersona.length > 0) {
      const first = useCasesForPersona[0][0];
      setUseCase((cur) => (cur && useCasesForPersona.some(([uc]) => uc === cur) ? cur : first));
    } else {
      setUseCase(null);
    }
  }, [useCasesForPersona]);

  const flowsForUseCase = useMemo(() => {
    if (!useCase) return [];
    return useCasesForPersona.find(([uc]) => uc === useCase)?.[1] ?? [];
  }, [useCasesForPersona, useCase]);

  useEffect(() => {
    if (flowsForUseCase.length > 0) {
      setFlowId((cur) => (cur && flowsForUseCase.includes(cur) ? cur : flowsForUseCase[0]));
    } else {
      setFlowId(null);
    }
  }, [flowsForUseCase]);

  const flow = flowId ? (index.flow_indices.flows_by_id[flowId] as Flow | undefined) : undefined;
  const traceRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (traceRef.current) traceRef.current.scrollTop = 0;
  }, [flowId]);

  return (
    <div className="page4">
      <div className="page4-left">
        <div className="page-intro">
          <h1>Persona → use case → trace</h1>
          <p>
            Real workflows step-by-step. Edge friction (
            <span className="mono">known_constraints</span>), REQs exercised, and observations are
            inline — no click-to-expand. SVP-readable top to bottom.
          </p>
        </div>

        <div className="persona-rail">
          <div className="rail-label">PERSONA</div>
          <ul className="persona-list">
            {personas.map((p) => (
              <li
                key={p.persona_id}
                className={`persona-row ${p.persona_id === personaId ? "selected" : ""}`}
                onClick={() => setPersonaId(p.persona_id)}
                title={`${p.persona_id} — ${p.description || ""}`}
              >
                <span className="persona-name">{p.name}</span>
                <span className="persona-count mono">
                  {(index.flow_indices.flows_by_persona[p.persona_id] || []).length}
                </span>
              </li>
            ))}
          </ul>

          <div className="rail-label" style={{ marginTop: "var(--sp-3)" }}>
            USE CASE
            <TermHelp term="use_case_category" label="use case" />
          </div>
          <ul className="usecase-list">
            {useCasesForPersona.length === 0 && (
              <li className="rail-empty">No use cases for this persona.</li>
            )}
            {useCasesForPersona.map(([uc, fs]) => (
              <li
                key={uc}
                className={`usecase-row ${uc === useCase ? "selected" : ""}`}
                onClick={() => setUseCase(uc)}
              >
                <span className="usecase-name">{prettifyUseCase(uc)}</span>
                <span className="usecase-count mono">{fs.length}</span>
              </li>
            ))}
          </ul>

          <div className="rail-label" style={{ marginTop: "var(--sp-3)" }}>FLOW</div>
          <ul className="flow-rail-list">
            {flowsForUseCase.length === 0 && <li className="rail-empty">—</li>}
            {flowsForUseCase.map((fid) => {
              const f = index.flow_indices.flows_by_id[fid];
              return (
                <li
                  key={fid}
                  className={`flow-rail-row ${fid === flowId ? "selected" : ""}`}
                  onClick={() => setFlowId(fid)}
                  title={fid}
                >
                  <div className="flow-rail-name">{f?.flow_name || fid}</div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="trace" ref={traceRef}>
        {!flow ? (
          <div className="empty">Select a flow on the left.</div>
        ) : (
          <TraceView index={index} flow={flow} />
        )}
      </div>
    </div>
  );
}

function prettifyUseCase(uc: string): string {
  return uc.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function TraceView({ index, flow }: { index: RelationshipIndex; flow: Flow }) {
  const [highlightedStep, setHighlightedStep] = useState<number | null>(null);
  const stepRefs = useRef<Map<number, HTMLLIElement>>(new Map());

  const scrollToStep = (n: number) => {
    const el = stepRefs.current.get(n);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    setHighlightedStep(n);
    window.setTimeout(() => setHighlightedStep((cur) => (cur === n ? null : cur)), 1600);
  };

  return (
    <div className="trace-inner">
      <header className="trace-head" title={flow.flow_id}>
        <h2>{flow.flow_name}</h2>
        {flow.flow_summary && <p className="desc">{flow.flow_summary}</p>}

        <div className="trace-meta">
          <MetaPill label="personas" items={flow.participating_personas} term="persona" />
          <MetaPill label="industries" items={flow.industry_context} term="industry_context" />
          <MetaPill label="dimensions" items={flow.operating_model_dimensions_exercised} />
          <MetaPill label="phases" items={flow.composition_phases_exercised} term="composition_phase" />
          <MetaPill label="pillars" items={flow.cross_cutting_pillars_exercised} />
        </div>
      </header>

      {(flow.trigger || flow.outcome) && (
        <div className="trigger-outcome">
          {flow.trigger && (
            <div>
              <div className="to-label mono">trigger</div>
              <div className="to-body">{flow.trigger}</div>
            </div>
          )}
          {flow.outcome && (
            <div>
              <div className="to-label mono">outcome</div>
              <div className="to-body">{flow.outcome}</div>
            </div>
          )}
        </div>
      )}

      <Swimlane
        flow={flow}
        index={index}
        highlightedStep={highlightedStep}
        onStepClick={scrollToStep}
      />

      <h3 className="trace-section-h">Steps ({flow.steps.length})</h3>
      <ol className="step-list">
        {flow.steps.map((s) => (
          <Step
            key={s.step_number}
            step={s}
            index={index}
            highlighted={highlightedStep === s.step_number}
            registerRef={(el) => {
              if (el) stepRefs.current.set(s.step_number, el);
              else stepRefs.current.delete(s.step_number);
            }}
          />
        ))}
      </ol>

      {flow.flow_observations && flow.flow_observations.length > 0 && (
        <>
          <h3 className="trace-section-h">Flow observations ({flow.flow_observations.length})</h3>
          <div className="obs-list">
            {[...flow.flow_observations]
              .sort((a, b) => {
                const ai = OBS_CATEGORY_ORDER.indexOf(a.category);
                const bi = OBS_CATEGORY_ORDER.indexOf(b.category);
                return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
              })
              .map((o) => (
                <div key={o.observation_id} className={`obs-card cat-${o.category}`}>
                  <div className="obs-cat mono">{o.category.replace(/_/g, " ")}</div>
                  <div className="obs-title">{o.title}</div>
                  <div className="obs-desc">{o.description}</div>
                </div>
              ))}
          </div>
        </>
      )}

      {(flow.key_edges_traversed_summary?.length || flow.key_reqs_exercised_summary?.length) && (
        <>
          <h3 className="trace-section-h">Summary</h3>
          <div className="summary-row">
            {flow.key_edges_traversed_summary && flow.key_edges_traversed_summary.length > 0 && (
              <div>
                <div className="dp-group-label">Key edges ({flow.key_edges_traversed_summary.length})</div>
                <ul className="pill-list">
                  {flow.key_edges_traversed_summary.map((eid) => {
                    const e = index.graph_indices.edges_by_id[eid];
                    if (!e) return null;
                    const srcName =
                      index.graph_indices.nodes_by_id[e.source]?.short_name ||
                      index.graph_indices.nodes_by_id[e.source]?.product_name ||
                      e.source;
                    const tgtName =
                      index.graph_indices.nodes_by_id[e.target]?.short_name ||
                      index.graph_indices.nodes_by_id[e.target]?.product_name ||
                      e.target;
                    return (
                      <li key={eid} className="pill" title={eid}>
                        <span>{srcName} → {tgtName}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
            {flow.key_reqs_exercised_summary && flow.key_reqs_exercised_summary.length > 0 && (
              <div>
                <div className="dp-group-label">Key REQs ({flow.key_reqs_exercised_summary.length})</div>
                <ul className="pill-list">
                  {flow.key_reqs_exercised_summary.map((rid) => {
                    const r = index.requirements.flat[rid];
                    return (
                      <li key={rid} className="pill clickable" title={r?.name || rid}>
                        <button
                          className="pill-button"
                          onClick={() => navigate({ name: "page2", tab: "dag", reqId: rid })}
                        >
                          <span className="mono">{rid}</span>
                          {r?.name && <span>{r.name}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// Swimlane overview — actors as horizontal lanes, steps as columns. Edges drawn between lanes
// at each step. Click a step dot to scroll to its detailed card below.
function Swimlane({
  flow,
  index,
  highlightedStep,
  onStepClick,
}: {
  flow: Flow;
  index: RelationshipIndex;
  highlightedStep: number | null;
  onStepClick: (step_number: number) => void;
}) {
  const edgesById = index.graph_indices.edges_by_id;
  const nodesById = index.graph_indices.nodes_by_id;

  // Lane order: actors (by first appearance) then any edge endpoints not already a lane.
  const lanes = useMemo(() => {
    const seen = new Set<string>();
    const order: string[] = [];
    const push = (id: string) => {
      if (!id) return;
      if (!seen.has(id)) {
        seen.add(id);
        order.push(id);
      }
    };
    for (const s of flow.steps) {
      push(s.actor);
      for (const eid of s.edges_traversed || []) {
        const e = edgesById[eid];
        if (!e) continue;
        push(e.source);
        push(e.target);
      }
    }
    return order;
  }, [flow.steps, edgesById]);

  const COL_W = 56;
  const ROW_H = 30;
  const LEFT_GUTTER = 150;
  const TOP = 30;
  const RIGHT_PAD = 24;
  const W = LEFT_GUTTER + flow.steps.length * COL_W + RIGHT_PAD;
  const H = TOP + lanes.length * ROW_H + 16;

  const xForStep = (n: number) => LEFT_GUTTER + (n - 1) * COL_W + COL_W / 2;
  const yForLane = (i: number) => TOP + i * ROW_H + ROW_H / 2;
  const laneIdx = (id: string) => lanes.indexOf(id);

  const stepEdges = useMemo(() => {
    const out: Array<{
      stepNum: number;
      x: number;
      y1: number;
      y2: number;
      e: GraphEdge;
      kind: "internal" | "external";
    }> = [];
    for (const s of flow.steps) {
      for (const eid of s.edges_traversed || []) {
        const e = edgesById[eid];
        if (!e) continue;
        const si = laneIdx(e.source);
        const ti = laneIdx(e.target);
        if (si === -1 || ti === -1) continue;
        const involvesActor = e.source === s.actor || e.target === s.actor;
        out.push({
          stepNum: s.step_number,
          x: xForStep(s.step_number),
          y1: yForLane(si),
          y2: yForLane(ti),
          e,
          kind: involvesActor ? "internal" : "external",
        });
      }
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flow.steps, lanes]);

  return (
    <div className="swimlane-wrap">
      <div className="swimlane-title">
        <span className="rail-label">Swimlane overview</span>
        <span className="swimlane-legend mono">
          <span className="legend-dot" /> step actor &nbsp;·&nbsp;
          <span className="legend-line" /> edge in-step &nbsp;·&nbsp;
          <span className="legend-line dashed" /> edge other endpoints
        </span>
      </div>
      <div className="swimlane-scroll">
        <svg className="swimlane-svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <marker
              id="swim-arrow"
              viewBox="0 0 10 10"
              refX="9"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#1e40af" />
            </marker>
          </defs>

          {/* Step column ticks + labels */}
          {flow.steps.map((s) => (
            <g
              key={`col-${s.step_number}`}
              className={`swim-col ${highlightedStep === s.step_number ? "hl" : ""}`}
            >
              <text
                x={xForStep(s.step_number)}
                y={16}
                className="swim-col-label mono"
                textAnchor="middle"
              >
                {String(s.step_number).padStart(2, "0")}
              </text>
              <line
                x1={xForStep(s.step_number)}
                y1={TOP - 6}
                x2={xForStep(s.step_number)}
                y2={H - 8}
                className="swim-col-tick"
              />
            </g>
          ))}

          {/* Lanes — guides + labels */}
          {lanes.map((laneId, i) => {
            const node = nodesById[laneId];
            const short = node?.short_name || node?.product_name || laneId;
            return (
              <g key={laneId}>
                <line
                  x1={LEFT_GUTTER - 4}
                  y1={yForLane(i)}
                  x2={W - 8}
                  y2={yForLane(i)}
                  className="swim-lane-guide"
                />
                <text
                  x={LEFT_GUTTER - 10}
                  y={yForLane(i)}
                  className="swim-lane-label"
                  textAnchor="end"
                  dominantBaseline="middle"
                >
                  {short}
                </text>
              </g>
            );
          })}

          {/* Edges in each step */}
          {stepEdges.map((se, idx) => (
            <line
              key={`edge-${idx}`}
              x1={se.x}
              y1={se.y1}
              x2={se.x}
              y2={se.y2}
              className={`swim-edge ${se.kind} ${
                highlightedStep === se.stepNum ? "hl" : ""
              }`}
              strokeDasharray={se.kind === "external" ? "3 3" : ""}
              markerEnd="url(#swim-arrow)"
            />
          ))}

          {/* Step dots on actor lanes */}
          {flow.steps.map((s) => {
            const li = laneIdx(s.actor);
            if (li === -1) return null;
            return (
              <g
                key={`dot-${s.step_number}`}
                className={`swim-step ${highlightedStep === s.step_number ? "hl" : ""}`}
                onClick={() => onStepClick(s.step_number)}
                style={{ cursor: "pointer" }}
              >
                <circle cx={xForStep(s.step_number)} cy={yForLane(li)} r={11} className="swim-dot" />
                <text
                  x={xForStep(s.step_number)}
                  y={yForLane(li) + 4}
                  textAnchor="middle"
                  className="swim-dot-num mono"
                >
                  {s.step_number}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

function MetaPill({
  label,
  items,
  term,
}: {
  label: string;
  items?: string[];
  // Optional glossary term to attach a ? icon to the label.
  term?: string;
}) {
  if (!items || items.length === 0) return null;
  // Items are snake_case ids (dimension_id, phase_id, etc). Humanize for display, keep originals
  // in a tooltip for traceability.
  const pretty = items.map((it) => humanizeSnakeCase(it));
  return (
    <div className="meta-pill" title={items.join(", ")}>
      <span className="meta-pill-label mono">
        {label}
        {term && <TermHelp term={term} label={label} />}
      </span>
      <span className="meta-pill-vals">{pretty.join(", ")}</span>
    </div>
  );
}

function Step({
  step,
  index,
  highlighted,
  registerRef,
}: {
  step: FlowStep;
  index: RelationshipIndex;
  highlighted?: boolean;
  registerRef?: (el: HTMLLIElement | null) => void;
}) {
  const actorNode = index.graph_indices.nodes_by_id[step.actor];
  const actorLabel = actorNode?.short_name || actorNode?.product_name || step.actor;
  const actorL5 = PRODUCT_L5[step.actor];

  return (
    <li
      ref={registerRef}
      className={`step-card ${highlighted ? "highlighted" : ""}`}
      data-step-number={step.step_number}
    >
      <div className="step-head">
        <span className="step-num mono">{String(step.step_number).padStart(2, "0")}</span>
        <span className="step-name">{step.step_name}</span>
        <button
          className="step-actor"
          onClick={() => navigate({ name: "page3", productId: step.actor })}
          title={`Open product detail · ${step.actor}`}
        >
          {actorLabel}
        </button>
        {actorL5 && (
          <span
            className="step-actor-layer mono"
            title={`${actorL5.primary_layer} · ${L5_OWNER_LABEL[actorL5.owner]}`}
            style={{
              fontSize: 10,
              fontWeight: 700,
              color: "#fff",
              background: L5_OWNER_COLOR[actorL5.owner],
              padding: "1px 6px",
              borderRadius: 2,
              letterSpacing: "0.05em",
            }}
          >
            {actorL5.primary_layer} · {L5_OWNER_LABEL[actorL5.owner]}
          </span>
        )}
        {step.personas_on_stage && step.personas_on_stage.length > 0 && (
          <span className="step-personas">
            {step.personas_on_stage.join(", ")}
          </span>
        )}
      </div>

      {step.edges_traversed && step.edges_traversed.length > 0 && (
        <div className="step-edges">
          <div className="step-edges-label mono">edges traversed ({step.edges_traversed.length})</div>
          <ul>
            {step.edges_traversed.map((eid) => {
              const e = index.graph_indices.edges_by_id[eid];
              if (!e) {
                return (
                  <li key={eid} className="step-edge orphan">
                    <span className="mono">{eid}</span>{" "}
                    <span style={{ color: "var(--text-3)" }}>(edge not found in index)</span>
                  </li>
                );
              }
              return (
                <li key={eid} className="step-edge">
                  <div className="step-edge-row" title={e.edge_id}>
                    <span className="step-edge-flow">
                      <span className="step-edge-src">
                        {index.graph_indices.nodes_by_id[e.source]?.short_name ||
                          index.graph_indices.nodes_by_id[e.source]?.product_name ||
                          e.source}
                      </span>
                      <span className="step-edge-arrow">→</span>
                      <span className="step-edge-tgt">
                        {index.graph_indices.nodes_by_id[e.target]?.short_name ||
                          index.graph_indices.nodes_by_id[e.target]?.product_name ||
                          e.target}
                      </span>
                    </span>
                    <span className="step-edge-meta">
                      <span className="edge-meta-label">Interaction</span>
                      <span className="edge-meta-val">{humanizeInteractionType(e.interaction_type)}</span>
                    </span>
                    {e.maturity && (
                      <span
                        className={`edge-maturity mat-${e.maturity
                          .toLowerCase()
                          .replace(/[^a-z]/g, "-")}`}
                        title="Integration maturity"
                      >
                        {e.maturity}
                      </span>
                    )}
                  </div>
                  {e.interaction_name && (
                    <div className="step-edge-name">{e.interaction_name}</div>
                  )}
                  {e.known_constraints && (
                    <div className="edge-constraints">
                      <span className="constraints-label mono">known_constraints</span>
                      <span>{e.known_constraints}</span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {step.requirement_ids && step.requirement_ids.length > 0 && (
        <div className="step-reqs">
          <div className="step-edges-label mono">REQs exercised ({step.requirement_ids.length})</div>
          <ul>
            {step.requirement_ids.map((rid) => {
              const r = index.requirements.flat[rid];
              return (
                <li
                  key={rid}
                  className="step-req clickable"
                  title={`${rid} — open in Composition DAG`}
                  onClick={() => navigate({ name: "page2", tab: "dag", reqId: rid })}
                >
                  <span className="step-req-name">
                    {r?.name || <span style={{ color: "var(--text-3)" }}>(not in catalog)</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="step-io-grid">
        {step.inputs && (
          <div>
            <div className="step-io-label mono">inputs</div>
            <div className="step-io-body">{step.inputs}</div>
          </div>
        )}
        {step.outputs && (
          <div>
            <div className="step-io-label mono">outputs</div>
            <div className="step-io-body">{step.outputs}</div>
          </div>
        )}
      </div>
      {step.observations && (
        <div className="step-observations">
          <div className="step-io-label mono">observations</div>
          <div className="step-io-body">{step.observations}</div>
        </div>
      )}
    </li>
  );
}
