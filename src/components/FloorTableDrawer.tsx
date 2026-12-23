import { useEffect, useState } from "react";
import {
  Ban,
  BellRing,
  Check,
  ChefHat,
  MessageSquareText,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { Order, ServiceRequest } from "../types/restaurant";
import { formatOrderTime } from "../utils/format";

interface FloorTableDrawerProps {
  tableNumber: number | null;
  order: Order | null;
  requests: ServiceRequest[];
  getAddonLabel: (itemId: string) => string | undefined;
  onClose: () => void;
  onConfirmToKitchen: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onMarkServed: (orderId: string) => void;
  onResolveRequest: (requestId: string) => void;
}

const STATUS_LABEL_MAP: Record<Order["status"], string> = {
  pending_approval: "Pending Approval",
  cooking: "Cooking",
  ready: "Ready for Pickup",
  served: "Eating / Served",
  paid: "Paid",
  cancelled: "Cancelled",
};

const STATUS_BADGE_CLASS: Record<Order["status"], string> = {
  pending_approval:
    "bg-[#FF6B2C]/15 text-[#FF6B2C] ring-[#FF6B2C]/40",
  cooking: "bg-amber-500/15 text-amber-400 ring-amber-500/35",
  ready: "bg-emerald-500/15 text-emerald-400 ring-emerald-500/35",
  served: "bg-sky-500/15 text-sky-400 ring-sky-500/35",
  paid: "bg-white/10 text-[#A1A1AA] ring-white/15",
  cancelled: "bg-red-500/15 text-red-400 ring-red-500/35",
};

export function FloorTableDrawer({
  tableNumber,
  order,
  requests,
  getAddonLabel,
  onClose,
  onConfirmToKitchen,
  onCancelOrder,
  onMarkServed,
  onResolveRequest,
}: FloorTableDrawerProps) {
  const [confirmingCancel, setConfirmingCancel] = useState(false);

  useEffect(() => {
    setConfirmingCancel(false);
  }, [tableNumber, order?.id, order?.status]);

  useEffect(() => {
    if (tableNumber === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [tableNumber, onClose]);

  if (tableNumber === null) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Table ${tableNumber} details`}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close table drawer"
        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#171717] ring-1 ring-white/10 sm:h-full sm:max-h-dvh sm:max-w-md sm:rounded-none sm:rounded-l-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D0D0D] font-display text-lg font-bold text-white ring-1 ring-white/12 tabular-nums">
              T{tableNumber}
            </span>
            <div>
              <h2 className="font-display text-lg font-bold leading-tight text-white">
                Table {tableNumber}
              </h2>
              {order ? (
                <p className="text-xs text-[#A1A1AA] tabular-nums">
                  Order #{order.id} · {formatOrderTime(order.createdAt)}
                </p>
              ) : (
                <p className="text-xs text-[#A1A1AA]">Currently empty</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Open Service Requests */}
          {requests.length > 0 && (
            <section aria-label="Pending service alerts" className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-red-400">
                <BellRing className="h-4 w-4" />
                Open Service Alerts ({requests.length})
              </div>
              <ul className="space-y-2.5">
                {requests.map((req) => (
                  <li
                    key={req.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-red-500/10 p-3.5 ring-1 ring-red-500/35"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">
                        {req.type}
                      </p>
                      <p className="text-xs text-red-200/80 tabular-nums">
                        {req.customerName} · {formatOrderTime(req.createdAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onResolveRequest(req.id)}
                      className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-500 active:scale-[0.98] whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                      Resolve
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Active Order Details */}
          {order ? (
            <section aria-label="Active order details">
              <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#0D0D0D] p-4 ring-1 ring-white/8">
                <div>
                  <p className="text-xs text-[#A1A1AA]">Guest</p>
                  <p className="mt-0.5 text-base font-semibold text-white">
                    {order.customerName}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 whitespace-nowrap ${STATUS_BADGE_CLASS[order.status]}`}
                >
                  {STATUS_LABEL_MAP[order.status]}
                </span>
              </div>

              <h3 className="mt-5 text-sm font-semibold text-white">
                Order Items
              </h3>
              <ul className="mt-2.5 divide-y divide-white/8 border-t border-white/8">
                {order.items.map((item, idx) => {
                  const addonLabel = item.includeAddon
                    ? getAddonLabel(item.itemId)
                    : undefined;
                  return (
                    <li
                      key={`${item.itemId}-${item.size}-${idx}`}
                      className="flex items-start justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-white">
                            <span className="mr-1.5 text-[#FF6B2C] tabular-nums">
                              {item.quantity}x
                            </span>
                            {item.name}
                          </p>
                          {item.spiceChoice && (
                            <span
                              className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${
                                item.spiceChoice === "Spicy"
                                  ? "bg-red-500/15 text-red-300 ring-red-500/35"
                                  : item.spiceChoice === "Medium"
                                    ? "bg-amber-500/15 text-amber-300 ring-amber-500/35"
                                    : "bg-emerald-500/12 text-emerald-300 ring-emerald-500/30"
                              }`}
                            >
                              {item.spiceChoice}
                            </span>
                          )}
                          {item.addedAt && (
                            <span className="shrink-0 rounded bg-[#FF6B2C] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                              NEW
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#A1A1AA] capitalize">
                          {item.size}
                          {addonLabel ? ` · + ${addonLabel}` : ""}
                          {` · ${item.station}`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {order.orderNote?.trim() && (
                <div
                  role="note"
                  aria-label="Order special instructions"
                  className="mt-4 flex items-start gap-2.5 rounded-2xl bg-amber-500/12 p-3.5 ring-1 ring-[#FF6B2C]/50"
                >
                  <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                  <p className="min-w-0 whitespace-pre-wrap text-sm leading-snug text-amber-100">
                    <span className="font-bold text-[#FF6B2C]">Note: </span>
                    {order.orderNote.trim()}
                  </p>
                </div>
              )}
            </section>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#0D0D0D] px-5 py-12 text-center ring-1 ring-white/8">
              <UtensilsCrossed className="h-7 w-7 text-[#A1A1AA]/60" />
              <p className="mt-3 text-sm font-semibold text-white">
                No active order at Table {tableNumber}
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">
                New orders placed for this table will appear here automatically.
              </p>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {order && (order.status === "pending_approval" || order.status === "ready") && (
          <div className="space-y-2.5 border-t border-white/8 bg-[#171717] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            {order.status === "pending_approval" && (
              confirmingCancel ? (
                <div className="space-y-2.5">
                  <p className="text-center text-xs font-medium text-red-300">
                    Cancel Order #{order.id} and free Table {tableNumber}?
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(false)}
                      className="flex min-h-[48px] items-center justify-center rounded-xl bg-[#0D0D0D] px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020]"
                    >
                      Keep Order
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCancelOrder(order.id);
                        setConfirmingCancel(false);
                      }}
                      className="flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-500 active:scale-[0.98]"
                    >
                      <Ban className="h-4 w-4" />
                      Confirm Cancel?
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => setConfirmingCancel(true)}
                    className="flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-300 ring-1 ring-red-500/45 transition-colors hover:bg-red-500/25 active:scale-[0.98] whitespace-nowrap"
                  >
                    <Ban className="h-4 w-4" />
                    Reject / Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => onConfirmToKitchen(order.id)}
                    className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] whitespace-nowrap"
                  >
                    <ChefHat className="h-4.5 w-4.5 shrink-0" />
                    Confirm & Send to Kitchen
                  </button>
                </div>
              )
            )}

            {order.status === "ready" && (
              <button
                type="button"
                onClick={() => onMarkServed(order.id)}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-sky-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-500 active:scale-[0.98]"
              >
                <Check className="h-4.5 w-4.5" strokeWidth={2.5} />
                Mark Served
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
