/**
 * Money helpers. Prices are stored as Prisma Decimal; we coerce to number for
 * display. MMK (Myanmar Kyat) has no minor unit, so it formats without decimals.
 */

export type CurrencyCode = "MMK" | "USD";

const CONFIG: Record<CurrencyCode, { symbol: string; decimals: number; symbolAfter?: boolean }> = {
  MMK: { symbol: "Ks", decimals: 0 },
  USD: { symbol: "$", decimals: 2 },
};

export function toNumber(value: unknown): number {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  // Prisma Decimal and strings both expose toString()
  const n = Number(value.toString());
  return Number.isFinite(n) ? n : 0;
}

export function formatMoney(value: unknown, currency: CurrencyCode = "MMK"): string {
  const cfg = CONFIG[currency] ?? CONFIG.MMK;
  const n = toNumber(value);
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals,
  }).format(n);
  return cfg.symbolAfter ? `${formatted} ${cfg.symbol}` : `${cfg.symbol} ${formatted}`;
}
