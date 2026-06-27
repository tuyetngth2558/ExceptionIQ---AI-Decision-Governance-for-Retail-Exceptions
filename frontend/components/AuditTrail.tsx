"use client";

import { useState } from "react";

import { cn } from "./utils";

type AuditTrailProps = {
  revealStep: number;
};

export function AuditTrail({ revealStep }: AuditTrailProps) {
  const [decision, setDecision] = useState<"approve" | "reject" | null>(null);

  if (revealStep < 5) {
    return null;
  }

  return (
    <section className="glass-card animate-float rounded-[28px] p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-violet-600">
            Audit Trail
          </p>
          <h2 className="font-display mt-2 text-2xl text-slate-900">
            Mô phỏng quyết định cuối của quản lý
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Chọn một quyết định để hiển thị learning loop cho judge.
          </p>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setDecision("approve")}
            className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 transition hover:bg-emerald-100"
          >
            Phê duyệt
          </button>
          <button
            type="button"
            onClick={() => setDecision("reject")}
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-100"
          >
            Từ chối
          </button>
        </div>
      </div>

      {decision ? (
        <div
          className={cn(
            "mt-5 rounded-2xl border px-5 py-4 text-sm font-medium",
            decision === "approve"
              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-700",
          )}
        >
          ✅ Quyết định đã được ghi vào Audit Trail, outcome sẽ được theo dõi trong 90 ngày để cập nhật Organizational Memory.
        </div>
      ) : null}
    </section>
  );
}