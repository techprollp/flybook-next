-- FlyBook Supabase schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text,
  is_admin boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Transactions (debit/credit bills)
create table if not exists public.transactions (
  id bigserial primary key,
  bill_name text not null,
  member_name text not null,
  branch text not null default '',
  amount numeric(12,2) not null,
  invoice_amount numeric(12,2) not null default 0,
  courier_charge numeric(12,2) not null default 0,
  transaction_type text not null check (transaction_type in ('debit','credit')),
  transaction_date date not null,
  transaction_time time,
  notes text,
  is_deleted boolean not null default false,
  is_ticked boolean not null default false,
  created_by text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_tx_date on public.transactions(transaction_date);
create index if not exists idx_tx_type on public.transactions(transaction_type);
create index if not exists idx_tx_deleted on public.transactions(is_deleted);

-- Member coins
create table if not exists public.member_coins (
  id bigserial primary key,
  member_name text not null,
  branch text not null default '',
  coin_date date not null,
  today_payment numeric(12,2) not null default 0,
  old_payment numeric(12,2) not null default 0,
  total_payment numeric(12,2) not null default 0,
  coin_balance numeric(8,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_coins_date on public.member_coins(coin_date);
create index if not exists idx_coins_member on public.member_coins(member_name);

-- Daily notes
create table if not exists public.daily_notes (
  id bigserial primary key,
  note_date date not null,
  title text not null default '',
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_notes_date on public.daily_notes(note_date);

-- Daily denomination (AED)
create table if not exists public.daily_denomination (
  id bigserial primary key,
  denom_date date not null,
  n1000 int not null default 0,
  n500 int not null default 0,
  n200 int not null default 0,
  n100 int not null default 0,
  n50 int not null default 0,
  n20 int not null default 0,
  n10 int not null default 0,
  n5 int not null default 0,
  c1 int not null default 0,
  c050 int not null default 0,
  c025 int not null default 0,
  c010 int not null default 0,
  c005 int not null default 0,
  total_amount numeric(14,2) not null default 0,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_denom_date on public.daily_denomination(denom_date);

-- Members directory
create table if not exists public.members (
  id bigserial primary key,
  name text not null unique,
  phone text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Branches
create table if not exists public.branches (
  id bigserial primary key,
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Day status (open/close)
create table if not exists public.day_status (
  day_date date primary key,
  is_open boolean not null default true,
  opened_by text,
  closed_by text,
  opened_at timestamptz,
  closed_at timestamptz,
  notes text,
  updated_at timestamptz not null default now()
);

-- FLYNCND entries
create table if not exists public.flyncnd_entries (
  id bigserial primary key,
  entry_date date not null,
  awb_number text not null,
  member_name text not null,
  amount numeric(14,2) not null default 0,
  notes text,
  created_by text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_flyncnd_date on public.flyncnd_entries(entry_date);

-- ABOVE 10K entries
create table if not exists public.abou10k_entries (
  id bigserial primary key,
  entry_date date not null,
  member_name text not null,
  pv_no text not null,
  customer_name text not null,
  amount numeric(14,2) not null default 0,
  notes text,
  created_by text,
  updated_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_abou10k_date on public.abou10k_entries(entry_date);

-- User permissions
create table if not exists public.user_permissions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  page text not null,
  can_view boolean not null default false,
  can_edit boolean not null default false,
  can_delete boolean not null default false,
  primary key (user_id, page)
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.transactions enable row level security;
alter table public.member_coins enable row level security;
alter table public.daily_notes enable row level security;
alter table public.daily_denomination enable row level security;
alter table public.members enable row level security;
alter table public.branches enable row level security;
alter table public.day_status enable row level security;
alter table public.flyncnd_entries enable row level security;
alter table public.abou10k_entries enable row level security;
alter table public.user_permissions enable row level security;

-- Authenticated users can read/write app data
create policy "Authenticated full access profiles"
  on public.profiles for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access transactions"
  on public.transactions for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access member_coins"
  on public.member_coins for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access daily_notes"
  on public.daily_notes for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access daily_denomination"
  on public.daily_denomination for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access members"
  on public.members for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access branches"
  on public.branches for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access day_status"
  on public.day_status for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access flyncnd"
  on public.flyncnd_entries for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access abou10k"
  on public.abou10k_entries for all to authenticated
  using (true) with check (true);

create policy "Authenticated full access permissions"
  on public.user_permissions for all to authenticated
  using (true) with check (true);

-- ============================================================
-- After creating an Auth user in the dashboard, run:
-- ============================================================
-- insert into public.profiles (id, username, display_name, is_admin, is_active)
-- values (
--   'AUTH_USER_UUID',   -- replace with the UUID from Authentication → Users
--   'admin',
--   'Administrator',
--   true,
--   true
-- );
