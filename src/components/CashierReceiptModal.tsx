import { useEffect } from "react";
import { Printer, X } from "lucide-react";
import type { Order, PaymentMethod } from "../types/restaurant";
import { formatPKR } from "../utils/format";

interface CashierReceiptModalProps {
  order: Order;
  getAddonLabel: (itemId: string) => string | undefined;
  onClose: () => void;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function CashierReceiptModal({
  order,
  getAddonLabel,
  onClose,
}: CashierReceiptModalProps) {
  const paymentMethod: PaymentMethod = order.paymentMethod ?? "Cash";
  const placedAt = formatDateTime(order.createdAt);
  const paidAt = formatDateTime(order.paidAt ?? order.createdAt);

  useEffect(() => {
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
  }, [onClose]);

  const handlePrintNow = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Printable receipt for order #${order.id}`}
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close receipt preview"
        className="animate-fade-in fixed inset-0 bg-black/80 backdrop-blur-[2px] print:hidden"
      />

      {/* Modal Container */}
      <div className="animate-modal-in relative z-10 flex max-h-[92dvh] w-full max-w-sm flex-col overflow-hidden rounded-2xl bg-[#171717] p-4 shadow-2xl ring-1 ring-white/12 print:max-h-none print:max-w-none print:bg-transparent print:p-0 print:shadow-none print:ring-0">
        {/* Scrollable Thermal Receipt Paper */}
        <div className="overflow-y-auto print:overflow-visible">
          <div
            id="zaiqa-printable-cashier-receipt"
            className="rounded-xl bg-white p-5 text-black ring-1 ring-neutral-200 print:rounded-none print:border print:border-neutral-300 print:ring-0"
          >
            {/* Header */}
            <div className="border-b border-dashed border-neutral-400 pb-3 text-center">
              <h2 className="font-display text-2xl font-bold tracking-tight text-black">
                Zaiqa
              </h2>
              <p className="mt-0.5 text-[11px] font-medium uppercase tracking-widest text-neutral-600">
                Official Payment Receipt
              </p>
            </div>

            {/* Meta Info */}
            <dl className="mt-3 space-y-1.5 border-b border-dashed border-neutral-400 pb-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Order ID</dt>
                <dd className="font-bold text-black tabular-nums">
                  #{order.id}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Table</dt>
                <dd className="font-bold text-black tabular-nums">
                  Table {order.tableNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Customer</dt>
                <dd className="truncate font-semibold text-black">
                  {order.customerName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Placed At</dt>
                <dd className="font-medium text-black tabular-nums">
                  {placedAt}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-neutral-600">Paid At</dt>
                <dd className="font-medium text-black tabular-nums">
                  {paidAt}
                </dd>
              </div>
            </dl>

            {/* Paid Stamp & Payment Method */}
            <div className="mt-3 flex flex-col items-center gap-1 border-b border-dashed border-neutral-400 pb-3 text-center">
              <span className="inline-flex items-center rounded-full border border-emerald-700 bg-emerald-50 px-3 py-0.5 text-xs font-bold tracking-wide text-emerald-800">
                PAID ✓
              </span>
              <p className="text-xs font-semibold text-neutral-800">
                Payment Method: {paymentMethod}
              </p>
            </div>

            {/* Itemized List */}
            <ul className="mt-3 divide-y divide-dashed divide-neutral-300 text-xs">
              {order.items.map((entry, idx) => {
                const addonLabel = entry.includeAddon
                  ? getAddonLabel(entry.itemId)
                  : undefined;
                return (
                  <li
                    key={`${entry.itemId}-${entry.size}-${idx}`}
                    className="flex items-start justify-between gap-3 py-2 first:pt-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-black">
                        <span className="mr-1 tabular-nums">
                          {entry.quantity}x
                        </span>
                        {entry.name}
                      </p>
                      <p className="mt-0.5 text-[11px] capitalize text-neutral-600">
                        {entry.size}
                        {addonLabel ? ` · + ${addonLabel}` : ""}
                        {entry.addedAt ? " · Added" : ""}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-black tabular-nums whitespace-nowrap">
                      {formatPKR(entry.unitPrice * entry.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* Grand Total */}
            <div className="mt-3 flex items-baseline justify-between border-t-2 border-neutral-900 pt-3">
              <span className="text-sm font-bold uppercase tracking-wide text-black">
                Grand Total
              </span>
              <span className="font-display text-xl font-bold text-black tabular-nums">
                {formatPKR(order.totalPrice)}
              </span>
            </div>

            {/* Footer */}
            <p className="mt-4 text-center text-[11px] font-medium text-neutral-600">
              Thank you for dining with Zaiqa!
            </p>
          </div>
        </div>

        {/* Modal Action Buttons (hidden in print mode) */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handlePrintNow}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
          >
            <Printer className="h-4 w-4" />
            Print Now
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl bg-[#0D0D0D] px-4 py-2.5 text-sm font-semibold text-[#A1A1AA] ring-1 ring-white/12 transition-colors hover:text-white"
          >
            <X className="h-4 w-4" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
