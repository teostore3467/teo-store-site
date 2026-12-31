-- Read-only V29 rehearsal. Session-local price function, no public DDL or writes.
BEGIN;
CREATE TEMP TABLE v29_sample ON COMMIT DROP AS
 SELECT p.id,p.price_mru,p.manual_price_v21,c.unit_cost_mru,c.preview_enabled,
        c.cost_usd,c.exchange_rate,c.extra_mru
 FROM public.teo_tech_products_v1 p JOIN public.teo_tech_costs_v1 c ON c.product_id=p.id
 WHERE c.supplier_platform='SHEIN' AND NOT p.archived_v13;
CREATE FUNCTION pg_temp.price29(cost numeric, manual_price numeric, discounted boolean DEFAULT false)
RETURNS numeric LANGUAGE sql IMMUTABLE SET search_path TO '' AS $price$
WITH input AS (
 SELECT round(cost*100) AS c
), bounds AS (
 SELECT c,least(100000000,floor((c+33000)/100)) AS upper_price,
  5*ceil((5*c+15000+least(150000,greatest(25000,c)))/2500) AS suggested
 FROM input
), prices AS (
 SELECT c,upper_price,least(upper_price,suggested) AS lower_price FROM bounds
)
SELECT CASE WHEN c>0 AND lower_price*100>=c+8000 AND lower_price*2000>=21*c
 THEN CASE WHEN manual_price IS NULL THEN lower_price
 WHEN manual_price=trunc(manual_price) AND manual_price BETWEEN lower_price AND upper_price THEN manual_price END
 END FROM prices
$price$;
WITH trial AS (
 SELECT *, pg_temp.price29(unit_cost_mru,manual_price_v21) AS proposed,
  ceil((round(cost_usd,4)*exchange_rate+round(extra_mru,2))*100)/100 AS recomputed
 FROM v29_sample
)
SELECT preview_enabled,count(*) AS products,count(*) FILTER(WHERE proposed IS NULL) AS blocked,
 count(*) FILTER(WHERE unit_cost_mru IS DISTINCT FROM recomputed) AS cost_drift,
 count(*) FILTER(WHERE proposed IS DISTINCT FROM price_mru) AS price_drift
FROM trial GROUP BY preview_enabled;
ROLLBACK;
