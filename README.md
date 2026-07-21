# BWFPI Website

Production-ready Next.js App Router website for Blue Water Film Productions International Pvt. Ltd.

## Stack

- Next.js App Router
- PostgreSQL (Neon or any hosted PostgreSQL database)
- Vercel Blob for administrator and talent uploads
- Signed, HttpOnly cookie authentication for the administrator dashboard

## Local development

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local` and add your credentials.
3. Run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. The content dashboard is at `/admin`.

## Standard scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm test
```

The application creates its PostgreSQL tables on first use. The same schema is also included at `sql/schema.sql` for manual provisioning.

See `VERCEL-DEPLOYMENT.md` for the production deployment checklist.
