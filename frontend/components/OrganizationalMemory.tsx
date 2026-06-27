"use client";

import { OrganizationalMemory as OrganizationalMemoryType } from "./types";
import { formatPercent } from "./utils";

type OrganizationalMemoryProps = {
  memory: OrganizationalMemoryType;
  revealStep: number;
};

export function OrganizationalMemory({
  memory,
  revealStep,
}: OrganizationalMemoryProps) {
  if (revealStep < 5) {
    return null;
  }

  return (
    <section className="animate-float rounded-[28px] border border-dashed border-violet-200 bg-violet-50/70 p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-violet-600">
            🧬 Organizational Memory
          </p>
          <h2 className="font-display mt-2 text-2xl text-slate-900">
            Pattern library cho những ngoại lệ đã từng xuất hiện
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Thư viện pattern và benchmark tổng hợp cho demo, có thể thay bằng dữ liệu riêng của công ty trong production.
          </p>
        </div>
        <div className="inline-flex w-fit rounded-full bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700">
          🟡 Dữ liệu benchmark tổng hợp
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <div className="rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-medium text-violet-700">
          {memory.type_id} · {memory.type}
        </div>
        <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-slate-500">
          Source: {memory.data_source}
        </div>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <StatCard label="Lần xuất hiện tương tự" value={memory.occurrences.toLocaleString("en-US")} />
        <StatCard label="Tỷ lệ được phê duyệt" value={formatPercent(memory.approval_rate)} />
      </div>

      <blockquote className="mt-6 rounded-2xl border border-violet-200 bg-white px-5 py-4 text-sm italic leading-7 text-violet-700">
        {memory.policy_insight}
      </blockquote>
    </section>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5">
      <div className="text-xs uppercase tracking-[0.22em] text-slate-500">{label}</div>
      <div className="mt-3 text-3xl font-semibold text-slate-900">{value}</div>
    </div>
  );
}