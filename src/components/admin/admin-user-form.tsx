"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2 } from "lucide-react";
import { saveAdminUser, type UserActionResult } from "@/app/admin/(panel)/actions";
import { ROLE_LABELS } from "@/lib/rbac";
import type { AdminRole } from "@prisma/client";

const inputCls =
  "w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/20";

const ROLES: AdminRole[] = ["OWNER", "MANAGER", "STAFF"];

type UserData = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
};

function Submit({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-crimson-600 px-5 py-2 text-sm font-medium text-cream transition-colors hover:bg-crimson-700 disabled:opacity-60"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {isNew ? "Add User" : "Save"}
    </button>
  );
}

export function AdminUserForm({
  user,
  isSelf = false,
  extra,
}: {
  user?: UserData | null;
  isSelf?: boolean;
  extra?: React.ReactNode;
}) {
  const [state, action] = useActionState<UserActionResult | undefined, FormData>(saveAdminUser, undefined);
  const isNew = !user;

  return (
    <form action={action} className="grid gap-3 lg:grid-cols-[1.2fr_1.5fr_1fr_1.2fr_auto] lg:items-end">
      {user && <input type="hidden" name="id" value={user.id} />}

      <label className="block">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/55">Name</span>
        <input name="name" defaultValue={user?.name ?? ""} required placeholder="Full name" className={inputCls} />
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/55">Email</span>
        <input name="email" type="email" defaultValue={user?.email ?? ""} required placeholder="name@shop.com" className={inputCls} />
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/55">Role</span>
        <select name="role" defaultValue={user?.role ?? "STAFF"} disabled={isSelf} className={inputCls}>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-ink/55">
          {isNew ? "Password" : "New password"}
        </span>
        <input
          name="password"
          type="password"
          required={isNew}
          placeholder={isNew ? "min 8 chars" : "leave blank to keep"}
          autoComplete="new-password"
          className={inputCls}
        />
      </label>

      <div className="flex items-center gap-2">
        {!isNew && (
          <label className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-xs text-ink/60">
            <input type="checkbox" name="active" defaultChecked={user?.active} disabled={isSelf} className="h-4 w-4 accent-crimson-600" />
            Active
          </label>
        )}
        <Submit isNew={isNew} />
        {extra}
      </div>

      {state?.error && (
        <p className="rounded-lg bg-crimson-50 px-3 py-2 text-xs text-crimson-700 lg:col-span-5">{state.error}</p>
      )}
      {state?.ok && (
        <p className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700 lg:col-span-5">
          <Check className="h-3.5 w-3.5" /> Saved.
        </p>
      )}
    </form>
  );
}
