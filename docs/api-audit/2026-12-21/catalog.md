# Catalogue review

- Report date: 2026-12-21
- Model: claude-opus-5-5
- Requests: 14 sent, 1 from the local cache, 0 failed, 0 not run
- Tokens this run: 246270 input (201194 read from the prompt cache), 35996 output
- Cost of this task in this run: $0.94 (run total so far $0.94 of the $15.00 budget; computed from the price table in audit.mjs, not from the invoice)
- Products reviewed by the model: 297 of 297
- Model findings: 10 high, 22 medium, 90 low. Local (free) findings: 0 high, 0 medium, 0 low
- Nothing on the site was changed. Every finding is a suggestion for a person to check.

## Model findings

| Severity | Id | Product | Type | Field | Problem | Suggested fix |
| --- | --- | --- | --- | --- | --- | --- |
| high | s10 | VortexPlay Handheld Console — 10,000+ Games | brand_or_real_person | specs | The Systems spec "NES, SNES, GBA, PS1, and more" names real trademarked consoles. | Systems: Every retro console you remember, plus a few you made up |
| high | s12 | NapCloud Bean Bag — Memory Foam, Velvet | brand_or_real_person | specs | The Zipper spec reads "Heavy-duty YKK". YKK is a real trademarked zipper brand, which the site rules ban. | Change to "Heavy-duty metal zipper". |
| high | se12 | UltraBook Pro — 14" OLED, Intel i9, 32GB RAM | brand_or_real_person | title | "Intel i9" names a real trademark and a real product line. | Use a generic spec such as "16-Core CPU". |
| high | se14 | QLED TV 65" — 4K 120Hz, Dolby Vision, Gaming Mode | brand_or_real_person | title | "Dolby Vision" is a real trademark. | Replace it with "HDR" or "Dynamic HDR". |
| high | na1 | GripMax All-Season Tire — 60k Mile Tread Warranty | brand_or_real_person | title | "GripMax" is the name of a real tyre brand, and this product is a tyre. That is a direct trademark clash. | Rename to "TreadKeep All-Season Tire — 60k Mile Tread Warranty". |
| high | nm2 | KeyStage 88 Digital Piano — Weighted Hammer Action | brand_or_real_person | title | "KeyStage" is the name of a real keyboard controller line from a major instrument maker. It is also very close to the real "Keystation 88". This creates trademark risk. | Rename to an invented name, e.g. "IvoryStep 88 Digital Piano — Weighted Hammer Action". |
| high | nq1 | EdgeCraft Santoku Knife Set — Damascus Steel, 5 Piece | brand_or_real_person | title | "EdgeCraft" is a real kitchen-knife and sharpener company name. This creates trademark risk. | Rename to an invented name, e.g. "KeenGrain Santoku Knife Set — Damascus Steel, 5 Piece". |
| high | p021 | SpaRitual Facial Steamer — Ionic Mist, 30min Run | brand_or_real_person | title | "SpaRitual" is the name of a real beauty and nail-care brand. | Replace it with an invented name, e.g. "PoreCloud Facial Steamer — Ionic Mist, 30min Run". |
| high | p042 | SlimBook 14 — 16GB RAM, 1TB NVMe | brand_or_real_person | title | "SlimBook" is the name of a real laptop manufacturer (Slimbook, Spain), and this product is a laptop. | Rename to an invented name, e.g. "FeatherLap 14 — 16GB RAM, 1TB NVMe". |
| high | p071 | RaidBook Gaming Laptop — 240Hz, RTX Class GPU | brand_or_real_person | title | "RTX Class GPU" uses RTX, a real graphics-card trademark and product line. | Replace it with a generic spec, e.g. "Ray-Tracing GPU" or "Discrete GPU". |
| medium | s2 | Nimbus X Ultra — 6.9" OLED, Triple Camera | typo_grammar | specs | The 5G spec value "Yes (and 6G, and 7G" is missing its closing parenthesis. | Yes (and 6G, and 7G) |
| medium | s10 | VortexPlay Handheld Console — 10,000+ Games | other | features | "10,000+ pre-loaded games across 20+ systems" combined with named real consoles describes an unlicensed ROM device, which is a trust risk for a site with affiliate links. | Drop the real-system references and keep the games count clearly fictional, e.g. "10,000+ games, all of them invented". |
| medium | s11 | DermaClear Retinol Night Cream — Clinically Tested | other | desc | "clinically proven in 8 weeks" and the spec "Tested: 8-week clinical study" present a non-existent clinical study as fact, with no parody cue. | Tested: 8-week clinical study (conducted entirely in our imagination) |
| medium | s7 | FlexCore Adjustable Dumbbells — 5-52.5 lbs | number_inconsistency | desc | The copy says "Replace 15 sets of dumbbells" and "adjusts from 5 to 52.5 lbs in 2.5-lb increments". Steps of 2.5 lb from 5 to 52.5 give 20 settings, not 15. | Say "2.5-lb increments up to 25 lbs, then 5-lb steps" in the desc, features and Increments spec, or change "15" to "20" everywhere. |
| medium | sp8 | Dog Treat Variety Pack — 6 Flavors, No Artificial | typo_grammar | title | "No Artificial" is an unfinished phrase: it is missing a noun. | Change to "No Artificial Colors". |
| medium | sf11 | Travel Backpack — 40L, Anti-Theft, USB Charging | duplicate | title | Near-duplicate of nv1 "VoyagePro Carry-On Backpack — 40L, Clamshell Opening". Both are 40L travel backpacks at a similar price ($129 vs $139), filed in different departments. | Differentiate it, e.g. make it a 20L urban commuter pack in fashion, or remove it in favour of nv1. |
| medium | se12 | UltraBook Pro — 14" OLED, Intel i9, 32GB RAM | brand_or_real_person | title | "UltraBook" is a trademark Intel registered for its laptop programme, so the invented name is not actually invented. | Rename it, e.g. "FeatherBook Pro". |
| medium | sb12 | LED Face Mask — 7 Color Therapy, Clinically Proven | factual_nonsense | title | "Clinically Proven" is an unqualified efficacy claim for a skin-treatment device, stated straight and not as parody. It reads as a real health claim with nothing behind it. | Drop the claim, e.g. "LED Face Mask — 7 Light Modes, Rechargeable". |
| medium | sh16 | Linen Duvet Cover Set — King, 400 Thread Count | factual_nonsense | title | "Linen … 400 Thread Count" is implausible. Thread count is a cotton-sateen metric, and linen bedding is typically far lower. | Replace the thread count with a linen-appropriate detail, e.g. "Stonewashed". |
| medium | nt2 | TrailBlaze RC Rock Crawler — 4WD, 40min Runtime | brand_or_real_person | title | "TrailBlaze" is one letter away from "Trailblazer", a real car model name. The rules ban car makes and look-alike names, and this is a vehicle product. | Rename to "RidgeCrawl RC Rock Crawler — 4WD, 40min Runtime". |
| medium | nk2 | Hardcover Classics Boxed Set — Gilded Edges, 8 Titles | duplicate | title | This is a near-duplicate of p037 "Hardcover Starter Stack — 8 Bestsellers" ($142): both are 8 hardcover books from PagePost, $3 apart. | Differentiate one of them by count and theme, or drop p037. |
| medium | nx1 | PigmentPro Acrylic Paint Set — 48 Colors, Artist Grade | duplicate | title | Near-duplicate of p001 "PigmentPro Heavy Body Acrylics — 24 Tubes, Artist Grade". The brand, product type and "Artist Grade" tag are all the same. | Make one of them a different medium (e.g. gouache or oil) or merge the two products. |
| medium | p001 | PigmentPro Heavy Body Acrylics — 24 Tubes, Artist Grade | duplicate | title | Near-duplicate of nx1 "PigmentPro Acrylic Paint Set — 48 Colors, Artist Grade". The brand, medium and tagline are all the same. | Change the medium, e.g. "PigmentPro Studio Oils — 24 Tubes, Artist Grade". |
| medium | p013 | SplashSafe Inflatable Bath Ring — Non-Slip Base | other | title | "SplashSafe" puts a safety claim on an infant inflatable bath ring. Bath rings and seats carry drowning warnings, so even a parody shouldn't imply the product makes bath time safe. | Rename without the safety claim, e.g. "SplashTime Inflatable Bath Ring — Non-Slip Base". |
| medium | p037 | Hardcover Starter Stack — 8 Bestsellers | duplicate | title | Near-duplicate of nk2 "Hardcover Classics Boxed Set — Gilded Edges, 8 Titles" ($145). Both are 8-volume hardcover sets from PagePost, and this one costs $142. | Differentiate the count or format, e.g. "Hardcover Starter Stack — 5 Recent Bestsellers, Dust Jackets". |
| medium | p043 | GoldTone Over-Ear Monitors — Hi-Res Certified | brand_or_real_person | title | "GoldTone" is an existing music/audio brand (Gold Tone instruments and amplifiers). | Use an invented name, e.g. "AmberWave". |
| medium | p044 | CreatorBook Pro 16 — 4K Panel, 32GB RAM | brand_or_real_person | title | "CreatorBook Pro 16" copies the naming pattern of a well-known real laptop line ("…Book Pro 16"). | Drop the "Book Pro" pattern, e.g. "CreatorSlate 16 — 4K Panel, 32GB RAM". |
| medium | p087 | WeeklyBlister Pill Planner — Pop-Out Daily Cards | duplicate | title | This is the third 7-day pill organiser from VitalCare, after nh1 "DailyDose Vitamin Organizer — 7-Day, AM/PM Compartments" and p093 "TravelDose Pill Organiser — Snap Cases, 7 Day". | Merge it with one of them, or make it clearly different (e.g. a monthly planner). |
| medium | p093 | TravelDose Pill Organiser — Snap Cases, 7 Day | duplicate | title | "TravelDose Pill Organiser — Snap Cases, 7 Day" is a near-duplicate of nh1 "DailyDose Vitamin Organizer — 7-Day, AM/PM Compartments" and p087 "WeeklyBlister Pill Planner". All three are VitalCare 7-day pill organisers, and "TravelDose" and "DailyDose" are nearly the same name. | Lean into the travel angle to set it apart, e.g. a keyring pod or flight-sized case, and rename away from "-Dose". |
| medium | p097 | MealPrep Nutrition Jars — 8 Pack, Glass | duplicate | title | "MealPrep Nutrition Jars — 8 Pack, Glass" is a near-duplicate of nh2 "NutriPlan Meal Prep Containers — 14 Pack, Leakproof". Both are VitalCare meal-prep containers, and p112/p109-style kitchen items already sit under CookLab. | Differentiate the product (e.g. layered salad jars) or remove one. |
| medium | p125 | ChamberSet Orchestral Strings — Rental to Own | other | title | "Rental to Own" is non-standard; the usual phrasing is "Rent-to-Own". Financing language also sits oddly next to a fixed $1250 price on a $0 parody store. "Orchestral Strings" is ambiguous too: it could mean a pack of strings or a set of instruments. | Drop the rental wording and say what is in the set. |
| medium | p156 | PowerLift Olympic Barbell — 20kg, Knurled Grip | brand_or_real_person | title | "Olympic" is a specially protected trademark. Even though "Olympic barbell" is common gym jargon, it conflicts with the site's no-real-trademarks rule. | Replace with "Competition Barbell" or "7ft Barbell". |
| low | s5 | SoundWave Elite Wireless — 40hr Battery, ANC | factual_nonsense | specs | "ANC Levels: 3 (Light, Full, Transparency)": transparency mode lets outside sound in, so it is not a noise-cancellation level. | Noise Modes: 3 (Light ANC, Full ANC, Transparency) |
| low | s10 | VortexPlay Handheld Console — 10,000+ Games | duplicate | title | Concept overlaps ng2 (RetroCab Mini Arcade Cabinet, 300 built-in classics); both are retro devices loaded with built-in games. | Acceptable as different form factors; differentiate the copy. |
| low | se4 | MechType Pro Keyboard — Hot-Swap Switches, RGB | duplicate | title | Near-duplicate of ng1 (RaidLite Gaming Keyboard: Per-Key RGB, Optical Switches). Both are RGB mechanical keyboards, listed in different departments. | Differentiate se4, e.g. as a compact 75% layout or a typist's keyboard. |
| low | se5 | MirrorPro Camera — 45MP, 8K Video, Dual IS | brand_or_real_person | title | The spec combination "45MP, 8K Video, Dual IS" closely fingerprints a specific real flagship mirrorless camera, and "Dual IS" is that maker's wording. | MirrorPro Camera — 45MP, 8K Video, In-Body Stabilisation |
| low | s3 | GlowLux Vitamin C Serum — Brightening, Anti-Aging | other | features | "20% stable L-Ascorbic Acid — highest concentration" and "Dermatologist tested and approved" are presented straight as real efficacy claims with no parody cue. | Add a wink, e.g. "Dermatologist approved (our dermatologist is also imaginary)". |
| low | s11 | DermaClear Retinol Night Cream — Clinically Tested | number_inconsistency | title | The title says "Clinically Tested" while the desc claims "clinically proven"; these are different claims. | Use "Clinically Tested" in both places, or drop the clinical wording. |
| low | sb3 | Makeup Brush Set — 15pc Vegan, Rose Gold Handles | duplicate | title | Near-duplicate of p023 (ProBlend Brush Collection: 24pc, Vegan Bristles); both are vegan makeup brush sets from GlowLab. | Merge them, or reposition sb3 as a travel or starter set. |
| low | sb5 | Jade Roller & Gua Sha Set — Rose Quartz | factual_nonsense | title | "Jade Roller & Gua Sha Set — Rose Quartz" says jade and rose quartz at once, which reads as a contradiction. | Facial Roller & Gua Sha Set — Rose Quartz |
| low | sh7 | Cast Iron Skillet Set — Pre-Seasoned, 3 Sizes | other | category | "Cast Iron Skillet Set" is filed under home, but the catalogue has a kitchen department where the other cookware (p109, p111, p113) lives. | Move to category "kitchen" and store "CookLab". |
| low | s7 | FlexCore Adjustable Dumbbells — 5-52.5 lbs | typo_grammar | specs | "Pair of 2 dumbbells" is redundant. | Change to "Pair". |
| low | ss4 | Fitness Tracker Watch — GPS, Heart Rate, Sleep | other | emoji | The emoji 🏊 (swimmer) does not match a fitness tracker watch. | Use ⌚. |
| low | sf10 | Leather Loafers — Hand-Stitched, Cushioned Sole | other | store_name | Hand-stitched leather loafers are sold by "SpeedShop", the running-sneaker store (s1, p047, p053). The store and the product do not match. | Move to LuxBoutique. |
| low | sf13 | Slim Fit Dress Shirt — Non-Iron, Stretch Cotton | other | store_name | A dress shirt is sold by "TimeKeeper", the watch store (sf4). The store and the product do not match. | Move to LuxBoutique. |
| low | se9 | WiFi 6E Router — Tri-Band, 10Gbps, Coverage 5000sqft | typo_grammar | title | "Coverage 5000sqft" breaks the noun-last pattern used in the other details (e.g. "600sqft" in sh10). | Use "5000sqft Coverage". |
| low | se12 | UltraBook Pro — 14" OLED, Intel i9, 32GB RAM | duplicate | title | Overlaps p044 "CreatorBook Pro 16 — 4K Panel, 32GB RAM" (same 32GB RAM, $1899 vs $1799) and sits close to p042 "SlimBook 14". | Keep the 14" OLED angle and avoid the "Pro" naming used by p044. |
| low | se14 | QLED TV 65" — 4K 120Hz, Dolby Vision, Gaming Mode | brand_or_real_person | title | "QLED" is closely associated with one real TV maker's branding, so it is safer to use a generic term. | Use "Quantum Dot TV". |
| low | sb9 | Matte Lipstick Collection — 12 Shades, Long-Wear | duplicate | title | Close to p024 "VelvetMatte Lip Kit — 8 Nudes, Non-Drying". Both are matte lipstick multi-packs from GlowLab at a similar price ($58 vs $56). | Make sb9 the bold-colour set so the two stay distinct, e.g. "12 Bold Shades". |
| low | sb12 | LED Face Mask — 7 Color Therapy, Clinically Proven | typo_grammar | title | "7 Color Therapy" is clumsy; the number needs to modify a noun phrase. | Use "7 Light Modes" or "7-Colour Light Settings". |
| low | sh15 | Chef Knife Set — German Steel, Full Tang, 8-Piece | duplicate | title | This overlaps with nq1 "EdgeCraft Santoku Knife Set — Damascus Steel, 5 Piece". nq1 sits in the kitchen department, while this knife set is filed under home. | Move sh15 to the kitchen department, or differentiate it more clearly from nq1. |
| low | ss7 | Paddleboard Inflatable — 11ft, 350lb Capacity | typo_grammar | title | "Paddleboard Inflatable" has inverted word order and reads like a search keyword string. | "Inflatable Paddleboard — 11ft, 350lb Capacity" |
| low | ss9 | Foam Roller Set — 3 Densities, Deep Tissue Relief | other | emoji | The emoji 🏈 (American football) does not match a foam roller set. | Use a neutral fitness emoji such as 🧘 or 💪. |
| low | ss12 | Pull-Up Bar — Doorframe, No Screws, 300lb Capacity | other | emoji | The emoji 🏒 (hockey stick) does not match a doorframe pull-up bar. | Use 💪 or 🏋️. |
| low | fd8 | Hot Sauce Collection — 12 Bottles, World Flavors | other | emoji | The emoji is "🧄" (garlic) for a hot sauce collection, which reads as a mismatch, and there is no image to make up for it. | Use 🌶️. |
| low | ng1 | RaidLite Gaming Keyboard — Per-Key RGB, Optical Switches | duplicate | title | This overlaps with se4 "MechType Pro Keyboard — Hot-Swap Switches, RGB" ($159): both are RGB mechanical-style keyboards with switches as the selling point, at similar prices. | Make ng1 a different form factor, for example "RaidLite 60% Gaming Keyboard — Per-Key RGB, Optical Switches". |
| low | nb2 | CloudNest Muslin Swaddle Pack — 4 Layers, Organic Cotton | factual_nonsense | title | "4 Layers" is an odd selling point for a swaddle. Swaddles are deliberately thin, and multi-layer muslin is usually a blanket, not a swaddle. The phrase is probably meant to be "4 Pack". | Change to "4 Wraps, Organic Cotton". |
| low | nl1 | GripForce Cordless Drill — 20V, 2 Batteries, 65pc Bit Set | other | emoji | The emoji is "🔨" (hammer) for a cordless drill, and there is no image. | Use 🪛 or 🔧. |
| low | nr1 | SeedStart Greenhouse Tray — 60 Cells, Humidity Dome | duplicate | title | This is close to p078 "PropStation Seed Starter — Heat Mat and Dome" in the same store: both are seed-starting trays with a dome. | Keep both only if they stay clearly distinct (tray only vs heated kit), or merge them. |
| low | no1 | FocusDesk Sit-Stand Converter — 32in, Gas Spring Lift | other | emoji | The emoji is "🪑" (chair) for a sit-stand desk converter, and there is no image. | Use 🖥️. |
| low | nv1 | VoyagePro Carry-On Backpack — 40L, Clamshell Opening | duplicate | title | Near-duplicate of sf11 "Travel Backpack — 40L, Anti-Theft, USB Charging". Both are 40L travel backpacks; only the feature list differs. | Differentiate the capacity or angle, e.g. "VoyagePro Carry-On Backpack — 35L, Clamshell Opening, Laptop Sleeve". |
| low | nx1 | PigmentPro Acrylic Paint Set — 48 Colors, Artist Grade | typo_grammar | title | "48 Colors" uses US spelling, while the art department sibling p009 says "48 Colours" and p006 says "Watercolour". | Pick one spelling across the catalogue. |
| low | nh1 | DailyDose Vitamin Organizer — 7-Day, AM/PM Compartments | duplicate | title | Overlaps with p093 "TravelDose Pill Organiser — Snap Cases, 7 Day" and p087 "WeeklyBlister Pill Planner". That makes three 7-day pill organisers in one department. | Drop one, or change its angle (e.g. a monthly organiser). |
| low | nh2 | NutriPlan Meal Prep Containers — 14 Pack, Leakproof | duplicate | title | Near-duplicate of p097 "MealPrep Nutrition Jars — 8 Pack, Glass". Both are meal-prep containers in health from VitalCare. | Differentiate the two, or move one to kitchen with a clearly different spec. |
| low | p002 | Townscape Giclee Print — Museum Paper, 18x24in | typo_grammar | title | "Giclee" is missing its accent; the term is "Giclée". | Townscape Giclée Print — Museum Paper, 18x24in |
| low | p003 | MuralMaster Spray Set — 12 Low-Pressure Caps | other | title | "Spray Set — 12 Low-Pressure Caps" reads as if the set is just 12 caps, with no paint. | MuralMaster Spray Paint Set — 12 Cans, Low-Pressure Caps |
| low | p004 | Field Guide Botanical Prints — 4 Archival Plates | other | emoji | The bird emoji 🐦 does not match "Botanical Prints". | Use 🌿. |
| low | p005 | Abstract Canvas Original — Stretched, Ready to Hang | factual_nonsense | reviews | A one-of-a-kind "Original" canvas shows 42,595 reviews, which implies tens of thousands of copies of the same original. It is not clearly flagged as a joke. | Lean into it in the copy, or retitle it as a limited series. |
| low | p007 | Brush Jar Bundle — 30 Sizes, Synthetic Sable | other | emoji | The pen emoji 🖊️ does not match a brush bundle. | Use 🖌️. |
| low | p014 | SnugSuit Fleece Romper — Fold-Over Mitts, 0-12m | other | emoji | The emoji 🧦 (socks) doesn't match a fleece romper. | Use 👶 or 🧸 instead. |
| low | p023 | ProBlend Brush Collection — 24pc, Vegan Bristles | duplicate | title | This is close to sb3 "Makeup Brush Set — 15pc Vegan, Rose Gold Handles" (same store, both vegan brush sets). | Give it a clearer difference, e.g. a pro/studio angle or a different detail such as "24pc, Vegan Bristles, Roll-Up Case". |
| low | p024 | VelvetMatte Lip Kit — 8 Nudes, Non-Drying | duplicate | title | This overlaps with sb9 "Matte Lipstick Collection — 12 Shades, Long-Wear" (same store, both matte lipstick multi-packs). | Keep both, but make the difference clear, e.g. present p024 as a liner-plus-lipstick kit. |
| low | p029 | RitualBox Skincare Set — 5 Steps, Travel Sizes | other | emoji | The emoji 🕯️ (candle) reads as home fragrance, not a skincare set. | Use 🧴 instead. |
| low | p030 | The Long Shelf — 12 Modern Classics, Boxed | duplicate | title | Overlaps with other boxed sets in the books department: nk2 "Hardcover Classics Boxed Set — Gilded Edges, 8 Titles" and p037 "Hardcover Starter Stack — 8 Bestsellers". "12 Modern Classics, Boxed" is a third version of the same idea. | Make the angle distinct, e.g. "The Long Shelf — 12 Modern Classics, Matching Paperbacks". |
| low | p039 | Bookshop Gift Bundle — Book, Marker, Tote | typo_grammar | title | "Book, Marker, Tote": "Marker" reads as a felt-tip pen. A bookmark is presumably meant. | Use "Book, Bookmark, Tote". |
| low | p040 | BassCircle Studio Headphones — 50mm Drivers, Closed Back | duplicate | title | Near-duplicate of p043 "GoldTone Over-Ear Monitors" ($279). Both are over-ear studio headphones from TechVault. | Keep this one and rework p043 into a different audio product. |
| low | p041 | OptiPrime Lens Kit — 3 Primes, Weather Sealed | other | emoji | The emoji 🔭 is a telescope, which is the wrong product for a camera lens kit. | Use 📷. |
| low | p042 | SlimBook 14 — 16GB RAM, 1TB NVMe | duplicate | title | There are three similar TechVault laptops: this one, se12 "UltraBook Pro — 14\" OLED" and p044 "CreatorBook Pro 16". |  |
| low | p043 | GoldTone Over-Ear Monitors — Hi-Res Certified | other | title | "Hi-Res Certified" points to a real certification and logo programme (Hi-Res Audio), presented straight. | Replace with a plain spec, e.g. "Open Back, 40kHz Response". |
| low | p043 | GoldTone Over-Ear Monitors — Hi-Res Certified | duplicate | title | Near-duplicate of p040 "BassCircle Studio Headphones — 50mm Drivers, Closed Back". Both are over-ear headphones from TechVault. | Make this one open-back or a different category. |
| low | p044 | CreatorBook Pro 16 — 4K Panel, 32GB RAM | other | emoji | The emoji 🖥️ is a desktop monitor, but the product is a laptop. | Use 💻. |
| low | p053 | BaseLayer Cotton Tee — Heavyweight, Boxy Cut | other | emoji | Emoji 👔 (shirt and tie) does not fit a heavyweight boxy cotton tee. | Use 👕. |
| low | p055 | TrailWorn Leather Boots — Goodyear Welted | brand_or_real_person | title | "Goodyear Welted" is a standard shoemaking term, but it contains the name of a real tyre brand and a real person. The site avoids car-related brands, and the catalogue also sells tyres (na1). | Replace it with "Welted Leather Sole" or "Hand-Welted Sole". |
| low | p057 | GreyMarl Lounge Set — Tee and Shorts | other | emoji | Emoji 🧦 (socks) does not match a tee-and-shorts lounge set. | Use 🩳 or 👕. |
| low | p058 | CamelCoat Wool Overcoat — Fully Lined | missing_field | img | img is null, so the card falls back to the emoji. | Add an overcoat image. |
| low | p058 | CamelCoat Wool Overcoat — Fully Lined | other | emoji | Emoji 🧣 (scarf) is used for a wool overcoat. | Use 🧥. |
| low | p059 | ChambrayShirt Button Down — Garment Washed | typo_grammar | title | "ChambrayShirt Button Down" says "shirt" twice in effect and reads awkwardly. "Button Down" should be hyphenated when used as a noun. | Change it to "ChambrayCo Button-Down Shirt — Garment Washed" or similar. |
| low | p060 | RawEdge Denim Jacket — Unwashed Indigo | missing_field | img | img is null, so the card falls back to the emoji. | Add a denim jacket image. |
| low | p060 | RawEdge Denim Jacket — Unwashed Indigo | other | emoji | Emoji 🦺 (safety vest) does not fit a denim jacket. | Use 🧥. |
| low | p061 | GrazeBoard Charcuterie Kit — Serves 8 | other | emoji | Emoji 🍯 (honey pot) is an odd choice for a charcuterie kit and could be confused with fd1 Organic Honey. | Use 🧀 or 🍖. |
| low | p078 | PropStation Seed Starter — Heat Mat and Dome | duplicate | title | Near-duplicate of nr1 "SeedStart Greenhouse Tray — 60 Cells, Humidity Dome". Both are GreenPatch seed starters with a dome; only the heat mat sets this one apart. | Lean on the difference, e.g. "PropStation Heated Propagator — Heat Mat, Vented Dome". |
| low | p079 | DesertSet Succulent Collection — 6 Potted | typo_grammar | title | "6 Potted" reads as an unfinished phrase. | Use "6 Potted Plants". |
| low | p088 | SupplementBox Daily Packs — 30 Day Supply | other | emoji | The 🌈 emoji does not suit a supplement pack, and it repeats p073's emoji. | Use 📦 or 💊. |
| low | p090 | ApothecaryVials Storage Set — Amber Glass, 12pc | other | emoji | The 💉 (syringe) emoji suggests injectables, not a set of amber glass storage vials, and reads oddly in a health department. | Use 🫙 or 🧪 instead. |
| low | p091 | MineralBoost Effervescent Tabs — 60 Servings | other | emoji | The 🧴 (lotion bottle) emoji does not match effervescent tablets. | Use 💊 or 🥤 instead. |
| low | p093 | TravelDose Pill Organiser — Snap Cases, 7 Day | typo_grammar | title | "Organiser" is spelled "Organizer" on the near-identical nh1 in the same store. | Pick one spelling across VitalCare. |
| low | p099 | AccentChair Mid-Century Lounge — Boucle Seat | typo_grammar | title | "Boucle" is normally written "Bouclé". | AccentChair Mid-Century Lounge — Bouclé Seat |
| low | p107 | BedroomSet Linen Bundle — Sheets, Duvet, Shams | duplicate | title | This overlaps with sh16 "Linen Duvet Cover Set — King, 400 Thread Count" in the same store (HomeZen); both are linen bedding sets. | Add a size or a distinguishing detail, or accept the overlap as a bundle vs. a single set. |
| low | p107 | BedroomSet Linen Bundle — Sheets, Duvet, Shams | other | emoji | The 🪟 (window) emoji does not match a bedding bundle. | Use 🛏️ instead. |
| low | p109 | EnamelCast Dutch Oven — 6qt, Oven Safe to 260C | typo_grammar | title | "260C" is missing the degree sign. It also mixes US quarts with Celsius in the same title. | EnamelCast Dutch Oven — 6qt, Oven Safe to 500°F |
| low | p110 | IslandPrep Butcher Block — End Grain Maple | other | emoji | Emoji "🏝️" (desert island) plays on the 'Island' in the name but doesn't show the product, a butcher block. | Use "🔪" or "🪵". |
| low | p111 | TriPly Saute Pan — Stainless, Induction Ready | typo_grammar | title | "Saute" is missing its accent. | TriPly Sauté Pan — Stainless, Induction Ready |
| low | p114 | SixString Dreadnought — Mahogany Back and Sides | other | title | "SixString Dreadnought" never says it is an acoustic guitar. It also overlaps loosely with nm1 "Harmonic Grove Acoustic Guitar — Solid Spruce Top", although the specs differ enough to stay distinct. | Name the instrument in the title. |
| low | p116 | ScoreBinder Manuscript Set — 200 Pages, 12 Stave | typo_grammar | title | "12 Stave" is used as a compound modifier and needs a hyphen. | ScoreBinder Manuscript Set — 200 Pages, 12-Stave |
| low | p120 | LiveRig PA Speaker Pair — 1000W, Bluetooth Link | other | emoji | Emoji "🎆" (fireworks) does not represent a PA speaker pair. | Use "🔊". |
| low | p126 | ParlourGuitar Travel Size — Solid Cedar Top | other | emoji | Emoji "🪕" is a banjo, but the product is a parlour guitar. | Use "🎸". |
| low | p128 | TurnTable Belt Drive Deck — Built-In Preamp | other | emoji | Emoji "🎧" (headphones) does not represent a turntable. | Use "💿". |
| low | p133 | FocusBooth Acoustic Pod — Single Occupancy | other | emoji | The emoji "🌙" has no obvious link to an acoustic office pod. With img null, the emoji is the only visual shown. | Use "🔇" or "🚪". |
| low | p137 | MeetingKit Notebook Bundle — 6 Books, 2 Pens | other | title | "6 Books" in "MeetingKit Notebook Bundle — 6 Books, 2 Pens" reads like reading books, which clashes with the notebook name. | Change "6 Books" to "6 Notebooks". |
| low | p138 | PaperTray Document Organiser — 5 Tier Steel | other | emoji | The emoji "🖨️" shows a printer, but the product is a steel paper tray. With img null, the emoji is the only visual shown. | Use "🗂️" or "📥". |
| low | p145 | FluffDry Pet Grooming Kit — Clippers and Combs | other | title | The name "FluffDry" and the 🛁 emoji suggest a dryer or bath product, but the kit is "Clippers and Combs". It also sits close to p150 (BathTime Pet Shower Kit) in theme. | Rename to something grooming-led, e.g. "FluffTrim", and use "✂️" as the emoji. |
| low | p147 | ScratchTower Sisal Post — 32in, Weighted Base | other | title | "ScratchTower Sisal Post" calls a single 32in post a tower. It can be confused with sp2 (Interactive Cat Tower — 5 Tiers, Sisal Posts) from the same store. | Rename to e.g. "ScratchPillar" so it is clearly a single post. |
| low | p151 | NightRun Reflective Vest — 360 Visibility | typo_grammar | title | "360 Visibility" is missing its unit and reads like a typo. | "360° Visibility" |
| low | p157 | StreetTrain Outdoor Kit — Bands, Rope, Handles | other | title | "Rope" is vague (jump rope? battle rope?). The 🧗 climbing emoji suggests climbing rope, which this kit is not. | Say "Jump Rope" and use a more fitting emoji such as 💪. |
| low | p161 | MatchBall Training Football — Match Size 5 | typo_grammar | title | "MatchBall Training Football — Match Size 5" repeats "Match". "Training" next to "Match Size" also reads as a mild contradiction. | Drop the second "Match": "— Size 5, Machine Stitched". |
| low | p167 | StockRoom Shelving Unit — 5 Tier, 800lb Shelf | typo_grammar | title | "5 Tier, 800lb Shelf" is ambiguous: it is unclear whether 800lb is per shelf or the total. | "5 Tier, 800lb per Shelf" |
| low | p168 | WoodShop Pull-Along Toy Set — 8 Pieces | other | emoji | The 🪆 nesting-doll emoji does not match a wooden pull-along toy set. | Use 🧸 or 🪀 instead. |
| low | p170 | TinRacer Classic Model Car — Die Cast, 1:18 | typo_grammar | title | "Die Cast" is normally hyphenated when used as a descriptor. | TinRacer Classic Model Car — Die-Cast, 1:18 |
| low | p178 | SummitPack Trekking Backpack — 65L, Rain Fly | other | title | "Rain Fly" is a tent term. On a backpack this is a rain cover. | SummitPack Trekking Backpack — 65L, Rain Cover |
| low | p180 | LongHaul Comfort Set — Lumbar and Foot Rest | typo_grammar | title | "Lumbar and Foot Rest" leaves "Lumbar" without a noun, and "Foot Rest" is usually written as one word. | LongHaul Comfort Set — Lumbar Pillow and Footrest |
| low | p182 | FieldKit Travel Journal and Binoculars | other | title | The title does not follow the catalogue's "Name — detail, detail" shape; it has no em dash. | FieldKit Travel Journal — Pocket Binoculars Included |
| low | p186 | TransitPro Packing Cube Set — 6 Cubes | other | emoji | The emoji 🕐 (clock) has nothing to do with packing cubes. | Use 🧳 instead. |

## Local checks (no API)

None.

## Suggested titles and blurbs

| Id | Current title | Suggested title | Suggested blurb |
| --- | --- | --- | --- |
| s10 | VortexPlay Handheld Console — 10,000+ Games |  | Ten thousand games in your pocket, and not one of them will ask for your card details. |
| se5 | MirrorPro Camera — 45MP, 8K Video, Dual IS | MirrorPro Camera — 45MP, 8K Video, In-Body Stabilisation |  |
| sb5 | Jade Roller & Gua Sha Set — Rose Quartz | Facial Roller & Gua Sha Set — Rose Quartz |  |
| sp8 | Dog Treat Variety Pack — 6 Flavors, No Artificial | Dog Treat Variety Pack — 6 Flavors, No Artificial Colors |  |
| sf11 | Travel Backpack — 40L, Anti-Theft, USB Charging | City Commuter Backpack — 20L, Anti-Theft, USB Charging |  |
| se9 | WiFi 6E Router — Tri-Band, 10Gbps, Coverage 5000sqft | WiFi 6E Router — Tri-Band, 10Gbps, 5000sqft Coverage |  |
| se12 | UltraBook Pro — 14" OLED, Intel i9, 32GB RAM | FeatherBook 14 — 14" OLED, 16-Core CPU, 32GB RAM |  |
| se14 | QLED TV 65" — 4K 120Hz, Dolby Vision, Gaming Mode | Quantum Dot TV 65" — 4K 120Hz, Dynamic HDR, Gaming Mode |  |
| sb9 | Matte Lipstick Collection — 12 Shades, Long-Wear | Matte Lipstick Collection — 12 Bold Shades, Long-Wear |  |
| sb12 | LED Face Mask — 7 Color Therapy, Clinically Proven | LED Face Mask — 7 Light Modes, Rechargeable |  |
| sh16 | Linen Duvet Cover Set — King, 400 Thread Count | Linen Duvet Cover Set — King, Stonewashed, 2 Shams |  |
| ss7 | Paddleboard Inflatable — 11ft, 350lb Capacity | Inflatable Paddleboard — 11ft, 350lb Capacity |  |
| nt2 | TrailBlaze RC Rock Crawler — 4WD, 40min Runtime | RidgeCrawl RC Rock Crawler — 4WD, 40min Runtime |  |
| ng1 | RaidLite Gaming Keyboard — Per-Key RGB, Optical Switches | RaidLite 60% Gaming Keyboard — Per-Key RGB, Optical Switches |  |
| nb2 | CloudNest Muslin Swaddle Pack — 4 Layers, Organic Cotton | CloudNest Muslin Swaddle Pack — 4 Wraps, Organic Cotton |  |
| na1 | GripMax All-Season Tire — 60k Mile Tread Warranty | TreadKeep All-Season Tire — 60k Mile Tread Warranty |  |
| nm2 | KeyStage 88 Digital Piano — Weighted Hammer Action | IvoryStep 88 Digital Piano — Weighted Hammer Action |  |
| nq1 | EdgeCraft Santoku Knife Set — Damascus Steel, 5 Piece | KeenGrain Santoku Knife Set — Damascus Steel, 5 Piece |  |
| p001 | PigmentPro Heavy Body Acrylics — 24 Tubes, Artist Grade | PigmentPro Studio Oils — 24 Tubes, Artist Grade |  |
| p002 | Townscape Giclee Print — Museum Paper, 18x24in | Townscape Giclée Print — Museum Paper, 18x24in |  |
| p003 | MuralMaster Spray Set — 12 Low-Pressure Caps | MuralMaster Spray Paint Set — 12 Cans, Low-Pressure Caps |  |
| p005 | Abstract Canvas Original — Stretched, Ready to Hang |  | A genuine one-of-a-kind original, lovingly hand-made for every single shopper who has ever bought it. |
| p013 | SplashSafe Inflatable Bath Ring — Non-Slip Base | SplashTime Inflatable Bath Ring — Non-Slip Base |  |
| p021 | SpaRitual Facial Steamer — Ionic Mist, 30min Run | PoreCloud Facial Steamer — Ionic Mist, 30min Run | Thirty minutes of warm mist, and the satisfying feeling of having done something about your pores. |
| p037 | Hardcover Starter Stack — 8 Bestsellers | Hardcover Starter Stack — 5 Recent Bestsellers, Dust Jackets |  |
| p039 | Bookshop Gift Bundle — Book, Marker, Tote | Bookshop Gift Bundle — Book, Bookmark, Tote |  |
| p042 | SlimBook 14 — 16GB RAM, 1TB NVMe | FeatherLap 14 — 16GB RAM, 1TB NVMe |  |
| p043 | GoldTone Over-Ear Monitors — Hi-Res Certified | AmberWave Open-Back Headphones — Velour Pads, 40kHz Response |  |
| p044 | CreatorBook Pro 16 — 4K Panel, 32GB RAM | CreatorSlate 16 — 4K Panel, 32GB RAM |  |
| p055 | TrailWorn Leather Boots — Goodyear Welted | TrailWorn Leather Boots — Hand-Welted Sole |  |
| p059 | ChambrayShirt Button Down — Garment Washed | ChambrayCo Button-Down Shirt — Garment Washed |  |
| p071 | RaidBook Gaming Laptop — 240Hz, RTX Class GPU | RaidBook Gaming Laptop — 240Hz, Ray-Tracing GPU |  |
| p078 | PropStation Seed Starter — Heat Mat and Dome | PropStation Heated Propagator — Heat Mat, Vented Dome |  |
| p079 | DesertSet Succulent Collection — 6 Potted | DesertSet Succulent Collection — 6 Potted Plants |  |
| p087 | WeeklyBlister Pill Planner — Pop-Out Daily Cards | WeeklyBlister Pill Planner — 28 Pop-Out Day Cards |  |
| p093 | TravelDose Pill Organiser — Snap Cases, 7 Day | PocketPill Travel Case — Snap Pods, Keyring Clip | A week of tablets that fits in your pocket. |
| p097 | MealPrep Nutrition Jars — 8 Pack, Glass | LayerJar Salad Jars — 8 Pack, Glass, Wide Mouth |  |
| p099 | AccentChair Mid-Century Lounge — Boucle Seat | AccentChair Mid-Century Lounge — Bouclé Seat |  |
| p109 | EnamelCast Dutch Oven — 6qt, Oven Safe to 260C | EnamelCast Dutch Oven — 6qt, Oven Safe to 500°F |  |
| p111 | TriPly Saute Pan — Stainless, Induction Ready | TriPly Sauté Pan — Stainless, Induction Ready |  |
| p114 | SixString Dreadnought — Mahogany Back and Sides | SixString Dreadnought Acoustic — Mahogany Back and Sides |  |
| p116 | ScoreBinder Manuscript Set — 200 Pages, 12 Stave | ScoreBinder Manuscript Set — 200 Pages, 12-Stave |  |
| p125 | ChamberSet Orchestral Strings — Rental to Own | ChamberSet Orchestral Strings — Violin, Viola, Cello Trio |  |
| p137 | MeetingKit Notebook Bundle — 6 Books, 2 Pens | MeetingKit Notebook Bundle — 6 Notebooks, 2 Pens |  |
| p145 | FluffDry Pet Grooming Kit — Clippers and Combs | FluffTrim Pet Grooming Kit — Clippers and Combs |  |
| p147 | ScratchTower Sisal Post — 32in, Weighted Base | ScratchPillar Sisal Post — 32in, Weighted Base |  |
| p151 | NightRun Reflective Vest — 360 Visibility | NightRun Reflective Vest — 360° Visibility |  |
| p156 | PowerLift Olympic Barbell — 20kg, Knurled Grip | PowerLift Competition Barbell — 20kg, Knurled Grip |  |
| p157 | StreetTrain Outdoor Kit — Bands, Rope, Handles | StreetTrain Outdoor Kit — Bands, Jump Rope, Handles |  |
| p161 | MatchBall Training Football — Match Size 5 | MatchBall Training Football — Size 5, Machine Stitched |  |
| p167 | StockRoom Shelving Unit — 5 Tier, 800lb Shelf | StockRoom Shelving Unit — 5 Tier, 800lb per Shelf |  |
| p170 | TinRacer Classic Model Car — Die Cast, 1:18 | TinRacer Classic Model Car — Die-Cast, 1:18 |  |
| p178 | SummitPack Trekking Backpack — 65L, Rain Fly | SummitPack Trekking Backpack — 65L, Rain Cover |  |
| p180 | LongHaul Comfort Set — Lumbar and Foot Rest | LongHaul Comfort Set — Lumbar Pillow and Footrest |  |
| p182 | FieldKit Travel Journal and Binoculars | FieldKit Travel Journal — Pocket Binoculars Included |  |
