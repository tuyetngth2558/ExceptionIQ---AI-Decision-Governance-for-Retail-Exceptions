"use client";

import { AgentMap } from "./types";
import {
  cn,
  formatCurrency,
  localizeAction,
  localizeRisk,
  localizeSeverity,
  localizeTierSignal,
} from "./utils";

type AgentDebateProps = {
  agents?: AgentMap;
  revealStep: number;
  loading?: boolean;
};

const loadingCards = [
  "⚖️ Policy Guardian đang kiểm tra...",
  "💙 Customer Advocate đang đánh giá...",
  "💰 Business Optimizer đang tính toán...",
  "⚠️ Risk Analyst đang phân tích...",
];

export function AgentDebate({ agents, revealStep, loading = false }: AgentDebateProps) {
  if (loading) {
    return (
      <section className="grid gap-4 md:grid-cols-2">
        {loadingCards.map((label) => (
          <div
            key={label}
            className="glass-card rounded-3xl border-l-4 border-l-white/20 p-5"
          >
            <div className="skeleton h-4 w-40 rounded-full" />
            <div className="skeleton mt-4 h-16 rounded-2xl" />
            <div className="skeleton mt-3 h-10 rounded-2xl" />
            <p className="mt-4 text-sm text-slate-500">{label}</p>
          </div>
        ))}
      </section>
    );
  }

  if (!agents) {
    return null;
  }

  const cards = [
    {
      key: "guardian",
      visible: revealStep >= 1,
      stripe: "border-l-violet-500",
      title: "⚖️ Policy Guardian",
      badge: `${agents.policy_guardian.violation_level}/10`,
      badgeTone:
        agents.policy_guardian.violation_level >= 7
          ? "bg-red-50 text-red-600"
          : agents.policy_guardian.violation_level >= 4
            ? "bg-amber-50 text-amber-700"
            : "bg-emerald-50 text-emerald-700",
      lines: [
        `Mức độ: ${localizeSeverity(agents.policy_guardian.severity)}`,
        agents.policy_guardian.reason,
      ],
    },
    {
      key: "advocate",
      visible: revealStep >= 2,
      stripe: "border-l-sky-400",
      title: "💙 Customer Advocate",
      badge: `${agents.customer_advocate.cx_risk_score}/10`,
      badgeTone:
        agents.customer_advocate.cx_risk_score >= 7
          ? "bg-red-50 text-red-600"
          : agents.customer_advocate.cx_risk_score >= 4
            ? "bg-amber-50 text-amber-700"
            : "bg-emerald-50 text-emerald-700",
      lines: [
        `${agents.customer_advocate.customer_tier} · LTV ${localizeTierSignal(agents.customer_advocate.ltv_signal)}`,
        agents.customer_advocate.customer_summary,
      ],
    },
    {
      key: "optimizer",
      visible: revealStep >= 3,
      stripe: "border-l-amber-400",
      title: "💰 Business Optimizer",
      badge: localizeAction(agents.business_optimizer.optimal_action),
      badgeTone: "bg-emerald-50 text-emerald-700",
      lines: [
        agents.business_optimizer.recommendation,
        `Lợi ích ròng: ${formatCurrency(agents.business_optimizer.net_benefit)}`,
      ],
    },
    {
      key: "analyst",
      visible: revealStep >= 4,
      stripe: "border-l-rose-500",
      title: "⚠️ Risk Analyst",
      badge: localizeRisk(agents.risk_analyst.reject_risk),
      badgeTone:
        agents.risk_analyst.reject_risk === "high"
          ? "bg-red-50 text-red-600"
          : agents.risk_analyst.reject_risk === "medium"
            ? "bg-amber-50 text-amber-700"
            : "bg-emerald-50 text-emerald-700",
      lines: [
        `Rủi ro khi phê duyệt: ${localizeRisk(agents.risk_analyst.approve_risk)}`,
        agents.risk_analyst.reject_consequence,
      ],
    },
  ];

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-violet-600">
            Tranh luận giữa các agent
          </p>
          <h2 className="font-display mt-2 text-2xl text-slate-900">
            Bốn góc nhìn độc lập trước khi ra quyết định
          </h2>
        </div>
        <div className="rounded-full border border-slate-300/30 bg-white/55 px-4 py-2 text-xs text-slate-600">
          Reveal từng agent mỗi 700ms
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((card) =>
          card.visible ? (
            <div
              key={card.key}
              className={cn(
                "glass-card animate-float rounded-3xl border-l-4 p-5",
                card.stripe,
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-base font-semibold text-slate-900">{card.title}</h3>
                <span className={cn("rounded-full px-3 py-1 text-xs font-medium", card.badgeTone)}>
                  {card.badge}
                </span>
              </div>
              <div className="mt-4 space-y-3 text-sm text-slate-600">
                {card.lines.map((line) => (
                  <p key={line} className="leading-6">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div
              key={card.key}
              className="glass-card rounded-3xl border border-dashed border-slate-200 p-5 opacity-45"
            >
              <div className="skeleton h-4 w-32 rounded-full" />
              <div className="skeleton mt-4 h-14 rounded-2xl" />
              <div className="skeleton mt-3 h-10 rounded-2xl" />
            </div>
          ),
        )}
      </div>
    </section>
  );
}