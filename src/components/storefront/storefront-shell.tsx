"use client";

import type { ReactNode } from "react";
import { I18nProvider } from "@/components/providers/i18n-provider";
import { CartProvider } from "@/components/providers/cart-provider";
import { Navbar } from "./navbar";
import { CartDrawer } from "./cart-drawer";
import type { Locale } from "@/lib/i18n/config";
import type { CurrencyCode } from "@/lib/money";

export function StorefrontShell({
  locale,
  messages,
  currency,
  categories,
  announcement,
  footer,
  children,
}: {
  locale: Locale;
  messages: Record<string, string>;
  currency: CurrencyCode;
  categories: { slug: string; name: string }[];
  announcement?: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <I18nProvider locale={locale} messages={messages}>
      <CartProvider>
        <Navbar locale={locale} categories={categories} announcement={announcement} />
        <main className="min-h-screen">{children}</main>
        {footer}
        <CartDrawer locale={locale} currency={currency} />
      </CartProvider>
    </I18nProvider>
  );
}
