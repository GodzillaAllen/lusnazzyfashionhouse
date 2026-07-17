"use server";

import { prisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export type TrackedItem = {
  name: string;
  variantLabel: string | null;
  isCustom: boolean;
  measurements: Record<string, string> | null;
  quantity: number;
  lineTotal: number;
};

export type TrackResult =
  | { ok: false; error: "notfound" | "input" | "ratelimited" | null; retryAfterSec?: number }
  | {
      ok: true;
      orderNumber: string;
      status: string;
      paymentStatus: string;
      paymentMethod: string;
      bankRef: string | null;
      createdAt: string;
      currency: string;
      subtotal: number;
      shippingFee: number;
      total: number;
      items: TrackedItem[];
    };

export async function lookupOrder(_prev: TrackResult | undefined, formData: FormData): Promise<TrackResult> {
  const orderNumber = String(formData.get("orderNumber") ?? "").trim().toUpperCase();
  const phone = String(formData.get("phone") ?? "").trim();

  if (!orderNumber || !phone) return { ok: false, error: "input" };

  // Throttle lookups so order number + phone cannot be brute-forced.
  const ip = await clientIp();
  const limit = rateLimit(`track:${ip}`, 8, 10 * 60 * 1000); // 8 tries / 10 min
  if (!limit.ok) {
    return { ok: false, error: "ratelimited", retryAfterSec: limit.retryAfterSec };
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: { orderBy: { id: "asc" } } },
  });

  // Verify both order number AND phone match (normalise to digits to be forgiving)
  const digits = (s: string) => s.replace(/\D/g, "");
  if (!order || digits(order.phone) !== digits(phone)) {
    return { ok: false, error: "notfound" };
  }

  return {
    ok: true,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    paymentMethod: order.paymentMethod,
    bankRef: order.bankRef,
    createdAt: order.createdAt.toISOString(),
    currency: order.currency,
    subtotal: toNumber(order.subtotal),
    shippingFee: toNumber(order.shippingFee),
    total: toNumber(order.total),
    items: order.items.map((i) => ({
      name: i.nameSnapshot,
      variantLabel: i.variantLabel,
      isCustom: i.isCustom,
      measurements: (i.measurements as Record<string, string> | null) ?? null,
      quantity: i.quantity,
      lineTotal: toNumber(i.lineTotal),
    })),
  };
}
