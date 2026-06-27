"use client";

import { useEffect, useRef, useState } from "react";

import { AgentDebate } from "../components/AgentDebate";
import { AuditTrail } from "../components/AuditTrail";
import { DecisionZone } from "../components/DecisionZone";
import { ExceptionScore } from "../components/ExceptionScore";
import { InputForm } from "../components/InputForm";
import { OrganizationalMemory } from "../components/OrganizationalMemory";
import { ResponseScript } from "../components/ResponseScript";
import { Simulator } from "../components/Simulator";
import {
  CustomerProfile,
  ExceptionRequest,
  ExceptionResponse,
  ScenarioRecord,
} from "../components/types";
import { cn, normalizeRecommendation } from "../components/utils";

const API_BASE = "http://localhost:8000";
const SESSION_STORAGE_KEY = "exceptioniq.employee.session";

type EmployeeSession = {
  employeeId: string;
  fullName: string;
  role: "CS_AGENT" | "TEAM_LEAD" | "MANAGER";
  store: string;
};

const EMPLOYEE_DIRECTORY: Record<
  string,
  EmployeeSession & {
    password: string;
  }
> = {
  "cs001@exceptioniq.vn": {
    employeeId: "CS001",
    fullName: "Nguyễn Thu Hà",
    role: "CS_AGENT",
    store: "Canifa Flagship HCM",
    password: "CS001@2026",
  },
  "lead008@exceptioniq.vn": {
    employeeId: "LEAD008",
    fullName: "Trần Minh Châu",
    role: "TEAM_LEAD",
    store: "Juno District 1",
    password: "Lead008@2026",
  },
  "manager01@exceptioniq.vn": {
    employeeId: "MGR001",
    fullName: "Lê Hoàng Nam",
    role: "MANAGER",
    store: "Exception Desk Vietnam",
    password: "Manager01@2026",
  },
};

const fallbackScenarios: ScenarioRecord = {
  medium: {
    customer_id: "CUS-VIP-001",
    case_description:
      "Khách hàng yêu cầu đổi trả áo khoác sau 33 ngày vì bận đi công tác nước ngoài, không kịp kiểm tra hàng.",
    order_value: 890000,
    days_past_policy: 3,
    policy_limit_days: 30,
    defect_confirmed: false,
    exception_type_hint: "return_window_override",
  },
  high: {
    customer_id: "CUS-STD-015",
    case_description:
      "Khách hàng yêu cầu hoàn tiền mặt toàn bộ đơn hàng sau 45 ngày vì không thích màu sắc nữa. Không có lý do hợp lệ.",
    order_value: 890000,
    days_past_policy: 15,
    policy_limit_days: 30,
    defect_confirmed: false,
    exception_type_hint: "late_return_no_reason",
  },
  low: {
    customer_id: "CUS-PLT-200",
    case_description:
      "Khách hàng phát hiện quần bị lỗi đường may ngay khi mặc lần đầu. Có ảnh chứng minh rõ ràng. Yêu cầu đổi sản phẩm mới.",
    order_value: 2100000,
    days_past_policy: 0,
    policy_limit_days: 30,
    defect_confirmed: true,
    exception_type_hint: "defect_override",
  },
};

const loadingMessages = [
  "Policy Guardian đang kiểm tra vi phạm...",
  "Customer Advocate đang đánh giá giá trị khách hàng...",
  "Business Optimizer đang tính chi phí tối ưu...",
  "Risk Analyst đang mô phỏng rủi ro...",
  "Decision Synthesizer đang tổng hợp đánh giá cuối cùng...",
];

export default function HomePage() {
  const [session, setSession] = useState<EmployeeSession | null>(null);
  const [loginEmail, setLoginEmail] = useState("manager01@exceptioniq.vn");
  const [loginPassword, setLoginPassword] = useState("Manager01@2026");
  const [loginError, setLoginError] = useState("");
  const [scenarios, setScenarios] = useState<ScenarioRecord>(fallbackScenarios);
  const [customerProfiles, setCustomerProfiles] = useState<Record<string, CustomerProfile>>({});
  const [activeScenario, setActiveScenario] = useState("medium");
  const [formData, setFormData] = useState<ExceptionRequest>(fallbackScenarios.medium);
  const [results, setResults] = useState<ExceptionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [revealStep, setRevealStep] = useState(0);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const revealTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SESSION_STORAGE_KEY);
      if (!stored) {
        return;
      }
      const parsedSession = JSON.parse(stored) as EmployeeSession;
      const canonicalEmployee = Object.values(EMPLOYEE_DIRECTORY).find(
        (employee) => employee.employeeId === parsedSession.employeeId,
      );

      if (canonicalEmployee) {
        const canonicalSession: EmployeeSession = {
          employeeId: canonicalEmployee.employeeId,
          fullName: canonicalEmployee.fullName,
          role: canonicalEmployee.role,
          store: canonicalEmployee.store,
        };
        setSession(canonicalSession);
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(canonicalSession));
        return;
      }

      setSession(parsedSession);
    } catch {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialData() {
      try {
        const [scenarioResponse, profileResponse] = await Promise.all([
          fetch(`${API_BASE}/scenarios`),
          fetch(`${API_BASE}/customer-profiles`),
        ]);
        if (!scenarioResponse.ok || !profileResponse.ok) {
          throw new Error("Unable to fetch initial data");
        }
        const scenarioData = (await scenarioResponse.json()) as ScenarioRecord;
        const profileData = (await profileResponse.json()) as Record<string, CustomerProfile>;
        if (!active) {
          return;
        }
        setScenarios(scenarioData);
        setCustomerProfiles(profileData);
        setFormData(scenarioData.medium ?? fallbackScenarios.medium);
      } catch {
        if (!active) {
          return;
        }
        setScenarios(fallbackScenarios);
        setFormData(fallbackScenarios.medium);
      }
    }

    loadInitialData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "1") applyScenario("medium");
      if (event.key === "2") applyScenario("high");
      if (event.key === "3") applyScenario("low");
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [scenarios]);

  useEffect(() => {
    if (!loading) {
      setLoadingMessageIndex(0);
      return;
    }

    let cycleTimer: number | null = null;
    const delayTimer = window.setTimeout(() => {
      cycleTimer = window.setInterval(() => {
        setLoadingMessageIndex((current) => (current + 1) % loadingMessages.length);
      }, 1500);
    }, 3000);

    return () => {
      window.clearTimeout(delayTimer);
      if (cycleTimer) {
        window.clearInterval(cycleTimer);
      }
    };
  }, [loading]);

  useEffect(() => {
    return () => {
      if (revealTimerRef.current) {
        window.clearInterval(revealTimerRef.current);
      }
    };
  }, []);

  function applyScenario(scenarioKey: string) {
    const next = scenarios[scenarioKey] ?? fallbackScenarios[scenarioKey];
    if (!next) return;
    setActiveScenario(scenarioKey);
    setFormData(next);
    setResults(null);
    setRevealStep(0);
    setErrorMessage("");
  }

  function handleFieldChange<K extends keyof ExceptionRequest>(field: K, value: ExceptionRequest[K]) {
    setFormData((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit() {
    if (revealTimerRef.current) {
      window.clearInterval(revealTimerRef.current);
    }
    setLoading(true);
    setRevealStep(0);
    setErrorMessage("");
    setResults(null);

    try {
      const response = await fetch(`${API_BASE}/analyze-exception`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      const data = (await response.json()) as ExceptionResponse;
      setResults(data);
      setLoading(false);

      let step = 0;
      revealTimerRef.current = window.setInterval(() => {
        step += 1;
        setRevealStep(step);
        if (step >= 5 && revealTimerRef.current) {
          window.clearInterval(revealTimerRef.current);
          revealTimerRef.current = null;
        }
      }, 700);
    } catch {
      setLoading(false);
      setErrorMessage("Không thể gọi API phân tích. Hãy kiểm tra backend tại localhost:8000.");
    }
  }

  const recommendation = results
    ? normalizeRecommendation(results.agents.synthesizer.final_recommendation)
    : "APPROVE";
  const selectedCustomerProfile = customerProfiles[formData.customer_id] ?? results?.customer_profile ?? null;

  function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = loginEmail.trim().toLowerCase();
    const employee = EMPLOYEE_DIRECTORY[normalizedEmail];

    if (!employee || employee.password !== loginPassword) {
      setLoginError("Thông tin đăng nhập chưa đúng. Hãy dùng tài khoản demo của nhân viên.");
      return;
    }

    const nextSession: EmployeeSession = {
      employeeId: employee.employeeId,
      fullName: employee.fullName,
      role: employee.role,
      store: employee.store,
    };

    setLoginError("");
    setSession(nextSession);
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
  }

  function handleLogout() {
    setSession(null);
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }

  if (!session) {
    return (
      <EmployeeLoginScreen
        email={loginEmail}
        password={loginPassword}
        error={loginError}
        onEmailChange={setLoginEmail}
        onPasswordChange={setLoginPassword}
        onSubmit={handleLoginSubmit}
      />
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950 lg:h-screen lg:overflow-hidden">
      <div className="lg:grid lg:h-screen lg:grid-cols-[296px_minmax(0,1fr)]">
        <EmployeeSidebar session={session} onLogout={handleLogout} />

        <section className="min-w-0 lg:h-screen lg:overflow-hidden">
          <header className="border-b border-slate-200 bg-white px-5 py-5 sm:px-8">
            <h1 className="text-2xl font-semibold text-slate-950">Tổng quan</h1>
            <p className="mt-2 text-sm font-medium text-slate-500">
              Phân tích ngoại lệ, quyết định xử lý và tiến độ review của đội CS.
            </p>
          </header>

          <div className="px-4 py-4 sm:px-6 lg:h-[calc(100vh-93px)] lg:overflow-hidden lg:px-8 lg:py-6">

        {results?.is_fallback_mode ? (
          <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-3 text-sm font-medium text-amber-700">
            ⚠️ Sample Mode — Đang hiển thị demo data. AI service không khả dụng hoặc đang dùng mock fallback.
          </div>
        ) : null}

        <div className="grid gap-6 lg:h-full lg:min-h-0 xl:grid-cols-[420px_minmax(0,1fr)]">
          <InputForm
            formData={formData}
            selectedCustomerProfile={selectedCustomerProfile}
            loading={loading}
            scenarios={scenarios}
            activeScenario={activeScenario}
            onFieldChange={handleFieldChange}
            onScenarioSelect={applyScenario}
            onSubmit={handleSubmit}
          />

          <section className="space-y-5 xl:min-h-0 xl:overflow-y-auto xl:pr-2">
            {results && revealStep >= 5 ? (
              <FinalDecisionBanner recommendation={recommendation} />
            ) : null}

            {results && revealStep >= 5 ? (
              <DecisionZone
                zone={results.decision_zone}
                config={results.decision_zone_config}
                revealStep={revealStep}
              />
            ) : null}

            {loading ? (
              <LoadingState message={loadingMessages[loadingMessageIndex]} />
            ) : errorMessage ? (
              <ErrorState message={errorMessage} />
            ) : !results ? (
              <EmptyState />
            ) : (
              <>
                <AgentDebate agents={results.agents} revealStep={revealStep} />
                <ExceptionScore
                  score={results.exception_score}
                  level={results.exception_level}
                  agents={results.agents}
                  customerLtv={results.customer_profile.customer_ltv}
                  formula={results.exception_score_formula}
                  revealStep={revealStep}
                />
                <OrganizationalMemory memory={results.organizational_memory} revealStep={revealStep} />
                <Simulator simulator={results.simulator} revealStep={revealStep} />
                <ResponseScript
                  script={results.suggested_response}
                  recommendation={results.agents.synthesizer.final_recommendation}
                  revealStep={revealStep}
                />
                <AuditTrail revealStep={revealStep} />
              </>
            )}

            <footer className="px-2 py-4 text-center text-xs uppercase tracking-[0.24em] text-slate-500">
              ExceptionIQ · AI Exception Intelligence · Built at Codex Hackathon
            </footer>
          </section>
        </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function EmployeeSidebar({
  session,
  onLogout,
}: {
  session: EmployeeSession;
  onLogout: () => void;
}) {
  const navItems = [
    { label: "Tổng quan", marker: "01", active: true },
    { label: "Phân tích ngoại lệ", marker: "02", active: false },
    { label: "Bộ nhớ tổ chức", marker: "03", active: false },
    { label: "Nhật ký", marker: "04", active: false },
  ];

  return (
    <aside className="flex border-b border-slate-200 bg-white lg:h-screen lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex min-h-[92px] flex-1 items-center gap-3 px-5 lg:flex-none lg:px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-950 text-sm font-semibold text-white">
          IQ
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-slate-950">ExceptionIQ</p>
          <p className="truncate text-sm text-slate-500">Retail decision workspace</p>
        </div>
      </div>

      <nav className="hidden flex-1 px-3 py-5 lg:block">
        <div className="space-y-2">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm font-semibold transition",
                item.active
                  ? "bg-red-600 text-white shadow-sm shadow-red-200"
                  : "text-slate-700 hover:bg-slate-100",
              )}
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-md text-[10px]",
                  item.active ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500",
                )}
              >
                {item.marker}
              </span>
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      <div className="hidden border-t border-slate-200 p-4 lg:block">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-700">
            {getEmployeeInitials(session.fullName)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-950">{session.fullName}</p>
            <p className="truncate text-xs uppercase tracking-wide text-slate-500">{formatRole(session.role)}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="mt-4 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Đăng xuất
        </button>
      </div>

      <button
        type="button"
        onClick={onLogout}
        className="mr-4 self-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 lg:hidden"
      >
        Đăng xuất
      </button>
    </aside>
  );
}

function EmployeeLoginScreen({
  email,
  password,
  error,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: {
  email: string;
  password: string;
  error: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <main className="grid min-h-screen bg-slate-50 lg:grid-cols-[0.88fr_1.12fr]">
      <section className="relative flex min-h-[42vh] flex-col justify-between overflow-hidden bg-slate-950 px-8 py-8 text-white sm:px-12 lg:min-h-screen lg:px-14 lg:py-16">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_32%_20%,rgba(124,58,237,0.42),transparent_32%),radial-gradient(circle_at_18%_82%,rgba(14,165,233,0.28),transparent_30%),linear-gradient(135deg,#0f172a_0%,#1e1b4b_52%,#0f172a_100%)]" />
        <div className="relative">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-sm font-semibold text-slate-950">
            IQ
          </div>

          <div className="mt-20 max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-200">
              ExceptionIQ Workspace
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight sm:text-5xl">
              Nền tảng quản trị quyết định ngoại lệ cho đội CS bán lẻ
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-slate-300">
              Hỗ trợ nhân viên xử lý case vượt policy bằng phân tích đa agent, simulator và giải thích có thể audit.
            </p>

            <div className="mt-8 space-y-4">
              {[
                ["Governance", "Kiểm soát quyết định thay vì chỉ tự động hóa ticket."],
                ["Organizational Memory", "Ghi nhớ pattern xử lý để cải thiện policy theo thời gian."],
                ["Explainable Simulator", "So sánh hệ quả approve/reject trước khi hành động."],
              ].map(([title, description]) => (
                <div key={title} className="rounded-lg border border-white/15 bg-white/8 px-5 py-4 backdrop-blur">
                  <p className="text-sm font-semibold text-white">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-300">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="relative mt-10 text-xs text-slate-500">© 2026 ExceptionIQ · Internal demo</p>
      </section>

      <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-[500px]">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-violet-600">Nhân viên nội bộ</p>
          <h2 className="mt-4 text-3xl font-bold text-slate-950">Đăng nhập</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Sử dụng tài khoản nhân viên để truy cập workspace ExceptionIQ.
          </p>

          <form className="mt-9 space-y-5" onSubmit={onSubmit}>
            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => onEmailChange(event.target.value)}
                className="h-13 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                placeholder="manager01@exceptioniq.vn"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-medium text-slate-700">Mật khẩu</span>
              <input
                type="password"
                value={password}
                onChange={(event) => onPasswordChange(event.target.value)}
                className="h-13 w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                placeholder="Nhập mật khẩu"
              />
            </label>

            {error ? (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              className="w-full rounded-lg bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
            >
              Đăng nhập
            </button>
          </form>

          <div className="mt-10 rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm font-semibold text-slate-900">Tài khoản thử nghiệm</p>
            <div className="mt-4 space-y-2 font-mono text-sm text-slate-600">
              <p>manager01@exceptioniq.vn · Manager01@2026</p>
              <p>lead008@exceptioniq.vn · Lead008@2026</p>
              <p>cs001@exceptioniq.vn · CS001@2026</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function formatRole(role: EmployeeSession["role"]) {
  if (role === "CS_AGENT") {
    return "CS Agent";
  }
  if (role === "TEAM_LEAD") {
    return "Team Lead";
  }
  return "Manager";
}

function getEmployeeInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function EmptyState() {
  return (
    <section className="glass-card panel-grid flex min-h-[70vh] flex-col items-center justify-center rounded-[32px] px-8 py-12 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-violet-200 bg-violet-50 text-4xl">
        AI
      </div>
      <h2 className="font-display mt-6 text-3xl font-semibold text-slate-900">
        Nhập customer_id và phân tích để xem Exception Intelligence
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
        Chọn một scenario hoặc nhập customer_id thực tế ở panel bên trái. Backend sẽ tự lookup hồ sơ
        khách hàng mock trước khi tạo phân tích exception.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3 text-xs text-slate-500">
        <span className="rounded-full border border-slate-200 bg-white px-4 py-2">Shortcut 1: VIP Late Return</span>
        <span className="rounded-full border border-slate-200 bg-white px-4 py-2">Shortcut 2: Standard Abuse</span>
        <span className="rounded-full border border-slate-200 bg-white px-4 py-2">Shortcut 3: Platinum Defect</span>
      </div>
    </section>
  );
}

function LoadingState({ message }: { message: string }) {
  return (
    <section className="glass-card rounded-[32px] p-6 lg:p-7">
      <div className="flex items-center gap-3">
        <div className="h-3 w-3 rounded-full bg-violet-500 animate-ping" />
        <div className="text-sm font-medium text-violet-700">{message}</div>
      </div>
      <div className="mt-6">
        <AgentDebate loading revealStep={0} />
      </div>
    </section>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <section className="glass-card rounded-[32px] border border-red-400/25 p-8 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-3xl">
        !
      </div>
      <h2 className="font-display mt-5 text-2xl text-slate-900">Backend chưa phản hồi</h2>
      <p className="mt-3 text-sm leading-7 text-slate-600">{message}</p>
    </section>
  );
}

function FinalDecisionBanner({ recommendation }: { recommendation: "APPROVE" | "REJECT" | "ESCALATE" }) {
  const config =
    recommendation === "APPROVE"
      ? {
          text: "ĐỀ XUẤT PHÊ DUYỆT",
          tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
        }
      : recommendation === "REJECT"
        ? {
            text: "ĐỀ XUẤT TỪ CHỐI",
            tone: "border-red-200 bg-red-50 text-red-600",
          }
        : {
            text: "ĐỀ XUẤT CHUYỂN CẤP",
            tone: "border-amber-200 bg-amber-50 text-amber-700",
          };

  return (
    <section
      className={cn(
        "animate-float animate-pulse-border rounded-[28px] border px-6 py-5 text-center text-lg font-semibold tracking-[0.18em]",
        config.tone,
      )}
    >
      {config.text}
    </section>
  );
}

