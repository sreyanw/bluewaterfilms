import { requireAdminApi } from "@/lib/auth";
import { ensureDatabase, readSiteData, sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await requireAdminApi();
  if (denied) return denied;
  return Response.json(await readSiteData(), { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const payload = await request.json() as { content?: Record<string, unknown> };
  const entries = Object.entries(payload.content ?? {}).filter(([key, value]) => key.length <= 80 && typeof value === "string");
  if (!entries.length) return Response.json({ error: "No editable content was supplied." }, { status: 400 });
  await ensureDatabase();
  const query = sql();
  for (const [key, value] of entries) {
    await query`INSERT INTO site_content (key, value, updated_at) VALUES (${key}, ${String(value).slice(0, 5000)}, NOW())
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`;
  }
  return Response.json({ ok: true, saved: entries.length });
}
