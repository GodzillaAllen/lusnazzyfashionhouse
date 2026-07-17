import type { Locale } from "./config";

/**
 * Pick the localized value of a content field that stores per-locale columns,
 * e.g. { name, nameMy, nameKac }. Falls back to the base (English) value.
 */
export function pickLocalized(
  base: string | null | undefined,
  my: string | null | undefined,
  kac: string | null | undefined,
  locale: Locale,
): string {
  if (locale === "my" && my) return my;
  if (locale === "kac" && kac) return kac;
  return base ?? my ?? kac ?? "";
}

/** Convenience for objects following the {field, fieldMy, fieldKac} convention. */
export function localizeField<T extends Record<string, unknown>>(
  obj: T,
  field: string,
  locale: Locale,
): string {
  const base = obj[field] as string | null | undefined;
  const my = obj[`${field}My`] as string | null | undefined;
  const kac = obj[`${field}Kac`] as string | null | undefined;
  return pickLocalized(base, my, kac, locale);
}
