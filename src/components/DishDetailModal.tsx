import { Minus, Plus, X, AlertTriangle, Check, Flame } from "lucide-react";
import { useEffect, useState } from "react";
import { getDishVisual } from "../data/dishVisuals";
import { calculateUnitPrice } from "../store/ZaiqaStore";
import type { ItemSize, MenuItem, SpiceChoice } from "../types/restaurant";
import { formatPKR } from "../utils/format";
import { SpiceIndicator } from "./SpiceIndicator";

const SPICE_CHOICES: SpiceChoice[] = ["Mild", "Medium", "Spicy"];

function getDefaultSpiceChoice(level: MenuItem["spiceLevel"]): SpiceChoice {
  if (level >= 3) return "Spicy";
  if (level === 2) return "Medium";
  return "Mild";
}

interface DishDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAdd: (payload: {
    item: MenuItem;
    size: ItemSize;
    includeAddon: boolean;
    spiceChoice?: SpiceChoice;
    quantity: number;
  }) => void;
}

export function DishDetailModal({
  item,
  onClose,
  onAdd,
}: DishDetailModalProps) {
  const hasHalf = Boolean(item && typeof item.priceHalf === "number");
  const allowSpiceChoice = Boolean(item && item.allowSpiceChoice !== false);
  const [size, setSize] = useState<ItemSize>("full");
  const [includeAddon, setIncludeAddon] = useState(false);
  const [spiceChoice, setSpiceChoice] = useState<SpiceChoice>("Mild");
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!item) return;
    setSize("full");
    setIncludeAddon(false);
    setSpiceChoice(getDefaultSpiceChoice(item.spiceLevel));
    setQuantity(1);
    setImgError(false);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  const visual = getDishVisual(item.id, item.category);
  const unitPrice = calculateUnitPrice(item, size, includeAddon);
  const totalPrice = unitPrice * quantity;
  const hasAddon = Boolean(item.addonName && typeof item.addonPrice === "number");
  const showPhoto = Boolean(item.imageUrl && !imgError);

  const handleConfirm = () => {
    if (!item.available) return;
    onAdd({
      item,
      size: hasHalf ? size : "full",
      includeAddon: hasAddon ? includeAddon : false,
      spiceChoice: allowSpiceChoice ? spiceChoice : undefined,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close dish details"
        className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
      />

      {/* Sheet / Modal Surface */}
      <div className="animate-sheet-up sm:animate-modal-in relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#171717] ring-1 ring-white/10 sm:rounded-3xl">
        {/* Grab handle on mobile */}
        <div
          className="flex justify-center pt-2.5 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1 w-10 rounded-full bg-white/20" />
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-3.5 top-3.5 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-[#0D0D0D]/80 text-white ring-1 ring-white/12 transition-colors hover:bg-[#0D0D0D]"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 pb-6 pt-3 sm:p-6">
          {/* Artwork / Photo Banner */}
          <div
            className={`flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${visual.tint} ring-1 ring-white/6 sm:h-48`}
            aria-hidden={!showPhoto}
          >
            {showPhoto ? (
              <img
                src={item.imageUrl}
                alt={item.name}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-7xl">{visual.emoji}</span>
            )}
          </div>

          {/* Header & Meta */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#A1A1AA]">
              <span>{item.category}</span>
              <span aria-hidden="true">·</span>
              <span>{item.station} Kitchen</span>
            </div>

            <h2
              id="dish-modal-title"
              className="mt-1.5 font-display text-2xl font-bold leading-tight text-white"
            >
              {item.name}
            </h2>

            <div className="mt-2.5">
              <SpiceIndicator level={item.spiceLevel} showLabel />
            </div>

            <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA]">
              {item.description}
            </p>
          </div>

          {/* Allergen Badges */}
          {item.allergens.length > 0 && (
            <div className="mt-5 border-t border-white/8 pt-4">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
                <AlertTriangle className="h-3.5 w-3.5 text-[#FF6B2C]" />
                Contains allergens
              </p>
              <div className="flex flex-wrap gap-2">
                {item.allergens.map((allergen) => (
                  <span
                    key={allergen}
                    className="rounded-lg bg-[#0D0D0D] px-2.5 py-1 text-xs font-medium text-white/90 ring-1 ring-white/10"
                  >
                    {allergen}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Size Selector (Half / Full) — ONLY if priceHalf exists */}
          {hasHalf && (
            <div className="mt-5 border-t border-white/8 pt-4">
              <p className="mb-3 text-sm font-semibold text-white">
                Portion Size
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(["half", "full"] as const).map((option) => {
                  const selected = size === option;
                  const optionPrice =
                    option === "half" ? item.priceHalf! : item.priceFull;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSize(option)}
                      className={`flex min-h-[56px] flex-col items-start justify-center rounded-2xl px-4 py-2.5 text-left ring-1 transition-all duration-150 ${
                        selected
                          ? "bg-[#FF6B2C]/12 text-white ring-[#FF6B2C]"
                          : "bg-[#0D0D0D] text-[#A1A1AA] ring-white/10 hover:text-white hover:ring-white/20"
                      }`}
                    >
                      <span className="text-sm font-semibold capitalize text-white">
                        {option}
                      </span>
                      <span className="text-xs text-[#A1A1AA] tabular-nums">
                        {formatPKR(optionPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer Spice Level Choice (Admin-controlled) */}
          {allowSpiceChoice && (
            <div className="mt-5 border-t border-white/8 pt-4">
              <p className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-white">
                <Flame className="h-4 w-4 text-[#FF6B2C]" />
                Spice Level Preference
              </p>
              <div
                className="grid grid-cols-3 gap-2.5"
                role="radiogroup"
                aria-label="Choose spice level"
              >
                {SPICE_CHOICES.map((choice) => {
                  const selected = spiceChoice === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setSpiceChoice(choice)}
                      className={`flex min-h-[46px] items-center justify-center rounded-2xl px-3 py-2 text-sm font-semibold ring-1 transition-all duration-150 ${
                        selected
                          ? "bg-[#FF6B2C]/15 text-white ring-[#FF6B2C]"
                          : "bg-[#0D0D0D] text-[#A1A1AA] ring-white/10 hover:text-white hover:ring-white/20"
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Add-on Deal */}
          {hasAddon && (
            <div className="mt-5 border-t border-white/8 pt-4">
              <p className="mb-3 text-sm font-semibold text-white">
                Optional Deal / Add-on
              </p>
              <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[#0D0D0D] px-4 py-3 ring-1 ring-white/10 transition-colors has-[:checked]:bg-[#FF6B2C]/12 has-[:checked]:ring-[#FF6B2C]">
                <span className="flex items-center gap-3">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md ring-1 transition-colors ${
                      includeAddon
                        ? "bg-[#FF6B2C] text-white ring-[#FF6B2C]"
                        : "bg-transparent ring-white/25"
                    }`}
                    aria-hidden="true"
                  >
                    {includeAddon && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  <input
                    type="checkbox"
                    checked={includeAddon}
                    onChange={(event) => setIncludeAddon(event.target.checked)}
                    className="sr-only"
                  />
                  <span className="text-sm font-medium text-white">
                    + {item.addonName}
                  </span>
                </span>
                <span className="text-sm font-semibold text-[#FF6B2C] tabular-nums whitespace-nowrap shrink-0">
                  {formatPKR(item.addonPrice!)}
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Pinned Footer Action Bar */}
        <div className="border-t border-white/8 bg-[#171717] px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:px-6 sm:pb-5">
          <div className="flex items-center gap-3">
            {/* Quantity Stepper */}
            <div className="flex items-center rounded-xl bg-[#0D0D0D] ring-1 ring-white/12">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-12 w-11 items-center justify-center rounded-l-xl text-white transition-colors hover:bg-white/5 disabled:text-white/25"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span
                className="w-8 text-center text-sm font-semibold text-white tabular-nums"
                aria-live="polite"
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="flex h-12 w-11 items-center justify-center rounded-r-xl text-white transition-colors hover:bg-white/5"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {/* Add to Order CTA */}
            <button
              type="button"
              disabled={!item.available}
              onClick={handleConfirm}
              className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#FF6B2C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40 whitespace-nowrap"
            >
              Add to Order —{" "}
              <span className="ml-1 tabular-nums">{formatPKR(totalPrice)}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
