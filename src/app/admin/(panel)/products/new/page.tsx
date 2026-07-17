import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/product-form";
import { prisma } from "@/lib/prisma";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAccess("products");
  const categories = await prisma.category.findMany({ orderBy: { position: "asc" } });
  return (
    <div className="p-6 lg:p-10">
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-crimson-700">
        <ArrowLeft className="h-4 w-4" /> All products
      </Link>
      <PageHeader title="New Product" subtitle="Add a piece to your collection" />
      <ProductForm product={null} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />
    </div>
  );
}
