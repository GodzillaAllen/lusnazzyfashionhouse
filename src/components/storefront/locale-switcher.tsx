"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { LOCALES, LOCALE_META, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({ current, light = false }: { current: Locale; light?: boolean }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function switchTo(locale: Locale) {
    const segments = pathname.split("/");
    segments[1] = locale; // replace locale segment
    router.push(segments.join("/") || `/${locale}`);
    setOpen(false);
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Change language"
        className={cn(
          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors duration-200",
          light
            ? "border-cream/25 text-cream hover:border-cream/60"
            : "border-ink/15 text-ink hover:border-crimson-600 hover:text-crimson-700",
        )}
      >
        <Globe className="h-3.5 w-3.5" />
        {LOCALE_META[current].flag}
        <ChevronDown className={cn("h-3 w-3 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-xl border border-ink/10 bg-white py-1 shadow-lift"
        >
          {LOCALES.map((loc) => (
            <li key={loc}>
              <button
                type="button"
                role="option"
                aria-selected={loc === current}
                onClick={() => switchTo(loc)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition-colors hover:bg-cream",
                  loc === current ? "text-crimson-700" : "text-ink",
                  LOCALE_META[loc].font === "burmese" && "font-burmese",
                )}
              >
                <span>
                  {LOCALE_META[loc].label}
                  <span className="ml-2 text-xs text-ink/45">{LOCALE_META[loc].englishLabel}</span>
                </span>
                {loc === current && <Check className="h-4 w-4 text-crimson-600" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
