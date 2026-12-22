import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eye, EyeOff, Lock } from "lucide-react";
import { ZaiqaLogo } from "./ZaiqaLogo";
import { useZaiqaStore } from "../store/ZaiqaStore";

export type StaffPinRole = "admin" | "cashier" | "floor" | "kitchen";

export const PIN_SESSION_KEYS: Record<StaffPinRole, string> = {
  admin: "zaiqa_admin_unlocked",
  cashier: "zaiqa_cashier_unlocked",
  floor: "zaiqa_floor_unlocked",
  kitchen: "zaiqa_kitchen_unlocked",
};

interface StaffPinGateProps {
  role: StaffPinRole;
  children: ReactNode;
}

const ROLE_COPY: Record<
  StaffPinRole,
  { title: string; subtitle: string; pageLabel: string }
> = {
  admin: {
    title: "Admin Access",
    subtitle: "Enter the Admin PIN or password to manage Zaiqa.",
    pageLabel: "Zaiqa Admin",
  },
  cashier: {
    title: "Cashier Access",
    subtitle: "Enter the Cashier PIN or password to manage billing.",
    pageLabel: "Cashier Desk",
  },
  floor: {
    title: "Floor Access",
    subtitle: "Enter the Floor / Waiter PIN or password to continue.",
    pageLabel: "Floor Map • Live",
  },
  kitchen: {
    title: "Kitchen Access",
    subtitle: "Enter the Kitchen PIN or password to view live tickets.",
    pageLabel: "Kitchen Display • Live",
  },
};

function readSessionUnlocked(role: StaffPinRole): boolean {
  try {
    return sessionStorage.getItem(PIN_SESSION_KEYS[role]) === "true";
  } catch {
    return false;
  }
}

export function StaffPinGate({ role, children }: StaffPinGateProps) {
  const { settings } = useZaiqaStore();
  const [unlocked, setUnlocked] = useState<boolean>(() =>
    readSessionUnlocked(role)
  );
  const [value, setValue] = useState("");
  const [showValue, setShowValue] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setUnlocked(readSessionUnlocked(role));
    setValue("");
    setShowValue(false);
    setError(null);
  }, [role]);

  // Also re-check session unlock when settings change (e.g. PIN changed in another tab)
  useEffect(() => {
    setUnlocked(readSessionUnlocked(role));
  }, [
    role,
    settings.staffPin,
    settings.cashierPin,
    settings.floorPin,
    settings.kitchenPin,
  ]);

  const expectedPin =
    role === "admin"
      ? settings.staffPin || "1234"
      : role === "cashier"
        ? settings.cashierPin || "2222"
        : role === "floor"
          ? settings.floorPin || "3333"
          : settings.kitchenPin || "4444";

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (value === expectedPin) {
      try {
        sessionStorage.setItem(PIN_SESSION_KEYS[role], "true");
      } catch {
        // Ignore storage restrictions and unlock in memory
      }
      setUnlocked(true);
      setValue("");
      setError(null);
    } else {
      setError("Incorrect PIN. Please try again.");
      setValue("");
    }
  };

  if (unlocked) {
    return <>{children}</>;
  }

  const copy = ROLE_COPY[role];

  return (
    <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
      <header className="border-b border-white/8 bg-[#0D0D0D]/95">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />
            <span className="truncate text-sm font-semibold text-[#A1A1AA] whitespace-nowrap">
              {copy.pageLabel}
            </span>
          </div>
          <Link
            to="/"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-5 py-10">
        <div className="w-full rounded-3xl bg-[#171717] p-6 ring-1 ring-white/10 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <ZaiqaLogo size="header" />
            <div className="mt-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
              <Lock className="h-5 w-5" />
            </div>
            <h1 className="mt-3 font-display text-2xl font-bold text-white">
              {copy.title}
            </h1>
            <p className="mt-1.5 text-sm text-[#A1A1AA]">{copy.subtitle}</p>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor={`pin-input-${role}`}
                className="mb-1.5 block text-xs font-medium text-[#A1A1AA]"
              >
                PIN / Password
              </label>
              <div className="relative">
                <input
                  id={`pin-input-${role}`}
                  type={showValue ? "text" : "password"}
                  autoComplete="current-password"
                  autoFocus
                  value={value}
                  onChange={(event) => {
                    setValue(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="Enter PIN or password"
                  className="min-h-[50px] w-full rounded-xl bg-[#0D0D0D] pl-4 pr-12 text-base font-medium tracking-wider text-white placeholder-[#A1A1AA]/60 ring-1 ring-white/12 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
                />
                <button
                  type="button"
                  onClick={() => setShowValue((prev) => !prev)}
                  aria-label={showValue ? "Hide PIN" : "Show PIN"}
                  className="absolute inset-y-0 right-1 flex w-10 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors hover:text-white"
                >
                  {showValue ? (
                    <EyeOff className="h-4.5 w-4.5" />
                  ) : (
                    <Eye className="h-4.5 w-4.5" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl bg-red-500/15 px-3.5 py-2.5 text-center text-xs font-medium text-red-300 ring-1 ring-red-500/40"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={value.length === 0}
              className="flex min-h-[50px] w-full items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/40"
            >
              Unlock
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
