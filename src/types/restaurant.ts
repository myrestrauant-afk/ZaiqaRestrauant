export type MenuCategory =
  | "Starters"
  | "Mains"
  | "Tandoor & BBQ"
  | "Breads"
  | "Drinks";

export type KitchenStation = "Tandoor" | "Curry" | "Drinks";

export type SpiceLevel = 0 | 1 | 2 | 3;

export type SpiceChoice = "Mild" | "Medium" | "Spicy";

export type OrderStatus =
  | "pending_approval"
  | "cooking"
  | "ready"
  | "served"
  | "paid"
  | "cancelled";

export type ItemSize = "half" | "full";

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: MenuCategory;
  station: KitchenStation;
  priceFull: number;
  priceHalf?: number;
  allergens: string[];
  spiceLevel: SpiceLevel;
  allowSpiceChoice?: boolean;
  imageUrl?: string;
  addonName?: string;
  addonPrice?: number;
  available: boolean;
}

export interface OrderItem {
  itemId: string;
  name: string;
  station: KitchenStation;
  size: ItemSize;
  includeAddon: boolean;
  spiceChoice?: SpiceChoice;
  unitPrice: number;
  quantity: number;
  addedAt?: string;
}

export type PaymentMethod = "Cash" | "Card" | "Online";

export interface Order {
  id: string;
  tableNumber: number;
  customerName: string;
  items: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  createdAt: string;
  cookingStartedAt?: string;
  paidAt?: string;
  paymentMethod?: PaymentMethod;
  billRequested?: boolean;
  accessToken?: string;
  orderNote?: string;
}

export interface RestaurantSettings {
  totalTables: number;
  wifiNetwork: string;
  wifiPassword: string;
  staffPinEnabled: boolean;
  staffPin: string;
  cashierPin: string;
  floorPin: string;
  kitchenPin: string;
}

export type ServiceRequestType =
  | "Water"
  | "Napkins"
  | "Request Bill"
  | "Need Assistance";

export type ServiceRequestStatus = "pending" | "resolved";

export interface ServiceRequest {
  id: string;
  tableNumber: number;
  customerName: string;
  orderId: string;
  type: ServiceRequestType;
  status: ServiceRequestStatus;
  createdAt: string;
}

export interface OrderReview {
  id: string;
  orderId: string;
  tableNumber: number;
  customerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: string;
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  station: KitchenStation;
  size: ItemSize;
  hasHalfOption: boolean;
  includeAddon: boolean;
  spiceChoice?: SpiceChoice;
  addonName?: string;
  addonPrice?: number;
  unitPrice: number;
  quantity: number;
}

export const TABLE_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
export const MENU_CATEGORIES: MenuCategory[] = [
  "Starters",
  "Mains",
  "Tandoor & BBQ",
  "Breads",
  "Drinks",
];
