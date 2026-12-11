/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import {
  Activity,
  Download,
  RefreshCw,
  TrendingUp,
  Wallet,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import {
  PageIntro,
  StatCard,
  TableHeader,
} from "../components/UI/TableParts";

import {
  getReportsOverview,
  getReportTransactions,
  type ReportSummary,
  type DailyTrend,
  type TransactionBreakdown,
} from "../services/adminReportsService";

const money = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(value);

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
  });

const Reports = () => {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [dailyTrend, setDailyTrend] = useState<DailyTrend[]>([]);
  const [breakdown, setBreakdown] = useState<TransactionBreakdown[]>([]);

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  const loadReports = async () => {
    try {
      setError("");
      setLoading(true);

      const response = await getReportsOverview({
        from: from || undefined,
        to: to || undefined,
      });

      setSummary(response.summary);
      setDailyTrend(response.dailyTrend || []);
      setBreakdown(response.transactionBreakdown || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        "Unable to load reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [from, to]);

  const maxVolume = Math.max(
    1,
    ...dailyTrend.map((item) => item.volume)
  );

  const maxTypeVolume = Math.max(
    1,
    ...breakdown.map((item) => item.volume)
  );

  const exportCSV = async () => {
    try {
      setExporting(true);
      setError("");

      const response: any = await getReportTransactions({
        page: 1,
        limit: 100,
        from: from || undefined,
        to: to || undefined,
      });

      const rows = response.items || [];

      if (!rows.length) {
        setError("There are no transaction records to export.");
        return;
      }

      const columns = [
        "Reference",
        "Type",
        "Amount",
        "Fee",
        "Total",
        "Currency",
        "Status",
        "Payment Method",
        "Created At",
      ];

      const escapeCSV = (value: unknown) => {
        const text = String(value ?? "");
        return `"${text.replace(/"/g, '""')}"`;
      };

      const csv = [
        columns.map(escapeCSV).join(","),
        ...rows.map((item: any) =>
          [
            item.reference,
            item.type,
            item.amount,
            item.fee,
            item.total,
            item.currency,
            item.status,
            item.paymentMethod,
            item.createdAt,
          ].map(escapeCSV).join(",")
        ),
      ].join("\n");

      const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `patchpay-transactions-${new Date()
        .toISOString()
        .slice(0, 10)}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        "Unable to export transaction records."
      );
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageIntro
        title="Reports"
        description="Monitor PatchPay transaction performance, payment volumes and financial activity."
      />

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              From date
            </label>
            <input
              type="date"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500">
              To date
            </label>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => setTo(event.target.value)}
              className="h-10 rounded-lg border border-slate-200 px-3 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={loadReports}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>

          <button
            onClick={exportCSV}
            disabled={exporting || loading}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Download size={15} />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total transactions"
          value={loading ? "..." : String(summary?.totalTransactions ?? 0)}
          sub="Within selected period"
        />

        <StatCard
          label="Successful volume"
          value={loading ? "..." : money(summary?.successfulVolume ?? 0)}
          sub={`${summary?.successfulTransactions ?? 0} successful transactions`}
        />

        <StatCard
          label="Pending volume"
          value={loading ? "..." : money(summary?.pendingVolume ?? 0)}
          sub={`${summary?.pendingTransactions ?? 0} awaiting processing`}
          tone="warning"
        />

        <StatCard
          label="Average transaction"
          value={loading ? "..." : money(summary?.averageTransaction ?? 0)}
          sub="Successful transactions only"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Successful</p>
            <CheckCircle2 size={19} className="text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {summary?.successfulTransactions ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending</p>
            <Clock3 size={19} className="text-amber-600" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {summary?.pendingTransactions ?? 0}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Failed / reversed</p>
            <XCircle size={19} className="text-rose-600" />
          </div>
          <p className="mt-3 text-2xl font-semibold text-slate-900">
            {summary?.failedTransactions ?? 0}
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">
                Daily transaction volume
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Total transaction amount by day
              </p>
            </div>
            <TrendingUp size={20} className="text-slate-400" />
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Loading chart...
            </p>
          ) : dailyTrend.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No transaction activity for this period.
            </p>
          ) : (
            <div className="space-y-4">
              {dailyTrend.slice(-14).map((item) => (
                <div key={item.date}>
                  <div className="mb-1.5 flex justify-between gap-3 text-xs">
                    <span className="text-slate-500">
                      {formatDate(item.date)}
                    </span>
                    <span className="font-medium text-slate-700">
                      {money(item.volume)}
                    </span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-800"
                      style={{
                        width: `${Math.max(1, (item.volume / maxVolume) * 100)}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-right text-[11px] text-slate-400">
                    {item.count} transactions
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-900">
                Transaction breakdown
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Volume grouped by transaction type
              </p>
            </div>
            <Wallet size={20} className="text-slate-400" />
          </div>

          {loading ? (
            <p className="py-12 text-center text-sm text-slate-500">
              Loading breakdown...
            </p>
          ) : breakdown.length === 0 ? (
            <p className="py-12 text-center text-sm text-slate-500">
              No transaction breakdown available.
            </p>
          ) : (
            <div className="space-y-5">
              {breakdown.map((item) => (
                <div key={item.type}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <span className="text-sm capitalize text-slate-700">
                      {item.type.replaceAll("_", " ")}
                    </span>
                    <span className="text-sm font-medium text-slate-900">
                      {money(item.volume)}
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-slate-700"
                      style={{
                        width: `${Math.max(1, (item.volume / maxTypeVolume) * 100)}%`,
                      }}
                    />
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    {item.count} transactions
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-200 p-5">
          <div>
            <h3 className="font-semibold text-slate-900">
              Daily activity
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Transaction counts and volume by date
            </p>
          </div>
          <Activity size={20} className="text-slate-400" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-137.5">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <TableHeader>Date</TableHeader>
                <TableHeader>Transactions</TableHeader>
                <TableHeader>Volume</TableHeader>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dailyTrend.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-5 py-10 text-center text-sm text-slate-500">
                    No daily activity available.
                  </td>
                </tr>
              ) : (
                dailyTrend.map((item) => (
                  <tr key={item.date}>
                    <td className="px-5 py-4 text-sm text-slate-700">
                      {formatDate(item.date)}
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-700">
                      {item.count}
                    </td>
                    <td className="px-5 py-4 text-sm font-medium text-slate-900">
                      {money(item.volume)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Reports;
