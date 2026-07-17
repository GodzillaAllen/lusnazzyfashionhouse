import { cache } from "react";
import { prisma } from "./prisma";
import type { CurrencyCode } from "./money";

export type SiteSettings = {
  currency: CurrencyCode;
  measurementUnit: string; // "in" | "cm"
  shippingFee: number;
  freeShippingThreshold: number;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  facebookUrl: string;
  instagramUrl: string;
  announcement: string;
};

const DEFAULTS: SiteSettings = {
  currency: "MMK",
  measurementUnit: "in",
  shippingFee: 5000,
  freeShippingThreshold: 200000,
  contactPhone: "",
  contactEmail: "",
  contactAddress: "",
  facebookUrl: "",
  instagramUrl: "",
  announcement: "",
};

export const getSettings = cache(async (): Promise<SiteSettings> => {
  try {
    const rows = await prisma.siteSetting.findMany();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    return {
      currency: (map.currency as CurrencyCode) || DEFAULTS.currency,
      measurementUnit: map.measurementUnit || DEFAULTS.measurementUnit,
      shippingFee: Number(map.shippingFee ?? DEFAULTS.shippingFee),
      freeShippingThreshold: Number(map.freeShippingThreshold ?? DEFAULTS.freeShippingThreshold),
      contactPhone: map.contactPhone ?? DEFAULTS.contactPhone,
      contactEmail: map.contactEmail ?? DEFAULTS.contactEmail,
      contactAddress: map.contactAddress ?? DEFAULTS.contactAddress,
      facebookUrl: map.facebookUrl ?? DEFAULTS.facebookUrl,
      instagramUrl: map.instagramUrl ?? DEFAULTS.instagramUrl,
      announcement: map.announcement ?? DEFAULTS.announcement,
    };
  } catch {
    return DEFAULTS;
  }
});

export function computeShipping(subtotal: number, settings: SiteSettings): number {
  if (settings.freeShippingThreshold > 0 && subtotal >= settings.freeShippingThreshold) return 0;
  return settings.shippingFee;
}
