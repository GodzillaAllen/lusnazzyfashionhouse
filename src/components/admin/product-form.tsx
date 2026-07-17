import Image from "next/image";
import { saveProduct, deleteProductImage } from "@/app/admin/(panel)/actions";
import { DeleteButton } from "./delete-button";
import { CustomSizeEditor } from "./custom-size-editor";
import { toNumber } from "@/lib/money";
import type { Prisma } from "@prisma/client";

type ProductWithImages = Prisma.ProductGetPayload<{
  include: { images: true; measurementFields: true };
}>;
type Category = { id: string; name: string };

function Labeled({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink/80">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/45">{hint}</span>}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/20";

export function ProductForm({
  product,
  categories,
}: {
  product: ProductWithImages | null;
  categories: Category[];
}) {
  const p = product;

  return (
    <form action={saveProduct} className="space-y-8">
      {p && <input type="hidden" name="id" value={p.id} />}

      {/* Names */}
      <section className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft">
        <h2 className="mb-5 font-display text-xl font-semibold text-ink">Names</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Labeled label="Name (English) *">
            <input name="name" required defaultValue={p?.name ?? ""} className={inputCls} />
          </Labeled>
          <Labeled label="Slug" hint="Leave blank to auto-generate from name">
            <input name="slug" defaultValue={p?.slug ?? ""} className={inputCls} />
          </Labeled>
          <Labeled label="Name (Burmese)">
            <input name="nameMy" defaultValue={p?.nameMy ?? ""} className={`${inputCls} font-burmese`} />
          </Labeled>
          <Labeled label="Name (Kachin / Jinghpaw)">
            <input name="nameKac" defaultValue={p?.nameKac ?? ""} className={inputCls} />
          </Labeled>
        </div>
      </section>

      {/* Descriptions */}
      <section className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft">
        <h2 className="mb-5 font-display text-xl font-semibold text-ink">Descriptions</h2>
        <div className="space-y-5">
          <Labeled label="Description (English) *">
            <textarea name="description" required rows={3} defaultValue={p?.description ?? ""} className={`${inputCls} resize-none`} />
          </Labeled>
          <div className="grid gap-5 sm:grid-cols-2">
            <Labeled label="Description (Burmese)">
              <textarea name="descriptionMy" rows={3} defaultValue={p?.descriptionMy ?? ""} className={`${inputCls} resize-none font-burmese`} />
            </Labeled>
            <Labeled label="Description (Kachin)">
              <textarea name="descriptionKac" rows={3} defaultValue={p?.descriptionKac ?? ""} className={`${inputCls} resize-none`} />
            </Labeled>
          </div>
          <Labeled label="Heritage Story">
            <textarea name="story" rows={2} defaultValue={p?.story ?? ""} className={`${inputCls} resize-none`} />
          </Labeled>
        </div>
      </section>

      {/* Pricing & inventory */}
      <section className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft">
        <h2 className="mb-5 font-display text-xl font-semibold text-ink">Pricing & Inventory</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Labeled label="Price *" hint="In your store currency">
            <input name="price" type="number" min="0" step="any" required defaultValue={p ? toNumber(p.price) : ""} className={inputCls} />
          </Labeled>
          <Labeled label="Compare-at Price" hint="For showing a sale">
            <input name="compareAtPrice" type="number" min="0" step="any" defaultValue={p?.compareAtPrice ? toNumber(p.compareAtPrice) : ""} className={inputCls} />
          </Labeled>
          <Labeled label="Stock *">
            <input name="stock" type="number" min="0" required defaultValue={p?.stock ?? 0} className={inputCls} />
          </Labeled>
          <Labeled label="Category">
            <select name="categoryId" defaultValue={p?.categoryId ?? ""} className={inputCls}>
              <option value="">— None —</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Labeled>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-3">
          <Labeled label="Material">
            <input name="material" defaultValue={p?.material ?? ""} className={inputCls} />
          </Labeled>
          <Labeled label="Care">
            <input name="care" defaultValue={p?.care ?? ""} className={inputCls} />
          </Labeled>
          <Labeled label="Origin">
            <input name="origin" defaultValue={p?.origin ?? "Kachin State, Myanmar"} className={inputCls} />
          </Labeled>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-6">
          <Labeled label="Status">
            <select name="status" defaultValue={p?.status ?? "ACTIVE"} className={inputCls}>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </Labeled>
          <label className="mt-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink/80">
            <input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} className="h-4 w-4 accent-crimson-600" />
            Featured on homepage
          </label>
        </div>
      </section>

      {/* Custom size / made-to-measure */}
      <CustomSizeEditor
        initialAllow={p?.allowCustomSize ?? false}
        initialSurcharge={p ? toNumber(p.customSizeSurcharge) : 0}
        initialFields={(p?.measurementFields ?? []).map((f) => ({ label: f.label, required: f.required }))}
      />

      {/* Images */}
      <section className="rounded-2xl border border-ink/8 bg-white p-6 shadow-soft">
        <h2 className="mb-5 font-display text-xl font-semibold text-ink">Images</h2>
        {p && p.images.length > 0 && (
          <div className="mb-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
            {p.images.map((img) => (
              <div key={img.id} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-parchment">
                <Image src={img.url} alt={img.alt ?? ""} fill sizes="120px" className="object-cover" />
                <div className="absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <DeleteButton action={deleteProductImage.bind(null, img.id, p.id)} label="" confirmText="Remove this image?" />
                </div>
              </div>
            ))}
          </div>
        )}
        <Labeled label="Add images" hint="JPG, PNG or WebP · up to 8MB each · multiple allowed">
          <input
            type="file"
            name="images"
            accept="image/*"
            multiple
            className="block w-full text-sm text-ink/70 file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-crimson-600 file:px-5 file:py-2.5 file:text-sm file:font-medium file:text-cream hover:file:bg-crimson-700"
          />
        </Labeled>
      </section>

      <div className="flex justify-end gap-3">
        <button
          type="submit"
          className="cursor-pointer rounded-full bg-crimson-600 px-8 py-3 text-sm font-medium uppercase tracking-wider text-cream transition-colors hover:bg-crimson-700"
        >
          {p ? "Save Changes" : "Create Product"}
        </button>
      </div>
    </form>
  );
}
