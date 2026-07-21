CREATE TABLE IF NOT EXISTS site_content (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS site_media (
  slot TEXT PRIMARY KEY,
  blob_url TEXT NOT NULL,
  blob_pathname TEXT NOT NULL,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS talent_applications (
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
);
