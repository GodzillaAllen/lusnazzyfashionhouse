"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/i18n-provider";
import { formatMoney, type CurrencyCode } from "@/lib/money";
import type { ProductCardDTO } from "@/lib/catalog";
import type { Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  locale,
  currency,
  priority = false,
}: {
  product: ProductCardDTO;
  locale: Locale;
  currency: CurrencyCode;
  priority?: boolean;
}) {
  const t = useT();
  const cart = useCart();
  const [hover, setHover] = useState(false);

  const onSale = product.compareAtPrice != null && product.compareAtPrice > product.price;
  const href = `/${locale}/product/${product.slug}`;

  function quickAdd() {
    cart.add({
      productId: product.slug,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity: 1,
      maxStock: 99,
    });
  }

  return (
    <div
      className="group relative"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link href={href} className="block">
        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-parchment">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            className={cn(
              "object-cover transition-all duration-700 ease-silk",
              hover && product.hoverImage ? "opacity-0 scale-105" : "opacity-100",
            )}
          />
          {product.hoverImage && (
            <Image
              src={product.hoverImage}
              alt=""
              aria-hidden
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-all duration-700 ease-silk",
                hover ? "opacity-100 scale-105" : "opacity-0",
              )}
            />
          )}

          {/* Badges */}
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {onSale && (
              <span className="rounded-full bg-crimson-600 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-cream">
                {t("common.sale")}
              </span>
            )}
            {!product.inStock && (
              <span className="rounded-full bg-obsidian-800 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-cream">
                {t("product.out_of_stock")}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Quick add — slides up on hover (desktop), always tappable on mobile */}
      {product.inStock && (
        <button
          type="button"
          onClick={quickAdd}
          aria-label={`${t("product.add_to_cart")} — ${product.name}`}
          className="absolute bottom-[5.5rem] left-1/2 flex -translate-x-1/2 translate-y-2 cursor-pointer items-center gap-2 rounded-full bg-cream/95 px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-ink opacity-0 shadow-lift backdrop-blur transition-all duration-300 ease-silk hover:bg-crimson-600 hover:text-cream group-hover:translate-y-0 group-hover:opacity-100 max-lg:translate-y-0 max-lg:opacity-100 max-lg:bottom-[5.5rem]"
        >
          <ShoppingBag className="h-4 w-4" />
          {t("product.add_to_cart")}
        </button>
      )}

      {/* Details */}
      <div className="mt-4 text-center">
        {product.categoryName && (
          <p className="text-[0.65rem] uppercase tracking-luxe text-ink/45">{product.categoryName}</p>
        )}
        <Link href={href}>
          <h3 className="mt-1 font-display text-lg font-medium leading-snug text-ink transition-colors group-hover:text-crimson-700">
            {product.name}
          </h3>
        </Link>
        <div className="mt-1 flex items-center justify-center gap-2">
          <span className="font-medium text-ink">{formatMoney(product.price, currency)}</span>
          {onSale && (
            <span className="text-sm text-ink/40 line-through">
              {formatMoney(product.compareAtPrice!, currency)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
