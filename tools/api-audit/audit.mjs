#!/usr/bin/env node
// Dopazon API audit: reads the static site, asks Claude for a content review,
// and writes Markdown reports. It never modifies site files, never talks to
// Supabase and never reads .env files. See README.md next to this file.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// ---------------------------------------------------------------------------
// PRICE TABLE: VERIFY BEFORE RUNNING (https://platform.claude.com/docs/en/about-claude/pricing)
// USD per 1M tokens, first-party Claude API, as cached on 2026-12-10.
// cacheRead is the price of cached input; cache writes cost input x 1.25.
// A model that is not listed here is refused, so the budget is never a guess.
// ---------------------------------------------------------------------------
const PRICES = {
  'claude-sonnet-5-5': { input: 2.0, output: 10.0, cacheRead: 0.1 },
  'claude-sonnet-5-6': { input: 2.0, output: 10.0, cacheRead: 0.1 },
  'claude-opus-5-5': { input: 4.0, output: 20.0, cacheRead: 0.2 },
  'claude-opus-5-6': { input: 4.0, output: 20.0, cacheRead: 0.2 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5, cacheRead: 0.01 },
  'claude-fable-5-2': { input: 8.0, output: 40.0, cacheRead: 0.2 },
};
const CACHE_WRITE_MULTIPLIER = 1.25;
const SAFETY_FACTOR = 1.5; // a request must fit the remaining budget at estimate x 1.5
const CHARS_PER_TOKEN = 3; // rough and deliberately pessimistic; no network call
const THINKING_OVERHEAD = 1.5; // thinking tokens are billed as output
const DEFAULT_MODEL = 'claude-sonnet-5-5';
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';
const TASKS = ['catalog', 'pages', 'ideas', 'growth'];

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CACHE_DIR = path.join(HERE, '.cache');

// ----------------------------------------------------------------- helpers
const maskSecrets = (s) => String(s).replace(/sk-ant-[A-Za-z0-9_-]+/g, 'sk-ant-***');
const log = (...a) => console.log(...a.map(maskSecrets));
const fail = (msg) => {
  console.error(maskSecrets(msg));
  process.exit(1);
};
const estTokens = (text) => Math.ceil(String(text).length / CHARS_PER_TOKEN);
const usd = (n) => `$${n.toFixed(2)}`;
const mdCell = (v) =>
  String(v ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
const mdTable = (head, rows) =>
  [`| ${head.join(' | ')} |`, `| ${head.map(() => '---').join(' | ')} |`]
    .concat(rows.map((r) => `| ${r.map(mdCell).join(' | ')} |`))
    .join('\n');
const SEV_ORDER = { high: 0, medium: 1, low: 2 };
const bySeverity = (a, b) => (SEV_ORDER[a.severity] ?? 3) - (SEV_ORDER[b.severity] ?? 3);
const countSeverity = (list) => {
  const c = { high: 0, medium: 0, low: 0 };
  for (const f of list) if (f.severity in c) c[f.severity] += 1;
  return c;
};
const normTitle = (t) =>
  String(t)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// -------------------------------------------------------------------- args
function parseArgs(argv) {
  const opts = {
    model: DEFAULT_MODEL,
    budget: 60,
    dryRun: false,
    localOnly: false,
    only: null,
    limit: null,
    ideas: 120,
    date: null,
    effort: null,
    fallbacks: true,
    site: path.resolve(HERE, '..', '..'),
    out: null,
  };
  const value = (i, flag) => {
    if (i + 1 >= argv.length) fail(`Missing value for ${flag}`);
    return argv[i + 1];
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--local-only') opts.localOnly = true;
    else if (a === '--no-fallbacks') opts.fallbacks = false;
    else if (a === '--model') opts.model = value(i++, a);
    else if (a === '--budget-usd') opts.budget = Number(value(i++, a));
    else if (a === '--only') opts.only = value(i++, a);
    else if (a === '--limit') opts.limit = Number(value(i++, a));
    else if (a === '--ideas') opts.ideas = Number(value(i++, a));
    else if (a === '--date') opts.date = value(i++, a);
    else if (a === '--effort') opts.effort = value(i++, a);
    else if (a === '--site') opts.site = path.resolve(value(i++, a));
    else if (a === '--out') opts.out = path.resolve(value(i++, a));
    else if (a === '--help' || a === '-h') {
      log(
        'Usage: node audit.mjs --date YYYY-MM-DD [--dry-run] [--local-only] [--only catalog|pages|ideas|growth]\n' +
          '       [--limit N] [--ideas N] [--model ID] [--effort low|medium|high|xhigh|max] [--budget-usd N]\n' +
          '       [--no-fallbacks] [--site DIR] [--out DIR]',
      );
      process.exit(0);
    } else fail(`Unknown argument: ${a} (see --help)`);
  }
  if (opts.only && !TASKS.includes(opts.only)) fail(`--only must be one of: ${TASKS.join(', ')}`);
  if (!Number.isFinite(opts.budget) || opts.budget < 0) fail('--budget-usd must be a number >= 0');
  if (opts.limit !== null && (!Number.isInteger(opts.limit) || opts.limit < 1)) fail('--limit must be an integer >= 1');
  if (!Number.isInteger(opts.ideas) || opts.ideas < 1) fail('--ideas must be an integer >= 1');
  if (opts.effort && !['low', 'medium', 'high', 'xhigh', 'max'].includes(opts.effort)) fail('--effort is not a valid level');
  if (opts.date !== null && !/^\d{4}-\d{2}-\d{2}$/.test(opts.date)) fail('--date must be YYYY-MM-DD');
  // Report folders are named only from --date; the clock is never used for file names.
  if (!opts.dryRun && !opts.date) fail('--date YYYY-MM-DD is required (it names the report folder)');
  if (!PRICES[opts.model]) {
    fail(`No price for model "${opts.model}". Add it to PRICES at the top of audit.mjs (known: ${Object.keys(PRICES).join(', ')}).`);
  }
  if (!opts.out && opts.date) opts.out = path.join(opts.site, 'docs', 'api-audit', opts.date);
  return opts;
}

// --------------------------------------------------------------------- key
// Order: env, then the macOS Keychain. The key is only handed to the SDK
// client; it is never printed, logged or written to disk.
function readApiKey() {
  const env = (process.env.ANTHROPIC_API_KEY || '').trim();
  if (env) return env;
  if (process.platform === 'darwin') {
    try {
      const user = process.env.USER || os.userInfo().username;
      const out = execFileSync('security', ['find-generic-password', '-a', user, '-s', 'anthropic-api', '-w'], {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
        timeout: 15000,
      });
      if (out.trim()) return out.trim();
    } catch {
      // No Keychain item, or access denied: fall through silently.
    }
  }
  return null;
}

// --------------------------------------------------------------- site load
const readSiteFile = (site, name) => fs.readFileSync(path.join(site, name), 'utf8');

function loadCatalog(site) {
  // catalog.js declares top-level consts; evaluate it in an empty sandbox and
  // return the two arrays from the same script so their bindings are visible.
  const code = `${readSiteFile(site, 'catalog.js')}\n;({ DZ_CATALOG, DZ_DETAILS: typeof DZ_DETAILS === 'undefined' ? [] : DZ_DETAILS });`;
  const result = vm.runInNewContext(code, Object.create(null), { timeout: 5000, filename: 'catalog.js' });
  // Round-trip through JSON so nothing from the sandbox realm leaks out.
  const { DZ_CATALOG, DZ_DETAILS } = JSON.parse(JSON.stringify(result));
  if (!Array.isArray(DZ_CATALOG) || DZ_CATALOG.length === 0) fail('catalog.js did not yield a DZ_CATALOG array');
  const detailById = new Map(DZ_DETAILS.map((d) => [d.id, d]));
  const products = DZ_CATALOG.map((p) => ({ ...p, detail: detailById.get(p.id) || null }));
  return { catalog: DZ_CATALOG, details: DZ_DETAILS, products };
}

const BRAND_WORDS = [
  'Amazon', 'Prime', 'Nike', 'Adidas', 'Apple', 'iPhone', 'iPad', 'MacBook', 'AirPods', 'Gucci', 'Chanel', 'Prada',
  'Louis Vuitton', 'Hermes', 'Rolex', 'LEGO', 'PS5', 'PlayStation', 'Xbox', 'Nintendo', 'Sony', 'Samsung', 'JBL',
  'Bose', 'DeWalt', 'Dyson', 'Tesla', 'BMW', 'Mercedes', 'Toyota', 'Ford', 'Disney', 'Marvel', 'Barbie', 'Pokemon',
  'Starbucks', 'Coca-Cola', 'Pepsi', 'Google', 'Microsoft', 'Kindle', 'Alexa', 'Fitbit', 'GoPro', 'Yeti', 'Stanley',
  'Air Max', 'Jordan', 'Levi', 'Ray-Ban', 'Oakley', 'Patagonia', 'North Face', 'Nespresso', 'KitchenAid', 'Vitamix',
];
function brandHits(text) {
  const hits = [];
  for (const w of BRAND_WORDS) {
    const re = new RegExp(`(^|[^A-Za-z0-9])${w.replace(/[-\s]/g, '[-\\s]?')}([^A-Za-z0-9]|$)`, 'i');
    if (re.test(text)) hits.push(w);
  }
  return hits;
}

function catalogLocalChecks({ catalog, details }) {
  const findings = [];
  const add = (severity, id, type, problem) => findings.push({ severity, id, type, problem });
  const required = ['id', 'emoji', 'title', 'price', 'category', 'stars', 'reviews', 'store_name'];
  const seenId = new Map();
  const seenTitle = new Map();
  for (const p of catalog) {
    for (const k of required) {
      if (p[k] === undefined || p[k] === null || p[k] === '') add('medium', p.id, 'missing_field', `Field "${k}" is missing or empty.`);
    }
    if (!('img' in p)) add('low', p.id, 'missing_field', 'Field "img" is absent (use null for the emoji card).');
    if (seenId.has(p.id)) add('high', p.id, 'duplicate', 'Duplicate product id in DZ_CATALOG.');
    seenId.set(p.id, p);
    const nt = normTitle(p.title || '');
    if (nt && seenTitle.has(nt)) add('medium', p.id, 'duplicate', `Same title as product ${seenTitle.get(nt)}.`);
    else if (nt) seenTitle.set(nt, p.id);
    if (typeof p.price !== 'number' || !(p.price > 0)) add('medium', p.id, 'number', `Price is not a positive number: ${JSON.stringify(p.price)}.`);
    if (typeof p.stars !== 'number' || p.stars < 1 || p.stars > 5) add('medium', p.id, 'number', `Stars out of range: ${JSON.stringify(p.stars)}.`);
    if (!Number.isInteger(p.reviews) || p.reviews < 0) add('low', p.id, 'number', `Reviews is not a whole number: ${JSON.stringify(p.reviews)}.`);
    const hits = brandHits(`${p.title} ${p.store_name}`);
    if (hits.length) add('medium', p.id, 'brand_word', `Title or store contains a watched word (${hits.join(', ')}); may be innocent, check by hand.`);
  }
  for (const d of details) {
    const p = seenId.get(d.id);
    if (!p) {
      add('medium', d.id, 'orphan_detail', 'DZ_DETAILS entry has no matching DZ_CATALOG product.');
      continue;
    }
    for (const k of ['price', 'category', 'stars', 'reviews']) {
      if (d[k] !== undefined && d[k] !== p[k]) add('medium', d.id, 'mismatch', `"${k}" differs: catalog ${JSON.stringify(p[k])}, detail ${JSON.stringify(d[k])}.`);
    }
    if (d.store !== undefined && d.store !== p.store_name) add('low', d.id, 'mismatch', `Store differs: catalog "${p.store_name}", detail "${d.store}".`);
    const hits = brandHits(`${d.title || ''} ${d.desc || ''} ${(d.features || []).join(' ')}`);
    if (hits.length) add('medium', d.id, 'brand_word', `Detail copy contains a watched word (${hits.join(', ')}); check by hand.`);
  }
  return findings.sort(bySeverity);
}

// ------------------------------------------------------------- HTML (local)
const AMAZON_PHRASES = [
  'Hello, sign in', 'Account & Lists', 'Returns & Orders', 'Deliver to', 'Buy Now', 'Sold by', 'Ships from',
  'Fulfillment', 'All Departments', 'Customers also viewed', 'Verified Purchase',
];
const decodeEntities = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i'));
  return m ? decodeEntities(m[2] ?? m[3] ?? m[4] ?? '') : null;
};
const tagsOf = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) || [];
const stripTags = (s) => decodeEntities(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function parsePage(file, html) {
  const noComments = html.replace(/<!--[\s\S]*?-->/g, '');
  const scripts = [];
  const staticHtml = noComments
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gi, (_, body) => {
      scripts.push(body);
      return ' ';
    })
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ');
  const meta = (key, value) => {
    const tag = tagsOf(staticHtml, 'meta').find((t) => (attr(t, key) || '').toLowerCase() === value);
    return tag ? attr(tag, 'content') : null;
  };
  const titleMatch = staticHtml.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const canonicalTag = tagsOf(staticHtml, 'link').find((t) => (attr(t, 'rel') || '').toLowerCase() === 'canonical');
  const headings = [...staticHtml.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => ({
    level: m[1].toLowerCase(),
    text: stripTags(m[2]),
  }));
  const bodyMatch = staticHtml.match(/<body\b[^>]*>([\s\S]*)<\/body>/i);
  const visibleText = stripTags(bodyMatch ? bodyMatch[1] : staticHtml);
  // Much of the copy is rendered by inline JS: collect sentence-like string
  // literals so the model (and the wording checks) can see them too.
  const scriptStrings = [];
  for (const body of scripts) {
    for (const m of body.matchAll(/'((?:[^'\\\n]|\\.){25,})'|"((?:[^"\\\n]|\\.){25,})"|`((?:[^`\\]|\\.){25,})`/g)) {
      const raw = (m[1] ?? m[2] ?? m[3]).replace(/\\(['"`])/g, '$1');
      const text = stripTags(raw.replace(/\$\{[^}]*\}/g, '…'));
      if (/[A-Za-z]{3,} [A-Za-z]{2,} [A-Za-z]{2,}/.test(text) && !/^https?:|[{};=]\s*$|function\s*\(|=>/.test(text)) scriptStrings.push(text);
    }
  }
  const htmlTag = tagsOf(noComments, 'html')[0] || '';
  return {
    file,
    html,
    staticHtml,
    scripts,
    lang: attr(htmlTag, 'lang'),
    title: titleMatch ? stripTags(titleMatch[1]) : null,
    description: meta('name', 'description'),
    robots: meta('name', 'robots'),
    viewport: meta('name', 'viewport'),
    og: {
      title: meta('property', 'og:title'),
      description: meta('property', 'og:description'),
      image: meta('property', 'og:image'),
      url: meta('property', 'og:url'),
    },
    canonical: canonicalTag ? attr(canonicalTag, 'href') : null,
    headings,
    visibleText,
    scriptStrings: [...new Set(scriptStrings)],
  };
}

function loadPages(site) {
  const files = fs
    .readdirSync(site)
    .filter((f) => f.toLowerCase().endsWith('.html'))
    .sort();
  return files.map((f) => parsePage(f, readSiteFile(site, f)));
}

function loadRewrites(site) {
  try {
    const cfg = JSON.parse(readSiteFile(site, 'vercel.json'));
    return new Map((cfg.rewrites || []).map((r) => [r.source, r.destination]));
  } catch {
    return new Map();
  }
}

function pagesLocalChecks(site, pages) {
  const findings = [];
  const add = (severity, file, type, problem) => findings.push({ severity, file, type, problem });
  const rewrites = loadRewrites(site);
  const exists = (rel) => {
    const abs = path.resolve(site, `.${rel.startsWith('/') ? rel : `/${rel}`}`);
    return abs.startsWith(site) && fs.existsSync(abs) && fs.statSync(abs).isFile();
  };
  // Returns null when the target resolves, otherwise a reason.
  const resolveLink = (raw) => {
    const url = raw.trim();
    if (!url || url.startsWith('#') || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return null; // external, mailto:, data:, ...
    if (url.includes('${') || url.includes("'+") || url.includes('"+')) return null; // built at runtime
    let p = url.split('#')[0].split('?')[0];
    if (!p) return null;
    if (!p.startsWith('/')) p = `/${p}`;
    if (p === '/') return exists('/index.html') ? null : 'index.html is missing';
    if (rewrites.has(p)) return exists(rewrites.get(p)) ? null : `rewrite target ${rewrites.get(p)} is missing`;
    if (exists(p)) return null;
    if (!path.extname(p) && exists(`${p}.html`)) return `${p}.html exists but vercel.json has no rewrite for ${p}`;
    return 'no such file and no rewrite';
  };

  for (const pg of pages) {
    const f = pg.file;
    const noindex = /noindex/i.test(pg.robots || '');
    if (!pg.lang) add('medium', f, 'a11y', '<html> has no lang attribute.');
    if (!pg.viewport) add('medium', f, 'seo', 'No viewport meta tag.');
    if (!pg.title) add('high', f, 'seo', 'No <title>.');
    else if (pg.title.length > 65) add('low', f, 'seo', `Title is ${pg.title.length} characters (search results cut at about 60).`);
    if (!noindex) {
      if (!pg.description) add('medium', f, 'seo', 'No meta description.');
      else if (pg.description.length < 50 || pg.description.length > 165) add('low', f, 'seo', `Meta description is ${pg.description.length} characters (aim for 50 to 160).`);
      const missingOg = Object.entries(pg.og).filter(([, v]) => !v).map(([k]) => `og:${k}`);
      if (missingOg.length) add('low', f, 'seo', `Missing Open Graph tags: ${missingOg.join(', ')}.`);
      if (!pg.canonical) add('low', f, 'seo', 'No canonical link.');
      else if (!/^https:\/\/www\.dopazon\.com\//.test(pg.canonical)) add('medium', f, 'seo', `Canonical does not point at https://www.dopazon.com/: ${pg.canonical}`);
    }
    const h1 = pg.headings.filter((h) => h.level === 'h1').length;
    if (h1 !== 1) add('low', f, 'seo', `Page has ${h1} static <h1> elements (expected 1; headings rendered by JS are not counted).`);

    // Images: static markup, plus <img> tags inside JS templates.
    const imgTags = tagsOf(pg.staticHtml, 'img').concat(pg.scripts.flatMap((s) => tagsOf(s, 'img')));
    const noAlt = imgTags.filter((t) => attr(t, 'alt') === null && !/\salt\b/i.test(t)).length;
    if (noAlt) add('medium', f, 'a11y', `${noAlt} <img> tag(s) without an alt attribute (static markup and JS templates).`);

    // Form controls without an accessible name (heuristic).
    const labelFor = new Set(tagsOf(pg.staticHtml, 'label').map((t) => attr(t, 'for')).filter(Boolean));
    const controls = ['input', 'select', 'textarea'].flatMap((n) => tagsOf(pg.staticHtml, n));
    const unnamed = controls.filter((t) => {
      const type = (attr(t, 'type') || '').toLowerCase();
      if (['hidden', 'submit', 'button', 'reset', 'image'].includes(type)) return false;
      if (attr(t, 'aria-label') || attr(t, 'aria-labelledby') || attr(t, 'title')) return false;
      const id = attr(t, 'id');
      return !(id && labelFor.has(id));
    });
    if (unnamed.length) {
      const names = unnamed.map((t) => attr(t, 'id') || attr(t, 'name') || attr(t, 'placeholder') || '?').slice(0, 6).join(', ');
      add('medium', f, 'a11y', `${unnamed.length} form control(s) with no <label for>, aria-label or title (${names}). A wrapping <label> is not detected.`);
    }
    const deadLinks = tagsOf(pg.staticHtml, 'a').filter((t) => attr(t, 'href') === '#').length;
    if (deadLinks) add('low', f, 'links', `${deadLinks} link(s) with href="#" (go nowhere without JS; use a <button> or a real URL).`);

    // Internal links and assets, static markup and string literals in scripts.
    const refs = new Set();
    for (const t of pg.staticHtml.match(/<[a-z][^>]*>/gi) || []) {
      for (const name of ['href', 'src']) {
        const v = attr(t, name);
        if (v !== null) refs.add(v);
      }
    }
    for (const s of pg.scripts) {
      for (const m of s.matchAll(/(?:href|src)\s*=\s*\\?["']([^"'\\]+)\\?["']/gi)) refs.add(m[1]);
      for (const m of s.matchAll(/location(?:\.href)?\s*=\s*["'`]([^"'`]+)["'`]/g)) refs.add(m[1]);
    }
    for (const ref of refs) {
      const reason = resolveLink(ref);
      if (reason) add('high', f, 'broken_link', `"${ref}": ${reason}.`);
    }

    // Affiliate links and their disclosure.
    const hasAffiliate = /amazon\.[a-z.]{2,6}\/|amzn\.to\/|tag=dopazon-20|rel\s*=\s*\\?["'][^"']*sponsored/i.test(pg.html);
    const hasDisclosure = /As an Amazon Associate/i.test(pg.html);
    if (hasAffiliate && !hasDisclosure) add('high', f, 'affiliate', 'Page has an affiliate/Amazon link but no "As an Amazon Associate, Dopazon earns from qualifying purchases" disclosure.');
    for (const t of pg.html.match(/<a\b[^>]*amazon\.[^>]*>/gi) || []) {
      if (!/sponsored/i.test(t)) add('high', f, 'affiliate', `Amazon link without rel="sponsored": ${t.slice(0, 120)}`);
      else if (!/data-placement/i.test(t)) add('medium', f, 'affiliate', `Affiliate link without data-placement (not counted by affiliate_click): ${t.slice(0, 120)}`);
    }

    // Wording that reads like the real store (CLAUDE.md rule 11).
    const allCopy = `${pg.title || ''} ${pg.description || ''} ${pg.visibleText} ${pg.scriptStrings.join(' ')}`;
    const phrases = AMAZON_PHRASES.filter((p) => allCopy.toLowerCase().includes(p.toLowerCase()));
    if (/(^|[^A-Za-z])Prime([^A-Za-z]|$)/.test(allCopy)) phrases.push('Prime');
    if (phrases.length) add('medium', f, 'real_store_wording', `Banned store phrasing present: ${phrases.join(', ')}.`);
    if (!/parody|not a real|nothing is charged|\$0|for free|fake/i.test(allCopy)) add('low', f, 'real_store_wording', 'Nothing in the page copy says this is a parody or that checkout is $0.');
  }

  // Sitemap against files.
  try {
    const xml = readSiteFile(site, 'sitemap.xml');
    const listed = new Set();
    for (const m of xml.matchAll(/<loc>\s*https?:\/\/[^/]+(\/[^<\s]*)\s*<\/loc>/g)) {
      listed.add(m[1]);
      const reason = resolveLink(m[1]);
      if (reason) add('high', 'sitemap.xml', 'broken_link', `${m[1]}: ${reason}.`);
    }
    const sourceByDest = new Map([...rewrites].map(([s, d]) => [d, s]));
    for (const pg of pages) {
      const urls = [`/${pg.file}`, sourceByDest.get(`/${pg.file}`), pg.file === 'index.html' ? '/' : null].filter(Boolean);
      if (!urls.some((u) => listed.has(u)) && !/noindex/i.test(pg.robots || '')) {
        add('low', pg.file, 'seo', 'Indexable page is not in sitemap.xml (fine for account pages if they get noindex instead).');
      }
    }
  } catch {
    add('medium', 'sitemap.xml', 'seo', 'sitemap.xml is missing or unreadable.');
  }
  return findings.sort(bySeverity);
}

// ------------------------------------------------------------ prompt pieces
function buildSystemPrompt({ products }) {
  // Deterministic text: it is the cached prefix shared by every request.
  const lines = products.map((p) => `${p.id} | ${p.category} | $${p.price} | ${p.title} | ${p.store_name}`);
  return [
    'You are a careful editor and reviewer for Dopazon (https://www.dopazon.com).',
    '',
    'About the site: Dopazon is a parody shopping site. Visitors browse, add to cart and "buy" for $0, which satisfies the urge to shop without spending. Nothing is sold or shipped. Revenue comes only from clearly disclosed Amazon affiliate links shown when a visitor says they would buy the real thing. It is a static site with one hand-written product catalogue and a set of parody service pages (DopaFood, DopaCar, ...).',
    '',
    'Rules the site follows, which you check against and never break in your own suggestions:',
    '- No real trademarks, brand names, real product lines, real people or look-alike names in titles, stores or copy (examples of what is banned: Nike, Apple, Gucci, LEGO, PS5, Xbox, Sony, JBL, DeWalt, Chanel, car makes). Invented names that are one letter away from a real brand count as a problem.',
    '- The site must not look or read like the well-known store it parodies ("passing off"). Banned phrasing includes: "Hello, sign in", "Account & Lists", "Returns & Orders", "Deliver to", "Prime", "Buy Now", "Sold by / Ships from / Fulfillment", "All Departments", "Customers also viewed", "Verified Purchase".',
    '- Reviews and ratings are jokes; nothing may present them as real customer reviews.',
    '- Copy is English. Humour is dry and kind: never at the expense of a protected group, a real person, or someone with a shopping problem.',
    '',
    'How to report: be specific and concrete. Quote the exact text you mean. Do not pad with generic advice, and do not report a problem you are not reasonably sure about; "no findings" is a valid answer. Severity: high = legal or trust risk, or plainly broken; medium = hurts quality or clarity; low = polish.',
    '',
    `The complete current catalogue (${products.length} products), one per line as "id | department | price | title | store":`,
    ...lines,
  ].join('\n');
}

const FINDING_TYPES = ['typo_grammar', 'flat_or_offensive_joke', 'factual_nonsense', 'brand_or_real_person', 'passing_off', 'number_inconsistency', 'duplicate', 'missing_field', 'other'];
const CATALOG_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['products'],
  properties: {
    products: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id', 'findings', 'suggested_title', 'suggested_blurb'],
        properties: {
          id: { type: 'string' },
          findings: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              required: ['severity', 'type', 'field', 'problem', 'suggestion'],
              properties: {
                severity: { type: 'string', enum: ['high', 'medium', 'low'] },
                type: { type: 'string', enum: FINDING_TYPES },
                field: { type: 'string', description: 'Which field the problem is in, e.g. title, desc, features, specs, price, store_name.' },
                problem: { type: 'string' },
                suggestion: { type: 'string', description: 'The concrete fix, or an empty string.' },
              },
            },
          },
          suggested_title: { type: ['string', 'null'], description: 'An improved title in the same "Name — detail, detail" shape, or null when the current one is fine.' },
          suggested_blurb: { type: ['string', 'null'], description: 'One sentence of product copy in the site tone, or null when it would add nothing.' },
        },
      },
    },
  },
};
const PAGE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['summary', 'findings'],
  properties: {
    summary: { type: 'string', description: 'Two sentences at most: what the page is for and its biggest copy problem, if any.' },
    findings: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['severity', 'type', 'quote', 'problem', 'suggestion'],
        properties: {
          severity: { type: 'string', enum: ['high', 'medium', 'low'] },
          type: { type: 'string', enum: ['seo', 'clarity', 'typo_grammar', 'reads_as_real_store', 'brand_or_real_person', 'flat_or_offensive_joke', 'missing_disclosure', 'other'] },
          quote: { type: 'string', description: 'The exact text concerned, or an empty string for something missing.' },
          problem: { type: 'string' },
          suggestion: { type: 'string', description: 'Replacement text or the concrete change.' },
        },
      },
    },
  },
};
const IDEAS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ideas'],
  properties: {
    ideas: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['emoji', 'title', 'price', 'stars', 'reviews', 'store_name', 'desc', 'features', 'specs'],
        properties: {
          emoji: { type: 'string', description: 'One emoji that shows the product.' },
          title: { type: 'string', description: 'Same shape as the catalogue: "Invented Name — detail, detail".' },
          price: { type: 'integer', description: 'Whole US dollars.' },
          stars: { type: 'number', description: 'Between 4.0 and 4.9, one decimal.' },
          reviews: { type: 'integer' },
          store_name: { type: 'string', description: 'An invented store; reuse an existing catalogue store when it fits.' },
          desc: { type: 'string', description: 'Two or three sentences.' },
          features: { type: 'array', items: { type: 'string' }, description: 'Four to six short bullet points.' },
          specs: {
            type: 'array',
            description: 'Four to six name/value pairs.',
            items: { type: 'object', additionalProperties: false, required: ['name', 'value'], properties: { name: { type: 'string' }, value: { type: 'string' } } },
          },
        },
      },
    },
  },
};

// ------------------------------------------------------------ task planning
// A request spec: { task, label, user, schema|null, maxTokens, estOutput, effort }.
function planCatalog(site, opts) {
  const { products } = site.catalogData;
  const size = 20;
  const specs = [];
  for (let i = 0; i < products.length; i += size) {
    const batch = products.slice(i, i + size);
    const user = [
      `Review these ${batch.length} catalogue products. Return one entry per product, in the same order, with the same id; "findings" is an empty array when the product is clean.`,
      'Check each for: typos and grammar; jokes that fall flat or could offend; factual nonsense that is not clearly parody (impossible specs presented straight); real trademark or brand names, real people, or look-alike names that create legal risk, including anything that could be read as passing off as the store being parodied; price or number inconsistencies between title, detail copy and fields; duplicates or near-duplicates of any other product in the full catalogue list you were given (name the other id); missing or empty fields.',
      'Give suggested_title and suggested_blurb only when they are a real improvement; otherwise null. Keep invented names invented.',
      'A product with "detail": null has no long copy on the site; that is normal and not a finding.',
      '',
      JSON.stringify(batch, null, 1),
    ].join('\n');
    specs.push({ task: 'catalog', label: `products ${i + 1}-${i + batch.length}`, ids: batch.map((p) => p.id), user, schema: CATALOG_SCHEMA, maxTokens: 20000, estOutput: batch.length * 220, effort: 'medium' });
  }
  return opts.limit ? specs.slice(0, opts.limit) : specs;
}

function pageDigest(pg, localFindings) {
  return [
    `File: ${pg.file}`,
    `Title: ${pg.title ?? '(none)'}`,
    `Meta description: ${pg.description ?? '(none)'}`,
    `Open Graph: title=${pg.og.title ?? '(none)'} | description=${pg.og.description ?? '(none)'} | image=${pg.og.image ?? '(none)'} | url=${pg.og.url ?? '(none)'}`,
    `Canonical: ${pg.canonical ?? '(none)'}`,
    `Robots: ${pg.robots ?? '(none)'}`,
    `Headings: ${pg.headings.map((h) => `${h.level}: ${h.text}`).join(' / ') || '(none in static markup)'}`,
    `Already found by the local checks (do not repeat these): ${localFindings.map((f) => f.problem).join(' ; ') || '(nothing)'}`,
    '',
    'Visible copy in the static markup:',
    pg.visibleText || '(empty)',
    '',
    'Copy found in inline scripts (rendered at runtime; "…" marks a variable):',
    pg.scriptStrings.join('\n') || '(none)',
  ].join('\n');
}

function planPages(site, opts) {
  const specs = site.pages.map((pg) => {
    const local = site.pagesLocal.filter((f) => f.file === pg.file);
    const user = [
      'Review the copy of this one page. Report only what a reader or a search engine would notice: unclear or misleading wording, SEO problems in the title, description and headings (wrong intent, duplicated, too vague to earn a click), typos and grammar, anything that reads as a real store rather than a parody, any brand or real-person name, jokes that fall flat or could offend, and a missing affiliate disclosure where the copy sends people to buy. For every finding give replacement text.',
      'Markup problems, missing tags, broken links and alt text are checked by a separate local script: leave them out.',
      '',
      pageDigest(pg, local),
    ].join('\n');
    return { task: 'pages', label: pg.file, file: pg.file, user, schema: PAGE_SCHEMA, maxTokens: 16000, estOutput: 1500, effort: 'medium' };
  });
  return opts.limit ? specs.slice(0, opts.limit) : specs;
}

function planIdeas(site, opts) {
  const { catalog, details } = site.catalogData;
  const departments = [...new Set(catalog.map((p) => p.category))];
  const base = Math.floor(opts.ideas / departments.length);
  let extra = opts.ideas - base * departments.length;
  const specs = [];
  for (const dep of departments) {
    const n = base + (extra-- > 0 ? 1 : 0);
    if (n < 1) continue;
    const examples = catalog.filter((p) => p.category === dep).slice(0, 8);
    const detailExample = details.find((d) => d.category === dep) || details[0] || null;
    const user = [
      `Write ${n} new product ideas for the "${dep}" department. They are drafts for the owner to pick from; nothing is added to the site.`,
      'Match the tone, title shape, price range and level of detail of the existing products. The joke of the site is that the products look entirely buyable; keep them plausible and desirable, with a light dry wit at most.',
      'Hard rules: every name is invented (no real brand, product line, person, or near-miss spelling of one); no idea may duplicate or closely resemble a product in the full catalogue list you were given, or another idea in your own answer; prices are whole dollars.',
      '',
      `Existing "${dep}" products, in the exact catalogue shape:`,
      JSON.stringify(examples, null, 1),
      '',
      'Shape of the long copy (desc, features, specs) used on the product page:',
      JSON.stringify(detailExample, null, 1),
    ].join('\n');
    specs.push({ task: 'ideas', label: `${dep} x${n}`, department: dep, count: n, user, schema: IDEAS_SCHEMA, maxTokens: 20000, estOutput: n * 380, effort: 'medium' });
  }
  return opts.limit ? specs.slice(0, opts.limit) : specs;
}

function planGrowth(site) {
  const inventory = site.pages.map((pg) => {
    const local = site.pagesLocal.filter((f) => f.file === pg.file);
    const c = countSeverity(local);
    return [
      `## ${pg.file}`,
      `title: ${pg.title ?? '(none)'}`,
      `description: ${pg.description ?? '(none)'}`,
      `canonical: ${pg.canonical ?? '(none)'} | robots: ${pg.robots ?? '(none)'} | og:image: ${pg.og.image ?? '(none)'}`,
      `headings: ${pg.headings.map((h) => `${h.level}: ${h.text}`).join(' / ') || '(none static)'}`,
      `words of static copy: ${pg.visibleText.split(' ').filter(Boolean).length} | size: ${pg.html.length} bytes | affiliate link on page: ${/rel\s*=\s*\\?["'][^"']*sponsored|amazon\.[a-z.]{2,6}\//i.test(pg.html) ? 'yes' : 'no'}`,
      `local findings: ${c.high} high, ${c.medium} medium, ${c.low} low${local.length ? ` (${local.slice(0, 8).map((f) => f.problem).join(' ; ')})` : ''}`,
      `opening copy: ${pg.visibleText.slice(0, 600)}`,
    ].join('\n');
  });
  const optional = (name) => {
    try {
      return readSiteFile(site.root, name);
    } catch {
      return '(file not present)';
    }
  };
  const user = [
    'Write a growth report for the owner of this site. Goal: more visits, and more clicks on the affiliate links, without breaking the rules above or the project notes below.',
    'Output Markdown. Start with a five-line summary, then a prioritized list of concrete improvements (most valuable first, at least 25 if you can find that many that are real). For each one give: what to change, the exact file(s) to change, why it should move visits or affiliate clicks for this specific site, effort (S = under an hour, M = half a day, L = more), and how to measure it with the GA4 events that already exist. Where copy is involved, write the copy.',
    'No generic advice: every item must name a file and a change that someone could start on today. Do not repeat things the project notes list as already done. Say plainly where you are guessing because you have no traffic data. End with a short list of things you would NOT do and why.',
    '',
    '# Project notes (CLAUDE.md)',
    optional('CLAUDE.md'),
    '',
    '# robots.txt',
    optional('robots.txt'),
    '',
    '# sitemap.xml',
    optional('sitemap.xml'),
    '',
    '# vercel.json',
    optional('vercel.json'),
    '',
    '# Page inventory',
    inventory.join('\n\n'),
  ].join('\n');
  return [{ task: 'growth', label: 'growth report', user, schema: null, maxTokens: 48000, estOutput: 14000, effort: 'high' }];
}

// ------------------------------------------------------------- cost / cache
function estimateSpec(spec, model, systemTokens, firstUncached) {
  const price = PRICES[model];
  const userTokens = estTokens(spec.user) + (spec.schema ? estTokens(JSON.stringify(spec.schema)) : 0);
  const outTokens = Math.ceil(spec.estOutput * THINKING_OVERHEAD);
  const systemCost = firstUncached ? systemTokens * price.input * CACHE_WRITE_MULTIPLIER : systemTokens * price.cacheRead;
  const dollars = (systemCost + userTokens * price.input + outTokens * price.output) / 1e6;
  return { inputTokens: systemTokens + userTokens, outputTokens: outTokens, dollars };
}
// Worst case for the budget gate: the cached prefix is written again.
const worstCase = (spec, model, systemTokens) => estimateSpec(spec, model, systemTokens, true).dollars;

function actualCost(usage, servedModel, requestedModel) {
  const price = PRICES[servedModel] || PRICES[requestedModel];
  return (
    ((usage.input_tokens || 0) * price.input +
      (usage.cache_creation_input_tokens || 0) * price.input * CACHE_WRITE_MULTIPLIER +
      (usage.cache_read_input_tokens || 0) * price.cacheRead +
      (usage.output_tokens || 0) * price.output) /
    1e6
  );
}

const cacheKey = (spec, ctx) =>
  crypto
    .createHash('sha256')
    .update(JSON.stringify([ctx.opts.model, ctx.effortFor(spec), ctx.system, spec.user, spec.schema]))
    .digest('hex')
    .slice(0, 32);
const cachePath = (spec, ctx) => path.join(CACHE_DIR, `${spec.task}-${cacheKey(spec, ctx)}.json`);
function readCache(spec, ctx) {
  try {
    return JSON.parse(fs.readFileSync(cachePath(spec, ctx), 'utf8'));
  } catch {
    return null;
  }
}
function writeCache(spec, ctx, value) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const file = cachePath(spec, ctx);
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(value));
  fs.renameSync(`${file}.tmp`, file); // atomic: a killed run never leaves half a file
}

// ----------------------------------------------------------------- sending
class StopRun extends Error {}

// The SDK helper adapts the schema for the API. Only its wire fields are sent:
// with its parse() attached, the stream helper throws on an empty or cut-off
// reply, which would lose the usage numbers of a request that was billed.
function outputFormat(schema, jsonSchemaOutputFormat) {
  const { type, schema: adapted } = jsonSchemaOutputFormat(schema);
  return { type, schema: adapted };
}

async function sendOnce(spec, ctx, maxTokens) {
  const { Anthropic, jsonSchemaOutputFormat } = ctx.sdk;
  const params = {
    model: ctx.opts.model,
    max_tokens: maxTokens,
    // The shared system prompt is the cached prefix (5 minute TTL, refreshed on every hit).
    system: [{ type: 'text', text: ctx.system, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: spec.user }],
    output_config: { effort: ctx.effortFor(spec), ...(spec.schema ? { format: outputFormat(spec.schema, jsonSchemaOutputFormat) } : {}) },
  };
  // Streaming keeps long generations clear of HTTP timeouts; the SDK builds the final message.
  if (ctx.fallbacks) {
    try {
      return await ctx.client.beta.messages.stream({ ...params, betas: [FALLBACK_BETA], fallbacks: 'default' }).finalMessage();
    } catch (err) {
      if (!(err instanceof Anthropic.BadRequestError)) throw err;
      // The fallback beta may not exist for this model or account: turn it off and retry plain.
      ctx.fallbacks = false;
      ctx.notes.add(`Server-side refusal fallback was rejected by the API (${maskSecrets(err.message).slice(0, 160)}); continued without it.`);
    }
  }
  return ctx.client.messages.stream(params).finalMessage();
}

// Returns { ok, data|text, cached, cost, stop } or { ok:false, reason }.
async function runSpec(spec, ctx) {
  const hit = readCache(spec, ctx);
  if (hit) {
    ctx.stats[spec.task].cached += 1;
    return { ...hit, cached: true };
  }
  const { Anthropic } = ctx.sdk;
  let maxTokens = spec.maxTokens;
  for (let attempt = 1; attempt <= 2; attempt++) {
    const estimate = worstCase({ ...spec, estOutput: spec.estOutput * attempt }, ctx.opts.model, ctx.systemTokens);
    const remaining = ctx.opts.budget - ctx.spent;
    if (estimate * SAFETY_FACTOR > remaining) {
      throw new StopRun(`Budget stop before "${spec.task}: ${spec.label}": next request is estimated at ${usd(estimate)} (x${SAFETY_FACTOR} = ${usd(estimate * SAFETY_FACTOR)}) and ${usd(remaining)} of the ${usd(ctx.opts.budget)} budget is left.`);
    }
    let message;
    try {
      message = await sendOnce(spec, ctx, maxTokens);
    } catch (err) {
      const text = maskSecrets(err?.message || err);
      if (err instanceof Anthropic.AuthenticationError) throw new StopRun('The API rejected the key (401). Check the key in the environment or the Keychain item "anthropic-api".');
      if (err instanceof Anthropic.PermissionDeniedError || err instanceof Anthropic.NotFoundError) throw new StopRun(`The API refused model "${ctx.opts.model}" (${err.status}): ${text}`);
      if (err instanceof Anthropic.RateLimitError) throw new StopRun(`Still rate limited (429) after ${ctx.maxRetries} retries with backoff. Run the same command again later; finished requests are cached.`);
      if (err instanceof Anthropic.BadRequestError) return { ok: false, reason: `400 bad request: ${text.slice(0, 300)}` };
      if (err instanceof Anthropic.APIConnectionError) throw new StopRun(`Network error after ${ctx.maxRetries} retries: ${text}. Run the same command again; finished requests are cached.`);
      if (err instanceof Anthropic.APIError && err.status >= 500) throw new StopRun(`API error ${err.status} after ${ctx.maxRetries} retries. Run the same command again later; finished requests are cached.`);
      if (err instanceof Anthropic.APIError) return { ok: false, reason: `API error ${err.status}: ${text.slice(0, 300)}` };
      // Not an API error: most likely the stream helper failing to assemble the reply.
      if (attempt === 1) continue;
      return { ok: false, reason: `Client error: ${text.slice(0, 300)}` };
    }
    const cost = actualCost(message.usage || {}, message.model, ctx.opts.model);
    ctx.spent += cost;
    const s = ctx.stats[spec.task];
    s.sent += 1;
    s.cost += cost;
    s.inputTokens += (message.usage?.input_tokens || 0) + (message.usage?.cache_creation_input_tokens || 0) + (message.usage?.cache_read_input_tokens || 0);
    s.cacheReadTokens += message.usage?.cache_read_input_tokens || 0;
    s.outputTokens += message.usage?.output_tokens || 0;
    if (message.model && message.model !== ctx.opts.model) ctx.notes.add(`Some requests were answered by ${message.model} (refusal fallback), not ${ctx.opts.model}.`);

    const stop = message.stop_reason;
    if (stop === 'refusal') {
      return { ok: false, reason: `Model declined (refusal${message.stop_details?.category ? `, category ${message.stop_details.category}` : ''}).` };
    }
    if (stop === 'max_tokens' || stop === 'schema_enforcement_failed') {
      // Never use a cut-off or schema-failed reply. One retry: more room, or a plain resend.
      if (attempt === 1) {
        if (stop === 'max_tokens') maxTokens = Math.min(maxTokens * 2, 64000);
        continue;
      }
      return { ok: false, reason: `Stopped with ${stop} twice; output discarded.` };
    }
    if (stop !== 'end_turn') return { ok: false, reason: `Unexpected stop_reason "${stop}"; output discarded.` };

    const text = message.content.filter((b) => b.type === 'text').map((b) => b.text);
    const last = text[text.length - 1] || '';
    let result;
    if (spec.schema) {
      try {
        result = { ok: true, data: JSON.parse(last) };
      } catch {
        if (attempt === 1) continue;
        return { ok: false, reason: 'Reply was not valid JSON twice; output discarded.' };
      }
    } else {
      result = { ok: true, text: text.join('\n\n') };
    }
    writeCache(spec, ctx, result);
    return { ...result, cached: false, cost };
  }
  return { ok: false, reason: 'No usable reply.' };
}

// Runs the specs of one task in order; stops cleanly on budget or hard errors.
async function runTask(specs, ctx) {
  const results = [];
  for (let i = 0; i < specs.length; i++) {
    const spec = specs[i];
    try {
      const r = await runSpec(spec, ctx);
      results.push({ spec, ...r });
      log(`  [${spec.task} ${i + 1}/${specs.length}] ${spec.label}: ${r.ok ? (r.cached ? 'cached' : `ok ${usd(r.cost)}`) : `FAILED ${r.reason}`}  (spent ${usd(ctx.spent)})`);
    } catch (err) {
      if (!(err instanceof StopRun)) throw err;
      ctx.stopped = err.message;
      log(`  ${err.message}`);
      for (const rest of specs.slice(i)) results.push({ spec: rest, ok: false, skipped: true, reason: 'Not run: the run stopped before this request.' });
      break;
    }
  }
  return results;
}

// ----------------------------------------------------------------- reports
function reportHeader(title, task, ctx, extra = []) {
  const s = ctx.stats[task];
  const lines = [
    `# ${title}`,
    '',
    `- Report date: ${ctx.opts.date}`,
    `- Model: ${ctx.opts.model}${ctx.opts.localOnly ? ' (not used: local checks only)' : ''}`,
    `- Requests: ${s.sent} sent, ${s.cached} from the local cache, ${s.failed} failed, ${s.skipped} not run`,
    `- Tokens this run: ${s.inputTokens} input (${s.cacheReadTokens} read from the prompt cache), ${s.outputTokens} output`,
    `- Cost of this task in this run: ${usd(s.cost)} (run total so far ${usd(ctx.spent)} of the ${usd(ctx.opts.budget)} budget; computed from the price table in audit.mjs, not from the invoice)`,
    ...extra,
  ];
  if (ctx.stopped) lines.push(`- **Incomplete: ${ctx.stopped}** Run the same command again to continue; finished requests are reused for free.`);
  for (const n of ctx.notes) lines.push(`- Note: ${n}`);
  lines.push('- Nothing on the site was changed. Every finding is a suggestion for a person to check.');
  return lines.join('\n');
}
const failuresSection = (results) => {
  const bad = results.filter((r) => !r.ok);
  if (!bad.length) return '';
  return `\n\n## Requests without a result\n\n${mdTable(['Request', 'Reason'], bad.map((r) => [r.spec.label, r.reason]))}`;
};
const tally = (results, ctx, task) => {
  ctx.stats[task].failed = results.filter((r) => !r.ok && !r.skipped).length;
  ctx.stats[task].skipped = results.filter((r) => r.skipped).length;
};
function writeReport(ctx, name, content) {
  fs.mkdirSync(ctx.opts.out, { recursive: true });
  const file = path.join(ctx.opts.out, name);
  fs.writeFileSync(file, content.endsWith('\n') ? content : `${content}\n`);
  log(`  wrote ${file}`);
}

function reportCatalog(results, site, ctx) {
  tally(results, ctx, 'catalog');
  const byId = new Map(site.catalogData.products.map((p) => [p.id, p]));
  const rows = [];
  const suggestions = [];
  let reviewed = 0;
  for (const r of results.filter((x) => x.ok)) {
    for (const item of r.data.products || []) {
      const p = byId.get(item.id);
      if (!p) continue; // the model invented an id: ignore it
      reviewed += 1;
      for (const f of item.findings || []) rows.push({ ...f, id: item.id, title: p.title });
      if (item.suggested_title || item.suggested_blurb) suggestions.push([item.id, p.title, item.suggested_title || '', item.suggested_blurb || '']);
    }
  }
  rows.sort(bySeverity);
  const c = countSeverity(rows);
  const local = site.catalogLocal;
  const lc = countSeverity(local);
  const out = [
    reportHeader('Catalogue review', 'catalog', ctx, [
      `- Products reviewed by the model: ${reviewed} of ${site.catalogData.products.length}`,
      `- Model findings: ${c.high} high, ${c.medium} medium, ${c.low} low. Local (free) findings: ${lc.high} high, ${lc.medium} medium, ${lc.low} low`,
    ]),
    '\n## Model findings\n',
    rows.length ? mdTable(['Severity', 'Id', 'Product', 'Type', 'Field', 'Problem', 'Suggested fix'], rows.map((f) => [f.severity, f.id, f.title, f.type, f.field, f.problem, f.suggestion])) : 'None.',
    '\n## Local checks (no API)\n',
    local.length ? mdTable(['Severity', 'Id', 'Type', 'Problem'], local.map((f) => [f.severity, f.id, f.type, f.problem])) : 'None.',
    '\n## Suggested titles and blurbs\n',
    suggestions.length ? mdTable(['Id', 'Current title', 'Suggested title', 'Suggested blurb'], suggestions) : 'None.',
  ].join('\n');
  writeReport(ctx, 'catalog.md', out + failuresSection(results));
}

function reportPages(results, site, ctx) {
  tally(results, ctx, 'pages');
  const local = site.pagesLocal;
  const lc = countSeverity(local);
  const rows = [];
  const summaries = [];
  for (const r of results.filter((x) => x.ok)) {
    summaries.push([r.spec.file, r.data.summary || '']);
    for (const f of r.data.findings || []) rows.push({ ...f, file: r.spec.file });
  }
  rows.sort(bySeverity);
  const c = countSeverity(rows);
  const out = [
    reportHeader('Pages review', 'pages', ctx, [
      `- Pages: ${site.pages.length}. Local (free) findings: ${lc.high} high, ${lc.medium} medium, ${lc.low} low. Model copy findings: ${c.high} high, ${c.medium} medium, ${c.low} low`,
      '- Local checks read the HTML with simple pattern matching, not a browser: content built by JavaScript at runtime is only partly seen, and a form control inside a wrapping <label> is reported as unlabeled.',
    ]),
    '\n## Local checks (no API)\n',
    local.length ? mdTable(['Severity', 'File', 'Type', 'Problem'], local.map((f) => [f.severity, f.file, f.type, f.problem])) : 'None.',
    '\n## Page inventory\n',
    mdTable(['File', 'Title', 'Meta description', 'Canonical', 'H1'], site.pages.map((p) => [p.file, p.title, p.description, p.canonical, p.headings.filter((h) => h.level === 'h1').map((h) => h.text).join(' / ')])),
    '\n## Copy findings from the model\n',
    rows.length ? mdTable(['Severity', 'File', 'Type', 'Text', 'Problem', 'Suggested change'], rows.map((f) => [f.severity, f.file, f.type, f.quote, f.problem, f.suggestion])) : ctx.opts.localOnly ? 'Not run (local checks only).' : 'None.',
    '\n## One-line summary per page\n',
    summaries.length ? mdTable(['File', 'Summary'], summaries) : 'Not available.',
  ].join('\n');
  writeReport(ctx, 'pages.md', out + failuresSection(results));
}

function reportIdeas(results, site, ctx) {
  tally(results, ctx, 'ideas');
  const { catalog } = site.catalogData;
  const usedIds = new Set(catalog.map((p) => p.id));
  const usedTitles = new Set(catalog.map((p) => normTitle(p.title)));
  const usedNames = new Set(catalog.map((p) => normTitle(String(p.title).split('—')[0])));
  const ideas = [];
  let n = 0;
  for (const r of results.filter((x) => x.ok)) {
    for (const idea of r.data.ideas || []) {
      let id;
      do id = `idea${String(++n).padStart(3, '0')}`;
      while (usedIds.has(id));
      const flags = [];
      const nt = normTitle(idea.title);
      const name = normTitle(String(idea.title).split('—')[0]);
      if (usedTitles.has(nt) || (name && usedNames.has(name))) flags.push('duplicate name');
      usedTitles.add(nt);
      if (name) usedNames.add(name);
      const hits = brandHits(`${idea.title} ${idea.store_name} ${idea.desc}`);
      if (hits.length) flags.push(`watched word: ${hits.join(', ')}`);
      // Same shape as DZ_CATALOG + DZ_DETAILS: specs become [name, value] pairs, no photo.
      ideas.push({
        id,
        emoji: idea.emoji,
        img: null,
        title: idea.title,
        price: idea.price,
        category: r.spec.department,
        stars: idea.stars,
        reviews: idea.reviews,
        store_name: idea.store_name,
        desc: idea.desc,
        features: idea.features,
        specs: (idea.specs || []).map((s) => [s.name, s.value]),
        _review_flags: flags,
      });
    }
  }
  const flagged = ideas.filter((i) => i._review_flags.length).length;
  fs.mkdirSync(ctx.opts.out, { recursive: true });
  const jsonFile = path.join(ctx.opts.out, 'ideas.json');
  fs.writeFileSync(jsonFile, `${JSON.stringify({ status: 'DRAFT, NOT ADDED TO THE SITE', date: ctx.opts.date, model: ctx.opts.model, ideas }, null, 2)}\n`);
  log(`  wrote ${jsonFile}`);
  const out = [
    reportHeader('New product ideas: DRAFT, NOT ADDED TO THE SITE', 'ideas', ctx, [
      `- Ideas: ${ideas.length} (asked for ${ctx.opts.ideas}); ${flagged} flagged by the local duplicate and watched-word check`,
      '- Same data shape as catalog.js (ids are placeholders, img is null). Full copy, features and specs are in ideas.json next to this file.',
      '- Before using any of these: search each invented name for an existing trademark. The model and the local word list cannot clear a name.',
    ]),
    '\n## Ideas\n',
    ideas.length ? mdTable(['Id', 'Department', '', 'Title', 'Price', 'Store', 'Blurb', 'Flags'], ideas.map((i) => [i.id, i.category, i.emoji, i.title, `$${i.price}`, i.store_name, i.desc, i._review_flags.join('; ')])) : 'None.',
  ].join('\n');
  writeReport(ctx, 'ideas.md', out + failuresSection(results));
}

function reportGrowth(results, ctx) {
  tally(results, ctx, 'growth');
  const r = results[0];
  const body = r?.ok ? r.text : `No report: ${r?.reason || 'not run'}`;
  writeReport(ctx, 'growth.md', `${reportHeader('Growth report', 'growth', ctx, ['- Written by the model from CLAUDE.md, robots.txt, sitemap.xml, vercel.json and the page inventory. It had no traffic data.'])}\n\n---\n\n${body}`);
}

// --------------------------------------------------------------------- main
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(path.join(opts.site, 'catalog.js'))) fail(`No catalog.js in ${opts.site} (use --site to point at the Dopazon repo root)`);

  const wanted = opts.only ? [opts.only] : TASKS;
  if (opts.localOnly && opts.only && !['catalog', 'pages'].includes(opts.only)) fail('--local-only has local checks for catalog and pages only');

  // The key is checked before any work so a run without one sends nothing.
  let apiKey = null;
  if (!opts.dryRun && !opts.localOnly) {
    apiKey = readApiKey();
    if (!apiKey) fail('No API key: set ANTHROPIC_API_KEY or add the macOS Keychain item "anthropic-api" (see tools/api-audit/README.md). Nothing was sent.');
  }

  const catalogData = loadCatalog(opts.site);
  const pages = loadPages(opts.site);
  const site = { root: opts.site, catalogData, pages, catalogLocal: catalogLocalChecks(catalogData), pagesLocal: pagesLocalChecks(opts.site, pages) };
  const system = buildSystemPrompt(catalogData);
  const systemTokens = estTokens(system);

  const stats = Object.fromEntries(TASKS.map((t) => [t, { sent: 0, cached: 0, failed: 0, skipped: 0, cost: 0, inputTokens: 0, cacheReadTokens: 0, outputTokens: 0 }]));
  const ctx = {
    opts,
    system,
    systemTokens,
    stats,
    spent: 0,
    stopped: null,
    notes: new Set(),
    fallbacks: opts.fallbacks,
    maxRetries: 6,
    effortFor: (spec) => opts.effort || spec.effort,
  };
  const plans = {
    catalog: () => planCatalog(site, opts),
    pages: () => planPages(site, opts),
    ideas: () => planIdeas(site, opts),
    growth: () => planGrowth(site),
  };

  const lc = countSeverity(site.catalogLocal);
  const lp = countSeverity(site.pagesLocal);
  log(`Site: ${opts.site}`);
  log(`Catalogue: ${catalogData.catalog.length} products, ${catalogData.details.length} with long copy. Pages: ${pages.length}.`);
  log(`Local checks (free): catalogue ${site.catalogLocal.length} findings (${lc.high} high, ${lc.medium} medium, ${lc.low} low); pages ${site.pagesLocal.length} findings (${lp.high} high, ${lp.medium} medium, ${lp.low} low).`);

  if (opts.localOnly) {
    if (wanted.includes('catalog')) reportCatalog([], site, ctx);
    if (wanted.includes('pages')) reportPages([], site, ctx);
    log('Local checks only: nothing was sent to the API.');
    return;
  }

  if (opts.dryRun) {
    // Loading the SDK helper here validates every schema offline.
    const { jsonSchemaOutputFormat } = await import('@anthropic-ai/sdk/helpers/json-schema');
    const rows = [];
    const total = { requests: 0, cached: 0, input: 0, output: 0, dollars: 0 };
    let first = true;
    for (const task of wanted) {
      const specs = plans[task]();
      const row = { requests: specs.length, cached: 0, input: 0, output: 0, dollars: 0 };
      for (const spec of specs) {
        if (spec.schema) jsonSchemaOutputFormat(spec.schema);
        if (readCache(spec, ctx)) {
          row.cached += 1;
          continue;
        }
        const e = estimateSpec(spec, opts.model, systemTokens, first);
        first = false;
        row.input += e.inputTokens;
        row.output += e.outputTokens;
        row.dollars += e.dollars;
      }
      rows.push([task, row.requests, row.cached, row.input, row.output, usd(row.dollars)]);
      for (const k of Object.keys(total)) total[k] += row[k];
    }
    rows.push(['TOTAL', total.requests, total.cached, total.input, total.output, usd(total.dollars)]);
    log(`\nDRY RUN: nothing is sent. Model ${opts.model}, price ${usd(PRICES[opts.model].input)} in / ${usd(PRICES[opts.model].output)} out per 1M tokens (verify the table in audit.mjs).`);
    log(`Shared system prompt: about ${systemTokens} tokens, cached after the first request.\n`);
    log(mdTable(['Task', 'Requests', 'Already cached', 'Est. input tokens', 'Est. output tokens (incl. thinking)', 'Est. cost'], rows));
    const worst = total.dollars * SAFETY_FACTOR;
    log(`\nEstimate x${SAFETY_FACTOR} safety factor: ${usd(worst)}. Budget: ${usd(opts.budget)}. ${worst <= opts.budget ? 'Fits.' : 'Does NOT fit: the run would stop early and say so in the reports.'}`);
    log('Estimates use characters/3 for input and a fixed guess per task for output; real usage is measured per request during a run.');
    return;
  }

  const sdkMain = await import('@anthropic-ai/sdk');
  const { jsonSchemaOutputFormat } = await import('@anthropic-ai/sdk/helpers/json-schema');
  const Anthropic = sdkMain.default;
  ctx.sdk = { Anthropic, jsonSchemaOutputFormat };
  // The SDK retries 408/409/429/5xx and connection errors with exponential backoff.
  ctx.client = new Anthropic({ apiKey, maxRetries: ctx.maxRetries });
  log(`Model ${opts.model}, budget ${usd(opts.budget)}, reports in ${opts.out}`);

  for (const task of wanted) {
    const specs = plans[task]();
    log(`\n${task}: ${specs.length} request(s)`);
    const results = ctx.stopped ? specs.map((spec) => ({ spec, ok: false, skipped: true, reason: 'Not run: the run stopped before this task.' })) : await runTask(specs, ctx);
    if (task === 'catalog') reportCatalog(results, site, ctx);
    else if (task === 'pages') reportPages(results, site, ctx);
    else if (task === 'ideas') reportIdeas(results, site, ctx);
    else reportGrowth(results, ctx);
  }

  log(`\nDone. Spent about ${usd(ctx.spent)} of ${usd(opts.budget)} (price table estimate; check the Console for the real figure).`);
  if (ctx.stopped) {
    log(`STOPPED EARLY: ${ctx.stopped}`);
    process.exitCode = 2;
  }
}

main().catch((err) => fail(`Unexpected error: ${err?.stack || err}`));
