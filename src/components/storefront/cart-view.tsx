"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/i18n-provider";
import { formatMoney, type CurrencyCode } from "@/lib/money";
import type { Locale } from "@/lib/i18n/config";

export function CartView({
  locale,
  currency,
  shippingFee,
  freeShippingThreshold,
}: {
  locale: Locale;
  currency: CurrencyCode;
  shippingFee: number;
  freeShippingThreshold: number;
}) {
  const t = useT();
  const cart = useCart();

  const shipping =
    freeShippingThreshold > 0 && cart.subtotal >= freeShippingThreshold ? 0 : shippingFee;
  const total = cart.subtotal + (cart.items.length ? shipping : 0);

  if (cart.ready && cart.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-24 text-center">
        <ShoppingBag className="h-16 w-16 text-ink/15" />
        <h1 className="font-display text-3xl font-semibold text-ink">{t("cart.empty")}</h1>
        <Link href={`/${locale}/shop`} className="btn-primary">
          {t("cart.empty_cta")}
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-24">
      <h1 className="mb-10 font-display text-4xl font-semibold text-ink sm:text-5xl">
        {t("cart.title")}
      </h1>

      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <ul className="divide-y divide-ink/10 border-y border-ink/10">
          {cart.items.map((item) => (
            <li key={item.id} className="flex gap-5 py-6">
              <Link
                href={`/${locale}/product/${item.slug}`}
                className="relative h-32 w-26 shrink-0 overflow-hidden rounded-xl bg-parchment"
                style={{ width: "6.5rem" }}
              >
                <Image src={item.image} alt={item.name} fill sizes="120px" className="object-cover" />
              </Link>
              <div className="flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/${locale}/product/${item.slug}`}
                      className="font-display text-xl font-medium text-ink hover:text-crimson-700"
                    >
                      {item.name}
                    </Link>
                    {item.variantLabel && (
                      <p className="mt-0.5 text-sm text-ink/50">{item.variantLabel}</p>
                    )}
                    {item.isCustom && item.measurements && (
                      <p className="mt-0.5 text-xs text-gold-600">
                        {Object.entries(item.measurements).map(([k, v]) => `${k} ${v}`).join(" · ")}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => cart.remove(item.id)}
                    aria-label={`${t("cart.remove")} ${item.name}`}
                    className="cursor-pointer p-1 text-ink/40 transition-colors hover:text-crimson-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-full border border-ink/15">
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(item.id, item.quantity - 1)}
                      aria-label="Decrease"
                      className="cursor-pointer p-2 text-ink/70 hover:text-crimson-600"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => cart.setQuantity(item.id, item.quantity + 1)}
                      disabled={item.quantity >= item.maxStock}
                      aria-label="Increase"
                      className="cursor-pointer p-2 text-ink/70 hover:text-crimson-600 disabled:opacity-30"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <span className="font-medium text-ink">
                    {formatMoney(item.price * item.quantity, currency)}
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Summary */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="card-luxe p-6">
            <h2 className="mb-5 font-display text-2xl font-semibold text-ink">
              {t("checkout.order_summary")}
            </h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink/60">{t("cart.subtotal")}</dt>
                <dd className="font-medium">{formatMoney(cart.subtotal, currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink/60">{t("cart.shipping")}</dt>
                <dd className="font-medium">
                  {shipping === 0 ? t("checkout.free_shipping") : formatMoney(shipping, currency)}
                </dd>
              </div>
              <div className="my-2 rule-gold" />
              <div className="flex items-center justify-between">
                <dt className="text-base font-medium text-ink">{t("cart.total")}</dt>
                <dd className="font-display text-2xl font-semibold text-crimson-700">
                  {formatMoney(total, currency)}
                </dd>
              </div>
            </dl>
            <Link href={`/${locale}/checkout`} className="btn-primary mt-6 w-full">
              {t("cart.checkout")}
            </Link>
            <Link
              href={`/${locale}/shop`}
              className="mt-2 block w-full py-2 text-center text-sm text-ink/50 transition-colors hover:text-crimson-700"
            >
              {t("cart.empty_cta")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
