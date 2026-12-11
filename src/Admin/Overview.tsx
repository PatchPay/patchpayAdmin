/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */

import {
  ArrowLeftRight,
  ArrowUpRight,
  ClockAlert,
  ShieldCheck,
  Wallet,
  RefreshCw,
} from "lucide-react";

import { useEffect, useState } from "react";

import {
  getAdminOverview,
  type AdminOverviewData,
} from "../services/adminOverviewService";

// Database amounts are stored in kobo.
// Convert to naira for display.
const fromKobo = (amount: number) => amount / 100;

function naira(n: number) {
  return "₦" + fromKobo(n).toLocaleString("en-NG", {
    maximumFractionDigits: 2,
  });
}

function nairaCompact(n: number) {
  const amount = fromKobo(n);

  if (amount >= 1_000_000) {
    return "₦" + (amount / 1_000_000).toFixed(1).replace(/\.0$/, "") + "m";
  }

  if (amount >= 1_000) {
    return "₦" + (amount / 1_000).toFixed(0) + "k";
  }

  return "₦" + amount.toLocaleString("en-NG");
}

function formatDate(date: string) {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "2-digit",
    month: "short",
  });
}

const statusStyle: Record<string, string> = {
  settled: "bg-emerald-50 text-emerald-700",
  successful: "bg-emerald-50 text-emerald-700",
  completed: "bg-emerald-50 text-emerald-700",
  held: "bg-amber-50 text-amber-700",
  pending: "bg-amber-50 text-amber-700",
  processing: "bg-amber-50 text-amber-700",
  reversed: "bg-rose-50 text-rose-700",
  failed: "bg-rose-50 text-rose-700",
  refunded: "bg-slate-100 text-slate-700",
};

function Sparkline({ data }: { data: number[] }) {
  const w = 560;
  const h = 180;

  if (!data.length) {
    return (
      <div className="flex h-44 items-center justify-center text-sm text-slate-400">
        No transaction volume available.
      </div>
    );
  }

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const step = data.length > 1 ? w / (data.length - 1) : 0;

  const points = data.map((v, i) => {
    const x = i * step;
    const y = h - ((v - min) / range) * (h - 24) - 8;
    return [x, y];
  });

  const linePath = points
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`)
    .join(" ");

  const areaPath = `${linePath} L${w},${h} L0,${h} Z`;

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-44 w-full"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="volFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d97706" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0.25, 0.5, 0.75].map((f) => (
        <line
          key={f}
          x1={0}
          x2={w}
          y1={h * f}
          y2={h * f}
          stroke="#e2e8f0"
          strokeWidth={1}
        />
      ))}

      <path d={areaPath} fill="url(#volFill)" />

      <path
        d={linePath}
        fill="none"
        stroke="#d97706"
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      <circle
        cx={points[points.length - 1][0]}
        cy={points[points.length - 1][1]}
        r={4}
        fill="#d97706"
      />
    </svg>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  trend,
}: {
  label: string;
  value: string;
  sub: string;
  icon: typeof Wallet;
  trend?: { value: string; positive: boolean };
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between">
        <span className="text-sm text-slate-500">{label}</span>

        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50 text-slate-600">
          <Icon size={16} strokeWidth={1.75} />
        </span>
      </div>

      <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </div>

      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {trend && (
          <span
            className={
              trend.positive
                ? "font-medium text-emerald-600"
                : "font-medium text-rose-600"
            }
          >
            {trend.positive ? "↑" : "↓"} {trend.value}
          </span>
        )}

        <span className="text-slate-400">{sub}</span>
      </div>
    </div>
  );
}

const Overview = () => {
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOverview = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminOverview();

      setOverview(data);
    } catch (err: any) {
      console.error("Overview fetch error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard overview."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading && !overview) {
    return (
      <div className="flex min-h-75 items-center justify-center">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <RefreshCw size={18} className="animate-spin" />
          Loading dashboard overview...
        </div>
      </div>
    );
  }

  if (error && !overview) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="text-sm text-rose-700">{error}</p>

        <button
          onClick={fetchOverview}
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!overview) return null;

  const { stats, volumeTrend, recentTransactions } = overview;

  const volumePositive = stats.volumeChangePct >= 0;

  const chartData = volumeTrend.map((item) => fromKobo(item.amount));

  return (
    <div className="space-y-4">

      {/* Refresh status */}
      <div className="flex items-center justify-end">
        <button
          onClick={fetchOverview}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Stat row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          label="Platform balance"
          value={naira(stats.platformBalance)}
          sub="Across all settlement accounts"
          icon={Wallet}
        />

        <StatCard
          label="Transaction volume (30d)"
          value={nairaCompact(stats.volume30d)}
          sub="vs. prior 30 days"
          icon={ArrowLeftRight}
          trend={{
            value: `${Math.abs(stats.volumeChangePct)}%`,
            positive: volumePositive,
          }}
        />

        <StatCard
          label="Escrow currently held"
          value={nairaCompact(stats.escrowHeld)}
          sub={`${stats.escrowWallets} wallets funded`}
          icon={ShieldCheck}
        />

        <StatCard
          label="Pending verification"
          value={String(stats.pendingVerification)}
          sub="Payments + identity checks"
          icon={ClockAlert}
        />

      </div>

      {/* Chart + operations queue */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-5 xl:col-span-2">

          <div className="mb-1 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Transaction volume — last 14 days
            </h2>

            <span className="text-xs text-slate-400">
              Daily total, ₦
            </span>
          </div>

          <Sparkline data={chartData} />

          <div className="flex justify-between text-xs text-slate-400">
            <span>
              {volumeTrend[0] ? formatDate(volumeTrend[0].date) : ""}
            </span>

            <span>
              {volumeTrend.length
                ? formatDate(volumeTrend[volumeTrend.length - 1].date)
                : ""}
            </span>
          </div>

        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">

          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Operations queue
            </h2>

            <a
              href="/admin/operations"
              className="text-xs font-medium text-amber-700 hover:underline"
            >
              View all
            </a>
          </div>

          <div className="flex min-h-45 items-center justify-center text-center">
            <div>
              <ClockAlert
                size={24}
                className="mx-auto mb-2 text-slate-300"
              />

              <p className="text-sm text-slate-500">
                Operations queue is not connected yet.
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Connect the operations API to view outstanding issues.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* Recent transactions */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">

        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent transactions
          </h2>

          <a
            href="/admin/transactions"
            className="flex items-center gap-1 text-xs font-medium text-amber-700 hover:underline"
          >
            View ledger <ArrowUpRight size={12} />
          </a>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No transactions found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">

            {recentTransactions.map((t) => {
              const status = t.status?.toLowerCase() || "unknown";

              return (
                <div
                  key={t.id}
                  className="grid grid-cols-2 items-center gap-3 py-2.5 text-sm first:pt-0 last:pb-0 sm:grid-cols-5"
                >
                  <span className="font-mono text-xs text-slate-500">
                    {t.ref}
                  </span>

                  <span className="truncate text-slate-700">
                    {t.job}
                  </span>

                  <span className="hidden text-slate-400 sm:block">
                    {formatDate(t.date)}
                  </span>

                  <span className="text-right font-medium text-slate-900 sm:text-left">
                    {naira(t.amount)}
                  </span>

                  <span className="justify-self-end">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${
                        statusStyle[status] ||
                        "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {status}
                    </span>
                  </span>
                </div>
              );
            })}

          </div>
        )}

      </div>

    </div>
  );
};

export default Overview;
