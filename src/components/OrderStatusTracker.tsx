import { useEffect, useState } from "react";
import { Check, ChefHat, Clock, MessageSquareText, ReceiptText, UtensilsCrossed } from "lucide-react";
import type { Order } from "../types/restaurant";

const COOKING_DURATION_SECONDS = 15 * 60;

const TRACKER_STEPS = [
  { key: "pending_approval", label: "Order Placed", Icon: Clock },
  { key: "cooking", label: "Cooking", Icon: ChefHat },
  { key: "ready", label: "Ready", Icon: Check },
  { key: "served", label: "Served", Icon: UtensilsCrossed },
] as const;

function getStepIndex(status: Order["status"]): number {
  switch (status) {
    case "pending_approval":
    case "cancelled":
      return 0;
    case "cooking":
      return 1;
    case "ready":
      return 2;
    case "served":
    case "paid":
      return 3;
  }
}

function formatCountdown(secondsLeft: number): string {
  const clamped = Math.max(0, Math.floor(secondsLeft));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

interface OrderStatusTrackerProps {
  order: Order;
}

export function OrderStatusTracker({ order }: OrderStatusTrackerProps) {
  const activeStepIndex = getStepIndex(order.status);
  const isPaid = order.status === "paid";

  const computeRemaining = () => {
    const startMs = order.cookingStartedAt
      ? Date.parse(order.cookingStartedAt)
      : Date.now();
    const elapsedSec = Number.isFinite(startMs)
      ? Math.max(0, Math.floor((Date.now() - startMs) / 1000))
      : 0;
    return Math.max(0, COOKING_DURATION_SECONDS - elapsedSec);
  };

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    order.status === "cooking" ? computeRemaining() : COOKING_DURATION_SECONDS
  );

  useEffect(() => {
    if (order.status !== "cooking") return;

    const tick = () => {
      const startMs = order.cookingStartedAt
        ? Date.parse(order.cookingStartedAt)
        : Date.now();
      const elapsedSec = Number.isFinite(startMs)
        ? Math.max(0, Math.floor((Date.now() - startMs) / 1000))
        : 0;
      setSecondsLeft(Math.max(0, COOKING_DURATION_SECONDS - elapsedSec));
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [order.status, order.cookingStartedAt]);

  return (
    <section
      aria-label="Order status tracker"
      className="rounded-3xl bg-[#171717] p-5 ring-1 ring-white/10 sm:p-6"
    >
      {/* Top Guest Summary */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#A1A1AA]">Guest</p>
          <h1 className="mt-0.5 font-display text-2xl font-bold leading-tight text-white">
            {order.customerName}
          </h1>
        </div>
        {isPaid && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30 whitespace-nowrap">
            <ReceiptText className="h-3.5 w-3.5" />
            Paid ✓
          </span>
        )}
      </div>

      {/* 4-Step Progress Bar */}
      <ol className="mt-6 grid grid-cols-4 gap-2" aria-label="Order progress">
        {TRACKER_STEPS.map((step, index) => {
          const isCompleted = isPaid || index < activeStepIndex;
          const isCurrent = !isPaid && index === activeStepIndex;
          const Icon = step.Icon;

          return (
            <li
              key={step.key}
              className="relative flex flex-col items-center text-center"
              aria-current={isCurrent ? "step" : undefined}
            >
              {/* Connector line to the right */}
              {index < TRACKER_STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute left-1/2 top-5 h-[2px] w-full -translate-y-1/2 transition-colors duration-300 ${
                    isPaid || index < activeStepIndex
                      ? "bg-[#FF6B2C]"
                      : "bg-white/10"
                  }`}
                />
              )}

              {/* Step Node */}
              <div
                className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full transition-all duration-200 ${
                  isCompleted
                    ? "bg-[#FF6B2C] text-white"
                    : isCurrent
                      ? "bg-[#FF6B2C]/15 text-[#FF6B2C] ring-2 ring-[#FF6B2C]"
                      : "bg-[#0D0D0D] text-[#A1A1AA]/60 ring-1 ring-white/12"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" strokeWidth={2.5} />
                ) : (
                  <Icon className="h-4.5 w-4.5" strokeWidth={2} />
                )}
              </div>

              <span
                className={`mt-2.5 text-[11px] font-medium leading-tight sm:text-xs ${
                  isCompleted || isCurrent ? "text-white" : "text-[#A1A1AA]/70"
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>

      {/* Live Status Message / Cooking Timer */}
      <div className="mt-6 rounded-2xl bg-[#0D0D0D] p-5 text-center ring-1 ring-white/8">
        {order.status === "pending_approval" && (
          <div className="flex flex-col items-center">
            <p className="text-sm font-medium text-[#A1A1AA]">
              Waiting for staff confirmation...
            </p>
            <p className="mt-1.5 text-xs text-[#A1A1AA]/75">
              Our floor team will send your order straight to the kitchen.
            </p>
          </div>
        )}

        {order.status === "cooking" && (
          <div className="flex flex-col items-center">
            <p className="text-xs font-medium uppercase tracking-wider text-[#FF6B2C]">
              Preparing Your Order
            </p>
            <p
              className="mt-2 font-display text-5xl font-bold leading-none tracking-tight text-white tabular-nums"
              aria-live="off"
            >
              {formatCountdown(secondsLeft)}
            </p>
            <p className="mt-2.5 text-xs text-[#A1A1AA]">
              {secondsLeft > 0
                ? "Estimated time remaining"
                : "Almost ready — putting the finishing touches on your dishes"}
            </p>
          </div>
        )}

        {order.status === "ready" && (
          <div className="flex flex-col items-center">
            <p className="font-display text-2xl font-bold text-[#FF6B2C]">
              Your order is ready!
            </p>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Heading to Table {order.tableNumber} shortly.
            </p>
          </div>
        )}

        {order.status === "served" && (
          <div className="flex flex-col items-center">
            <p className="font-display text-2xl font-bold text-white">
              Enjoy your meal!
            </p>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Need anything else? Use the quick actions below.
            </p>
          </div>
        )}

        {isPaid && (
          <div className="flex flex-col items-center">
            <p className="font-display text-2xl font-bold text-emerald-400">
              Payment Complete
            </p>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Digital receipt for Order #{order.id} · Table {order.tableNumber}
            </p>
          </div>
        )}
      </div>

      {order.orderNote && (
        <div className="mt-3.5 flex items-start gap-2 rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-left ring-1 ring-white/8">
          <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B2C]" />
          <p className="min-w-0 text-xs leading-relaxed text-[#A1A1AA]">
            <span className="font-semibold text-white/90">Note: </span>
            {order.orderNote}
          </p>
        </div>
      )}
    </section>
  );
}
