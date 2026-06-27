"use client";

import { CustomerProfile, ExceptionRequest, ScenarioRecord } from "./types";
import { cn, formatCurrency } from "./utils";

type InputFormProps = {
  formData: ExceptionRequest;
  selectedCustomerProfile: CustomerProfile | null;
  loading: boolean;
  scenarios: ScenarioRecord;
  activeScenario: string;
  onFieldChange: <K extends keyof ExceptionRequest>(
    field: K,
    value: ExceptionRequest[K],
  ) => void;
  onScenarioSelect: (scenarioKey: string) => void;
  onSubmit: () => void;
};

const scenarioMeta: Record<
  string,
  { chip: string; title: string; subtitle: string; accent: string }
> = {
  medium: {
    chip: "MEDIUM Case",
    title: "VIP Late Return",
    subtitle: "Phê duyệt với store credit",
    accent: "from-amber-400 to-orange-500",
  },
  high: {
    chip: "HIGH Case",
    title: "Standard Abuse",
    subtitle: "Từ chối hoặc voucher nhỏ",
    accent: "from-orange-500 to-red-500",
  },
  low: {
    chip: "LOW Case",
    title: "Platinum Defect",
    subtitle: "Phê duyệt ngay lập tức",
    accent: "from-emerald-400 to-green-500",
  },
};

export function InputForm({
  formData,
  selectedCustomerProfile,
  loading,
  scenarios,
  activeScenario,
  onFieldChange,
  onScenarioSelect,
  onSubmit,
}: InputFormProps) {
  return (
    <aside className="glass-card panel-grid rounded-[28px] p-6 lg:p-7 xl:h-full xl:overflow-y-auto">
      <div className="mb-8">
        <div className="inline-flex items-center gap-3 rounded-full border border-violet-200 bg-violet-50 px-4 py-2 text-sm text-violet-700">
          <span className="text-lg">AI</span>
          <span className="font-medium">ExceptionIQ</span>
        </div>
        <h1 className="font-display mt-5 text-3xl font-semibold tracking-tight text-slate-900">
          AI Exception Intelligence
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Nhập `customer_id` để backend tự lấy hồ sơ mock CRM, sau đó phân tích ngoại lệ
          dựa trên dữ liệu khách hàng thay vì để nhân viên tự điền profile.
        </p>
      </div>

      <div className="mb-8 grid gap-3">
        {Object.entries(scenarioMeta).map(([key, meta]) => {
          const scenario = scenarios[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => onScenarioSelect(key)}
              className={cn(
                "rounded-2xl border px-4 py-4 text-left transition duration-200",
                activeScenario === key
                  ? "border-violet-200 bg-violet-50 shadow-lg shadow-violet-100"
                  : "border-slate-200 bg-white hover:bg-slate-50",
              )}
            >
              <div
                className={cn(
                  "mb-3 inline-flex rounded-full bg-gradient-to-r px-3 py-1 text-xs font-medium text-white",
                  meta.accent,
                )}
              >
                {meta.chip}
              </div>
              <div className="text-sm font-semibold text-slate-900">{meta.title}</div>
              <div className="mt-1 text-xs text-slate-600">{meta.subtitle}</div>
              {scenario ? (
                <div className="mt-3 text-xs text-slate-500">
                  {scenario.customer_id} · {scenario.days_past_policy} ngày quá hạn
                </div>
              ) : null}
            </button>
          );
        })}
      </div>

      <div className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Customer ID</span>
          <input
            type="text"
            value={formData.customer_id}
            onChange={(event) => onFieldChange("customer_id", event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
            placeholder="Ví dụ: CUS-VIP-001"
          />
        </label>

        {selectedCustomerProfile ? (
          <div className="rounded-3xl border border-violet-200 bg-violet-50/70 p-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs uppercase tracking-[0.22em] text-violet-600">
                  Hồ sơ khách hàng từ mock CRM
                </div>
                <div className="mt-2 text-lg font-semibold text-slate-900">
                  {selectedCustomerProfile.full_name}
                </div>
                <div className="mt-1 text-sm text-slate-600">
                  {selectedCustomerProfile.customer_id} · {selectedCustomerProfile.customer_tier}
                </div>
              </div>
              <div className="rounded-full bg-white px-3 py-1 text-xs font-medium text-violet-700">
                {selectedCustomerProfile.total_orders} đơn
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <ProfileStat label="LTV" value={formatCurrency(selectedCustomerProfile.customer_ltv)} />
              <ProfileStat label="Đơn gần nhất" value={formatCurrency(selectedCustomerProfile.last_order_value)} />
              <ProfileStat label="Gắn bó" value={`${selectedCustomerProfile.tenure_years} năm`} />
              <ProfileStat label="Đơn trung bình" value={formatCurrency(selectedCustomerProfile.average_order_value)} />
            </div>

            <div className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm leading-6 text-slate-700">
              <div className="font-medium text-slate-900">CRM Summary</div>
              <div className="mt-1">{selectedCustomerProfile.crm_summary}</div>
              <div className="mt-3 font-medium text-slate-900">Ghi chú churn</div>
              <div className="mt-1">{selectedCustomerProfile.churn_risk_note}</div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-sm text-slate-500">
            Nhập `customer_id` hợp lệ để backend tự lấy hồ sơ khách hàng mock trước khi phân tích.
          </div>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-slate-700">Mô tả tình huống</span>
          <textarea
            rows={7}
            value={formData.case_description}
            onChange={(event) => onFieldChange("case_description", event.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Giá trị đơn hàng (VND)"
            value={formData.order_value === undefined ? "" : String(formData.order_value)}
            onChange={(value) => onFieldChange("order_value", value ? Number(value) : undefined)}
          />
          <Field
            label="Số ngày quá hạn"
            value={String(formData.days_past_policy)}
            onChange={(value) => onFieldChange("days_past_policy", Number(value) || 0)}
          />
          <Field
            label="Policy tối đa (ngày)"
            value={String(formData.policy_limit_days)}
            onChange={(value) => onFieldChange("policy_limit_days", Number(value) || 30)}
          />
        </div>

        <label className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4">
          <div>
            <div className="text-sm font-medium text-slate-900">Sản phẩm bị lỗi (đã xác nhận)</div>
            <div className="mt-1 text-xs text-slate-500">
              Bật nếu đây là lỗi sản phẩm rõ ràng từ phía công ty
            </div>
          </div>
          <button
            type="button"
            aria-pressed={formData.defect_confirmed}
            onClick={() => onFieldChange("defect_confirmed", !formData.defect_confirmed)}
            className={cn(
              "relative h-8 w-14 rounded-full transition",
              formData.defect_confirmed ? "bg-emerald-500" : "bg-slate-300",
            )}
          >
            <span
              className={cn(
                "absolute top-1 h-6 w-6 rounded-full bg-white transition",
                formData.defect_confirmed ? "left-7" : "left-1",
              )}
            />
          </button>
        </label>
      </div>

      <button
        type="button"
        disabled={loading}
        onClick={onSubmit}
        className="mt-8 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-purple-500 px-5 py-4 text-sm font-semibold text-white shadow-xl shadow-violet-200 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? "Đang phân tích ngoại lệ..." : "Phân Tích Ngoại Lệ"}
      </button>
    </aside>
  );
}

function ProfileStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white bg-white px-4 py-3">
      <div className="text-xs uppercase tracking-[0.2em] text-slate-500">{label}</div>
      <div className="mt-2 text-sm font-medium text-slate-900">{value}</div>
    </div>
  );
}

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

function Field({ label, value, onChange }: FieldProps) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-slate-700">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20"
      />
    </label>
  );
}