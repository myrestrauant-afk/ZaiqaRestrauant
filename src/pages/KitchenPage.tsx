import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Clock,
  Lock,
  MessageSquareText,
  UtensilsCrossed,
} from "lucide-react";
import { PIN_SESSION_KEYS } from "../components/StaffPinGate";
import { ZaiqaLogo } from "../components/ZaiqaLogo";
import { useZaiqaStore } from "../store/ZaiqaStore";
import type { KitchenStation, Order } from "../types/restaurant";
import { getSpiceLabel } from "../utils/format";

type StationFilter = "All Stations" | KitchenStation;

const STATION_TABS: StationFilter[] = [
  "All Stations",
  "Tandoor",
  "Curry",
  "Drinks",
];

function formatElapsedMMSS(startIso: string | undefined, nowMs: number): {
  label: string;
  elapsedMinutes: number;
} {
  const startMs = startIso ? Date.parse(startIso) : nowMs;
  const elapsedSec = Number.isFinite(startMs)
    ? Math.max(0, Math.floor((nowMs - startMs) / 1000))
    : 0;
  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  return {
    label: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
    elapsedMinutes: mins,
  };
}

function formatClock(nowMs: number): string {
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date(nowMs));
}

function filterItemsByStation(order: Order, station: StationFilter) {
  if (station === "All Stations") return order.items;
  return order.items.filter((item) => item.station === station);
}

export function KitchenPage() {
  const { orders, menuItems, updateOrderStatus, getAddonLabel } = useZaiqaStore();
  const [stationFilter, setStationFilter] =
    useState<StationFilter>("All Stations");
  const [nowMs, setNowMs] = useState(() => Date.now());

  const handleLock = () => {
    try {
      sessionStorage.removeItem(PIN_SESSION_KEYS.kitchen);
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const cookingOrders = useMemo(() => {
    return orders
      .filter((order) => order.status === "cooking")
      .filter(
        (order) => filterItemsByStation(order, stationFilter).length > 0
      )
      .sort((a, b) => {
        const aTime = Date.parse(a.cookingStartedAt ?? a.createdAt);
        const bTime = Date.parse(b.cookingStartedAt ?? b.createdAt);
        return aTime - bTime; // Oldest ticket first
      });
  }, [orders, stationFilter]);

  const getStationCount = (station: StationFilter) =>
    orders
      .filter((order) => order.status === "cooking")
      .filter((order) => filterItemsByStation(order, station).length > 0)
      .length;

  return (
    <div className="min-h-dvh bg-[#0D0D0D] text-white">
      {/* Landscape-Friendly Header */}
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
              Kitchen Display • Live
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/10 tabular-nums whitespace-nowrap"
              aria-label="Current time"
            >
              <Clock className="h-3.5 w-3.5 text-[#FF6B2C]" />
              {formatClock(nowMs)}
            </span>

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
              aria-label="Lock Kitchen Display"
              title="Lock Kitchen Display"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white sm:text-sm whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 pb-12 pt-5 sm:px-6 sm:pt-6">
        {/* Station Filter Tabs */}
        <nav
          aria-label="Kitchen station filter"
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        >
          {STATION_TABS.map((station) => {
            const active = stationFilter === station;
            const count = getStationCount(station);
            return (
              <button
                key={station}
                type="button"
                onClick={() => setStationFilter(station)}
                aria-pressed={active}
                className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#FF6B2C] text-white"
                    : "bg-[#171717] text-[#A1A1AA] ring-1 ring-white/8 hover:bg-[#202020] hover:text-white"
                }`}
              >
                <span>{station}</span>
                <span
                  className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums ${
                    active ? "bg-black/20 text-white" : "bg-white/8 text-white/80"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Active Cooking Tickets */}
        <section aria-label="Active cooking tickets">
          {cookingOrders.length === 0 ? (
            <div className="rounded-3xl bg-[#171717] px-6 py-16 text-center ring-1 ring-white/8">
              <UtensilsCrossed className="mx-auto h-8 w-8 text-[#A1A1AA]/60" />
              <p className="mt-4 text-base font-semibold text-white">
                No active orders in the kitchen right now.
              </p>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                {stationFilter !== "All Stations"
                  ? `No ${stationFilter} dishes are currently cooking.`
                  : "Confirmed orders sent from the Floor panel will appear here automatically."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {cookingOrders.map((order) => {
                const items = filterItemsByStation(order, stationFilter);
                const elapsed = formatElapsedMMSS(
                  order.cookingStartedAt ?? order.createdAt,
                  nowMs
                );
                const timerClass =
                  elapsed.elapsedMinutes >= 15
                    ? "bg-red-500/20 text-red-300 ring-red-500/40"
                    : elapsed.elapsedMinutes >= 10
                      ? "bg-amber-500/20 text-amber-300 ring-amber-500/40"
                      : "bg-[#0D0D0D] text-white ring-white/12";

                return (
                  <article
                    key={order.id}
                    className="flex flex-col overflow-hidden rounded-2xl bg-[#171717] ring-1 ring-amber-500/35"
                  >
                    {/* Ticket Header */}
                    <div className="flex items-start justify-between gap-3 border-b border-white/8 bg-[#1B1B1B] px-4 py-3.5">
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-2.5">
                          <h2 className="font-display text-2xl font-bold leading-none text-white tabular-nums">
                            Table {order.tableNumber}
                          </h2>
                          <span className="text-xs font-semibold text-[#FF6B2C] tabular-nums">
                            #{order.id}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-xs text-[#A1A1AA]">
                          {order.customerName}
                        </p>
                      </div>

                      {/* Elapsed Timer */}
                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 font-mono text-sm font-bold ring-1 tabular-nums ${timerClass}`}
                        aria-label={`Elapsed cooking time ${elapsed.label}`}
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {elapsed.label}
                      </span>
                    </div>

                    {/* Ticket Items */}
                    <ul className="flex-1 divide-y divide-white/8 px-4 py-2">
                      {items.map((item, idx) => {
                        const addonLabel = item.includeAddon
                          ? getAddonLabel(item.itemId)
                          : undefined;
                        const menuItem = menuItems.find(
                          (m) => m.id === item.itemId
                        );
                        const spiceLabel = item.spiceChoice
                          ? item.spiceChoice
                          : menuItem
                            ? getSpiceLabel(menuItem.spiceLevel)
                            : undefined;
                        return (
                          <li
                            key={`${item.itemId}-${item.size}-${idx}`}
                            className={`py-3 ${
                              item.addedAt
                                ? "-mx-2 rounded-xl bg-[#FF6B2C]/10 px-2 ring-1 ring-[#FF6B2C]/30 my-1"
                                : ""
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-base font-bold text-[#FF6B2C] tabular-nums">
                                  {item.quantity}x
                                </span>
                                <span className="text-base font-semibold text-white">
                                  {item.name}
                                </span>
                                {item.spiceChoice && (
                                  <span
                                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${
                                      item.spiceChoice === "Spicy"
                                        ? "bg-red-500/20 text-red-300 ring-red-500/40"
                                        : item.spiceChoice === "Medium"
                                          ? "bg-amber-500/20 text-amber-300 ring-amber-500/40"
                                          : "bg-emerald-500/15 text-emerald-300 ring-emerald-500/35"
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
                            </div>
                            <p className="mt-0.5 pl-7 text-xs text-[#A1A1AA] capitalize">
                              {item.size}
                              {addonLabel ? ` · + ${addonLabel}` : ""}
                              {!item.spiceChoice && spiceLabel
                                ? ` · ${spiceLabel}`
                                : ""}
                              {stationFilter === "All Stations"
                                ? ` · ${item.station}`
                                : ""}
                            </p>
                          </li>
                        );
                      })}
                    </ul>

                    {/* Ticket Order Note Highlight */}
                    {order.orderNote?.trim() && (
                      <div
                        role="note"
                        aria-label="Special instructions"
                        className="mx-4 mb-3 flex items-start gap-2 rounded-xl bg-amber-500/12 px-3 py-2.5 ring-1 ring-[#FF6B2C]/50"
                      >
                        <MessageSquareText className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B2C]" />
                        <p className="min-w-0 whitespace-pre-wrap text-xs font-medium leading-snug text-amber-100">
                          <span className="font-bold text-[#FF6B2C]">Note: </span>
                          {order.orderNote.trim()}
                        </p>
                      </div>
                    )}

                    {/* Mark Ready Action */}
                    <div className="border-t border-white/8 p-3.5">
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "ready")}
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 active:scale-[0.98]"
                      >
                        <Check className="h-4.5 w-4.5" strokeWidth={2.5} />
                        Mark Ready
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
