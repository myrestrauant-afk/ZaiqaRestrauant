import type { SpiceLevel } from "../types/restaurant";

/**
 * Formats a numeric PKR value as "Rs. 1,200".
 */
export function formatPKR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rs. ${safe.toLocaleString("en-PK")}`;
}

/**
 * Validates a route tableId parameter.
 * Strictly accepts integers 1 through maxTables (default 10).
 */
export function parseTableId(
  raw: string | undefined,
  maxTables = 10
): number | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > maxTables) {
    return null;
  }
  return parsed;
}

/**
 * Returns a human-readable spice label.
 */
export function getSpiceLabel(level: SpiceLevel): string {
  switch (level) {
    case 0:
      return "Mild";
    case 1:
      return "Light Spice";
    case 2:
      return "Medium Spicy";
    case 3:
      return "Extra Spicy";
  }
}

/**
 * Formats an ISO timestamp into a compact local time string (e.g. "7:42 PM").
 */
export function formatOrderTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}
