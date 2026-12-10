-- ============================================================
-- DOPAZON - make profiles (display name, streak) private
-- NOT APPLIED. Written 2026-12-10 on branch claude/dopazon-yasal.
-- Owner runs it in the Supabase SQL editor after reading it.
-- Safe to re-run.
--
-- Why: profiles_select was USING (true), so anyone with the public
-- publishable key could list every user's display name (typed at sign-up,
-- often a real name) plus streak and last_drop.
--
-- Nothing on the site reads other people's profiles:
--   - every "Hi, <name>" greeting uses the signed-in user's own
--     auth user_metadata.name, not the profiles table;
--   - dzstore.js reads and updates only its own row
--     (.eq('id', user.id)) for streak / last_drop;
--   - confessions keep their own typed username column;
--   - keep-supabase-awake.yml reads products, not profiles.
-- So limiting SELECT to the row owner breaks nothing.
--
-- Uses ALTER POLICY (not DROP/CREATE): the Supabase MCP hangs on
-- DROP POLICY, and ALTER keeps the policy name.
-- ============================================================

BEGIN;
SET LOCAL lock_timeout = '5s';

-- Only signed-in users, and only their own row.
ALTER POLICY "profiles_select" ON public.profiles
  TO authenticated
  USING (auth.uid() = id);

-- Belt and braces: anon has no reason to read the table at all.
REVOKE SELECT ON public.profiles FROM anon;

COMMIT;

-- ------------------------------------------------------------
-- Verify (run after COMMIT)
-- ------------------------------------------------------------
-- 1) Policy text:
--    SELECT policyname, roles, qual FROM pg_policies
--    WHERE schemaname = 'public' AND tablename = 'profiles';
--    expect profiles_select | {authenticated} | (auth.uid() = id)
--
-- 2) Prove it on rows that exist (CLAUDE.md rule 6, not an empty table):
--    SELECT count(*) FROM public.profiles;          -- as postgres: ~9
--    Then with the publishable key:
--    curl "$SUPABASE_URL/rest/v1/profiles?select=id,name" -H "apikey: $KEY"
--    expect an error (permission denied) or [] , not the 9 rows.
--
-- 3) Signed-in check: open /drops while signed in, check in, reload;
--    the streak must still load (own row is readable).
--
-- 4) Re-run the Supabase security advisor.
--
-- After applying: update privacy.html (section 2 says the display name
-- and streak are public) and the RLS model in CLAUDE.md.
