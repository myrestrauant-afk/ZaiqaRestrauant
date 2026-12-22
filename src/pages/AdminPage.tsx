import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  LayoutDashboard,
  Lock,
  QrCode,
  Settings,
  Star,
  UtensilsCrossed,
} from "lucide-react";
import { AdminMenuTab } from "../components/admin/AdminMenuTab";
import { AdminOverviewTab } from "../components/admin/AdminOverviewTab";
import { AdminQrTab } from "../components/admin/AdminQrTab";
import { AdminReviewsTab } from "../components/admin/AdminReviewsTab";
import { AdminSettingsTab } from "../components/admin/AdminSettingsTab";
import { PIN_SESSION_KEYS } from "../components/StaffPinGate";
import { ZaiqaLogo } from "../components/ZaiqaLogo";

type AdminTab = "overview" | "menu" | "reviews" | "qr" | "settings";

const ADMIN_TABS: Array<{
  id: AdminTab;
  label: string;
  Icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "Overview & Sales", Icon: LayoutDashboard },
  { id: "menu", label: "Menu Manager", Icon: UtensilsCrossed },
  { id: "reviews", label: "Reviews", Icon: Star },
  { id: "qr", label: "QR Code", Icon: QrCode },
  { id: "settings", label: "Settings", Icon: Settings },
];

export function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const handleLock = () => {
    try {
      sessionStorage.removeItem(PIN_SESSION_KEYS.admin);
    } catch {
      // Ignore storage errors
    }
    window.location.reload();
  };

  return (
    <div className="min-h-dvh bg-[#0D0D0D] text-white">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex shrink-0 items-center rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C]"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px shrink-0 bg-white/15" aria-hidden="true" />
            <h1 className="truncate text-sm font-semibold text-white sm:text-base whitespace-nowrap">
              Zaiqa Admin
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-[#171717] px-3 py-1.5 text-xs font-medium text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white sm:text-sm whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
            <button
              type="button"
              onClick={handleLock}
              aria-label="Lock Admin"
              title="Lock Admin"
              className="inline-flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-xl bg-[#171717] text-[#A1A1AA] ring-1 ring-white/10 transition-colors hover:bg-[#202020] hover:text-white"
            >
              <Lock className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="border-t border-white/6">
          <div
            role="tablist"
            aria-label="Admin sections"
            className="no-scrollbar mx-auto flex w-full max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6"
          >
            {ADMIN_TABS.map(({ id, label, Icon }) => {
              const selected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap sm:text-sm ${
                    selected
                      ? "bg-[#FF6B2C] text-white"
                      : "text-[#A1A1AA] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 pb-14 pt-6 sm:px-6">
        {activeTab === "overview" && <AdminOverviewTab />}
        {activeTab === "menu" && <AdminMenuTab />}
        {activeTab === "reviews" && <AdminReviewsTab />}
        {activeTab === "qr" && <AdminQrTab />}
        {activeTab === "settings" && <AdminSettingsTab />}
      </main>
    </div>
  );
}
