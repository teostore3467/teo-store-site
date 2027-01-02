do $patch$
declare fn text; proc regprocedure;
begin
 foreach proc in array array['public.teo_tech_reserve_v4(uuid,text,integer,numeric,text)'::regprocedure,'public.teo_tech_quote_reply_v3(uuid,text,text,uuid)'::regprocedure] loop
  fn:=pg_get_functiondef(proc);
  if strpos(fn,'teo_tech_price_v21(c.unit_cost_mru,NULL,false)')=0 then raise exception 'review price version'; end if;
  execute replace(fn,'teo_tech_price_v21(c.unit_cost_mru,NULL,false)','teo_tech_price_v21(c.unit_cost_mru,p.manual_price_v21,false)');
 end loop;
 fn:=pg_get_functiondef('public.teo_tech_preorder_v53(uuid,text,integer,numeric,text,text,text)'::regprocedure);
 if strpos(fn,'and trim(coalesce(p_size,'''')')=0 then raise exception 'review size version'; end if;
 execute replace(fn,$before$and trim(coalesce(p_size,''))<>'' then$before$,
 $after$and trim(coalesce(p_size,''))<>'' and not (
   trim(p_size) ~ '^[1-9][0-9]{0,3} pièces?$' and
   split_part(trim(p_size),' ',1)=any(regexp_split_to_array(coalesce(substring(item->>'name_ar' from '([0-9]{1,4}(?:[[:space:]]*[/／][[:space:]]*[0-9]{1,4})+)[[:space:]]*(?:قطعة|قطع|أزواج)'),''),'[[:space:]]*[/／][[:space:]]*'))
 ) then$after$);
end $patch$;