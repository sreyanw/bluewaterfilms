import { readSiteData } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return Response.json(await readSiteData(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ content: {}, media: {} }, { headers: { "Cache-Control": "no-store" } });
  }
}
