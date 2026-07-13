// Types reflect the actual shape of relationship-index.json as it exists today.
// Source-of-truth: build-relationship-index.py output. Do not edit data here.

export type DisplayPriority =
  | "primary_focus"
  | "primary"
  | "secondary"
  | "honesty_layer"
  | "substrate";

export type NodeType = "catalog_product" | "external_stub" | string;

export interface GraphNode {
  node_id: string;
  node_type: NodeType;
  product_name: string;
  short_name?: string;
  vendor?: string;
  data_sheet_ref?: string;
  reqs_owned?: string[];
  personas_served?: string[];
  workload_types?: string[];
  key_differentiator?: string;
  constraints?: string[];
  external_dependencies?: string[];
  [k: string]: unknown;
}

export type Maturity = "GA" | "Tech Preview" | "Dev Preview" | string;

export interface GraphEdge {
  edge_id: string;
  source: string;
  target: string;
  interaction_name?: string;
  interaction_type: string;
  mechanism?: string;
  auth_model?: string;
  data_carried?: string;
  licensing_requirement?: string;
  maturity?: Maturity;
  evolution_notes?: string;
  known_constraints?: string;
  evidence_sources?: string[];
  [k: string]: unknown;
}

export interface Requirement {
  id?: string;
  req_id?: string;
  name?: string;
  description?: string;
  dimension?: string;
  category?: string;
  customer_need?: string;
  layer?: string;
  [k: string]: unknown;
}

export interface CapabilityScore {
  score: number;
  evidence: string;
}

export type CapabilityScoreMap = Record<string, CapabilityScore>;

export interface ProductInLayerDetail {
  node_id: string;
  name: string;
  role: string;
}

export interface LayerView {
  layer_id: string;
  name: string;
  description: string;
  display_priority: DisplayPriority;
  products: string[];
  notes?: string;
  product_count: number;
  products_in_layer_detail: ProductInLayerDetail[];
}

export interface DimensionView {
  dimension_id: string;
  name: string;
  category: string;
  description: string;
  tagline_from_diagram?: string;
  products: string[];
  products_role?: Record<string, string>;
  licensing_note?: string;
  [k: string]: unknown;
}

export interface CompositionPhase {
  phase_id: string;
  phase_number: number;
  name: string;
  description: string;
  operating_model_reqs: string[];
  honest_notes?: string;
}

export interface StructuralFinding {
  finding_id: string;
  name: string;
  description: string;
  category: string;
}

export interface ProductMembership {
  management_layers: string[];
  operating_model_dimensions: string[];
  cross_cutting_pillars: string[];
  primary_role?: string;
}

export interface ProductCentricView {
  node_id: string;
  node_data: GraphNode;
  outbound_edges: string[];
  inbound_edges: string[];
  capability_scores: CapabilityScoreMap;
  membership: ProductMembership;
  reqs_owned: string[];
  flows_appearing_in: string[];
}

export interface FlowStep {
  step_number: number;
  step_name: string;
  actor: string;
  edges_traversed: string[];
  requirement_ids: string[];
  personas_on_stage?: string[];
  inputs?: string;
  outputs?: string;
  observations?: string;
}

export interface FlowObservation {
  observation_id: string;
  category: string;
  title: string;
  description: string;
}

export interface Flow {
  flow_id: string;
  flow_type?: string;
  flow_name: string;
  flow_summary?: string;
  use_case_category?: string;
  participating_personas: string[];
  industry_context?: string[];
  trigger?: string;
  outcome?: string;
  operating_model_dimensions_exercised?: string[];
  composition_phases_exercised?: string[];
  cross_cutting_pillars_exercised?: string[];
  steps: FlowStep[];
  flow_observations?: FlowObservation[];
  key_edges_traversed_summary?: string[];
  key_reqs_exercised_summary?: string[];
}

export interface RelationshipIndex {
  schema_version: string;
  index_summary: {
    total_requirements: number;
    total_nodes: number;
    total_edges: number;
    total_products_scored: number;
    total_flows: number;
    total_management_layers: number;
    total_dimensions: number;
    total_pillars: number;
    total_phases: number;
  };
  requirements: {
    flat: Record<string, Requirement>;
    by_dimension: Record<string, string[]>;
    by_category: Record<string, string[]>;
  };
  graph_indices: {
    nodes_by_id: Record<string, GraphNode>;
    edges_by_id: Record<string, GraphEdge>;
    outbound_edges_by_node: Record<string, string[]>;
    inbound_edges_by_node: Record<string, string[]>;
    edges_by_interaction_type: Record<string, string[]>;
  };
  product_centric_view: Record<string, ProductCentricView>;
  dimension_centric_view: Record<string, DimensionView>;
  layer_centric_view: Record<string, LayerView>;
  membership: {
    management_stack_layers: LayerView[];
    operating_model_dimensions: DimensionView[];
    cross_cutting_pillars: Array<Record<string, unknown>>;
    composition_phases: CompositionPhase[];
    product_memberships: Record<string, ProductMembership>;
    structural_findings: StructuralFinding[];
  };
  flow_indices: {
    flows_by_id: Record<string, Flow>;
    flows_by_persona: Record<string, string[]>;
    flows_by_use_case: Record<string, string[]>;
    flows_by_industry: Record<string, string[]>;
    flows_by_dimension: Record<string, string[]>;
    flows_by_phase: Record<string, string[]>;
    flows_by_pillar: Record<string, string[]>;
    flows_referencing_edge: Record<string, string[]>;
    flows_referencing_req: Record<string, string[]>;
    flows_with_actor: Record<string, string[]>;
    personas: Array<{ persona_id: string; name: string; description?: string }>;
    industry_segments: string[];
  };
}

export interface IndexFile {
  relationship_index: RelationshipIndex;
}
