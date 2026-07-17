"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { useT } from "@/components/providers/i18n-provider";
import { cn } from "@/lib/utils";

type Cat = { slug: string; name: string; count: number };

export function ShopControls({
  categories,
  activeCategory,
  activeSort,
  search,
}: {
  categories: Cat[];
  activeCategory?: string;
  activeSort?: string;
  search?: string;
}) {
  const t = useT();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState(search ?? "");

  function update(next: Record<string, string | undefined>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    router.push(`${pathname}?${sp.toString()}`, { scroll: false });
  }

  return (
    <div className="space-y-6">
      {/* Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({ search: query || undefined });
        }}
        className="relative mx-auto max-w-md"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("common.search_placeholder")}
          aria-label={t("nav.search")}
          className="input-luxe pl-11"
        />
      </form>

      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        {/* Category pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => update({ category: undefined })}
            className={cn(
              "cursor-pointer rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors duration-200",
              !activeCategory
                ? "border-crimson-600 bg-crimson-600 text-cream"
                : "border-ink/15 text-ink/70 hover:border-crimson-600 hover:text-crimson-700",
            )}
          >
            {t("common.all")}
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              type="button"
              onClick={() => update({ category: c.slug })}
              className={cn(
                "cursor-pointer rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors duration-200",
                activeCategory === c.slug
                  ? "border-crimson-600 bg-crimson-600 text-cream"
                  : "border-ink/15 text-ink/70 hover:border-crimson-600 hover:text-crimson-700",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Sort */}
        <label className="flex items-center gap-2 text-sm text-ink/60">
          <span className="uppercase tracking-wider">{t("common.sort")}</span>
          <select
            value={activeSort ?? "newest"}
            onChange={(e) => update({ sort: e.target.value === "newest" ? undefined : e.target.value })}
            className="cursor-pointer rounded-lg border border-ink/15 bg-white px-3 py-2 text-sm text-ink focus:border-crimson-500 focus:outline-none"
          >
            <option value="newest">{t("common.new")}</option>
            <option value="price-asc">{t("cart.subtotal")} ↑</option>
            <option value="price-desc">{t("cart.subtotal")} ↓</option>
          </select>
        </label>
      </div>
    </div>
  );
}
