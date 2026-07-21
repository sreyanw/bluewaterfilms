import { del } from "@vercel/blob";
import { requireAdminApi } from "@/lib/auth";
import { IMAGE_TYPES, SITE_MEDIA_SLOTS } from "@/lib/constants";
import { ensureDatabase, sql } from "@/lib/db";

type MediaPayload = { slot?: string; url?: string; pathname?: string; filename?: string; contentType?: string };

export async function POST(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const body = await request.json() as MediaPayload;
  const slot = body.slot || "";
  if (!SITE_MEDIA_SLOTS.has(slot)) return Response.json({ error: "Unknown image location." }, { status: 400 });
  if (!body.url || !body.pathname || !body.filename || !body.contentType || !IMAGE_TYPES.has(body.contentType)) {
    return Response.json({ error: "Invalid uploaded image metadata." }, { status: 400 });
  }
  await ensureDatabase();
  const query = sql();
  const previous = await query`SELECT blob_url FROM site_media WHERE slot = ${slot}` as Array<{ blob_url: string }>;
  await query`INSERT INTO site_media (slot, blob_url, blob_pathname, filename, content_type, updated_at)
    VALUES (${slot}, ${body.url}, ${body.pathname}, ${body.filename.slice(0, 180)}, ${body.contentType}, NOW())
    ON CONFLICT (slot) DO UPDATE SET blob_url = EXCLUDED.blob_url, blob_pathname = EXCLUDED.blob_pathname,
      filename = EXCLUDED.filename, content_type = EXCLUDED.content_type, updated_at = NOW()`;
  if (previous[0]?.blob_url && previous[0].blob_url !== body.url) await del(previous[0].blob_url).catch(() => undefined);
  return Response.json({ ok: true, slot, url: body.url });
}

export async function DELETE(request: Request) {
  const denied = await requireAdminApi();
  if (denied) return denied;
  const slot = new URL(request.url).searchParams.get("slot") || "";
  if (!SITE_MEDIA_SLOTS.has(slot)) return Response.json({ error: "Unknown image location." }, { status: 400 });
  await ensureDatabase();
  const query = sql();
  const previous = await query`SELECT blob_url FROM site_media WHERE slot = ${slot}` as Array<{ blob_url: string }>;
  await query`DELETE FROM site_media WHERE slot = ${slot}`;
  if (previous[0]?.blob_url) await del(previous[0].blob_url).catch(() => undefined);
  return Response.json({ ok: true });
}
