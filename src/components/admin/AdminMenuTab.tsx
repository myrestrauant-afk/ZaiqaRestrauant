import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { Image as ImageIcon, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useZaiqaStore } from "../../store/ZaiqaStore";
import {
  MENU_CATEGORIES,
  type KitchenStation,
  type MenuCategory,
  type MenuItem,
  type SpiceLevel,
} from "../../types/restaurant";
import { formatPKR, getSpiceLabel } from "../../utils/format";

const STATIONS: KitchenStation[] = ["Tandoor", "Curry", "Drinks"];
const SPICE_LEVELS: SpiceLevel[] = [0, 1, 2, 3];
const MAX_IMAGE_WIDTH = 500;
const JPEG_QUALITY = 0.7;

async function compressImageToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Please select a valid image file.");
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string" && reader.result.length > 0) {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read this image file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read this image file."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not decode this image file."));
    image.src = rawDataUrl;
  });

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  if (!naturalWidth || !naturalHeight) {
    throw new Error("Invalid image dimensions.");
  }

  const scale =
    naturalWidth > MAX_IMAGE_WIDTH ? MAX_IMAGE_WIDTH / naturalWidth : 1;
  const width = Math.max(1, Math.round(naturalWidth * scale));
  const height = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Your browser could not process this image.");
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}

interface DishFormState {
  name: string;
  description: string;
  category: MenuCategory;
  station: KitchenStation;
  priceFull: string;
  priceHalf: string;
  spiceLevel: SpiceLevel;
  allowSpiceChoice: boolean;
  imageUrl: string;
  allergens: string;
  addonName: string;
  addonPrice: string;
  available: boolean;
}

const EMPTY_FORM: DishFormState = {
  name: "",
  description: "",
  category: "Mains",
  station: "Curry",
  priceFull: "",
  priceHalf: "",
  spiceLevel: 1,
  allowSpiceChoice: true,
  imageUrl: "",
  allergens: "",
  addonName: "",
  addonPrice: "",
  available: true,
};

function itemToForm(item: MenuItem): DishFormState {
  return {
    name: item.name,
    description: item.description,
    category: item.category,
    station: item.station,
    priceFull: String(item.priceFull),
    priceHalf: typeof item.priceHalf === "number" ? String(item.priceHalf) : "",
    spiceLevel: item.spiceLevel,
    allowSpiceChoice: item.allowSpiceChoice !== false,
    imageUrl: item.imageUrl ?? "",
    allergens: item.allergens.join(", "),
    addonName: item.addonName ?? "",
    addonPrice:
      typeof item.addonPrice === "number" ? String(item.addonPrice) : "",
    available: item.available,
  };
}

function AdminDishThumb({
  imageUrl,
  alt,
}: {
  imageUrl?: string;
  alt: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageUrl]);

  if (!imageUrl || failed) return null;

  return (
    <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#0D0D0D] ring-1 ring-white/10">
      <img
        src={imageUrl}
        alt={alt}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}

export function AdminMenuTab() {
  const {
    menuItems,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemAvailability,
  } = useZaiqaStore();

  const [categoryFilter, setCategoryFilter] = useState<MenuCategory | "All">(
    "All"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [form, setForm] = useState<DishFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewFailed, setPreviewFailed] = useState(false);
  const [isCompressingPhoto, setIsCompressingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setPreviewFailed(false);
  }, [form.imageUrl]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setFormError(null);
    setPreviewFailed(false);
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setForm(itemToForm(item));
    setFormError(null);
    setPreviewFailed(false);
    setModalOpen(true);
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setFormError(null);
    setIsCompressingPhoto(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setForm((prev) => ({ ...prev, imageUrl: dataUrl }));
      setPreviewFailed(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to load image file."
      );
    } finally {
      setIsCompressingPhoto(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedDesc = form.description.trim();
    const priceFull = Number(form.priceFull);
    const priceHalfRaw = form.priceHalf.trim();
    const priceHalf = priceHalfRaw ? Number(priceHalfRaw) : undefined;
    const addonName = form.addonName.trim();
    const addonPriceRaw = form.addonPrice.trim();
    const addonPrice =
      addonName && addonPriceRaw ? Number(addonPriceRaw) : undefined;

    if (!trimmedName) {
      setFormError("Dish name is required.");
      return;
    }
    if (!trimmedDesc) {
      setFormError("Short description is required.");
      return;
    }
    if (!Number.isFinite(priceFull) || priceFull <= 0) {
      setFormError("Enter a valid Full price in Rs.");
      return;
    }
    if (priceHalf !== undefined && (!Number.isFinite(priceHalf) || priceHalf <= 0)) {
      setFormError("Half price must be a positive number or left empty.");
      return;
    }
    if (addonName && (addonPrice === undefined || !Number.isFinite(addonPrice) || addonPrice <= 0)) {
      setFormError("Enter a valid add-on price when add-on name is set.");
      return;
    }

    const allergens = form.allergens
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);

    const trimmedImageUrl = form.imageUrl.trim();

    const payload: Omit<MenuItem, "id"> = {
      name: trimmedName,
      description: trimmedDesc,
      category: form.category,
      station: form.station,
      priceFull: Math.round(priceFull),
      priceHalf: priceHalf !== undefined ? Math.round(priceHalf) : undefined,
      spiceLevel: form.spiceLevel,
      allowSpiceChoice: form.allowSpiceChoice,
      imageUrl: trimmedImageUrl || undefined,
      allergens,
      addonName: addonName || undefined,
      addonPrice: addonPrice !== undefined ? Math.round(addonPrice) : undefined,
      available: form.available,
    };

    if (editingItem) {
      updateMenuItem(editingItem.id, payload);
    } else {
      addMenuItem(payload);
    }
    setModalOpen(false);
  };

  const filteredItems =
    categoryFilter === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === categoryFilter);

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          {(["All", ...MENU_CATEGORIES] as const).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#FF6B2C] text-white"
                    : "bg-[#171717] text-[#A1A1AA] ring-1 ring-white/10 hover:text-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" strokeWidth={2.5} />
          Add New Dish
        </button>
      </div>

      {/* Menu Items List */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filteredItems.map((item) => {
          const isConfirmingDelete = confirmDeleteId === item.id;
          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between gap-4 rounded-2xl bg-[#171717] p-4 ring-1 transition-colors ${
                item.available ? "ring-white/8" : "opacity-75 ring-red-500/35"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <AdminDishThumb imageUrl={item.imageUrl} alt={item.name} />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-white">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#A1A1AA]">
                        {item.category} · {item.station} ·{" "}
                        {getSpiceLabel(item.spiceLevel)}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="text-sm font-bold text-white">
                      {formatPKR(item.priceFull)}
                    </p>
                    {typeof item.priceHalf === "number" && (
                      <p className="text-[11px] text-[#A1A1AA]">
                        Half: {formatPKR(item.priceHalf)}
                      </p>
                    )}
                  </div>
                </div>

                <p className="line-clamp-2 text-xs leading-relaxed text-[#A1A1AA]">
                  {item.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#A1A1AA]">
                  {item.allowSpiceChoice === false && (
                    <span className="rounded bg-[#0D0D0D] px-2 py-0.5 ring-1 ring-white/10">
                      Fixed spice
                    </span>
                  )}
                  {item.addonName && typeof item.addonPrice === "number" && (
                    <span className="rounded bg-[#0D0D0D] px-2 py-0.5 ring-1 ring-white/10">
                      + {item.addonName} ({formatPKR(item.addonPrice)})
                    </span>
                  )}
                  {item.allergens.length > 0 && (
                    <span className="rounded bg-[#0D0D0D] px-2 py-0.5 ring-1 ring-white/10">
                      Allergens: {item.allergens.join(", ")}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/8 pt-3">
                {/* One-tap Availability Toggle */}
                <button
                  type="button"
                  onClick={() => toggleMenuItemAvailability(item.id)}
                  className={`inline-flex min-h-[38px] items-center rounded-xl px-3 py-1.5 text-xs font-semibold ring-1 transition-colors whitespace-nowrap ${
                    item.available
                      ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/40 hover:bg-emerald-500/25"
                      : "bg-red-500/15 text-red-300 ring-red-500/40 hover:bg-red-500/25"
                  }`}
                >
                  {item.available ? "Available" : "Out of Stock"}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0D0D0D] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/10 transition-colors hover:bg-[#202020] whitespace-nowrap"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>

                  {isConfirmingDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="inline-flex min-h-[38px] items-center rounded-xl bg-[#0D0D0D] px-2.5 py-1.5 text-xs font-semibold text-[#A1A1AA] ring-1 ring-white/10 hover:text-white"
                      >
                        No
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteMenuItem(item.id);
                          setConfirmDeleteId(null);
                        }}
                        className="inline-flex min-h-[38px] items-center rounded-xl bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-500 whitespace-nowrap"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      aria-label={`Delete ${item.name}`}
                      className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-xl bg-red-500/10 text-red-300 ring-1 ring-red-500/30 transition-colors hover:bg-red-500/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Add / Edit Dish Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={editingItem ? "Edit dish" : "Add new dish"}
        >
          <button
            type="button"
            onClick={() => setModalOpen(false)}
            aria-label="Close modal"
            className="animate-fade-in fixed inset-0 bg-black/75 backdrop-blur-[2px]"
          />

          <div className="animate-sheet-up sm:animate-modal-in relative z-10 flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-[#171717] ring-1 ring-white/10 sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
              <h2 className="font-display text-xl font-bold text-white">
                {editingItem ? "Edit Dish" : "Add New Dish"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#A1A1AA] hover:bg-white/5 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="flex-1 space-y-4 overflow-y-auto px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:pb-6"
            >
              {formError && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-300 ring-1 ring-red-500/40"
                >
                  {formError}
                </p>
              )}

              <div>
                <label
                  htmlFor="dish-name"
                  className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                >
                  Dish Name *
                </label>
                <input
                  id="dish-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Chicken Karahi"
                  className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-sm text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                />
              </div>

              <div>
                <label
                  htmlFor="dish-desc"
                  className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                >
                  Description *
                </label>
                <textarea
                  id="dish-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Short appetizing description..."
                  className="w-full resize-none rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dish-category"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Category
                  </label>
                  <select
                    id="dish-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as MenuCategory,
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3 py-2 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                  >
                    {MENU_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="dish-station"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Kitchen Station
                  </label>
                  <select
                    id="dish-station"
                    value={form.station}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        station: e.target.value as KitchenStation,
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3 py-2 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                  >
                    {STATIONS.map((station) => (
                      <option key={station} value={station}>
                        {station}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dish-price-full"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Full Price (Rs.) *
                  </label>
                  <input
                    id="dish-price-full"
                    type="number"
                    min={1}
                    value={form.priceFull}
                    onChange={(e) =>
                      setForm({ ...form, priceFull: e.target.value })
                    }
                    placeholder="1200"
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C] tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dish-price-half"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Half Price (optional)
                  </label>
                  <input
                    id="dish-price-half"
                    type="number"
                    min={1}
                    value={form.priceHalf}
                    onChange={(e) =>
                      setForm({ ...form, priceHalf: e.target.value })
                    }
                    placeholder="650"
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C] tabular-nums"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dish-spice"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Spice Level
                  </label>
                  <select
                    id="dish-spice"
                    value={form.spiceLevel}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        spiceLevel: Number(e.target.value) as SpiceLevel,
                      })
                    }
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3 py-2 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                  >
                    {SPICE_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl} — {getSpiceLabel(lvl)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="dish-allergens"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Allergens (comma-sep.)
                  </label>
                  <input
                    id="dish-allergens"
                    type="text"
                    value={form.allergens}
                    onChange={(e) =>
                      setForm({ ...form, allergens: e.target.value })
                    }
                    placeholder="Dairy, Gluten"
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-sm text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="dish-addon-name"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Add-on Name (optional)
                  </label>
                  <input
                    id="dish-addon-name"
                    type="text"
                    value={form.addonName}
                    onChange={(e) =>
                      setForm({ ...form, addonName: e.target.value })
                    }
                    placeholder="Extra Raita"
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-sm text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="dish-addon-price"
                    className="mb-1 block text-xs font-medium text-[#A1A1AA]"
                  >
                    Add-on Price (Rs.)
                  </label>
                  <input
                    id="dish-addon-price"
                    type="number"
                    min={1}
                    value={form.addonPrice}
                    onChange={(e) =>
                      setForm({ ...form, addonPrice: e.target.value })
                    }
                    placeholder="120"
                    className="min-h-[44px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C] tabular-nums"
                  />
                </div>
              </div>

              {/* Optional Dish Photo */}
              <div className="space-y-2.5 rounded-xl bg-[#0D0D0D] p-3.5 ring-1 ring-white/10">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="dish-image-url"
                    className="text-xs font-medium text-[#A1A1AA]"
                  >
                    Dish Photo (optional)
                  </label>
                  {form.imageUrl.trim() && (
                    <button
                      type="button"
                      onClick={() => {
                        setForm((prev) => ({ ...prev, imageUrl: "" }));
                        setPreviewFailed(false);
                      }}
                      className="text-xs font-semibold text-red-400 transition-colors hover:text-red-300"
                    >
                      Remove Photo
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#171717] ring-1 ring-white/10">
                    {form.imageUrl.trim() && !previewFailed ? (
                      <img
                        src={form.imageUrl.trim()}
                        alt="Dish preview"
                        onError={() => setPreviewFailed(true)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-[#A1A1AA]/50" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <input
                      id="dish-image-url"
                      type="text"
                      value={
                        form.imageUrl.startsWith("data:") ? "" : form.imageUrl
                      }
                      onChange={(e) =>
                        setForm({ ...form, imageUrl: e.target.value })
                      }
                      placeholder={
                        form.imageUrl.startsWith("data:")
                          ? "Uploaded photo ready"
                          : "Paste image URL (https://...)"
                      }
                      className="min-h-[40px] w-full rounded-xl bg-[#171717] px-3 py-1.5 text-xs text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        disabled={isCompressingPhoto}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-[#222222] disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5 text-[#FF6B2C]" />
                        {isCompressingPhoto ? "Compressing..." : "Upload Photo"}
                      </button>
                      {previewFailed && form.imageUrl.trim() && (
                        <span className="text-[11px] text-amber-300">
                          Couldn&apos;t preview URL
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#0D0D0D] px-3.5 py-3 ring-1 ring-white/10">
                <input
                  type="checkbox"
                  checked={form.allowSpiceChoice}
                  onChange={(e) =>
                    setForm({ ...form, allowSpiceChoice: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF6B2C]"
                />
                <span className="text-sm font-medium text-white">
                  Allow customer to choose spice level
                </span>
              </label>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-[#0D0D0D] px-3.5 py-3 ring-1 ring-white/10">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(e) =>
                    setForm({ ...form, available: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#FF6B2C]"
                />
                <span className="text-sm font-medium text-white">
                  Available on guest menu
                </span>
              </label>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#0D0D0D] px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/12 hover:bg-[#202020]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#FF6B2C] px-4 py-3 text-sm font-semibold text-white hover:bg-[#FF7F47] active:bg-[#E55A1E]"
                >
                  {editingItem ? "Save Changes" : "Add Dish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
