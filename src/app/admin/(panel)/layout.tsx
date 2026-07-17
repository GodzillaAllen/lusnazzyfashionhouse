import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Sidebar } from "@/components/admin/sidebar";
import type { AdminRole } from "@prisma/client";

// The root layout's title template already appends the brand name.
export const metadata = { title: "Admin" };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  return (
    <div className="flex min-h-screen flex-col bg-cream lg:flex-row">
      <Sidebar name={session.name} role={session.role as AdminRole} />
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
