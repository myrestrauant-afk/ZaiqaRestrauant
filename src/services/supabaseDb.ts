import { SEED_MENU_ITEMS } from "../data/seedMenu";
import { supabase } from "../lib/supabase";
import { DEFAULT_SETTINGS } from "./repository";
import type {
  KitchenStation,
  MenuCategory,
  MenuItem,
  Order,
  OrderItem,
  OrderReview,
  OrderStatus,
  PaymentMethod,
  RestaurantSettings,
  ServiceRequest,
  ServiceRequestStatus,
  ServiceRequestType,
  SpiceLevel,
} from "../types/restaurant";

// ---------------------------------------------------------------------------
// Database row shapes (snake_case)
// ---------------------------------------------------------------------------

export interface MenuItemRow {
  id: string;
  name: string;
  description: string | null;
  category: string;
  station: string;
  price_full: number;
  price_half: number | null;
  allergens: string[] | null;
  spice_level: number;
  allow_spice_choice?: boolean | null;
  image_url?: string | null;
  addon_name: string | null;
  addon_price: number | null;
  available: boolean;
}

export interface OrderRow {
  id: string;
  table_number: number;
  customer_name: string;
  items: OrderItem[] | null;
  total_price: number;
  status: string;
  bill_requested: boolean | null;
  payment_method: string | null;
  access_token: string | null;
  order_note?: string | null;
  created_at: string;
  cooking_started_at: string | null;
  paid_at: string | null;
}

export interface ServiceRequestRow {
  id: string;
  table_number: number;
  customer_name: string;
  order_id: string;
  type: string;
  status: string;
  created_at: string;
}

export interface ReviewRow {
  id: string;
  order_id: string;
  table_number: number;
  customer_name: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface SettingsRow {
  id: string;
  total_tables: number | null;
  wifi_name: string | null;
  wifi_password: string | null;
  admin_pin: string | null;
  cashier_pin: string | null;
  floor_pin: string | null;
  kitchen_pin: string | null;
}

// ---------------------------------------------------------------------------
// snake_case <-> camelCase mappers
// ---------------------------------------------------------------------------

export function mapMenuItemFromRow(row: MenuItemRow): MenuItem {
  const imageUrl =
    typeof row.image_url === "string" && row.image_url.trim()
      ? row.image_url.trim()
      : undefined;

  return {
    id: row.id,
    name: row.name,
    description: row.description ?? "",
    category: row.category as MenuCategory,
    station: row.station as KitchenStation,
    priceFull: Number(row.price_full) || 0,
    priceHalf:
      row.price_half !== null && row.price_half !== undefined
        ? Number(row.price_half)
        : undefined,
    allergens: Array.isArray(row.allergens) ? row.allergens : [],
    spiceLevel: (Number(row.spice_level) || 0) as SpiceLevel,
    allowSpiceChoice:
      row.allow_spice_choice === null || row.allow_spice_choice === undefined
        ? true
        : Boolean(row.allow_spice_choice),
    imageUrl,
    addonName: row.addon_name ?? undefined,
    addonPrice:
      row.addon_price !== null && row.addon_price !== undefined
        ? Number(row.addon_price)
        : undefined,
    available: Boolean(row.available),
  };
}

export function mapMenuItemToRow(item: MenuItem): MenuItemRow {
  return {
    id: item.id,
    name: item.name,
    description: item.description,
    category: item.category,
    station: item.station,
    price_full: item.priceFull,
    price_half:
      typeof item.priceHalf === "number" ? item.priceHalf : null,
    allergens: item.allergens ?? [],
    spice_level: item.spiceLevel,
    allow_spice_choice:
      item.allowSpiceChoice === undefined ? true : Boolean(item.allowSpiceChoice),
    image_url: item.imageUrl?.trim() ? item.imageUrl.trim() : null,
    addon_name: item.addonName ?? null,
    addon_price:
      typeof item.addonPrice === "number" ? item.addonPrice : null,
    available: item.available,
  };
}

export function mapMenuItemPatchToRow(
  updates: Partial<Omit<MenuItem, "id">>
): Partial<MenuItemRow> {
  const row: Partial<MenuItemRow> = {};
  if ("name" in updates && updates.name !== undefined) row.name = updates.name;
  if ("description" in updates && updates.description !== undefined)
    row.description = updates.description;
  if ("category" in updates && updates.category !== undefined)
    row.category = updates.category;
  if ("station" in updates && updates.station !== undefined)
    row.station = updates.station;
  if ("priceFull" in updates && updates.priceFull !== undefined)
    row.price_full = updates.priceFull;
  if ("priceHalf" in updates)
    row.price_half =
      typeof updates.priceHalf === "number" ? updates.priceHalf : null;
  if ("allergens" in updates && updates.allergens !== undefined)
    row.allergens = updates.allergens;
  if ("spiceLevel" in updates && updates.spiceLevel !== undefined)
    row.spice_level = updates.spiceLevel;
  if ("allowSpiceChoice" in updates)
    row.allow_spice_choice =
      updates.allowSpiceChoice === undefined
        ? true
        : Boolean(updates.allowSpiceChoice);
  if ("imageUrl" in updates)
    row.image_url = updates.imageUrl?.trim() ? updates.imageUrl.trim() : null;
  if ("addonName" in updates) row.addon_name = updates.addonName ?? null;
  if ("addonPrice" in updates)
    row.addon_price =
      typeof updates.addonPrice === "number" ? updates.addonPrice : null;
  if ("available" in updates && updates.available !== undefined)
    row.available = updates.available;
  return row;
}

export function mapOrderFromRow(row: OrderRow): Order {
  const paymentMethod: PaymentMethod | undefined =
    row.payment_method === "Cash" ||
    row.payment_method === "Card" ||
    row.payment_method === "Online"
      ? row.payment_method
      : undefined;
  const orderNote =
    typeof row.order_note === "string" && row.order_note.trim()
      ? row.order_note.trim()
      : undefined;

  return {
    id: row.id,
    tableNumber: Number(row.table_number),
    customerName: row.customer_name,
    items: Array.isArray(row.items) ? row.items : [],
    totalPrice: Number(row.total_price) || 0,
    status: row.status as OrderStatus,
    billRequested: Boolean(row.bill_requested),
    paymentMethod,
    accessToken: row.access_token ?? undefined,
    orderNote,
    createdAt: row.created_at,
    cookingStartedAt: row.cooking_started_at ?? undefined,
    paidAt: row.paid_at ?? undefined,
  };
}

export function mapOrderToRow(order: Order): OrderRow {
  return {
    id: order.id,
    table_number: order.tableNumber,
    customer_name: order.customerName,
    items: order.items,
    total_price: order.totalPrice,
    status: order.status,
    bill_requested: Boolean(order.billRequested),
    payment_method: order.paymentMethod ?? null,
    access_token: order.accessToken ?? null,
    order_note: order.orderNote?.trim() ? order.orderNote.trim() : null,
    created_at: order.createdAt,
    cooking_started_at: order.cookingStartedAt ?? null,
    paid_at: order.paidAt ?? null,
  };
}

export function mapServiceRequestFromRow(
  row: ServiceRequestRow
): ServiceRequest {
  return {
    id: row.id,
    tableNumber: Number(row.table_number),
    customerName: row.customer_name,
    orderId: row.order_id,
    type: row.type as ServiceRequestType,
    status: row.status as ServiceRequestStatus,
    createdAt: row.created_at,
  };
}

export function mapServiceRequestToRow(
  req: ServiceRequest
): ServiceRequestRow {
  return {
    id: req.id,
    table_number: req.tableNumber,
    customer_name: req.customerName,
    order_id: req.orderId,
    type: req.type,
    status: req.status,
    created_at: req.createdAt,
  };
}

export function mapReviewFromRow(row: ReviewRow): OrderReview {
  const clamped = Math.min(5, Math.max(1, Math.round(Number(row.rating) || 5)));
  return {
    id: row.id,
    orderId: row.order_id,
    tableNumber: Number(row.table_number),
    customerName: row.customer_name,
    rating: clamped as 1 | 2 | 3 | 4 | 5,
    comment: row.comment ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapReviewToRow(review: OrderReview): ReviewRow {
  return {
    id: review.id,
    order_id: review.orderId,
    table_number: review.tableNumber,
    customer_name: review.customerName,
    rating: review.rating,
    comment: review.comment ?? null,
    created_at: review.createdAt,
  };
}

export function mapSettingsFromRow(row: SettingsRow): RestaurantSettings {
  const rawTables = Number(row.total_tables);
  const totalTables =
    Number.isInteger(rawTables) && rawTables >= 1 && rawTables <= 100
      ? rawTables
      : DEFAULT_SETTINGS.totalTables;

  return {
    totalTables,
    wifiNetwork:
      typeof row.wifi_name === "string" && row.wifi_name.trim()
        ? row.wifi_name
        : DEFAULT_SETTINGS.wifiNetwork,
    wifiPassword:
      typeof row.wifi_password === "string"
        ? row.wifi_password
        : DEFAULT_SETTINGS.wifiPassword,
    staffPinEnabled: true,
    staffPin:
      typeof row.admin_pin === "string" && row.admin_pin.trim().length >= 4
        ? row.admin_pin.trim()
        : DEFAULT_SETTINGS.staffPin,
    cashierPin:
      typeof row.cashier_pin === "string" && row.cashier_pin.trim().length >= 4
        ? row.cashier_pin.trim()
        : DEFAULT_SETTINGS.cashierPin,
    floorPin:
      typeof row.floor_pin === "string" && row.floor_pin.trim().length >= 4
        ? row.floor_pin.trim()
        : DEFAULT_SETTINGS.floorPin,
    kitchenPin:
      typeof row.kitchen_pin === "string" && row.kitchen_pin.trim().length >= 4
        ? row.kitchen_pin.trim()
        : DEFAULT_SETTINGS.kitchenPin,
  };
}

export function mapSettingsToRow(settings: RestaurantSettings): SettingsRow {
  return {
    id: "main",
    total_tables: settings.totalTables,
    wifi_name: settings.wifiNetwork,
    wifi_password: settings.wifiPassword,
    admin_pin: settings.staffPin,
    cashier_pin: settings.cashierPin,
    floor_pin: settings.floorPin,
    kitchen_pin: settings.kitchenPin,
  };
}

// ---------------------------------------------------------------------------
// Queries & Mutations
// ---------------------------------------------------------------------------

export async function fetchOrSeedMenuItems(): Promise<MenuItem[]> {
  const { data, error } = await supabase
    .from("menu_items")
    .select("*")
    .order("id", { ascending: true });

  if (error) throw error;

  if (!data || data.length === 0) {
    const seedRows = SEED_MENU_ITEMS.map(mapMenuItemToRow);
    const { error: seedError } = await supabase
      .from("menu_items")
      .upsert(seedRows, { onConflict: "id", ignoreDuplicates: true });

    if (seedError) throw seedError;

    const { data: reFetched, error: reFetchError } = await supabase
      .from("menu_items")
      .select("*")
      .order("id", { ascending: true });

    if (reFetchError) throw reFetchError;
    return (reFetched ?? []).map((row) =>
      mapMenuItemFromRow(row as MenuItemRow)
    );
  }

  return data.map((row) => mapMenuItemFromRow(row as MenuItemRow));
}

export async function fetchOrders(): Promise<Order[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => mapOrderFromRow(row as OrderRow));
}

export async function fetchServiceRequests(): Promise<ServiceRequest[]> {
  const { data, error } = await supabase
    .from("service_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) =>
    mapServiceRequestFromRow(row as ServiceRequestRow)
  );
}

export async function fetchReviews(): Promise<OrderReview[]> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((row) => mapReviewFromRow(row as ReviewRow));
}

export async function fetchOrInitSettings(): Promise<RestaurantSettings> {
  const { data, error } = await supabase
    .from("settings")
    .select("*")
    .eq("id", "main")
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    const defaultRow = mapSettingsToRow(DEFAULT_SETTINGS);
    const { error: insertError } = await supabase
      .from("settings")
      .upsert(defaultRow, { onConflict: "id", ignoreDuplicates: true });
    if (insertError) throw insertError;
    return DEFAULT_SETTINGS;
  }

  return mapSettingsFromRow(data as SettingsRow);
}

function computeNextSeq(ids: string[]): number {
  let maxSeq = 100;
  for (const id of ids) {
    const match = /^Z-(\d+)/i.exec(id);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  return maxSeq + 1;
}

function findMissingOptionalColumn(
  err: unknown,
  candidates: readonly string[]
): string | null {
  if (!err || typeof err !== "object") return null;
  const code = "code" in err ? String((err as { code?: unknown }).code ?? "") : "";
  const message =
    "message" in err ? String((err as { message?: unknown }).message ?? "") : "";
  if (code !== "PGRST204" && code !== "42703") return null;
  const lower = message.toLowerCase();
  for (const col of candidates) {
    if (lower.includes(col.toLowerCase())) return col;
  }
  return null;
}

async function runWithMissingColumnFallback(
  initialPayload: Record<string, unknown>,
  optionalColumns: readonly string[],
  execute: (payload: Record<string, unknown>) => Promise<{ error: unknown }>
): Promise<void> {
  const payload: Record<string, unknown> = { ...initialPayload };
  for (let attempt = 0; attempt <= optionalColumns.length; attempt += 1) {
    if (Object.keys(payload).length === 0) return;
    const { error } = await execute(payload);
    if (!error) return;
    const missingCol = findMissingOptionalColumn(error, optionalColumns);
    if (!missingCol || !(missingCol in payload)) {
      throw error;
    }
    console.warn(
      `[Zaiqa Supabase] Column '${missingCol}' is not in the connected database schema cache yet. Retrying without '${missingCol}'.`
    );
    delete payload[missingCol];
  }
}

export async function insertOrderWithSafeId(
  orderTemplate: Omit<Order, "id">
): Promise<Order> {
  const { data: existingRows, error: seqError } = await supabase
    .from("orders")
    .select("id");

  if (seqError) throw seqError;

  const existingIds = (existingRows ?? []).map((r) => String(r.id));
  const nextSeq = computeNextSeq(existingIds);
  const candidateId = `Z-${nextSeq}`;

  const firstAttempt: Order = { ...orderTemplate, id: candidateId };
  try {
    await runWithMissingColumnFallback(
      mapOrderToRow(firstAttempt) as unknown as Record<string, unknown>,
      ["order_note"],
      async (payload) => await supabase.from("orders").insert(payload)
    );
    return firstAttempt;
  } catch (insertError) {
    const code =
      insertError && typeof insertError === "object" && "code" in insertError
        ? String((insertError as { code?: unknown }).code ?? "")
        : "";
    // Handle simultaneous submission primary-key collision (Postgres code 23505)
    if (code === "23505") {
      const suffix = Math.random().toString(36).slice(2, 5).toUpperCase();
      const fallbackId = `Z-${nextSeq}-${suffix}`;
      const retryOrder: Order = { ...orderTemplate, id: fallbackId };
      await runWithMissingColumnFallback(
        mapOrderToRow(retryOrder) as unknown as Record<string, unknown>,
        ["order_note"],
        async (payload) => await supabase.from("orders").insert(payload)
      );
      return retryOrder;
    }
    throw insertError;
  }
}

export async function patchOrderRow(
  orderId: string,
  patch: Partial<OrderRow>
): Promise<void> {
  await runWithMissingColumnFallback(
    patch as unknown as Record<string, unknown>,
    ["order_note"],
    async (payload) =>
      await supabase.from("orders").update(payload).eq("id", orderId)
  );
}

export async function insertServiceRequestRow(
  request: ServiceRequest
): Promise<void> {
  const { error } = await supabase
    .from("service_requests")
    .insert(mapServiceRequestToRow(request));
  if (error) throw error;
}

export async function patchServiceRequestRow(
  requestId: string,
  patch: Partial<ServiceRequestRow>
): Promise<void> {
  const { error } = await supabase
    .from("service_requests")
    .update(patch)
    .eq("id", requestId);
  if (error) throw error;
}

export async function resolveOpenServiceRequestsForOrderOrTable(
  orderId: string,
  tableNumber: number
): Promise<void> {
  const { error: byOrderErr } = await supabase
    .from("service_requests")
    .update({ status: "resolved" })
    .eq("status", "pending")
    .eq("order_id", orderId);
  if (byOrderErr) throw byOrderErr;

  const { error: byTableErr } = await supabase
    .from("service_requests")
    .update({ status: "resolved" })
    .eq("status", "pending")
    .eq("table_number", tableNumber);
  if (byTableErr) throw byTableErr;
}

export async function upsertReviewRow(review: OrderReview): Promise<void> {
  const { error } = await supabase
    .from("reviews")
    .upsert(mapReviewToRow(review), { onConflict: "id" });
  if (error) throw error;
}

export async function insertMenuItemRow(item: MenuItem): Promise<void> {
  await runWithMissingColumnFallback(
    mapMenuItemToRow(item) as unknown as Record<string, unknown>,
    ["allow_spice_choice", "image_url"],
    async (payload) => await supabase.from("menu_items").insert(payload)
  );
}

export async function patchMenuItemRow(
  id: string,
  updates: Partial<Omit<MenuItem, "id">>
): Promise<void> {
  await runWithMissingColumnFallback(
    mapMenuItemPatchToRow(updates) as unknown as Record<string, unknown>,
    ["allow_spice_choice", "image_url"],
    async (payload) =>
      await supabase.from("menu_items").update(payload).eq("id", id)
  );
}

export async function deleteMenuItemRow(id: string): Promise<void> {
  const { error } = await supabase.from("menu_items").delete().eq("id", id);
  if (error) throw error;
}

export async function upsertSettingsRow(
  settings: RestaurantSettings
): Promise<void> {
  const { error } = await supabase
    .from("settings")
    .upsert(mapSettingsToRow(settings), { onConflict: "id" });
  if (error) throw error;
}

export async function clearOrdersAlertsAndReviews(): Promise<void> {
  const { error: srError } = await supabase
    .from("service_requests")
    .delete()
    .neq("id", "");
  if (srError) throw srError;

  const { error: revError } = await supabase
    .from("reviews")
    .delete()
    .neq("id", "");
  if (revError) throw revError;

  const { error: ordError } = await supabase
    .from("orders")
    .delete()
    .neq("id", "");
  if (ordError) throw ordError;
}
