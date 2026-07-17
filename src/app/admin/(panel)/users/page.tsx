import { Plus, ShieldCheck } from "lucide-react";
import { PageHeader, Panel } from "@/components/admin/ui";
import { AdminUserForm } from "@/components/admin/admin-user-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { deleteAdminUser } from "../actions";
import { prisma } from "@/lib/prisma";
import { requireAccess } from "@/lib/auth";
import { ROLE_DESCRIPTIONS, ROLE_LABELS } from "@/lib/rbac";
import type { AdminRole } from "@prisma/client";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const session = await requireAccess("users");
  const users = await prisma.adminUser.findMany({ orderBy: [{ role: "asc" }, { createdAt: "asc" }] });

  return (
    <div className="p-6 lg:p-10">
      <PageHeader title="Admin Users" subtitle="Who can access this console, and what they can do." />

      {/* Role legend */}
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {(["OWNER", "MANAGER", "STAFF"] as AdminRole[]).map((r) => (
          <div key={r} className="rounded-2xl border border-ink/8 bg-white p-4 shadow-soft">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-crimson-600" />
              <p className="font-medium text-ink">{ROLE_LABELS[r]}</p>
            </div>
            <p className="mt-1 text-xs text-ink/55">{ROLE_DESCRIPTIONS[r]}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {users.map((u) => {
          const isSelf = u.id === session.sub;
          return (
            <Panel key={u.id} className="p-4">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-xs font-medium uppercase tracking-wide text-gold-600">{ROLE_LABELS[u.role]}</span>
                {!u.active && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[0.65rem] text-slate-600">Inactive</span>}
                {isSelf && <span className="rounded-full bg-crimson-100 px-2 py-0.5 text-[0.65rem] text-crimson-700">You</span>}
              </div>
              <AdminUserForm
                user={{ id: u.id, name: u.name, email: u.email, role: u.role, active: u.active }}
                isSelf={isSelf}
                extra={
                  !isSelf ? (
                    <DeleteButton action={deleteAdminUser.bind(null, u.id)} label="" confirmText={`Remove ${u.name}?`} />
                  ) : undefined
                }
              />
            </Panel>
          );
        })}
      </div>

      {/* Add */}
      <Panel className="mt-6 border-dashed p-5">
        <h3 className="mb-4 flex items-center gap-2 font-medium text-ink">
          <Plus className="h-4 w-4 text-crimson-600" /> Add Admin User
        </h3>
        <AdminUserForm user={null} />
      </Panel>
    </div>
  );
}
