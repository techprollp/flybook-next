# FlyBook — Cloudflare-ready Next.js + Supabase

Debit/Credit money book with mobile Apple/Bento UI, Supabase Auth & RLS, PDF reports, and OpenNext Cloudflare Workers deployment.

## Features

- Debit/Credit CRUD (bills) with date + time
- Dashboard totals
- Daily Coins
- Members directory
- Daily Notes
- Cash Denomination (AED)
- FLYNCND (AWB entries)
- Day Open / Close lock
- Date-wise reports + PDF export with members summary
- Mobile Apple/Bento UI + responsive desktop
- Supabase persistent storage + Auth + RLS
- PWA manifest
- Cloudflare Workers (OpenNext)

## Login

The login form is blank (no pre-filled demo credentials).

Enter the username you configured in Supabase Auth. The app maps `username` → `username@flybook.local`.

Change the password after first login.

## Supabase setup

1. Create a Supabase project.
2. Open **SQL Editor**.
3. Run `supabase/schema.sql` (includes `transaction_time` column).
4. In **Authentication → Users**, create a user, e.g.:
   - Email: `admin@flybook.local`
   - Password: (your chosen password)
5. Copy the new Auth user's UUID.
6. Run the profile INSERT shown at the bottom of `supabase/schema.sql`, replacing `AUTH_USER_UUID`.
7. Copy `.env.example` to `.env.local` and add your Supabase URL and anon key.

### Existing database

If you already ran the schema before, add the time column:

```sql
alter table public.transactions add column if not exists transaction_time time;
```

## Local run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Cloudflare Workers deployment

This package uses the OpenNext Cloudflare adapter (`@opennextjs/cloudflare` + Wrangler v4).

```bash
npm install
npm run preview   # local Workers preview
npm run deploy    # build + deploy to Cloudflare
```

### Cloudflare Workers Builds (Git / Dashboard)

In the Worker project settings:

| Setting | Value |
|--------|--------|
| **Build command** | `npx opennextjs-cloudflare build` |
| **Deploy command** | (leave default / Wrangler deploy) |
| **Root directory** | project root (where `package.json` is) |

Do **not** set the build command to `npm install` — Cloudflare already installs dependencies before your build command runs.

Set these **Build variables / Secrets** (and production Worker variables):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Config files included: `wrangler.jsonc`, `open-next.config.ts`.

## Project structure

```
src/
  app/
    login/          Auth
    dashboard/      Totals + bento tiles
    bills/          Debit/Credit CRUD
    coins/          Daily coins
    members/        Directory
    notes/          Daily notes
    denomination/   AED cash count
    flyncnd/        AWB entries
    day-open/       Open/close lock
    reports/        Date-wise + PDF
  components/
    layout/         AppShell (sidebar + mobile nav)
    ui/             Button, Input, Select, Card
  lib/
    supabase/       Browser + server clients, middleware
supabase/
  schema.sql        Full schema + RLS policies
```

## Environment

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```
