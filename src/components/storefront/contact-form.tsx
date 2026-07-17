"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactForm({
  labels,
}: {
  labels: { name: string; email: string; phone: string; message: string; submit: string };
}) {
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        <p className="font-display text-2xl text-ink">Thank you</p>
        <p className="text-ink/60">We&apos;ll be in touch soon.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSent(true);
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label-luxe" htmlFor="c-name">
            {labels.name}
          </label>
          <input id="c-name" name="name" required className="input-luxe" />
        </div>
        <div>
          <label className="label-luxe" htmlFor="c-phone">
            {labels.phone}
          </label>
          <input id="c-phone" name="phone" className="input-luxe" />
        </div>
      </div>
      <div>
        <label className="label-luxe" htmlFor="c-email">
          {labels.email}
        </label>
        <input id="c-email" name="email" type="email" required className="input-luxe" />
      </div>
      <div>
        <label className="label-luxe" htmlFor="c-message">
          {labels.message}
        </label>
        <textarea id="c-message" name="message" rows={5} required className="input-luxe resize-none" />
      </div>
      <button type="submit" className="btn-primary w-full">
        {labels.submit}
      </button>
    </form>
  );
}
