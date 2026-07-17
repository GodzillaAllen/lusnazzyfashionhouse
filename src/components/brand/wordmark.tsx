import Image from "next/image";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";

/**
 * The logo artwork is white-on-black, so it is always presented inside a dark
 * badge with a gold hairline — that reads as an intentional crest on both the
 * cream storefront and the obsidian admin console.
 */
export function LogoMark({
  size = "md",
  className,
  priority = false,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  priority?: boolean;
}) {
  const dims = { sm: "h-8 w-8", md: "h-9 w-9 lg:h-11 lg:w-11", lg: "h-16 w-16" }[size];
  const px = { sm: "32px", md: "44px", lg: "64px" }[size];
  return (
    <span
      className={cn(
        "relative shrink-0 overflow-hidden rounded-lg bg-obsidian-900 ring-1 ring-gold-400/30",
        dims,
        className,
      )}
    >
      <Image src={BRAND.logo} alt="" aria-hidden fill sizes={px} priority={priority} className="object-cover" />
    </span>
  );
}

export function Wordmark({
  tone = "dark",
  size = "md",
  showOrigin = false,
  compact = false,
}: {
  /** "light" = for dark backgrounds, "dark" = for light backgrounds */
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showOrigin?: boolean;
  /** Hide the "Fashion House" half on narrow screens */
  compact?: boolean;
}) {
  const textSize = {
    sm: "text-xl",
    md: "text-xl lg:text-[1.6rem]",
    lg: "text-3xl",
  }[size];

  return (
    <span className="flex flex-col leading-none">
      <span
        className={cn(
          "font-display font-semibold tracking-tight",
          textSize,
          tone === "light" ? "text-cream" : "text-ink",
        )}
      >
        {BRAND.short}
        <span className={cn("text-crimson-500", compact && "hidden sm:inline")}> {BRAND.suffix}</span>
      </span>
      {showOrigin && (
        <span
          className={cn(
            "mt-1 text-[0.55rem] uppercase tracking-luxe",
            tone === "light" ? "text-cream/60" : "text-ink/50",
          )}
        >
          {BRAND.origin}
        </span>
      )}
    </span>
  );
}

/** Logo badge + wordmark, the standard lock-up. */
export function BrandLockup({
  tone = "dark",
  size = "md",
  showOrigin = false,
  compact = false,
  priority = false,
}: {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showOrigin?: boolean;
  compact?: boolean;
  priority?: boolean;
}) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={size} priority={priority} />
      <Wordmark tone={tone} size={size} showOrigin={showOrigin} compact={compact} />
    </span>
  );
}
