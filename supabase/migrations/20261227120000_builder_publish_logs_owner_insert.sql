-- Publishing writes an audit row to builder_publish_logs using the site owner's own session.
-- The table had a select policy but no insert policy, so every insert was silently refused by RLS.
drop policy if exists "publish logs owner insert" on public.builder_publish_logs;
create policy "publish logs owner insert"
  on public.builder_publish_logs
  for insert
  to authenticated
  with check (
    actor = auth.uid()
    and exists (
      select 1 from public.builder_sites s
      where s.id = site_id and s.owner_id = auth.uid()
    )
  );
