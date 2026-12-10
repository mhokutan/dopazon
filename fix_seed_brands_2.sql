-- ============================================================
-- DOPAZON - second pass: real brand names left in seeded products
-- NOT APPLIED. Written 2026-12-10 on branch claude/dopazon-yasal.
-- Owner runs it in the Supabase SQL editor after reading it.
-- Safe to re-run (once applied, nothing matches the WHERE again).
--
-- seed_products.mjs still had brand or trademark words in its name and
-- spec lists (PS5, MagSafe, DustBuster, 20V MAX, CrossFit, FreeSync,
-- Mixmaster, YKK, HyperSmooth, Energy Star, CertiPUR-US, NY Times
-- Bestseller, Iron Chef, Bass Pro, ...). The template is fixed in the
-- same commit; this rewrites seeded rows already in the table.
-- Only user_id IS NULL rows. Real users' products are never touched.
-- ============================================================

-- 1) Look first: which seeded rows would change (run alone, read the list).
SELECT id, title
FROM public.products
WHERE user_id IS NULL
  AND (title ~ 'PS5 Compatible|CrossFitRope|FreeSync Premium|MixMaster|DustBuster|Energy Star Certified|CertiPUR\-US|YKK Zippers|HyperSmooth|HorizonLock|Magnetic MagSafe|NY Times Bestseller|James Beard Winner|20V MAX Brushless|Plus Catalog|IronChef|ThinPad|BassPro|Aplix'
       OR coalesce(description, '') ~ 'PS5 Compatible|CrossFitRope|FreeSync Premium|MixMaster|DustBuster|Energy Star Certified|CertiPUR\-US|YKK Zippers|HyperSmooth|HorizonLock|Magnetic MagSafe|NY Times Bestseller|James Beard Winner|20V MAX Brushless|Plus Catalog|IronChef|ThinPad|BassPro|Aplix')
ORDER BY title;

-- Also check user-created rows by hand (do NOT edit them without the
-- owner's approval; this only lists them):
SELECT id, title, store_name
FROM public.products
WHERE user_id IS NOT NULL
  AND (title || ' ' || coalesce(description, '')) ~* '(nike|adidas|apple|iphone|lego|ps5|xbox|nintendo|sony|gucci|chanel|rolex|samsung|dyson|disney|amazon)';

-- 2) Fix seeded rows.
BEGIN;
SET LOCAL lock_timeout = '5s';

UPDATE public.products
SET title = replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(title, 'PS5 Compatible', 'Console Compatible'), 'CrossFitRope', 'CrossTrainRope'), 'FreeSync Premium', 'Adaptive Sync'), 'MixMaster', 'MixWell'), 'DustBuster', 'DustPilot'), 'Energy Star Certified', 'Energy Saving Modes'), 'CertiPUR-US', 'Low-Odor Foam'), 'YKK Zippers', 'Heavy-Duty Zippers'), 'HyperSmooth', 'Smooth Stabilization'), 'HorizonLock', 'Horizon Leveling'), 'Magnetic MagSafe', 'Magnetic Snap Mount'), 'NY Times Bestseller', 'Staff Favorite'), 'James Beard Winner', 'Chef Approved'), '20V MAX Brushless', '20V Brushless'), 'Plus Catalog', 'Big Catalog'), 'IronChef', 'IronSkillet'), 'ThinPad', 'SlimPad'), 'BassPro', 'BassForge'), 'Aplix', 'AuraBeat'),
    description = replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(description, 'PS5 Compatible', 'Console Compatible'), 'CrossFitRope', 'CrossTrainRope'), 'FreeSync Premium', 'Adaptive Sync'), 'MixMaster', 'MixWell'), 'DustBuster', 'DustPilot'), 'Energy Star Certified', 'Energy Saving Modes'), 'CertiPUR-US', 'Low-Odor Foam'), 'YKK Zippers', 'Heavy-Duty Zippers'), 'HyperSmooth', 'Smooth Stabilization'), 'HorizonLock', 'Horizon Leveling'), 'Magnetic MagSafe', 'Magnetic Snap Mount'), 'NY Times Bestseller', 'Staff Favorite'), 'James Beard Winner', 'Chef Approved'), '20V MAX Brushless', '20V Brushless'), 'Plus Catalog', 'Big Catalog'), 'IronChef', 'IronSkillet'), 'ThinPad', 'SlimPad'), 'BassPro', 'BassForge'), 'Aplix', 'AuraBeat')
WHERE user_id IS NULL
  AND (title ~ 'PS5 Compatible|CrossFitRope|FreeSync Premium|MixMaster|DustBuster|Energy Star Certified|CertiPUR\-US|YKK Zippers|HyperSmooth|HorizonLock|Magnetic MagSafe|NY Times Bestseller|James Beard Winner|20V MAX Brushless|Plus Catalog|IronChef|ThinPad|BassPro|Aplix'
       OR coalesce(description, '') ~ 'PS5 Compatible|CrossFitRope|FreeSync Premium|MixMaster|DustBuster|Energy Star Certified|CertiPUR\-US|YKK Zippers|HyperSmooth|HorizonLock|Magnetic MagSafe|NY Times Bestseller|James Beard Winner|20V MAX Brushless|Plus Catalog|IronChef|ThinPad|BassPro|Aplix');

-- 3) Verify: must return 0.
SELECT count(*) AS still_branded
FROM public.products
WHERE user_id IS NULL
  AND (title ~ 'PS5 Compatible|CrossFitRope|FreeSync Premium|MixMaster|DustBuster|Energy Star Certified|CertiPUR\-US|YKK Zippers|HyperSmooth|HorizonLock|Magnetic MagSafe|NY Times Bestseller|James Beard Winner|20V MAX Brushless|Plus Catalog|IronChef|ThinPad|BassPro|Aplix'
       OR coalesce(description, '') ~ 'PS5 Compatible|CrossFitRope|FreeSync Premium|MixMaster|DustBuster|Energy Star Certified|CertiPUR\-US|YKK Zippers|HyperSmooth|HorizonLock|Magnetic MagSafe|NY Times Bestseller|James Beard Winner|20V MAX Brushless|Plus Catalog|IronChef|ThinPad|BassPro|Aplix');

COMMIT;
