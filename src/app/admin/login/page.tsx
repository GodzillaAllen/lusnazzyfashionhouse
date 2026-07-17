import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";
import { LogoMark, Wordmark } from "@/components/brand/wordmark";

export const metadata = { title: "Admin Sign In" };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin");

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian-900 px-5">
      <div className="absolute inset-0 bg-crimson-veil opacity-40" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark size="lg" className="mb-4" priority />
          <Wordmark tone="light" size="lg" />
          <p className="mt-2 text-xs uppercase tracking-luxe text-cream/50">Admin Console</p>
        </div>
        <div className="rounded-2xl border border-cream/10 bg-obsidian-800/80 p-8 shadow-lift backdrop-blur">
          <LoginForm />
        </div>
        {/* Credentials are never displayed. Dev logins live in .env / the seed script. */}
      </div>
    </div>
  );
}
