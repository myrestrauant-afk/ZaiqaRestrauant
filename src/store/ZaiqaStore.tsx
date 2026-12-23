import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AlertCircle } from "lucide-react";
import { SEED_MENU_ITEMS } from "../data/seedMenu";
import { supabase } from "../lib/supabase";
import {
  DEFAULT_SETTINGS,
  localRepository,
  STORAGE_KEYS,
} from "../services/repository";
import {
  clearOrdersAlertsAndReviews,
  deleteMenuItemRow,
  fetchOrInitSettings,
  fetchOrders,
  fetchOrSeedMenuItems,
  fetchReviews,
  fetchServiceRequests,
  insertMenuItemRow,
  insertOrderWithSafeId,
  insertServiceRequestRow,
  mapMenuItemFromRow,
  mapOrderFromRow,
  mapReviewFromRow,
  mapServiceRequestFromRow,
  mapSettingsFromRow,
  patchMenuItemRow,
  patchOrderRow,
  patchServiceRequestRow,
  resolveOpenServiceRequestsForOrderOrTable,
  upsertReviewRow,
  upsertSettingsRow,
  type MenuItemRow,
  type OrderRow,
  type ReviewRow,
  type ServiceRequestRow,
  type SettingsRow,
} from "../services/supabaseDb";
import type {
  CartItem,
  ItemSize,
  MenuItem,
  Order,
  OrderItem,
  OrderReview,
  OrderStatus,
  PaymentMethod,
  RestaurantSettings,
  ServiceRequest,
  ServiceRequestType,
  SpiceChoice,
} from "../types/restaurant";

interface AddToCartInput {
  item: MenuItem;
  size: ItemSize;
  includeAddon: boolean;
  spiceChoice?: SpiceChoice;
  quantity: number;
}

interface PlaceOrderInput {
  tableNumber: number;
  customerName: string;
  orderNote?: string;
}

interface CreateServiceRequestInput {
  tableNumber: number;
  customerName: string;
  orderId: string;
  type: ServiceRequestType;
}

interface SubmitReviewInput {
  orderId: string;
  tableNumber: number;
  customerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
}

interface ZaiqaStoreValue {
  menuItems: MenuItem[];
  orders: Order[];
  occupiedTables: number[];
  activeOrderId: string | null;
  activeUnpaidOrder: Order | null;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  serviceRequests: ServiceRequest[];
  reviews: OrderReview[];
  settings: RestaurantSettings;
  isHydrated: boolean;
  addToCart: (input: AddToCartInput) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;
  clearActiveOrder: () => void;
  placeOrder: (input: PlaceOrderInput) => Promise<Order | null>;
  appendItemsToOrder: (
    orderId: string,
    additionalNote?: string
  ) => Promise<Order | null>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  markOrderAsPaid: (orderId: string, paymentMethod?: PaymentMethod) => void;
  getOrderById: (orderId: string | undefined) => Order | undefined;
  hasOrderAccess: (orderId: string) => boolean;
  addServiceRequest: (input: CreateServiceRequestInput) => ServiceRequest;
  resolveServiceRequest: (requestId: string) => void;
  submitReview: (input: SubmitReviewInput) => OrderReview;
  getReviewByOrderId: (orderId: string) => OrderReview | undefined;
  addMenuItem: (input: Omit<MenuItem, "id">) => MenuItem;
  updateMenuItem: (id: string, updates: Partial<Omit<MenuItem, "id">>) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuItemAvailability: (id: string) => void;
  updateSettings: (updates: Partial<RestaurantSettings>) => void;
  clearAllOrdersAndAlerts: () => Promise<boolean>;
  getAddonLabel: (itemId: string) => string | undefined;
}

function generateAccessToken(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function sortOrdersDesc(list: Order[]): Order[] {
  return [...list].sort(
    (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
  );
}

function sortByCreatedDesc<T extends { createdAt: string }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) => (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0)
  );
}

function sortMenuById(list: MenuItem[]): MenuItem[] {
  return [...list].sort((a, b) => a.id.localeCompare(b.id));
}

function upsertById<T extends { id: string }>(list: T[], item: T): T[] {
  const idx = list.findIndex((entry) => entry.id === item.id);
  if (idx >= 0) {
    const next = [...list];
    next[idx] = item;
    return next;
  }
  return [item, ...list];
}

const ZaiqaStoreContext = createContext<ZaiqaStoreValue | null>(null);

export function buildCartKey(
  itemId: string,
  size: ItemSize,
  includeAddon: boolean,
  spiceChoice?: SpiceChoice
): string {
  return `${itemId}__${size}__${includeAddon ? "addon" : "base"}__${spiceChoice ?? "default"}`;
}

export function calculateUnitPrice(
  item: MenuItem,
  size: ItemSize,
  includeAddon: boolean
): number {
  const base =
    size === "half" && typeof item.priceHalf === "number"
      ? item.priceHalf
      : item.priceFull;
  const addon =
    includeAddon && typeof item.addonPrice === "number" ? item.addonPrice : 0;
  return base + addon;
}

export function ZaiqaProvider({ children }: { children: ReactNode }) {
  // Shared live state (Supabase + Realtime)
  const [menuItems, setMenuItems] = useState<MenuItem[]>(SEED_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [serviceRequests, setServiceRequests] = useState<ServiceRequest[]>([]);
  const [reviews, setReviews] = useState<OrderReview[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings>(DEFAULT_SETTINGS);
  const [isHydrated, setIsHydrated] = useState(false);

  // Subtle network / sync error toast
  const [syncError, setSyncError] = useState<string | null>(null);

  // Device-local guest state (persisted in localStorage per device)
  const [cart, setCart] = useState<CartItem[]>(() => localRepository.getCart());
  const [activeOrderId, setActiveOrderId] = useState<string | null>(() =>
    localRepository.getActiveOrderId()
  );
  const [orderTokens, setOrderTokens] = useState<Record<string, string>>(() =>
    localRepository.getOrderTokens()
  );

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const ordersRef = useRef(orders);
  ordersRef.current = orders;

  const isPermissionError = (err: unknown): boolean => {
    return (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: unknown }).code === "42501"
    );
  };

  const extractErrorMessage = (err: unknown): string => {
    if (!err) return "";
    if (typeof err === "string") return err.trim();
    if (err instanceof Error) return err.message.trim();
    if (typeof err === "object" && "message" in err) {
      const msg = (err as { message?: unknown }).message;
      if (typeof msg === "string" && msg.trim()) {
        return msg.trim();
      }
    }
    return "";
  };

  const reportError = useCallback((message: string, err?: unknown) => {
    const detail = extractErrorMessage(err);
    const fullMessage = detail ? `${message} (${detail})` : message;
    if (err) {
      console.error(`[Zaiqa Supabase] ${fullMessage}`, err);
    }
    setSyncError(fullMessage);
  }, []);

  useEffect(() => {
    if (!syncError) return;
    const timer = window.setTimeout(() => setSyncError(null), 5500);
    return () => window.clearTimeout(timer);
  }, [syncError]);

  useEffect(() => {
    localRepository.saveCart(cart);
  }, [cart]);

  // Sync device-local privacy tokens & activeOrderId across tabs on the same device
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.activeOrderId) {
        setActiveOrderId(localRepository.getActiveOrderId());
      } else if (event.key === STORAGE_KEYS.orderTokens) {
        setOrderTokens(localRepository.getOrderTokens());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  // Initial Supabase load + live Realtime subscriptions on all 5 tables
  useEffect(() => {
    let active = true;

    async function hydrate() {
      const results = await Promise.allSettled([
        fetchOrSeedMenuItems(),
        fetchOrders(),
        fetchServiceRequests(),
        fetchReviews(),
        fetchOrInitSettings(),
      ]);

      if (!active) return;

      const [menuRes, ordersRes, reqsRes, reviewsRes, settingsRes] = results;
      const failedTables: Array<{ name: string; label: string; reason: unknown }> = [];

      if (menuRes.status === "fulfilled") {
        setMenuItems(menuRes.value);
      } else {
        failedTables.push({
          name: "menu_items",
          label: "Couldn't sync menu from database",
          reason: menuRes.reason,
        });
      }

      if (ordersRes.status === "fulfilled") {
        setOrders(ordersRes.value);
      } else {
        failedTables.push({
          name: "orders",
          label: "Couldn't load live orders",
          reason: ordersRes.reason,
        });
      }

      if (reqsRes.status === "fulfilled") {
        setServiceRequests(reqsRes.value);
      } else {
        failedTables.push({
          name: "service_requests",
          label: "Couldn't load service alerts",
          reason: reqsRes.reason,
        });
      }

      if (reviewsRes.status === "fulfilled") {
        setReviews(reviewsRes.value);
      } else {
        failedTables.push({
          name: "reviews",
          label: "Couldn't load guest reviews",
          reason: reviewsRes.reason,
        });
      }

      if (settingsRes.status === "fulfilled") {
        setSettings(settingsRes.value);
      } else {
        failedTables.push({
          name: "settings",
          label: "Couldn't load restaurant settings",
          reason: settingsRes.reason,
        });
      }

      if (failedTables.length > 0) {
        const hasPermissionIssue = failedTables.some((entry) =>
          isPermissionError(entry.reason)
        );
        if (hasPermissionIssue) {
          const tableList = failedTables.map((t) => t.name).join(", ");
          reportError(
            `Supabase access error on ${tableList}`,
            failedTables[0].reason
          );
        } else {
          reportError(failedTables[0].label, failedTables[0].reason);
        }
      }

      setIsHydrated(true);
    }

    void hydrate();

    const channel = supabase
      .channel("zaiqa-live-sync")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "menu_items" },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as Partial<MenuItemRow>)?.id;
            if (deletedId) {
              setMenuItems((prev) => prev.filter((item) => item.id !== deletedId));
            }
            return;
          }
          const row = payload.new as MenuItemRow;
          if (!row?.id) return;
          const mapped = mapMenuItemFromRow(row);
          setMenuItems((prev) => sortMenuById(upsertById(prev, mapped)));
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as Partial<OrderRow>)?.id;
            if (deletedId) {
              setOrders((prev) => prev.filter((order) => order.id !== deletedId));
            }
            return;
          }
          const row = payload.new as OrderRow;
          if (!row?.id) return;
          const mapped = mapOrderFromRow(row);
          setOrders((prev) => sortOrdersDesc(upsertById(prev, mapped)));
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "service_requests" },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as Partial<ServiceRequestRow>)?.id;
            if (deletedId) {
              setServiceRequests((prev) =>
                prev.filter((req) => req.id !== deletedId)
              );
            }
            return;
          }
          const row = payload.new as ServiceRequestRow;
          if (!row?.id) return;
          const mapped = mapServiceRequestFromRow(row);
          setServiceRequests((prev) =>
            sortByCreatedDesc(upsertById(prev, mapped))
          );
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reviews" },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const deletedId = (payload.old as Partial<ReviewRow>)?.id;
            if (deletedId) {
              setReviews((prev) =>
                prev.filter((review) => review.id !== deletedId)
              );
            }
            return;
          }
          const row = payload.new as ReviewRow;
          if (!row?.id) return;
          const mapped = mapReviewFromRow(row);
          setReviews((prev) => sortByCreatedDesc(upsertById(prev, mapped)));
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "settings" },
        (payload) => {
          if (payload.eventType === "DELETE") return;
          const row = payload.new as SettingsRow;
          if (!row || row.id !== "main") return;
          setSettings(mapSettingsFromRow(row));
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [reportError]);

  const addToCart = useCallback(
    ({ item, size, includeAddon, spiceChoice, quantity }: AddToCartInput) => {
      if (!item.available || quantity <= 0) return;

      const resolvedSize: ItemSize =
        size === "half" && typeof item.priceHalf === "number" ? "half" : "full";
      const resolvedAddon =
        includeAddon &&
        Boolean(item.addonName) &&
        typeof item.addonPrice === "number";
      const resolvedSpiceChoice: SpiceChoice | undefined =
        item.allowSpiceChoice !== false ? spiceChoice : undefined;
      const cartKey = buildCartKey(
        item.id,
        resolvedSize,
        resolvedAddon,
        resolvedSpiceChoice
      );
      const unitPrice = calculateUnitPrice(item, resolvedSize, resolvedAddon);

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (entry) => entry.cartKey === cartKey
        );
        if (existingIndex >= 0) {
          return prev.map((entry, idx) =>
            idx === existingIndex
              ? { ...entry, quantity: entry.quantity + quantity }
              : entry
          );
        }
        const nextEntry: CartItem = {
          cartKey,
          itemId: item.id,
          name: item.name,
          station: item.station,
          size: resolvedSize,
          hasHalfOption: typeof item.priceHalf === "number",
          includeAddon: resolvedAddon,
          spiceChoice: resolvedSpiceChoice,
          addonName: resolvedAddon ? item.addonName : undefined,
          addonPrice: resolvedAddon ? item.addonPrice : undefined,
          unitPrice,
          quantity,
        };
        return [...prev, nextEntry];
      });
    },
    []
  );

  const updateCartQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((entry) => entry.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const clearActiveOrder = useCallback(() => {
    localRepository.saveActiveOrderId(null);
    setActiveOrderId(null);
  }, []);

  const occupiedTables = useMemo(() => {
    const set = new Set<number>();
    orders.forEach((order) => {
      if (order.status !== "paid" && order.status !== "cancelled") {
        set.add(order.tableNumber);
      }
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [orders]);

  const placeOrder = useCallback(
    async ({
      tableNumber,
      customerName,
      orderNote,
    }: PlaceOrderInput): Promise<Order | null> => {
      const trimmedName = customerName.trim();
      const trimmedNote = orderNote?.trim() || undefined;
      if (!trimmedName || cart.length === 0) return null;
      if (
        !Number.isInteger(tableNumber) ||
        tableNumber < 1 ||
        tableNumber > settingsRef.current.totalTables
      ) {
        return null;
      }

      if (
        ordersRef.current.some(
          (order) =>
            order.tableNumber === tableNumber &&
            order.status !== "paid" &&
            order.status !== "cancelled"
        )
      ) {
        reportError(`Table ${tableNumber} is already occupied.`);
        return null;
      }

      const items: OrderItem[] = cart.map((entry) => ({
        itemId: entry.itemId,
        name: entry.name,
        station: entry.station,
        size: entry.size,
        includeAddon: entry.includeAddon,
        ...(entry.spiceChoice ? { spiceChoice: entry.spiceChoice } : {}),
        unitPrice: entry.unitPrice,
        quantity: entry.quantity,
      }));

      const totalPrice = items.reduce(
        (sum, entry) => sum + entry.unitPrice * entry.quantity,
        0
      );

      const accessToken = generateAccessToken();
      const orderTemplate: Omit<Order, "id"> = {
        tableNumber,
        customerName: trimmedName,
        items,
        totalPrice,
        status: "pending_approval",
        billRequested: false,
        orderNote: trimmedNote,
        createdAt: new Date().toISOString(),
        accessToken,
      };

      try {
        const created = await insertOrderWithSafeId(orderTemplate);
        const nextTokens = localRepository.saveOrderToken(
          created.id,
          accessToken
        );
        localRepository.saveActiveOrderId(created.id);
        setOrderTokens(nextTokens);
        setActiveOrderId(created.id);
        setOrders((prev) => sortOrdersDesc(upsertById(prev, created)));
        setCart([]);
        return created;
      } catch (err) {
        reportError("Couldn't place order. Please try again.", err);
        return null;
      }
    },
    [cart, reportError]
  );

  const appendItemsToOrder = useCallback(
    async (
      orderId: string,
      additionalNote?: string
    ): Promise<Order | null> => {
      if (cart.length === 0) return null;
      const normalized = orderId.trim().toLowerCase();
      const targetOrder = ordersRef.current.find(
        (order) => order.id.toLowerCase() === normalized
      );
      if (
        !targetOrder ||
        targetOrder.status === "paid" ||
        targetOrder.status === "cancelled"
      ) {
        return null;
      }

      const addedAt = new Date().toISOString();
      const newItems: OrderItem[] = cart.map((entry) => ({
        itemId: entry.itemId,
        name: entry.name,
        station: entry.station,
        size: entry.size,
        includeAddon: entry.includeAddon,
        ...(entry.spiceChoice ? { spiceChoice: entry.spiceChoice } : {}),
        unitPrice: entry.unitPrice,
        quantity: entry.quantity,
        addedAt,
      }));

      const newItemsSubtotal = newItems.reduce(
        (sum, entry) => sum + entry.unitPrice * entry.quantity,
        0
      );
      const combinedItems = [...targetOrder.items, ...newItems];
      const recalculatedTotal = targetOrder.totalPrice + newItemsSubtotal;
      const nextStatus: OrderStatus =
        targetOrder.status === "served" || targetOrder.status === "ready"
          ? "pending_approval"
          : targetOrder.status;

      const trimmedAdditional = additionalNote?.trim();
      const mergedNote = trimmedAdditional
        ? targetOrder.orderNote
          ? `${targetOrder.orderNote} | ${trimmedAdditional}`
          : trimmedAdditional
        : targetOrder.orderNote;

      const updatedOrder: Order = {
        ...targetOrder,
        items: combinedItems,
        totalPrice: recalculatedTotal,
        status: nextStatus,
        orderNote: mergedNote,
      };

      try {
        await patchOrderRow(targetOrder.id, {
          items: combinedItems,
          total_price: recalculatedTotal,
          status: nextStatus,
          order_note: mergedNote?.trim() ? mergedNote.trim() : null,
        });
        localRepository.saveActiveOrderId(updatedOrder.id);
        setActiveOrderId(updatedOrder.id);
        setOrders((prev) => sortOrdersDesc(upsertById(prev, updatedOrder)));
        setCart([]);
        return updatedOrder;
      } catch (err) {
        reportError("Couldn't add items to order. Please try again.", err);
        return null;
      }
    },
    [cart, reportError]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const target = ordersRef.current.find((order) => order.id === orderId);
      if (!target) return;

      const cookingStartedAt =
        status === "cooking" && target.status !== "cooking"
          ? new Date().toISOString()
          : target.cookingStartedAt;
      const paidAt =
        status === "paid" && !target.paidAt
          ? new Date().toISOString()
          : target.paidAt;

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status, cookingStartedAt, paidAt }
            : order
        )
      );

      void patchOrderRow(orderId, {
        status,
        cooking_started_at: cookingStartedAt ?? null,
        paid_at: paidAt ?? null,
      }).catch(async (err) => {
        reportError("Couldn't update order status.", err);
        try {
          setOrders(await fetchOrders());
        } catch {
          // Ignore secondary fetch error
        }
      });
    },
    [reportError]
  );

  const markOrderAsPaid = useCallback(
    (orderId: string, paymentMethod: PaymentMethod = "Cash") => {
      const target = ordersRef.current.find((order) => order.id === orderId);
      if (!target || target.status === "paid") return;
      const paidAt = new Date().toISOString();

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? { ...order, status: "paid" as const, paidAt, paymentMethod }
            : order
        )
      );

      setServiceRequests((prev) =>
        prev.map((req) =>
          req.status === "pending" &&
          (req.orderId === orderId || req.tableNumber === target.tableNumber)
            ? { ...req, status: "resolved" as const }
            : req
        )
      );

      void (async () => {
        try {
          await patchOrderRow(orderId, {
            status: "paid",
            paid_at: paidAt,
            payment_method: paymentMethod,
          });
          await resolveOpenServiceRequestsForOrderOrTable(
            orderId,
            target.tableNumber
          );
        } catch (err) {
          reportError("Couldn't mark order as paid.", err);
          try {
            const [freshOrders, freshReqs] = await Promise.all([
              fetchOrders(),
              fetchServiceRequests(),
            ]);
            setOrders(freshOrders);
            setServiceRequests(freshReqs);
          } catch {
            // Ignore secondary fetch error
          }
        }
      })();
    },
    [reportError]
  );

  const getOrderById = useCallback(
    (orderId: string | undefined) => {
      if (!orderId) return undefined;
      const normalized = orderId.trim().toLowerCase();
      return orders.find((order) => order.id.toLowerCase() === normalized);
    },
    [orders]
  );

  const addServiceRequest = useCallback(
    ({
      tableNumber,
      customerName,
      orderId,
      type,
    }: CreateServiceRequestInput): ServiceRequest => {
      if (type === "Request Bill") {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId && !order.billRequested
              ? { ...order, billRequested: true }
              : order
          )
        );
        void patchOrderRow(orderId, { bill_requested: true }).catch((err) => {
          reportError("Couldn't mark bill as requested.", err);
        });
      }

      const existing = serviceRequests.find(
        (req) =>
          req.status === "pending" &&
          req.orderId === orderId &&
          req.type === type
      );
      if (existing) {
        return existing;
      }

      const request: ServiceRequest = {
        id: `SR-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        tableNumber,
        customerName,
        orderId,
        type,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      setServiceRequests((prev) => sortByCreatedDesc(upsertById(prev, request)));

      void insertServiceRequestRow(request).catch((err) => {
        reportError("Couldn't send request to staff.", err);
        setServiceRequests((prev) =>
          prev.filter((entry) => entry.id !== request.id)
        );
      });

      return request;
    },
    [serviceRequests, reportError]
  );

  const resolveServiceRequest = useCallback(
    (requestId: string) => {
      setServiceRequests((prev) =>
        prev.map((req) =>
          req.id === requestId ? { ...req, status: "resolved" as const } : req
        )
      );

      void patchServiceRequestRow(requestId, { status: "resolved" }).catch(
        async (err) => {
          reportError("Couldn't resolve alert.", err);
          try {
            setServiceRequests(await fetchServiceRequests());
          } catch {
            // Ignore secondary fetch error
          }
        }
      );
    },
    [reportError]
  );

  const submitReview = useCallback(
    ({
      orderId,
      tableNumber,
      customerName,
      rating,
      comment,
    }: SubmitReviewInput): OrderReview => {
      const trimmedComment = comment?.trim();
      const review: OrderReview = {
        id: `REV-${Date.now()}`,
        orderId,
        tableNumber,
        customerName,
        rating,
        comment: trimmedComment ? trimmedComment : undefined,
        createdAt: new Date().toISOString(),
      };

      setReviews((prev) => {
        const filtered = prev.filter((entry) => entry.orderId !== orderId);
        return sortByCreatedDesc([review, ...filtered]);
      });

      void upsertReviewRow(review).catch((err) => {
        reportError("Couldn't save review.", err);
      });

      // End guest tracking session cleanly so no leftover "Track Order" pill remains
      localRepository.saveActiveOrderId(null);
      setActiveOrderId(null);

      return review;
    },
    [reportError]
  );

  const getReviewByOrderId = useCallback(
    (orderId: string) => reviews.find((entry) => entry.orderId === orderId),
    [reviews]
  );

  const getAddonLabel = useCallback(
    (itemId: string) => menuItems.find((item) => item.id === itemId)?.addonName,
    [menuItems]
  );

  const addMenuItem = useCallback(
    (input: Omit<MenuItem, "id">): MenuItem => {
      const newItem: MenuItem = {
        ...input,
        id: `m-${Date.now().toString(36)}`,
      };
      setMenuItems((prev) => sortMenuById([...prev, newItem]));

      void insertMenuItemRow(newItem).catch(async (err) => {
        reportError("Couldn't add menu item.", err);
        try {
          setMenuItems(await fetchOrSeedMenuItems());
        } catch {
          // Ignore secondary fetch error
        }
      });

      return newItem;
    },
    [reportError]
  );

  const updateMenuItem = useCallback(
    (id: string, updates: Partial<Omit<MenuItem, "id">>) => {
      setMenuItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );

      void patchMenuItemRow(id, updates).catch(async (err) => {
        reportError("Couldn't update menu item.", err);
        try {
          setMenuItems(await fetchOrSeedMenuItems());
        } catch {
          // Ignore secondary fetch error
        }
      });
    },
    [reportError]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      setMenuItems((prev) => prev.filter((item) => item.id !== id));

      void deleteMenuItemRow(id).catch(async (err) => {
        reportError("Couldn't delete menu item.", err);
        try {
          setMenuItems(await fetchOrSeedMenuItems());
        } catch {
          // Ignore secondary fetch error
        }
      });
    },
    [reportError]
  );

  const toggleMenuItemAvailability = useCallback(
    (id: string) => {
      const current = menuItems.find((item) => item.id === id);
      if (!current) return;
      const nextAvailable = !current.available;

      setMenuItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, available: nextAvailable } : item
        )
      );

      void patchMenuItemRow(id, { available: nextAvailable }).catch(
        async (err) => {
          reportError("Couldn't update availability.", err);
          try {
            setMenuItems(await fetchOrSeedMenuItems());
          } catch {
            // Ignore secondary fetch error
          }
        }
      );
    },
    [menuItems, reportError]
  );

  const updateSettings = useCallback(
    (updates: Partial<RestaurantSettings>) => {
      const next: RestaurantSettings = { ...settingsRef.current, ...updates };
      setSettings(next);

      void upsertSettingsRow(next).catch(async (err) => {
        reportError("Couldn't save settings.", err);
        try {
          setSettings(await fetchOrInitSettings());
        } catch {
          // Ignore secondary fetch error
        }
      });
    },
    [reportError]
  );

  const clearAllOrdersAndAlerts = useCallback(async (): Promise<boolean> => {
    try {
      await clearOrdersAlertsAndReviews();
      setOrders([]);
      setServiceRequests([]);
      setReviews([]);
      localRepository.saveActiveOrderId(null);
      setActiveOrderId(null);
      return true;
    } catch (err) {
      reportError("Couldn't clear orders and alerts.", err);
      return false;
    }
  }, [reportError]);

  const hasOrderAccess = useCallback(
    (orderId: string): boolean => {
      const normalized = orderId.trim().toLowerCase();
      const target = orders.find(
        (order) => order.id.toLowerCase() === normalized
      );
      if (!target || !target.accessToken) return false;
      const storedToken = orderTokens[target.id];
      return Boolean(storedToken && storedToken === target.accessToken);
    },
    [orders, orderTokens]
  );

  const activeUnpaidOrder = useMemo(() => {
    if (!activeOrderId) return null;
    const found = orders.find((order) => order.id === activeOrderId);
    if (!found || found.status === "paid" || found.status === "cancelled") {
      return null;
    }
    const storedToken = orderTokens[found.id];
    if (!found.accessToken || !storedToken || storedToken !== found.accessToken) {
      return null;
    }
    return found;
  }, [activeOrderId, orders, orderTokens]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.unitPrice * entry.quantity, 0),
    [cart]
  );

  const value = useMemo<ZaiqaStoreValue>(
    () => ({
      menuItems,
      orders,
      occupiedTables,
      activeOrderId,
      activeUnpaidOrder,
      cart,
      cartCount,
      cartSubtotal,
      serviceRequests,
      reviews,
      settings,
      isHydrated,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      clearActiveOrder,
      placeOrder,
      appendItemsToOrder,
      updateOrderStatus,
      markOrderAsPaid,
      getOrderById,
      hasOrderAccess,
      addServiceRequest,
      resolveServiceRequest,
      submitReview,
      getReviewByOrderId,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleMenuItemAvailability,
      updateSettings,
      clearAllOrdersAndAlerts,
      getAddonLabel,
    }),
    [
      menuItems,
      orders,
      occupiedTables,
      activeOrderId,
      activeUnpaidOrder,
      cart,
      cartCount,
      cartSubtotal,
      serviceRequests,
      reviews,
      settings,
      isHydrated,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      clearActiveOrder,
      placeOrder,
      appendItemsToOrder,
      updateOrderStatus,
      markOrderAsPaid,
      getOrderById,
      hasOrderAccess,
      addServiceRequest,
      resolveServiceRequest,
      submitReview,
      getReviewByOrderId,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      toggleMenuItemAvailability,
      updateSettings,
      clearAllOrdersAndAlerts,
      getAddonLabel,
    ]
  );

  return (
    <ZaiqaStoreContext.Provider value={value}>
      {children}
      {syncError && (
        <div
          role="alert"
          aria-live="polite"
          className="animate-modal-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#262626] px-4 py-2.5 text-xs font-semibold text-amber-200 shadow-2xl ring-1 ring-amber-500/45 sm:text-sm"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="break-words">{syncError}</span>
        </div>
      )}
    </ZaiqaStoreContext.Provider>
  );
}

export function useZaiqaStore(): ZaiqaStoreValue {
  const ctx = useContext(ZaiqaStoreContext);
  if (!ctx) {
    throw new Error("useZaiqaStore must be used inside ZaiqaProvider");
  }
  return ctx;
}
