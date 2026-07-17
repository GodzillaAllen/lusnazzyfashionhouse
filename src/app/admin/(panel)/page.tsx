import Link from "next/link";
import { AlertTriangle, Banknote, Package, ShoppingCart, Clock } from "lucide-react";
import { PageHeader, StatCard, Panel, StatusBadge } from "@/components/admin/ui";
import { prisma } from "@/lib/prisma";
import { getSettings } from "@/lib/settings";
import { formatMoney, toNumber } from "@/lib/money";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requireAccess("dashboard");
  const settings = await getSettings();
  const currency = settings.currency;

  const [orderCount, pendingCount, awaitingPayment, productCount, lowStock, revenueAgg, recentOrders] =
    await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { paymentStatus: "AWAITING_VERIFICATION" } }),
      prisma.product.count({ where: { status: "ACTIVE" } }),
      prisma.product.count({ where: { stock: { lte: 4 }, status: "ACTIVE" } }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { notIn: ["CANCELLED"] } },
      }),
      prisma.order.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: { _count: { select: { items: true } } },
      }),
    ]);

  const revenue = toNumber(revenueAgg._sum.total);

  return (
    <div className="p-6 lg:p-10">
      <PageHeader title="Dashboard" subtitle="Overview of your boutique" />

      {awaitingPayment > 0 && (
        <Link
          href="/admin/orders?status=PENDING"
          className="mb-6 flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-amber-800 transition-colors hover:bg-amber-100"
        >
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span className="text-sm font-medium">
            {awaitingPayment} payment{awaitingPayment === 1 ? "" : "s"} awaiting your verification — review the uploaded receipts.
          </span>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatMoney(revenue, currency)}
          hint="Excluding cancelled"
          icon={Banknote}
          tone="crimson"
        />
        <StatCard label="Orders" value={String(orderCount)} hint={`${pendingCount} pending`} icon={ShoppingCart} />
        <StatCard label="Active Products" value={String(productCount)} icon={Package} />
        <StatCard
          label="Low Stock"
          value={String(lowStock)}
          hint="≤ 4 in stock"
          icon={AlertTriangle}
          tone={lowStock > 0 ? "gold" : "default"}
        />
      </div>

      {/* Recent orders */}
      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink">Recent Orders</h2>
          <Link href="/admin/orders" className="text-sm font-medium text-crimson-700 hover:underline">
            View all
          </Link>
        </div>
        <Panel>
          {recentOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center text-ink/50">
              <Clock className="h-8 w-8 text-ink/20" />
              No orders yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/8 text-left text-xs uppercase tracking-wider text-ink/45">
                    <th className="px-5 py-3 font-medium">Order</th>
                    <th className="px-5 py-3 font-medium">Customer</th>
                    <th className="px-5 py-3 font-medium">Items</th>
                    <th className="px-5 py-3 font-medium">Total</th>
                    <th className="px-5 py-3 font-medium">Payment</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/6">
                  {recentOrders.map((o) => (
                    <tr key={o.id} className="transition-colors hover:bg-cream/60">
                      <td className="px-5 py-3">
                        <Link href={`/admin/orders/${o.id}`} className="font-mono font-medium text-crimson-700 hover:underline">
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-ink/80">{o.customerName}</td>
                      <td className="px-5 py-3 text-ink/60">{o._count.items}</td>
                      <td className="px-5 py-3 font-medium">{formatMoney(toNumber(o.total), currency)}</td>
                      <td className="px-5 py-3 text-ink/60">{o.paymentMethod === "COD" ? "COD" : "Transfer"}</td>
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
    </div>
  );
}
