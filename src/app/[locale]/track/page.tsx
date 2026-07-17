import { TrackForm } from "@/components/storefront/track-form";
import { Reveal } from "@/components/motion";
import { getTranslator } from "@/lib/i18n";
import { getSettings } from "@/lib/settings";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export const dynamic = "force-dynamic";

export default async function TrackPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const [t, settings] = await Promise.all([getTranslator(locale), getSettings()]);

  return (
    <div className="container-luxe min-h-screen pt-28 pb-24 lg:pt-36">
      <Reveal className="mx-auto max-w-xl text-center">
        <p className="eyebrow">{t("nav.track")}</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-ink sm:text-5xl">
          {t("track.title")}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-ink/60">{t("track.subtitle")}</p>
        <div className="mx-auto mt-5 h-px w-24 bg-gold-line" />
      </Reveal>

      <div className="mx-auto mt-10 max-w-xl">
        <TrackForm currency={settings.currency} />
      </div>
    </div>
  );
}
