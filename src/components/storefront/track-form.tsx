"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, Check, CircleDot, Clock, Loader2, Search, XCircle } from "lucide-react";
import { lookupOrder, type TrackResult } from "@/app/[locale]/track/actions";
import { useT } from "@/components/providers/i18n-provider";
import { formatMoney, type CurrencyCode } from "@/lib/money";
import { cn } from "@/lib/utils";

const FLOW = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED"] as const;

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full cursor-pointer">
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
      {label}
    </button>
  );
}

const PAYMENT_TONE: Record<string, string> = {
  UNPAID: "bg-slate-100 text-slate-600",
  AWAITING_VERIFICATION: "bg-amber-100 text-amber-700",
  VERIFIED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-rose-100 text-rose-700",
};

export function TrackForm({ currency }: { currency: CurrencyCode }) {
  const t = useT();
  const [state, formAction] = useActionState<TrackResult | undefined, FormData>(lookupOrder, undefined);

  const cur = (state?.ok ? (state.currency as CurrencyCode) : currency) ?? currency;

  return (
    <div className="space-y-8">
      <form action={formAction} className="card-luxe space-y-4 p-6">
        <div>
          <label htmlFor="orderNumber" className="label-luxe">
            {t("track.order_number")}
          </label>
          <input id="orderNumber" name="orderNumber" required placeholder="LS-XXXX-XXXX" className="input-luxe font-mono" />
        </div>
        <div>
          <label htmlFor="phone" className="label-luxe">
            {t("track.phone")}
          </label>
          <input id="phone" name="phone" required placeholder="09…" className="input-luxe" />
        </div>
        <SubmitButton label={t("track.lookup")} />

        {state && !state.ok && (
          <p className="flex items-center gap-2 rounded-lg bg-crimson-50 px-3 py-2 text-sm text-crimson-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {state.error === "ratelimited" ? t("track.rate_limited") : t("track.not_found")}
          </p>
        )}
      </form>

      {state?.ok && (
        <div className="card-luxe overflow-hidden p-0">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 bg-crimson-50/40 px-6 py-4">
            <div>
              <p className="text-xs uppercase tracking-luxe text-ink/45">{t("order.order_number")}</p>
              <p className="font-mono text-lg font-semibold text-crimson-700">{state.orderNumber}</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-luxe text-ink/45">{t("track.payment")}</p>
              <span className={cn("mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium", PAYMENT_TONE[state.paymentStatus])}>
                {t(`payment.${state.paymentStatus}`)}
              </span>
            </div>
          </div>

          {/* Timeline */}
          <div className="px-6 py-6">
            <p className="mb-4 text-sm font-medium text-ink/70">{t("track.fulfilment")}</p>
            {state.status === "CANCELLED" ? (
              <div className="flex items-center gap-2 text-crimson-700">
                <XCircle className="h-5 w-5" />
                {t("status.CANCELLED")}
              </div>
            ) : (
              <ol className="space-y-0">
                {FLOW.map((step, idx) => {
                  const currentIdx = FLOW.indexOf(state.status as (typeof FLOW)[number]);
                  const done = idx < currentIdx;
                  const active = idx === currentIdx;
                  return (
                    <li key={step} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <span
                          className={cn(
                            "flex h-7 w-7 items-center justify-center rounded-full border-2",
                            done && "border-emerald-500 bg-emerald-500 text-cream",
                            active && "border-crimson-600 bg-crimson-600 text-cream",
                            !done && !active && "border-ink/20 text-ink/30",
                          )}
                        >
                          {done ? <Check className="h-4 w-4" /> : active ? <CircleDot className="h-4 w-4" /> : <Clock className="h-3.5 w-3.5" />}
                        </span>
                        {idx < FLOW.length - 1 && (
                          <span className={cn("my-1 w-0.5 flex-1 self-stretch", idx < currentIdx ? "bg-emerald-400" : "bg-ink/15")} style={{ minHeight: "1.5rem" }} />
                        )}
                      </div>
                      <div className="pb-4 pt-0.5">
                        <p className={cn("text-sm font-medium", active ? "text-crimson-700" : done ? "text-ink" : "text-ink/40")}>
                          {t(`status.${step}`)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Items */}
          <ul className="divide-y divide-ink/8 border-t border-ink/10 px-6">
            {state.items.map((i, idx) => (
              <li key={idx} className="flex items-start justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-ink">
                    {i.name} <span className="text-ink/40">× {i.quantity}</span>
                  </p>
                  {i.variantLabel && <p className="text-xs text-ink/45">{i.variantLabel}</p>}
                  {i.isCustom && i.measurements && (
                    <p className="text-[0.65rem] text-gold-600">
                      {Object.entries(i.measurements).map(([k, v]) => `${k} ${v}`).join(" · ")}
                    </p>
                  )}
                </div>
                <span className="text-sm font-medium">{formatMoney(i.lineTotal, cur)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-ink/10 px-6 py-4">
            <span className="font-medium text-ink">{t("cart.total")}</span>
            <span className="font-display text-2xl font-semibold text-crimson-700">{formatMoney(state.total, cur)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
