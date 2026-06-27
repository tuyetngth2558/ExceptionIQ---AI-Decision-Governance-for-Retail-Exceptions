"use client";

import { DecisionZone as DecisionZoneType } from "./types";

const ZONE_CONFIG = {
  CS_CAN_APPROVE: {
    icon: "✅",
    title: "CS CÓ THỂ DUYỆT TRỰC TIẾP",
    subtitle: "Score dưới ngưỡng tự động phê duyệt. Không cần xin phép manager.",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    text: "text-emerald-700",
    badge: "bg-emerald-100 text-emerald-700",
  },
  CS_JUDGMENT_REQUIRED: {
    icon: "⚠️",
    title: "CẦN PHÁN ĐOÁN CỦA CS",
    subtitle: "Đọc phân tích agents và dùng script gợi ý trước khi quyết định.",
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-700",
  },
  ESCALATE_TO_MANAGER: {
    icon: "📤",
    title: "CHUYỂN LÊN MANAGER",
    subtitle: "Mức phức tạp vượt quá ngưỡng CS. Chuyển case lên senior manager.",
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    badge: "bg-red-100 text-red-700",
  },
} as const;

type Props = {
  zone: DecisionZoneType;
  config: {
    auto_approve_below: number;
    escalate_above: number;
    source: string;
  };
  revealStep: number;
};

export function DecisionZone({ zone, config, revealStep }: Props) {
  if (revealStep < 5) return null;

  const c = ZONE_CONFIG[zone];

  return (
    <section
      className={`animate-float rounded-[28px] border px-6 py-5 ${c.bg} ${c.border}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{c.icon}</span>
          <div>
            <p className={`text-xs font-semibold uppercase tracking-[0.22em] ${c.text}`}>
              Decision Zone
            </p>
            <p className={`mt-1 text-base font-bold tracking-[0.12em] ${c.text}`}>
              {c.title}
            </p>
            <p className="mt-1 text-sm text-slate-600">{c.subtitle}</p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${c.badge}`}>
            {zone.replace(/_/g, " ")}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-200 pt-3 text-xs text-slate-500">
        <span>
          Auto-approve nếu score &lt; <strong>{config.auto_approve_below}</strong>
        </span>
        <span>·</span>
        <span>
          Escalate nếu score &gt; <strong>{config.escalate_above}</strong>
        </span>
        <span>·</span>
        <span className="italic">{config.source}</span>
      </div>
    </section>
  );
}
