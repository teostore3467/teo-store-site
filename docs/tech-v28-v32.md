# TEO TECH V28–V32

The staging tools use Node 24. Run from the repository root. No script writes to Supabase.

## Authorized export

Keep all files under the ignored directory `.teo-backups/v32/`. Obtain a current registry from the private admin database before each import. Use one JSON array of tuples in the order SHEIN listing ID as text, supplier SKU, archived flag and local UUID. Include archived products. The numeric listing ID comes from the SHEIN URL immediately after `-p-`.

An authorized operator must check the agreement and the export before adding an independent `approval.json`. It contains supplier (SHEIN), source, region, authorization reference, expires (ISO timestamp), maxAgeHours, usdMRU and approvedDigest (SHA-256 of the approved feed file). The digest checks the approved bytes. It cannot establish supplier authorization. Do not store credentials. Refresh approval when receiving a different export.

Use a full UTF-8 snapshot in `feed.json` with supplier, source, region, asOf and products. Each listing needs url, name_ar, name_fr, description_ar, description_fr, department_v16, subcategory_v16, sizeRequired and options. Use the existing taxonomy. Each option needs sku, color_ar and color_fr (or noColor when documented), size or phoneModel as applicable, photos (5–8 licensed HTTPS URLs), imageRights, stock, available, currency (USD), regularPrice, extraMRU, weightGrams and evidence. Optional manualMRU must satisfy V27. Provide real zero values explicitly.

Run `node scripts/shein-sync.mjs` once or append `--watch` for hourly checks while the process is running. Only one process should manage a staging directory. The upstream provider must supply the approved files. If validation fails the previous stage remains unchanged. An absent SKU is held with unknown stock. Inspect changes in `stage.json`. Each write preserves prior state under history. Stop the watcher before restoring a previous snapshot.

Photo URLs are review references. Only publish after asset rights, file contents, translations, variants and availability have been checked. Keep sales disabled. No production ingestion or scheduler is enabled by this branch.

## Verification

Run `node --test scripts/tech-v32.test.mjs` and `npm run build`. Use `docs/tech-v29-trial.sql` for a session-local comparison. The database still uses its deployed formula. The preview uses reviewed public estimates keyed by listing and current price. Unexpected changes require a new review.

Preview branch is `preview/tech-v28-v32`. Cloudflare Pages project is `teo-store-site-web`. Only use a non-production branch on the existing project. Both targets need the public Supabase client settings. Never deploy the private working directory or its backups.
