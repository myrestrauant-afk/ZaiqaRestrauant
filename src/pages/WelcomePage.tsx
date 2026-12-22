import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { ZaiqaLogo } from "../components/ZaiqaLogo";

const WELCOME_QUOTES = [
  "Welcome to Zaiqa — where every bite feels like home.",
  "Authentic flavors, freshly crafted for your table.",
  "Good food, warm company, unforgettable taste.",
  "Sit back, relax, and let the spices tell their story.",
] as const;

const QUOTE_INTERVAL_MS = 4000;

export function WelcomePage() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % WELCOME_QUOTES.length);
    }, QUOTE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-dvh flex-col bg-[#0D0D0D] px-6 text-center text-white">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center py-12">
        <ZaiqaLogo size="hero" />

        {/* Subtle orange accent divider */}
        <span
          aria-hidden="true"
          className="mt-3 h-[2px] w-10 rounded-full bg-[#FF6B2C]"
        />

        {/* Smooth cross-fading welcome quote with fixed reserved height to avoid layout jump */}
        <div
          className="relative mt-5 flex min-h-[3.75rem] w-full max-w-sm items-center justify-center"
          aria-live="polite"
        >
          {WELCOME_QUOTES.map((quote, index) => {
            const isActive = index === activeIndex;
            return (
              <p
                key={quote}
                aria-hidden={!isActive}
                className={`absolute inset-x-0 font-display text-base italic leading-relaxed text-[#E7DFD5]/90 transition-all duration-700 ease-out sm:text-lg [text-wrap:balance] motion-reduce:transition-none ${
                  isActive
                    ? "translate-y-0 opacity-100"
                    : "pointer-events-none translate-y-1.5 opacity-0"
                }`}
              >
                “{quote}”
              </p>
            );
          })}
        </div>

        <Link
          to="/menu"
          className="mt-10 inline-flex min-h-[52px] w-full max-w-[260px] items-center justify-center gap-2 rounded-2xl bg-[#FF6B2C] px-7 py-3.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-[#FF7F47] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF6B2C] active:scale-[0.98] active:bg-[#E55A1E] whitespace-nowrap"
        >
          View Menu
          <ArrowRight className="h-5 w-5" />
        </Link>
      </main>

      <footer className="pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
        <nav
          aria-label="Staff navigation"
          className="flex items-center justify-center gap-2 text-xs text-[#A1A1AA]/65"
        >
          <span>Staff:</span>
          <Link
            to="/floor"
            className="transition-colors hover:text-white underline-offset-4 hover:underline"
          >
            Floor
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link
            to="/kitchen"
            className="transition-colors hover:text-white underline-offset-4 hover:underline"
          >
            Kitchen
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link
            to="/cashier"
            className="transition-colors hover:text-white underline-offset-4 hover:underline"
          >
            Cashier
          </Link>
          <span aria-hidden="true" className="text-white/20">
            |
          </span>
          <Link
            to="/admin"
            className="transition-colors hover:text-white underline-offset-4 hover:underline"
          >
            Admin
          </Link>
        </nav>
      </footer>
    </div>
  );
}
