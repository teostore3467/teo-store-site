alter table public.teo_tech_carts_v2 drop constraint teo_tech_carts_v2_delivery_kind_check, add constraint teo_tech_carts_v2_delivery_kind_check check(delivery_kind in ('pickup','nouakchott','station') or delivery_kind ~ '^mr-[0-9a-f-]{36}$');
CREATE OR REPLACE FUNCTION public.teo_tech_cart_create_v56(p_lines jsonb, p_expected_total numeric, p_request uuid, p_name text, p_phone text, p_city text, p_address text, p_delivery text,p_opt_in boolean,p_language text,p_recipient text,p_backup text,p_accept boolean)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE src text:=p_lines->0->>'source'; sz text:=trim(coalesce(p_lines->0->>'size','')); pid uuid; u uuid:=auth.uid(); g public.teo_tech_carts_v2%ROWTYPE; p public.teo_tech_products_v1%ROWTYPE; c public.teo_tech_costs_v1%ROWTYPE; x record; body jsonb; total numeric:=0; fee numeric; oid uuid; anchor uuid; gid uuid; day date; route text; v_unit numeric; v_sale boolean; v_shop public.teo_tech_shop_v11%ROWTYPE;
BEGIN
 IF u IS NULL THEN RAISE EXCEPTION 'AUTH_REQUIRED'; END IF;
 IF p_accept IS NOT TRUE OR p_opt_in IS NULL OR coalesce(p_language,'') NOT IN ('ar','fr') THEN RAISE EXCEPTION 'INVALID_DETAILS'; END IF;
 p_recipient:=public.teo_tech_normalize_whatsapp_v9(p_recipient);
 p_backup:=public.teo_tech_normalize_whatsapp_v9(p_backup);
 IF p_recipient IS NULL OR p_backup IS NULL OR p_recipient=p_backup OR length(trim(coalesce(p_address,''))) NOT BETWEEN 3 AND 350 THEN RAISE EXCEPTION 'INVALID_DETAILS'; END IF;
 IF src IS NOT NULL THEN
  SELECT product_id INTO STRICT pid FROM public.teo_tech_sourcing_v2 WHERE md5(key)=src AND key like 'shein6-%';
  IF jsonb_array_length(p_lines)<>1 OR length(sz)>80 THEN RAISE EXCEPTION 'INVALID_DETAILS'; END IF;
  p_lines:=jsonb_set(p_lines,'{0,id}',to_jsonb(pid));
 END IF;
 p_address:=concat(case when p_delivery='station' then 'المحطة · Gare' else 'المنزل · Domicile' end,' | ',trim(p_address),' | المستلم / Tél. ',p_recipient,' | إضافي / Autre ',p_backup);
 p_phone:=public.teo_tech_normalize_whatsapp_v9(p_phone);
 IF p_phone IS NULL THEN RAISE EXCEPTION 'WHATSAPP_REQUIRED'; END IF;
 IF p_request IS NULL OR jsonb_typeof(p_lines) IS DISTINCT FROM 'array' OR jsonb_array_length(p_lines) NOT BETWEEN 1 AND 50 OR p_expected_total IS NULL OR p_delivery IS NULL OR p_delivery not in ('nouakchott','station') OR length(trim(COALESCE(p_name,''))) NOT BETWEEN 1 AND 100 OR length(trim(COALESCE(p_phone,''))) NOT BETWEEN 8 AND 30 OR length(trim(COALESCE(p_address,''))) NOT BETWEEN 1 AND 500 OR length(trim(COALESCE(p_city,''))) NOT BETWEEN 1 AND 100 THEN RAISE EXCEPTION 'INVALID_DETAILS'; END IF;

 IF EXISTS(SELECT 1 FROM jsonb_to_recordset(p_lines) z(id uuid,qty integer) WHERE z.id IS NULL OR z.qty IS NULL OR z.qty NOT BETWEEN 1 AND 10000) OR (SELECT count(DISTINCT z.id) FROM jsonb_to_recordset(p_lines) z(id uuid,qty integer))<>jsonb_array_length(p_lines) THEN RAISE EXCEPTION 'INVALID_DETAILS'; END IF;
 body:=jsonb_build_object('lines',p_lines,'total',p_expected_total,'name',p_name,'phone',p_phone,'city',p_city,'address',p_address,'delivery',p_delivery,'recipient',p_recipient,'backup',p_backup,'accepted','v56','language',p_language,'opt_in',p_opt_in);
 PERFORM pg_advisory_xact_lock(hashtextextended(u::text,71));
 SELECT * INTO g FROM public.teo_tech_carts_v2 WHERE user_id=u AND request_id=p_request;
 IF FOUND THEN IF g.request_body IS DISTINCT FROM body THEN RAISE EXCEPTION 'REQUEST_CHANGED'; END IF; RETURN g.anchor_order; END IF;
 PERFORM 1 FROM public.teo_tech_settings_v1 WHERE id AND enabled FOR SHARE; IF NOT FOUND THEN RAISE EXCEPTION 'TECH_CLOSED'; END IF;
 IF (SELECT count(DISTINCT COALESCE(cart_id,id)) FROM public.teo_tech_orders_v1 WHERE user_id=u AND status='awaiting_payment')>=3 THEN RAISE EXCEPTION 'TOO_MANY_UNPAID'; END IF;
 SELECT * INTO STRICT v_shop FROM public.teo_tech_shop_v11 WHERE id FOR SHARE;
 v_sale:=COALESCE(v_shop.enabled AND statement_timestamp()>=v_shop.starts_at AND statement_timestamp()<v_shop.ends_at,false);
 IF public.teo_tech_mode25_v1() IS DISTINCT FROM 'open' OR coalesce(jsonb_array_length(public.teo_tech_payment_options_v1()),0)=0 THEN RAISE EXCEPTION 'TECH_CLOSED'; END IF;
 fee:=100;
 INSERT INTO public.teo_tech_carts_v2(user_id,request_id,request_body,delivery_kind) VALUES(u,p_request,body,p_delivery) RETURNING id INTO gid;
 FOR x IN SELECT * FROM jsonb_to_recordset(p_lines) z(id uuid,qty integer) ORDER BY id LOOP
  SELECT * INTO p FROM public.teo_tech_products_v1 WHERE id=x.id AND NOT archived_v13 AND active=(src IS NULL) AND shein_v6 FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'UNAVAILABLE'; END IF;
  IF src IS NOT NULL THEN
   IF NOT EXISTS(SELECT FROM jsonb_array_elements(public.teo_tech_catalog_previews_v5()) v WHERE v->>'key'=src AND (v->>'estimated_price_mru')::numeric=p.price_mru AND (coalesce((v->>'size_required')::boolean,false)=false OR sz<>'')) THEN RAISE EXCEPTION 'UNAVAILABLE'; END IF;
   IF coalesce(p.size_v7,'')<>'' AND sz<>p.size_v7 THEN RAISE EXCEPTION 'VARIANT_CHANGED'; END IF;
   p.size_v7:=sz;
  END IF;
  IF COALESCE(p.size_required_v7,false) AND length(trim(COALESCE(p.size_v7,'')))=0 THEN RAISE EXCEPTION 'VARIANT_CHANGED'; END IF;
  IF cardinality(p.images) NOT BETWEEN 5 AND 8 OR (SELECT count(DISTINCT image_path) FROM unnest(p.images) AS image_path)<>cardinality(p.images) OR EXISTS(SELECT 1 FROM unnest(p.images) photo WHERE NOT EXISTS(SELECT 1 FROM storage.objects WHERE bucket_id='teo-tech-products' AND name=photo)) THEN RAISE EXCEPTION 'UNAVAILABLE'; END IF;
  SELECT * INTO STRICT c FROM public.teo_tech_costs_v1 WHERE product_id=p.id FOR SHARE;
  route:=CASE WHEN p.mode='stock' THEN 'stock' ELSE p.sales_channel END;
  IF route<>'retail' OR p.mode<>'preorder' OR x.qty NOT BETWEEN 1 AND 100 OR (src IS NULL AND x.qty>p.stock) OR c.supplier_platform<>'SHEIN' OR (src IS NULL AND c.verified IS NOT TRUE) OR (src IS NOT NULL AND c.preview_enabled IS NOT TRUE) OR coalesce(c.weight_g,0)<=0 OR c.supplier_url='' OR c.supplier_sku='' OR c.supplier_name='' THEN RAISE EXCEPTION 'UNAVAILABLE'; END IF;
  IF p.price_mru IS DISTINCT FROM public.teo_tech_price_v21(c.unit_cost_mru,p.manual_price_v21,false) THEN RAISE EXCEPTION 'INVALID_PRICE'; END IF;
  v_unit:=CASE WHEN v_sale OR x.qty>=10 THEN public.teo_tech_price_v21(c.unit_cost_mru,p.manual_price_v21,true) ELSE p.price_mru END;
  day:=public.teo_tech_dispatch_v2(route,(now() AT TIME ZONE 'UTC')::date);
  IF src IS NULL THEN UPDATE public.teo_tech_products_v1 SET stock=stock-x.qty,updated_at=clock_timestamp() WHERE id=p.id; END IF;
  INSERT INTO public.teo_tech_orders_v1(user_id,request_id,product_id,product_fr,product_ar,variant,mode,qty,unit_price,delivery_mru,total_mru,deposit_mru,customer_name,phone,city,address,delivery_days,warranty_fr,warranty_ar,stock_reserved,cart_id,sales_channel,dispatch_on,payment_policy_v11,size_snapshot_v11,color_fr_snapshot_v11,color_ar_snapshot_v11,promotion_v11)
  VALUES(u,gen_random_uuid(),p.id,p.name_fr,p.name_ar,concat_ws(' · ',nullif(p.variant,''),nullif(p.size_v7,''),nullif(p.color_fr_v7,''),nullif(p.color_ar_v7,'')),p.mode,x.qty,v_unit,fee,v_unit*x.qty+fee,v_unit*x.qty+fee,trim(p_name),trim(p_phone),trim(p_city),trim(p_address),p.delivery_days,p.warranty_fr,p.warranty_ar,src IS NULL,gid,route,day,'full',p.size_v7,p.color_fr_v7,p.color_ar_v7,v_sale) RETURNING id INTO oid;
  IF anchor IS NULL THEN anchor:=oid; END IF;
  total:=total+v_unit*x.qty+fee; fee:=0;
  INSERT INTO public.teo_tech_order_costs_v1(order_id,unit_cost_mru,product_profit_mru) VALUES(oid,c.unit_cost_mru,(v_unit-c.unit_cost_mru)*x.qty);
  IF route<>'stock' THEN INSERT INTO public.teo_tech_procurement_v2(order_id,product_id,supplier_platform,supplier_name,supplier_url,supplier_sku,weight_g,unit_purchase_mru,unit_freight_mru,unit_extra_mru)
    VALUES(oid,p.id,c.supplier_platform,c.supplier_name,c.supplier_url,c.supplier_sku,c.weight_g,ceil(c.cost_usd*c.exchange_rate*100)/100,round(c.weight_g*450::numeric/1000,2),c.extra_mru); END IF;
  PERFORM public.teo_tech_event_v1(oid,'created','Commande enregistrée. En attente du paiement.','تم تسجيل الطلب. في انتظار الدفع.',false);
 END LOOP;
 IF total IS DISTINCT FROM p_expected_total THEN RAISE EXCEPTION 'PRICE_CHANGED'; END IF;
 UPDATE public.teo_tech_carts_v2 SET anchor_order=anchor WHERE id=gid;
 PERFORM public.teo_tech_whatsapp_consent_v10(anchor,p_opt_in,p_language);
 RETURN anchor;
END $function$
;
revoke all on function public.teo_tech_cart_create_v56 from public,anon;
grant execute on function public.teo_tech_cart_create_v56 to authenticated;
alter table public.teo_tech_season_config_v21 drop constraint teo_tech_season_config_v21_mode_check, add constraint teo_tech_season_config_v21_mode_check check(mode in ('off','ramadan','eid','school','summer','winter'));
alter table public.teo_tech_products_v1 drop constraint teo_tech_season_tags_check_v21,add constraint teo_tech_season_tags_check_v21 check(season_tags_v21 <@ array['ramadan','eid','school','summer','winter'] and cardinality(season_tags_v21)<=5);
CREATE OR REPLACE FUNCTION public.teo_tech_set_season_v21(p_mode text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
 IF public.is_admin() IS NOT TRUE THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 IF p_mode IS NULL OR p_mode NOT IN ('off','ramadan','eid','school','summer','winter') THEN RAISE EXCEPTION 'INVALID_DETAILS'; END IF;
 UPDATE public.teo_tech_season_config_v21 SET mode=p_mode WHERE id;
END $function$
;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('teo-tech-dispatch','teo-tech-dispatch',false,5242880,array['image/png','image/jpeg','image/webp']);
create policy dispatch56_insert on storage.objects for insert to authenticated with check(bucket_id='teo-tech-dispatch' and public.is_admin() and exists(select from public.teo_tech_orders_v1 o where o.id::text=split_part(name,'/',1)));
create policy dispatch56_read on storage.objects for select to authenticated using(bucket_id='teo-tech-dispatch' and (public.is_admin() or exists(select from public.teo_tech_orders_v1 o where o.id::text=split_part(name,'/',1) and o.user_id=auth.uid())));
notify pgrst,'reload schema';