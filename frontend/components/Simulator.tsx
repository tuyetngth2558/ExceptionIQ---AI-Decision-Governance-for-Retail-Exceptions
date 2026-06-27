"use client";

import { SimulatorData } from "./types";
import { formatCurrency } from "./utils";

type SimulatorProps = {
  simulator: SimulatorData;
  revealStep: number;
};

export function Simulator({ simulator, revealStep }: SimulatorProps) {
  if (revealStep < 5) {
    return null;
  }

  const betterApprove = simulator.if_approve.net_outcome.startsWith("+");

  return (
    <section className="glass-card animate-float rounded-[28px] p-6 lg:p-7">
      <div className="flex flex-col gap-2">
        <p className="text-xs uppercase tracking-[0.26em] text-violet-600">
          🔮 Exception Simulator
        </p>
        <h2 className="font-display text-2xl text-slate-900">
          So sánh outcome dựa trên công thức
        </h2>
        <p className="text-sm text-slate-600">
          Tất cả con số bên dưới đều được tính từ công thức rõ ràng, không phải AI đoán mò.
        </p>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-2">
        <SimulatorCard
          tone="green"
          title="✅ Nếu phê duyệt"
          rows={[
            ["Chi phí", formatCurrency(simulator.if_approve.cost)],
            ["Công thức", simulator.if_approve.cost_formula],
            ["Doanh thu được bảo vệ", formatCurrency(simulator.if_approve.revenue_protected)],
            ["Công thức bảo vệ", simulator.if_approve.revenue_protected_formula],
          ]}
          net={simulator.if_approve.net_outcome}
          footnote="📊 Tính toán theo công thức"
        />
        <SimulatorCard
          tone="red"
          title="❌ Nếu từ chối"
          rows={[
            [
              "Rủi ro churn",
              simulator.if_reject.churn_risk_level || simulator.if_reject.churn_risk || "HIGH",
            ],
            ["Mô hình", simulator.if_reject.churn_model],
            ["Doanh thu có nguy cơ mất", formatCurrency(simulator.if_reject.revenue_at_risk)],
            ["Công thức rủi ro", simulator.if_reject.revenue_at_risk_formula],
          ]}
          net={simulator.if_reject.net_outcome}
          footnote="📊 Mô hình benchmark ngành"
        />
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-600">
        <span className="font-medium text-slate-900">Khuyến nghị của AI → </span>
        {betterApprove
          ? "Approve path đang bảo vệ outcome tốt hơn cho business và customer."
          : "Reject path đang an toàn hơn theo cost/risk hiện tại."}
      </div>
    </section>
  );
}

function SimulatorCard({
  tone,
  title,
  rows,
  net,
  footnote,
}: {
  tone: "green" | "red";
  title: string;
  rows: Array<[string, string]>;
  net: string;
  footnote: string;
}) {
  const toneClass =
    tone === "green"
      ? "border-emerald-200 bg-emerald-50"
      : "border-red-200 bg-red-50";
  const netClass = tone === "green" ? "text-emerald-700" : "text-red-600";

  return (
    <div className={`rounded-3xl border p-5 ${toneClass}`}>
      <div className="text-lg font-semibold text-slate-900">{title}</div>
      <div className="mt-4 space-y-4">
        {rows.map(([label, value]) => (
          <div key={label}>
            <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
            <div className="mt-1 text-sm leading-6 text-slate-700">{value}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-white/80 p-4">
        <div className="text-xs uppercase tracking-[0.2em] text-slate-500">Net Outcome</div>
        <div className={`mt-2 text-3xl font-semibold ${netClass}`}>{net}</div>
      </div>
      <div className="mt-4 text-xs text-slate-500">{footnote}</div>
    </div>
  );
}