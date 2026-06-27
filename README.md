# ⚡ ExceptionIQ — AI Exception Intelligence

> **Others automate workflows. ExceptionIQ governs exception decisions.**
> **Others store tickets. ExceptionIQ stores decision memory.**
> **Others recommend actions. ExceptionIQ explains consequences.**

ExceptionIQ is an AI-powered **Decision Governance Platform** for business exception cases. Built for Customer Service teams handling edge cases where policy alone can’t answer: *approve or reject?*

Built at **Codex Hackathon 2026** · Track 1 — Business & Market Scale

---

## 🎯 The Problem

Every company has policy. But policy doesn't handle reality:

| Scenario | Policy says | Reality |
|---|---|---|
| VIP customer, return request 3 days late | ❌ Reject | Customer spent 4.5M VND, 2 years loyal |
| Standard customer, 15 days late, no reason | ❌ Reject | Straightforward |
| Platinum customer, confirmed defect | ✅ Approve | Company's fault — obvious |

These *exception cases* (typically 5–10% of tickets) consume **40% of manager time**, produce **inconsistent decisions**, and generate **zero institutional learning**.

---

## 🚀 What ExceptionIQ Does

Submit an exception case → get in seconds:

- **🤖 Multi-Agent Analysis** — 4 specialized AI agents analyze from independent perspectives
- **📊 Exception Score** — formula-based complexity score, fully transparent
- **⚡ Decision Zone** — company-configured routing: auto-approve / CS judgment / escalate
- **🧬 Organizational Memory** — decision patterns + outcomes + rationale (not RAG)
- **🔮 Business Simulator** — formula-based financial impact (no hallucinated numbers)
- **💬 Suggested Response** — empathetic, policy-free customer script
- **📋 Audit Trail** — every decision logged, outcome tracked in 90 days
- **🚨 Fallback Mode** — labeled demo data when AI unavailable, demo never breaks

---

## 🏗️ Architecture

### Multi-Agent System (5 Parallel Agents)

```
                    Exception Case
                          │
          ┌───────────────┼───────────────┐
          ▼               ▼               ▼               ▼
   ⚖️ Policy        💙 Customer     💰 Business      ⚠️ Risk
   Guardian         Advocate        Optimizer        Analyst
   (Policy KB)      (CRM/History)   (Finance DB)     (Decision Log)
          │               │               │               │
          └───────────────┴───────────────┴───────────────┘
                                  │
                                  ▼
                       ⚡ Decision Synthesizer
                     (Reconciles all 4 outputs)
                                  │
                    ┌─────────────┼─────────────┐
                    ▼             ▼             ▼
             Exception       Simulator    Suggested
               Score       (formula)      Response
                    │
                    ▼
          ┌─── Decision Zone ───┐
          │  (backend formula)  │
          │  score < 4 → ✅ CS  │
          │  score 4-7 → ⚠️ CS  │
          │  score > 7 → 📤 ESC │
          └─────────────────────┘
```

### Why 5 Agents, Not 1 Prompt?

Each agent has **information isolation by design**:

| Agent | Sees | Does NOT see | Prevents |
|---|---|---|---|
| Policy Guardian | Violation details | Customer LTV | Policy bias toward rich customers |
| Customer Advocate | Customer history, LTV | Policy details | Over-enforcement on loyal customers |
| Business Optimizer | Cost/revenue data | Churn risk | Ignoring relationship value |
| Risk Analyst | Financial exposure | Agent recommendations | Group-think |
| Synthesizer | All 4 outputs | Raw case | Silo decisions |

The Synthesizer's job is to **reconcile contradictions** — not just summarize.

### Exception Score Formula (v2 — no double-counting)

```
exception_score = 0.40 × violation_level
                + 0.30 × action_complexity
                + 0.20 × cx_risk_score
                + 0.10 × reject_risk_num

If defect_confirmed: score × 0.60

Thresholds: HIGH > 8 | MEDIUM 4–8 | LOW < 4
```

Each dimension measures a **different axis** — no variable appears in more than one term.

### Decision Zone (Governance Layer)

```
exception_level  → COMPLEXITY  (AI calculates — Synthesizer)
decision_zone    → ROUTING     (backend formula — configurable)
recommendation   → ACTION      (AI reasoning — agent logic)
```

Managers configure thresholds once. CS agents follow daily:
- `score < auto_approve_threshold (default 4)` → **CS CAN APPROVE DIRECTLY**
- `4 ≤ score ≤ escalate_threshold (default 7)` → **CS JUDGMENT REQUIRED**
- `score > escalate_threshold` → **ESCALATED TO MANAGER**

### Organizational Memory

Not RAG. RAG retrieves *documents*. Organizational Memory stores:

```json
{
  "type": "VIP Return Window Override",
  "type_id": "EXC-012",
  "occurrences": 287,
  "approval_rate": 0.91,
  "policy_insight": "91% approved. Consider extending return window for VIP to 35 days."
}
```

**Decision + outcome + rationale** — the decision loop over time, not just content.

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14, TypeScript, Tailwind CSS |
| Backend | FastAPI, Python 3.11, asyncio |
| AI | OpenAI GPT-4o-mini (5 parallel async calls) |
| Validation | Pydantic v2 |
| Styling | Inter font, light theme (Apple/Linear/Stripe inspired) |

---

## 📦 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- OpenAI API key

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

pip install -r requirements.txt

# Create .env file
echo OPENAI_API_KEY=sk-your-key-here > .env

python main.py
# → http://localhost:8000
```

### Frontend

```bash
cd frontend
npm install

# Create .env.local
echo NEXT_PUBLIC_API_URL=http://localhost:8000 > .env.local
echo NEXT_PUBLIC_USE_MOCK=false >> .env.local

npm run dev
# → http://localhost:3000
```

### Development (Mock Mode)

To build frontend without backend running:

```bash
# In frontend/.env.local
NEXT_PUBLIC_USE_MOCK=true
```

---

## 🎬 Demo Scenarios

Three pre-loaded scenarios covering the full Decision Zone spectrum:

| Scenario | Customer | Situation | Score | Zone | Recommendation |
|---|---|---|---|---|---|
| 🟡 **MEDIUM** | VIP, 2 years | Return 3 days late, valid reason | 6.9 | CS Judgment | APPROVE — store credit |
| 🟠 **MEDIUM** | Standard, new | Return 15 days late, no reason | 4.7 | CS Judgment | REJECT politely |
| 🟢 **LOW** | Platinum, 10 years | Confirmed product defect | 2.94 | CS Can Approve | APPROVE immediately |

> **Demo tip**: Lower `escalate_threshold` from 7 → 6 in the UI to trigger live `ESCALATE_TO_MANAGER` on the MEDIUM scenario (score 6.9 > 6.0). Shows real-time governance response.

---

## 🔌 API Reference

### `POST /analyze-exception`

**Request:**
```json
{
  "case_description": "Customer VIP requesting return after 33 days...",
  "customer_ltv": 4500000,
  "order_value": 890000,
  "days_past_policy": 3,
  "policy_limit_days": 30,
  "customer_tier": "VIP",
  "defect_confirmed": false,
  "exception_type_hint": "return_window_override",
  "auto_approve_threshold": 4.0,
  "escalate_threshold": 7.0
}
```

**Response:**
```json
{
  "exception_score": 6.9,
  "exception_score_formula": "0.40×6 + 0.30×7 + 0.20×8 + 0.10×8 = 6.9",
  "exception_level": "MEDIUM",
  "decision_zone": "CS_JUDGMENT_REQUIRED",
  "decision_zone_config": {
    "auto_approve_below": 4.0,
    "escalate_above": 7.0,
    "source": "company_policy_config"
  },
  "agents": {
    "policy_guardian": { "violation_level": 6, "severity": "minor" },
    "customer_advocate": { "cx_risk_score": 8, "churn_risk_level": "HIGH" },
    "business_optimizer": { "optimal_action": "approve_store_credit", "net_benefit": 2035000 },
    "risk_analyst": { "reject_risk": "high", "reject_risk_detail": "4,500,000 × 0.65 = 2,925,000 VND" },
    "synthesizer": { "final_recommendation": "APPROVE — Store credit", "confidence": "high" }
  },
  "organizational_memory": {
    "type": "VIP Return Window Override",
    "type_id": "EXC-012",
    "data_source": "synthetic_industry_benchmark",
    "occurrences": 287,
    "approval_rate": 0.91,
    "policy_insight": "91% approved. Consider extending return window for VIP to 35 days."
  },
  "simulator": {
    "if_approve": {
      "cost": 890000,
      "revenue_protected": 2925000,
      "revenue_protected_formula": "= 4,500,000 × 0.65 (VIP churn_base — business assumption)",
      "net_outcome": "+2,035,000 VND"
    },
    "if_reject": {
      "churn_risk_level": "HIGH",
      "churn_model": "Business assumption: VIP baseline 0.65",
      "revenue_at_risk": 2925000,
      "net_outcome": "-2,925,000 VND"
    }
  },
  "suggested_response": "Chị Lan ơi, em cảm ơn chị đã gắn bó..."
}
```

### `GET /scenarios`

Returns all 3 pre-loaded demo scenarios.

### `GET /health`

```json
{ "status": "ok" }
```

---

## 📊 Business Model

**Target**: Vietnam e-commerce retailers with CS teams of 10–30 agents

**ROI Calculation:**
```
30 exception cases/day × 15 min/case = 7.5 hours manager time/day
With ExceptionIQ: 2 min/case = 1 hour
Savings: ~6.5 hours/day → ~22M VND/month

ExceptionIQ cost: 20 agents × $25/seat = $500/month ≈ 12.5M VND
ROI: 22M / 12.5M = 1.74× — payback in < 1 month
```

**Pricing**: $25–49/agent/month (per-seat SaaS)

---

## 🔍 Transparency Notes

All simulator numbers are **formula-based business assumptions**, not AI-generated probabilities:

- `churn_base`: `{Platinum: 0.80, VIP: 0.65, Standard: 0.35, New: 0.15}` — industry assumption
- `revenue_at_risk = customer_ltv × churn_base[tier]` — pure arithmetic
- `exception_score` — weighted sum, fully auditable
- `decision_zone` — backend formula, NOT LLM output

Organizational Memory `occurrences` and `approval_rate` are **synthetic benchmarks** in demo mode, labeled clearly in UI as `🟡 Synthetic benchmark (demo)`. In production, these accumulate from real company decisions.

**Fallback Mode**: When OpenAI is unavailable or `NEXT_PUBLIC_USE_MOCK=true`, the app displays a banner: *"⚠️ Sample Mode — Using demo data. Live AI unavailable."* Mock responses are pre-computed, schema-identical to live responses.

---

## 📁 Project Structure

```
ExceptionIQ/
├── backend/
│   ├── main.py               # FastAPI app, endpoints, Decision Zone routing
│   ├── schemas.py            # Pydantic models (ExceptionRequest + thresholds)
│   ├── exception_service.py  # Async multi-agent orchestration
│   ├── agent_prompts.py      # 5 system prompts (isolated context per agent)
│   ├── mock_data.py          # 3 demo scenarios + Organizational Memory DB
│   ├── mock_responses.py     # Full response mocks for FE development
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── page.tsx          # Main layout, state, submit handler
│   │   ├── layout.tsx        # Title, meta
│   │   └── globals.css       # Design tokens, animations
│   ├── components/
│   │   ├── InputForm.tsx     # Form + scenario presets
│   │   ├── AgentDebate.tsx   # 4 agent cards (sequential reveal)
│   │   ├── ExceptionScore.tsx # Score gauge + formula breakdown
│   │   ├── DecisionZone.tsx  # Routing badge (3 variants)
│   │   ├── OrganizationalMemory.tsx
│   │   ├── Simulator.tsx     # Formula-based financial comparison
│   │   └── ResponseScript.tsx # Suggested response + copy
│   └── lib/
│       └── mockResponses.ts  # Static JSON for NEXT_PUBLIC_USE_MOCK=true
└── docs/
    ├── exceptioniq_plan.md
    ├── exceptioniq_agent_rules.md
    ├── exceptioniq_codex_guide.md
    ├── wireframe.md
    └── judge_strategy.md
```

---

## 🏆 Hackathon

**Event**: Codex Hackathon 2026 — Vietnam AI Innovation Challenge  
**Track**: Track 1 — Business & Market Scale  
**Category**: Decision Intelligence / Enterprise AI

---

*Built with ⚡ during Codex Hackathon 2026*
