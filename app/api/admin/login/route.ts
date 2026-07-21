import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/constants";
import { createAdminSession } from "@/lib/auth";

function matches(actual: string, expected: string): boolean {
  const left = Buffer.from(actual);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function POST(request: Request) {
  const { email = "", password = "" } = await request.json() as { email?: string; password?: string };
  const expectedEmail = (process.env.ADMIN_EMAIL || "pratyush.manager@gmail.com").trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD || "";
  if (!expectedPassword) return Response.json({ error: "ADMIN_PASSWORD is not configured." }, { status: 503 });
  if (!matches(email.trim().toLowerCase(), expectedEmail) || !matches(password, expectedPassword)) {
    return Response.json({ error: "Incorrect email or password." }, { status: 401 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createAdminSession(expectedEmail), {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 8 * 60 * 60,
  });
  return response;
}
