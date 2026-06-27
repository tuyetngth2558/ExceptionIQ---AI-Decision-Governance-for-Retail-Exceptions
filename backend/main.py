from __future__ import annotations

from contextlib import asynccontextmanager
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from exception_service import analyze_exception
from mock_data import (
    ORGANIZATIONAL_MEMORY_DB,
    build_mock_analysis_response,
    get_public_customer_profiles,
    get_public_scenarios,
)
from schemas import ExceptionRequest

load_dotenv()


@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(title="ExceptionIQ API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/scenarios")
async def scenarios() -> dict[str, dict[str, Any]]:
    return get_public_scenarios()


@app.get("/customer-profiles")
async def customer_profiles() -> dict[str, dict[str, Any]]:
    return get_public_customer_profiles()


@app.post("/analyze-exception")
async def analyze_exception_endpoint(request: ExceptionRequest) -> dict[str, Any]:
    is_fallback = False
    try:
        result = await analyze_exception(request)
    except Exception:
        result = build_mock_analysis_response(request)
        is_fallback = True

    memory_key = request.exception_type_hint or "return_window_override"
    result["organizational_memory"] = ORGANIZATIONAL_MEMORY_DB.get(
        memory_key,
        ORGANIZATIONAL_MEMORY_DB["return_window_override"],
    )

    # Decision Zone — computed by backend formula, NOT LLM output
    score: float = result.get("exception_score", 5.0)
    if score < request.auto_approve_threshold:
        zone = "CS_CAN_APPROVE"
    elif score > request.escalate_threshold:
        zone = "ESCALATE_TO_MANAGER"
    else:
        zone = "CS_JUDGMENT_REQUIRED"

    result["decision_zone"] = zone
    result["decision_zone_config"] = {
        "auto_approve_below": request.auto_approve_threshold,
        "escalate_above": request.escalate_threshold,
        "source": "company_policy_config",
    }
    result["is_fallback_mode"] = is_fallback
    return result


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
