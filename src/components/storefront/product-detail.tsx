"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Minus, Plus, Ruler, ShieldCheck, ShoppingBag, Sparkles, Truck } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/i18n-provider";
import { formatMoney, type CurrencyCode } from "@/lib/money";
import type { ProductDetailDTO } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function ProductDetail({
  product,
  currency,
  measurementUnit,
}: {
  product: ProductDetailDTO;
  currency: CurrencyCode;
  measurementUnit: string;
}) {
  const t = useT();
  const cart = useCart();

  const hasStandard = product.sizes.length > 0;
  const canCustom = product.allowCustomSize && product.measurementFields.length > 0;

  const [activeImage, setActiveImage] = useState(0);
  const [mode, setMode] = useState<"standard" | "custom">(hasStandard ? "standard" : canCustom ? "custom" : "standard");
  const [size, setSize] = useState<string | undefined>(product.sizes[0]);
  const [color, setColor] = useState<string | undefined>(product.colors[0]);
  const [measurements, setMeasurements] = useState<Record<string, string>>({});
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustom = mode === "custom" && canCustom;
  const unitPrice = product.price + (isCustom ? product.customSizeSurcharge : 0);
  const onSale = product.compareAtPrice != null && product.compareAtPrice > product.price;
  const lowStock = product.stock > 0 && product.stock <= 4;

  const variantLabel = useMemo(() => {
    const parts: string[] = [];
    if (isCustom) parts.push(t("product.custom_size"));
    else if (size) parts.push(size);
    if (color) parts.push(color);
    return parts.join(" · ") || undefined;
  }, [isCustom, size, color, t]);

  function addToCart() {
    setError(null);
    let measurementMap: Record<string, string> | undefined;

    if (isCustom) {
      measurementMap = {};
      for (const f of product.measurementFields) {
        const raw = (measurements[f.id] ?? "").trim();
        if (!raw && f.required) {
          setError(`${f.label} — ${t("common.required")}`);
          return;
        }
        if (raw) measurementMap[f.label] = `${raw} ${measurementUnit}`;
      }
    }

    cart.add(
      {
        productId: product.slug,
        slug: product.slug,
        name: product.name,
        price: unitPrice,
        image: product.image,
        variantLabel,
        isCustom,
        measurements: measurementMap,
        quantity: qty,
        maxStock: isCustom ? 99 : product.stock,
      },
      false,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  function buyNow() {
    addToCart();
    if (!error) cart.open();
  }

  const accordions = [
    product.story && { key: "story", label: t("product.story"), body: product.story },
    { key: "description", label: t("product.description"), body: product.description },
    product.material && { key: "material", label: t("product.material"), body: product.material },
    product.care && { key: "care", label: t("product.care"), body: product.care },
  ].filter(Boolean) as { key: string; label: string; body: string }[];

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      {/* Gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-parchment shadow-soft">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeImage}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <Image
                src={product.images[activeImage]?.url ?? product.image}
                alt={product.images[activeImage]?.alt ?? product.name}
                fill
                priority
                sizes="(max-width:1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
          </AnimatePresence>
          {onSale && (
            <span className="absolute left-4 top-4 rounded-full bg-crimson-600 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cream">
              {t("common.sale")}
            </span>
          )}
        </div>
        {product.images.length > 1 && (
          <div className="mt-4 grid grid-cols-4 gap-3">
            {product.images.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveImage(i)}
                aria-label={`View image ${i + 1}`}
                className={cn(
                  "relative aspect-square cursor-pointer overflow-hidden rounded-xl bg-parchment ring-2 transition-all",
                  i === activeImage ? "ring-crimson-600" : "ring-transparent hover:ring-ink/15",
                )}
              >
                <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        {product.categoryName && <p className="eyebrow">{product.categoryName}</p>}
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          {product.name}
        </h1>

        <div className="mt-4 flex items-center gap-3">
          <span className="font-display text-3xl font-semibold text-crimson-700">
            {formatMoney(unitPrice, currency)}
          </span>
          {onSale && (
            <span className="text-lg text-ink/40 line-through">
              {formatMoney(product.compareAtPrice!, currency)}
            </span>
          )}
          {isCustom && product.customSizeSurcharge > 0 && (
            <span className="rounded-full bg-gold-400/20 px-2.5 py-1 text-xs font-medium text-gold-600">
              + {formatMoney(product.customSizeSurcharge, currency)} {t("product.tailoring_fee")}
            </span>
          )}
        </div>

        <div className="mt-3 text-sm">
          {product.stock > 0 || isCustom ? (
            <span className={cn(lowStock && !isCustom ? "text-crimson-600" : "text-emerald-700")}>
              {isCustom ? t("product.custom_size_desc") : lowStock ? t("product.low_stock") : t("product.in_stock")}
            </span>
          ) : (
            <span className="text-ink/50">{t("product.out_of_stock")}</span>
          )}
        </div>

        <div className="my-7 rule-gold" />

        {/* Sizing mode toggle */}
        {canCustom && hasStandard && (
          <div className="mb-6">
            <div className="inline-flex rounded-full border border-ink/15 p-1">
              <button
                type="button"
                onClick={() => setMode("standard")}
                className={cn(
                  "cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors",
                  mode === "standard" ? "bg-crimson-600 text-cream" : "text-ink/70 hover:text-crimson-700",
                )}
              >
                {t("product.standard_size")}
              </button>
              <button
                type="button"
                onClick={() => setMode("custom")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 rounded-full px-5 py-2 text-sm font-medium transition-colors",
                  mode === "custom" ? "bg-crimson-600 text-cream" : "text-ink/70 hover:text-crimson-700",
                )}
              >
                <Ruler className="h-4 w-4" />
                {t("product.custom_size")}
              </button>
            </div>
          </div>
        )}

        {/* Standard sizes */}
        {mode === "standard" && hasStandard && (
          <div className="mb-6">
            <p className="label-luxe">{t("product.size")}</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={cn(
                    "min-w-12 cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
                    size === s
                      ? "border-crimson-600 bg-crimson-600 text-cream"
                      : "border-ink/15 text-ink/80 hover:border-crimson-600",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Custom measurements */}
        {isCustom && (
          <div className="mb-6 rounded-2xl border border-gold-400/30 bg-gold-200/10 p-5">
            <div className="mb-1 flex items-center gap-2">
              <Ruler className="h-4 w-4 text-gold-600" />
              <p className="font-medium text-ink">{t("product.measurements")}</p>
            </div>
            <p className="mb-4 text-xs text-ink/55">{t("product.measurement_hint")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {product.measurementFields.map((f) => (
                <label key={f.id} className="block">
                  <span className="mb-1 block text-sm font-medium text-ink/80">
                    {f.label}
                    {f.required && <span className="ml-1 text-crimson-600">*</span>}
                  </span>
                  <div className="relative">
                    <input
                      inputMode="decimal"
                      value={measurements[f.id] ?? ""}
                      onChange={(e) =>
                        setMeasurements((m) => ({ ...m, [f.id]: e.target.value }))
                      }
                      placeholder="0"
                      className="w-full rounded-xl border border-ink/15 bg-white px-3 py-2.5 pr-12 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/20"
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink/40">
                      {measurementUnit}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Color */}
        {product.colors.length > 0 && (
          <div className="mb-6">
            <p className="label-luxe">{t("product.color")}</p>
            <div className="flex flex-wrap gap-2">
              {product.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={cn(
                    "cursor-pointer rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors",
                    color === c
                      ? "border-crimson-600 bg-crimson-600 text-cream"
                      : "border-ink/15 text-ink/80 hover:border-crimson-600",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Quantity + add */}
        <div className="mb-6 flex flex-wrap items-stretch gap-3">
          <div className="flex items-center rounded-full border border-ink/15">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="cursor-pointer px-3 py-3 text-ink/70 hover:text-crimson-600"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-10 text-center tabular-nums">{qty}</span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(isCustom ? 99 : product.stock || 99, q + 1))}
              disabled={!isCustom && qty >= product.stock}
              aria-label="Increase quantity"
              className="cursor-pointer px-3 py-3 text-ink/70 hover:text-crimson-600 disabled:opacity-30"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={addToCart}
            disabled={!isCustom && product.stock === 0}
            className="btn-primary flex-1 cursor-pointer disabled:opacity-50"
          >
            {added ? (
              <>
                <Check className="h-4 w-4" /> {t("nav.cart")}
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" /> {t("product.add_to_cart")}
              </>
            )}
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-crimson-50 px-3 py-2 text-sm text-crimson-700">{error}</p>
        )}

        {(product.stock > 0 || isCustom) && (
          <button type="button" onClick={buyNow} className="btn-gold mb-7 w-full cursor-pointer">
            {t("product.buy_now")}
          </button>
        )}

        {/* Trust badges */}
        <div className="mb-7 grid grid-cols-3 gap-3 text-center">
          {[
            { icon: Sparkles, label: t("hero.eyebrow") },
            { icon: Truck, label: t("checkout.cod") },
            { icon: ShieldCheck, label: t("product.origin") },
          ].map((b, i) => (
            <div key={i} className="rounded-xl border border-ink/8 bg-white/60 px-2 py-3">
              <b.icon className="mx-auto h-5 w-5 text-crimson-600" />
              <p className="mt-1.5 text-[0.65rem] uppercase tracking-wide text-ink/55">{b.label}</p>
            </div>
          ))}
        </div>

        {/* Accordions */}
        <div className="divide-y divide-ink/10 border-y border-ink/10">
          {accordions.map((a, i) => (
            <Accordion key={a.key} label={a.label} body={a.body} defaultOpen={i === 0} />
          ))}
          {product.origin && (
            <div className="flex items-center justify-between py-4 text-sm">
              <span className="font-medium text-ink/80">{t("product.origin")}</span>
              <span className="text-ink/60">{product.origin}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Accordion({ label, body, defaultOpen }: { label: string; body: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
        aria-expanded={open}
      >
        <span className="font-medium text-ink">{label}</span>
        <ChevronDown className={cn("h-5 w-5 text-ink/50 transition-transform", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm leading-relaxed text-ink/65">{body}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
