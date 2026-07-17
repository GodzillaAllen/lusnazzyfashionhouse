import Image from "next/image";
import Link from "next/link";
import { Plus, Star } from "lucide-react";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteProduct } from "../actions";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatMoney, toNumber } from "@/lib/money";
import { cn } from "@/lib/utils";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  await requireAccess("products");
  const [products, settings] = await Promise.all([
    prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { images: { orderBy: { position: "asc" }, take: 1 }, category: true },
    }),
    getSettings(),
  ]);

  return (
    <div className="p-6 lg:p-10">
      <PageHeader
        title="Products"
        subtitle={`${products.length} products`}
        action={
          <Link
            href="/admin/products/new"
            className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-crimson-600 px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-crimson-700"
          >
            <Plus className="h-4 w-4" /> New Product
          </Link>
        }
      />

      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink/8 text-left text-xs uppercase tracking-wider text-ink/45">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Price</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/6">
              {products.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-cream/60">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-parchment">
                        {p.images[0] && (
                          <Image src={p.images[0].url} alt={p.name} fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="flex items-center gap-1.5 font-medium text-ink">
                          {p.name}
                          {p.featured && <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" />}
                        </p>
                        <p className="font-mono text-xs text-ink/40">{p.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-ink/60">{p.category?.name ?? "—"}</td>
                  <td className="px-5 py-3 font-medium">{formatMoney(toNumber(p.price), settings.currency)}</td>
                  <td className="px-5 py-3">
                    <span className={cn(p.stock <= 4 ? "font-medium text-crimson-600" : "text-ink/70")}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={p.status} />
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/products/${p.id}`}
                        className="rounded-lg border border-ink/15 px-3 py-1.5 text-xs font-medium text-ink/70 transition-colors hover:border-crimson-500 hover:text-crimson-700"
                      >
                        Edit
                      </Link>
                      <DeleteButton
                        action={deleteProduct.bind(null, p.id)}
                        confirmText={`Delete "${p.name}"? This cannot be undone.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
