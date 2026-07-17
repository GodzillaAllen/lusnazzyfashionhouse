import Link from "next/link";
import { cn } from "@/lib/utils";

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink/55">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
  tone?: "default" | "crimson" | "gold" | "emerald";
}) {
  const tones = {
    default: "bg-white text-ink",
    crimson: "bg-crimson-600 text-cream",
    gold: "bg-gold-400 text-obsidian-900",
    emerald: "bg-emerald-600 text-cream",
  };
  const iconTones = {
    default: "bg-ink/5 text-crimson-600",
    crimson: "bg-cream/20 text-cream",
    gold: "bg-obsidian-900/10 text-obsidian-900",
    emerald: "bg-cream/20 text-cream",
  };
  return (
    <div className={cn("rounded-2xl border border-ink/8 p-5 shadow-soft", tones[tone])}>
      <div className="flex items-start justify-between">
        <div>
          <p className={cn("text-xs uppercase tracking-wider", tone === "default" ? "text-ink/50" : "opacity-80")}>
            {label}
          </p>
          <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
          {hint && <p className={cn("mt-1 text-xs", tone === "default" ? "text-ink/45" : "opacity-75")}>{hint}</p>}
        </div>
        <span className={cn("flex h-11 w-11 items-center justify-center rounded-xl", iconTones[tone])}>
          <Icon className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}

const STATUS_TONES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  PROCESSING: "bg-indigo-100 text-indigo-700",
  SHIPPED: "bg-violet-100 text-violet-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-rose-100 text-rose-700",
  ACTIVE: "bg-emerald-100 text-emerald-700",
  DRAFT: "bg-slate-100 text-slate-600",
  ARCHIVED: "bg-slate-200 text-slate-500",
  // Payment statuses
  UNPAID: "bg-slate-100 text-slate-600",
  AWAITING_VERIFICATION: "bg-amber-100 text-amber-700",
  VERIFIED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-rose-100 text-rose-700",
};

const STATUS_LABELS: Record<string, string> = {
  AWAITING_VERIFICATION: "Awaiting",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium uppercase tracking-wide",
        STATUS_TONES[status] ?? "bg-slate-100 text-slate-600",
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export function Panel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-soft", className)}>
      {children}
    </div>
  );
}

export function AdminLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-medium text-crimson-700 hover:text-crimson-800 hover:underline">
      {children}
    </Link>
  );
}
