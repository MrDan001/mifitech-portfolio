-- Custom domains: owners can read their domains; only the server writes them.
drop policy if exists "domains owner all" on public.builder_domains;
create policy "domains owner read" on public.builder_domains for select to authenticated
  using (exists (select 1 from public.builder_sites s where s.id = builder_domains.site_id and s.owner_id = (select auth.uid())));
revoke all on table public.builder_domains from anon, authenticated;
grant select on table public.builder_domains to authenticated;

-- Which site does this verified custom domain belong to, and is its owner on a paid plan?
create or replace function public.builder_domain_route(p_host text)
returns table(slug text, paid boolean)
language sql stable security definer set search_path = public as $$
  select s.slug,
         coalesce(b.comped, false) or coalesce(b.paid_until > now(), false)
  from public.builder_domains d
  join public.builder_sites s on s.id = d.site_id
  left join public.builder_billing b on b.user_id = s.owner_id
  where d.hostname = lower(p_host) and d.kind = 'custom' and d.verification_status = 'verified' and s.status = 'published'
  limit 1;
$$;
revoke all on function public.builder_domain_route(text) from public;
grant execute on function public.builder_domain_route(text) to anon, authenticated;

-- Is the owner of this site on a paid plan? (used to hide the MifiTech badge)
create or replace function public.builder_site_is_paid(p_site_id uuid)
returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select coalesce(b.comped, false) or coalesce(b.paid_until > now(), false)
                   from public.builder_sites s left join public.builder_billing b on b.user_id = s.owner_id
                   where s.id = p_site_id), false);
$$;
revoke all on function public.builder_site_is_paid(uuid) from public;
grant execute on function public.builder_site_is_paid(uuid) to anon, authenticated;
