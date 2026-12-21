-- Allow anonymous visitors to read only published MifiTech builder websites
-- and the single version currently selected for publication.
-- Drafts, unpublished versions, and private site data remain inaccessible.

alter table public.builder_sites enable row level security;
alter table public.builder_site_versions enable row level security;

grant select on table public.builder_sites to anon, authenticated;
grant select on table public.builder_site_versions to anon, authenticated;

drop policy if exists "Public can read published builder sites" on public.builder_sites;
create policy "Public can read published builder sites"
  on public.builder_sites
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Public can read active published builder versions" on public.builder_site_versions;
create policy "Public can read active published builder versions"
  on public.builder_site_versions
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.builder_sites
      where builder_sites.id = builder_site_versions.site_id
        and builder_sites.status = 'published'
        and builder_sites.published_version_id = builder_site_versions.id
    )
  );
