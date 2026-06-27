from __future__ import annotations

import asyncio
import json
import os
from typing import Any

from dotenv import load_dotenv
from openai import AsyncOpenAI

from agent_prompts import (
    BUSINESS_OPTIMIZER_PROMPT,
    CUSTOMER_ADVOCATE_PROMPT,
    POLICY_GUARDIAN_PROMPT,
    RISK_ANALYST_PROMPT,
    SYNTHESIZER_PROMPT,
)
from mock_data import enrich_request_from_profile
from schemas import ExceptionRequest

load_dotenv()

MODEL_NAME = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
client = AsyncOpenAI()


def build_case_context(request: ExceptionRequest) -> str:
    enriched = enrich_request_from_profile(request)
    profile = enriched["customer_profile"]
    return f"""
Case: {request.case_description}
Customer ID: {profile.customer_id}
Customer Name: {profile.full_name}
Customer LTV: {enriched['customer_ltv']:,.0f} VND
Customer Tier: {enriched['customer_tier']}
Customer Tenure: {profile.tenure_years} years
Total Orders: {profile.total_orders}
Average Order Value: {profile.average_order_value:,.0f} VND
Last Order Value: {profile.last_order_value:,.0f} VND
CRM Summary: {profile.crm_summary}
Churn Risk Note: {profile.churn_risk_note}
Order Value: {enriched['order_value']:,.0f} VND
Days Past Policy: {request.days_past_policy} days (Policy limit: {request.policy_limit_days} days)
Defect Confirmed: {request.defect_confirmed}
Exception Type Hint: {request.exception_type_hint or 'not_provided'}
""".strip()


async def call_agent(system_prompt: str, user_message: str) -> dict[str, Any]:
    response = await client.chat.completions.create(
        model=MODEL_NAME,
        messages=[
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_message},
        ],
        response_format={"type": "json_object"},
        temperature=0.2,
    )
    content = response.choices[0].message.content or "{}"
    return json.loads(content)


async def analyze_exception(request: ExceptionRequest) -> dict[str, Any]:
    enriched = enrich_request_from_profile(request)
    profile = enriched["customer_profile"]
    case_context = build_case_context(request)

    policy_result, advocate_result, optimizer_result, risk_result = await asyncio.gather(
        call_agent(POLICY_GUARDIAN_PROMPT, case_context),
        call_agent(CUSTOMER_ADVOCATE_PROMPT, case_context),
        call_agent(BUSINESS_OPTIMIZER_PROMPT, case_context),
        call_agent(RISK_ANALYST_PROMPT, case_context),
    )

    synthesizer_input = f"""
ORIGINAL CASE:
{case_context}

AGENT OUTPUTS (reconcile these - they may contradict each other):

Policy Guardian says:
{json.dumps(policy_result, ensure_ascii=False, indent=2)}

Customer Advocate says:
{json.dumps(advocate_result, ensure_ascii=False, indent=2)}

Business Optimizer says:
{json.dumps(optimizer_result, ensure_ascii=False, indent=2)}

Risk Analyst says:
{json.dumps(risk_result, ensure_ascii=False, indent=2)}
""".strip()

    synthesis = await call_agent(SYNTHESIZER_PROMPT, synthesizer_input)

    return {
        "exception_score": synthesis["exception_score"],
        "exception_level": synthesis["exception_level"],
        "exception_score_formula": synthesis.get("exception_score_formula", ""),
        "customer_profile": profile.model_dump(),
        "agents": {
            "policy_guardian": policy_result,
            "customer_advocate": advocate_result,
            "business_optimizer": optimizer_result,
            "risk_analyst": risk_result,
            "synthesizer": synthesis["synthesizer"],
        },
        "simulator": synthesis["simulator"],
        "suggested_response": synthesis["suggested_response"],
    }
