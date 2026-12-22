import { SEED_MENU_ITEMS } from "../data/seedMenu";
import type {
  CartItem,
  MenuItem,
  Order,
  OrderReview,
  RestaurantSettings,
  ServiceRequest,
} from "../types/restaurant";

export const STORAGE_KEYS = {
  menu: "zaiqa_menu_v1",
  orders: "zaiqa_orders_v1",
  cart: "zaiqa_cart_v1",
  orderSeq: "zaiqa_order_seq_v1",
  activeOrderId: "zaiqa_active_order_id_v1",
  serviceRequests: "zaiqa_service_requests_v1",
  reviews: "zaiqa_reviews_v1",
  orderTokens: "zaiqa_order_tokens",
  settings: "zaiqa_settings_v1",
} as const;

export const DEFAULT_SETTINGS: RestaurantSettings = {
  totalTables: 10,
  wifiNetwork: "Zaiqa_Guest",
  wifiPassword: "zaiqa2026",
  staffPinEnabled: true,
  staffPin: "1234",
  cashierPin: "2222",
  floorPin: "3333",
  kitchenPin: "4444",
};

const INITIAL_ORDER_SEQUENCE = 101;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore privacy-mode errors gracefully
  }
}

/**
 * Clean repository abstraction for Zaiqa persistence.
 * Backed by localStorage today; replace method internals with Supabase
 * queries in later steps without changing UI or store consumers.
 */
export interface ZaiqaRepository {
  getMenuItems(): MenuItem[];
  saveMenuItems(items: MenuItem[]): void;
  getOrders(): Order[];
  saveOrder(order: Order): Order[];
  updateOrders(orders: Order[]): void;
  getCart(): CartItem[];
  saveCart(items: CartItem[]): void;
  getActiveOrderId(): string | null;
  saveActiveOrderId(orderId: string | null): void;
  getServiceRequests(): ServiceRequest[];
  saveServiceRequest(request: ServiceRequest): ServiceRequest[];
  updateServiceRequests(requests: ServiceRequest[]): void;
  getReviews(): OrderReview[];
  saveReview(review: OrderReview): OrderReview[];
  getOrderTokens(): Record<string, string>;
  saveOrderToken(orderId: string, token: string): Record<string, string>;
  getSettings(): RestaurantSettings;
  saveSettings(settings: RestaurantSettings): void;
  nextOrderId(): string;
}

export const localRepository: ZaiqaRepository = {
  getMenuItems(): MenuItem[] {
    const stored = safeRead<MenuItem[] | null>(STORAGE_KEYS.menu, null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    safeWrite(STORAGE_KEYS.menu, SEED_MENU_ITEMS);
    return SEED_MENU_ITEMS;
  },

  saveMenuItems(items: MenuItem[]): void {
    safeWrite(STORAGE_KEYS.menu, items);
  },

  getOrders(): Order[] {
    const stored = safeRead<Order[] | null>(STORAGE_KEYS.orders, null);
    return Array.isArray(stored) ? stored : [];
  },

  saveOrder(order: Order): Order[] {
    const current = this.getOrders();
    const updated = [order, ...current];
    safeWrite(STORAGE_KEYS.orders, updated);
    return updated;
  },

  updateOrders(orders: Order[]): void {
    safeWrite(STORAGE_KEYS.orders, orders);
  },

  getCart(): CartItem[] {
    const stored = safeRead<CartItem[] | null>(STORAGE_KEYS.cart, null);
    return Array.isArray(stored) ? stored : [];
  },

  saveCart(items: CartItem[]): void {
    safeWrite(STORAGE_KEYS.cart, items);
  },

  getActiveOrderId(): string | null {
    const stored = safeRead<string | null>(STORAGE_KEYS.activeOrderId, null);
    return typeof stored === "string" && stored.trim().length > 0
      ? stored
      : null;
  },

  saveActiveOrderId(orderId: string | null): void {
    if (orderId) {
      safeWrite(STORAGE_KEYS.activeOrderId, orderId);
    } else {
      safeRemove(STORAGE_KEYS.activeOrderId);
    }
  },

  getServiceRequests(): ServiceRequest[] {
    const stored = safeRead<ServiceRequest[] | null>(
      STORAGE_KEYS.serviceRequests,
      null
    );
    return Array.isArray(stored) ? stored : [];
  },

  saveServiceRequest(request: ServiceRequest): ServiceRequest[] {
    const current = this.getServiceRequests();
    const updated = [request, ...current];
    safeWrite(STORAGE_KEYS.serviceRequests, updated);
    return updated;
  },

  updateServiceRequests(requests: ServiceRequest[]): void {
    safeWrite(STORAGE_KEYS.serviceRequests, requests);
  },

  getReviews(): OrderReview[] {
    const stored = safeRead<OrderReview[] | null>(STORAGE_KEYS.reviews, null);
    return Array.isArray(stored) ? stored : [];
  },

  saveReview(review: OrderReview): OrderReview[] {
    const current = this.getReviews();
    const filtered = current.filter((entry) => entry.orderId !== review.orderId);
    const updated = [review, ...filtered];
    safeWrite(STORAGE_KEYS.reviews, updated);
    return updated;
  },

  getOrderTokens(): Record<string, string> {
    const stored = safeRead<Record<string, string> | null>(
      STORAGE_KEYS.orderTokens,
      null
    );
    return stored && typeof stored === "object" && !Array.isArray(stored)
      ? stored
      : {};
  },

  saveOrderToken(orderId: string, token: string): Record<string, string> {
    const current = this.getOrderTokens();
    const updated = { ...current, [orderId]: token };
    safeWrite(STORAGE_KEYS.orderTokens, updated);
    return updated;
  },

  getSettings(): RestaurantSettings {
    const stored = safeRead<Partial<RestaurantSettings> | null>(
      STORAGE_KEYS.settings,
      null
    );
    if (!stored || typeof stored !== "object") {
      return DEFAULT_SETTINGS;
    }
    const rawTotalTables = Number(stored.totalTables);
    const totalTables =
      Number.isInteger(rawTotalTables) &&
      rawTotalTables >= 1 &&
      rawTotalTables <= 100
        ? rawTotalTables
        : DEFAULT_SETTINGS.totalTables;
    return {
      totalTables,
      wifiNetwork:
        typeof stored.wifiNetwork === "string" && stored.wifiNetwork.trim()
          ? stored.wifiNetwork
          : DEFAULT_SETTINGS.wifiNetwork,
      wifiPassword:
        typeof stored.wifiPassword === "string"
          ? stored.wifiPassword
          : DEFAULT_SETTINGS.wifiPassword,
      staffPinEnabled: true,
      staffPin:
        typeof stored.staffPin === "string" && stored.staffPin.trim().length >= 4
          ? stored.staffPin.trim()
          : DEFAULT_SETTINGS.staffPin,
      cashierPin:
        typeof stored.cashierPin === "string" &&
        stored.cashierPin.trim().length >= 4
          ? stored.cashierPin.trim()
          : DEFAULT_SETTINGS.cashierPin,
      floorPin:
        typeof stored.floorPin === "string" && stored.floorPin.trim().length >= 4
          ? stored.floorPin.trim()
          : DEFAULT_SETTINGS.floorPin,
      kitchenPin:
        typeof stored.kitchenPin === "string" &&
        stored.kitchenPin.trim().length >= 4
          ? stored.kitchenPin.trim()
          : DEFAULT_SETTINGS.kitchenPin,
    };
  },

  saveSettings(settings: RestaurantSettings): void {
    safeWrite(STORAGE_KEYS.settings, settings);
  },

  nextOrderId(): string {
    const currentSeq = safeRead<number>(
      STORAGE_KEYS.orderSeq,
      INITIAL_ORDER_SEQUENCE
    );
    const seq =
      typeof currentSeq === "number" && currentSeq >= INITIAL_ORDER_SEQUENCE
        ? currentSeq
        : INITIAL_ORDER_SEQUENCE;
    safeWrite(STORAGE_KEYS.orderSeq, seq + 1);
    return `Z-${seq}`;
  },
};
