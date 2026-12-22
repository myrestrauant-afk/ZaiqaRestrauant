import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LayoutGrid,
  Lock,
  Trash2,
  Wifi,
} from "lucide-react";
import { PIN_SESSION_KEYS, type StaffPinRole } from "../StaffPinGate";
import { useZaiqaStore } from "../../store/ZaiqaStore";

const PIN_FIELDS: Array<{
  role: StaffPinRole;
  key: "staffPin" | "cashierPin" | "floorPin" | "kitchenPin";
  label: string;
  routeHint: string;
  defaultPin: string;
}> = [
  {
    role: "admin",
    key: "staffPin",
    label: "Admin PIN",
    routeHint: "/admin",
    defaultPin: "1234",
  },
  {
    role: "cashier",
    key: "cashierPin",
    label: "Cashier PIN",
    routeHint: "/cashier",
    defaultPin: "2222",
  },
  {
    role: "floor",
    key: "floorPin",
    label: "Floor PIN",
    routeHint: "/floor",
    defaultPin: "3333",
  },
  {
    role: "kitchen",
    key: "kitchenPin",
    label: "Kitchen PIN",
    routeHint: "/kitchen",
    defaultPin: "4444",
  },
];

export function AdminSettingsTab() {
  const { settings, updateSettings, clearAllOrdersAndAlerts } = useZaiqaStore();

  const [totalTablesInput, setTotalTablesInput] = useState(
    String(settings.totalTables)
  );
  const [capacityError, setCapacityError] = useState<string | null>(null);

  const [wifiNetwork, setWifiNetwork] = useState(settings.wifiNetwork);
  const [wifiPassword, setWifiPassword] = useState(settings.wifiPassword);
  const [wifiSaved, setWifiSaved] = useState(false);

  const [pins, setPins] = useState({
    staffPin: settings.staffPin,
    cashierPin: settings.cashierPin,
    floorPin: settings.floorPin,
    kitchenPin: settings.kitchenPin,
  });
  const [visiblePins, setVisiblePins] = useState<Record<StaffPinRole, boolean>>({
    admin: false,
    cashier: false,
    floor: false,
    kitchen: false,
  });
  const [pinError, setPinError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    setTotalTablesInput(String(settings.totalTables));
  }, [settings.totalTables]);

  useEffect(() => {
    setWifiNetwork(settings.wifiNetwork);
    setWifiPassword(settings.wifiPassword);
  }, [settings.wifiNetwork, settings.wifiPassword]);

  useEffect(() => {
    setPins({
      staffPin: settings.staffPin,
      cashierPin: settings.cashierPin,
      floorPin: settings.floorPin,
      kitchenPin: settings.kitchenPin,
    });
  }, [
    settings.staffPin,
    settings.cashierPin,
    settings.floorPin,
    settings.kitchenPin,
  ]);

  useEffect(() => {
    if (!wifiSaved) return;
    const t = window.setTimeout(() => setWifiSaved(false), 2200);
    return () => window.clearTimeout(t);
  }, [wifiSaved]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const handleSaveCapacity = (event: FormEvent) => {
    event.preventDefault();
    const parsed = Number.parseInt(totalTablesInput.trim(), 10);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 100) {
      setCapacityError("Please enter a whole number between 1 and 100.");
      return;
    }
    updateSettings({ totalTables: parsed });
    setTotalTablesInput(String(parsed));
    setCapacityError(null);
    setToastMessage(`Total tables updated to ${parsed} ✓`);
  };

  const handleSaveWifi = (event: FormEvent) => {
    event.preventDefault();
    const trimmedNet = wifiNetwork.trim();
    const trimmedPass = wifiPassword.trim();
    if (!trimmedNet) return;
    updateSettings({
      wifiNetwork: trimmedNet,
      wifiPassword: trimmedPass,
    });
    setWifiSaved(true);
  };

  const handleSaveAllPins = (event: FormEvent) => {
    event.preventDefault();

    for (const field of PIN_FIELDS) {
      const cleaned = pins[field.key].trim();
      if (!cleaned || cleaned.length < 4) {
        setPinError(`${field.label} must be at least 4 characters.`);
        return;
      }
    }

    const nextPins = {
      staffPin: pins.staffPin.trim(),
      cashierPin: pins.cashierPin.trim(),
      floorPin: pins.floorPin.trim(),
      kitchenPin: pins.kitchenPin.trim(),
    };

    // Clear unlocked session tokens for changed other portals so updated PINs take effect immediately
    try {
      if (nextPins.cashierPin !== settings.cashierPin) {
        sessionStorage.removeItem(PIN_SESSION_KEYS.cashier);
      }
      if (nextPins.floorPin !== settings.floorPin) {
        sessionStorage.removeItem(PIN_SESSION_KEYS.floor);
      }
      if (nextPins.kitchenPin !== settings.kitchenPin) {
        sessionStorage.removeItem(PIN_SESSION_KEYS.kitchen);
      }
    } catch {
      // Ignore storage errors
    }

    updateSettings({
      ...nextPins,
      staffPinEnabled: true,
    });
    setPinError(null);
    setToastMessage("Staff PINs updated ✓");
  };

  const handleConfirmClearAll = async () => {
    if (isClearing) return;
    setIsClearing(true);
    try {
      const ok = await clearAllOrdersAndAlerts();
      if (ok) {
        setConfirmClearOpen(false);
        setToastMessage("All orders, alerts & reviews cleared ✓");
      }
    } finally {
      setIsClearing(false);
    }
  };

  const toggleVisibility = (role: StaffPinRole) => {
    setVisiblePins((prev) => ({ ...prev, [role]: !prev[role] }));
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Restaurant Capacity */}
      <section
        aria-label="Restaurant capacity settings"
        className="rounded-2xl bg-[#171717] p-5 ring-1 ring-white/8 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
            <LayoutGrid className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Restaurant Capacity
            </h2>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Controls table selection in the menu cart, Floor counter, and
              Admin overview.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveCapacity} className="mt-5 space-y-4">
          {capacityError && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-300 ring-1 ring-red-500/40"
            >
              {capacityError}
            </p>
          )}

          <div>
            <label
              htmlFor="setting-total-tables"
              className="mb-1 block text-xs font-medium text-[#A1A1AA]"
            >
              Total Tables
            </label>
            <input
              id="setting-total-tables"
              type="number"
              min={1}
              max={100}
              step={1}
              required
              value={totalTablesInput}
              onChange={(e) => {
                setTotalTablesInput(e.target.value);
                if (capacityError) setCapacityError(null);
              }}
              className="min-h-[46px] w-full max-w-[180px] rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm font-semibold text-white tabular-nums ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
            />
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
          >
            Save
          </button>
        </form>
      </section>

      {/* Free WiFi Settings */}
      <section
        aria-label="Free WiFi settings"
        className="rounded-2xl bg-[#171717] p-5 ring-1 ring-white/8 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
            <Wifi className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Free Guest WiFi
            </h2>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Updates the WiFi modal on every guest's live order tracking page.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveWifi} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="wifi-network"
              className="mb-1 block text-xs font-medium text-[#A1A1AA]"
            >
              WiFi Network Name
            </label>
            <input
              id="wifi-network"
              type="text"
              required
              value={wifiNetwork}
              onChange={(e) => setWifiNetwork(e.target.value)}
              className="min-h-[46px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
            />
          </div>

          <div>
            <label
              htmlFor="wifi-password"
              className="mb-1 block text-xs font-medium text-[#A1A1AA]"
            >
              WiFi Password
            </label>
            <input
              id="wifi-password"
              type="text"
              value={wifiPassword}
              onChange={(e) => setWifiPassword(e.target.value)}
              className="min-h-[46px] w-full rounded-xl bg-[#0D0D0D] px-3.5 py-2.5 font-mono text-sm text-white ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
            />
          </div>

          <button
            type="submit"
            className={`inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
              wifiSaved
                ? "bg-emerald-600"
                : "bg-[#FF6B2C] hover:bg-[#FF7F47] active:bg-[#E55A1E]"
            }`}
          >
            {wifiSaved ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2.5} />
                WiFi Saved ✓
              </>
            ) : (
              "Save WiFi Details"
            )}
          </button>
        </form>
      </section>

      {/* Staff Access PINs */}
      <section
        aria-label="Staff Access PINs"
        className="rounded-2xl bg-[#171717] p-5 ring-1 ring-white/8 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Staff Access PINs
            </h2>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Each staff portal has its own independent PIN or password (min 4
              characters). Guest pages never ask for a PIN.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveAllPins} className="mt-5 space-y-4">
          {pinError && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/15 px-3.5 py-2.5 text-xs font-medium text-red-300 ring-1 ring-red-500/40"
            >
              {pinError}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {PIN_FIELDS.map((field) => {
              const isVisible = visiblePins[field.role];
              return (
                <div key={field.role}>
                  <label
                    htmlFor={`setting-pin-${field.role}`}
                    className="mb-1 flex items-center justify-between text-xs font-medium text-[#A1A1AA]"
                  >
                    <span>{field.label}</span>
                    <span className="font-mono text-[11px] text-[#A1A1AA]/70">
                      {field.routeHint} · default {field.defaultPin}
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      id={`setting-pin-${field.role}`}
                      type={isVisible ? "text" : "password"}
                      autoComplete="new-password"
                      value={pins[field.key]}
                      onChange={(e) => {
                        setPins((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }));
                        if (pinError) setPinError(null);
                      }}
                      placeholder={`Min 4 characters`}
                      className="min-h-[46px] w-full rounded-xl bg-[#0D0D0D] pl-3.5 pr-11 text-sm font-medium tracking-wider text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                    />
                    <button
                      type="button"
                      onClick={() => toggleVisibility(field.role)}
                      aria-label={
                        isVisible ? `Hide ${field.label}` : `Show ${field.label}`
                      }
                      className="absolute inset-y-0 right-1 flex w-9 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors hover:text-white"
                    >
                      {isVisible ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
          >
            Save All PINs
          </button>
        </form>
      </section>

      {/* Clear All Orders & Alerts (Fresh Start) */}
      <section
        aria-label="Fresh start reset"
        className="rounded-2xl bg-[#171717] p-5 ring-1 ring-red-500/25 sm:p-6"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
            <Trash2 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              Fresh Start
            </h2>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">
              Deletes all rows from orders, service alerts, and reviews in
              Supabase while keeping your menu items and settings intact.
            </p>
          </div>
        </div>

        <div className="mt-5">
          {!confirmClearOpen ? (
            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-red-500/15 px-5 py-2.5 text-sm font-semibold text-red-300 ring-1 ring-red-500/35 transition-colors hover:bg-red-500/25"
            >
              <Trash2 className="h-4 w-4" />
              Clear All Orders &amp; Alerts (Fresh Start)
            </button>
          ) : (
            <div className="space-y-3 rounded-xl bg-red-500/10 p-4 ring-1 ring-red-500/35">
              <p className="text-xs font-medium text-red-200 sm:text-sm">
                This permanently clears all orders, alerts, and reviews across
                all devices. Menu items and settings will be preserved.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={() => void handleConfirmClearAll()}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-60 sm:text-sm"
                >
                  {isClearing ? "Clearing..." : "Yes, Clear All"}
                </button>
                <button
                  type="button"
                  disabled={isClearing}
                  onClick={() => setConfirmClearOpen(false)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#0D0D0D] px-4 py-2 text-xs font-semibold text-[#A1A1AA] ring-1 ring-white/12 transition-colors hover:text-white sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Confirmation Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-2xl ring-1 ring-emerald-400/40 whitespace-nowrap"
        >
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
          {toastMessage}
        </div>
      )}
    </div>
  );
}
