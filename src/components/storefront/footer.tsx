import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { localizeField } from "@/lib/i18n/content";
import { prisma } from "@/lib/prisma";
import { BrandLockup } from "@/components/brand/wordmark";
import { BRAND } from "@/lib/brand";
import type { Locale } from "@/lib/i18n/config";

export async function Footer({ locale }: { locale: Locale }) {
  const [t, settings, categories] = await Promise.all([
    getTranslator(locale),
    getSettings(),
    prisma.category.findMany({ orderBy: { position: "asc" } }),
  ]);

  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-24 overflow-hidden bg-obsidian-900 text-cream/80">
      <div className="absolute inset-x-0 top-0 h-px bg-gold-line" />
      <div className="container-luxe grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div className="lg:col-span-1">
          <BrandLockup tone="light" size="md" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/60">{t("footer.tagline")}</p>
          <div className="mt-6 flex gap-3">
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="rounded-full border border-cream/15 p-2.5 text-cream/70 transition-colors hover:border-gold-400 hover:text-gold-400"
              >
                <Facebook className="h-4 w-4" />
              </a>
            )}
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="rounded-full border border-cream/15 p-2.5 text-cream/70 transition-colors hover:border-gold-400 hover:text-gold-400"
              >
                <Instagram className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>

        {/* Explore */}
        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-luxe text-gold-400">
            {t("footer.quick_links")}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { href: `/${locale}/shop`, label: t("nav.shop") },
              { href: `/${locale}/about`, label: t("nav.about") },
              { href: `/${locale}/contact`, label: t("nav.contact") },
              { href: `/${locale}/track`, label: t("nav.track") },
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-cream/65 transition-colors hover:text-cream">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-luxe text-gold-400">
            {t("home.categories_title")}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/${locale}/shop?category=${c.slug}`}
                  className="text-cream/65 transition-colors hover:text-cream"
                >
                  {localizeField(c, "name", locale)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-luxe text-gold-400">
            {t("footer.customer_care")}
          </h3>
          <ul className="space-y-3 text-sm text-cream/65">
            {settings.contactAddress && (
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cream/40" />
                {settings.contactAddress}
              </li>
            )}
            {settings.contactPhone && (
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-cream/40" />
                <a href={`tel:${settings.contactPhone}`} className="hover:text-cream">
                  {settings.contactPhone}
                </a>
              </li>
            )}
            {settings.contactEmail && (
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-cream/40" />
                <a href={`mailto:${settings.contactEmail}`} className="hover:text-cream">
                  {settings.contactEmail}
                </a>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="border-t border-cream/10">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream/50 sm:flex-row">
          <p>
            © {year} {BRAND.name}. {t("footer.rights")}
          </p>
          <p className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-crimson-500" />
            {t("footer.made_in")}
          </p>
        </div>
      </div>
    </footer>
  );
}
