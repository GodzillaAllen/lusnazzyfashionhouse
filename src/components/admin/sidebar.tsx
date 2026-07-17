"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Languages,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Tags,
  Users,
  X,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";
import { BrandLockup } from "@/components/brand/wordmark";
import { cn } from "@/lib/utils";
import { canAccess, ROLE_LABELS, type Section } from "@/lib/rbac";
import type { AdminRole } from "@prisma/client";

const NAV: { href: string; label: string; icon: typeof LayoutDashboard; section: Section; exact?: boolean }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, section: "dashboard", exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, section: "orders" },
  { href: "/admin/products", label: "Products", icon: Package, section: "products" },
  { href: "/admin/categories", label: "Categories", icon: Tags, section: "categories" },
  { href: "/admin/translations", label: "Translations", icon: Languages, section: "translations" },
  { href: "/admin/settings", label: "Settings", icon: Settings, section: "settings" },
  { href: "/admin/users", label: "Admin Users", icon: Users, section: "users" },
];

export function Sidebar({ name, role }: { name: string; role: AdminRole }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((item) => canAccess(role, item.section));

  const NavLinks = (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
              active
                ? "bg-crimson-600 text-cream"
                : "text-cream/60 hover:bg-cream/5 hover:text-cream",
            )}
          >
            <item.icon className="h-5 w-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-cream/10 bg-obsidian-900 px-4 py-3 lg:hidden">
        <BrandLockup tone="light" size="sm" />
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="cursor-pointer p-1 text-cream"
        >
          <Menu className="h-6 w-6" />
        </button>
      </div>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between bg-obsidian-900 p-5 lg:flex">
        <div>
          <Link href="/admin" className="mb-8 block px-2">
            <BrandLockup tone="light" size="sm" />
            <span className="mt-2 block text-[0.6rem] uppercase tracking-luxe text-cream/40">
              Admin Console
            </span>
          </Link>
          {NavLinks}
        </div>
        <SidebarFooter name={name} role={role} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-72 flex-col justify-between bg-obsidian-900 p-5">
            <div>
              <div className="mb-8 flex items-center justify-between">
                <BrandLockup tone="light" size="sm" />
                <button onClick={() => setOpen(false)} aria-label="Close" className="cursor-pointer text-cream">
                  <X className="h-6 w-6" />
                </button>
              </div>
              {NavLinks}
            </div>
            <SidebarFooter name={name} role={role} />
          </div>
        </div>
      )}
    </>
  );
}

function SidebarFooter({ name, role }: { name: string; role: AdminRole }) {
  return (
    <div className="border-t border-cream/10 pt-4">
      <p className="px-2 text-xs text-cream/40">Signed in as</p>
      <p className="px-2 text-sm font-medium text-cream/80">{name}</p>
      <p className="mb-3 px-2 text-xs text-gold-400">{ROLE_LABELS[role]}</p>
      <form action={logoutAction}>
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-cream/60 transition-colors hover:bg-crimson-600/20 hover:text-crimson-300"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </form>
    </div>
  );
}
