import { Plus, Check } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";
import { getDishVisual } from "../data/dishVisuals";
import type { MenuItem } from "../types/restaurant";
import { formatPKR } from "../utils/format";
import { SpiceIndicator } from "./SpiceIndicator";

interface DishCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem) => void;
}

export function DishCard({ item, onSelect, onQuickAdd }: DishCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const [imgError, setImgError] = useState(false);
  const visual = getDishVisual(item.id, item.category);
  const hasHalf = typeof item.priceHalf === "number";
  const startingPrice = hasHalf ? item.priceHalf! : item.priceFull;
  const showPhoto = Boolean(item.imageUrl && !imgError);

  useEffect(() => {
    setImgError(false);
  }, [item.imageUrl]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 900);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const handleQuickAdd = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (!item.available) return;
    onQuickAdd(item);
    setJustAdded(true);
  };

  return (
    <article
      onClick={() => onSelect(item)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(item);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${item.name}, ${hasHalf ? "from " : ""}${formatPKR(startingPrice)}. Tap for details.`}
      className="group flex h-full cursor-pointer items-stretch gap-3.5 rounded-2xl bg-[#171717] p-3.5 ring-1 ring-white/8 transition-all duration-150 hover:bg-[#1E1E1E] hover:ring-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] active:scale-[0.99] sm:flex-col sm:gap-0 sm:p-4"
    >
      {/* Dish photo when available, otherwise clean local emoji tile */}
      <div
        className={`relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${visual.tint} ring-1 ring-white/6 sm:h-36 sm:w-full`}
        aria-hidden={!showPhoto}
      >
        {showPhoto ? (
          <img
            src={item.imageUrl}
            alt={item.name}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
        ) : (
          <span className="text-4xl transition-transform duration-200 group-hover:scale-105 sm:text-5xl">
            {visual.emoji}
          </span>
        )}
      </div>

      {/* Dish metadata & price */}
      <div className="flex min-w-0 flex-1 flex-col justify-between sm:mt-3.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-semibold leading-snug text-white line-clamp-1">
              {item.name}
            </h3>
            {item.spiceLevel > 0 && (
              <div className="mt-1 shrink-0">
                <SpiceIndicator level={item.spiceLevel} compact />
              </div>
            )}
          </div>
          <p className="mt-1 text-sm leading-snug text-[#A1A1AA] line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 pt-1">
          <div className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              {hasHalf && (
                <span className="text-xs font-medium text-[#A1A1AA]">From</span>
              )}
              <span className="text-base font-semibold text-white tabular-nums">
                {formatPKR(startingPrice)}
              </span>
            </div>
            {!item.available && (
              <span className="text-xs text-[#A1A1AA]">Unavailable</span>
            )}
          </div>

          <button
            type="button"
            disabled={!item.available}
            onClick={handleQuickAdd}
            aria-label={`Quick add ${item.name} to order`}
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] active:scale-95 ${
              !item.available
                ? "cursor-not-allowed bg-white/5 text-white/30"
                : justAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-[#FF6B2C] text-white hover:bg-[#FF7F47] active:bg-[#E55A1E]"
            }`}
          >
            {justAdded ? (
              <Check className="h-5 w-5" strokeWidth={2.5} />
            ) : (
              <Plus className="h-5 w-5" strokeWidth={2.25} />
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
