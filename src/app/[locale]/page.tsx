import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/storefront/hero";
import { ProductCard } from "@/components/storefront/product-card";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { NewsletterForm } from "@/components/storefront/newsletter-form";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { getFeaturedProducts, getCategories } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/config";

// Rendered per request so admin edits (products, translations, settings) appear
// immediately, and so the Docker build needs no database connection.
export const dynamic = "force-dynamic";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  const [t, settings, featured, categories] = await Promise.all([
    getTranslator(locale),
    getSettings(),
    getFeaturedProducts(locale, 8),
    getCategories(locale),
  ]);

  return (
    <>
      <Hero locale={locale} />

      {/* Featured */}
      <section className="container-luxe py-24">
        <Reveal className="mb-12 text-center">
          <p className="eyebrow">{t("home.featured_sub")}</p>
          <h2 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">
            {t("home.featured_title")}
          </h2>
          <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
        </Reveal>

        <Stagger className="grid grid-cols-2 gap-x-5 gap-y-10 lg:grid-cols-4">
          {featured.slice(0, 4).map((p, i) => (
            <StaggerItem key={p.slug}>
              <ProductCard product={p} locale={locale} currency={settings.currency} priority={i < 2} />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal delay={0.1} className="mt-14 text-center">
          <Link href={`/${locale}/shop`} className="btn-ghost group">
            {t("common.view_all")}
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </Reveal>
      </section>

      {/* Categories — Shop by Tradition */}
      <section className="bg-crimson-veil py-24">
        <div className="container-luxe">
          <Reveal className="mb-12 text-center">
            <h2 className="font-display text-4xl font-semibold text-ink sm:text-5xl">
              {t("home.categories_title")}
            </h2>
            <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
          </Reveal>

          <Stagger className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.slice(0, 4).map((c) => (
              <StaggerItem key={c.slug}>
                <Link
                  href={`/${locale}/shop?category=${c.slug}`}
                  className="group relative block aspect-[3/4] overflow-hidden rounded-2xl"
                >
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    sizes="(max-width:1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 ease-silk group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian-900/80 via-obsidian-900/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h3 className="font-display text-2xl font-semibold text-cream">{c.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-xs uppercase tracking-wider text-cream/70 transition-colors group-hover:text-gold-300">
                      {c.count} {t("nav.shop")}
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Story */}
      <section className="container-luxe py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-[4/3] overflow-hidden rounded-3xl shadow-lift">
              <Image
                src="/images/categories/handwoven-textiles.svg"
                alt={t("home.story_title")}
                fill
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-gold-400/20" />
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="eyebrow">{t("hero.eyebrow")}</p>
            <h2 className="mt-3 font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
              {t("home.story_title")}
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/70">{t("home.story_body")}</p>
            <div className="mt-8">
              <Link href={`/${locale}/about`} className="btn-gold group">
                {t("home.story_cta")}
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Newsletter */}
      <section className="relative overflow-hidden bg-obsidian-900 py-20">
        <div className="absolute inset-x-0 top-0 h-px bg-gold-line" />
        <div className="container-luxe relative text-center">
          <Reveal>
            <h2 className="font-display text-4xl font-semibold text-cream sm:text-5xl">
              {t("home.newsletter_title")}
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-cream/65">{t("home.newsletter_sub")}</p>
            <div className="mx-auto mt-8 max-w-md">
              <NewsletterForm ctaLabel={t("home.newsletter_cta")} placeholder={t("checkout.email")} />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
