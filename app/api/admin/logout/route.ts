import { NextResponse } from "next/server";
import { ADMIN_COOKIE } from "@/lib/constants";

export async function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/admin/login", request.url));
  response.cookies.set(ADMIN_COOKIE, "", { httpOnly: true, path: "/", expires: new Date(0) });
  return response;
}
