import { CheckCircle2, ArrowLeft } from "lucide-react";
import type { Order } from "../types/restaurant";
import { formatOrderTime, formatPKR } from "../utils/format";

interface OrderConfirmationViewProps {
  order: Order;
  getAddonLabel: (itemId: string) => string | undefined;
  onBackToMenu: () => void;
}

export function OrderConfirmationView({
  order,
  getAddonLabel,
  onBackToMenu,
}: OrderConfirmationViewProps) {
  return (
    <div className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl bg-[#171717] p-6 ring-1 ring-white/10 sm:p-8">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
          <CheckCircle2 className="h-8 w-8" strokeWidth={2} />
        </div>

        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-white">
          Order Placed
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
          Thank you, <span className="font-medium text-white">{order.customerName}</span>.
          Your order has been sent to our team for confirmation.
        </p>

        {/* Key Order Summary */}
        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-[#0D0D0D] p-4 ring-1 ring-white/8">
          <div>
            <dt className="text-xs text-[#A1A1AA]">Order ID</dt>
            <dd className="mt-0.5 text-lg font-bold text-[#FF6B2C] tabular-nums">
              #{order.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A1A1AA]">Table</dt>
            <dd className="mt-0.5 text-lg font-bold text-white tabular-nums">
              Table {order.tableNumber}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A1A1AA]">Guest Name</dt>
            <dd className="mt-0.5 truncate text-sm font-semibold text-white">
              {order.customerName}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A1A1AA]">Placed At</dt>
            <dd className="mt-0.5 text-sm font-semibold text-white tabular-nums">
              {formatOrderTime(order.createdAt)}
            </dd>
          </div>
        </dl>

        {/* Ordered Items */}
        <div className="mt-6">
          <h2 className="text-sm font-semibold text-white">Items Ordered</h2>
          <ul className="mt-3 divide-y divide-white/8 border-t border-white/8">
            {order.items.map((entry, idx) => {
              const addonLabel = entry.includeAddon
                ? getAddonLabel(entry.itemId)
                : undefined;
              return (
                <li
                  key={`${entry.itemId}-${entry.size}-${idx}`}
                  className="flex items-start justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-white">
                      <span className="mr-1.5 text-[#FF6B2C] tabular-nums">
                        {entry.quantity}x
                      </span>
                      {entry.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA] capitalize">
                      {entry.size}
                      {addonLabel ? ` · + ${addonLabel}` : ""}
                    </p>
                  </div>
                  <span className="font-semibold text-white tabular-nums whitespace-nowrap">
                    {formatPKR(entry.unitPrice * entry.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>

          {/* Read-only Total Bill */}
          <div className="mt-2 flex items-baseline justify-between border-t border-white/12 pt-4">
            <span className="text-sm font-medium text-[#A1A1AA]">
              Total Bill
            </span>
            <span className="text-xl font-bold text-white tabular-nums">
              {formatPKR(order.totalPrice)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToMenu}
          className="mt-7 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Menu / Order More
        </button>
      </div>
    </div>
  );
}
