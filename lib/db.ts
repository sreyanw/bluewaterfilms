import { neon } from "@neondatabase/serverless";

let setupPromise: Promise<void> | null = null;

function databaseUrl(): string {
  const value = process.env.DATABASE_URL;
  if (!value) throw new Error("DATABASE_URL is not configured.");
  return value;
}

export function sql() {
  return neon(databaseUrl());
}

export async function ensureDatabase(): Promise<void> {
  if (!setupPromise) {
    const query = sql();
    setupPromise = (async () => {
      await query`CREATE TABLE IF NOT EXISTS site_content (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL DEFAULT '',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await query`CREATE TABLE IF NOT EXISTS site_media (
        slot TEXT PRIMARY KEY,
        blob_url TEXT NOT NULL,
        blob_pathname TEXT NOT NULL,
        filename TEXT NOT NULL,
        content_type TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await query`CREATE TABLE IF NOT EXISTS talent_applications (
        id BIGSERIAL PRIMARY KEY,
        public_id TEXT NOT NULL UNIQUE,
        application_type TEXT NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        city TEXT NOT NULL,
        role TEXT NOT NULL,
        experience TEXT NOT NULL,
        languages TEXT NOT NULL DEFAULT '',
        portfolio_url TEXT NOT NULL DEFAULT '',
        introduction TEXT NOT NULL DEFAULT '',
        resume_url TEXT,
        resume_name TEXT,
        profile_url TEXT,
        profile_name TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
    })().catch((error) => { setupPromise = null; throw error; });
  }
  return setupPromise;
}

export async function readSiteData(): Promise<{ content: Record<string, string>; media: Record<string, string> }> {
  await ensureDatabase();
  const query = sql();
  const contentRows = await query`SELECT key, value FROM site_content ORDER BY key` as Array<{ key: string; value: string }>;
  const mediaRows = await query`SELECT slot, blob_url FROM site_media ORDER BY slot` as Array<{ slot: string; blob_url: string }>;
  return {
    content: Object.fromEntries(contentRows.map((row) => [row.key, row.value])),
    media: Object.fromEntries(mediaRows.map((row) => [row.slot, row.blob_url])),
  };
}
