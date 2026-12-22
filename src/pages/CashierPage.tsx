import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  BellRing,
  CheckCircle2,
  Lock,
  Printer,
  Receipt,
} from "lucide-react";
import { CashierReceiptModal } from "../components/CashierReceiptModal";
import { PIN_SESSION_KEYS } from "../components/StaffPinGate";
import { ZaiqaLogo } from "../components/ZaiqaLogo";
import { useZaiqaStore } from "../store/ZaiqaStore";
import type { Order, PaymentMethod } from "../types/restaurant";
import { formatOrderTime, formatPKR } from "../utils/format";

const PAYMENT_METHODS: PaymentMethod[] = ["Cash", "Card", "Online"];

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

function getOrderStatusBadge(status: Order["status"]) {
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

export function CashierPage() {
  const { orders, serviceRequests, markOrderAsPaid, getAddonLabel } =
    useZaiqaStore();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedMethods, setSelectedMethods] = useState<
    Record<string, PaymentMethod>
  >({});
  const [receiptOrder, setReceiptOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const billRequestedOrderIds = useMemo(() => {
    const ids = new Set<string>();
    serviceRequests.forEach((req) => {
      if (req.type === "Request Bill") {
        ids.add(req.orderId);
      }
    });
    return ids;
  }, [serviceRequests]);

  const requestedBills = useMemo(() => {
    return orders
      .filter((order) => {
        if (order.status === "paid" || order.status === "cancelled") {
          return false;
        }
        return (
          order.billRequested === true || billRequestedOrderIds.has(order.id)
        );
      })
      .sort(
        (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
      );
  }, [orders, billRequestedOrderIds]);

  const todaysCollectedBills = useMemo(() => {
    const today = new Date();
    return orders
      .filter(
        (order) =>
          order.status === "paid" &&
          isSameLocalDay(order.paidAt ?? order.createdAt, today)
      )
      .sort((a, b) => {
        const bTime = Date.parse(b.paidAt ?? b.createdAt) || 0;
        const aTime = Date.parse(a.paidAt ?? a.createdAt) || 0;
        return bTime - aTime;
      });
  }, [orders]);

  const handleMarkPaid = (orderId: string) => {
    const paymentMethod = selectedMethods[orderId] ?? "Cash";
    markOrderAsPaid(orderId, paymentMethod);
    setSelectedMethods((prev) => {
      if (!(orderId in prev)) return prev;
      const next = { ...prev };
      delete next[orderId];
      return next;
    });
    setToastMessage(`Order #${orderId} marked as paid (${paymentMethod}) ✓`);
  };

  const handleLock = () => {
    try {
      sessionStorage.removeItem(PIN_SESSION_KEYS.cashier);
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  return (
    <div className="min-h-dvh bg-[#0D0D0D] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:h-14 sm:flex-nowrap sm:px-6 sm:py-0">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />
            <h1 className="truncate text-sm font-semibold text-white sm:text-base whitespace-nowrap">
              Cashier Desk
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white sm:text-sm whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <button
              type="button"
              onClick={handleLock}
              aria-label="Lock Cashier Desk"
              title="Lock Cashier Desk"
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-[#171717] text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-16 pt-6 sm:px-6">
        {/* Active Unpaid Bills */}
        <section aria-label="Active unpaid bills">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
              Active Unpaid Bills
            </h2>
            <span className="rounded-full bg-[#171717] px-3 py-1 text-xs font-semibold text-[#A1A1AA] ring-1 ring-white/10 tabular-nums whitespace-nowrap">
              {requestedBills.length}{" "}
              {requestedBills.length === 1 ? "bill" : "bills"}
            </span>
          </div>

          {requestedBills.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl bg-[#171717] px-6 py-16 text-center ring-1 ring-white/8">
              <Receipt className="h-8 w-8 text-[#A1A1AA]/60" />
              <p className="mt-3 text-base font-semibold text-white">
                No bills waiting for payment right now.
              </p>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Bills appear here as soon as a guest taps “I'm Done Eating” or
                “Request Bill”.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {requestedBills.map((order) => {
                const statusBadge = getOrderStatusBadge(order.status);

                return (
                  <article
                    key={order.id}
                    className="flex flex-col overflow-hidden rounded-2xl bg-[#171717] ring-2 ring-red-500/80 transition-colors"
                  >
                    {/* Alert Strip */}
                    <div className="flex items-center justify-between gap-2 bg-red-500/20 px-4 py-2 text-xs font-bold uppercase tracking-wide text-red-200 ring-1 ring-red-500/30">
                      <span className="inline-flex items-center gap-1.5">
                        <BellRing className="h-3.5 w-3.5 animate-pulse text-red-300" />
                        Bill Requested
                      </span>
                      <span className="text-[11px] font-semibold text-red-100">
                        Ready to Pay
                      </span>
                    </div>

                    {/* Card Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-white/8 bg-[#1B1B1B] px-4 py-3.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-2xl font-bold leading-none text-white tabular-nums">
                            Table {order.tableNumber}
                          </span>
                          <span className="text-xs font-semibold text-[#FF6B2C] tabular-nums">
                            #{order.id}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm font-medium text-white">
                          {order.customerName}
                        </p>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 whitespace-nowrap ${statusBadge.className}`}
                      >
                        {statusBadge.label}
                      </span>
                    </div>

                    {/* Itemized Dishes */}
                    <ul className="flex-1 divide-y divide-white/8 px-4 py-2">
                      {order.items.map((item, idx) => {
                        const addonLabel = item.includeAddon
                          ? getAddonLabel(item.itemId)
                          : undefined;
                        return (
                          <li
                            key={`${item.itemId}-${item.size}-${idx}`}
                            className="flex items-start justify-between gap-3 py-2.5 text-sm"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-white">
                                <span className="mr-1.5 font-bold text-[#FF6B2C] tabular-nums">
                                  {item.quantity}x
                                </span>
                                {item.name}
                              </p>
                              <p className="mt-0.5 text-xs text-[#A1A1AA] capitalize">
                                {item.size}
                                {addonLabel ? ` · + ${addonLabel}` : ""}
                                {item.addedAt ? " · Added" : ""}
                              </p>
                            </div>
                            <span className="shrink-0 font-semibold text-white tabular-nums whitespace-nowrap">
                              {formatPKR(item.unitPrice * item.quantity)}
                            </span>
                          </li>
                        );
                      })}
                    </ul>

                    {/* Total, Payment Method & Instant 1-Click Mark as Paid */}
                    <div className="space-y-3 border-t border-white/10 bg-[#141414] px-4 py-4">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-xs font-medium uppercase tracking-wide text-[#A1A1AA]">
                          Grand Total
                        </span>
                        <span className="font-display text-2xl font-bold text-white tabular-nums">
                          {formatPKR(order.totalPrice)}
                        </span>
                      </div>

                      <div
                        role="radiogroup"
                        aria-label={`Payment method for Table ${order.tableNumber} order #${order.id}`}
                        className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#0D0D0D] p-1 ring-1 ring-white/10"
                      >
                        {PAYMENT_METHODS.map((method) => {
                          const active =
                            (selectedMethods[order.id] ?? "Cash") === method;
                          return (
                            <button
                              key={method}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() =>
                                setSelectedMethods((prev) => ({
                                  ...prev,
                                  [order.id]: method,
                                }))
                              }
                              className={`min-h-[42px] rounded-lg px-2 py-2 text-xs font-bold transition-colors ${
                                active
                                  ? "bg-[#FF6B2C] text-white"
                                  : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                              }`}
                            >
                              {method}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleMarkPaid(order.id)}
                        className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-500 active:scale-[0.98]"
                      >
                        <Banknote className="h-5 w-5 shrink-0" />
                        Mark as Paid
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Compact Today's Collected Bills List */}
        <section aria-label="Today's collected bills">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Today's Collected Bills
            </h2>
            <span className="text-xs font-medium text-[#A1A1AA] tabular-nums">
              {todaysCollectedBills.length} collected
            </span>
          </div>

          {todaysCollectedBills.length === 0 ? (
            <div className="rounded-2xl bg-[#171717] px-5 py-8 text-center ring-1 ring-white/8">
              <p className="text-sm text-[#A1A1AA]">
                No bills collected yet today.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl bg-[#171717] ring-1 ring-white/8">
              <table className="w-full min-w-[740px] text-left text-sm">
                <thead className="border-b border-white/8 bg-[#121212] text-xs font-semibold uppercase tracking-wide text-[#A1A1AA]">
                  <tr>
                    <th className="px-4 py-3">Order ID</th>
                    <th className="px-4 py-3">Table</th>
                    <th className="px-4 py-3">Customer</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Total</th>
                    <th className="px-4 py-3">Paid Time</th>
                    <th className="px-4 py-3 text-right">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {todaysCollectedBills.map((order) => {
                    const method: PaymentMethod = order.paymentMethod ?? "Cash";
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
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${getPaymentBadgeClass(method)}`}
                          >
                            {method}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-semibold text-emerald-400 tabular-nums whitespace-nowrap">
                          {formatPKR(order.totalPrice)}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#A1A1AA] tabular-nums whitespace-nowrap">
                          {formatOrderTime(order.paidAt ?? order.createdAt)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => setReceiptOrder(order)}
                            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#0D0D0D] px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020] hover:ring-[#FF6B2C]/50 active:scale-[0.98]"
                          >
                            <Printer className="h-3.5 w-3.5 text-[#FF6B2C]" />
                            Print Receipt
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Instant Payment Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-2xl ring-1 ring-emerald-400/40 whitespace-nowrap"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Thermal Receipt Preview & Print Modal */}
      {receiptOrder && (
        <CashierReceiptModal
          order={receiptOrder}
          getAddonLabel={getAddonLabel}
          onClose={() => setReceiptOrder(null)}
        />
      )}
    </div>
  );
}
