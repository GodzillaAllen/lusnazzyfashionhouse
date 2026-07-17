import "server-only";
import { cache } from "react";
import { prisma } from "../prisma";
import { DEFAULT_TRANSLATIONS } from "./dictionary";
import { DEFAULT_LOCALE, normalizeLocale, type Locale } from "./config";

export type Translator = (key: string, vars?: Record<string, string | number>) => string;

function interpolate(value: string, vars?: Record<string, string | number>) {
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? String(vars[k]) : `{${k}}`));
}

/**
 * Build a flat key→value map for a locale: DB overrides on top of defaults,
 * with English as the ultimate fallback. Cached per request.
 */
export const getMessages = cache(async (localeInput: string): Promise<Record<string, string>> => {
  const locale = normalizeLocale(localeInput);
  const messages: Record<string, string> = {};

  // 1. Seed with defaults (locale value, falling back to English)
  for (const [key, byLocale] of Object.entries(DEFAULT_TRANSLATIONS)) {
    messages[key] = byLocale[locale] ?? byLocale[DEFAULT_LOCALE] ?? key;
  }

  // 2. Overlay admin-edited DB values
  try {
    const rows = await prisma.translation.findMany({ where: { locale } });
    for (const row of rows) {
      const fullKey = row.namespace === "common" ? row.key : `${row.namespace}.${row.key}`;
      messages[fullKey] = row.value;
    }
  } catch {
    // DB not ready (e.g. during first build) — defaults are still usable.
  }

  return messages;
});

export const getTranslator = cache(async (localeInput: string): Promise<Translator> => {
  const messages = await getMessages(localeInput);
  return (key: string, vars?: Record<string, string | number>) => {
    const raw = messages[key] ?? DEFAULT_TRANSLATIONS[key]?.[DEFAULT_LOCALE] ?? key;
    return interpolate(raw, vars);
  };
});

export type { Locale };
