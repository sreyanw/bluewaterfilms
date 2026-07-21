# Deploy BWFPI to Vercel

## 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial BWFPI Next.js website"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

## 2. Import the repository

In Vercel, choose **Add New → Project**, import the GitHub repository, keep the detected framework as **Next.js**, and leave the build command as `npm run build`.

## 3. Add storage

- Create or connect a Neon/PostgreSQL database and expose its connection string as `DATABASE_URL`.
- Create a Vercel Blob store and connect it to the project. Vercel supplies `BLOB_READ_WRITE_TOKEN`.

The app creates the required tables automatically. You can instead run `sql/schema.sql` in the database console.

## 4. Add environment variables

Add these to Production, Preview, and Development as appropriate:

```text
DATABASE_URL
BLOB_READ_WRITE_TOKEN
ADMIN_EMAIL
ADMIN_PASSWORD
AUTH_SECRET
```

Use a strong unique password and generate `AUTH_SECRET` with a password manager or `openssl rand -base64 48`.

## 5. Deploy and verify

Deploy, then check:

- `/` — public interactive website
- `/admin` — password-protected content and photo dashboard
- talent application upload and reference-number response

## 6. Connect www.bluewaterfilms.in

Open **Project Settings → Domains**, add `bluewaterfilms.in` and `www.bluewaterfilms.in`, then copy the exact DNS records Vercel displays into your domain provider. Make `www.bluewaterfilms.in` the primary domain if that is the preferred public address.
