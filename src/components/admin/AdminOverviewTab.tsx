import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Receipt,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { useZaiqaStore } from "../../store/ZaiqaStore";
import type { Order, PaymentMethod } from "../../types/restaurant";
import {
  exportSalesCsv,
  type ExportSalesRange,
} from "../../utils/exportSalesCsv";
import { formatOrderTime, formatPKR } from "../../utils/format";
import { PeakHoursChart } from "./PeakHoursChart";

function getPaymentBadgeClass(method: PaymentMethod): string {
  switch (method) {
    case "Cash":
      return "bg-emerald-500/15 text-emerald-300 ring-emerald-500/35";
    case "Card":
      return "bg-sky-500/15 text-sky-300 ring-sky-500/35";
    case "Online":
      return "bg-amber-500/15 text-amber-300 ring-amber-500/35";
  }
}

function isSameLocalDay(iso: string, reference: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

function isSameLocalMonth(iso: string, reference: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth()
  );
}

function getStatusPill(status: Order["status"]) {
  switch (status) {
    case "pending_approval":
      return {
        label: "Pending",
        className: "bg-[#FF6B2C]/15 text-[#FF9B70] ring-[#FF6B2C]/40",
      };
    case "cooking":
      return {
        label: "Cooking",
        className: "bg-amber-500/15 text-amber-300 ring-amber-500/40",
      };
    case "ready":
      return {
        label: "Ready",
        className: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/40",
      };
    case "served":
      return {
        label: "Served",
        className: "bg-sky-500/15 text-sky-300 ring-sky-500/40",
      };
    case "paid":
      return {
        label: "Paid ✓",
        className: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/40",
      };
    case "cancelled":
      return {
        label: "Cancelled",
        className: "bg-red-500/15 text-red-400 ring-red-500/40",
      };
  }
}

export function AdminOverviewTab() {
  const {
    orders,
    reviews,
    occupiedTables,
    serviceRequests,
    settings,
    getAddonLabel,
  } = useZaiqaStore();

  const [exportPaidOnly, setExportPaidOnly] = useState(true);
  const [toast, setToast] = useState<{
    kind: "success" | "empty";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleExportCsv = (range: ExportSalesRange) => {
    const result = exportSalesCsv(orders, range, exportPaidOnly, getAddonLabel);
    if (result.exportedCount === 0) {
      setToast({
        kind: "empty",
        message: "No orders found for this period.",
      });
      return;
    }
    setToast({
      kind: "success",
      message: "Sales report downloaded ✓",
    });
  };

  const metrics = useMemo(() => {
    const today = new Date();
    const paidOrders = orders.filter((order) => order.status === "paid");

    const todaysPaidOrders = paidOrders.filter((order) =>
      isSameLocalDay(order.paidAt ?? order.createdAt, today)
    );
    const todaysSales = todaysPaidOrders.reduce(
      (sum, order) => sum + order.totalPrice,
      0
    );

    const paymentBreakdown: Record<PaymentMethod, number> = {
      Cash: 0,
      Card: 0,
      Online: 0,
    };
    todaysPaidOrders.forEach((order) => {
      const method: PaymentMethod = order.paymentMethod ?? "Cash";
      paymentBreakdown[method] += order.totalPrice;
    });

    const monthPaidOrders = paidOrders.filter((order) =>
      isSameLocalMonth(order.paidAt ?? order.createdAt, today)
    );
    const monthSales = monthPaidOrders.reduce(
      (sum, order) => sum + order.totalPrice,
      0
    );

    const avgRating =
      reviews.length > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) /
          reviews.length
        : 0;

    return {
      todaysSales,
      todaysPaidCount: todaysPaidOrders.length,
      paymentBreakdown,
      monthSales,
      monthPaidCount: monthPaidOrders.length,
      totalPaidOrders: paidOrders.length,
      activeTablesCount: occupiedTables.length,
      avgRating,
    };
  }, [orders, reviews, occupiedTables]);

  const activeOrders = useMemo(() => {
    return orders
      .filter(
        (order) => order.status !== "paid" && order.status !== "cancelled"
      )
      .sort((a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0));
  }, [orders]);

  const completedOrders = useMemo(() => {
    return orders
      .filter(
        (order) => order.status === "paid" || order.status === "cancelled"
      )
      .sort((a, b) => {
        const bTime = Date.parse(b.paidAt ?? b.createdAt) || 0;
        const aTime = Date.parse(a.paidAt ?? a.createdAt) || 0;
        return bTime - aTime;
      });
  }, [orders]);

  const pendingBillOrderIds = useMemo(() => {
    const ids = new Set<string>();
    serviceRequests.forEach((req) => {
      if (req.status === "pending" && req.type === "Request Bill") {
        ids.add(req.orderId);
      }
    });
    return ids;
  }, [serviceRequests]);

  return (
    <div className="space-y-6">
      {/* Live KPI Cards */}
      <section aria-label="Key performance metrics">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#A1A1AA]">Today's Sales</p>
              <TrendingUp className="h-4 w-4 shrink-0 text-[#FF6B2C]" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-white tabular-nums sm:text-2xl">
              {formatPKR(metrics.todaysSales)}
            </p>
            <p className="mt-1 text-[11px] text-[#A1A1AA] tabular-nums">
              {metrics.todaysPaidCount}{" "}
              {metrics.todaysPaidCount === 1
                ? "paid order today"
                : "paid orders today"}
            </p>
          </div>

          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#A1A1AA]">
                This Month's Sales
              </p>
              <Calendar className="h-4 w-4 shrink-0 text-emerald-400" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-white tabular-nums sm:text-2xl">
              {formatPKR(metrics.monthSales)}
            </p>
            <p className="mt-1 text-[11px] text-[#A1A1AA] tabular-nums">
              {metrics.monthPaidCount}{" "}
              {metrics.monthPaidCount === 1
                ? "paid order this month"
                : "paid orders this month"}
            </p>
          </div>

          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#A1A1AA]">
                Total Paid Orders
              </p>
              <Receipt className="h-4 w-4 shrink-0 text-emerald-400" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-white tabular-nums sm:text-2xl">
              {metrics.totalPaidOrders}
            </p>
          </div>

          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#A1A1AA]">Active Tables</p>
              <Users className="h-4 w-4 shrink-0 text-sky-400" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-white tabular-nums sm:text-2xl">
              {metrics.activeTablesCount}
              <span className="text-base font-normal text-[#A1A1AA]">
                /{settings.totalTables}
              </span>
            </p>
          </div>

          <div className="col-span-2 rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8 sm:p-5 lg:col-span-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-[#A1A1AA]">
                Average Rating
              </p>
              <Star className="h-4 w-4 shrink-0 fill-[#FF6B2C] text-[#FF6B2C]" />
            </div>
            <p className="mt-2 font-display text-xl font-bold text-white tabular-nums sm:text-2xl">
              {reviews.length > 0 ? metrics.avgRating.toFixed(1) : "—"}
              {reviews.length > 0 && (
                <span className="ml-1 text-sm font-normal text-[#A1A1AA]">
                  / 5 ({reviews.length})
                </span>
              )}
            </p>
          </div>
        </div>

        <div
          aria-label="Today's payment method breakdown"
          className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-xl bg-[#171717] px-4 py-2.5 text-xs ring-1 ring-white/8"
        >
          <span className="font-medium text-[#A1A1AA]">
            Today&apos;s Payments:
          </span>
          <span className="font-semibold text-emerald-300 tabular-nums whitespace-nowrap">
            Cash: {formatPKR(metrics.paymentBreakdown.Cash)}
          </span>
          <span className="text-white/20" aria-hidden="true">
            •
          </span>
          <span className="font-semibold text-sky-300 tabular-nums whitespace-nowrap">
            Card: {formatPKR(metrics.paymentBreakdown.Card)}
          </span>
          <span className="text-white/20" aria-hidden="true">
            •
          </span>
          <span className="font-semibold text-amber-300 tabular-nums whitespace-nowrap">
            Online: {formatPKR(metrics.paymentBreakdown.Online)}
          </span>
        </div>
      </section>

      {/* Peak Hours Bar Chart */}
      <PeakHoursChart orders={orders} />

      {/* Active Tables / Pending Bills */}
      <section aria-label="Active bills and live orders">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-white">
            Active Bills &amp; Live Orders
          </h2>
          <span className="text-xs font-medium text-[#A1A1AA] tabular-nums">
            {activeOrders.length} active
          </span>
        </div>

        {activeOrders.length === 0 ? (
          <div className="rounded-2xl bg-[#171717] px-5 py-10 text-center ring-1 ring-white/8">
            <p className="text-sm font-semibold text-white">
              No active unpaid orders right now
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              New guest orders will appear here live for billing and checkout.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeOrders.map((order) => {
              const pill = getStatusPill(order.status);
              const itemCount = order.items.reduce(
                (sum, item) => sum + item.quantity,
                0
              );
              const billRequested = pendingBillOrderIds.has(order.id);

              return (
                <div
                  key={order.id}
                  className={`flex flex-col gap-4 rounded-2xl bg-[#171717] p-4 ring-1 sm:flex-row sm:items-center sm:justify-between ${
                    billRequested ? "ring-red-500/60" : "ring-white/8"
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-[#0D0D0D] px-2.5 py-1 text-xs font-bold text-white ring-1 ring-white/10 tabular-nums">
                        T{order.tableNumber}
                      </span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        #{order.id}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${pill.className}`}
                      >
                        {pill.label}
                      </span>
                      {billRequested && (
                        <span className="inline-flex items-center rounded-full bg-red-500 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          BILL REQUESTED
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#A1A1AA]">
                      <span className="font-medium text-white">
                        {order.customerName}
                      </span>{" "}
                      · {itemCount} {itemCount === 1 ? "item" : "items"} ·{" "}
                      <span className="tabular-nums">
                        {formatOrderTime(order.createdAt)}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0 sm:flex-row">
                    <span className="font-display text-xl font-bold text-white tabular-nums sm:text-right">
                      {formatPKR(order.totalPrice)}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-xs font-semibold text-[#A1A1AA] ring-1 ring-white/10 whitespace-nowrap">
                      <Clock className="h-3.5 w-3.5 text-[#FF6B2C]" />
                      Awaiting Cashier Payment
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed Orders History Table */}
      <section aria-label="Completed orders history">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-xl font-bold text-white">
              Completed Orders History
            </h2>
            <span className="text-xs font-medium text-[#A1A1AA] tabular-nums">
              {completedOrders.length} total
            </span>
          </div>
        </div>

        {/* Export Sales (Excel / CSV) Bar */}
        <div
          aria-label="Export sales CSV"
          className="mb-4 flex flex-col gap-3 rounded-2xl bg-[#171717] p-3.5 ring-1 ring-white/8 sm:flex-row sm:items-center sm:justify-between sm:px-4"
        >
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white whitespace-nowrap">
              <Download className="h-3.5 w-3.5 text-[#FF6B2C]" />
              Export Sales (Excel / CSV)
            </span>

            <div
              role="group"
              aria-label="Export status filter"
              className="inline-flex items-center rounded-lg bg-[#0D0D0D] p-0.5 ring-1 ring-white/10"
            >
              <button
                type="button"
                aria-pressed={exportPaidOnly}
                onClick={() => setExportPaidOnly(true)}
                className={`min-h-[30px] rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  exportPaidOnly
                    ? "bg-white/12 text-white"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                Paid Only
              </button>
              <button
                type="button"
                aria-pressed={!exportPaidOnly}
                onClick={() => setExportPaidOnly(false)}
                className={`min-h-[30px] rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                  !exportPaidOnly
                    ? "bg-white/12 text-white"
                    : "text-[#A1A1AA] hover:text-white"
                }`}
              >
                All Statuses
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleExportCsv("today")}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#0D0D0D] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020] hover:ring-[#FF6B2C]/50 whitespace-nowrap active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5 text-[#FF6B2C]" />
              Export Today (CSV)
            </button>
            <button
              type="button"
              onClick={() => handleExportCsv("month")}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#0D0D0D] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020] hover:ring-[#FF6B2C]/50 whitespace-nowrap active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5 text-[#FF6B2C]" />
              Export This Month (CSV)
            </button>
            <button
              type="button"
              onClick={() => handleExportCsv("all")}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#FF6B2C] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] whitespace-nowrap active:scale-[0.98]"
            >
              <Download className="h-3.5 w-3.5" />
              Export All (CSV)
            </button>
          </div>
        </div>

        {completedOrders.length === 0 ? (
          <div className="rounded-2xl bg-[#171717] px-5 py-10 text-center ring-1 ring-white/8">
            <p className="text-sm font-semibold text-white">
              No completed orders yet
            </p>
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Paid and cancelled orders will be logged here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-[#171717] ring-1 ring-white/8">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-white/8 bg-[#121212] text-xs font-semibold uppercase tracking-wide text-[#A1A1AA]">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Table</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {completedOrders.map((order) => {
                  const pill = getStatusPill(order.status);
                  const itemCount = order.items.reduce(
                    (sum, item) => sum + item.quantity,
                    0
                  );
                  const paymentMethod: PaymentMethod =
                    order.paymentMethod ?? "Cash";
                  return (
                    <tr key={order.id} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-semibold text-white tabular-nums whitespace-nowrap">
                        #{order.id}
                      </td>
                      <td className="px-4 py-3 text-[#A1A1AA] tabular-nums whitespace-nowrap">
                        Table {order.tableNumber}
                      </td>
                      <td className="px-4 py-3 font-medium text-white whitespace-nowrap">
                        {order.customerName}
                      </td>
                      <td className="px-4 py-3 text-[#A1A1AA] tabular-nums whitespace-nowrap">
                        {itemCount} {itemCount === 1 ? "item" : "items"}
                      </td>
                      <td className="px-4 py-3 font-semibold text-white tabular-nums whitespace-nowrap">
                        {formatPKR(order.totalPrice)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {order.status === "paid" ? (
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${getPaymentBadgeClass(paymentMethod)}`}
                          >
                            {paymentMethod}
                          </span>
                        ) : (
                          <span className="text-xs text-[#A1A1AA]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${pill.className}`}
                        >
                          {pill.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-[#A1A1AA] tabular-nums whitespace-nowrap">
                        {formatOrderTime(order.paidAt ?? order.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Export Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`animate-modal-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold text-white shadow-2xl ring-1 whitespace-nowrap ${
            toast.kind === "success"
              ? "bg-emerald-600 ring-emerald-400/40"
              : "bg-[#262626] ring-amber-500/45 text-amber-200"
          }`}
        >
          {toast.kind === "success" ? (
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          ) : (
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-amber-400" />
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
