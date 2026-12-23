import { useEffect, useRef, useState } from "react";
import { Check, Copy, Home, Printer } from "lucide-react";
import { ZaiqaLogo } from "./ZaiqaLogo";
import type { Order } from "../types/restaurant";
import { formatPKR } from "../utils/format";

interface DigitalReceiptCardProps {
  order: Order;
  getAddonLabel: (itemId: string) => string | undefined;
  onDone?: () => void;
}

function formatReceiptDateTime(iso: string): string {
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

export function DigitalReceiptCard({
  order,
  getAddonLabel,
  onDone,
}: DigitalReceiptCardProps) {
  const [copied, setCopied] = useState(false);
  const afterPrintHandlerRef = useRef<(() => void) | null>(null);
  const isPaid = order.status === "paid";
  const paymentMethod = order.paymentMethod ?? "Cash";
  const timestamp = formatReceiptDateTime(order.paidAt ?? order.createdAt);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  useEffect(() => {
    return () => {
      if (afterPrintHandlerRef.current) {
        window.removeEventListener("afterprint", afterPrintHandlerRef.current);
        afterPrintHandlerRef.current = null;
      }
    };
  }, []);

  const buildPlainTextReceipt = (): string => {
    const statusLine = isPaid ? "PAID ✓" : "UNPAID • Pay at Counter";
    const lines: string[] = [
      "ZAIQA — Digital Bill",
      "--------------------------------",
      `Order ID: #${order.id}`,
      `Table: Table ${order.tableNumber}`,
      `Guest: ${order.customerName}`,
      `Date & Time: ${timestamp}`,
      `Status: ${statusLine}`,
      ...(isPaid ? [`Paid via: ${paymentMethod}`] : []),
      "--------------------------------",
    ];

    order.items.forEach((entry) => {
      const addonLabel = entry.includeAddon
        ? getAddonLabel(entry.itemId)
        : undefined;
      const metaParts = [
        entry.size === "half" ? "Half" : "Full",
        entry.spiceChoice ?? "",
        addonLabel ? `+ ${addonLabel}` : "",
        entry.addedAt ? "Added" : "",
      ].filter(Boolean);
      const lineTotal = formatPKR(entry.unitPrice * entry.quantity);
      lines.push(
        `${entry.quantity}x ${entry.name} (${metaParts.join(", ")}) — ${lineTotal}`
      );
    });

    lines.push("--------------------------------");
    lines.push(`Grand Total: ${formatPKR(order.totalPrice)}`);
    lines.push("Thank you for dining with Zaiqa!");
    return lines.join("\n");
  };

  const handleCopyText = async () => {
    const text = buildPlainTextReceipt();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
  };

  const handlePrint = () => {
    if (afterPrintHandlerRef.current) {
      window.removeEventListener("afterprint", afterPrintHandlerRef.current);
      afterPrintHandlerRef.current = null;
    }
    if (onDone) {
      const listener = () => {
        afterPrintHandlerRef.current = null;
        onDone();
      };
      afterPrintHandlerRef.current = listener;
      window.addEventListener("afterprint", listener, { once: true });
    }
    window.print();
  };

  return (
    <section aria-label="Zaiqa digital bill and receipt" className="space-y-3">
      {/* Printable Receipt Card */}
      <div
        id="zaiqa-printable-bill"
        className={`overflow-hidden rounded-3xl bg-[#171717] p-5 ring-1 sm:p-6 print:rounded-2xl print:bg-white print:p-6 print:text-black print:ring-neutral-300 ${
          isPaid ? "ring-emerald-500/50" : "ring-amber-500/45"
        }`}
      >
        {/* Top Branding & Status Stamp */}
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-dashed border-white/15 pb-4 print:border-neutral-300">
          <div>
            <div className="print:hidden">
              <ZaiqaLogo size="header" />
            </div>
            <p className="hidden font-display text-2xl font-bold tracking-tight text-black print:block">
              Zaiqa
            </p>
            <p className="mt-1 text-xs font-medium text-[#A1A1AA] print:text-neutral-600">
              Digital Bill &amp; Receipt
            </p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ring-1 whitespace-nowrap ${
                isPaid
                  ? "bg-emerald-500/15 text-emerald-400 ring-emerald-500/40 print:bg-emerald-50 print:text-emerald-800 print:ring-emerald-600"
                  : "bg-amber-500/15 text-amber-300 ring-amber-500/45 print:bg-amber-50 print:text-amber-800 print:ring-amber-600"
              }`}
            >
              {isPaid ? "PAID ✓" : "UNPAID • Pay at Counter"}
            </span>
            {isPaid && (
              <span className="text-[11px] font-medium text-[#A1A1AA] print:text-neutral-600">
                Paid via: {paymentMethod}
              </span>
            )}
          </div>
        </div>

        {/* Order Meta Grid */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs">
          <div>
            <dt className="text-[#A1A1AA] print:text-neutral-500">Order ID</dt>
            <dd className="mt-0.5 font-semibold text-white tabular-nums print:text-black">
              #{order.id}
            </dd>
          </div>
          <div className="text-right">
            <dt className="text-[#A1A1AA] print:text-neutral-500">Table</dt>
            <dd className="mt-0.5 font-semibold text-white tabular-nums print:text-black">
              Table {order.tableNumber}
            </dd>
          </div>
          <div>
            <dt className="text-[#A1A1AA] print:text-neutral-500">Customer</dt>
            <dd className="mt-0.5 truncate font-semibold text-white print:text-black">
              {order.customerName}
            </dd>
          </div>
          <div className="text-right">
            <dt className="text-[#A1A1AA] print:text-neutral-500">
              Date &amp; Time
            </dt>
            <dd className="mt-0.5 font-medium text-white tabular-nums print:text-black">
              {timestamp}
            </dd>
          </div>
        </dl>

        {/* Full Itemized List */}
        <div className="mt-5 rounded-2xl bg-[#0D0D0D] p-4 ring-1 ring-white/8 print:rounded-none print:border-y print:border-dashed print:border-neutral-300 print:bg-white print:px-0 print:ring-0">
          <ul className="divide-y divide-white/8 print:divide-neutral-200">
            {order.items.map((entry, idx) => {
              const addonLabel = entry.includeAddon
                ? getAddonLabel(entry.itemId)
                : undefined;
              return (
                <li
                  key={`${entry.itemId}-${entry.size}-${idx}`}
                  className="flex items-start justify-between gap-3 py-2.5 text-sm first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-white print:text-black">
                      <span className="mr-1.5 font-bold text-[#FF6B2C] tabular-nums print:text-black">
                        {entry.quantity}x
                      </span>
                      {entry.name}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA] capitalize print:text-neutral-600">
                      {entry.size}
                      {entry.spiceChoice ? ` · ${entry.spiceChoice}` : ""}
                      {addonLabel ? ` · + ${addonLabel}` : ""}
                      {entry.addedAt ? " · Added" : ""}
                    </p>
                  </div>
                  <span className="shrink-0 font-semibold text-white tabular-nums whitespace-nowrap print:text-black">
                    {formatPKR(entry.unitPrice * entry.quantity)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Bold Grand Total */}
        <div className="mt-4 flex items-baseline justify-between border-t border-dashed border-white/15 pt-4 print:border-neutral-300">
          <span className="text-sm font-semibold text-[#A1A1AA] print:text-neutral-700">
            Grand Total
          </span>
          <span
            className={`font-display text-2xl font-bold tabular-nums ${
              isPaid
                ? "text-emerald-400 print:text-black"
                : "text-white print:text-black"
            }`}
          >
            {formatPKR(order.totalPrice)}
          </span>
        </div>

        {/* Footer Note */}
        <p className="mt-4 text-center text-xs font-medium text-[#A1A1AA] print:text-neutral-600">
          {isPaid
            ? "Thank you for dining with Zaiqa!"
            : "Your bill has been requested — please pay at the counter."}
        </p>
      </div>

      {/* Action Buttons Below Receipt — ONLY shown AFTER payment */}
      {isPaid && (
        <div className="space-y-2.5 print:hidden">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020] active:scale-[0.98]"
            >
              <Printer className="h-4 w-4 text-[#FF6B2C]" />
              Download / Print Bill
            </button>

            <button
              type="button"
              onClick={() => onDone?.()}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0D0D0D] px-4 py-3 text-sm font-semibold text-[#A1A1AA] ring-1 ring-white/12 transition-colors hover:bg-[#1E1E1E] hover:text-white active:scale-[0.98]"
            >
              <Home className="h-4 w-4" />
              Done / Back to Home
            </button>
          </div>

          <button
            type="button"
            onClick={handleCopyText}
            className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors active:scale-[0.98] ${
              copied
                ? "bg-emerald-600 text-white"
                : "bg-[#171717] text-white ring-1 ring-white/10 hover:bg-[#202020]"
            }`}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2.5} />
                Copied ✓
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#A1A1AA]" />
                Copy Bill Text
              </>
            )}
          </button>
        </div>
      )}
    </section>
  );
}
