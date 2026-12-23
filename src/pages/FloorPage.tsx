import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BellRing, Clock, Lock, MessageSquareText } from "lucide-react";
import { FloorTableDrawer } from "../components/FloorTableDrawer";
import { PIN_SESSION_KEYS } from "../components/StaffPinGate";
import { ZaiqaLogo } from "../components/ZaiqaLogo";
import { useZaiqaStore } from "../store/ZaiqaStore";
import type { Order, ServiceRequest } from "../types/restaurant";

interface TableSnapshot {
  tableNumber: number;
  order: Order | null;
  requests: ServiceRequest[];
  itemCount: number;
  visualState:
    | "bill_requested"
    | "alert"
    | "pending_approval"
    | "cooking"
    | "ready"
    | "served"
    | "empty";
}

function getCardStyle(state: TableSnapshot["visualState"]) {
  switch (state) {
    case "bill_requested":
      return {
        card: "bg-red-500/12 ring-1 ring-red-500/75 hover:bg-red-500/18",
        badge: "bg-red-500 text-white",
        label: "BILL REQUESTED",
      };
    case "alert":
      return {
        card: "bg-red-500/10 ring-1 ring-red-500/60 hover:bg-red-500/15",
        badge: "bg-red-500 text-white",
        label: "Help Requested",
      };
    case "pending_approval":
      return {
        card: "bg-[#FF6B2C]/10 ring-1 ring-[#FF6B2C]/65 hover:bg-[#FF6B2C]/15",
        badge: "bg-[#FF6B2C] text-white",
        label: "Pending Approval",
      };
    case "cooking":
      return {
        card: "bg-amber-500/10 ring-1 ring-amber-500/45 hover:bg-amber-500/15",
        badge: "bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40",
        label: "Cooking",
      };
    case "ready":
      return {
        card: "bg-emerald-500/10 ring-1 ring-emerald-500/50 hover:bg-emerald-500/15",
        badge: "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40",
        label: "Ready",
      };
    case "served":
      return {
        card: "bg-sky-500/10 ring-1 ring-sky-500/45 hover:bg-sky-500/15",
        badge: "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40",
        label: "Eating / Served",
      };
    case "empty":
    default:
      return {
        card: "bg-[#171717] ring-1 ring-white/8 hover:bg-[#1E1E1E] hover:ring-white/15",
        badge: "bg-white/6 text-[#A1A1AA]",
        label: "Empty",
      };
  }
}

export function FloorPage() {
  const {
    orders,
    serviceRequests,
    settings,
    updateOrderStatus,
    resolveServiceRequest,
    getAddonLabel,
  } = useZaiqaStore();

  const [selectedTable, setSelectedTable] = useState<number | null>(null);

  const handleLock = () => {
    try {
      sessionStorage.removeItem(PIN_SESSION_KEYS.floor);
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  const tableSnapshots = useMemo<TableSnapshot[]>(() => {
    const activeOrders = orders.filter(
      (order) => order.status !== "paid" && order.status !== "cancelled"
    );
    const openRequests = serviceRequests.filter(
      (req) => req.status === "pending"
    );

    const tableNumberSet = new Set<number>();
    for (let i = 1; i <= settings.totalTables; i += 1) {
      tableNumberSet.add(i);
    }
    activeOrders.forEach((order) => tableNumberSet.add(order.tableNumber));
    openRequests.forEach((req) => tableNumberSet.add(req.tableNumber));
    const tableNumbers = Array.from(tableNumberSet).sort((a, b) => a - b);

    return tableNumbers.map((tableNumber) => {
      // Strictly sort active orders descending by createdAt and take the latest
      const tableOrders = activeOrders
        .filter((order) => order.tableNumber === tableNumber)
        .sort((a, b) => {
          const bTime = Date.parse(b.createdAt) || 0;
          const aTime = Date.parse(a.createdAt) || 0;
          return bTime - aTime;
        });
      const order = tableOrders[0] ?? null;

      const requests = openRequests.filter(
        (req) => req.tableNumber === tableNumber
      );

      const itemCount = order
        ? order.items.reduce((sum, entry) => sum + entry.quantity, 0)
        : 0;

      const hasBillRequest = requests.some((r) => r.type === "Request Bill");

      let visualState: TableSnapshot["visualState"] = "empty";
      if (hasBillRequest) {
        visualState = "bill_requested";
      } else if (requests.length > 0) {
        visualState = "alert";
      } else if (order) {
        if (order.status === "pending_approval") {
          visualState = "pending_approval";
        } else if (order.status === "cooking") {
          visualState = "cooking";
        } else if (order.status === "ready") {
          visualState = "ready";
        } else if (order.status === "served") {
          visualState = "served";
        }
      }

      return { tableNumber, order, requests, itemCount, visualState };
    });
  }, [orders, serviceRequests, settings.totalTables]);

  const activeTableSnapshots = useMemo(
    () =>
      tableSnapshots.filter(
        (snap) => snap.order !== null || snap.requests.length > 0
      ),
    [tableSnapshots]
  );

  const activeTableCount = activeTableSnapshots.length;
  const pendingOrdersCount = activeTableSnapshots.filter(
    (t) => t.order?.status === "pending_approval"
  ).length;
  const openAlerts = serviceRequests.filter((req) => req.status === "pending");

  const incomingAlerts = useMemo(() => {
    const orderAlerts = activeTableSnapshots
      .filter((snap) => snap.order?.status === "pending_approval")
      .map((snap) => ({
        id: `ord-${snap.order!.id}`,
        tableNumber: snap.tableNumber,
        kind: "order" as const,
        text: `Pending Order #${snap.order!.id}`,
        sub: snap.order!.customerName,
      }));

    const reqAlerts = openAlerts.map((req) => ({
      id: `req-${req.id}`,
      tableNumber: req.tableNumber,
      kind: "service" as const,
      text: req.type,
      sub: req.customerName,
    }));

    return [...reqAlerts, ...orderAlerts];
  }, [activeTableSnapshots, openAlerts]);

  const activeSnapshot =
    selectedTable !== null
      ? activeTableSnapshots.find((snap) => snap.tableNumber === selectedTable) ??
        null
      : null;

  return (
    <div className="min-h-dvh bg-[#0D0D0D] text-white">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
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
              Floor Map • Live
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
              aria-label="Lock Floor Panel"
              title="Lock Floor Panel"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white sm:text-sm whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl space-y-5 px-4 pb-12 pt-5 sm:px-6 sm:pt-6">
        {/* Top Summary Strip */}
        <section
          aria-label="Floor summary"
          className="grid grid-cols-3 gap-3 sm:gap-4"
        >
          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8">
            <p className="text-xs font-medium text-[#A1A1AA]">Active Tables</p>
            <p className="mt-1 font-display text-2xl font-bold text-white tabular-nums sm:text-3xl">
              {activeTableCount}
              <span className="text-base font-normal text-[#A1A1AA]">
                /{settings.totalTables}
              </span>
            </p>
          </div>
          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8">
            <p className="text-xs font-medium text-[#A1A1AA]">Pending Orders</p>
            <p
              className={`mt-1 font-display text-2xl font-bold tabular-nums sm:text-3xl ${
                pendingOrdersCount > 0 ? "text-[#FF6B2C]" : "text-white"
              }`}
            >
              {pendingOrdersCount}
            </p>
          </div>
          <div className="rounded-2xl bg-[#171717] p-4 ring-1 ring-white/8">
            <p className="text-xs font-medium text-[#A1A1AA]">
              Open Service Alerts
            </p>
            <p
              className={`mt-1 font-display text-2xl font-bold tabular-nums sm:text-3xl ${
                openAlerts.length > 0 ? "text-red-400" : "text-white"
              }`}
            >
              {openAlerts.length}
            </p>
          </div>
        </section>

        {/* Compact Incoming Alerts Bar */}
        {incomingAlerts.length > 0 && (
          <section
            aria-label="Incoming alerts"
            className="rounded-2xl bg-[#171717] p-3.5 ring-1 ring-[#FF6B2C]/35"
          >
            <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-white">
              <BellRing className="h-4 w-4 text-[#FF6B2C]" />
              <span>Incoming Alerts ({incomingAlerts.length})</span>
            </div>
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
              {incomingAlerts.map((alert) => (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => setSelectedTable(alert.tableNumber)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap active:scale-[0.98] ${
                    alert.kind === "service"
                      ? "bg-red-500/15 text-red-200 ring-1 ring-red-500/40 hover:bg-red-500/25"
                      : "bg-[#FF6B2C]/15 text-[#FF9B70] ring-1 ring-[#FF6B2C]/45 hover:bg-[#FF6B2C]/25"
                  }`}
                >
                  <span className="font-bold text-white tabular-nums">
                    T{alert.tableNumber}
                  </span>
                  <span>{alert.text}</span>
                  <span className="text-white/50">·</span>
                  <span className="font-normal text-white/80">{alert.sub}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Active Tables Grid (empty tables hidden) */}
        <section aria-label="Active tables">
          {activeTableSnapshots.length === 0 ? (
            <div className="rounded-3xl bg-[#171717] px-6 py-16 text-center ring-1 ring-white/8">
              <BellRing className="mx-auto h-8 w-8 text-[#A1A1AA]/60" />
              <p className="mt-4 text-base font-semibold text-white">
                No active tables or alerts right now.
              </p>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Tables with active orders or guest alerts will appear here
                automatically.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-5">
              {activeTableSnapshots.map((snapshot) => {
                const style = getCardStyle(snapshot.visualState);
                const { order, requests, itemCount, tableNumber, visualState } =
                  snapshot;

                return (
                  <button
                    key={tableNumber}
                    type="button"
                    onClick={() => setSelectedTable(tableNumber)}
                    className={`flex min-h-[144px] flex-col items-start justify-between rounded-2xl p-4 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] active:scale-[0.98] ${style.card}`}
                  >
                    {/* Top Row: T# and Live Status Badge */}
                    <div className="flex w-full items-start justify-between gap-2">
                      <span className="font-display text-2xl font-bold leading-none text-white tabular-nums">
                        T{tableNumber}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold leading-tight whitespace-nowrap ${
                          visualState === "pending_approval" ? "animate-pulse" : ""
                        } ${style.badge}`}
                      >
                        {(visualState === "alert" ||
                          visualState === "bill_requested") && (
                          <BellRing className="h-3 w-3 shrink-0" />
                        )}
                        {visualState === "pending_approval" && (
                          <Clock className="h-3 w-3 shrink-0" />
                        )}
                        {style.label}
                      </span>
                    </div>

                    {/* Body: Guest & Order Info (No Prices) */}
                    <div className="mt-4 w-full min-w-0">
                      {order ? (
                        <>
                          <p className="truncate text-sm font-semibold text-white">
                            {order.customerName}
                          </p>
                          <p className="mt-0.5 text-xs text-[#A1A1AA] tabular-nums">
                            #{order.id} · {itemCount}{" "}
                            {itemCount === 1 ? "item" : "items"}
                          </p>
                          {order.orderNote?.trim() && (
                            <p
                              title={order.orderNote.trim()}
                              className="mt-1.5 flex items-center gap-1 rounded-lg bg-amber-500/15 px-2 py-1 text-[11px] font-semibold text-amber-200 ring-1 ring-[#FF6B2C]/45"
                            >
                              <MessageSquareText className="h-3 w-3 shrink-0 text-[#FF6B2C]" />
                              <span className="truncate">
                                Note: {order.orderNote.trim()}
                              </span>
                            </p>
                          )}
                          {requests.length > 0 && (
                            <p className="mt-1 truncate text-xs font-medium text-red-300">
                              {requests.map((r) => r.type).join(", ")}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-xs font-medium text-red-300">
                          {requests.map((r) => r.type).join(", ")}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Table Detail Drawer */}
      <FloorTableDrawer
        tableNumber={activeSnapshot?.tableNumber ?? null}
        order={activeSnapshot?.order ?? null}
        requests={activeSnapshot?.requests ?? []}
        getAddonLabel={getAddonLabel}
        onClose={() => setSelectedTable(null)}
        onConfirmToKitchen={(orderId) => updateOrderStatus(orderId, "cooking")}
        onCancelOrder={(orderId) => {
          updateOrderStatus(orderId, "cancelled");
          setSelectedTable(null);
        }}
        onMarkServed={(orderId) => updateOrderStatus(orderId, "served")}
        onResolveRequest={resolveServiceRequest}
      />
    </div>
  );
}
