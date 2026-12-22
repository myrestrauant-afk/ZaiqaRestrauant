import { Flame } from "lucide-react";
import type { SpiceLevel } from "../types/restaurant";
import { getSpiceLabel } from "../utils/format";

interface SpiceIndicatorProps {
  level: SpiceLevel;
  showLabel?: boolean;
  compact?: boolean;
}

export function SpiceIndicator({
  level,
  showLabel = false,
  compact = false,
}: SpiceIndicatorProps) {
  if (level === 0) {
    return showLabel ? (
      <span className="text-xs text-[#A1A1AA]">{getSpiceLabel(0)}</span>
    ) : null;
  }

  return (
    <span
      className="inline-flex items-center gap-1"
      aria-label={getSpiceLabel(level)}
      title={getSpiceLabel(level)}
    >
      <span className="inline-flex items-center gap-0.5">
        {[1, 2, 3].map((dot) => {
          const active = dot <= level;
          return (
            <Flame
              key={dot}
              className={`${compact ? "h-3.5 w-3.5" : "h-4 w-4"} ${
                active ? "fill-[#FF6B2C] text-[#FF6B2C]" : "text-white/15"
              }`}
              strokeWidth={1.75}
            />
          );
        })}
      </span>
      {showLabel && (
        <span className="ml-1 text-xs font-medium text-[#A1A1AA]">
          {getSpiceLabel(level)}
        </span>
      )}
    </span>
  );
}
