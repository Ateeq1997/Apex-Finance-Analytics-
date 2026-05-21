"use client";

import { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format } from "date-fns";
import { Download, Plus, Search, Sparkles, TrendingUp, TriangleAlert } from "lucide-react";
import { initialData } from "@/lib/sample-data";
import { DashboardData } from "@/lib/types";
import { currency } from "@/lib/utils";
import { exportSummaryJson, exportTransactionsCsv } from "@/lib/export";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sidebar } from "@/components/dashboard/sidebar";
import { StatCard } from "@/components/dashboard/stat-card";
import { EntitySwitcher } from "@/components/dashboard/entity-switcher";
import { AiAssistant } from "@/components/dashboard/ai-assistant";
import { TransactionsTable } from "@/components/dashboard/transactions-table";

const COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];
const emptySubscribe = () => () => {};
type Frame = "6M" | "12M" | "YTD";
const VALID_SECTIONS = new Set([
  "overview",
  "transactions",
  "budgeting",
  "portfolio",
  "invoices",
  "goals",
  "currency",
  "assistant",
]);

const ENTITIES = [
  { id: "group", name: "Global Holdings", factor: 1 },
  { id: "na", name: "North America", factor: 0.62 },
  { id: "emea", name: "EMEA Division", factor: 0.38 },
  { id: "apac", name: "APAC Labs", factor: 0.44 },
];

function scaleMoney(value: number, factor: number) {
  return Math.round(value * factor);
}

function scaleDashboardData(data: DashboardData, factor: number): DashboardData {
  if (factor === 1) {
    return data;
  }

  return {
    ...data,
    revenueSeries: data.revenueSeries.map((item) => ({
      ...item,
      revenue: scaleMoney(item.revenue, factor),
      expenses: scaleMoney(item.expenses, factor),
    })),
    expenseCategories: data.expenseCategories.map((item) => ({
      ...item,
      value: scaleMoney(item.value, factor),
    })),
    portfolio: data.portfolio.map((item) => ({
      ...item,
      value: scaleMoney(item.value, factor),
    })),
    transactions: data.transactions.map((item) => ({
      ...item,
      amount: scaleMoney(item.amount, factor),
    })),
    budgets: data.budgets.map((item) => ({
      ...item,
      limit: scaleMoney(item.limit, factor),
      spent: scaleMoney(item.spent, factor),
    })),
    goals: data.goals.map((item) => ({
      ...item,
      target: scaleMoney(item.target, factor),
      current: scaleMoney(item.current, factor),
    })),
    invoices: data.invoices.map((item) => ({
      ...item,
      amount: scaleMoney(item.amount, factor),
    })),
    subscriptions: data.subscriptions.map((item) => ({
      ...item,
      amount: scaleMoney(item.amount, factor),
    })),
  };
}

function usePersistedData() {
  const [data, setData] = useState<DashboardData>(() => {
    if (typeof window === "undefined") {
      return initialData;
    }
    const raw = window.localStorage.getItem("finance-dashboard-data");
    return raw ? (JSON.parse(raw) as DashboardData) : initialData;
  });
  const isHydrated = useSyncExternalStore(emptySubscribe, () => true, () => false);

  const updateData = (next: DashboardData) => {
    setData(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("finance-dashboard-data", JSON.stringify(next));
    }
  };

  return { data, updateData, isHydrated };
}

function DashboardPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data, updateData, isHydrated } = usePersistedData();

  const pathSection = pathname.split("/").filter(Boolean)[0] ?? "";
  const querySection = searchParams.get("section") ?? "overview";
  const active = VALID_SECTIONS.has(pathSection)
    ? pathSection
    : VALID_SECTIONS.has(querySection)
      ? querySection
      : "overview";
  const queryFilter = searchParams.get("filter");
  const filter: "All" | "Income" | "Expense" | "Investment" =
    queryFilter === "Income" || queryFilter === "Expense" || queryFilter === "Investment"
      ? queryFilter
      : "All";
  const queryFrame = searchParams.get("frame");
  const frame: Frame = queryFrame === "6M" || queryFrame === "YTD" ? queryFrame : "12M";
  const search = searchParams.get("q") ?? "";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const entityId = searchParams.get("entity") ?? "group";

  const [growth, setGrowth] = useState(7);
  const [costPressure, setCostPressure] = useState(4);
  const [newTxTitle, setNewTxTitle] = useState("");
  const [newTxAmount, setNewTxAmount] = useState("");
  const [newTxType, setNewTxType] = useState<"Income" | "Expense" | "Investment">("Expense");

  const activeEntity = ENTITIES.find((item) => item.id === entityId) ?? ENTITIES[0];

  const updateQuery = (updates: Record<string, string | undefined>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const setActiveSection = (value: string) => {
    const nextSection = VALID_SECTIONS.has(value) ? value : "overview";
    const params = new URLSearchParams(searchParams.toString());
    params.delete("section");
    params.delete("page");
    const targetPath = nextSection === "overview" ? "/" : `/${nextSection}`;
    const query = params.toString();
    router.replace(query ? `${targetPath}?${query}` : targetPath, { scroll: false });
  };

  const entityData = useMemo(
    () => scaleDashboardData(data, activeEntity.factor),
    [data, activeEntity.factor],
  );

  const revenueData = useMemo(() => {
    if (frame === "6M") {
      return entityData.revenueSeries.slice(-6);
    }
    if (frame === "YTD") {
      const nowMonth = new Date().getMonth();
      return entityData.revenueSeries.slice(0, nowMonth + 1);
    }
    return entityData.revenueSeries;
  }, [entityData.revenueSeries, frame]);

  const revenueTotal = useMemo(
    () => revenueData.reduce((acc, item) => acc + item.revenue, 0),
    [revenueData],
  );
  const expenseTotal = useMemo(
    () => revenueData.reduce((acc, item) => acc + item.expenses, 0),
    [revenueData],
  );
  const netProfit = revenueTotal - expenseTotal;
  const portfolioValue = useMemo(
    () => entityData.portfolio.reduce((acc, item) => acc + item.value, 0),
    [entityData.portfolio],
  );
  const burnRate = expenseTotal / Math.max(revenueData.length, 1);
  const runwayMonths = burnRate ? Math.round((portfolioValue + netProfit) / burnRate) : 0;

  const transactions = useMemo(() => {
    return entityData.transactions.filter((tx) => {
      const searchMatch = tx.title.toLowerCase().includes(search.toLowerCase()) || tx.id.includes(search);
      const typeMatch = filter === "All" ? true : tx.category === filter;
      return searchMatch && typeMatch;
    });
  }, [entityData.transactions, search, filter]);

  const portfolioRisk = useMemo(() => {
    const maxWeight = Math.max(...entityData.portfolio.map((item) => item.allocation));
    const drawdownExposure =
      entityData.portfolio.filter((item) => item.changePct < 0).length / entityData.portfolio.length;
    return Math.min(100, Math.round(maxWeight * 1.7 + drawdownExposure * 40));
  }, [entityData.portfolio]);

  const forecast = useMemo(() => {
    const last = entityData.revenueSeries[entityData.revenueSeries.length - 1];
    if (!last) return [];
    const labels = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    let projectedRevenue = last.revenue;
    let projectedExpense = last.expenses;

    return Array.from({ length: 6 }).map((_, idx) => {
      const monthIndex = (entityData.revenueSeries.length + idx) % 12;
      projectedRevenue = Math.round(projectedRevenue * (1 + growth / 100));
      projectedExpense = Math.round(projectedExpense * (1 + costPressure / 100));

      return {
        month: labels[monthIndex],
        revenue: projectedRevenue,
        expenses: projectedExpense,
        profit: projectedRevenue - projectedExpense,
      };
    });
  }, [entityData.revenueSeries, growth, costPressure]);

  const anomalies = useMemo(() => {
    return entityData.revenueSeries
      .slice(1)
      .map((point, idx) => {
        const prev = entityData.revenueSeries[idx];
        const revenueDelta = ((point.revenue - prev.revenue) / prev.revenue) * 100;
        const expenseDelta = ((point.expenses - prev.expenses) / prev.expenses) * 100;
        const severity =
          revenueDelta < -4 || expenseDelta > 9
            ? "High"
            : revenueDelta < -2 || expenseDelta > 6
              ? "Medium"
              : "Low";

        return {
          month: point.month,
          revenueDelta,
          expenseDelta,
          severity,
        };
      })
      .filter((entry) => entry.severity !== "Low")
      .slice(-4)
      .reverse();
  }, [entityData.revenueSeries]);

  const insights = useMemo(() => {
    const bestCategory = [...entityData.expenseCategories].sort((a, b) => b.value - a.value)[0];
    const projectedProfit = forecast[forecast.length - 1]?.profit ?? netProfit;

    return [
      `Projected runway is ${runwayMonths} months with current burn profile.`,
      `${bestCategory?.name ?? "Operations"} is the top cost center and should be benchmarked this quarter.`,
      `Forecasted 6-month profit closes at ${currency(projectedProfit)} under the active scenario model.`,
    ];
  }, [forecast, netProfit, runwayMonths, entityData.expenseCategories]);

  const addGoalProgress = (goalId: string) => {
    const next = {
      ...data,
      goals: data.goals.map((goal) =>
        goal.id === goalId
          ? {
              ...goal,
              current: Math.min(goal.target, goal.current + goal.target * 0.05),
            }
          : goal,
      ),
    };
    updateData(next);
  };

  const markInvoicePaid = (id: string) => {
    const next = {
      ...data,
      invoices: data.invoices.map((invoice) =>
        invoice.id === id ? { ...invoice, status: "Paid" as const } : invoice,
      ),
    };
    updateData(next);
  };

  const addTransaction = () => {
    const amount = Number(newTxAmount);
    if (!newTxTitle.trim() || Number.isNaN(amount) || amount <= 0) {
      return;
    }

    const baseAmount = Math.round(amount / activeEntity.factor);

    const next = {
      ...data,
      transactions: [
        {
          id: `TX-${Math.floor(Math.random() * 9000) + 1000}`,
          title: newTxTitle.trim(),
          category: newTxType,
          amount: baseAmount,
          date: new Date().toISOString().slice(0, 10),
          status: "Completed" as const,
        },
        ...data.transactions,
      ],
    };

    setNewTxTitle("");
    setNewTxAmount("");
    setNewTxType("Expense");
    updateData(next);
  };

  const resetData = () => {
    updateData(initialData);
  };

  const showOverview = active === "overview";

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dbeafe_0%,transparent_35%),radial-gradient(circle_at_bottom_right,#cffafe_0%,transparent_30%)] px-4 py-5 dark:bg-[radial-gradient(circle_at_top_left,#0f172a_0%,transparent_35%),radial-gradient(circle_at_bottom_right,#082f49_0%,transparent_30%)] sm:px-6">
      <div className="mx-auto grid w-full max-w-[1500px] gap-4 lg:grid-cols-[240px_1fr]">
        <Sidebar active={active} setActive={setActiveSection} />

        <main className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/70 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Apex Finance Analytics
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Billion-dollar grade operational intelligence for modern finance teams.
              </p>
              <EntitySwitcher
                entities={ENTITIES}
                value={activeEntity.id}
                onChange={(value) => updateQuery({ entity: value })}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={() => exportTransactionsCsv(transactions)}>
                <Download className="mr-2 h-4 w-4" />
                Export CSV
              </Button>
              <Button
                variant="outline"
                onClick={() =>
                  exportSummaryJson({
                    generatedAt: new Date().toISOString(),
                    entity: activeEntity.id,
                    section: active,
                    timeframe: frame,
                    revenueTotal,
                    expenseTotal,
                    netProfit,
                    portfolioValue,
                    runwayMonths,
                    portfolioRisk,
                  })
                }
              >
                <Download className="mr-2 h-4 w-4" />
                Export Summary
              </Button>
              <Button variant="secondary" onClick={resetData}>
                Reset Demo Data
              </Button>
              <ThemeToggle />
            </div>
          </div>

          <section className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
            <Card>
              <CardHeader>
                <CardTitle>Scenario Engine</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(["6M", "12M", "YTD"] as const).map((key) => (
                    <Button
                      key={key}
                      size="sm"
                      variant={frame === key ? "default" : "outline"}
                      onClick={() => updateQuery({ frame: key })}
                    >
                      {key}
                    </Button>
                  ))}
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <p>Revenue Growth Assumption</p>
                    <p className="font-semibold text-emerald-500">{growth}%</p>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={growth}
                    onChange={(event) => setGrowth(Number(event.target.value))}
                    className="w-full"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <p>Expense Inflation Assumption</p>
                    <p className="font-semibold text-rose-500">{costPressure}%</p>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={20}
                    value={costPressure}
                    onChange={(event) => setCostPressure(Number(event.target.value))}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Risk Intelligence</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                  <p className="text-xs uppercase tracking-wide text-slate-500">
                    Portfolio risk score
                  </p>
                  <p className="mt-1 text-3xl font-semibold">{portfolioRisk}/100</p>
                  <Progress value={portfolioRisk} className="mt-2" />
                </div>
                <div className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-800">
                  <p className="flex items-start gap-2">
                    <TrendingUp className="mt-0.5 h-4 w-4 text-sky-500" />
                    Rebalancing recommendation: trim top concentration by 3% and add defensive
                    fixed income.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Revenue" value={currency(revenueTotal)} delta={8.2} delay={0.05} />
            <StatCard label="Expenses" value={currency(expenseTotal)} delta={-3.9} delay={0.1} />
            <StatCard label="Net Profit" value={currency(netProfit)} delta={11.7} delay={0.15} />
            <StatCard label="Runway (Months)" value={String(runwayMonths)} delta={4.6} delay={0.2} />
          </section>

          {(showOverview || active === "assistant") && (
            <section>
              <AiAssistant
                entityId={activeEntity.id}
                contextInsights={insights}
                onJumpToSection={setActiveSection}
              />
            </section>
          )}

          {(showOverview || active === "overview") && (
            <section className="grid gap-4 xl:grid-cols-3">
              <Card className="xl:col-span-2">
                <CardHeader>
                  <CardTitle>Revenue Analytics</CardTitle>
                </CardHeader>
                <CardContent className="h-[320px]">
                  {isHydrated ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={revenueData}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.65} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.05} />
                          </linearGradient>
                          <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f97316" stopOpacity={0.55} />
                            <stop offset="95%" stopColor="#f97316" stopOpacity={0.05} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" fill="url(#colorRevenue)" />
                        <Area type="monotone" dataKey="expenses" stroke="#f97316" fill="url(#colorExpense)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>AI Financial Insights</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {insights.map((insight) => (
                    <div
                      key={insight}
                      className="rounded-xl border border-sky-200/80 bg-sky-50/80 p-3 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/50 dark:text-sky-100"
                    >
                      <p className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{insight}</span>
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>
          )}

          {(showOverview || active === "overview" || active === "portfolio") && (
            <section>
              <Card>
                <CardHeader>
                  <CardTitle>Forecast Projection (Next 6 Months)</CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  {isHydrated ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={forecast}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="expenses" stroke="#f97316" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {(showOverview || active === "overview" || active === "portfolio") && (
            <section className="grid gap-4 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Expense Tracking</CardTitle>
                </CardHeader>
                <CardContent className="h-[290px]">
                  {isHydrated ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Tooltip />
                        <Pie
                          data={entityData.expenseCategories}
                          dataKey="value"
                          nameKey="name"
                          outerRadius={110}
                          label
                        >
                          {entityData.expenseCategories.map((entry, idx) => (
                            <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Investment Portfolio UI</CardTitle>
                </CardHeader>
                <CardContent className="h-[290px]">
                  {isHydrated ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={entityData.portfolio}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                        <XAxis dataKey="symbol" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-full animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {(showOverview || active === "overview" || active === "transactions" || active === "budgeting") && (
            <section className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Transactions History</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <div className="relative min-w-[220px] flex-1">
                      <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input
                        className="pl-9"
                        placeholder="Search by title or ID"
                        value={search}
                        onChange={(event) => updateQuery({ q: event.target.value, page: "1" })}
                      />
                    </div>
                    {(["All", "Income", "Expense", "Investment"] as const).map((type) => (
                      <Button
                        key={type}
                        size="sm"
                        variant={filter === type ? "default" : "outline"}
                        onClick={() => updateQuery({ filter: type, page: "1" })}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>

                  {!isHydrated ? (
                    <div className="space-y-2">
                      <div className="h-12 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                      <div className="h-12 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                      <div className="h-12 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
                    </div>
                  ) : transactions.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
                      No transactions match your filters.
                    </div>
                  ) : (
                    <TransactionsTable
                      rows={transactions}
                      page={page}
                      onPageChange={(nextPage) => updateQuery({ page: String(nextPage) })}
                    />
                  )}

                  <div className="mt-4 grid gap-2 rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-700 md:grid-cols-[1fr_120px_140px_auto]">
                    <Input
                      value={newTxTitle}
                      onChange={(e) => setNewTxTitle(e.target.value)}
                      placeholder="New transaction title"
                    />
                    <Input
                      value={newTxAmount}
                      onChange={(e) => setNewTxAmount(e.target.value)}
                      placeholder="Amount"
                    />
                    <select
                      value={newTxType}
                      onChange={(e) => setNewTxType(e.target.value as "Income" | "Expense" | "Investment")}
                      className="h-10 rounded-xl border border-slate-300 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="Income">Income</option>
                      <option value="Expense">Expense</option>
                      <option value="Investment">Investment</option>
                    </select>
                    <Button onClick={addTransaction}>
                      <Plus className="mr-1 h-4 w-4" />
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Smart Budgeting System</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {entityData.budgets.map((budget) => {
                    const used = (budget.spent / budget.limit) * 100;
                    return (
                      <div
                        key={budget.category}
                        className="space-y-1 rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                      >
                        <div className="flex items-center justify-between text-sm">
                          <p className="font-medium">{budget.category}</p>
                          <p className="text-slate-500">
                            {currency(budget.spent)} / {currency(budget.limit)}
                          </p>
                        </div>
                        <Progress value={used} />
                        <p className="text-xs text-slate-500">
                          {used > 90
                            ? "Alert: budget nearly exhausted"
                            : "Healthy spend pace for this period"}
                        </p>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </section>
          )}

          {(showOverview || active === "overview" || active === "goals" || active === "invoices") && (
            <section className="grid gap-4 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <CardTitle>Financial Goals Tracking</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {entityData.goals.map((goal) => {
                    const completion = (goal.current / goal.target) * 100;
                    return (
                      <div key={goal.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                        <div className="flex items-center justify-between gap-2 text-sm">
                          <p className="font-medium">{goal.title}</p>
                          <p className="text-slate-500">{format(new Date(goal.dueDate), "MMM yyyy")}</p>
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          {currency(goal.current)} / {currency(goal.target)}
                        </p>
                        <div className="mt-2">
                          <Progress value={completion} />
                        </div>
                        <Button
                          className="mt-2"
                          size="sm"
                          variant="secondary"
                          onClick={() => addGoalProgress(goal.id)}
                        >
                          Add 5%
                        </Button>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Invoice Management</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {entityData.invoices.map((invoice) => (
                    <div key={invoice.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                      <div className="flex items-center justify-between text-sm">
                        <p className="font-medium">{invoice.client}</p>
                        <Badge
                          variant={
                            invoice.status === "Paid"
                              ? "success"
                              : invoice.status === "Due"
                                ? "warning"
                                : "danger"
                          }
                        >
                          {invoice.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500">
                        {invoice.id} • due {format(new Date(invoice.dueDate), "dd MMM")}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <p className="font-semibold">{currency(invoice.amount)}</p>
                        {invoice.status !== "Paid" && (
                          <Button size="sm" variant="outline" onClick={() => markInvoicePaid(invoice.id)}>
                            Mark paid
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Subscription Tracker</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {entityData.subscriptions.map((subscription) => (
                    <div
                      key={subscription.id}
                      className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <p className="font-medium">{subscription.name}</p>
                        <Badge>{subscription.billingCycle}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Next charge {format(new Date(subscription.nextCharge), "dd MMM yyyy")}
                      </p>
                      <p className="mt-1 font-semibold">{currency(subscription.amount)}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </section>
          )}

          {(showOverview || active === "overview") && (
            <section>
              <Card>
                <CardHeader>
                  <CardTitle>Anomaly Watchlist</CardTitle>
                </CardHeader>
                <CardContent>
                  {anomalies.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
                      No significant anomalies detected in current period.
                    </div>
                  ) : (
                    <div className="grid gap-2 md:grid-cols-2">
                      {anomalies.map((anomaly) => (
                        <div key={anomaly.month} className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                          <p className="flex items-center gap-2 text-sm font-medium">
                            <TriangleAlert className="h-4 w-4 text-amber-500" />
                            {anomaly.month} flagged
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Revenue {anomaly.revenueDelta >= 0 ? "+" : ""}
                            {anomaly.revenueDelta.toFixed(1)}%, Expenses {anomaly.expenseDelta >= 0 ? "+" : ""}
                            {anomaly.expenseDelta.toFixed(1)}%
                          </p>
                          <Badge className="mt-2" variant={anomaly.severity === "High" ? "danger" : "warning"}>
                            {anomaly.severity}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </section>
          )}

          {(showOverview || active === "overview" || active === "currency") && (
            <section>
              <Card>
                <CardHeader>
                  <CardTitle>Currency Widgets</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {entityData.currencies.map((item, index) => (
                      <AnimatePresence key={item.code}>
                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.03 }}
                          className="rounded-xl border border-slate-200 p-3 dark:border-slate-800"
                        >
                          <p className="text-xs uppercase tracking-wide text-slate-500">{item.code}</p>
                          <p className="mt-1 text-xl font-semibold text-slate-800 dark:text-slate-200">
                            {item.value}
                          </p>
                          <p className={`text-sm ${item.trend >= 0 ? "text-emerald-500" : "text-rose-500"}`}>
                            {item.trend >= 0 ? "+" : ""}
                            {item.trend}% today
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen px-4 py-5 sm:px-6">
          <div className="mx-auto w-full max-w-[1500px] rounded-2xl border border-slate-200 bg-white/80 p-8 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="h-7 w-72 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-5 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="mt-2 h-5 w-5/6 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      }
    >
      <DashboardPage />
    </Suspense>
  );
}
