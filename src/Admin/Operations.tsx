/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-hooks/exhaustive-deps */

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Clock3,
  WalletCards,
  ArrowDownCircle,
  ArrowUpCircle,
  FileCheck,
  RefreshCw,
} from "lucide-react";

import Modal from "../components/UI/Modal";
import {
  PageIntro,
  StatCard,
  TableHeader,
  DetailItem,
  Pill,
  Toolbar,
  EmptyState,
  Mono,
} from "../components/UI/TableParts";

import {
  getOperations,
  getOperationsStats,
  type OperationItem,
  type OperationsStats,
} from "../services/adminOperationsService";

type CategoryFilter =
  | "all"
  | "transaction"
  | "deposit"
  | "withdrawal"
  | "payment_verification";

const categoryLabels: Record<string, string> = {
  transaction: "Transaction",
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  payment_verification: "Payment verification",
};

const categoryIcons: Record<string, React.ReactNode> = {
  transaction: <WalletCards size={18} className="text-slate-500" />,
  deposit: <ArrowDownCircle size={18} className="text-emerald-600" />,
  withdrawal: <ArrowUpCircle size={18} className="text-amber-600" />,
  payment_verification: <FileCheck size={18} className="text-sky-600" />,
};

const statusTone = (status: string): "danger" | "warning" | "neutral" => {
  const value = status.toLowerCase();

  if (["failed", "reversed"].includes(value)) return "danger";
  if (
    ["pending", "processing", "initiated", "pending_verification"].includes(value)
  ) return "warning";

  return "neutral";
};

const formatMoney = (amount: number, currency = "NGN") =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const Operations = () => {
  const [items, setItems] = useState<OperationItem[]>([]);
  const [stats, setStats] = useState<OperationsStats | null>(null);
  const [selected, setSelected] = useState<OperationItem | null>(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setError("");
      setRefreshing(true);

      const [queueResponse, statsResponse] = await Promise.all([
        getOperations({
          page: 1,
          limit: 100,
          category,
        }),
        getOperationsStats(),
      ]);

      setItems(queueResponse.items || []);
      setStats(statsResponse.stats || null);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        "Unable to load the operations queue."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [category]);

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return items;

    return items.filter((item) =>
      [
        item.id,
        item.reference,
        item.category,
        item.status,
      ].some((field) => String(field || "").toLowerCase().includes(value))
    );
  }, [items, search]);

  const countForCategory = (value: CategoryFilter) => {
    if (!stats) return 0;

    if (value === "all") return stats.total;
    if (value === "transaction") return stats.pendingTransactions;
    if (value === "deposit") return stats.pendingDeposits;
    if (value === "withdrawal") return stats.pendingWithdrawals;

    return stats.pendingVerifications;
  };

  return (
    <div className="space-y-6">
      <PageIntro
        title="Operations queue"
        description="Review pending transactions, deposits, withdrawals and payment verifications."
      />

      <div className="flex justify-end">
        <button
          onClick={loadData}
          disabled={refreshing}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Open items"
          value={String(stats?.total ?? 0)}
          sub="Across all categories"
        />
        <StatCard
          label="Pending transactions"
          value={String(stats?.pendingTransactions ?? 0)}
          sub="Awaiting processing"
          tone="warning"
        />
        <StatCard
          label="Pending withdrawals"
          value={String(stats?.pendingWithdrawals ?? 0)}
          sub="Awaiting processing"
          tone="warning"
        />
        <StatCard
          label="Payment verifications"
          value={String(stats?.pendingVerifications ?? 0)}
          sub="Awaiting review"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <Toolbar count={filtered.length} label="Operations queue">
          <div className="relative w-full sm:max-w-xs">
            <Clock3
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search reference or status"
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm outline-none focus:border-slate-400 focus:bg-white"
            />
          </div>
        </Toolbar>

        <div className="flex flex-wrap gap-2 border-b border-slate-200 px-4 py-3">
          {(
            [
              ["all", "All"],
              ["transaction", "Transactions"],
              ["deposit", "Deposits"],
              ["withdrawal", "Withdrawals"],
              ["payment_verification", "Verifications"],
            ] as [CategoryFilter, string][]
          ).map(([value, label]) => (
            <button
              key={value}
              onClick={() => setCategory(value)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                category === value
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {label} ({countForCategory(value)})
            </button>
          ))}
        </div>

        {error && (
          <div className="m-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertTriangle size={17} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-225">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <TableHeader>Reference</TableHeader>
                <TableHeader>Category</TableHeader>
                <TableHeader>Amount</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Created</TableHeader>
                <TableHeader>Action</TableHeader>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                    Loading operations...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <EmptyState
                  title="Queue is clear"
                  hint="There are no records matching this filter."
                />
              ) : (
                filtered.map((item) => (
                  <tr key={`${item.category}-${item.id}`} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <Mono>{item.reference || item.id}</Mono>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        {categoryIcons[item.category]}
                        {categoryLabels[item.category] || item.category}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-slate-800">
                      {formatMoney(item.amount, item.currency || "NGN")}
                    </td>

                    <td className="px-5 py-4">
                      <Pill tone={statusTone(item.status)}>
                        {item.status}
                      </Pill>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {formatDate(item.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelected(item)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        View details
                      </button>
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

      <Modal
        isOpen={!!selected}
        onClose={() => setSelected(null)}
        title="Operation details"
        description="Review the underlying financial record."
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">Reference</p>
              <p className="mt-1 font-semibold text-slate-900">
                <Mono>{selected.reference || selected.id}</Mono>
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <DetailItem
                label="Category"
                value={categoryLabels[selected.category] || selected.category}
              />
              <DetailItem label="Record ID" value={selected.id} />
              <DetailItem
                label="Amount"
                value={formatMoney(selected.amount, selected.currency || "NGN")}
              />
              <DetailItem
                label="Status"
                value={<Pill tone={statusTone(selected.status)}>{selected.status}</Pill>}
              />
              <DetailItem
                label="Created"
                value={formatDate(selected.createdAt)}
              />
              <DetailItem
                label="Assignee"
                value="Not assigned"
              />
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-900">
                Review required
              </p>
              <p className="mt-1 text-sm text-amber-800">
                This record is displayed for administrative review. No funds or
                transaction statuses have been changed.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Operations;
