import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { ProductDetail } from "@/components/storefront/product-detail";
import { ProductCard } from "@/components/storefront/product-card";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { getProductDetail, getRelatedProducts } from "@/lib/catalog";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProductDetail(slug, normalizeLocale(locale));
  if (!product) return { title: "Not found" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = normalizeLocale(rawLocale) as Locale;

  const [t, settings, product] = await Promise.all([
    getTranslator(locale),
    getSettings(),
    getProductDetail(slug, locale),
  ]);

  if (!product) notFound();

  const related = await getRelatedProducts(product.categorySlug, slug, locale, 4);

  return (
    <div className="pt-24 lg:pt-32">
      {/* Breadcrumb */}
      <nav className="container-luxe mb-8 flex items-center gap-1.5 text-xs uppercase tracking-wider text-ink/45">
        <Link href={`/${locale}`} className="hover:text-crimson-700">
          {t("nav.home")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/${locale}/shop`} className="hover:text-crimson-700">
          {t("nav.shop")}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-ink/70">{product.name}</span>
      </nav>

      <section className="container-luxe">
        <ProductDetail
          product={product}
          currency={settings.currency}
          measurementUnit={settings.measurementUnit}
        />
      </section>

      {related.length > 0 && (
        <section className="container-luxe py-24">
          <Reveal className="mb-12 text-center">
            <h2 className="font-display text-3xl font-semibold text-ink sm:text-4xl">
              {t("product.related")}
            </h2>
            <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
          </Reveal>
          <Stagger className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
            {related.map((p) => (
              <StaggerItem key={p.slug}>
                <ProductCard product={p} locale={locale} currency={settings.currency} />
              </StaggerItem>
            ))}
          </Stagger>
        </section>
      )}
    </div>
  );
}
