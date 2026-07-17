import { ShopControls } from "@/components/storefront/shop-controls";
import { ProductCard } from "@/components/storefront/product-card";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { getShopProducts, getCategories, type ShopFilters } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = (await params) as { locale: Locale };
  const sp = await searchParams;

  const filters: ShopFilters = {
    category: sp.category,
    sort: (sp.sort as ShopFilters["sort"]) ?? "newest",
    search: sp.search,
  };

  const [t, settings, products, categories] = await Promise.all([
    getTranslator(locale),
    getSettings(),
    getShopProducts(locale, filters),
    getCategories(locale),
  ]);

  const activeCat = categories.find((c) => c.slug === sp.category);

  return (
    <div className="pt-24 lg:pt-32">
      <section className="container-luxe pb-12 text-center">
        <Reveal>
          <p className="eyebrow">{t("nav.shop")}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">
            {activeCat ? activeCat.name : t("home.featured_title")}
          </h1>
          {activeCat?.description && (
            <p className="mx-auto mt-4 max-w-xl text-ink/60">{activeCat.description}</p>
          )}
          <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
        </Reveal>
      </section>

      <section className="container-luxe pb-8">
        <ShopControls
          categories={categories}
          activeCategory={sp.category}
          activeSort={sp.sort}
          search={sp.search}
        />
      </section>

      <section className="container-luxe pb-24">
        {products.length === 0 ? (
          <div className="py-24 text-center">
            <p className="font-display text-2xl text-ink/60">{t("cart.empty")}</p>
            <p className="mt-2 text-ink/45">{t("common.search_placeholder")}</p>
          </div>
        ) : (
          <>
            <p className="mb-8 text-center text-sm text-ink/50">
              {products.length} {t("nav.shop")}
            </p>
            <Stagger className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
              {products.map((p, i) => (
                <StaggerItem key={p.slug}>
                  <ProductCard
                    product={p}
                    locale={locale}
                    currency={settings.currency}
                    priority={i < 4}
                  />
                </StaggerItem>
              ))}
            </Stagger>
          </>
        )}
      </section>
    </div>
  );
}
