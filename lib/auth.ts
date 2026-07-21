import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ADMIN_COOKIE } from "./constants";

type Session = { email: string; exp: number };

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not configured.");
  return value;
}

function sign(value: string): string {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createAdminSession(email: string): string {
  const payload = Buffer.from(JSON.stringify({ email, exp: Date.now() + 8 * 60 * 60 * 1000 } satisfies Session)).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSession(value?: string): Session | null {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    const allowedEmail = (process.env.ADMIN_EMAIL || "pratyush.manager@gmail.com").trim().toLowerCase();
    return session.email.toLowerCase() === allowedEmail && session.exp > Date.now() ? session : null;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<Session | null> {
  return verifyAdminSession((await cookies()).get(ADMIN_COOKIE)?.value);
}

export async function requireAdminApi(): Promise<Response | null> {
  return (await getAdminSession()) ? null : Response.json({ error: "Administrator access is required." }, { status: 401 });
}
