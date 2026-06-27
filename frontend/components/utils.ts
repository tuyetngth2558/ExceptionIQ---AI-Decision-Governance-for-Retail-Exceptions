export function formatCurrency(value: number) {
  return `${new Intl.NumberFormat("en-US").format(Math.round(value))} VND`;
}

export function formatPercent(value: number) {
  return `${Math.round(value * 100)}%`;
}

export function normalizeRecommendation(text: string) {
  const upper = text.toUpperCase();
  if (upper.includes("REJECT") || upper.includes("TỪ CHỐI")) {
    return "REJECT" as const;
  }
  if (upper.includes("ESCALATE") || upper.includes("CHUYỂN CẤP")) {
    return "ESCALATE" as const;
  }
  return "APPROVE" as const;
}

export function localizeSeverity(value: string) {
  const map: Record<string, string> = {
    none: "Không vi phạm",
    minor: "Vi phạm nhẹ",
    moderate: "Vi phạm vừa",
    severe: "Vi phạm nghiêm trọng",
  };
  return map[value] ?? value;
}

export function localizeRisk(value: string) {
  const map: Record<string, string> = {
    low: "Thấp",
    medium: "Trung bình",
    high: "Cao",
  };
  return map[value] ?? value;
}

export function localizeTierSignal(value: string) {
  const map: Record<string, string> = {
    high: "cao",
    medium: "trung bình",
    low: "thấp",
  };
  return map[value] ?? value;
}

export function localizeAction(value: string) {
  const map: Record<string, string> = {
    approve_exchange_immediately: "Đổi mới ngay",
    approve_store_credit: "Đổi sang store credit",
    reject_with_apology: "Từ chối kèm xin lỗi",
    partial_voucher: "Voucher một phần",
    small_voucher_goodwill: "Voucher thiện chí",
  };
  return map[value] ?? value.replaceAll("_", " ");
}

export function riskStringToScore(risk: string) {
  const normalized = risk.toLowerCase();
  if (normalized === "high") {
    return 8;
  }
  if (normalized === "medium") {
    return 5;
  }
  return 2;
}

export function cn(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}
