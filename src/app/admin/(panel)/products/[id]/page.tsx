import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("products");
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { position: "asc" } },
        measurementFields: { orderBy: { position: "asc" } },
      },
    }),
    prisma.category.findMany({ orderBy: { position: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <div className="p-6 lg:p-10">
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-crimson-700">
        <ArrowLeft className="h-4 w-4" /> All products
      </Link>
      <PageHeader
        title={product.name}
        subtitle="Edit product details"
        action={
          <Link
            href={`/en/product/${product.slug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-4 py-2 text-sm text-ink/70 hover:border-crimson-500 hover:text-crimson-700"
          >
            View live <ExternalLink className="h-3.5 w-3.5" />
          </Link>
        }
      />
      <ProductForm product={product} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
