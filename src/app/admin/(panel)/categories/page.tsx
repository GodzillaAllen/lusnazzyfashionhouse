import Image from "next/image";
import { Plus, Tags } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/ui";
import { DeleteButton } from "@/components/admin/delete-button";
import { saveCategory, deleteCategory } from "../actions";
import { prisma } from "@/lib/prisma";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/20";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/55">{label}</span>
      {children}
    </label>
  );
}

export default async function CategoriesPage() {
  await requireAccess("categories");
  const categories = await prisma.category.findMany({
    orderBy: { position: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="p-6 lg:p-10">
      <PageHeader
        title="Categories"
        subtitle="Organise your collection. Names show on the storefront in all three languages."
      />

      <div className="space-y-4">
        {categories.map((c) => (
          <Panel key={c.id} className="p-5">
            <form action={saveCategory} className="grid gap-4 lg:grid-cols-[auto_1fr]">
              <input type="hidden" name="id" value={c.id} />
              {/* Image */}
              <div className="flex flex-col items-center gap-2">
                <div className="relative h-28 w-24 overflow-hidden rounded-xl bg-parchment">
                  {c.imageUrl && <Image src={c.imageUrl} alt={c.name} fill sizes="96px" className="object-cover" />}
                </div>
                <label className="cursor-pointer text-xs font-medium text-crimson-700 hover:underline">
                  Change image
                  <input type="file" name="image" accept="image/*" className="hidden" />
                </label>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Field label="Name (English)">
                    <input name="name" defaultValue={c.name} required className={inputCls} />
                  </Field>
                  <Field label="Name (Burmese)">
                    <input name="nameMy" defaultValue={c.nameMy ?? ""} className={`${inputCls} font-burmese`} />
                  </Field>
                  <Field label="Name (Kachin)">
                    <input name="nameKac" defaultValue={c.nameKac ?? ""} className={inputCls} />
                  </Field>
                  <Field label="Slug">
                    <input name="slug" defaultValue={c.slug} className={`${inputCls} font-mono`} />
                  </Field>
                </div>
                <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
                  <Field label="Description">
                    <input name="description" defaultValue={c.description ?? ""} className={inputCls} />
                  </Field>
                  <Field label="Position">
                    <input name="position" type="number" defaultValue={c.position} className={`${inputCls} w-24`} />
                  </Field>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="cursor-pointer rounded-xl bg-crimson-600 px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-crimson-700"
                    >
                      Save
                    </button>
                    <DeleteButton
                      action={deleteCategory.bind(null, c.id)}
                      label=""
                      confirmText={`Delete "${c.name}"?${c._count.products ? ` ${c._count.products} product(s) will become uncategorised.` : ""}`}
                    />
                  </div>
                </div>
                <p className="text-xs text-ink/45">{c._count.products} product(s) in this category</p>
              </div>
            </form>
          </Panel>
        ))}
      </div>

      {/* Add new */}
      <Panel className="mt-6 border-dashed p-5">
        <h3 className="mb-4 flex items-center gap-2 font-medium text-ink">
          <Plus className="h-4 w-4 text-crimson-600" /> Add Category
        </h3>
        <form action={saveCategory} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Name (English)">
              <input name="name" required placeholder="e.g. Scarves" className={inputCls} />
            </Field>
            <Field label="Name (Burmese)">
              <input name="nameMy" className={`${inputCls} font-burmese`} />
            </Field>
            <Field label="Name (Kachin)">
              <input name="nameKac" className={inputCls} />
            </Field>
            <Field label="Slug (optional)">
              <input name="slug" placeholder="auto from name" className={`${inputCls} font-mono`} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <Field label="Image">
              <input
                type="file"
                name="image"
                accept="image/*"
                className="block w-full text-sm text-ink/70 file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-crimson-600 file:px-4 file:py-2 file:text-xs file:font-medium file:text-cream hover:file:bg-crimson-700"
              />
            </Field>
            <Field label="Position">
              <input name="position" type="number" defaultValue={categories.length} className={`${inputCls} w-24`} />
            </Field>
            <button
              type="submit"
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-crimson-600 px-5 py-2.5 text-sm font-medium text-crimson-700 transition-colors hover:bg-crimson-50"
            >
              <Tags className="h-4 w-4" /> Add
            </button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
