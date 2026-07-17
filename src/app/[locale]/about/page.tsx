import Image from "next/image";
import Link from "next/link";
import { Hand, Mountain, Scissors, Sparkles } from "lucide-react";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { getTranslator } from "@/lib/i18n";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const t = await getTranslator(locale);

  const values = [
    { icon: Hand, title: t("product.material"), body: t("home.story_body") },
    { icon: Mountain, title: t("product.origin"), body: t("footer.made_in") },
    { icon: Scissors, title: t("hero.eyebrow"), body: t("home.featured_sub") },
    { icon: Sparkles, title: t("product.story"), body: t("home.newsletter_sub") },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="relative flex min-h-[60vh] items-center justify-center overflow-hidden pt-24">
        <Image src="/images/hero.svg" alt="" aria-hidden fill className="object-cover" />
        <div className="absolute inset-0 bg-obsidian-900/60" />
        <Reveal className="container-luxe relative z-10 text-center">
          <p className="eyebrow text-gold-300">{t("hero.eyebrow")}</p>
          <h1 className="mt-4 font-display text-5xl font-semibold text-cream sm:text-6xl">
            {t("home.story_title")}
          </h1>
        </Reveal>
      </section>

      {/* Story */}
      <section className="container-luxe py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="relative aspect-square overflow-hidden rounded-3xl shadow-lift">
              <Image
                src="/images/categories/silver-jewelry.svg"
                alt={t("home.story_title")}
                fill
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.15}>
            <h2 className="font-display text-4xl font-semibold leading-tight text-ink">
              {t("home.story_title")}
            </h2>
            <div className="my-6 h-px w-24 bg-gold-line" />
            <p className="text-lg leading-relaxed text-ink/70">{t("home.story_body")}</p>
            <p className="mt-4 leading-relaxed text-ink/60">{t("hero.subtitle")}</p>
            <Link href={`/${locale}/shop`} className="btn-primary mt-8 inline-flex">
              {t("hero.cta_shop")}
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-crimson-veil py-24">
        <div className="container-luxe">
          <Reveal className="mb-14 text-center">
            <h2 className="font-display text-4xl font-semibold text-ink">{t("home.featured_sub")}</h2>
            <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
          </Reveal>
          <Stagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v, i) => (
              <StaggerItem key={i}>
                <div className="card-luxe h-full p-7 text-center">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-crimson-600/10">
                    <v.icon className="h-6 w-6 text-crimson-600" />
                  </div>
                  <h3 className="mt-5 font-display text-xl font-semibold text-ink">{v.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink/55">{v.body}</p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
    </div>
  );
}
