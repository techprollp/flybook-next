# FlyBook — Next.js + Supabase (Vercel)

Debit/Credit money book with mobile Apple/Bento UI, Supabase Auth & RLS, PDF/Excel reports.

## Features

- Debit/Credit CRUD (bills) with date + time
- Dashboard totals
- Daily Coins
- Members directory
- Daily Notes
- Cash Denomination (AED)
- FLYNCND / ABOVE 10K
- Day Open / Close lock
- Date-wise reports + PDF export
- Mobile Apple/Bento UI + responsive desktop
- Supabase Auth + RLS
- PWA manifest
- **Vercel deployment**

## Login

The login form is blank (no pre-filled demo credentials).

Enter the username you configured in Supabase Auth. The app maps `username` → `username@flybook.local`.

Change the password after first login.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. In **Authentication → Users**, create a user, e.g.:
   - Email: `admin@flybook.local`
   - Password: (your chosen password)
4. Copy the Auth user UUID and run the profile `INSERT` at the bottom of `supabase/schema.sql`.
5. Copy project **URL** and **anon key**.

### Existing database

```sql
alter table public.transactions add column if not exists transaction_time time;
```

## Local run

```bash
cp .env.example .env.local
# edit .env.local with Supabase URL + anon key

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

### Option A — GitHub (recommended)

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) → Import the repo.
3. Framework Preset: **Next.js** (auto-detected).
4. Add Environment Variables:

| Name | Value |
|------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | your anon key |

5. Deploy.

Every push to `main` redeploys automatically.

### Option B — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel          # preview
vercel --prod   # production
```

When prompted, add the same env vars (or set them in the Vercel dashboard under **Settings → Environment Variables**).

### Build settings (Vercel dashboard)

| Setting | Value |
|--------|--------|
| Framework | Next.js |
| Build Command | `next build` (default) |
| Output Directory | (leave empty — Next.js default) |
| Install Command | `npm install` (default) |
| Node.js Version | 20.x or 22.x |

## Project structure

```
src/
  app/           pages (dashboard, bills, coins, …)
  components/    UI + AppShell
  lib/supabase/  browser + server clients, middleware
supabase/
  schema.sql     tables + RLS
```

## Notes

- Middleware refreshes the Supabase session and protects routes (redirects to `/login`).
- No Cloudflare / OpenNext / Wrangler dependencies — pure Next.js on Vercel.
