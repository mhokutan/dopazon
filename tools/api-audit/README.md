# Dopazon API audit

One Node script (`audit.mjs`, Node 20+, only dependency `@anthropic-ai/sdk`) that
reads the site and asks Claude to review it. It writes reports and nothing else:
no site file is modified, Supabase is never contacted, `.env` files are never read.

| Task | What it does | Report |
|---|---|---|
| `catalog` | Reviews all products in `catalog.js` in batches of 20: typos, flat or offensive jokes, nonsense, brand / real-person / passing-off risk, number mismatches, duplicates, missing fields, better titles and blurbs | `catalog.md` |
| `pages` | Free local checks on every `.html` page (title, description, Open Graph, canonical, headings, alt text, labels, lang, internal links against files and `vercel.json`, affiliate disclosure, store-like wording), then a copy review per page by the model | `pages.md` |
| `ideas` | New product ideas across the existing departments, in the catalogue's data shape. Draft only, not added to the site | `ideas.md`, `ideas.json` |
| `growth` | One long, prioritized list of concrete changes to raise visits and affiliate clicks, each with file and effort | `growth.md` |

Reports land in `docs/api-audit/<date>/` at the repo root (`--out DIR` to change).

## Run it (Mac, from the repo root)

Store the key once in the Keychain (it asks for the key; nothing lands in shell history):

```sh
security add-generic-password -a "$USER" -s anthropic-api -w
```

Dry run (sends nothing, needs no key; prints requests, tokens and dollars per task):

```sh
(cd tools/api-audit && npm i) && node tools/api-audit/audit.mjs --dry-run --date 2026-12-21
```

Real run:

```sh
(cd tools/api-audit && npm i) && node tools/api-audit/audit.mjs --date 2026-12-21
```

The key is read from `ANTHROPIC_API_KEY` first, then from the Keychain item above.
It is never printed or written anywhere. Without a key the script exits and sends nothing.

## Options

| Flag | Default | Meaning |
|---|---|---|
| `--date YYYY-MM-DD` | required | Names the report folder |
| `--dry-run` | off | Estimate only, nothing is sent |
| `--local-only` | off | Only the free local checks (`catalog.md`, `pages.md`), no key needed |
| `--only <task>` | all | `catalog`, `pages`, `ideas` or `growth` |
| `--limit <n>` | none | At most n requests per task (cheap trial: `--only catalog --limit 1`) |
| `--ideas <n>` | 120 | Number of product ideas |
| `--model <id>` | `claude-sonnet-5-5` | For example `claude-opus-5-5`. The model must be in the price table |
| `--effort <level>` | `medium` (`high` for growth) | `low`, `medium`, `high`, `xhigh`, `max`. Higher costs more output tokens |
| `--budget-usd <n>` | 60 | Checked before every request; the run stops cleanly when the next request, estimated x1.5, no longer fits, and the reports say so |
| `--no-fallbacks` | off | Do not ask the API to retry a declined request on another model |

## Good to know

- **Check the price table** at the top of `audit.mjs` before a real run. Costs shown
  are computed from that table and the token counts the API returns, not from the invoice.
- **Resume:** every finished request is saved in `tools/api-audit/.cache/` (gitignored).
  If a run breaks or hits the budget, run the same command again; finished requests
  cost nothing. Delete the folder to start fresh.
- Rate limits and server errors are retried by the SDK with backoff (6 retries).
  Declined, cut-off or invalid replies are never used; they are listed at the end of the report.
- Local checks use pattern matching on the HTML, not a browser. Content built by
  JavaScript at runtime is only partly seen.
- **Before merging to `main`:** Vercel serves everything that `.vercelignore` does not
  list. Add `tools/` and `docs/` there, or the reports and `ideas.json` become public URLs.
