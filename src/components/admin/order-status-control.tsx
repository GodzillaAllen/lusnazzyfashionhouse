"use client";

import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { updateOrderStatus } from "@/app/admin/(panel)/actions";
import type { OrderStatus } from "@prisma/client";

const FLOW: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function OrderStatusControl({
  orderId,
  current,
}: {
  orderId: string;
  current: OrderStatus;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <label htmlFor="status" className="text-sm font-medium text-ink/70">
        Status
      </label>
      <div className="relative">
        <select
          id="status"
          defaultValue={current}
          disabled={pending}
          onChange={(e) =>
            startTransition(() => updateOrderStatus(orderId, e.target.value as OrderStatus))
          }
          className="cursor-pointer rounded-xl border border-ink/15 bg-white px-4 py-2.5 pr-9 text-sm font-medium text-ink focus:border-crimson-500 focus:outline-none disabled:opacity-60"
        >
          {FLOW.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        {pending && (
          <Loader2 className="absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-crimson-600" />
        )}
      </div>
    </div>
  );
}
