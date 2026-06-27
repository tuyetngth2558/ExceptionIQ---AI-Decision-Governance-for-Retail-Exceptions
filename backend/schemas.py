from typing import Any, Optional

from pydantic import BaseModel, Field


class CustomerProfile(BaseModel):
    customer_id: str
    full_name: str
    customer_tier: str
    customer_ltv: float = Field(..., ge=0)
    tenure_years: float = Field(..., ge=0)
    total_orders: int = Field(..., ge=0)
    average_order_value: float = Field(..., ge=0)
    last_order_value: float = Field(..., ge=0)
    churn_risk_note: str
    crm_summary: str


class ExceptionRequest(BaseModel):
    customer_id: str
    case_description: str
    order_value: Optional[float] = Field(default=None, ge=0)
    days_past_policy: int = Field(default=0, ge=0)
    policy_limit_days: int = Field(default=30, ge=0)
    defect_confirmed: bool = False
    exception_type_hint: Optional[str] = None
    # Decision Zone — manager configures once, CS agents follow daily
    auto_approve_threshold: float = Field(default=4.0, ge=0, le=10)
    escalate_threshold: float = Field(default=7.0, ge=0, le=10)


class ExceptionResponse(BaseModel):
    exception_score: float
    exception_level: str
    exception_score_formula: str = ""
    decision_zone: str = "CS_JUDGMENT_REQUIRED"
    decision_zone_config: dict[str, Any] = {}
    is_fallback_mode: bool = False
    customer_profile: CustomerProfile
    agents: dict[str, Any]
    simulator: dict[str, Any]
    suggested_response: str
    organizational_memory: Optional[dict[str, Any]] = None
