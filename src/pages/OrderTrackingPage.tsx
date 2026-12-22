import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Ban,
  BellRing,
  CheckCircle2,
  Gamepad2,
  Lock,
  Receipt,
  Utensils,
  Wifi,
  X,
} from "lucide-react";
import { DigitalReceiptCard } from "../components/DigitalReceiptCard";
import {
  CallWaiterModal,
  ViewBillModal,
  WifiModal,
} from "../components/GuestActionModals";
import { OrderReviewCard } from "../components/OrderReviewCard";
import { OrderStatusTracker } from "../components/OrderStatusTracker";
import { SpiceQuizModal } from "../components/SpiceQuizModal";
import { ZaiqaLogo } from "../components/ZaiqaLogo";
import { useZaiqaStore } from "../store/ZaiqaStore";
import type { ServiceRequestType } from "../types/restaurant";

type ActiveModal = "wifi" | "waiter" | "bill" | "quiz" | null;

export function OrderTrackingPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const {
    getOrderById,
    hasOrderAccess,
    getAddonLabel,
    serviceRequests,
    addServiceRequest,
    submitReview,
    getReviewByOrderId,
    isHydrated,
  } = useZaiqaStore();

  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [reviewModalDismissed, setReviewModalDismissed] = useState(false);
  const [reviewThankYouToast, setReviewThankYouToast] = useState(false);
  const redirectTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const order = getOrderById(orderId);

  if (!order && !isHydrated) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
        <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-3 px-4 sm:px-6">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <span className="text-sm font-medium text-[#A1A1AA] whitespace-nowrap">
              Order Status
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
          <div className="w-full rounded-3xl bg-[#171717] p-8 ring-1 ring-white/10">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-[#FF6B2C]" />
            <p className="mt-4 text-sm font-medium text-[#A1A1AA]">
              Loading your live order...
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
        <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-3 px-4 sm:px-6">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <span className="text-sm font-medium text-[#A1A1AA] whitespace-nowrap">
              Order Status
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
          <div className="w-full rounded-3xl bg-[#171717] p-6 ring-1 ring-white/10 sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-bold text-white">
              Order not found
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              We couldn't find order{" "}
              {orderId ? (
                <span className="font-medium text-white">#{orderId}</span>
              ) : (
                "with that ID"
              )}{" "}
              on this device. Head back to the menu to browse or place a new
              order.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
            >
              Back to Menu
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // Enforce order privacy via creator accessToken stored in localStorage
  if (!hasOrderAccess(order.id)) {
    return (
      <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
        <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full max-w-2xl items-center gap-3 px-4 sm:px-6">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <span className="text-sm font-medium text-[#A1A1AA] whitespace-nowrap">
              Order Status
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
          <div className="w-full rounded-3xl bg-[#171717] p-6 ring-1 ring-white/10 sm:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
              <Lock className="h-6 w-6" />
            </div>
            <h1 className="mt-5 font-display text-2xl font-bold text-white">
              This order is private
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Order details can only be viewed from the device that placed it.
              Return to the menu to browse or place your own order.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
            >
              Back to Menu
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const isCancelled = order.status === "cancelled";
  const isServed = order.status === "served";
  const isPaid = order.status === "paid";

  const hasBillRequested =
    order.billRequested === true ||
    serviceRequests.some(
      (req) => req.orderId === order.id && req.type === "Request Bill"
    );

  const existingReview = getReviewByOrderId(order.id);

  const handleWaiterRequest = (type: ServiceRequestType) => {
    addServiceRequest({
      tableNumber: order.tableNumber,
      customerName: order.customerName,
      orderId: order.id,
      type,
    });
  };

  const handleDoneEating = () => {
    addServiceRequest({
      tableNumber: order.tableNumber,
      customerName: order.customerName,
      orderId: order.id,
      type: "Request Bill",
    });
  };

  const handleSubmitReview = (payload: {
    rating: 1 | 2 | 3 | 4 | 5;
    comment?: string;
  }) => {
    submitReview({
      orderId: order.id,
      tableNumber: order.tableNumber,
      customerName: order.customerName,
      rating: payload.rating,
      comment: payload.comment,
    });
    setReviewModalDismissed(true);
    setReviewThankYouToast(true);
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
    }
    redirectTimerRef.current = window.setTimeout(() => {
      navigate("/", { replace: true });
    }, 1500);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />
            <span className="truncate text-xs font-semibold text-white tabular-nums sm:text-sm">
              Order #{order.id} • Table {order.tableNumber}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-5 px-4 pb-10 pt-5 sm:px-6 sm:pt-7">
        {/* Cancelled Order Notice */}
        {isCancelled ? (
          <section
            role="alert"
            className="rounded-3xl bg-[#171717] p-6 text-center ring-1 ring-red-500/40 sm:p-8"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400">
              <Ban className="h-7 w-7" />
            </div>
            <h1 className="mt-4 font-display text-2xl font-bold text-white">
              Order Cancelled
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Order cancelled by staff. Please contact a waiter if you need help.
            </p>
            <Link
              to="/menu"
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
            >
              <Utensils className="h-4 w-4" />
              Back to Menu
            </Link>
          </section>
        ) : (
          <>
            {/* Live Status & 15:00 Cooking Timer */}
            <OrderStatusTracker order={order} />

            {/* "I'm Done Eating" Direct 1-Click Button (ONLY when served & bill not yet requested) */}
            {isServed && !hasBillRequested && (
              <section
                aria-label="Done eating action"
                className="print:hidden"
              >
                <button
                  type="button"
                  onClick={handleDoneEating}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-sky-500/15 px-5 py-3.5 text-sm font-semibold text-sky-200 ring-1 ring-sky-500/45 transition-colors hover:bg-sky-500/25 active:scale-[0.98]"
                >
                  <Receipt className="h-4.5 w-4.5 text-sky-300" />
                  I'm Done Eating
                </button>
              </section>
            )}

            {/* Unified Printable Zaiqa Digital Bill / Receipt Card (UNPAID -> PAID ✓) */}
            {(hasBillRequested || isPaid) && (
              <DigitalReceiptCard
                order={order}
                getAddonLabel={getAddonLabel}
              />
            )}

            {/* 5-Star Review Card (shown inline when paid) */}
            {isPaid && (
              <OrderReviewCard
                existingReview={existingReview}
                onSubmit={handleSubmitReview}
              />
            )}

            {/* Quick Guest Actions — 4 dark rounded cards (2x2 mobile, 4-across tablet/desktop) */}
            <section aria-label="Quick guest actions">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
                <button
                  type="button"
                  onClick={() => setActiveModal("wifi")}
                  className="flex min-h-[104px] flex-col items-center justify-center gap-2.5 rounded-2xl bg-[#171717] p-3 text-center ring-1 ring-white/8 transition-all duration-150 hover:bg-[#202020] hover:ring-[#FF6B2C]/60 active:scale-[0.98] sm:min-h-[112px] sm:p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D0D0D] text-[#FF6B2C] ring-1 ring-white/8">
                    <Wifi className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-white sm:text-sm">
                    Free WiFi
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal("waiter")}
                  className="flex min-h-[104px] flex-col items-center justify-center gap-2.5 rounded-2xl bg-[#171717] p-3 text-center ring-1 ring-white/8 transition-all duration-150 hover:bg-[#202020] hover:ring-[#FF6B2C]/60 active:scale-[0.98] sm:min-h-[112px] sm:p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D0D0D] text-[#FF6B2C] ring-1 ring-white/8">
                    <BellRing className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-white sm:text-sm">
                    Call Waiter
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal("bill")}
                  className="flex min-h-[104px] flex-col items-center justify-center gap-2.5 rounded-2xl bg-[#171717] p-3 text-center ring-1 ring-white/8 transition-all duration-150 hover:bg-[#202020] hover:ring-[#FF6B2C]/60 active:scale-[0.98] sm:min-h-[112px] sm:p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D0D0D] text-[#FF6B2C] ring-1 ring-white/8">
                    <Receipt className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-white sm:text-sm">
                    View Bill
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveModal("quiz")}
                  className="flex min-h-[104px] flex-col items-center justify-center gap-2.5 rounded-2xl bg-[#171717] p-3 text-center ring-1 ring-white/8 transition-all duration-150 hover:bg-[#202020] hover:ring-[#FF6B2C]/60 active:scale-[0.98] sm:min-h-[112px] sm:p-4"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0D0D0D] text-[#FF6B2C] ring-1 ring-white/8">
                    <Gamepad2 className="h-5 w-5" />
                  </span>
                  <span className="text-xs font-semibold text-white sm:text-sm">
                    Play Game
                  </span>
                </button>
              </div>
            </section>

            {/* Bottom CTA */}
            <div className="mt-auto pt-3">
              <Link
                to={isPaid ? "/menu" : `/menu?addTo=${order.id}`}
                className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[#FF6B2C] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
              >
                <Utensils className="h-4 w-4" />
                Order More Items
              </Link>
            </div>
          </>
        )}
      </main>

      {/* Modals */}
      {activeModal === "wifi" && (
        <WifiModal onClose={() => setActiveModal(null)} />
      )}
      {activeModal === "waiter" && (
        <CallWaiterModal
          tableNumber={order.tableNumber}
          onSelect={handleWaiterRequest}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === "bill" && (
        <ViewBillModal
          order={order}
          getAddonLabel={getAddonLabel}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === "quiz" && (
        <SpiceQuizModal onClose={() => setActiveModal(null)} />
      )}

      {/* Auto-popup 5-Star Review Modal when marked as paid */}
      {isPaid && !existingReview && !reviewModalDismissed && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rate your experience"
        >
          <button
            type="button"
            onClick={() => setReviewModalDismissed(true)}
            aria-label="Close review prompt"
            className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />
          <div className="animate-sheet-up sm:animate-modal-in relative z-10 w-full max-w-md overflow-hidden rounded-t-3xl bg-[#171717] p-1 ring-1 ring-white/10 sm:rounded-3xl">
            <div className="flex items-center justify-between px-4 pt-3">
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/35">
                Paid ✓ · Order #{order.id}
              </span>
              <button
                type="button"
                onClick={() => setReviewModalDismissed(true)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <OrderReviewCard
              existingReview={existingReview}
              onSubmit={handleSubmitReview}
            />
          </div>
        </div>
      )}

      {/* Brief Thank-You Toast before redirecting home */}
      {reviewThankYouToast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-2xl ring-1 ring-emerald-400/40"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          <span>Thank you for your feedback! See you again soon.</span>
        </div>
      )}
    </div>
  );
}
