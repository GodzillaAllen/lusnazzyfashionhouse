"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession, hashPassword } from "@/lib/auth";
import { canAccess, landingFor, type Section } from "@/lib/rbac";
import { prisma } from "@/lib/prisma";
import { saveUpload } from "@/lib/uploads";
import { slugify } from "@/lib/utils";
import type { AdminRole, OrderStatus, PaymentStatus, ProductStatus } from "@prisma/client";

async function guard(section: Section) {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!canAccess(session.role, section)) redirect(landingFor(session.role));
  return session;
}

// ----------------------------- Orders -----------------------------

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  await guard("orders");
  await prisma.order.update({ where: { id: orderId }, data: { status } });
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

export async function updatePaymentStatus(orderId: string, paymentStatus: PaymentStatus) {
  await guard("orders");
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus } });
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");
  revalidatePath("/admin");
}

// ----------------------------- Products -----------------------------

export async function saveProduct(formData: FormData) {
  await guard("products");

  const id = (formData.get("id") as string) || null;
  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugInput ? slugify(slugInput) : slugify(name);

  const data = {
    name,
    slug,
    nameMy: (formData.get("nameMy") as string)?.trim() || null,
    nameKac: (formData.get("nameKac") as string)?.trim() || null,
    description: String(formData.get("description") ?? ""),
    descriptionMy: (formData.get("descriptionMy") as string)?.trim() || null,
    descriptionKac: (formData.get("descriptionKac") as string)?.trim() || null,
    story: (formData.get("story") as string)?.trim() || null,
    material: (formData.get("material") as string)?.trim() || null,
    care: (formData.get("care") as string)?.trim() || null,
    origin: (formData.get("origin") as string)?.trim() || null,
    price: Number(formData.get("price") ?? 0),
    compareAtPrice: formData.get("compareAtPrice") ? Number(formData.get("compareAtPrice")) : null,
    stock: Number(formData.get("stock") ?? 0),
    status: (formData.get("status") as ProductStatus) || "ACTIVE",
    featured: formData.get("featured") === "on",
    allowCustomSize: formData.get("allowCustomSize") === "on",
    customSizeSurcharge: formData.get("customSizeSurcharge")
      ? Number(formData.get("customSizeSurcharge"))
      : 0,
    categoryId: (formData.get("categoryId") as string) || null,
  };

  // Measurement field definitions arrive as a JSON array in a hidden input.
  let measurementFields: { label: string; required: boolean }[] = [];
  try {
    const raw = formData.get("measurementFields");
    if (typeof raw === "string" && raw.trim()) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        measurementFields = parsed
          .filter((f) => f && typeof f.label === "string" && f.label.trim())
          .map((f) => ({ label: String(f.label).trim(), required: !!f.required }));
      }
    }
  } catch {
    measurementFields = [];
  }

  // Collect newly uploaded images
  const files = formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  const uploadedUrls: string[] = [];
  for (const file of files) {
    const res = await saveUpload(file, "product");
    if ("url" in res) uploadedUrls.push(res.url);
  }

  let productId = id;
  if (id) {
    await prisma.product.update({ where: { id }, data });
  } else {
    const created = await prisma.product.create({ data });
    productId = created.id;
  }

  if (productId && uploadedUrls.length) {
    const existingCount = await prisma.productImage.count({ where: { productId } });
    await prisma.productImage.createMany({
      data: uploadedUrls.map((url, i) => ({
        productId: productId!,
        url,
        alt: name,
        position: existingCount + i,
      })),
    });
  }

  // Sync measurement field definitions (replace strategy)
  if (productId) {
    await prisma.measurementField.deleteMany({ where: { productId } });
    if (data.allowCustomSize && measurementFields.length) {
      await prisma.measurementField.createMany({
        data: measurementFields.map((f, i) => ({
          productId: productId!,
          label: f.label,
          required: f.required,
          position: i,
        })),
      });
    }
  }

  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function deleteProductImage(imageId: string, productId: string) {
  await guard("products");
  await prisma.productImage.delete({ where: { id: imageId } });
  revalidatePath(`/admin/products/${productId}`);
}

export async function deleteProduct(id: string) {
  await guard("products");
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/products");
}

// ----------------------------- Categories -----------------------------

export async function saveCategory(formData: FormData) {
  await guard("categories");

  const id = (formData.get("id") as string) || null;
  const name = String(formData.get("name") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const slug = slugInput ? slugify(slugInput) : slugify(name);

  if (!name) return;

  const data = {
    name,
    slug,
    nameMy: (formData.get("nameMy") as string)?.trim() || null,
    nameKac: (formData.get("nameKac") as string)?.trim() || null,
    description: (formData.get("description") as string)?.trim() || null,
    position: Number(formData.get("position") ?? 0),
  };

  let imageUrl: string | undefined;
  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const res = await saveUpload(file, "category");
    if ("url" in res) imageUrl = res.url;
  }

  if (id) {
    await prisma.category.update({
      where: { id },
      data: { ...data, ...(imageUrl ? { imageUrl } : {}) },
    });
  } else {
    await prisma.category.create({ data: { ...data, imageUrl: imageUrl ?? null } });
  }

  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
}

export async function deleteCategory(id: string) {
  await guard("categories");
  // Products keep existing but lose their category (schema onDelete: SetNull)
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/", "layout");
}

// ----------------------------- Translations -----------------------------

export async function saveTranslations(formData: FormData) {
  await guard("translations");
  const updates: { id: string; value: string }[] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("t_")) {
      updates.push({ id: key.slice(2), value: String(value) });
    }
  }
  await prisma.$transaction(
    updates.map((u) => prisma.translation.update({ where: { id: u.id }, data: { value: u.value } })),
  );
  revalidatePath("/admin/translations");
  // Storefront pages read translations dynamically; revalidate root
  revalidatePath("/", "layout");
}

// ----------------------------- Settings -----------------------------

export async function saveSettings(formData: FormData) {
  await guard("settings");
  const keys = [
    "currency",
    "measurementUnit",
    "shippingFee",
    "freeShippingThreshold",
    "contactPhone",
    "contactEmail",
    "contactAddress",
    "facebookUrl",
    "instagramUrl",
    "announcement",
  ];
  await prisma.$transaction(
    keys.map((key) => {
      const value = String(formData.get(key) ?? "");
      return prisma.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
    }),
  );
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
}

export async function saveBank(formData: FormData) {
  await guard("settings");
  const id = (formData.get("id") as string) || null;
  const data = {
    bankName: String(formData.get("bankName") ?? ""),
    accountName: String(formData.get("accountName") ?? ""),
    accountNumber: String(formData.get("accountNumber") ?? ""),
    note: (formData.get("note") as string)?.trim() || null,
    position: Number(formData.get("position") ?? 0),
  };
  if (id) {
    await prisma.bankAccount.update({ where: { id }, data });
  } else {
    await prisma.bankAccount.create({ data });
  }
  revalidatePath("/admin/settings");
}

export async function deleteBank(id: string) {
  await guard("settings");
  await prisma.bankAccount.delete({ where: { id } });
  revalidatePath("/admin/settings");
}

// ----------------------------- Admin users -----------------------------

async function activeOwnerCount(excludeId?: string) {
  return prisma.adminUser.count({
    where: { role: "OWNER", active: true, ...(excludeId ? { id: { not: excludeId } } : {}) },
  });
}

export type UserActionResult = { error?: string; ok?: boolean };

export async function saveAdminUser(_prev: UserActionResult | undefined, formData: FormData): Promise<UserActionResult> {
  await guard("users");

  const id = (formData.get("id") as string) || null;
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const role = (formData.get("role") as AdminRole) || "STAFF";
  const password = String(formData.get("password") ?? "");
  const active = formData.get("active") === "on";

  if (!name || !email) return { error: "Name and email are required." };

  // Prevent locking out the last owner (demotion or deactivation)
  if (id) {
    const target = await prisma.adminUser.findUnique({ where: { id } });
    if (target?.role === "OWNER" && (role !== "OWNER" || !active)) {
      if ((await activeOwnerCount(id)) === 0) {
        return { error: "You cannot remove the last active Owner." };
      }
    }
  }

  try {
    if (id) {
      await prisma.adminUser.update({
        where: { id },
        data: {
          name,
          email,
          role,
          active,
          ...(password ? { passwordHash: await hashPassword(password) } : {}),
        },
      });
    } else {
      if (password.length < 8) return { error: "New users need a password of at least 8 characters." };
      await prisma.adminUser.create({
        data: { name, email, role, active, passwordHash: await hashPassword(password) },
      });
    }
  } catch {
    return { error: "That email is already in use." };
  }

  revalidatePath("/admin/users");
  return { ok: true };
}

export async function deleteAdminUser(id: string) {
  const session = await guard("users");
  if (session.sub === id) return; // cannot delete yourself
  const target = await prisma.adminUser.findUnique({ where: { id } });
  if (target?.role === "OWNER" && (await activeOwnerCount(id)) === 0) return; // keep one owner
  await prisma.adminUser.delete({ where: { id } });
  revalidatePath("/admin/users");
}
