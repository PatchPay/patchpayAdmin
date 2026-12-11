/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  XCircle,
} from "lucide-react";

import {
  PageIntro,
  StatCard,
  TableHeader,
  Pill,
  Toolbar,
  EmptyState,
  Mono,
} from "../components/UI/TableParts";

import {
  getReconciliation,
  type ReconciliationItem,
} from "../services/adminReconciliationService";

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const Reconciliation = () => {
  const [items, setItems] = useState<ReconciliationItem[]>([]);
  const [summary, setSummary] = useState({
    total: 0,
    matched: 0,
    mismatched: 0,
  });

  const [type, setType] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadRecords = async () => {
    try {
      setError("");
      setRefreshing(true);

      const response = await getReconciliation({
        page: 1,
        limit: 100,
        type,
        status,
        from: from || undefined,
        to: to || undefined,
      });

      setItems(response.items || []);
      setSummary(response.summary || {
        total: 0,
        matched: 0,
        mismatched: 0,
      });
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        "Unable to load reconciliation records."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, [type, status, from, to]);

  const filtered = items.filter((item) => {
    const value = search.trim().toLowerCase();

    if (!value) return true;

    return [
      item.id,
      item.reference,
      item.type,
      item.recordStatus,
      item.transactionStatus || "",
      ...item.issues,
    ].some((field) => String(field).toLowerCase().includes(value));
  });

  const issueLabel = (issue: string) => {
    const labels: Record<string, string> = {
      missing_transaction: "Missing transaction",
      amount_mismatch: "Amount mismatch",
      status_mismatch: "Status mismatch",
    };

    return labels[issue] || issue.replaceAll("_", " ");
  };

  return (
    <div className="space-y-6">
      <PageIntro
        title="Reconciliation"
        description="Compare deposit and withdrawal records against their linked wallet transactions and identify discrepancies."
      />

      <div className="flex justify-end">
        <button
          onClick={loadRecords}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total records"
          value={String(summary.total)}
          sub="Deposits and withdrawals"
        />
        <StatCard
          label="Matched"
          value={String(summary.matched)}
          sub="No detected discrepancy"
        />
        <StatCard
          label="Mismatched"
          value={String(summary.mismatched)}
          sub="Require investigation"
          tone="danger"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <Toolbar count={filtered.length} label="Reconciliation records">
          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference or discrepancy"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm outline-none focus:border-slate-400 focus:bg-white"
            />
          </div>
        </Toolbar>

        <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">All record types</option>
            <option value="deposit">Deposits</option>
            <option value="withdrawal">Withdrawals</option>
          </select>

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="all">All reconciliation statuses</option>
            <option value="matched">Matched</option>
            <option value="mismatched">Mismatched</option>
          </select>

          <input
            type="date"
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            aria-label="From date"
          />

          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => setTo(event.target.value)}
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            aria-label="To date"
          />
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-262.5">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <TableHeader>Reference</TableHeader>
                <TableHeader>Type</TableHeader>
                <TableHeader>Amount</TableHeader>
                <TableHeader>Record status</TableHeader>
                <TableHeader>Transaction status</TableHeader>
                <TableHeader>Reconciliation</TableHeader>
                <TableHeader>Date</TableHeader>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-slate-500">
                    Loading reconciliation records...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <EmptyState
                  title="No reconciliation records"
                  hint="Try changing your filters or date range."
                />
              ) : (
                filtered.map((item) => (
                  <tr key={`${item.type}-${item.id}`} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Mono>{item.reference || item.id}</Mono>
                    </td>

                    <td className="px-5 py-4 text-sm capitalize text-slate-700">
                      {item.type}
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-800">
                      {formatMoney(item.amount)}
                    </td>

                    <td className="px-5 py-4">
                      <Pill tone="neutral">{item.recordStatus}</Pill>
                    </td>

                    <td className="px-5 py-4">
                      {item.transactionStatus ? (
                        <Pill tone="neutral">{item.transactionStatus}</Pill>
                      ) : (
                        <span className="text-sm text-rose-600">Not found</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      {item.reconciled ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                          <CheckCircle2 size={16} />
                          Matched
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-700">
                          <XCircle size={16} />
                          Mismatched
                        </span>
                      )}

                      {!item.reconciled && (
                        <div className="mt-1 space-y-1">
                          {item.issues.map((issue) => (
                            <p key={issue} className="text-xs text-rose-600">
                              {issueLabel(issue)}
                            </p>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {filtered.length} loaded records
          </p>
        </div>
      </div>

      {summary.mismatched > 0 && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle size={19} className="mt-0.5 shrink-0 text-amber-600" />
          <div>
            <p className="text-sm font-semibold text-amber-900">
              Reconciliation discrepancies detected
            </p>
            <p className="mt-1 text-sm text-amber-800">
              {summary.mismatched} records have discrepancies. Investigate
              the linked payment and transaction records before making any
              financial adjustments.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reconciliation;
