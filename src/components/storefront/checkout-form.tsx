"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, Building2, Check, Copy, Loader2, Upload } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/i18n-provider";
import { formatMoney, type CurrencyCode } from "@/lib/money";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

type Bank = { id: string; bankName: string; accountName: string; accountNumber: string; note: string | null };
type Method = "COD" | "BANK_TRANSFER";

export function CheckoutForm({
  locale,
  currency,
  shippingFee,
  freeShippingThreshold,
  banks,
}: {
  locale: Locale;
  currency: CurrencyCode;
  shippingFee: number;
  freeShippingThreshold: number;
  banks: Bank[];
}) {
  const t = useT();
  const cart = useCart();
  const router = useRouter();

  const [method, setMethod] = useState<Method>("COD");
  const [bankId, setBankId] = useState<string>(banks[0]?.id ?? "");
  const [slip, setSlip] = useState<File | null>(null);
  const [slipPreview, setSlipPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const shipping =
    freeShippingThreshold > 0 && cart.subtotal >= freeShippingThreshold ? 0 : shippingFee;
  const total = cart.subtotal + shipping;

  function onSlip(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setSlip(file);
    setSlipPreview(file ? URL.createObjectURL(file) : null);
  }

  function copy(text: string, id: string) {
    navigator.clipboard?.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (cart.items.length === 0) {
      setError(t("cart.empty"));
      return;
    }
    if (method === "BANK_TRANSFER" && banks.length > 0 && !bankId) {
      setError(t("checkout.select_bank_required"));
      return;
    }
    if (method === "BANK_TRANSFER" && !slip) {
      setError(t("checkout.upload_slip"));
      return;
    }

    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      customerName: String(data.get("customerName") ?? ""),
      phone: String(data.get("phone") ?? ""),
      email: String(data.get("email") ?? ""),
      addressLine: String(data.get("addressLine") ?? ""),
      city: String(data.get("city") ?? ""),
      region: String(data.get("region") ?? ""),
      notes: String(data.get("notes") ?? ""),
      paymentMethod: method,
      bankAccountId: method === "BANK_TRANSFER" ? bankId : null,
      locale,
      items: cart.items.map((i) => ({
        slug: i.slug,
        quantity: i.quantity,
        variantLabel: i.variantLabel ?? null,
        isCustom: !!i.isCustom,
        measurements: i.measurements ?? null,
      })),
    };

    const body = new FormData();
    body.append("payload", JSON.stringify(payload));
    if (slip) body.append("slip", slip);

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", { method: "POST", body });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Order failed");
      cart.clear();
      router.push(`/${locale}/checkout/success/${json.orderNumber}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    }
  }

  if (cart.ready && cart.items.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="font-display text-3xl font-semibold text-ink">{t("cart.empty")}</h1>
        <Link href={`/${locale}/shop`} className="btn-primary mt-6 inline-flex">
          {t("cart.empty_cta")}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-10 pb-24 lg:grid-cols-[1fr_400px]">
      <div className="space-y-10">
        {/* Contact & delivery */}
        <section>
          <h2 className="mb-5 font-display text-2xl font-semibold text-ink">
            {t("checkout.contact")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="customerName" label={t("checkout.full_name")} required />
            <Field name="phone" label={t("checkout.phone")} required type="tel" />
            <div className="sm:col-span-2">
              <Field name="email" label={t("checkout.email")} type="email" />
            </div>
            <div className="sm:col-span-2">
              <Field name="addressLine" label={t("checkout.address")} required />
            </div>
            <Field name="city" label={t("checkout.city")} required />
            <Field name="region" label={t("checkout.region")} defaultValue="Kachin State" />
            <div className="sm:col-span-2">
              <label className="label-luxe" htmlFor="notes">
                {t("checkout.notes")}
              </label>
              <textarea id="notes" name="notes" rows={3} className="input-luxe resize-none" />
            </div>
          </div>
        </section>

        {/* Payment */}
        <section>
          <h2 className="mb-5 font-display text-2xl font-semibold text-ink">
            {t("checkout.payment_method")}
          </h2>
          <div className="space-y-3">
            <PaymentOption
              active={method === "COD"}
              onClick={() => setMethod("COD")}
              icon={Banknote}
              title={t("checkout.cod")}
              desc={t("checkout.cod_desc")}
            />
            <PaymentOption
              active={method === "BANK_TRANSFER"}
              onClick={() => setMethod("BANK_TRANSFER")}
              icon={Building2}
              title={t("checkout.bank_transfer")}
              desc={t("checkout.bank_transfer_desc")}
            />
          </div>

          {method === "BANK_TRANSFER" && (
            <div className="mt-5 rounded-2xl border border-crimson-200 bg-crimson-50/60 p-5">
              <p className="text-sm text-ink/70">{t("checkout.bank_instructions")}</p>
              <p className="mt-4 mb-2 text-sm font-medium text-ink">{t("checkout.select_bank")}</p>
              <ul className="space-y-3">
                {banks.map((b) => {
                  const selected = bankId === b.id;
                  return (
                    <li key={b.id}>
                      <label
                        className={cn(
                          "flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 bg-white px-4 py-3 transition-colors",
                          selected ? "border-crimson-600" : "border-ink/10 hover:border-crimson-300",
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="bankChoice"
                            checked={selected}
                            onChange={() => setBankId(b.id)}
                            className="h-4 w-4 accent-crimson-600"
                          />
                          <div>
                            <p className="font-medium text-ink">
                              {b.bankName}
                              {b.note && <span className="ml-2 text-xs text-ink/40">{b.note}</span>}
                            </p>
                            <p className="text-sm text-ink/60">{b.accountName}</p>
                            <p className="font-mono text-sm tracking-wide text-crimson-700">
                              {b.accountNumber}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            copy(b.accountNumber, b.id);
                          }}
                          aria-label="Copy account number"
                          className="shrink-0 cursor-pointer rounded-lg border border-ink/15 p-2 text-ink/60 transition-colors hover:border-crimson-600 hover:text-crimson-700"
                        >
                          {copied === b.id ? (
                            <Check className="h-4 w-4 text-emerald-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </label>
                    </li>
                  );
                })}
              </ul>

              {/* Slip upload */}
              <div className="mt-5">
                <label className="label-luxe">{t("checkout.upload_slip")}</label>
                <label
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors",
                    slip ? "border-emerald-400 bg-emerald-50/40" : "border-ink/20 hover:border-crimson-500",
                  )}
                >
                  {slipPreview ? (
                    <div className="relative h-32 w-32 overflow-hidden rounded-lg">
                      <Image src={slipPreview} alt="Receipt preview" fill className="object-cover" />
                    </div>
                  ) : (
                    <Upload className="h-7 w-7 text-ink/40" />
                  )}
                  <span className="text-sm text-ink/60">
                    {slip ? slip.name : t("checkout.upload_slip")}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onSlip}
                    className="hidden"
                    aria-label={t("checkout.upload_slip")}
                  />
                </label>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Summary */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="card-luxe p-6">
          <h2 className="mb-5 font-display text-2xl font-semibold text-ink">
            {t("checkout.order_summary")}
          </h2>
          <ul className="mb-5 max-h-72 space-y-3 overflow-y-auto">
            {cart.items.map((i) => (
              <li key={i.id} className="flex items-center gap-3">
                <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-parchment">
                  <Image src={i.image} alt={i.name} fill sizes="48px" className="object-cover" />
                  <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-crimson-600 text-[0.6rem] font-semibold text-cream">
                    {i.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{i.name}</p>
                  {i.variantLabel && <p className="text-xs text-ink/45">{i.variantLabel}</p>}
                  {i.isCustom && i.measurements && (
                    <p className="text-[0.65rem] leading-tight text-gold-600">
                      {Object.entries(i.measurements).map(([k, v]) => `${k} ${v}`).join(" · ")}
                    </p>
                  )}
                </div>
                <span className="text-sm font-medium">{formatMoney(i.price * i.quantity, currency)}</span>
              </li>
            ))}
          </ul>

          <dl className="space-y-2 border-t border-ink/10 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/60">{t("cart.subtotal")}</dt>
              <dd className="font-medium">{formatMoney(cart.subtotal, currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/60">{t("checkout.shipping_fee")}</dt>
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

          {error && (
            <p className="mt-4 rounded-lg bg-crimson-50 px-3 py-2 text-sm text-crimson-700">{error}</p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> …
              </>
            ) : (
              t("checkout.place_order")
            )}
          </button>
        </div>
      </div>
    </form>
  );
}

function Field({
  name,
  label,
  required,
  type = "text",
  defaultValue,
}: {
  name: string;
  label: string;
  required?: boolean;
  type?: string;
  defaultValue?: string;
}) {
  return (
    <div>
      <label className="label-luxe" htmlFor={name}>
        {label} {required && <span className="text-crimson-600">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="input-luxe"
      />
    </div>
  );
}

function PaymentOption({
  active,
  onClick,
  icon: Icon,
  title,
  desc,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Banknote;
  title: string;
  desc: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 text-left transition-colors",
        active ? "border-crimson-600 bg-crimson-50/50" : "border-ink/12 hover:border-crimson-300",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
          active ? "bg-crimson-600 text-cream" : "bg-ink/5 text-ink/60",
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="flex-1">
        <span className="block font-medium text-ink">{title}</span>
        <span className="block text-sm text-ink/55">{desc}</span>
      </span>
      <span
        className={cn(
          "mt-1 flex h-5 w-5 items-center justify-center rounded-full border-2",
          active ? "border-crimson-600 bg-crimson-600" : "border-ink/25",
        )}
      >
        {active && <Check className="h-3 w-3 text-cream" />}
      </span>
    </button>
  );
}
