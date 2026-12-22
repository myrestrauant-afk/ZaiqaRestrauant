import type { Order } from "../types/restaurant";

export type ExportSalesRange = "today" | "month" | "all";

function isSameLocalDay(iso: string, reference: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth() &&
    date.getDate() === reference.getDate()
  );
}

function isSameLocalMonth(iso: string, reference: Date): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getFullYear() === reference.getFullYear() &&
    date.getMonth() === reference.getMonth()
  );
}

function formatLocalDateStamp(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateCell(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return formatLocalDateStamp(date);
}

function formatTimeCell(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
}

function formatPaidAtCell(iso: string | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${formatDateCell(iso)} ${formatTimeCell(iso)}`;
}

function csvEscape(value: string | number): string {
  const raw = String(value);
  // Neutralize spreadsheet formula prefixes on free-text values while preserving numbers
  const neutralized =
    typeof value === "string" && /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

function formatStatusLabel(status: Order["status"]): string {
  switch (status) {
    case "pending_approval":
      return "Pending Approval";
    case "cooking":
      return "Cooking";
    case "ready":
      return "Ready";
    case "served":
      return "Served";
    case "paid":
      return "Paid";
    case "cancelled":
      return "Cancelled";
  }
}

export function exportSalesCsv(
  orders: Order[],
  range: ExportSalesRange,
  paidOnly: boolean,
  getAddonLabel: (itemId: string) => string | undefined
): { exportedCount: number; filename: string } {
  const now = new Date();

  const filtered = orders
    .filter((order) => {
      if (paidOnly && order.status !== "paid") return false;
      const refIso =
        order.status === "paid" ? (order.paidAt ?? order.createdAt) : order.createdAt;
      if (range === "today") return isSameLocalDay(refIso, now);
      if (range === "month") return isSameLocalMonth(refIso, now);
      return true;
    })
    .sort((a, b) => {
      const bTime = Date.parse(b.paidAt ?? b.createdAt) || 0;
      const aTime = Date.parse(a.paidAt ?? a.createdAt) || 0;
      return bTime - aTime;
    });

  const dateStamp = formatLocalDateStamp(now);
  const rangeSlug =
    range === "today"
      ? "today"
      : range === "month"
        ? "this-month"
        : "all-orders";
  const filename = `zaiqa-sales-${rangeSlug}-${dateStamp}.csv`;

  if (filtered.length === 0) {
    return { exportedCount: 0, filename };
  }

  const headers = [
    "Order ID",
    "Date",
    "Time",
    "Table",
    "Customer Name",
    "Items Summary",
    "Total (Rs.)",
    "Payment Method",
    "Status",
    "Paid At",
  ];

  const rows = filtered.map((order) => {
    const itemsSummary = order.items
      .map((item) => {
        const addonLabel = item.includeAddon
          ? getAddonLabel(item.itemId)
          : undefined;
        const sizeLabel = item.size === "half" ? "Half" : "Full";
        const suffix = addonLabel ? ` + ${addonLabel}` : "";
        return `${item.quantity}x ${item.name} (${sizeLabel}${suffix})`;
      })
      .join("; ");

    const paymentMethod =
      order.status === "paid" ? (order.paymentMethod ?? "Cash") : "";

    return [
      csvEscape(`#${order.id}`),
      csvEscape(formatDateCell(order.createdAt)),
      csvEscape(formatTimeCell(order.createdAt)),
      csvEscape(`Table ${order.tableNumber}`),
      csvEscape(order.customerName),
      csvEscape(itemsSummary),
      csvEscape(Math.round(order.totalPrice)),
      csvEscape(paymentMethod),
      csvEscape(formatStatusLabel(order.status)),
      csvEscape(order.status === "paid" ? formatPaidAtCell(order.paidAt) : ""),
    ].join(",");
  });

  // Prepend UTF-8 BOM so Excel and Google Sheets render characters cleanly
  const csvContent = `\uFEFF${[headers.map(csvEscape).join(","), ...rows].join("\r\n")}`;
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { exportedCount: filtered.length, filename };
}
