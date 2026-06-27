"use client";

import { useState } from "react";

import { cn, normalizeRecommendation } from "./utils";

type ResponseScriptProps = {
  script: string;
  recommendation: string;
  revealStep: number;
};

export function ResponseScript({
  script,
  recommendation,
  revealStep,
}: ResponseScriptProps) {
  const [copied, setCopied] = useState(false);

  if (revealStep < 5) {
    return null;
  }

  const normalized = normalizeRecommendation(recommendation);
  const tone =
    normalized === "APPROVE"
      ? "bg-emerald-50 text-emerald-700"
      : normalized === "REJECT"
        ? "bg-red-50 text-red-600"
        : "bg-amber-50 text-amber-700";

  async function handleCopy() {
    await navigator.clipboard.writeText(script);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="animate-float rounded-[28px] border border-dashed border-amber-200 bg-amber-50/70 p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.26em] text-amber-700">
            💬 Suggested Response
          </p>
          <h2 className="font-display mt-2 text-2xl text-slate-900">
            Sẵn sàng gửi cho khách hàng
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Gợi ý câu trả lời giàu đồng cảm, không nhắc policy, có thể copy dùng ngay.
          </p>
        </div>
        <span className={cn("inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold", tone)}>
          {normalized}
        </span>
      </div>

      <blockquote className="mt-6 rounded-3xl border border-slate-200 bg-white px-6 py-5 text-base leading-8 text-slate-800">
        {script}
      </blockquote>

      <button
        type="button"
        onClick={handleCopy}
        className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-500 px-5 py-4 text-sm font-semibold text-white transition hover:brightness-110"
      >
        {copied ? "✅ Đã sao chép!" : "📋 Sao chép nội dung"}
      </button>

      <div className="mt-4 inline-flex rounded-full border border-slate-200 bg-white px-4 py-2 text-xs text-slate-600">
        ✨ Đồng cảm · Không nhắc policy · Sẵn sàng gửi
      </div>
    </section>
  );
}