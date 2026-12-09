# TEO STORE — SYSTEM FINAL V1

## Architecture / البنية
React + TypeScript + Vite; Supabase Auth/Postgres/Storage; Cloudflare Pages + functions/api/teo-visitor.js. Preserve public site and Admin. `src/lib/supabase.ts` reads public Vite variables; never bundle a service role or secrets. No new dependencies, tables or SQL in this package.

## Diagnostic / التشخيص
Admin > Pro > system / مركز التحكم: local counts since app load, and manual read-only probe of app_settings (store key). Counts can overlap; no raw errors, URLs, user ids, or customer data sent or persisted. Browser online is a hint, not service health. This is not central monitoring. Header notifications keep realtime; fallback polls every 30 seconds while visible and online, refreshes on focus/reconnect, supports manual retry and a 12-second query timeout. Existing ownership filter and RLS remain in place. The static `/teo-health.json` file only tests static delivery AFTER deployment, not Supabase, API, orders, or payment. No automated checks or external alerts configured.

## Release prerequisites / قبل النشر
- Build local: npm.cmd run build. Test both languages and mobile; navigation, sign in/out, stale sessions, admin save, payment methods, notification read and retry, profile, support, stock, PDF print and CSV.
- New order/checkout RPCs require database migrations. Do not publish frontend before backend preparation and verification. Current production RPCs must remain compatible until approved cutover. Review ORDER-SUPPORT-LOCK, CHECKOUT-01/02/03/04/05 and audit SQL together; do not run staging scripts on production. Negative tests and successful order tests are not interchangeable. No Docker or new project is provisioned by this package.
- Before any production modification, take and verify a restorable database backup (schema, policies, functions, roles and required data) and separate Storage backup; keep credentials and backups private. Existing code backups do not back up the database. Define cutover, restoration and support procedure, including live transactions. Do not use real customer data for tests.
- Test paid digital, eSIM, coupon-free, rejected/stale quotes, missing acceptance, invalid proof, duplicate proof, refunds, complaint rules, stock, admin authorization and denied old RPCs after cutover. Use an isolated environment; if unavailable, mark unverified and defer activation. Never treat Build as proof of backend security.
- Formal invoice persistence/numbering, full accounting, multi-role backend authorization, MFA enforcement, central uptime/error alerts and audit retention remain separate scope. Confirm existing SQL audit installation and admin deletion policy before enabling.
- User approval required for production SQL and Git push/Cloudflare deployment. No deployment here.

## Recovery / الاستعادة
Installer saves exact original changed files and manifest on Desktop. On failed build it restores originals (generated build output may still need rebuilding). Keep backups, and do not overwrite newer manual edits. To recover manually compare manifest and restore only listed files from the chosen backup; remove a newly created file only after confirming it contains no later edits. Run build again. No database rollback is supplied by this local-only package.
