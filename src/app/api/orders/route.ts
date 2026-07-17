import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSettings, computeShipping } from "@/lib/settings";
import { saveUpload } from "@/lib/uploads";
import { generateOrderNumber } from "@/lib/utils";
import { toNumber } from "@/lib/money";

const payloadSchema = z.object({
  customerName: z.string().min(1).max(120),
  phone: z.string().min(3).max(40),
  email: z.string().email().optional().or(z.literal("")),
  addressLine: z.string().min(1).max(300),
  city: z.string().min(1).max(120),
  region: z.string().max(120).optional().or(z.literal("")),
  notes: z.string().max(1000).optional().or(z.literal("")),
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"]),
  bankAccountId: z.string().nullable().optional(),
  locale: z.string().max(8).default("en"),
  items: z
    .array(
      z.object({
        slug: z.string().min(1),
        quantity: z.number().int().min(1).max(99),
        variantLabel: z.string().nullable().optional(),
        isCustom: z.boolean().optional(),
        measurements: z.record(z.string(), z.string()).nullable().optional(),
      }),
    )
    .min(1),
});

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const raw = formData.get("payload");
    if (typeof raw !== "string") {
      return NextResponse.json({ error: "Missing payload" }, { status: 400 });
    }

    const parsed = payloadSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
    }
    const data = parsed.data;

    // Server-authoritative pricing — never trust client prices.
    const slugs = data.items.map((i) => i.slug);
    const products = await prisma.product.findMany({
      where: { slug: { in: slugs }, status: "ACTIVE" },
      include: { images: { orderBy: { position: "asc" }, take: 1 } },
    });
    const bySlug = new Map(products.map((p) => [p.slug, p]));

    let subtotal = 0;
    const orderItems = data.items.map((item) => {
      const product = bySlug.get(item.slug);
      if (!product) throw new Error(`Product unavailable: ${item.slug}`);
      const isCustom = !!item.isCustom && product.allowCustomSize;
      const surcharge = isCustom ? toNumber(product.customSizeSurcharge) : 0;
      const unitPrice = toNumber(product.price) + surcharge;
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;
      return {
        productId: product.id,
        nameSnapshot: product.name,
        variantLabel: item.variantLabel ?? null,
        imageSnapshot: product.images[0]?.url ?? null,
        isCustom,
        measurements: isCustom && item.measurements ? item.measurements : undefined,
        unitPrice,
        quantity: item.quantity,
        lineTotal,
      };
    });

    const settings = await getSettings();
    const shippingFee = computeShipping(subtotal, settings);
    const total = subtotal + shippingFee;

    // Payment slip (bank transfer)
    let paymentSlipUrl: string | null = null;
    let bankRef: string | null = null;
    let paymentStatus: "UNPAID" | "AWAITING_VERIFICATION" = "UNPAID";
    if (data.paymentMethod === "BANK_TRANSFER") {
      const slip = formData.get("slip");
      if (!(slip instanceof File)) {
        return NextResponse.json({ error: "Payment receipt required" }, { status: 400 });
      }
      const saved = await saveUpload(slip, "slip");
      if ("error" in saved) {
        return NextResponse.json({ error: saved.error }, { status: 400 });
      }
      paymentSlipUrl = saved.url;
      // Snapshot the account the customer says they transferred to
      const bank = data.bankAccountId
        ? await prisma.bankAccount.findUnique({ where: { id: data.bankAccountId } })
        : await prisma.bankAccount.findFirst({ where: { active: true }, orderBy: { position: "asc" } });
      bankRef = bank ? `${bank.bankName} · ${bank.accountName} · ${bank.accountNumber}` : null;
      paymentStatus = "AWAITING_VERIFICATION";
    }

    const orderNumber = generateOrderNumber();

    await prisma.$transaction(async (tx) => {
      await tx.order.create({
        data: {
          orderNumber,
          customerName: data.customerName,
          phone: data.phone,
          email: data.email || null,
          addressLine: data.addressLine,
          city: data.city,
          region: data.region || null,
          notes: data.notes || null,
          paymentMethod: data.paymentMethod,
          paymentStatus,
          paymentSlipUrl,
          bankRef,
          currency: settings.currency,
          subtotal,
          shippingFee,
          total,
          locale: data.locale,
          status: "PENDING",
          items: { create: orderItems },
        },
      });

      // Decrement stock for standard items (custom is made-to-order, not from stock)
      for (const item of data.items) {
        const product = bySlug.get(item.slug);
        if (!product) continue;
        if (item.isCustom && product.allowCustomSize) continue;
        await tx.product.update({
          where: { id: product.id },
          data: { stock: Math.max(0, product.stock - item.quantity) },
        });
      }
    });

    return NextResponse.json({ orderNumber });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Order failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
