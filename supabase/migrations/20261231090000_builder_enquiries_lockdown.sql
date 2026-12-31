-- Visitors can no longer write to builder_enquiries directly; they go through one checked function.
drop policy if exists "enquiries public insert" on public.builder_enquiries;
revoke all on table public.builder_enquiries from anon, authenticated;
grant select on table public.builder_enquiries to authenticated;

create or replace function public.builder_submit_enquiry(p_site_id uuid, p_payload jsonb, p_consent boolean)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := gen_random_uuid();
begin
  if not exists (select 1 from public.builder_sites where id = p_site_id and status = 'published') then
    raise exception 'site_unavailable';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object' or length(p_payload::text) > 6000 then
    raise exception 'bad_payload';
  end if;
  insert into public.builder_enquiries (id, site_id, payload, consent) values (v_id, p_site_id, p_payload, coalesce(p_consent, false));
  return v_id;
end;
$$;

revoke all on function public.builder_submit_enquiry(uuid, jsonb, boolean) from public;
grant execute on function public.builder_submit_enquiry(uuid, jsonb, boolean) to anon, authenticated;
