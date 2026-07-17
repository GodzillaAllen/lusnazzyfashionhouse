"use client";

import { useFormStatus } from "react-dom";
import { Loader2, Save } from "lucide-react";

export function SaveBar({ label = "Save Changes" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <div className="sticky bottom-0 z-10 -mx-6 mt-6 flex justify-end border-t border-ink/10 bg-cream/90 px-6 py-4 backdrop-blur lg:-mx-10 lg:px-10">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-crimson-600 px-8 py-3 text-sm font-medium uppercase tracking-wider text-cream transition-colors hover:bg-crimson-700 disabled:opacity-60"
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
        {label}
      </button>
    </div>
  );
}
