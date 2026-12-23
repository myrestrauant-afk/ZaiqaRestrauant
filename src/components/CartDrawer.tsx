import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { CartItem, Order } from "../types/restaurant";
import { formatPKR } from "../utils/format";

interface CartDrawerProps {
  open: boolean;
  initialTable: number | null;
  totalTables?: number;
  occupiedTables?: number[];
  addToOrder?: Order | null;
  cart: CartItem[];
  subtotal: number;
  onClose: () => void;
  onUpdateQuantity: (cartKey: string, delta: number) => void;
  onPlaceOrder: (payload: {
    tableNumber: number;
    customerName: string;
    orderNote?: string;
  }) => void;
  onAppendToOrder?: (orderId: string, orderNote?: string) => void;
}

export function CartDrawer({
  open,
  initialTable,
  totalTables = 10,
  occupiedTables = [],
  addToOrder = null,
  cart,
  subtotal,
  onClose,
  onUpdateQuantity,
  onPlaceOrder,
  onAppendToOrder,
}: CartDrawerProps) {
  const [selectedTable, setSelectedTable] = useState<string>(
    initialTable !== null ? String(initialTable) : ""
  );
  const [customerName, setCustomerName] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [tableTouched, setTableTouched] = useState(false);
  const [nameTouched, setNameTouched] = useState(false);

  const tableNumbers = Array.from(
    { length: Math.max(1, totalTables) },
    (_, i) => i + 1
  );
  const availableTables = tableNumbers.filter(
    (num) => !occupiedTables.includes(num)
  );
  const allTablesOccupied = availableTables.length === 0;

  useEffect(() => {
    setSelectedTable(
      initialTable !== null &&
        initialTable <= totalTables &&
        !occupiedTables.includes(initialTable)
        ? String(initialTable)
        : ""
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTable]);

  useEffect(() => {
    if (!selectedTable) return;
    const parsed = Number.parseInt(selectedTable, 10);
    if (parsed > totalTables || occupiedTables.includes(parsed)) {
      setSelectedTable("");
    }
  }, [occupiedTables, selectedTable, totalTables]);

  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  if (!open) return null;

  const isAddToMode = Boolean(addToOrder);
  const parsedSelectedTable = Number.parseInt(selectedTable, 10);
  const isTableValid =
    selectedTable !== "" &&
    Number.isInteger(parsedSelectedTable) &&
    parsedSelectedTable >= 1 &&
    parsedSelectedTable <= totalTables &&
    !occupiedTables.includes(parsedSelectedTable);
  const trimmedName = customerName.trim();
  const isNameValid = trimmedName.length > 0;
  const canSubmit = isAddToMode
    ? cart.length > 0
    : cart.length > 0 && isTableValid && isNameValid;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedNote = orderNote.trim() || undefined;
    if (addToOrder) {
      if (cart.length === 0) return;
      onAppendToOrder?.(addToOrder.id, trimmedNote);
      setOrderNote("");
      return;
    }
    setTableTouched(true);
    setNameTouched(true);
    if (!canSubmit) return;
    onPlaceOrder({
      tableNumber: parsedSelectedTable,
      customerName: trimmedName,
      orderNote: trimmedNote,
    });
    setSelectedTable(initialTable !== null ? String(initialTable) : "");
    setCustomerName("");
    setOrderNote("");
    setTableTouched(false);
    setNameTouched(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-stretch sm:justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close cart"
        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      {/* Drawer Panel */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="animate-sheet-up relative z-10 flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[#171717] ring-1 ring-white/10 sm:h-full sm:max-h-dvh sm:max-w-md sm:rounded-none sm:rounded-l-3xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#FF6B2C]" />
            <h2
              id="cart-drawer-title"
              className="font-display text-xl font-bold text-white"
            >
              Your Order
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order drawer"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#A1A1AA] transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D0D0D] text-[#A1A1AA]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 text-base font-semibold text-white">
                Your cart is empty
              </p>
              <p className="mt-1 text-sm text-[#A1A1AA]">
                Tap any dish on the menu to add it to your table order.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Items List */}
              <ul className="divide-y divide-white/8" aria-label="Cart items">
                {cart.map((entry) => {
                  const lineTotal = entry.unitPrice * entry.quantity;
                  return (
                    <li
                      key={entry.cartKey}
                      className="flex items-start justify-between gap-3 py-3.5 first:pt-0"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-white">
                          {entry.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#A1A1AA]">
                          {entry.hasHalfOption
                            ? `${entry.size === "half" ? "Half" : "Full"}`
                            : "Standard"}
                          {entry.includeAddon && entry.addonName
                            ? ` · + ${entry.addonName}`
                            : ""}
                        </p>
                        {entry.spiceChoice && (
                          <span
                            className={`mt-1.5 inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                              entry.spiceChoice === "Spicy"
                                ? "bg-red-500/15 text-red-300 ring-red-500/35"
                                : entry.spiceChoice === "Medium"
                                  ? "bg-amber-500/15 text-amber-300 ring-amber-500/35"
                                  : "bg-emerald-500/12 text-emerald-300 ring-emerald-500/30"
                            }`}
                          >
                            {entry.spiceChoice}
                          </span>
                        )}
                        <p className="mt-1.5 text-sm font-semibold text-white tabular-nums">
                          {formatPKR(lineTotal)}
                        </p>
                      </div>

                      {/* Stepper */}
                      <div className="flex items-center rounded-xl bg-[#0D0D0D] ring-1 ring-white/10">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(entry.cartKey, -1)}
                          aria-label={
                            entry.quantity === 1
                              ? `Remove ${entry.name}`
                              : `Decrease quantity of ${entry.name}`
                          }
                          className="flex h-11 w-10 items-center justify-center rounded-l-xl text-white transition-colors hover:bg-white/5"
                        >
                          {entry.quantity === 1 ? (
                            <Trash2 className="h-4 w-4 text-[#FF6B2C]" />
                          ) : (
                            <Minus className="h-4 w-4" />
                          )}
                        </button>
                        <span className="w-7 text-center text-sm font-semibold text-white tabular-nums">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(entry.cartKey, 1)}
                          aria-label={`Increase quantity of ${entry.name}`}
                          className="flex h-11 w-10 items-center justify-center rounded-r-xl text-white transition-colors hover:bg-white/5"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Guest & Table Details (or read-only badge in addTo mode) */}
              {addToOrder ? (
                <div className="border-t border-white/8 pt-4">
                  <div className="inline-flex w-full items-center justify-center rounded-xl bg-[#0D0D0D] px-3.5 py-3 text-center text-xs font-semibold text-white ring-1 ring-[#FF6B2C]/35 tabular-nums sm:text-sm">
                    Adding to Table {addToOrder.tableNumber} •{" "}
                    {addToOrder.customerName} (#{addToOrder.id})
                  </div>
                </div>
              ) : (
                <div className="space-y-4 border-t border-white/8 pt-5">
                  <div>
                    <label
                      htmlFor="cart-table-select"
                      className="mb-1.5 block text-sm font-medium text-white"
                    >
                      Table Number <span className="text-[#FF6B2C]">*</span>
                    </label>
                    {allTablesOccupied ? (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#FF6B2C]/12 px-4 py-3.5 text-sm font-medium text-[#FFB08C] ring-1 ring-[#FF6B2C]/40"
                      >
                        All tables are currently occupied. Please check with our
                        staff.
                      </div>
                    ) : (
                      <>
                        <select
                          id="cart-table-select"
                          required
                          value={selectedTable}
                          onChange={(event) => setSelectedTable(event.target.value)}
                          onBlur={() => setTableTouched(true)}
                          className={`min-h-[48px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm font-medium ring-1 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C] ${
                            selectedTable === "" ? "text-[#A1A1AA]" : "text-white"
                          } ${
                            tableTouched && !isTableValid
                              ? "ring-[#FF6B2C]"
                              : "ring-white/12"
                          }`}
                        >
                          <option value="" disabled>
                            Select your table
                          </option>
                          {availableTables.map((num) => (
                            <option
                              key={num}
                              value={String(num)}
                              className="text-white"
                            >
                              Table {num}
                            </option>
                          ))}
                        </select>
                        {!isTableValid && (
                          <p
                            className={`mt-1.5 text-xs ${
                              tableTouched ? "text-[#FF6B2C]" : "text-[#A1A1AA]"
                            }`}
                          >
                            Please select an available table number.
                          </p>
                        )}
                      </>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cart-customer-name"
                      className="mb-1.5 block text-sm font-medium text-white"
                    >
                      Your Name <span className="text-[#FF6B2C]">*</span>
                    </label>
                    <input
                      id="cart-customer-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(event) => setCustomerName(event.target.value)}
                      onBlur={() => setNameTouched(true)}
                      placeholder="Enter your name"
                      autoComplete="name"
                      className={`min-h-[48px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/70 ring-1 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C] ${
                        nameTouched && !isNameValid
                          ? "ring-[#FF6B2C]"
                          : "ring-white/12"
                      }`}
                    />
                    {!isNameValid && (
                      <p
                        className={`mt-1.5 text-xs ${
                          nameTouched ? "text-[#FF6B2C]" : "text-[#A1A1AA]"
                        }`}
                      >
                        Please enter your name to place this order.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Optional Order Note / Special Instructions (both new & addTo modes) */}
              <div className="border-t border-white/8 pt-4">
                <label
                  htmlFor="cart-order-note"
                  className="mb-1.5 block text-sm font-medium text-white"
                >
                  Order Note / Special Instructions{" "}
                  <span className="font-normal text-[#A1A1AA]">(Optional)</span>
                </label>
                <textarea
                  id="cart-order-note"
                  rows={2}
                  maxLength={300}
                  value={orderNote}
                  onChange={(event) => setOrderNote(event.target.value)}
                  placeholder="e.g., Less oil, no onions, extra crispy naan..."
                  className="w-full resize-none rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/70 ring-1 ring-white/12 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Checkout Action — Strictly no online payment / splitting / tipping */}
        {cart.length > 0 && (
          <div className="border-t border-white/8 bg-[#171717] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
            {addToOrder ? (
              <div className="mb-3.5 space-y-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[#A1A1AA] tabular-nums">
                    Previous Order Total (#{addToOrder.id})
                  </span>
                  <span className="font-medium text-white tabular-nums whitespace-nowrap">
                    {formatPKR(addToOrder.totalPrice)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[#A1A1AA]">New Items Added</span>
                  <span className="font-medium text-white tabular-nums whitespace-nowrap">
                    + {formatPKR(subtotal)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3 border-t border-white/10 pt-2">
                  <span className="font-semibold text-white">
                    Updated Grand Total
                  </span>
                  <span className="text-lg font-bold text-[#FF6B2C] tabular-nums whitespace-nowrap">
                    {formatPKR(addToOrder.totalPrice + subtotal)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-sm text-[#A1A1AA]">Total Bill</span>
                <span className="text-lg font-bold text-white tabular-nums">
                  {formatPKR(subtotal)}
                </span>
              </div>
            )}
            <button
              type="submit"
              disabled={!canSubmit}
              className="flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
            >
              {addToOrder ? (
                <span className="tabular-nums">
                  Add Items (+{formatPKR(subtotal)})
                </span>
              ) : (
                <>
                  Place Order —{" "}
                  <span className="ml-1 tabular-nums">{formatPKR(subtotal)}</span>
                </>
              )}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
