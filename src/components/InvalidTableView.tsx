import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight } from "lucide-react";
import { useZaiqaStore } from "../store/ZaiqaStore";
import { ZaiqaLogo } from "./ZaiqaLogo";

interface InvalidTableViewProps {
  rawTableId?: string;
}

export function InvalidTableView({ rawTableId }: InvalidTableViewProps) {
  const navigate = useNavigate();
  const { settings } = useZaiqaStore();
  const tableNumbers = Array.from(
    { length: Math.max(1, settings.totalTables) },
    (_, i) => i + 1
  );
  const [selectedTable, setSelectedTable] = useState<string>("1");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/menu/${selectedTable}`);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-[#0D0D0D] text-white">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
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
            Select Table
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-5 pb-16">
        <div className="w-full rounded-3xl bg-[#171717] p-6 ring-1 ring-white/10 sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF6B2C]/15 text-[#FF6B2C]">
            <AlertCircle className="h-6 w-6" />
          </div>

          <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-white">
            Select a valid table
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
            {rawTableId
              ? `We couldn't find table "${rawTableId}". Zaiqa has Tables 1 through ${settings.totalTables}.`
              : "No table was specified. Pick your table number below to view the menu."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="table-picker"
                className="mb-2 block text-sm font-medium text-white"
              >
                Table Number
              </label>
              <select
                id="table-picker"
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="min-h-[48px] w-full rounded-xl bg-[#0D0D0D] px-4 py-3 text-base font-medium text-white ring-1 ring-white/12 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF6B2C]"
              >
                {tableNumbers.map((num) => (
                  <option key={num} value={String(num)}>
                    Table {num}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E]"
            >
              Open Table {selectedTable} Menu
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 border-t border-white/8 pt-4 text-center">
            <Link
              to="/"
              className="inline-flex min-h-[40px] items-center text-sm font-medium text-[#A1A1AA] transition-colors hover:text-white"
            >
              Back to Welcome Screen
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
