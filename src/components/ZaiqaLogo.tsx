interface ZaiqaLogoProps {
  size?: "hero" | "header";
  className?: string;
}

const LOGO_SRC = "/assets/aistudio/Elegant_White_Zaiqa_Wordmark_27eecea7.png";

export function ZaiqaLogo({ size = "header", className = "" }: ZaiqaLogoProps) {
  const sizeClass =
    size === "hero"
      ? "h-auto w-[240px] sm:w-[300px]"
      : "h-8 w-auto";

  return (
    <img
      src={LOGO_SRC}
      alt="Zaiqa"
      draggable={false}
      className={`${sizeClass} select-none object-contain mix-blend-screen ${className}`}
    />
  );
}
