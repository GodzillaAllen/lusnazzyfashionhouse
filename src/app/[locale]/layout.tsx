import { notFound } from "next/navigation";
import { StorefrontShell } from "@/components/storefront/storefront-shell";
import { Footer } from "@/components/storefront/footer";
import { getMessages } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { localizeField } from "@/lib/i18n/content";
import { prisma } from "@/lib/prisma";
import { isLocale, type Locale } from "@/lib/i18n/config";

/**
 * The whole storefront renders per request. This applies to every route under
 * /[locale], so admin edits show up immediately and the Docker image can be
 * built without a database connection. Locales are validated below instead of
 * being pre-enumerated.
 */
export const dynamic = "force-dynamic";

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [messages, settings, categoryRows] = await Promise.all([
    getMessages(locale),
    getSettings(),
    prisma.category.findMany({ orderBy: { position: "asc" } }),
  ]);

  const categories = categoryRows.map((c) => ({
    slug: c.slug,
    name: localizeField(c, "name", locale as Locale),
  }));

  return (
    <StorefrontShell
      locale={locale as Locale}
      messages={messages}
      currency={settings.currency}
      categories={categories}
      announcement={settings.announcement}
      footer={<Footer locale={locale as Locale} />}
    >
      {children}
    </StorefrontShell>
  );
}
