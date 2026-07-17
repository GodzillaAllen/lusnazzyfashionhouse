"use client";

import { useState } from "react";
import { Check } from "lucide-react";

export function NewsletterForm({ ctaLabel, placeholder }: { ctaLabel: string; placeholder: string }) {
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState("");

  if (done) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-full border border-gold-400/40 bg-gold-400/10 px-6 py-3 text-gold-300">
        <Check className="h-5 w-5" />
        <span className="text-sm">Thank you — you&apos;re on the list.</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (email.trim()) setDone(true);
      }}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={placeholder}
        aria-label="Email address"
        className="w-full rounded-full border border-cream/20 bg-cream/5 px-5 py-3 text-cream placeholder:text-cream/40 focus:border-gold-400 focus:outline-none focus:ring-2 focus:ring-gold-400/20"
      />
      <button type="submit" className="btn-gold shrink-0 cursor-pointer whitespace-nowrap">
        {ctaLabel}
      </button>
    </form>
  );
}
