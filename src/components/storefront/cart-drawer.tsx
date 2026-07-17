"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/components/providers/cart-provider";
import { useT } from "@/components/providers/i18n-provider";
import { formatMoney, type CurrencyCode } from "@/lib/money";
import type { Locale } from "@/lib/i18n/config";

export function CartDrawer({ locale, currency }: { locale: Locale; currency: CurrencyCode }) {
  const cart = useCart();
  const t = useT();

  return (
    <AnimatePresence>
      {cart.isOpen && (
        <>
          <motion.div
            className="fixed inset-0 z-50 bg-obsidian-900/50 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={cart.close}
          />
          <motion.aside
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-cream shadow-lift"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            aria-label={t("cart.title")}
          >
            <header className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="flex items-center gap-2 font-display text-2xl font-semibold text-ink">
                <ShoppingBag className="h-5 w-5 text-crimson-600" />
                {t("cart.title")}
                {cart.count > 0 && <span className="text-base text-ink/40">({cart.count})</span>}
              </h2>
              <button
                type="button"
                onClick={cart.close}
                aria-label="Close cart"
                className="cursor-pointer rounded-full p-1.5 text-ink/70 transition-colors hover:bg-ink/5"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            {cart.items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <ShoppingBag className="h-12 w-12 text-ink/20" />
                <p className="text-ink/60">{t("cart.empty")}</p>
                <button onClick={cart.close} className="btn-primary cursor-pointer">
                  {t("cart.empty_cta")}
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-ink/8 overflow-y-auto px-6">
                  {cart.items.map((item) => (
                    <li key={item.id} className="flex gap-4 py-4">
                      <Link
                        href={`/${locale}/product/${item.slug}`}
                        onClick={cart.close}
                        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-white"
                      >
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="80px" />
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between gap-2">
                          <Link
                            href={`/${locale}/product/${item.slug}`}
                            onClick={cart.close}
                            className="font-display text-lg font-medium leading-tight text-ink hover:text-crimson-700"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => cart.remove(item.id)}
                            aria-label={`${t("cart.remove")} ${item.name}`}
                            className="cursor-pointer text-ink/40 transition-colors hover:text-crimson-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        {item.variantLabel && (
                          <p className="text-xs text-ink/50">{item.variantLabel}</p>
                        )}
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="flex items-center rounded-full border border-ink/15">
                            <button
                              type="button"
                              onClick={() => cart.setQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="cursor-pointer p-1.5 text-ink/70 hover:text-crimson-600"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-sm tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => cart.setQuantity(item.id, item.quantity + 1)}
                              disabled={item.quantity >= item.maxStock}
                              aria-label="Increase quantity"
                              className="cursor-pointer p-1.5 text-ink/70 hover:text-crimson-600 disabled:opacity-30"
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

                <footer className="border-t border-ink/10 px-6 py-5">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm uppercase tracking-wider text-ink/60">
                      {t("cart.subtotal")}
                    </span>
                    <span className="font-display text-2xl font-semibold text-ink">
                      {formatMoney(cart.subtotal, currency)}
                    </span>
                  </div>
                  <Link
                    href={`/${locale}/checkout`}
                    onClick={cart.close}
                    className="btn-primary w-full cursor-pointer"
                  >
                    {t("cart.checkout")}
                  </Link>
                  <button
                    onClick={cart.close}
                    className="mt-2 w-full cursor-pointer py-2 text-center text-sm text-ink/50 transition-colors hover:text-crimson-700"
                  >
                    {t("cart.empty_cta")}
                  </button>
                </footer>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
