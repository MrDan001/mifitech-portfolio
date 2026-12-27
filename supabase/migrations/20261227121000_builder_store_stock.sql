-- Store orders now reserve stock atomically, and rejecting an order gives the stock back.
-- Stock lives in the "stockCounts" array of a "products" block, aligned with its "items" array,
-- both in the owner's draft pages and in the published snapshot that checkout reads.

alter table public.builder_store_orders add column if not exists items jsonb;

-- Adjusts one product's tracked stock inside an array of page blocks.
-- A product with no numeric stock entry is untracked: it matches but is left unchanged.
create or replace function public.builder_adjust_block_stock(
  p_blocks jsonb, p_product text, p_price text, p_delta integer, p_enforce boolean,
  out new_blocks jsonb, out matched boolean)
language plpgsql
set search_path = public
as $$
declare
  b jsonb; bi integer; ii integer; arr jsonb; cur jsonb; stock integer;
begin
  matched := false;
  new_blocks := coalesce(p_blocks, '[]'::jsonb);
  if jsonb_typeof(new_blocks) <> 'array' then return; end if;
  for bi in 0 .. jsonb_array_length(new_blocks) - 1 loop
    exit when matched;
    b := new_blocks -> bi;
    if b ->> 'type' = 'products' and jsonb_typeof(b -> 'items') = 'array' then
      for ii in 0 .. jsonb_array_length(b -> 'items') - 1 loop
        if btrim(split_part(b -> 'items' ->> ii, '|', 1)) = p_product
           and btrim(split_part(b -> 'items' ->> ii, '|', 2)) = p_price then
          matched := true;
          arr := b -> 'stockCounts';
          cur := case when jsonb_typeof(arr) = 'array' then arr -> ii else null end;
          if cur is not null and jsonb_typeof(cur) = 'number' then
            stock := (cur #>> '{}')::numeric::integer;
            if p_enforce and p_delta < 0 and stock + p_delta < 0 then
              raise exception 'out_of_stock:%', p_product;
            end if;
            stock := greatest(0, stock + p_delta);
            while jsonb_array_length(arr) <= ii loop arr := arr || 'null'::jsonb; end loop;
            b := jsonb_set(b, '{stockCounts}', jsonb_set(arr, array[ii::text], to_jsonb(stock)));
            new_blocks := jsonb_set(new_blocks, array[bi::text], b);
          end if;
          exit;
        end if;
      end loop;
    end if;
  end loop;
end;
$$;

-- Applies an order's items to the published snapshot (locked) and to the draft pages.
-- p_sign = -1 reserves stock, +1 returns it. p_enforce makes a shortage or a changed product an error.
create or replace function public.builder_apply_order_stock(p_site_id uuid, p_items jsonb, p_sign integer, p_enforce boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  it jsonb; ver_id uuid; snap jsonb; pages jsonb; pg jsonb; r record; pi integer;
  prod text; prc text; qty integer; found_snap boolean; found_draft boolean; draft record;
begin
  select v.id, v.snapshot into ver_id, snap
  from builder_sites s join builder_site_versions v on v.id = s.published_version_id
  where s.id = p_site_id and s.status = 'published'
  for update of v;
  if p_enforce and ver_id is null then raise exception 'store_unavailable'; end if;

  for it in select * from jsonb_array_elements(p_items) loop
    prod := btrim(it ->> 'product'); prc := btrim(it ->> 'price'); qty := (it ->> 'quantity')::integer;

    found_snap := false;
    if ver_id is not null then
      pages := coalesce(snap -> 'pages', '[]'::jsonb);
      for pi in 0 .. jsonb_array_length(pages) - 1 loop
        pg := pages -> pi;
        r := public.builder_adjust_block_stock(pg -> 'content_json', prod, prc, p_sign * qty, p_enforce);
        if r.matched then
          found_snap := true;
          pages := jsonb_set(pages, array[pi::text], jsonb_set(pg, '{content_json}', r.new_blocks));
          exit;
        end if;
      end loop;
      snap := jsonb_set(snap, '{pages}', pages);
    end if;
    if p_enforce and not found_snap then raise exception 'product_changed:%', prod; end if;

    found_draft := false;
    for draft in select id, content_json from builder_pages where site_id = p_site_id order by sort_order, created_at loop
      r := public.builder_adjust_block_stock(draft.content_json, prod, prc, p_sign * qty, false);
      if r.matched then
        if r.new_blocks is distinct from draft.content_json then
          update builder_pages set content_json = r.new_blocks where id = draft.id;
        end if;
        found_draft := true;
        exit;
      end if;
    end loop;
  end loop;

  if ver_id is not null then update builder_site_versions set snapshot = snap where id = ver_id; end if;
end;
$$;

-- The only way a customer order is created. Anonymous visitors may call this, nothing else.
create or replace function public.builder_place_store_order(
  p_order_id uuid, p_site_id uuid, p_name text, p_email text, p_product text,
  p_total text, p_quantity integer, p_proof text, p_items jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare it jsonb;
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'bad_items';
  end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if jsonb_typeof(it -> 'quantity') <> 'number' or (it ->> 'quantity')::numeric <> trunc((it ->> 'quantity')::numeric)
       or (it ->> 'quantity')::integer not between 1 and 99 or coalesce(btrim(it ->> 'product'), '') = '' then
      raise exception 'bad_items';
    end if;
  end loop;
  if not exists (select 1 from builder_sites where id = p_site_id and status = 'published') then
    raise exception 'store_unavailable';
  end if;
  perform public.builder_apply_order_stock(p_site_id, p_items, -1, true);
  insert into builder_store_orders (id, site_id, customer_name, customer_email, product, unit_price, quantity, proof_path, status, items)
  values (p_order_id, p_site_id, p_name, p_email, p_product, p_total, p_quantity, p_proof, 'awaiting_review', p_items);
end;
$$;

-- Rejecting an order returns its stock; re-opening a rejected order reserves it again.
create or replace function public.builder_order_status_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.items is not null then
    if new.status = 'rejected' and old.status is distinct from 'rejected' then
      perform public.builder_apply_order_stock(new.site_id, new.items, 1, false);
    elsif old.status = 'rejected' and new.status <> 'rejected' then
      perform public.builder_apply_order_stock(new.site_id, new.items, -1, false);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists builder_order_status_stock on public.builder_store_orders;
create trigger builder_order_status_stock
  after update of status on public.builder_store_orders
  for each row execute function public.builder_order_status_stock();

revoke all on function public.builder_adjust_block_stock(jsonb, text, text, integer, boolean) from public, anon, authenticated;
revoke all on function public.builder_apply_order_stock(uuid, jsonb, integer, boolean) from public, anon, authenticated;
revoke all on function public.builder_order_status_stock() from public, anon, authenticated;
revoke all on function public.builder_place_store_order(uuid, uuid, text, text, text, text, integer, text, jsonb) from public;
grant execute on function public.builder_place_store_order(uuid, uuid, text, text, text, text, integer, text, jsonb) to anon, authenticated;
