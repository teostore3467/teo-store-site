create or replace function public.teo_tech_preorder_v53(p_request uuid,p_key text,p_qty integer,p_price numeric,p_phone text,p_size text,p_color text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare item jsonb;
begin
 if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
 if public.teo_tech_is_open_v1() is not true then raise exception 'TECH_CLOSED'; end if;
 select v into item from jsonb_array_elements(public.teo_tech_catalog_previews_v5()) v where v->>'key'=p_key;
 if item is null or (item->>'estimated_price_mru') is null then raise exception 'UNAVAILABLE'; end if;
 if (item->>'estimated_price_mru')::numeric is distinct from p_price then raise exception 'PRICE_CHANGED'; end if;
 if trim(coalesce(item->>'size_v9',''))='' and coalesce((item->>'size_required')::boolean,false)=false and trim(coalesce(p_size,''))<>'' then raise exception 'INVALID_DETAILS'; end if;
 return public.teo_tech_reserve_cart_v9(jsonb_build_array(jsonb_build_object('request',p_request,'source',p_key,'qty',p_qty,'expected_price',p_price,'size',p_size,'color',p_color)),p_phone);
end $$;
revoke all on function public.teo_tech_preorder_v53(uuid,text,integer,numeric,text,text,text) from public,anon;
grant execute on function public.teo_tech_preorder_v53(uuid,text,integer,numeric,text,text,text) to authenticated;
do $$
declare fn text;
begin
 select pg_get_functiondef(oid) into strict fn from pg_proc where proname='teo_tech_product_save_v1' and pronamespace='public'::regnamespace;
 if strpos(fn,'WHEN ''retail'' THEN 17')=0 then raise exception 'unexpected product save version'; end if;
 execute replace(fn,'WHEN ''retail'' THEN 17','WHEN ''retail'' THEN 16');
end $$;
update public.teo_tech_products_v1 set delivery_days=16 where mode='preorder' and sales_channel='retail' and shein_v6 and not archived_v13 and delivery_days=17;
notify pgrst,'reload schema';