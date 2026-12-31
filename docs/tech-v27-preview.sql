-- Staging only. Check dependent checkout and catalog routines before release.
BEGIN;
CREATE OR REPLACE FUNCTION public.teo_tech_price_v21(cost numeric, manual_price numeric, discounted boolean DEFAULT false)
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
-- Catalog visibility depends on equality with the stored price.
-- Review NULL targets separately before any price migration.
WITH audit AS (
 SELECT p.id,p.name_fr,p.color_fr_v7,p.size_v7,p.price_mru,
        public.teo_tech_price_v21(c.unit_cost_mru,p.manual_price_v21,false) AS target_mru
 FROM public.teo_tech_products_v1 p
 LEFT JOIN public.teo_tech_costs_v1 c ON c.product_id=p.id
 WHERE NOT p.archived_v13
)
SELECT *,CASE WHEN target_mru IS NULL THEN 'review'
              WHEN target_mru=price_mru THEN 'matched' ELSE 'reprice' END AS action
FROM audit ORDER BY action,id;
ROLLBACK;
