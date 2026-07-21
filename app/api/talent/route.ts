import { del } from "@vercel/blob";
import { ensureDatabase, sql } from "@/lib/db";

type UploadRef = { url: string; pathname: string; name: string; contentType: string };
type TalentPayload = {
  applicationType?: string; fullName?: string; email?: string; phone?: string; city?: string;
  role?: string; experience?: string; languages?: string; portfolioUrl?: string; introduction?: string;
  consent?: boolean; resume?: UploadRef | null; profile?: UploadRef | null;
};

const clean = (value: unknown, max = 1000) => typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(request: Request) {
  const body = await request.json() as TalentPayload;
  const fields = {
    applicationType: clean(body.applicationType, 80), fullName: clean(body.fullName, 180), email: clean(body.email, 240),
    phone: clean(body.phone, 80), city: clean(body.city, 180), role: clean(body.role, 180), experience: clean(body.experience, 80),
    languages: clean(body.languages, 300), portfolioUrl: clean(body.portfolioUrl, 1000), introduction: clean(body.introduction, 1000),
  };
  if (!fields.applicationType || !fields.fullName || !fields.email || !fields.phone || !fields.city || !fields.role || !fields.experience || !body.consent) {
    return Response.json({ error: "Please complete all required fields." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!body.resume && !body.profile && !fields.portfolioUrl) return Response.json({ error: "Please add a CV, headshot, or portfolio link." }, { status: 400 });

  const uploadedUrls = [body.resume?.url, body.profile?.url].filter((value): value is string => Boolean(value));
  try {
    await ensureDatabase();
    const query = sql();
    const publicId = `BWFPI-${new Date().getUTCFullYear()}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    await query`INSERT INTO talent_applications
      (public_id, application_type, full_name, email, phone, city, role, experience, languages, portfolio_url, introduction, resume_url, resume_name, profile_url, profile_name)
      VALUES (${publicId}, ${fields.applicationType}, ${fields.fullName}, ${fields.email}, ${fields.phone}, ${fields.city}, ${fields.role}, ${fields.experience},
      ${fields.languages}, ${fields.portfolioUrl}, ${fields.introduction}, ${body.resume?.url || null}, ${body.resume?.name || null}, ${body.profile?.url || null}, ${body.profile?.name || null})`;
    return Response.json({ publicId }, { status: 201 });
  } catch (error) {
    if (uploadedUrls.length) await del(uploadedUrls).catch(() => undefined);
    return Response.json({ error: error instanceof Error ? error.message : "We could not submit your application." }, { status: 500 });
  }
}
