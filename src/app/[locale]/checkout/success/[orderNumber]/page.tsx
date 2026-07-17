import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package } from "lucide-react";
import { FadeIn } from "@/components/motion";
import { getTranslator } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { formatMoney, toNumber, type CurrencyCode } from "@/lib/money";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";

export default async function SuccessPage({
  params,
}: {
  params: Promise<{ locale: string; orderNumber: string }>;
}) {
  const { locale: raw, orderNumber } = await params;
  const locale = normalizeLocale(raw) as Locale;
  const t = await getTranslator(locale);

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });
  if (!order) notFound();

  const currency = order.currency as CurrencyCode;

  return (
    <div className="container-luxe flex min-h-screen flex-col items-center pt-32 pb-24">
      <FadeIn className="w-full max-w-2xl text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-11 w-11 text-emerald-600" />
        </div>
        <h1 className="mt-6 font-display text-4xl font-semibold text-ink sm:text-5xl">
          {t("order.success_title")}
        </h1>
        <p className="mx-auto mt-4 max-w-md text-ink/60">{t("order.success_body")}</p>

        <div className="card-luxe mt-10 overflow-hidden p-0 text-left">
          <div className="flex items-center justify-between border-b border-ink/10 bg-crimson-50/40 px-6 py-4">
            <div>
              <p className="text-xs uppercase tracking-luxe text-ink/45">{t("order.order_number")}</p>
              <p className="font-mono text-lg font-semibold text-crimson-700">{order.orderNumber}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/20 px-3 py-1.5 text-xs font-medium uppercase tracking-wider text-gold-600">
              <Package className="h-3.5 w-3.5" />
              {order.status}
            </span>
          </div>

          <ul className="divide-y divide-ink/8 px-6">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-medium text-ink">{i.nameSnapshot}</p>
                  {i.variantLabel && <p className="text-xs text-ink/45">{i.variantLabel}</p>}
                  <p className="text-xs text-ink/45">× {i.quantity}</p>
                </div>
                <span className="text-sm font-medium">{formatMoney(toNumber(i.lineTotal), currency)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-ink/10 px-6 py-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/60">{t("cart.subtotal")}</dt>
              <dd>{formatMoney(toNumber(order.subtotal), currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">{t("checkout.shipping_fee")}</dt>
              <dd>
                {toNumber(order.shippingFee) === 0
                  ? t("checkout.free_shipping")
                  : formatMoney(toNumber(order.shippingFee), currency)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">{t("checkout.payment_method")}</dt>
              <dd>{order.paymentMethod === "COD" ? t("checkout.cod") : t("checkout.bank_transfer")}</dd>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-ink/10 pt-3">
              <dt className="text-base font-medium text-ink">{t("cart.total")}</dt>
              <dd className="font-display text-2xl font-semibold text-crimson-700">
                {formatMoney(toNumber(order.total), currency)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={`/${locale}/track`} className="btn-primary inline-flex">
            {t("nav.track")}
          </Link>
          <Link href={`/${locale}/shop`} className="btn-ghost inline-flex">
            {t("order.continue")}
          </Link>
        </div>
      </FadeIn>
    </div>
  );
}
