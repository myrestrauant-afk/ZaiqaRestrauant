import { useMemo, useState } from "react";
import { BarChart3 } from "lucide-react";
import type { Order } from "../../types/restaurant";

type PeakRange = "today" | "month";

interface PeakHoursChartProps {
  orders: Order[];
}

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

function formatHourLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return "12 AM";
  if (h < 12) return `${h} AM`;
  if (h === 12) return "12 PM";
  return `${h - 12} PM`;
}

export function PeakHoursChart({ orders }: PeakHoursChartProps) {
  const [range, setRange] = useState<PeakRange>("today");

  const chartData = useMemo(() => {
    const now = new Date();
    const eligible = orders.filter((order) => {
      if (order.status === "cancelled") return false;
      return range === "today"
        ? isSameLocalDay(order.createdAt, now)
        : isSameLocalMonth(order.createdAt, now);
    });

    if (eligible.length === 0) {
      return {
        buckets: [] as Array<{ hour: number; label: string; count: number }>,
        maxCount: 0,
        busiest: null as { hour: number; label: string; count: number } | null,
        totalOrders: 0,
      };
    }

    const counts = new Array<number>(24).fill(0);
    let minActiveHour = 23;
    let maxActiveHour = 0;

    eligible.forEach((order) => {
      const date = new Date(order.createdAt);
      if (Number.isNaN(date.getTime())) return;
      const hour = date.getHours();
      counts[hour] += 1;
      if (hour < minActiveHour) minActiveHour = hour;
      if (hour > maxActiveHour) maxActiveHour = hour;
    });

    // Always show at least 12 PM – 11 PM, expanding earlier if morning orders exist
    const startHour = Math.min(12, minActiveHour);
    const endHour = Math.max(23, maxActiveHour);

    const buckets: Array<{ hour: number; label: string; count: number }> = [];
    for (let h = startHour; h <= endHour; h += 1) {
      buckets.push({
        hour: h,
        label: formatHourLabel(h),
        count: counts[h],
      });
    }

    let maxCount = 0;
    let busiest: { hour: number; label: string; count: number } | null = null;
    for (const bucket of buckets) {
      if (bucket.count > maxCount) {
        maxCount = bucket.count;
        busiest = bucket;
      }
    }

    return {
      buckets,
      maxCount,
      busiest: maxCount > 0 ? busiest : null,
      totalOrders: eligible.length,
    };
  }, [orders, range]);

  // SVG layout metrics
  const slotWidth = 56;
  const barWidth = 30;
  const chartHeight = 148;
  const topPad = 24;
  const bottomPad = 28;
  const svgWidth = Math.max(chartData.buckets.length * slotWidth, 320);
  const svgHeight = topPad + chartHeight + bottomPad;
  const baselineY = topPad + chartHeight;

  return (
    <section
      aria-label="Peak Hours chart"
      className="rounded-2xl bg-[#171717] p-5 ring-1 ring-white/8 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4.5 w-4.5 shrink-0 text-[#FF6B2C]" />
            <h2 className="font-display text-lg font-bold text-white sm:text-xl">
              Peak Hours (Orders by Hour)
            </h2>
          </div>
          {chartData.busiest ? (
            <p className="mt-1 text-xs font-medium text-[#A1A1AA] tabular-nums">
              Busiest:{" "}
              <span className="font-semibold text-[#FF9B70]">
                {chartData.busiest.label} ({chartData.busiest.count}{" "}
                {chartData.busiest.count === 1 ? "order" : "orders"})
              </span>{" "}
              · {chartData.totalOrders}{" "}
              {chartData.totalOrders === 1 ? "order" : "orders"} total
            </p>
          ) : (
            <p className="mt-1 text-xs text-[#A1A1AA]">
              Non-cancelled orders grouped by local hour
            </p>
          )}
        </div>

        {/* Today | This Month Toggle */}
        <div
          role="tablist"
          aria-label="Peak hours time range"
          className="inline-flex shrink-0 items-center rounded-xl bg-[#0D0D0D] p-1 ring-1 ring-white/10"
        >
          <button
            type="button"
            role="tab"
            aria-selected={range === "today"}
            onClick={() => setRange("today")}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              range === "today"
                ? "bg-[#FF6B2C] text-white"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            Today
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={range === "month"}
            onClick={() => setRange("month")}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              range === "month"
                ? "bg-[#FF6B2C] text-white"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            This Month
          </button>
        </div>
      </div>

      {chartData.buckets.length === 0 ? (
        <div className="mt-5 flex flex-col items-center justify-center rounded-xl bg-[#0D0D0D] px-4 py-12 text-center ring-1 ring-white/6">
          <BarChart3 className="h-7 w-7 text-[#A1A1AA]/50" />
          <p className="mt-2.5 text-sm font-medium text-[#A1A1AA]">
            No order data yet to display peak hours.
          </p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto pb-1">
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            role="img"
            aria-label={`Bar chart showing orders per hour for ${
              range === "today" ? "today" : "this month"
            }`}
            className="h-auto w-full min-w-[560px]"
          >
            {/* Subtle horizontal guide lines */}
            <line
              x1={0}
              y1={topPad}
              x2={svgWidth}
              y2={topPad}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
            <line
              x1={0}
              y1={topPad + chartHeight / 2}
              x2={svgWidth}
              y2={topPad + chartHeight / 2}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
            {/* Baseline */}
            <line
              x1={0}
              y1={baselineY}
              x2={svgWidth}
              y2={baselineY}
              stroke="rgba(255,255,255,0.14)"
            />

            {chartData.buckets.map((bucket, idx) => {
              const centerX = idx * slotWidth + slotWidth / 2;
              const barX = centerX - barWidth / 2;
              const isBusiest =
                chartData.busiest !== null &&
                bucket.hour === chartData.busiest.hour;
              const rawHeight =
                chartData.maxCount > 0 && bucket.count > 0
                  ? Math.max(
                      12,
                      Math.round((bucket.count / chartData.maxCount) * chartHeight)
                    )
                  : 4;
              const barY = baselineY - rawHeight;

              return (
                <g key={bucket.hour}>
                  <title>{`${bucket.label}: ${bucket.count} ${
                    bucket.count === 1 ? "order" : "orders"
                  }`}</title>

                  {bucket.count > 0 && (
                    <text
                      x={centerX}
                      y={barY - 6}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill={isBusiest ? "#FF9B70" : "#A1A1AA"}
                      className="tabular-nums"
                    >
                      {bucket.count}
                    </text>
                  )}

                  <rect
                    x={barX}
                    y={barY}
                    width={barWidth}
                    height={rawHeight}
                    rx={bucket.count > 0 ? 6 : 2}
                    fill={
                      bucket.count === 0
                        ? "rgba(255,255,255,0.08)"
                        : isBusiest
                          ? "#FF6B2C"
                          : "rgba(255,107,44,0.62)"
                    }
                  />

                  <text
                    x={centerX}
                    y={baselineY + 18}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight={isBusiest ? "700" : "500"}
                    fill={isBusiest ? "#FFFFFF" : "#A1A1AA"}
                  >
                    {bucket.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
