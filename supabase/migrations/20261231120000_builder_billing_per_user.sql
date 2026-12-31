-- Per-user pricing set by the admin, plus the paid-until date. Only the server writes; owners may read their own row.
create table if not exists public.builder_billing (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_price_naira integer check (monthly_price_naira is null or (monthly_price_naira > 0 and monthly_price_naira <= 100000000)),
  price_note text check (price_note is null or length(price_note) <= 500),
  paid_until timestamptz,
  comped boolean not null default false,
  price_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.builder_billing enable row level security;
drop policy if exists "billing owner read" on public.builder_billing;
create policy "billing owner read" on public.builder_billing for select to authenticated using (user_id = (select auth.uid()));
revoke all on table public.builder_billing from anon, authenticated;
grant select on table public.builder_billing to authenticated;

revoke insert, update, delete, truncate, references, trigger on table public.builder_payments from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on table public.builder_subscriptions from anon, authenticated;
revoke all on table public.builder_payments from anon;
revoke all on table public.builder_subscriptions from anon;
