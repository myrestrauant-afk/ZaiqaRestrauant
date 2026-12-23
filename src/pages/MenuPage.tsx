import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowRight, Clock, Search, ShoppingBag, X } from "lucide-react";
import { CartDrawer } from "../components/CartDrawer";
import { DishCard } from "../components/DishCard";
import { DishDetailModal } from "../components/DishDetailModal";
import { ZaiqaLogo } from "../components/ZaiqaLogo";
import { useZaiqaStore } from "../store/ZaiqaStore";
import {
  MENU_CATEGORIES,
  type ItemSize,
  type MenuCategory,
  type MenuItem,
  type SpiceChoice,
} from "../types/restaurant";
import { formatPKR, parseTableId } from "../utils/format";

type CategoryFilter = "All" | MenuCategory;
const FILTER_OPTIONS: CategoryFilter[] = ["All", ...MENU_CATEGORIES];

export function MenuPage() {
  const { tableId } = useParams<{ tableId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const parsedUrlTable = tableId;

  const {
    menuItems,
    occupiedTables,
    activeUnpaidOrder,
    cart,
    cartCount,
    cartSubtotal,
    settings,
    addToCart,
    updateCartQuantity,
    placeOrder,
    appendItemsToOrder,
    getOrderById,
    hasOrderAccess,
  } = useZaiqaStore();

  const parsedTable = parseTableId(parsedUrlTable, settings.totalTables);

  const addToParam = searchParams.get("addTo");
  const candidateOrder = addToParam ? getOrderById(addToParam) : undefined;
  const addToOrder =
    candidateOrder &&
    candidateOrder.status !== "paid" &&
    candidateOrder.status !== "cancelled" &&
    hasOrderAccess(candidateOrder.id)
      ? candidateOrder
      : null;

  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDish, setActiveDish] = useState<MenuItem | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return menuItems.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesSearch =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const handleQuickAdd = (item: MenuItem) => {
    const defaultSize: ItemSize =
      typeof item.priceHalf === "number" ? "half" : "full";
    addToCart({
      item,
      size: defaultSize,
      includeAddon: false,
      quantity: 1,
    });
  };

  const handleModalAdd = (payload: {
    item: MenuItem;
    size: ItemSize;
    includeAddon: boolean;
    spiceChoice?: SpiceChoice;
    quantity: number;
  }) => {
    addToCart(payload);
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePlaceOrder = async (payload: {
    tableNumber: number;
    customerName: string;
    orderNote?: string;
  }) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const created = await placeOrder(payload);
      if (!created) return;
      setIsCartOpen(false);
      navigate(`/order/${created.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAppendToOrder = async (orderId: string, orderNote?: string) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const updated = await appendItemsToOrder(orderId, orderNote);
      if (!updated) return;
      setIsCartOpen(false);
      navigate(`/order/${updated.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelAddTo = () => {
    const next = new URLSearchParams(searchParams);
    next.delete("addTo");
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="min-h-dvh bg-[#0D0D0D] text-white">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-3">
          {/* Top Row: Logo, Page Name & Optional Table Badge */}
          <div className="flex items-center justify-between gap-3 sm:shrink-0">
            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/"
                aria-label="Zaiqa Home"
                className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] rounded"
              >
                <ZaiqaLogo size="header" />
              </Link>
              <span className="h-4 w-px bg-white/15" aria-hidden="true" />
              <span className="text-sm font-medium text-[#A1A1AA] whitespace-nowrap">
                Menu
              </span>
            </div>
            {parsedTable !== null && (
              <span className="rounded-lg bg-[#171717] px-2.5 py-1 text-xs font-semibold tracking-wide text-[#FF6B2C] ring-1 ring-[#FF6B2C]/35 tabular-nums whitespace-nowrap shrink-0">
                TABLE {parsedTable}
              </span>
            )}
          </div>

          {/* Search Input */}
          <div className="relative w-full sm:max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1A1AA]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search dishes..."
              aria-label="Search dishes by name"
              className="h-10 w-full rounded-xl bg-[#171717] pl-9 pr-9 text-sm text-white placeholder-[#A1A1AA] ring-1 ring-white/8 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Compact addTo Mode Banner directly below header */}
      {addToOrder && (
        <div
          role="region"
          aria-label="Adding to existing order"
          className="border-b border-[#FF6B2C]/30 bg-[#FF6B2C]/12"
        >
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <p className="min-w-0 truncate text-xs font-semibold text-white tabular-nums sm:text-sm">
              Adding to Order #{addToOrder.id} • Table {addToOrder.tableNumber}{" "}
              <span className="font-normal text-[#E7DFD5]">
                ({addToOrder.customerName})
              </span>
            </p>
            <button
              type="button"
              onClick={handleCancelAddTo}
              className="min-h-[34px] shrink-0 rounded-lg bg-[#0D0D0D]/70 px-3 py-1 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-[#0D0D0D] whitespace-nowrap"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main
        className={`mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6 sm:pt-6 ${
          cartCount > 0 ? "pb-28" : "pb-12"
        }`}
      >
        {/* Subtle Track Active Order Pill Button */}
        {activeUnpaidOrder && (!addToOrder || addToOrder.id !== activeUnpaidOrder.id) && (
          <div className="mb-3.5">
            <Link
              to={`/order/${activeUnpaidOrder.id}`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#171717] px-4 py-2 text-xs font-semibold text-white ring-1 ring-[#FF6B2C]/45 transition-colors hover:bg-[#202020] sm:text-sm"
            >
              <Clock className="h-4 w-4 text-[#FF6B2C]" />
              <span className="tabular-nums">
                Track Order #{activeUnpaidOrder.id}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-[#FF6B2C]" />
            </Link>
          </div>
        )}

        {/* Category Filter Row */}
        <nav
          aria-label="Menu categories"
          className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0"
        >
          {FILTER_OPTIONS.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#FF6B2C] text-white"
                    : "bg-[#171717] text-[#A1A1AA] ring-1 ring-white/8 hover:bg-[#202020] hover:text-white"
                }`}
              >
                {category}
              </button>
            );
          })}
        </nav>

        {/* Section Header */}
        <div className="mt-5 flex items-baseline justify-between gap-4 sm:mt-6">
          <h1 className="font-display text-2xl font-bold tracking-tight text-white">
            {selectedCategory === "All" ? "Full Menu" : selectedCategory}
          </h1>
          <span className="text-xs font-medium text-[#A1A1AA] tabular-nums whitespace-nowrap">
            {filteredItems.length}{" "}
            {filteredItems.length === 1 ? "dish" : "dishes"}
          </span>
        </div>

        {/* Dish Grid */}
        {filteredItems.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-[#171717] px-6 py-12 text-center ring-1 ring-white/8">
            <p className="text-base font-semibold text-white">
              No dishes match "{searchQuery.trim()}"
            </p>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">
              Try a different search term or browse all categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47]"
            >
              Show All Dishes
            </button>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
            {filteredItems.map((item) => (
              <DishCard
                key={item.id}
                item={item}
                onSelect={setActiveDish}
                onQuickAdd={handleQuickAdd}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Bottom Cart Bar (only visible when cart has >= 1 item) */}
      {cartCount > 0 && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
          <div className="mx-auto max-w-md sm:max-w-lg">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="pointer-events-auto flex min-h-[54px] w-full items-center justify-between gap-3 rounded-2xl bg-[#FF6B2C] px-4 py-3 text-white shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-transform duration-150 hover:bg-[#FF7F47] active:scale-[0.98]"
            >
              <span className="flex items-center gap-2.5">
                <span className="flex h-7 min-w-7 items-center justify-center rounded-lg bg-black/20 px-1.5 text-xs font-bold tabular-nums">
                  {cartCount}
                </span>
                <span className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                  <ShoppingBag className="h-4 w-4" />
                  View Order
                </span>
              </span>
              <span className="text-sm font-bold tabular-nums whitespace-nowrap">
                {formatPKR(cartSubtotal)}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Dish Detail Modal */}
      <DishDetailModal
        item={activeDish}
        onClose={() => setActiveDish(null)}
        onAdd={handleModalAdd}
      />

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        open={isCartOpen}
        initialTable={parsedTable}
        totalTables={settings.totalTables}
        occupiedTables={occupiedTables}
        addToOrder={addToOrder}
        cart={cart}
        subtotal={cartSubtotal}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={updateCartQuantity}
        onPlaceOrder={handlePlaceOrder}
        onAppendToOrder={handleAppendToOrder}
      />
    </div>
  );
}
