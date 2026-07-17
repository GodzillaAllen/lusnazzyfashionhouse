import { Mail, MapPin, Phone } from "lucide-react";
import { Reveal } from "@/components/motion";
import { ContactForm } from "@/components/storefront/contact-form";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const [t, settings] = await Promise.all([getTranslator(locale), getSettings()]);

  const details = [
    settings.contactAddress && { icon: MapPin, label: t("product.origin"), value: settings.contactAddress },
    settings.contactPhone && { icon: Phone, label: t("checkout.phone"), value: settings.contactPhone, href: `tel:${settings.contactPhone}` },
    settings.contactEmail && { icon: Mail, label: t("checkout.email"), value: settings.contactEmail, href: `mailto:${settings.contactEmail}` },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  return (
    <div className="container-luxe min-h-screen pt-28 pb-24 lg:pt-36">
      <Reveal className="mb-14 text-center">
        <p className="eyebrow">{t("nav.contact")}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">
          {t("footer.customer_care")}
        </h1>
        <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
      </Reveal>

      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <div className="space-y-5">
            {details.map((d, i) => (
              <div key={i} className="card-luxe flex items-start gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-crimson-600/10">
                  <d.icon className="h-5 w-5 text-crimson-600" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-luxe text-ink/45">{d.label}</p>
                  {d.href ? (
                    <a href={d.href} className="text-lg text-ink hover:text-crimson-700">
                      {d.value}
                    </a>
                  ) : (
                    <p className="text-lg text-ink">{d.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="card-luxe p-7">
            <ContactForm
              labels={{
                name: t("checkout.full_name"),
                email: t("checkout.email"),
                phone: t("checkout.phone"),
                message: t("checkout.notes"),
                submit: t("home.newsletter_cta"),
              }}
            />
          </div>
        </Reveal>
      </div>
    </div>
  );
}
