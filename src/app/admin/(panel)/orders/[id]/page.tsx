import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Mail, FileText, StickyNote } from "lucide-react";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";
import { OrderStatusControl } from "@/components/admin/order-status-control";
import { PaymentStatusControl } from "@/components/admin/payment-status-control";
import { Ruler } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatMoney, toNumber, type CurrencyCode } from "@/lib/money";
import { requireAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("orders");
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();

  const currency = order.currency as CurrencyCode;

  return (
    <div className="p-6 lg:p-10">
      <Link
        href="/admin/orders"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-ink/55 hover:text-crimson-700"
      >
        <ArrowLeft className="h-4 w-4" /> All orders
      </Link>

      <PageHeader
        title={order.orderNumber}
        subtitle={order.createdAt.toLocaleString("en-GB", { dateStyle: "long", timeStyle: "short" })}
        action={
          <div className="flex items-center gap-4">
            <StatusBadge status={order.status} />
            <OrderStatusControl orderId={order.id} current={order.status} />
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Items */}
        <Panel>
          <div className="border-b border-ink/8 px-6 py-4">
            <h2 className="font-display text-xl font-semibold text-ink">Items</h2>
          </div>
          <ul className="divide-y divide-ink/8">
            {order.items.map((i) => (
              <li key={i.id} className="flex items-center gap-4 px-6 py-4">
                {i.imageSnapshot && (
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-parchment">
                    <Image src={i.imageSnapshot} alt={i.nameSnapshot} fill sizes="56px" className="object-cover" />
                  </div>
                )}
                <div className="flex-1">
                  <p className="font-medium text-ink">{i.nameSnapshot}</p>
                  {i.variantLabel && <p className="text-xs text-ink/45">{i.variantLabel}</p>}
                  <p className="text-xs text-ink/45">
                    {formatMoney(toNumber(i.unitPrice), currency)} × {i.quantity}
                  </p>
                  {i.isCustom && i.measurements && (
                    <div className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 rounded-lg bg-gold-200/30 px-2 py-1">
                      <Ruler className="h-3 w-3 text-gold-600" />
                      {Object.entries(i.measurements as Record<string, string>).map(([k, v]) => (
                        <span key={k} className="text-[0.7rem] text-ink/70">
                          <span className="font-medium">{k}</span> {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <span className="font-medium">{formatMoney(toNumber(i.lineTotal), currency)}</span>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-ink/10 px-6 py-5 text-sm">
            <div className="flex justify-between">
              <dt className="text-ink/55">Subtotal</dt>
              <dd>{formatMoney(toNumber(order.subtotal), currency)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-ink/55">Shipping</dt>
              <dd>{formatMoney(toNumber(order.shippingFee), currency)}</dd>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-semibold">
              <dt>Total</dt>
              <dd className="text-crimson-700">{formatMoney(toNumber(order.total), currency)}</dd>
            </div>
          </dl>
        </Panel>

        {/* Customer + payment */}
        <div className="space-y-6">
          <Panel>
            <div className="border-b border-ink/8 px-6 py-4">
              <h2 className="font-display text-xl font-semibold text-ink">Customer</h2>
            </div>
            <div className="space-y-3 px-6 py-5 text-sm">
              <p className="font-medium text-ink">{order.customerName}</p>
              <p className="flex items-center gap-2 text-ink/70">
                <Phone className="h-4 w-4 text-ink/40" /> {order.phone}
              </p>
              {order.email && (
                <p className="flex items-center gap-2 text-ink/70">
                  <Mail className="h-4 w-4 text-ink/40" /> {order.email}
                </p>
              )}
              <p className="flex items-start gap-2 text-ink/70">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" />
                <span>
                  {order.addressLine}, {order.city}
                  {order.region ? `, ${order.region}` : ""}
                </span>
              </p>
              {order.notes && (
                <p className="flex items-start gap-2 rounded-lg bg-cream px-3 py-2 text-ink/70">
                  <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-ink/40" /> {order.notes}
                </p>
              )}
            </div>
          </Panel>

          <Panel>
            <div className="border-b border-ink/8 px-6 py-4">
              <h2 className="font-display text-xl font-semibold text-ink">Payment</h2>
            </div>
            <div className="space-y-3 px-6 py-5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink/55">Method</span>
                <span className="font-medium">
                  {order.paymentMethod === "COD" ? "Cash on Delivery" : "Bank Transfer"}
                </span>
              </div>
              {order.bankRef && (
                <div className="flex justify-between gap-3">
                  <span className="shrink-0 text-ink/55">Paid to</span>
                  <span className="text-right text-ink/80">{order.bankRef}</span>
                </div>
              )}
              <div className="border-t border-ink/8 pt-3">
                <PaymentStatusControl
                  orderId={order.id}
                  current={order.paymentStatus}
                  isBankTransfer={order.paymentMethod === "BANK_TRANSFER"}
                />
              </div>
              {order.paymentSlipUrl ? (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-ink/55">
                    <FileText className="h-4 w-4" /> Payment receipt
                  </p>
                  <a href={order.paymentSlipUrl} target="_blank" rel="noopener noreferrer">
                    <div className="relative aspect-[3/4] max-h-80 overflow-hidden rounded-xl border border-ink/10 bg-parchment">
                      <Image src={order.paymentSlipUrl} alt="Payment receipt" fill className="object-contain" />
                    </div>
                  </a>
                </div>
              ) : order.paymentMethod === "BANK_TRANSFER" ? (
                <p className="text-amber-600">No receipt uploaded.</p>
              ) : null}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
