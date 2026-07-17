"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, LogIn } from "lucide-react";
import { loginAction } from "../actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-crimson-600 px-6 py-3 text-sm font-medium uppercase tracking-wider text-cream transition-colors hover:bg-crimson-700 disabled:opacity-60"
    >
      {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
      Sign In
    </button>
  );
}

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, undefined);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-cream/80">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          placeholder="you@example.com"
          className="w-full rounded-xl border border-cream/15 bg-obsidian-900/60 px-4 py-3 text-cream placeholder:text-cream/30 focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/30"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-cream/80">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="w-full rounded-xl border border-cream/15 bg-obsidian-900/60 px-4 py-3 text-cream placeholder:text-cream/30 focus:border-crimson-500 focus:outline-none focus:ring-2 focus:ring-crimson-500/30"
        />
      </div>
      {state?.error && (
        <p className="rounded-lg bg-crimson-600/20 px-3 py-2 text-sm text-crimson-200">{state.error}</p>
      )}
      <SubmitButton />
    </form>
  );
}
