-- Orders are now created only through builder_place_store_order (SECURITY DEFINER),
-- which reserves stock atomically. Remove the old direct anon INSERT path and
-- trim the broad default table grants.
drop policy if exists "Customers can submit orders to published stores" on public.builder_store_orders;

revoke all on public.builder_store_orders from anon;
revoke all on public.builder_store_orders from authenticated;
grant select, update on public.builder_store_orders to authenticated;

revoke all on public.builder_publish_logs from anon;
revoke all on public.builder_publish_logs from authenticated;
grant select, insert on public.builder_publish_logs to authenticated;
