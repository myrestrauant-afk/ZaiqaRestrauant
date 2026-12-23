import { useEffect, useState, type ReactNode } from "react";
import {
  BellRing,
  Check,
  Copy,
  Droplets,
  HelpCircle,
  Receipt,
  Sparkles,
  Wifi,
  X,
} from "lucide-react";
import { useZaiqaStore } from "../store/ZaiqaStore";
import type { Order, ServiceRequestType } from "../types/restaurant";
import { formatPKR } from "../utils/format";

const WAITER_REQUEST_OPTIONS: Array<{
  type: ServiceRequestType;
  label: string;
  Icon: typeof Droplets;
}> = [
  { type: "Water", label: "Water", Icon: Droplets },
  { type: "Napkins", label: "Napkins", Icon: Sparkles },
  { type: "Request Bill", label: "Request Bill", Icon: Receipt },
  { type: "Need Assistance", label: "Need Assistance", Icon: HelpCircle },
];

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

function ModalShell({ title, onClose, children }: ModalShellProps) {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={`Close ${title}`}
        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      <div className="animate-sheet-up sm:animate-modal-in relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-[#171717] ring-1 ring-white/10 sm:rounded-3xl">
        <div
          className="flex justify-center pt-2.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-white/20" />
        </div>

        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <h2 className="font-display text-xl font-bold text-white">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:pb-6">
          {children}
        </div>
      </div>
    </div>
  );
}

export function WifiModal({ onClose }: { onClose: () => void }) {
  const { settings } = useZaiqaStore();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(settings.wifiPassword);
      setCopied(true);
    } catch {
      // Fallback copy method for restricted iframe contexts
      try {
        const textarea = document.createElement("textarea");
        textarea.value = settings.wifiPassword;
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

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  return (
    <ModalShell title="Free WiFi" onClose={onClose}>
      <div className="flex flex-col items-center text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
          <Wifi className="h-6 w-6" />
        </div>
        <p className="mt-3 text-sm text-[#A1A1AA]">
          Connect to complimentary guest WiFi while you wait.
        </p>
      </div>

      <dl className="mt-5 space-y-3 rounded-2xl bg-[#0D0D0D] p-4 ring-1 ring-white/8">
        <div className="flex items-center justify-between gap-4">
          <dt className="text-xs font-medium text-[#A1A1AA]">Network</dt>
          <dd className="text-sm font-semibold text-white">{settings.wifiNetwork}</dd>
        </div>
        <div className="border-t border-white/8 pt-3 flex items-center justify-between gap-4">
          <dt className="text-xs font-medium text-[#A1A1AA]">Password</dt>
          <dd className="font-mono text-sm font-semibold text-white">
            {settings.wifiPassword}
          </dd>
        </div>
      </dl>

      <button
        type="button"
        onClick={handleCopy}
        className={`mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
          copied
            ? "bg-emerald-600 text-white"
            : "bg-[#FF6B2C] text-white hover:bg-[#FF7F47] active:bg-[#E55A1E]"
        }`}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" strokeWidth={2.5} />
            Copied ✓
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy Password
          </>
        )}
      </button>
    </ModalShell>
  );
}

interface CallWaiterModalProps {
  tableNumber: number;
  onSelect: (type: ServiceRequestType) => void;
  onClose: () => void;
}

export function CallWaiterModal({
  tableNumber,
  onSelect,
  onClose,
}: CallWaiterModalProps) {
  const [notifiedType, setNotifiedType] = useState<ServiceRequestType | null>(
    null
  );

  const handleRequest = (type: ServiceRequestType) => {
    onSelect(type);
    setNotifiedType(type);
  };

  return (
    <ModalShell title="Call Waiter" onClose={onClose}>
      {notifiedType ? (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <BellRing className="h-7 w-7" />
          </div>
          <h3 className="mt-4 font-display text-xl font-bold text-white">
            Waiter notified for Table {tableNumber}!
          </h3>
          <p className="mt-2 text-sm text-[#A1A1AA]">
            Request sent:{" "}
            <span className="font-medium text-white">{notifiedType}</span>. A
            team member will be right over.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47]"
          >
            Done
          </button>
        </div>
      ) : (
        <>
          <p className="text-sm text-[#A1A1AA]">
            Select what you need for{" "}
            <span className="font-medium text-white">Table {tableNumber}</span>.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            {WAITER_REQUEST_OPTIONS.map(({ type, label, Icon }) => (
              <button
                key={type}
                type="button"
                onClick={() => handleRequest(type)}
                className="flex min-h-[88px] flex-col items-center justify-center gap-2.5 rounded-2xl bg-[#0D0D0D] p-4 text-center text-sm font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:ring-[#FF6B2C]/60 active:scale-[0.98]"
              >
                <Icon className="h-5 w-5 text-[#FF6B2C]" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </ModalShell>
  );
}

interface ViewBillModalProps {
  order: Order;
  getAddonLabel: (itemId: string) => string | undefined;
  onClose: () => void;
}

export function ViewBillModal({
  order,
  getAddonLabel,
  onClose,
}: ViewBillModalProps) {
  return (
    <ModalShell title="Order Bill" onClose={onClose}>
      <div className="flex items-center justify-between text-xs text-[#A1A1AA]">
        <span className="tabular-nums">Order #{order.id}</span>
        <span className="tabular-nums">Table {order.tableNumber}</span>
      </div>

      <ul className="mt-4 divide-y divide-white/8 border-t border-white/8">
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
                  {entry.spiceChoice ? ` · ${entry.spiceChoice}` : ""}
                  {addonLabel ? ` · + ${addonLabel}` : ""}
                  {entry.addedAt ? " · Added" : ""}
                </p>
              </div>
              <span className="font-semibold text-white tabular-nums whitespace-nowrap">
                {formatPKR(entry.unitPrice * entry.quantity)}
              </span>
            </li>
          );
        })}
      </ul>

      <div className="mt-2 flex items-baseline justify-between border-t border-white/12 pt-4">
        <span className="text-sm font-medium text-[#A1A1AA]">Grand Total</span>
        <span className="text-xl font-bold text-white tabular-nums">
          {formatPKR(order.totalPrice)}
        </span>
      </div>

      <p className="mt-4 rounded-xl bg-[#0D0D0D] px-4 py-3 text-center text-xs font-medium text-[#A1A1AA] ring-1 ring-white/8">
        {order.status === "paid"
          ? "Paid in full — thank you for dining at Zaiqa."
          : "Please pay at the table or counter."}
      </p>
    </ModalShell>
  );
}
