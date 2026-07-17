import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { canAccess, landingFor, type Section } from "./rbac";

const COOKIE_NAME = "kh_admin_session";
const ALG = "HS256";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET is missing or too short (need 16+ chars).");
  }
  // Refuse to run in production with the checked-in development placeholder —
  // a known secret means anyone can forge an owner session cookie.
  if (process.env.NODE_ENV === "production" && secret.includes("change-me")) {
    throw new Error(
      "AUTH_SECRET is still the development placeholder. Set a unique secret before deploying.",
    );
  }
  return new TextEncoder().encode(secret);
}

export type SessionPayload = {
  sub: string; // admin user id
  email: string;
  name: string;
  role: string;
};

export async function hashPassword(plain: string) {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}

/**
 * Whether the browser reached us over HTTPS.
 *
 * This must reflect the *connection*, not NODE_ENV: a `Secure` cookie set over
 * plain HTTP is silently discarded by the browser, which logs the admin straight
 * back out. Caddy sets X-Forwarded-Proto on every proxied request.
 */
async function isSecureRequest() {
  const h = await headers();
  const proto = h.get("x-forwarded-proto");
  if (!proto) return false;
  return proto.split(",")[0].trim().toLowerCase() === "https";
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());

  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: await isSecureRequest(),
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Throws (caller should redirect) if no valid session. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  return session;
}

/**
 * Server guard for admin pages/actions. Redirects to login if unauthenticated,
 * or to the role's landing page if it lacks access to `section`.
 */
export async function requireAccess(section: Section): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (!canAccess(session.role, section)) redirect(landingFor(session.role));
  return session;
}

export async function authenticate(email: string, password: string) {
  const user = await prisma.adminUser.findUnique({
    where: { email: email.toLowerCase().trim() },
  });
  if (!user || !user.active) return null;
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return null;
  return user;
}
