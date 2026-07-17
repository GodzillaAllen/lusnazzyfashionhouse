import type { AdminRole } from "@prisma/client";

export type Section =
  | "dashboard"
  | "orders"
  | "products"
  | "categories"
  | "translations"
  | "settings"
  | "users";

// Which sections each role may access.
const MATRIX: Record<AdminRole, Section[]> = {
  OWNER: ["dashboard", "orders", "products", "categories", "translations", "settings", "users"],
  MANAGER: ["dashboard", "orders", "products", "categories", "translations"],
  STAFF: ["orders"],
};

export function canAccess(role: AdminRole | string | undefined, section: Section): boolean {
  if (!role) return false;
  const list = MATRIX[role as AdminRole];
  return !!list && list.includes(section);
}

/** Where a role should land after login (first section it can access). */
export function landingFor(role: AdminRole | string | undefined): string {
  return canAccess(role, "dashboard") ? "/admin" : "/admin/orders";
}

export const ROLE_LABELS: Record<AdminRole, string> = {
  OWNER: "Owner",
  MANAGER: "Manager",
  STAFF: "Staff",
};

export const ROLE_DESCRIPTIONS: Record<AdminRole, string> = {
  OWNER: "Full access, including settings and admin users",
  MANAGER: "Orders, products, categories and translations",
  STAFF: "Orders only — fulfilment and payment verification",
};
