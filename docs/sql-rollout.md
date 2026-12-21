# SQL rollout and rollback (one box)

> **Status 2026-12-21: both applied** with the owner's approval, as reported
> by the CEO session (not re-checked from the session that wrote this file):
> - `fix_profiles_private.sql`: anon read of `profiles` now fails with 42501.
> - `fix_seed_brands_2.sql`: `still_branded = 0`, 39 seeded rows changed;
>   backup table `products_brand_fix_backup_20261221` kept. Drop it after
>   2027-01-20 if no rollback was needed.
> - Supabase region: East US (North Virginia), so "United States" in
>   `privacy.html` is right.
>
> The table below stays as the rollback reference.

Two migrations from branch `claude/dopazon-yasal`. This file is in `docs/`,
which `.vercelignore` keeps off the site. Run everything in the Supabase SQL
editor of project `jtsifootrchbsgrldfxk` (check the ref in the URL first).

| | 1. `fix_profiles_private.sql` | 2. `fix_seed_brands_2.sql` |
|---|---|---|
| What it does | `profiles` readable only by the signed-in owner of the row; anon loses SELECT. Before it, anyone with the public key could list every display name, streak and last check-in day. | Rewrites brand words in **seeded** products only (`user_id IS NULL`): title, description, store_name. No ids, prices or user rows. |
| Depends on | Nothing. Independent of the site deploy (no page reads other users' profiles). | Nothing in the DB. Best after the branch is live, so site copy and DB copy match. |
| Order | **First.** It closes a data exposure. | **Second.** Cosmetic and legal risk, no data exposure. |
| Before | Read the file. Note the current policy: `SELECT policyname, roles, qual FROM pg_policies WHERE schemaname='public' AND tablename='profiles';` (expect `profiles_select`, `{public}`, `true`). | Run only section 1 (the two SELECTs) and read the list. If a user row (`user_id IS NOT NULL`) shows a brand, stop: those need the owner's call. |
| Apply | Run the whole file (one transaction). | Run sections 2 and 3 (one transaction: backup table, two UPDATEs, check). |
| Check | Same pg_policies query: `{authenticated}`, `(auth.uid() = id)`. With the publishable key, `GET /rest/v1/profiles?select=id,name` must not return the ~9 rows (error or `[]`). Signed in on `/drops`: the streak still loads. Run the security advisor. | Section 3 returns `still_branded = 0`. `SELECT count(*) FROM products_brand_fix_backup_20261221;` equals the number of rows listed before. Open `/shop`, search "GrabMax": results show. Run the security advisor (the backup table has RLS on, no policy). |
| After | Update `privacy.html` section 2 (display name and streak are no longer public) and the RLS model in `CLAUDE.md`. Commit, deploy. | Nothing on the site. Drop the backup table after 30 days if nobody asked for a rollback. |
| Rollback | `BEGIN; ALTER POLICY "profiles_select" ON public.profiles TO public USING (true); GRANT SELECT ON public.profiles TO anon; COMMIT;` | `BEGIN; UPDATE public.products p SET title = b.title, description = b.description, store_name = b.store_name FROM public.products_brand_fix_backup_20261221 b WHERE p.id = b.id AND p.user_id IS NULL; COMMIT;` then check `SELECT count(*) FROM products WHERE store_name = 'NatureBox';` is back. |
| Risk | Low. If a page breaks, it would be one reading `profiles` for another user; there is none (checked 2026-12-10). | Low. Text only, seeded rows only, full backup. |

Supabase MCP note (CLAUDE.md): it hangs on `DROP POLICY`. Neither file uses it
(`ALTER POLICY` only).
