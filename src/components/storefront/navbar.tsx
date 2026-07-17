"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/i18n-provider";
import { LocaleSwitcher } from "./locale-switcher";
import { BrandLockup } from "@/components/brand/wordmark";
import { BRAND } from "@/lib/brand";
import { LOCALE_META, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type NavCategory = { slug: string; name: string };

export function Navbar({
  locale,
  categories,
  announcement,
}: {
  locale: Locale;
  categories: NavCategory[];
  announcement?: string;
}) {
  const t = useT();
  const cart = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === `/${locale}`;
  const overlay = isHome && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const links = [
    { href: `/${locale}`, label: t("nav.home") },
    { href: `/${locale}/shop`, label: t("nav.shop") },
    { href: `/${locale}/about`, label: t("nav.about") },
    { href: `/${locale}/track`, label: t("nav.track") },
    { href: `/${locale}/contact`, label: t("nav.contact") },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40">
      {announcement && (
        <div className="flex h-8 items-center justify-center overflow-hidden bg-crimson-800 px-4 text-center text-[0.7rem] font-medium uppercase tracking-wider text-cream/90">
          <span className="truncate">{announcement}</span>
        </div>
      )}
      <div
        className={cn(
          "transition-all duration-500 ease-silk",
          overlay
            ? "bg-transparent"
            : "border-b border-ink/8 bg-cream/85 shadow-soft backdrop-blur-md",
        )}
      >
        <nav className="container-luxe flex h-16 items-center justify-between gap-4 lg:h-20">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
          className={cn(
            "cursor-pointer p-1 lg:hidden",
            overlay ? "text-cream" : "text-ink",
          )}
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Logo */}
        <Link href={`/${locale}`} aria-label={`${BRAND.name} — home`}>
          <BrandLockup
            tone={overlay ? "light" : "dark"}
            size="md"
            showOrigin
            compact
            priority
          />
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-8 lg:flex">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "group relative text-sm font-medium uppercase tracking-wider transition-colors",
                    overlay ? "text-cream/90 hover:text-cream" : "text-ink/80 hover:text-crimson-700",
                    LOCALE_META[locale].font === "burmese" && "font-burmese tracking-normal",
                  )}
                >
                  {l.label}
                  <span
                    className={cn(
                      "absolute -bottom-1 left-0 h-px w-0 bg-current transition-all duration-300 group-hover:w-full",
                      active && "w-full",
                    )}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Right actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={`/${locale}/shop`}
            aria-label={t("nav.search")}
            className={cn(
              "hidden cursor-pointer rounded-full p-2 transition-colors sm:inline-flex",
              overlay ? "text-cream hover:bg-cream/10" : "text-ink hover:bg-ink/5",
            )}
          >
            <Search className="h-5 w-5" />
          </Link>

          <div className="hidden sm:block">
            <LocaleSwitcher current={locale} light={overlay} />
          </div>

          <Link
            href={`/${locale}/cart`}
            aria-label={t("nav.cart")}
            onClick={(e) => {
              // open the drawer on larger screens instead of navigating
              if (window.innerWidth >= 1024) {
                e.preventDefault();
                cart.open();
              }
            }}
            className={cn(
              "relative cursor-pointer rounded-full p-2 transition-colors",
              overlay ? "text-cream hover:bg-cream/10" : "text-ink hover:bg-ink/5",
            )}
          >
            <ShoppingBag className="h-5 w-5" />
            {cart.ready && cart.count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-crimson-600 px-1 text-[0.6rem] font-semibold text-cream">
                {cart.count}
              </span>
            )}
          </Link>
        </div>
        </nav>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-obsidian-900/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[82%] max-w-sm overflow-y-auto bg-cream p-6 shadow-lift animate-fade-up">
            <div className="mb-8 flex items-center justify-between">
              <BrandLockup tone="dark" size="sm" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="cursor-pointer p-1 text-ink"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            <ul className="space-y-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="block rounded-lg px-3 py-3 text-lg font-medium text-ink transition-colors hover:bg-white hover:text-crimson-700"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="my-6 rule-gold" />
            <p className="mb-3 text-xs uppercase tracking-luxe text-ink/50">
              {t("home.categories_title")}
            </p>
            <ul className="space-y-1">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/${locale}/shop?category=${c.slug}`}
                    className="block rounded-lg px-3 py-2 text-ink/80 transition-colors hover:bg-white hover:text-crimson-700"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <LocaleSwitcher current={locale} />
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
