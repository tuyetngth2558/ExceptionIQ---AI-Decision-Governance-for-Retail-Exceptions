export type CustomerTier = "New" | "Standard" | "VIP" | "Platinum";

export type CustomerProfile = {
  customer_id: string;
  full_name: string;
  customer_tier: CustomerTier;
  customer_ltv: number;
  tenure_years: number;
  total_orders: number;
  average_order_value: number;
  last_order_value: number;
  churn_risk_note: string;
  crm_summary: string;
};

export type ExceptionRequest = {
  customer_id: string;
  case_description: string;
  order_value?: number;
  days_past_policy: number;
  policy_limit_days: number;
  defect_confirmed: boolean;
  exception_type_hint?: string;
  auto_approve_threshold?: number;
  escalate_threshold?: number;
};

export type ScenarioRecord = Record<string, ExceptionRequest>;

export type AgentMap = {
  policy_guardian: {
    violation_level: number;
    compliant: boolean;
    severity: string;
    reason: string;
  };
  customer_advocate: {
    cx_risk_score: number;
    customer_tier: string;
    ltv_signal: string;
    churn_risk_if_reject?: number;
    churn_risk_label?: string;
    churn_risk_level?: string;
    customer_summary: string;
  };
  business_optimizer: {
    optimal_action: string;
    recommendation: string;
    estimated_cost: number;
    revenue_protection: number;
    net_benefit: number;
  };
  risk_analyst: {
    approve_risk: "low" | "medium" | "high";
    approve_risk_detail: string;
    reject_risk: "low" | "medium" | "high";
    reject_risk_detail: string;
    reject_consequence: string;
    recommendation_hint: "approve" | "reject" | "escalate";
  };
  synthesizer: {
    final_recommendation: string;
    confidence: "low" | "medium" | "high";
    reasoning: string;
  };
};

export type OrganizationalMemory = {
  type: string;
  type_id: string;
  data_source: string;
  occurrences: number;
  approval_rate: number;
  policy_insight: string;
};

export type SimulatorData = {
  if_approve: {
    outcome_label?: string;
    cost: number;
    cost_formula: string;
    revenue_protected: number;
    revenue_protected_formula: string;
    net_outcome: string;
    net_formula?: string;
  };
  if_reject: {
    churn_risk?: string;
    churn_risk_level?: string;
    churn_model: string;
    revenue_at_risk: number;
    revenue_at_risk_formula: string;
    net_outcome: string;
  };
};

export type DecisionZoneConfig = {
  auto_approve_below: number;
  escalate_above: number;
  source: string;
};

export type DecisionZone = "CS_CAN_APPROVE" | "CS_JUDGMENT_REQUIRED" | "ESCALATE_TO_MANAGER";

export type ExceptionResponse = {
  exception_score: number;
  exception_level: "HIGH" | "MEDIUM" | "LOW";
  exception_score_formula: string;
  decision_zone: DecisionZone;
  decision_zone_config: DecisionZoneConfig;
  is_fallback_mode: boolean;
  customer_profile: CustomerProfile;
  agents: AgentMap;
  organizational_memory: OrganizationalMemory;
  simulator: SimulatorData;
  suggested_response: string;
};
