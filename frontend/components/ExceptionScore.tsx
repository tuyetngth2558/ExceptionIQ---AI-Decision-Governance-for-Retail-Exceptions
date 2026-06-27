"use client";

import { useEffect, useState } from "react";

import { AgentMap } from "./types";
import { cn, riskStringToScore } from "./utils";

type ExceptionScoreProps = {
  score: number;
  level: string;
  agents: AgentMap;
  customerLtv: number;
  formula?: string;
  revealStep: number;
};

export function ExceptionScore({
  score,
  level,
  agents,
  customerLtv,
  formula,
  revealStep,
}: ExceptionScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (revealStep < 5) {
      return;
    }

    let frame = 0;
    const totalFrames = 45;
    const timer = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(frame / totalFrames, 1);
      setAnimatedScore(Number((score * progress).toFixed(1)));
      if (progress === 1) {
        window.clearInterval(timer);
      }
    }, 33);

    return () => window.clearInterval(timer);
  }, [revealStep, score]);

  const policyContribution = agents.policy_guardian.violation_level * 0.3;
  const customerContribution = agents.customer_advocate.cx_risk_score * 0.35;
  const riskScore = riskStringToScore(agents.risk_analyst.reject_risk);
  const riskContribution = riskScore * 0.2;
  const ltvFactor = Math.min(10, customerLtv / 500000);
  const ltvContribution = ltvFactor * 0.15;

  const tone =
    level === "HIGH"
      ? "bg-red-50 text-red-600"
      : level === "MEDIUM"
        ? "bg-amber-50 text-amber-700"
        : "bg-emerald-50 text-emerald-700";

  const barColor =
    level === "HIGH"
      ? "from-red-500 to-rose-400"
      : level === "MEDIUM"
        ? "from-amber-400 to-orange-400"
        : "from-emerald-400 to-green-400";

  return (
    <section className={cn("glass-card rounded-[28px] p-6 lg:p-7", revealStep >= 5 && "animate-float")}>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-violet-600">
            Điểm ngoại lệ
          </p>
          <h2 className="font-display mt-2 text-2xl text-slate-900">
            Dashboard mức độ phức tạp của ngoại lệ
          </h2>
        </div>
        <span className={cn("inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold", tone)}>
          MỨC NGOẠI LỆ: {level}
        </span>
      </div>

      <div className="mt-6 flex flex-col gap-6 xl:flex-row xl:items-center">
        <div className="min-w-[220px] rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center">
          <div className="font-display text-6xl font-semibold text-slate-900">
            {animatedScore.toFixed(1)}
          </div>
          <div className="mt-2 text-sm text-slate-500">/ 10 mức độ phức tạp</div>
        </div>

        <div className="flex-1">
          <div className="h-4 overflow-hidden rounded-full bg-slate-200">
            <div
              className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", barColor)}
              style={{ width: `${Math.min(score, 10) * 10}%` }}
            />
          </div>
          <div className="mt-3 text-sm text-slate-500">
            HIGH nghĩa là case phức tạp, không đồng nghĩa với từ chối.
          </div>
          {formula ? (
            <div className="mt-2 text-xs leading-5 text-slate-500">
              Công thức: {formula}
            </div>
          ) : null}
        </div>
      </div>

      <div className="mt-7 grid gap-3">
        <BreakdownRow
          label="⚖️ Policy Guardian"
          detail={`${agents.policy_guardian.violation_level.toFixed(1)} × 30% = ${policyContribution.toFixed(2)}`}
          value={policyContribution}
        />
        <BreakdownRow
          label="💙 Customer Advocate"
          detail={`${agents.customer_advocate.cx_risk_score.toFixed(1)} × 35% = ${customerContribution.toFixed(2)}`}
          value={customerContribution}
        />
        <BreakdownRow
          label="💰 Trọng số rủi ro"
          detail={`${riskScore.toFixed(1)} × 20% = ${riskContribution.toFixed(2)}`}
          value={riskContribution}
        />
        <BreakdownRow
          label="💎 Trọng số LTV"
          detail={`${ltvFactor.toFixed(1)} × 15% = ${ltvContribution.toFixed(2)}`}
          value={ltvContribution}
        />
      </div>
    </section>
  );
}

function BreakdownRow({
  label,
  detail,
  value,
}: {
  label: string;
  detail: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-sm font-medium text-slate-900">{label}</div>
          <div className="mt-1 text-xs text-slate-500">{detail}</div>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 md:max-w-48">
          <div
            className="h-full rounded-full bg-gradient-to-r from-violet-400 to-fuchsia-400"
            style={{ width: `${Math.min((value / 3.5) * 100, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}