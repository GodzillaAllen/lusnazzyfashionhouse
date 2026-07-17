"use client";

import { useTransition } from "react";
import { Check, Loader2, X } from "lucide-react";
import { updatePaymentStatus } from "@/app/admin/(panel)/actions";
import type { PaymentStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

const TONE: Record<string, string> = {
  UNPAID: "bg-slate-100 text-slate-600",
  AWAITING_VERIFICATION: "bg-amber-100 text-amber-700",
  VERIFIED: "bg-emerald-100 text-emerald-700",
  REJECTED: "bg-rose-100 text-rose-700",
};

const LABEL: Record<string, string> = {
  UNPAID: "Unpaid",
  AWAITING_VERIFICATION: "Awaiting verification",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
};

export function PaymentStatusControl({
  orderId,
  current,
  isBankTransfer,
}: {
  orderId: string;
  current: PaymentStatus;
  isBankTransfer: boolean;
}) {
  const [pending, startTransition] = useTransition();

  function set(status: PaymentStatus) {
    startTransition(() => updatePaymentStatus(orderId, status));
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-ink/55">Payment status</span>
        <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", TONE[current])}>
          {pending && <Loader2 className="h-3 w-3 animate-spin" />}
          {LABEL[current]}
        </span>
      </div>

      {isBankTransfer && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => set("VERIFIED")}
            disabled={pending || current === "VERIFIED"}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-medium text-cream transition-colors hover:bg-emerald-700 disabled:opacity-40"
          >
            <Check className="h-3.5 w-3.5" /> Confirm Payment
          </button>
          <button
            type="button"
            onClick={() => set("REJECTED")}
            disabled={pending || current === "REJECTED"}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-300 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-40"
          >
            <X className="h-3.5 w-3.5" /> Reject
          </button>
        </div>
      )}
      {!isBankTransfer && (
        <button
          type="button"
          onClick={() => set(current === "VERIFIED" ? "UNPAID" : "VERIFIED")}
          disabled={pending}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-ink/15 px-3 py-2 text-xs font-medium text-ink/70 transition-colors hover:border-emerald-500 hover:text-emerald-700 disabled:opacity-40"
        >
          {current === "VERIFIED" ? "Mark as Unpaid" : "Mark Paid (collected)"}
        </button>
      )}
    </div>
  );
}
