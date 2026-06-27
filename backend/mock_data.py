from __future__ import annotations

from copy import deepcopy
from typing import Any

from schemas import CustomerProfile, ExceptionRequest

CUSTOMER_PROFILES: dict[str, dict[str, Any]] = {
    "CUS-VIP-001": {
        "customer_id": "CUS-VIP-001",
        "full_name": "Nguyễn Thị Lan",
        "customer_tier": "VIP",
        "customer_ltv": 4_500_000,
        "tenure_years": 2,
        "total_orders": 50,
        "average_order_value": 920_000,
        "last_order_value": 890_000,
        "churn_risk_note": "Khách VIP có tần suất mua ổn định và nhạy cảm với trải nghiệm dịch vụ.",
        "crm_summary": "Khách VIP 2 năm, 50 đơn hàng, thường quay lại theo bộ sưu tập mới và phản hồi tốt khi được xử lý linh hoạt.",
    },
    "CUS-STD-015": {
        "customer_id": "CUS-STD-015",
        "full_name": "Lê Hoàng Minh",
        "customer_tier": "Standard",
        "customer_ltv": 890_000,
        "tenure_years": 0.3,
        "total_orders": 1,
        "average_order_value": 890_000,
        "last_order_value": 890_000,
        "churn_risk_note": "Khách mới, giá trị hiện tại thấp, chưa có lịch sử gắn bó rõ ràng.",
        "crm_summary": "Khách mới mua lần đầu trong tháng trước, chưa phát sinh tương tác CS đáng kể.",
    },
    "CUS-PLT-200": {
        "customer_id": "CUS-PLT-200",
        "full_name": "Trần Minh Đức",
        "customer_tier": "Platinum",
        "customer_ltv": 25_000_000,
        "tenure_years": 10,
        "total_orders": 212,
        "average_order_value": 1_950_000,
        "last_order_value": 2_100_000,
        "churn_risk_note": "Khách Platinum kỳ vọng rất cao, sự cố sản phẩm dễ ảnh hưởng mạnh đến lòng trung thành.",
        "crm_summary": "Khách Platinum 10 năm, hơn 200 đơn, thuộc nhóm khách thân thiết giá trị cao và thường mua theo combo gia đình.",
    },
}

SCENARIOS: dict[str, dict[str, Any]] = {
    "medium": {
        "customer_id": "CUS-VIP-001",
        "case_description": "Khách hàng yêu cầu đổi trả áo khoác sau 33 ngày vì bận đi công tác nước ngoài không kịp kiểm tra hàng.",
        "order_value": 890_000,
        "days_past_policy": 3,
        "policy_limit_days": 30,
        "defect_confirmed": False,
        "exception_type_hint": "return_window_override",
    },
    "high": {
        "customer_id": "CUS-STD-015",
        "case_description": "Khách hàng yêu cầu hoàn tiền mặt toàn bộ đơn hàng sau 45 ngày vì không thích màu sắc nữa. Không có lý do hợp lệ.",
        "order_value": 890_000,
        "days_past_policy": 15,
        "policy_limit_days": 30,
        "defect_confirmed": False,
        "exception_type_hint": "late_return_no_reason",
    },
    "low": {
        "customer_id": "CUS-PLT-200",
        "case_description": "Khách hàng phát hiện quần bị lỗi đường may ngay khi mặc lần đầu. Có ảnh chứng minh rõ ràng. Yêu cầu đổi sản phẩm mới.",
        "order_value": 2_100_000,
        "days_past_policy": 0,
        "policy_limit_days": 30,
        "defect_confirmed": True,
        "exception_type_hint": "defect_override",
    },
}

ORGANIZATIONAL_MEMORY_DB: dict[str, dict[str, Any]] = {
    "defect_override": {
        "type": "Ngoại lệ do lỗi sản phẩm",
        "type_id": "EXC-001",
        "data_source": "synthetic_industry_benchmark",
        "occurrences": 412,
        "approval_rate": 0.98,
        "policy_insight": "Luôn nên phê duyệt vì đây là trách nhiệm từ phía công ty.",
    },
    "return_window_override": {
        "type": "Ngoại lệ quá hạn đổi trả cho khách VIP",
        "type_id": "EXC-012",
        "data_source": "synthetic_industry_benchmark",
        "occurrences": 287,
        "approval_rate": 0.91,
        "policy_insight": "91% trường hợp tương tự được phê duyệt. Có thể cân nhắc nới thời hạn đổi trả lên 35 ngày cho VIP/Platinum.",
    },
    "late_return_no_reason": {
        "type": "Trả hàng muộn - không có lý do hợp lệ",
        "type_id": "EXC-038",
        "data_source": "synthetic_industry_benchmark",
        "occurrences": 523,
        "approval_rate": 0.12,
        "policy_insight": "Chỉ 12% trường hợp tương tự được phê duyệt. Chính sách hiện tại là hợp lý và nên giữ chặt.",
    },
}


def get_customer_profile(customer_id: str) -> CustomerProfile:
    data = CUSTOMER_PROFILES.get(customer_id)
    if not data:
        raise KeyError(f"Unknown customer_id: {customer_id}")
    return CustomerProfile(**data)


def get_public_customer_profiles() -> dict[str, dict[str, Any]]:
    return deepcopy(CUSTOMER_PROFILES)


def get_public_scenarios() -> dict[str, dict[str, Any]]:
    return deepcopy(SCENARIOS)


def enrich_request_from_profile(request: ExceptionRequest) -> dict[str, Any]:
    profile = get_customer_profile(request.customer_id)
    order_value = request.order_value if request.order_value is not None else profile.last_order_value
    return {
        "customer_profile": profile,
        "customer_ltv": profile.customer_ltv,
        "customer_tier": profile.customer_tier,
        "order_value": order_value,
    }


def find_matching_scenario(request: ExceptionRequest, customer_profile: CustomerProfile) -> str:
    if request.exception_type_hint == "defect_override":
        return "low"
    if request.exception_type_hint == "late_return_no_reason":
        return "high"
    if request.defect_confirmed:
        return "low"
    if request.days_past_policy > 7 and customer_profile.customer_tier in {"New", "Standard"}:
        return "high"
    return "medium"


def build_mock_analysis_response(request: ExceptionRequest) -> dict[str, Any]:
    enriched = enrich_request_from_profile(request)
    profile = enriched["customer_profile"]
    customer_ltv = enriched["customer_ltv"]
    customer_tier = enriched["customer_tier"]
    order_value = enriched["order_value"]
    scenario_key = find_matching_scenario(request, profile)
    memory = deepcopy(
        ORGANIZATIONAL_MEMORY_DB.get(
            request.exception_type_hint or "return_window_override",
            ORGANIZATIONAL_MEMORY_DB["return_window_override"],
        )
    )

    if scenario_key == "low":
        score = 1.5
        level = "LOW"
        final = "PHÊ DUYỆT - Đổi sản phẩm mới ngay và tặng loyalty bonus"
        reasoning = (
            "Không có vi phạm từ phía khách hàng. Giá trị quan hệ rất cao và công ty đang xử lý "
            "lỗi sản phẩm của chính mình."
        )
        reject_risk = "high"
        recommendation_hint = "approve"
        optimizer_action = "approve_exchange_immediately"
        optimizer_text = "Đổi sản phẩm mới ngay và tặng thêm voucher tri ân nhỏ."
        protected = 20_000_000
        net = 17_900_000
        suggested = (
            f"Quý khách {profile.full_name} ơi, bên em rất tiếc vì sản phẩm gặp lỗi. "
            "Bên em sẽ hỗ trợ đổi sản phẩm mới ngay và gửi thêm ưu đãi tri ân để mình yên tâm tiếp tục mua sắm ạ."
        )
        violation = 0
        severity = "none"
        policy_reason = "Sản phẩm lỗi đã được xác nhận, khách hàng không tạo ra vi phạm."
        cx_score = 10
        summary = (
            f"{profile.full_name} là khách Platinum có giá trị rất cao, nếu từ chối có nguy cơ "
            "gây tổn hại nghiêm trọng đến quan hệ."
        )
        approve_risk = "low"
        approve_detail = (
            f"Tỷ lệ chi phí phê duyệt = {order_value:,.0f}/{customer_ltv:,.0f} < 0.1, "
            "chấp nhận được so với giá trị dài hạn của khách hàng."
        )
        reject_detail = (
            f"Doanh thu có nguy cơ mất = {customer_ltv:,.0f} x 0.80 "
            f"(mức churn cơ sở của Platinum) = {customer_ltv * 0.8:,.0f} VND."
        )
        reject_consequence = "Nguy cơ mất khách Platinum và ảnh hưởng xấu tới danh tiếng chăm sóc khách hàng."
        churn_model = "Mô hình giả định: nhóm Platinum có churn cơ sở 0.80"
        revenue_formula = f"= {customer_ltv:,.0f} x 0.80 (mức churn cơ sở của Platinum)"
        reject_net = "-20,000,000 VND"
    elif scenario_key == "high":
        score = 5.8
        level = "MEDIUM"
        final = "TỪ CHỐI - Từ chối lịch sự và nếu cần thì đề xuất voucher nhỏ"
        reasoning = (
            "Mức vi phạm cao trong khi giá trị khách hàng và rủi ro khi từ chối chưa đủ lớn "
            "để biện minh cho ngoại lệ."
        )
        reject_risk = "medium"
        recommendation_hint = "reject"
        optimizer_action = "reject_with_apology"
        optimizer_text = "Từ chối lịch sự, có thể cân nhắc voucher nhỏ nếu cần giảm căng thẳng."
        protected = 311_500
        net = 311_500
        suggested = (
            f"Anh/chị {profile.full_name} ơi, bên em rất tiếc vì trải nghiệm lần này chưa như kỳ vọng. "
            "Hiện tại bên em chưa thể sắp xếp hoàn tiền cho trường hợp này, nhưng em xin gửi lời xin lỗi "
            "và có thể hỗ trợ một ưu đãi nhỏ cho đơn tiếp theo ạ."
        )
        violation = 9
        severity = "severe"
        policy_reason = "Quá hạn 15 ngày và lý do chưa thuyết phục, mức độ vi phạm cao."
        cx_score = 4
        summary = f"{profile.full_name} là khách giá trị thấp, quan hệ còn mới và nguy cơ churn ở mức trung bình."
        approve_risk = "high"
        approve_detail = (
            f"Tỷ lệ chi phí phê duyệt = {order_value:,.0f}/{customer_ltv:,.0f} = 1.00, "
            "quá đắt so với giá trị khách hàng."
        )
        reject_detail = (
            f"Doanh thu có nguy cơ mất = {customer_ltv:,.0f} x 0.35 "
            f"(mức churn cơ sở của Standard) = {customer_ltv * 0.35:,.0f} VND."
        )
        reject_consequence = "Mất một khách giá trị thấp, tác động tài chính còn giới hạn."
        churn_model = "Mô hình giả định: nhóm Standard có churn cơ sở 0.35"
        revenue_formula = f"= {customer_ltv:,.0f} x 0.35 (mức churn cơ sở của Standard)"
        reject_net = "-890,000 VND"
    else:
        score = 7.4
        level = "HIGH"
        final = "PHÊ DUYỆT - Đổi sang store credit 890,000 VND"
        reasoning = (
            "Mức vi phạm nhẹ nhưng rủi ro khi từ chối lại cao. Giá trị khách hàng và phần doanh thu "
            "được bảo vệ lớn hơn chi phí phê duyệt."
        )
        reject_risk = "high"
        recommendation_hint = "approve"
        optimizer_action = "approve_store_credit"
        optimizer_text = "Chấp nhận đổi sang store credit để giữ doanh thu trong hệ thống và bảo vệ LTV."
        protected = 2_925_000
        net = 2_035_000
        suggested = (
            f"Chị {profile.full_name} ơi, bên em rất tiếc vì chị gặp bất tiện trong lúc đi công tác. "
            "Bên em muốn hỗ trợ chị bằng cách đổi sang store credit 890,000 VND để chị có thể dùng "
            "cho bất kỳ sản phẩm phù hợp nào sau đó ạ."
        )
        violation = 4
        severity = "minor"
        policy_reason = "Quá hạn 3 ngày, vi phạm nhẹ và có thể cân nhắc linh hoạt cho nhóm VIP."
        cx_score = 7.5
        summary = f"{profile.full_name} là khách VIP có giá trị cao, nếu từ chối có nguy cơ làm giảm lòng trung thành."
        approve_risk = "medium"
        approve_detail = (
            f"Tỷ lệ chi phí phê duyệt = {order_value:,.0f}/{customer_ltv:,.0f} = 0.20, "
            "chấp nhận được để giữ chân khách VIP."
        )
        reject_detail = (
            f"Doanh thu có nguy cơ mất = {customer_ltv:,.0f} x 0.65 "
            f"(mức churn cơ sở của VIP) = {customer_ltv * 0.65:,.0f} VND."
        )
        reject_consequence = "Nguy cơ mất khách VIP và ảnh hưởng đến doanh thu lặp lại."
        churn_model = "Mô hình giả định: nhóm VIP có churn cơ sở 0.65"
        revenue_formula = f"= {customer_ltv:,.0f} x 0.65 (mức churn cơ sở của VIP)"
        reject_net = "-4,500,000 VND"

    return {
        "exception_score": score,
        "exception_level": level,
        "exception_score_formula": "Mock fallback formula",
        "customer_profile": profile.model_dump(),
        "agents": {
            "policy_guardian": {
                "violation_level": violation,
                "compliant": violation == 0,
                "severity": severity,
                "reason": policy_reason,
            },
            "customer_advocate": {
                "cx_risk_score": cx_score,
                "customer_tier": customer_tier,
                "ltv_signal": "high" if customer_ltv >= 3_000_000 else "medium",
                "churn_risk_if_reject": 0.65 if customer_tier == "VIP" else 0.35,
                "churn_risk_label": "Mô hình giả định - không phải dữ liệu lịch sử",
                "customer_summary": summary,
            },
            "business_optimizer": {
                "optimal_action": optimizer_action,
                "recommendation": optimizer_text,
                "estimated_cost": 0 if scenario_key == "high" else order_value,
                "revenue_protection": protected,
                "net_benefit": net,
            },
            "risk_analyst": {
                "approve_risk": approve_risk,
                "approve_risk_detail": approve_detail,
                "reject_risk": reject_risk,
                "reject_risk_detail": reject_detail,
                "reject_consequence": reject_consequence,
                "recommendation_hint": recommendation_hint,
            },
            "synthesizer": {
                "final_recommendation": final,
                "confidence": "high",
                "reasoning": reasoning,
            },
        },
        "simulator": {
            "if_approve": {
                "cost": 0 if scenario_key == "high" else order_value,
                "cost_formula": "= giá trị đơn hàng",
                "revenue_protected": protected,
                "revenue_protected_formula": revenue_formula,
                "net_outcome": f"+{net:,.0f} VND" if net >= 0 else f"{net:,.0f} VND",
            },
            "if_reject": {
                "churn_risk": reject_risk.upper(),
                "churn_model": churn_model,
                "revenue_at_risk": protected,
                "revenue_at_risk_formula": revenue_formula,
                "net_outcome": reject_net,
            },
        },
        "suggested_response": suggested,
        "organizational_memory": memory,
    }