import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer } from "lucide-react";

export function AdminQrTab() {
  const targetUrl =
    typeof window !== "undefined" ? window.location.origin : "";
  const [dataUrl, setDataUrl] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!targetUrl) return;
    let cancelled = false;
    QRCode.toDataURL(targetUrl, {
      width: 560,
      margin: 2,
      color: {
        dark: "#0D0D0D",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not generate QR code. Please refresh and try again.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [targetUrl]);

  const handleDownload = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = "zaiqa-menu-qr.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="mx-auto max-w-md space-y-5">
      <div
        id="zaiqa-printable-qr"
        className="flex flex-col items-center rounded-3xl bg-white p-6 text-center text-[#0D0D0D] shadow-xl sm:p-8"
      >
        <p className="font-display text-3xl font-bold tracking-tight text-[#0D0D0D]">
          Zaiqa
        </p>
        <span className="mt-1.5 h-0.5 w-10 rounded-full bg-[#FF6B2C]" />
        <p className="mt-3 text-sm font-medium text-neutral-600">
          Scan to view our live menu &amp; order
        </p>

        <div className="mt-5 flex h-60 w-60 items-center justify-center rounded-2xl bg-white p-2 ring-1 ring-neutral-200 sm:h-64 sm:w-64">
          {error ? (
            <p className="text-xs font-medium text-red-600">{error}</p>
          ) : dataUrl ? (
            <img
              src={dataUrl}
              alt={`QR code linking to ${targetUrl}`}
              className="h-full w-full object-contain"
            />
          ) : (
            <p className="text-xs text-neutral-400">Generating QR...</p>
          )}
        </div>

        <p className="mt-4 break-all font-mono text-[11px] text-neutral-500">
          {targetUrl}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={!dataUrl}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#FF6B2C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#FF7F47] active:bg-[#E55A1E] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Download PNG
        </button>

        <button
          type="button"
          onClick={handlePrint}
          disabled={!dataUrl}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#171717] px-4 py-3 text-sm font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-[#202020] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Printer className="h-4 w-4" />
          Print
        </button>
      </div>

      <p className="text-center text-xs text-[#A1A1AA]">
        This QR code opens the Zaiqa welcome screen so guests can browse the
        menu and pick their available table.
      </p>
    </div>
  );
}
