create table if not exists public.builder_store_orders(id uuid primary key default gen_random_uuid(),site_id uuid not null references public.builder_sites(id) on delete cascade,customer_name text not null check(char_length(customer_name) between 1 and 120),customer_email text not null check(char_length(customer_email) between 3 and 254),product text not null check(char_length(product) between 1 and 180),unit_price text not null default '',quantity integer not null check(quantity between 1 and 99),proof_path text not null,status text not null default 'awaiting_review' check(status in ('awaiting_review','confirmed','rejected')),created_at timestamptz not null default now());
create index if not exists builder_store_orders_site_created_idx on public.builder_store_orders(site_id,created_at desc);
alter table public.builder_store_orders enable row level security;grant select,insert on public.builder_store_orders to anon,authenticated;
drop policy if exists "Customers can submit orders to published stores" on public.builder_store_orders;
create policy "Customers can submit orders to published stores" on public.builder_store_orders for insert to anon,authenticated with check(exists(select 1 from public.builder_sites s where s.id=site_id and s.status='published'));
drop policy if exists "Store owners can view their orders" on public.builder_store_orders;
create policy "Store owners can view their orders" on public.builder_store_orders for select to authenticated using(exists(select 1 from public.builder_sites s where s.id=site_id and s.owner_id=auth.uid()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)values('builder-payment-proofs','builder-payment-proofs',false,5242880,array['image/jpeg','image/png','image/webp','application/pdf'])on conflict(id)do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "Customers can upload proof to published stores" on storage.objects;
create policy "Customers can upload proof to published stores" on storage.objects for insert to anon,authenticated with check(bucket_id='builder-payment-proofs' and exists(select 1 from public.builder_sites s where s.id::text=(storage.foldername(name))[1] and s.status='published'));
drop policy if exists "Store owners can view payment proof" on storage.objects;
create policy "Store owners can view payment proof" on storage.objects for select to authenticated using(bucket_id='builder-payment-proofs' and exists(select 1 from public.builder_sites s where s.id::text=(storage.foldername(name))[1] and s.owner_id=auth.uid()));

grant update on public.builder_store_orders to authenticated;
drop policy if exists "Store owners can update their orders" on public.builder_store_orders;
create policy "Store owners can update their orders" on public.builder_store_orders for update to authenticated using(exists(select 1 from public.builder_sites s where s.id=site_id and s.owner_id=auth.uid())) with check(exists(select 1 from public.builder_sites s where s.id=site_id and s.owner_id=auth.uid()));
