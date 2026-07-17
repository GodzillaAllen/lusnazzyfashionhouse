import { prisma } from "./prisma";
import { toNumber } from "./money";
import { localizeField } from "./i18n/content";
import type { Locale } from "./i18n/config";
import type { Prisma } from "@prisma/client";

export type ProductCardDTO = {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  hoverImage: string | null;
  categoryName: string | null;
  inStock: boolean;
  featured: boolean;
};

export type MeasurementFieldDTO = { id: string; label: string; required: boolean };

export type ProductDetailDTO = ProductCardDTO & {
  id: string;
  description: string;
  story: string | null;
  material: string | null;
  care: string | null;
  origin: string | null;
  stock: number;
  images: { url: string; alt: string }[];
  sizes: string[];
  colors: string[];
  categorySlug: string | null;
  allowCustomSize: boolean;
  customSizeSurcharge: number;
  measurementFields: MeasurementFieldDTO[];
};

const cardInclude = {
  images: { orderBy: { position: "asc" } },
  category: true,
} satisfies Prisma.ProductInclude;

type ProductWithCard = Prisma.ProductGetPayload<{ include: typeof cardInclude }>;

function toCard(p: ProductWithCard, locale: Locale): ProductCardDTO {
  const images = p.images;
  return {
    slug: p.slug,
    name: localizeField(p, "name", locale),
    price: toNumber(p.price),
    compareAtPrice: p.compareAtPrice ? toNumber(p.compareAtPrice) : null,
    image: images[0]?.url ?? "/images/products/placeholder.svg",
    hoverImage: images[1]?.url ?? null,
    categoryName: p.category ? localizeField(p.category, "name", locale) : null,
    inStock: p.stock > 0,
    featured: p.featured,
  };
}

export async function getFeaturedProducts(locale: Locale, take = 4): Promise<ProductCardDTO[]> {
  const products = await prisma.product.findMany({
    where: { status: "ACTIVE", featured: true },
    include: cardInclude,
    orderBy: { createdAt: "desc" },
    take,
  });
  return products.map((p) => toCard(p, locale));
}

export type ShopFilters = {
  category?: string;
  sort?: "newest" | "price-asc" | "price-desc";
  search?: string;
};

export async function getShopProducts(locale: Locale, filters: ShopFilters): Promise<ProductCardDTO[]> {
  const orderBy: Prisma.ProductOrderByWithRelationInput =
    filters.sort === "price-asc"
      ? { price: "asc" }
      : filters.sort === "price-desc"
        ? { price: "desc" }
        : { createdAt: "desc" };

  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      ...(filters.category ? { category: { slug: filters.category } } : {}),
      ...(filters.search
        ? {
            OR: [
              { name: { contains: filters.search, mode: "insensitive" } },
              { nameMy: { contains: filters.search, mode: "insensitive" } },
              { nameKac: { contains: filters.search, mode: "insensitive" } },
              { description: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: cardInclude,
    orderBy,
  });
  return products.map((p) => toCard(p, locale));
}

export async function getProductDetail(slug: string, locale: Locale): Promise<ProductDetailDTO | null> {
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      ...cardInclude,
      variants: true,
      measurementFields: { orderBy: { position: "asc" } },
    },
  });
  if (!p || p.status !== "ACTIVE") return null;

  const sizes = Array.from(
    new Set(p.variants.map((v) => v.size).filter((s): s is string => !!s)),
  );
  const colors = Array.from(
    new Set(p.variants.map((v) => v.color).filter((c): c is string => !!c)),
  );

  return {
    ...toCard(p, locale),
    id: p.id,
    description: localizeField(p, "description", locale),
    story: p.story,
    material: p.material,
    care: p.care,
    origin: p.origin,
    stock: p.stock,
    images: p.images.map((img) => ({ url: img.url, alt: img.alt ?? localizeField(p, "name", locale) })),
    sizes,
    colors,
    categorySlug: p.category?.slug ?? null,
    allowCustomSize: p.allowCustomSize,
    customSizeSurcharge: toNumber(p.customSizeSurcharge),
    measurementFields: p.measurementFields.map((f) => ({
      id: f.id,
      label: localizeField(f, "label", locale),
      required: f.required,
    })),
  };
}

export async function getCategories(locale: Locale) {
  const cats = await prisma.category.findMany({
    include: { _count: { select: { products: { where: { status: "ACTIVE" } } } } },
    orderBy: { position: "asc" },
  });
  return cats.map((c) => ({
    slug: c.slug,
    name: localizeField(c, "name", locale),
    description: c.description,
    image: c.imageUrl ?? "/images/categories/placeholder.svg",
    count: c._count.products,
  }));
}

export async function getRelatedProducts(
  categorySlug: string | null,
  excludeSlug: string,
  locale: Locale,
  take = 4,
): Promise<ProductCardDTO[]> {
  const products = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      slug: { not: excludeSlug },
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    include: cardInclude,
    take,
    orderBy: { createdAt: "desc" },
  });
  return products.map((p) => toCard(p, locale));
}
