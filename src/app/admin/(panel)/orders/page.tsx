import Link from "next/link";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatMoney, toNumber } from "@/lib/money";
import { cn } from "@/lib/utils";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["ALL", "PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAccess("orders");
  const { status } = await searchParams;
  const settings = await getSettings();

  const where = status && status !== "ALL" ? { status: status as never } : {};
  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { items: true } } },
  });

  return (
    <div className="p-6 lg:p-10">
      <PageHeader title="Orders" subtitle={`${orders.length} order${orders.length === 1 ? "" : "s"}`} />

      {/* Status filter */}
      <div className="mb-6 flex flex-wrap gap-2">
        {STATUSES.map((s) => {
          const active = (status ?? "ALL") === s;
          return (
            <Link
              key={s}
              href={s === "ALL" ? "/admin/orders" : `/admin/orders?status=${s}`}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors",
                active
                  ? "border-crimson-600 bg-crimson-600 text-cream"
                  : "border-ink/15 text-ink/60 hover:border-crimson-500",
              )}
            >
              {s}
            </Link>
          );
        })}
      </div>

      <Panel>
        {orders.length === 0 ? (
          <p className="py-16 text-center text-ink/50">No orders found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink/8 text-left text-xs uppercase tracking-wider text-ink/45">
                  <th className="px-5 py-3 font-medium">Order</th>
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Items</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Payment</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {orders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-cream/60">
                    <td className="px-5 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-mono font-medium text-crimson-700 hover:underline">
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-ink/55">
                      {o.createdAt.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                    </td>
                    <td className="px-5 py-3 text-ink/80">
                      {o.customerName}
                      <span className="block text-xs text-ink/45">{o.phone}</span>
                    </td>
                    <td className="px-5 py-3 text-ink/60">{o._count.items}</td>
                    <td className="px-5 py-3 font-medium">{formatMoney(toNumber(o.total), settings.currency)}</td>
                    <td className="px-5 py-3">
                      <span className="mb-1 block text-ink/60">{o.paymentMethod === "COD" ? "COD" : "Transfer"}</span>
                      <StatusBadge status={o.paymentStatus} />
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={o.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
