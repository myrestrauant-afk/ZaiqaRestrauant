import { Link } from "react-router-dom";
import { ArrowLeft, ChefHat, ClipboardList, ShieldCheck } from "lucide-react";
import { ZaiqaLogo } from "../components/ZaiqaLogo";

interface StaffPlaceholderPageProps {
  area: "floor" | "kitchen" | "admin";
}

const AREA_COPY = {
  floor: {
    navLabel: "Floor",
    title: "Floor Dashboard",
    description:
      "Live table tracking, order approvals, and table-side service controls are coming in the next step.",
    Icon: ClipboardList,
  },
  kitchen: {
    navLabel: "Kitchen",
    title: "Kitchen Display",
    description:
      "Station queues for Tandoor, Curry, and Drinks with live prep states are coming in the next step.",
    Icon: ChefHat,
  },
  admin: {
    navLabel: "Admin",
    title: "Admin Console",
    description:
      "Menu editing, pricing controls, and end-of-day sales summaries are coming in the next step.",
    Icon: ShieldCheck,
  },
} as const;

export function StaffPlaceholderPage({ area }: StaffPlaceholderPageProps) {
  const { navLabel, title, description, Icon } = AREA_COPY[area];

  return (
    <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#0D0D0D]/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/"
              aria-label="Zaiqa Home"
              className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] rounded"
            >
              <ZaiqaLogo size="header" />
            </Link>
            <span className="h-4 w-px bg-white/15" aria-hidden="true" />
            <span className="text-sm font-medium text-[#A1A1AA] whitespace-nowrap">
              {navLabel}
            </span>
          </div>
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
            Back Home
          </Link>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-5 pb-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#171717] text-[#FF6B2C] ring-1 ring-white/10">
          <Icon className="h-8 w-8" strokeWidth={1.75} />
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#A1A1AA]">
          Coming in next step. {description}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#FF6B2C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] whitespace-nowrap shrink-0"
          >
            Back to Welcome
          </Link>
          <Link
            to="/menu"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#171717] px-5 py-2.5 text-sm font-medium text-white ring-1 ring-white/10 transition-colors hover:bg-[#202020] whitespace-nowrap shrink-0"
          >
            View Menu
          </Link>
        </div>
      </main>
    </div>
  );
}
