export const LOCALES = ["en", "my", "kac"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<
  Locale,
  { label: string; englishLabel: string; flag: string; font: "sans" | "burmese" }
> = {
  en: { label: "English", englishLabel: "English", flag: "EN", font: "sans" },
  my: { label: "မြန်မာ", englishLabel: "Burmese", flag: "MY", font: "burmese" },
  kac: { label: "Jinghpaw", englishLabel: "Kachin", flag: "KAC", font: "sans" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value);
}

export function normalizeLocale(value: string | undefined | null): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
