import { getEmbedScript, getRecentWidgetScript } from './embedScript.ts';
import { getEmbedFrameTemplate } from './embedFramePage.ts';
import { getWorkerAdminHTML, getWorkerLandingTemplate, getPublicUsersTemplate } from './workerPages.ts';
import { getTrendingPageTemplate, TRENDING_CATEGORIES } from './trendingPages.ts';
import { getRobotsTxt, getSitemapXml } from './trustPages.ts';
import { SUBDIR_ARTICLES } from './articleSubdirs.ts';
import { getOwnerManageHTML } from './ownerPage.ts';
import { getServiceWorkerScript, getWebPushRuntimeSnippet } from './webPush.ts';
import {
  ADSENSE_ADS_TXT,
  APPLE_TOUCH_ICON_BASE64,
  FAVICON_48_PNG_BASE64,
  FAVICON_96_PNG_BASE64,
  FAVICON_ICO_BASE64,
} from './brandAssets.ts';

export const WORKER_VERSION = '2026.12.24-v23';

export function getCloudflareWorkerSource(): string {
  const sampleEmbedLiteral = JSON.stringify(getEmbedScript('https://komen.web.id'));
  const recentEmbedLiteral = JSON.stringify(getRecentWidgetScript('https://komen.web.id'));
  const embedFrameTemplateLiteral = JSON.stringify(getEmbedFrameTemplate());
  const landingHtmlLiteral = JSON.stringify(getWorkerLandingTemplate('https://komen.web.id'));
  const trendingIdTemplateLiteral = JSON.stringify(getTrendingPageTemplate('id', 'https://komen.web.id'));
  const trendingEnTemplateLiteral = JSON.stringify(getTrendingPageTemplate('en', 'https://komen.web.id'));
  const trendingCatsLiteral = JSON.stringify(TRENDING_CATEGORIES);
  const subdirRoutesMap: Record<string, string> = {
    '/form-komentar': '/form-komentar/index.html',
    '/comment-form': '/comment-form/index.html',
  };
  for (const a of SUBDIR_ARTICLES) {
    subdirRoutesMap[`/form-komentar/${a.idSlug}`] = `/form-komentar/${a.idSlug}.html`;
    subdirRoutesMap[`/comment-form/${a.enSlug}`] = `/comment-form/${a.enSlug}.html`;
  }
  const subdirRoutesLiteral = JSON.stringify(subdirRoutesMap);
  const adsTxtLiteral = JSON.stringify(ADSENSE_ADS_TXT);
  const robotsTxtLiteral = JSON.stringify(getRobotsTxt('https://komen.web.id'));
  const sitemapXmlLiteral = JSON.stringify(getSitemapXml('https://komen.web.id'));
  const publicUsersTemplateLiteral = JSON.stringify(getPublicUsersTemplate());
  const adminHtmlLiteral = JSON.stringify(getWorkerAdminHTML());
  const ownerHtmlLiteral = JSON.stringify(getOwnerManageHTML());
  const swScriptLiteral = JSON.stringify(getServiceWorkerScript());
  const webPushRuntime = getWebPushRuntimeSnippet();
  const faviconBase64Literal = JSON.stringify(FAVICON_ICO_BASE64);
  const favicon48Base64Literal = JSON.stringify(FAVICON_48_PNG_BASE64);
  const favicon96Base64Literal = JSON.stringify(FAVICON_96_PNG_BASE64);
  const appleTouchIconBase64Literal = JSON.stringify(APPLE_TOUCH_ICON_BASE64);
  const heroImageNamesLiteral = JSON.stringify([
    'hero-emerald-editor.jpg',
    'hero-midnight-editor.jpg',
    'hero-terracotta-hijab.jpg',
    'hero-violet-editor.jpg',
    'hero-rose-noir-hijab.jpg',
    'hero-oceanic-teal-editor.jpg',
    'hero-crimson-glasses.jpg',
    'hero-teal-glasses.jpg',
    'hero-amber-glasses.jpg',
  ]);

  return `// komen.web.id — Production Cloudflare Worker + D1
// Version: ${WORKER_VERSION}
// Verify live version: GET /api/worker-version or GET /health
// Includes:
// - Landing page at GET / (9 random desktop themes + synced footer + offloaded img.komen.web.id hero portraits)
// - Dedicated Trending 100 SEO pages at GET /trending-topics-100-indonesia & GET /trending-topics-100-english
// - Static HTML pages & article guides reverse-proxied from https://static.komen.web.id with Edge Cache
// - Protected Admin Dashboard at GET /adminkomen (Moderation + Domain Whitelist GUI)
// - Auto-bootstraps D1 schema (comments, domains, settings)
// - Bilingual ID/EN embed widget (/embed.js) with lazy Turnstile & SPA cleanup
// - Edge Cache + instant cache purge on Approve / Delete / Reply
// - Telegram Bot 1-click inline moderation + Resend email fallback

const WORKER_VERSION = ${JSON.stringify(WORKER_VERSION)};
const HERO_IMAGE_BASE = "https://img.komen.web.id";
const DEFAULT_STATIC_ORIGIN = "https://static.komen.web.id";
const SUBDIR_STATIC_ROUTES = ${subdirRoutesLiteral};
const HERO_IMAGE_FILES = ${heroImageNamesLiteral};

const MOBILE_ASNS_DEFAULT = new Set([139994, 23693, 4761, 4764, 24203, 17974]);
const REACTION_KEYS = ["helpful", "insightful", "fire", "love", "check", "hug", "cry"];
const V_COMMENTS_SQL =
  "CREATE VIEW IF NOT EXISTS v_comments AS " +
  "SELECT c.id, p.domain, p.slug AS page_slug, c.page_id, c.parent_id, c.author_name, c.author_email, c.content, " +
  "c.is_admin, c.likes_count, COALESCE(c.reactions_json, '') AS reactions_json, " +
  "CASE WHEN c.status_code = 1 THEN 'approved' ELSE 'pending' END AS status, c.status_code, " +
  "c.ts, datetime(c.ts, 'unixepoch') AS created_at, c.city_id, ci.name AS city, ci.country_code, " +
  "CASE WHEN c.network_hash IS NOT NULL AND length(c.network_hash) > 0 THEN hex(c.network_hash) ELSE NULL END AS network_hash_hex, " +
  "(c.flags & 1) AS is_mobile, ((c.flags >> 1) & 1) AS screen_from_client, ((c.flags >> 2) & 1) AS notify_reply, c.screen_w " +
  "FROM comments c INNER JOIN pages p ON p.id = c.page_id LEFT JOIN cities ci ON ci.id = c.city_id";

function parseReactionsObj(rawJson, legacyLikes) {
  const out = {};
  for (const k of REACTION_KEYS) out[k] = 0;
  if (rawJson && typeof rawJson === "string") {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed === "object") {
        for (const k of REACTION_KEYS) {
          const n = Math.max(0, parseInt(parsed[k], 10) || 0);
          if (n > 0) out[k] = n;
        }
      }
    } catch (_e) {}
  }
  const leg = Math.max(0, parseInt(legacyLikes, 10) || 0);
  if (!rawJson && leg > 0) out.love = leg;
  return out;
}

function serializeReactionsObj(obj) {
  const compact = {};
  for (const k of REACTION_KEYS) {
    const n = Math.max(0, parseInt(obj[k], 10) || 0);
    if (n > 0) compact[k] = n;
  }
  return Object.keys(compact).length ? JSON.stringify(compact) : "";
}

function hexToBytes(hex) {
  const s = String(hex || "").trim();
  if (!/^[0-9a-fA-F]+$/.test(s) || s.length % 2 !== 0) return null;
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function getIpPrefix(ip) {
  const raw = String(ip || "").split(",")[0].trim().toLowerCase();
  if (!raw) return "";
  if (raw.includes(":")) {
    const parts = raw.split(":");
    const out = [];
    for (let i = 0; i < 4; i++) out.push((parts[i] || "0").padStart(4, "0"));
    return out.join(":") + "::/64";
  }
  const oct = raw.split(".");
  if (oct.length >= 3) return oct.slice(0, 3).join(".") + ".0/24";
  return "";
}

function getMobileAsnSet(env) {
  const custom = String((env && env.MOBILE_ASNS) || "").trim();
  if (!custom) return MOBILE_ASNS_DEFAULT;
  const s = new Set(MOBILE_ASNS_DEFAULT);
  for (const part of custom.split(",")) {
    const n = parseInt(part.trim(), 10);
    if (Number.isFinite(n) && n > 0) s.add(n);
  }
  return s;
}

async function computeNetworkHashBytes(env, ip) {
  const salt = String((env && env.NETWORK_SALT) || "").trim();
  if (!salt) return null;
  const prefix = getIpPrefix(ip);
  if (!prefix) return null;
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(salt), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(prefix));
  return new Uint8Array(sig).slice(0, 8);
}

function parseScreenW(val) {
  const n = Math.round(Number(val));
  return Number.isFinite(n) && n >= 100 && n <= 10000 ? n : null;
}

function screenBucket(w) {
  if (w == null || !Number.isFinite(w)) return -1;
  if (w < 360) return 0;
  if (w < 480) return 1;
  if (w < 768) return 2;
  if (w < 1024) return 3;
  if (w < 1440) return 4;
  return 5;
}

function dayKeyUtc(tsSec) {
  const d = new Date((tsSec || Math.floor(Date.now() / 1000)) * 1000);
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

function extractCfGeo(request, env) {
  const cf = request.cf || {};
  const country = String(cf.country || "").trim().toUpperCase().slice(0, 2);
  const city = String(cf.city || "").trim().slice(0, 80);
  const asn = Number(cf.asn || 0);
  const isMobile = asn > 0 && getMobileAsnSet(env).has(asn) ? 1 : 0;
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "";
  return { country, city, isMobile, ip };
}

async function getOrCreateCityId(env, city, country) {
  const cName = String(city || "").trim().slice(0, 80);
  const cCode = String(country || "").trim().toUpperCase().slice(0, 2);
  if (!cName && !cCode) return null;
  await env.DB.prepare("INSERT OR IGNORE INTO cities (name, country_code) VALUES (?, ?)").bind(cName, cCode).run();
  const row = await env.DB.prepare("SELECT id FROM cities WHERE name = ? AND country_code = ?").bind(cName, cCode).first();
  return row ? Number(row.id) : null;
}

async function getOrCreatePageId(env, domain, slug) {
  const cleanDom = normalizeDomain(domain);
  const cleanSlug = String(slug || "/").trim().slice(0, 200) || "/";
  await env.DB.prepare("INSERT OR IGNORE INTO pages (domain, slug) VALUES (?, ?)").bind(cleanDom, cleanSlug).run();
  const row = await env.DB.prepare("SELECT id FROM pages WHERE domain = ? AND slug = ?").bind(cleanDom, cleanSlug).first();
  return row ? Number(row.id) : null;
}

async function recordEventDaily(env, request, contextCode, domain, rawScreenW) {
  try {
    await ensureSchema(env);
    const { country, city, isMobile: _m, ip } = extractCfGeo(request, env);
    const cityId = (await getOrCreateCityId(env, city, country)) || 0;
    const netBytes = (await computeNetworkHashBytes(env, ip)) || new Uint8Array(0);
    const sw = parseScreenW(rawScreenW);
    const bucket = screenBucket(sw);
    const day = dayKeyUtc();
    const cleanDom = normalizeDomain(domain || "komen.web.id") || "komen.web.id";
    await env.DB.prepare(
      "INSERT INTO events_daily (day, context, domain, city_id, network_hash, screen_bucket, hits) " +
      "VALUES (?, ?, ?, ?, ?, ?, 1) " +
      "ON CONFLICT(day, context, domain, city_id, network_hash, screen_bucket) DO UPDATE SET hits = hits + 1"
    ).bind(day, Number(contextCode), cleanDom, cityId, netBytes, bucket).run();
  } catch (_e) {
    // Non-fatal telemetry failure
  }
}

let schemaReady = false;
async function ensureSchema(env) {
  if (schemaReady) return;
  await env.DB.batch([
    env.DB.prepare("CREATE TABLE IF NOT EXISTS cities (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL DEFAULT '', country_code TEXT NOT NULL DEFAULT '', UNIQUE(name, country_code))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS pages (id INTEGER PRIMARY KEY AUTOINCREMENT, domain TEXT NOT NULL, slug TEXT NOT NULL, UNIQUE(domain, slug))"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS events_daily (day INTEGER NOT NULL, context INTEGER NOT NULL, domain TEXT NOT NULL, city_id INTEGER NOT NULL DEFAULT 0, network_hash BLOB NOT NULL DEFAULT X'', screen_bucket INTEGER NOT NULL DEFAULT -1, hits INTEGER NOT NULL DEFAULT 1, PRIMARY KEY (day, context, domain, city_id, network_hash, screen_bucket)) WITHOUT ROWID"),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS domains (
      domain TEXT PRIMARY KEY,
      label TEXT DEFAULT '',
      default_lang TEXT DEFAULT 'auto',
      is_active INTEGER DEFAULT 1,
      verify_code TEXT DEFAULT '',
      is_verified INTEGER DEFAULT 0,
      verify_rotated INTEGER DEFAULT 0,
      pin_hash TEXT DEFAULT '',
      verified_at DATETIME DEFAULT NULL,
      last_seen_at DATETIME DEFAULT NULL,
      last_slug TEXT DEFAULT '',
      show_public INTEGER DEFAULT 0,
      hit_count INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS owner_sessions (
      token_hash TEXT PRIMARY KEY,
      domain TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME NOT NULL
    )\`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_owner_sessions_domain ON owner_sessions(domain)"),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS owner_rate_limits (
      k TEXT PRIMARY KEY,
      fails INTEGER NOT NULL DEFAULT 0,
      reset_at INTEGER NOT NULL
    )\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS owner_magic_links (
      token_hash TEXT PRIMARY KEY,
      domain TEXT NOT NULL,
      recipient TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    )\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS push_subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT NOT NULL,
      endpoint TEXT NOT NULL UNIQUE,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )\`),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_push_subs_domain ON push_subscriptions(domain)"),
    env.DB.prepare("CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)"),
    env.DB.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES ('enforce_whitelist', '0')")
  ]);
  for (const sql of [
    "ALTER TABLE domains ADD COLUMN verify_code TEXT DEFAULT ''",
    "ALTER TABLE domains ADD COLUMN is_verified INTEGER DEFAULT 0",
    "ALTER TABLE domains ADD COLUMN verify_rotated INTEGER DEFAULT 0",
    "ALTER TABLE domains ADD COLUMN pin_hash TEXT DEFAULT ''",
    "ALTER TABLE domains ADD COLUMN verified_at DATETIME DEFAULT NULL",
    "ALTER TABLE domains ADD COLUMN last_seen_at DATETIME DEFAULT NULL",
    "ALTER TABLE domains ADD COLUMN last_slug TEXT DEFAULT ''",
    "ALTER TABLE domains ADD COLUMN show_public INTEGER DEFAULT 0",
    "ALTER TABLE domains ADD COLUMN hit_count INTEGER DEFAULT 0"
  ]) {
    try { await env.DB.prepare(sql).run(); } catch (_e) {}
  }

  // Check if comments exists and whether it is legacy (has page_slug)
  const infoRes = await env.DB.prepare("PRAGMA table_info(comments)").all();
  const cols = new Set(((infoRes && infoRes.results) || []).map((r) => String(r.name || "")));

  if (cols.size === 0) {
    await env.DB.batch([
      env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        page_id INTEGER NOT NULL,
        parent_id INTEGER DEFAULT NULL,
        author_name TEXT NOT NULL,
        author_email TEXT DEFAULT '',
        content TEXT NOT NULL,
        is_admin INTEGER DEFAULT 0,
        likes_count INTEGER DEFAULT 0,
        reactions_json TEXT NOT NULL DEFAULT '',
        status_code INTEGER NOT NULL DEFAULT 0,
        ts INTEGER NOT NULL,
        city_id INTEGER DEFAULT NULL,
        network_hash BLOB DEFAULT NULL,
        flags INTEGER NOT NULL DEFAULT 0,
        screen_w INTEGER DEFAULT NULL,
        FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE,
        FOREIGN KEY (page_id) REFERENCES pages(id),
        FOREIGN KEY (city_id) REFERENCES cities(id)
      )\`),
      env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comment_likes (
        comment_id INTEGER NOT NULL,
        voter_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (comment_id, voter_hash),
        FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
      )\`),
      env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comment_reactions (
        comment_id INTEGER NOT NULL,
        reaction TEXT NOT NULL,
        voter_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (comment_id, reaction, voter_hash),
        FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
      )\`)
    ]);
  } else if (cols.has("page_slug")) {
    // Safe automatic migration from legacy comments (+ optional 5 telemetry columns) to normalized v2
    const selCity = cols.has("city") ? "c.city" : "''";
    const selCountry = cols.has("country_code") ? "c.country_code" : "''";
    const selNet = cols.has("network_hash") ? "c.network_hash" : "NULL";
    const selMob = cols.has("is_mobile") ? "COALESCE(c.is_mobile, 0)" : "0";
    const selSw = cols.has("screen_w") ? "c.screen_w" : "NULL";
    const selLikes = cols.has("likes_count") ? "COALESCE(c.likes_count, 0)" : "0";

    const legacyRowsRes = await env.DB.prepare(
      "SELECT c.id, c.domain, c.page_slug, c.parent_id, c.author_name, COALESCE(c.author_email, '') AS author_email, " +
      "c.content, COALESCE(c.is_admin, 0) AS is_admin, " + selLikes + " AS likes_count, c.status, c.created_at, " +
      selCity + " AS city, " + selCountry + " AS country_code, " + selNet + " AS network_hash, " + selMob + " AS is_mobile, " + selSw + " AS screen_w " +
      "FROM comments c ORDER BY c.id ASC"
    ).all();
    const legacyRows = (legacyRowsRes && legacyRowsRes.results) || [];

    const likesInfo = await env.DB.prepare("PRAGMA table_info(comment_likes)").all();
    let legacyLikes = [];
    if (likesInfo && likesInfo.results && likesInfo.results.length > 0) {
      const lr = await env.DB.prepare("SELECT comment_id, voter_hash, created_at FROM comment_likes").all();
      legacyLikes = (lr && lr.results) || [];
    }

    await env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comments_v2 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_id INTEGER NOT NULL,
      parent_id INTEGER DEFAULT NULL,
      author_name TEXT NOT NULL,
      author_email TEXT DEFAULT '',
      content TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0,
      likes_count INTEGER DEFAULT 0,
      status_code INTEGER NOT NULL DEFAULT 0,
      ts INTEGER NOT NULL,
      city_id INTEGER DEFAULT NULL,
      network_hash BLOB DEFAULT NULL,
      flags INTEGER NOT NULL DEFAULT 0,
      screen_w INTEGER DEFAULT NULL,
      FOREIGN KEY (parent_id) REFERENCES comments_v2(id) ON DELETE CASCADE,
      FOREIGN KEY (page_id) REFERENCES pages(id),
      FOREIGN KEY (city_id) REFERENCES cities(id)
    )\`).run();
    await env.DB.prepare("DELETE FROM comments_v2").run();

    for (const r of legacyRows) {
      const pid = await getOrCreatePageId(env, r.domain, r.page_slug);
      const cid = await getOrCreateCityId(env, r.city, r.country_code);
      const statusCode = r.status === "approved" ? 1 : 0;
      const parsedMs = r.created_at ? Date.parse(String(r.created_at).replace(" ", "T") + (String(r.created_at).includes("Z") ? "" : "Z")) : NaN;
      const ts = Number.isFinite(parsedMs) ? Math.floor(parsedMs / 1000) : Math.floor(Date.now() / 1000);
      const netBlob = r.network_hash instanceof Uint8Array
        ? r.network_hash
        : (typeof r.network_hash === "string" && r.network_hash.length === 16 ? hexToBytes(r.network_hash) : null);
      const sw = parseScreenW(r.screen_w);
      const flags = (Number(r.is_mobile) ? 1 : 0) | (sw != null ? 2 : 0);
      await env.DB.prepare(
        "INSERT OR IGNORE INTO comments_v2 (id, page_id, parent_id, author_name, author_email, content, is_admin, likes_count, status_code, ts, city_id, network_hash, flags, screen_w) " +
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
      ).bind(
        Number(r.id), pid, r.parent_id ? Number(r.parent_id) : null, String(r.author_name || ""), String(r.author_email || ""),
        String(r.content || ""), Number(r.is_admin) ? 1 : 0, Number(r.likes_count) || 0, statusCode, ts, cid, netBlob, flags, sw
      ).run();
    }

    await env.DB.batch([
      env.DB.prepare("DROP TABLE IF EXISTS comment_likes"),
      env.DB.prepare("DROP TABLE comments"),
      env.DB.prepare("ALTER TABLE comments_v2 RENAME TO comments"),
      env.DB.prepare(\`CREATE TABLE comment_likes (
        comment_id INTEGER NOT NULL,
        voter_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (comment_id, voter_hash),
        FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
      )\`)
    ]);
    for (const l of legacyLikes) {
      await env.DB.prepare(
        "INSERT OR IGNORE INTO comment_likes (comment_id, voter_hash, created_at) VALUES (?, ?, ?)"
      ).bind(Number(l.comment_id), String(l.voter_hash), String(l.created_at || "")).run();
    }
  } else if (!cols.has("reactions_json")) {
    try { await env.DB.prepare("ALTER TABLE comments ADD COLUMN reactions_json TEXT NOT NULL DEFAULT ''").run(); } catch (_e) {}
  }

  // Ensure multi-reaction table, drop obsolete visitor_events, rebuild lean indexes & v_comments view
  await env.DB.batch([
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comment_reactions (
      comment_id INTEGER NOT NULL,
      reaction TEXT NOT NULL,
      voter_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (comment_id, reaction, voter_hash),
      FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
    )\`),
    env.DB.prepare("DROP INDEX IF EXISTS idx_domain_slug_status"),
    env.DB.prepare("DROP INDEX IF EXISTS idx_events_net"),
    env.DB.prepare("DROP TABLE IF EXISTS visitor_events"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_comments_page_status ON comments(page_id, status_code, ts)"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_comments_net ON comments(network_hash) WHERE network_hash IS NOT NULL"),
    env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_comments_ts ON comments(ts)"),
    env.DB.prepare("DROP VIEW IF EXISTS v_comments"),
    env.DB.prepare(V_COMMENTS_SQL)
  ]);
  schemaReady = true;
}

const lastSeenThrottleMap = new Map();
const SEEN_THROTTLE_MS = 10 * 60 * 1000;

function isTrackableDomain(domain) {
  const d = String(domain || "").trim().toLowerCase();
  if (!d || d.length > 253 || !d.includes(".") || d.startsWith(".") || d.endsWith(".") || d.includes("..")) {
    return false;
  }
  if (!/^[a-z0-9.-]+$/.test(d)) return false;
  return !isBlockedVerifyHost(d);
}

async function recordDomainSeen(env, domain, slug) {
  try {
    const clean = normalizeDomain(domain);
    if (!isTrackableDomain(clean)) return;
    const now = Date.now();
    const prev = lastSeenThrottleMap.get(clean) || 0;
    if (now - prev < SEEN_THROTTLE_MS) return;
    if (lastSeenThrottleMap.size > 2000) lastSeenThrottleMap.clear();
    lastSeenThrottleMap.set(clean, now);

    await ensureSchema(env);
    const wlOn = await getWhitelistFlag(env);
    const cleanSlug = sanitizeSafeSlug(slug || "/").slice(0, 200);
    await env.DB.prepare(
      "INSERT INTO domains (domain, label, default_lang, is_active, show_public, last_seen_at, last_slug, hit_count) " +
      "VALUES (?, '', 'auto', ?, 0, CURRENT_TIMESTAMP, ?, 1) " +
      "ON CONFLICT(domain) DO UPDATE SET last_seen_at = CURRENT_TIMESTAMP, last_slug = excluded.last_slug, hit_count = COALESCE(hit_count, 0) + 1"
    ).bind(clean, wlOn ? 0 : 1, cleanSlug).run();
  } catch (_e) {
    // Non-fatal: never break widget rendering on tracking failure
  }
}

function safeEqual(a, b) {
  const strA = String(a || "");
  const strB = String(b || "");
  if (strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

function normalizeDomain(input) {
  return String(input || "")
    .trim()
    .toLowerCase()
    .replace(/^https?:\\/\\//, "")
    .replace(/\\/.*$/, "")
    .replace(/:\\d+$/, "")
    .replace(/\\.+$/, "");
}

function cleanControlChars(str) {
  return String(str == null ? "" : str).replace(/[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F\\x7F]/g, "");
}

function isValidDomainSyntax(domain) {
  const d = String(domain || "").trim().toLowerCase();
  if (!d || d.length > 253 || d.startsWith(".") || d.endsWith(".") || d.includes("..")) {
    return false;
  }
  return /^[a-z0-9.-]+$/.test(d);
}

function isStandardHttpPort(u) {
  if (!u || !u.port) return true;
  return (u.protocol === "https:" && u.port === "443") || (u.protocol === "http:" && u.port === "80");
}

function isSafeHttpsEndpoint(rawUrl) {
  const s = String(rawUrl || "").trim();
  if (!s || s.length > 500 || !s.startsWith("https://")) return false;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || u.username || u.password) return false;
    if (u.port && u.port !== "443") return false;
    const host = normalizeDomain(u.hostname);
    return !isBlockedVerifyHost(host);
  } catch (_e) {
    return false;
  }
}

async function bumpD1RateLimit(env, key, maxHits, windowMs) {
  try {
    const now = Date.now();
    const row = await env.DB.prepare("SELECT fails, reset_at FROM owner_rate_limits WHERE k = ?").bind(key).first();
    if (row && Number(row.reset_at) > now) {
      if (Number(row.fails || 0) >= maxHits) return false;
      await env.DB.prepare("UPDATE owner_rate_limits SET fails = fails + 1 WHERE k = ?").bind(key).run();
      return true;
    }
    await env.DB.prepare(
      "INSERT INTO owner_rate_limits (k, fails, reset_at) VALUES (?, 1, ?) ON CONFLICT(k) DO UPDATE SET fails = 1, reset_at = excluded.reset_at"
    ).bind(key, now + windowMs).run();
    return true;
  } catch (_e) {
    return true;
  }
}

function verifyOwnerCsrf(request, url) {
  const xrw = (request.headers.get("X-Requested-With") || "").trim();
  const originHeader = request.headers.get("Origin");
  if (xrw === "komen-owner") {
    if (!originHeader) return true;
    try {
      return new URL(originHeader).host === url.host;
    } catch (_e) {
      return false;
    }
  }
  if (!originHeader) return false;
  try {
    return new URL(originHeader).host === url.host;
  } catch (_e) {
    return false;
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const isOwnerApi = path.startsWith("/api/owner/");
    const reqOrigin = request.headers.get("Origin") || "";
    const corsHeaders = isOwnerApi
      ? {
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, X-Requested-With",
          "Cache-Control": "no-store, private",
          "Vary": "Origin, Cookie",
        }
      : {
          "Access-Control-Allow-Origin": reqOrigin || "*",
          "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Expose-Headers": "X-Cache-Status, Link",
        };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    try {
      // 0. Health check, Worker Version & Favicon
      if (path === "/health" && request.method === "GET") {
        return jsonResponse(
          {
            ok: true,
            service: "komen.web.id",
            version: WORKER_VERSION,
            imagesCount: HERO_IMAGE_FILES.length,
            imagesBase: HERO_IMAGE_BASE,
            staticPagesOrigin: String((env && env.STATIC_PAGES_ORIGIN) || DEFAULT_STATIC_ORIGIN).replace(/\\/+$/, ""),
          },
          200,
          { ...corsHeaders, "X-Komen-Worker-Version": WORKER_VERSION }
        );
      }
      if (path === "/api/worker-version" && request.method === "GET") {
        return jsonResponse(
          {
            service: "komen.web.id",
            version: WORKER_VERSION,
            heroImagesBase: HERO_IMAGE_BASE,
            staticPagesOrigin: String((env && env.STATIC_PAGES_ORIGIN) || DEFAULT_STATIC_ORIGIN).replace(/\\/+$/, ""),
            heroImages: HERO_IMAGE_FILES,
          },
          200,
          { ...corsHeaders, "Cache-Control": "no-store", "X-Komen-Worker-Version": WORKER_VERSION }
        );
      }
      if (path === "/favicon.ico" && request.method === "GET") {
        const bin = atob(${faviconBase64Literal});
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, {
          headers: {
            "Content-Type": "image/x-icon",
            "Cache-Control": "public, max-age=604800",
            "Cross-Origin-Resource-Policy": "cross-origin",
            "Access-Control-Allow-Origin": "*",
            "X-Komen-Worker-Version": WORKER_VERSION,
          },
        });
      }
      if ((path === "/favicon-48x48.png" || path === "/favicon-96x96.png" || path === "/apple-touch-icon.png") && request.method === "GET") {
        const pngB64 = path === "/favicon-48x48.png"
          ? ${favicon48Base64Literal}
          : path === "/favicon-96x96.png"
            ? ${favicon96Base64Literal}
            : ${appleTouchIconBase64Literal};
        const bin = atob(pngB64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Response(bytes, {
          headers: {
            "Content-Type": "image/png",
            "Cache-Control": "public, max-age=604800",
            "Cross-Origin-Resource-Policy": "cross-origin",
            "Access-Control-Allow-Origin": "*",
            "X-Komen-Worker-Version": WORKER_VERSION,
          },
        });
      }
      if (path.startsWith("/images/") && request.method === "GET") {
        const imgName = path.slice("/images/".length);
        if (HERO_IMAGE_FILES.includes(imgName)) {
          return Response.redirect(HERO_IMAGE_BASE + "/" + imgName, 301);
        }
      }

      // 1. Embed Widget JS & Recent Comments JS
      if (path === "/embed.js" && request.method === "GET") {
        const script = getEmbedScript(url.origin);
        return new Response(script, {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
      if (path === "/recent.js" && request.method === "GET") {
        const script = getRecentScript(url.origin);
        return new Response(script, {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 1b. Embed Iframe Page (Turnstile executes on komen.web.id ONLY)
      if ((path === "/embed" || path === "/embed/") && request.method === "GET") {
        const rawLang = (url.searchParams.get("lang") || "id").toLowerCase();
        const rawTheme = (url.searchParams.get("theme") || "light").toLowerCase();
        const colors = {};
        for (const key of ["bg", "surface", "text", "body", "muted", "border", "accent", "accentHover"]) {
          const val = url.searchParams.get(key);
          if (val) colors[key] = val;
        }
        const rawTipUrl = String(url.searchParams.get("tipUrl") || "").trim();
        const tipUrl = /^https?:\\/\\//i.test(rawTipUrl) ? rawTipUrl.slice(0, 300) : "";
        const tipLabel = tipUrl ? String(url.searchParams.get("tipLabel") || "").trim().slice(0, 40) : "";
        const { page, limit } = parsePaginationParams(url.searchParams.get("page"), url.searchParams.get("limit"));
        const embedDomain = normalizeDomain(url.searchParams.get("domain") || "localhost");
        if (!isValidDomainSyntax(embedDomain)) {
          return new Response("Invalid domain", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } });
        }
        const config = {
          domain: embedDomain,
          slug: sanitizeSafeSlug(url.searchParams.get("slug") || "/"),
          lang: rawLang.startsWith("en") ? "en" : "id",
          theme: rawTheme === "dark" || rawTheme === "auto" ? rawTheme : "light",
          siteKey: env.TURNSTILE_SITE_KEY || "",
          forceTurnstile: url.searchParams.get("turnstile") === "force",
          page,
          limit,
          tipUrl,
          tipLabel,
          colors,
        };
        if (ctx && typeof ctx.waitUntil === "function") {
          ctx.waitUntil(recordDomainSeen(env, config.domain, config.slug));
        }
        return new Response(getEmbedFrameHTML(config), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      }

      // 2. Public Landing Page (/) — compact conversion page linking to Trending 100 ID/EN & Directory
      if ((path === "/" || path === "/index.html") && request.method === "GET") {
        return new Response(getLandingHTML(url.origin), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=120",
          },
        });
      }

      // 2a. Dedicated SEO Trending 100 Pages (/trending-topics-100-indonesia & /trending-topics-100-english)
      if (
        (path === "/trending-topics-100-indonesia" ||
          path === "/trending-topics-100-indonesia/" ||
          path === "/trending-topics-100-english" ||
          path === "/trending-topics-100-english/") &&
        request.method === "GET"
      ) {
        const trendLang = path.indexOf("english") !== -1 ? "en" : "id";
        const sortParam = url.searchParams.get("sort") === "latest" ? "latest" : "best";
        const catParam = String(url.searchParams.get("cat") || "all").toLowerCase();
        const perPage = 20;
        const rawPage = parseInt(String(url.searchParams.get("page") || "1"), 10);
        const reqPage = Number.isFinite(rawPage) && rawPage > 0 ? Math.min(5, rawPage) : 1;

        let sortedItems = [];
        let topDomains = [];
        try {
          await ensureSchema(env);
          const [candRes, domRes] = await Promise.all([
            env.DB.prepare(
              "SELECT c.domain, c.page_slug, MAX(COALESCE(d.label, '')) AS domain_label, " +
              "  COUNT(*) AS comment_count, " +
              "  COALESCE(SUM(COALESCE(c.likes_count, 0)), 0) AS total_likes, " +
              "  MAX(c.created_at) AS last_comment_at " +
              "FROM v_comments c INNER JOIN domains d ON d.domain = c.domain " +
              "WHERE c.status = 'approved' AND d.show_public = 1 AND d.is_active = 1 " +
              "  AND COALESCE(d.default_lang, 'auto') IN (?, 'auto', '') " +
              "GROUP BY c.domain, c.page_slug " +
              "ORDER BY comment_count DESC, last_comment_at DESC LIMIT 200"
            ).bind(trendLang).all(),
            env.DB.prepare(
              "SELECT c.domain, COALESCE(d.label, '') AS label, COUNT(*) AS comment_count, COUNT(DISTINCT c.page_slug) AS page_count " +
              "FROM v_comments c INNER JOIN domains d ON d.domain = c.domain " +
              "WHERE c.status = 'approved' AND d.show_public = 1 AND d.is_active = 1 " +
              "  AND COALESCE(d.default_lang, 'auto') IN (?, 'auto', '') " +
              "GROUP BY c.domain " +
              "ORDER BY comment_count DESC, page_count DESC LIMIT 6"
            ).bind(trendLang).all(),
          ]);

          const validCats = TRENDING_CATEGORIES_LIST.some((c) => c.key === catParam) ? catParam : "all";
          const rawRows = (candRes && candRes.results ? candRes.results : []).filter((u) => isTrackableDomain(u.domain) && Number(u.comment_count) > 0);
          const enriched = rawRows.map((u) => ({
            ...u,
            category: inferTrendingCategoryKey(u.domain, u.page_slug, u.domain_label || ""),
          }));
          const filtered = validCats === "all"
            ? enriched
            : enriched.filter((u) => u.category === validCats);

          filtered.sort((a, b) => {
            if (sortParam === "latest") {
              const tb = String(b.last_comment_at || "");
              const ta = String(a.last_comment_at || "");
              if (tb !== ta) return tb.localeCompare(ta);
              return Number(b.comment_count) - Number(a.comment_count);
            }
            if (Number(b.comment_count) !== Number(a.comment_count)) return Number(b.comment_count) - Number(a.comment_count);
            return (Number(b.total_likes) || 0) - (Number(a.total_likes) || 0);
          });
          sortedItems = filtered.slice(0, 100);
          topDomains = (domRes && domRes.results ? domRes.results : []).filter((d) => isTrackableDomain(d.domain) && Number(d.comment_count) > 0);
        } catch (_e) {
          sortedItems = [];
          topDomains = [];
        }

        const totalUrls = sortedItems.length;
        const totalPages = Math.max(1, Math.ceil(totalUrls / perPage));
        const activePage = Math.max(1, Math.min(totalPages, reqPage));
        const startIdx = (activePage - 1) * perPage;
        const sliceItems = sortedItems.slice(startIdx, startIdx + perPage);
        const quoteOrder = sortParam === "latest"
          ? "ORDER BY ts DESC LIMIT 5"
          : "ORDER BY COALESCE(likes_count, 0) DESC, ts DESC LIMIT 5";

        const itemsWithQuotes = await Promise.all(sliceItems.map(async (u) => {
          try {
            const cRes = await env.DB.prepare(
              "SELECT id, author_name, content, COALESCE(likes_count, 0) AS likes_count, is_admin, created_at " +
              "FROM v_comments WHERE domain = ? AND page_slug = ? AND status = 'approved' " +
              quoteOrder
            ).bind(u.domain, u.page_slug).all();
            return { ...u, top_comments: cRes && cRes.results ? cRes.results : [] };
          } catch (_ce) {
            return { ...u, top_comments: [] };
          }
        }));

        const html = renderWorkerTrendingHTML(trendLang, url.origin, {
          sort: sortParam,
          category: catParam,
          page: activePage,
          perPage,
          totalUrls,
          startIdx,
          totalPages,
          items: itemsWithQuotes,
          topDomains,
        });

        return new Response(html, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=120",
          },
        });
      }

      // 2a-bis. Static AdSense Trust & Policy Pages (/tentang, /kontak, /privasi, /ketentuan, /disclaimer) + ads.txt/robots/sitemap
      if (path === "/ads.txt" && request.method === "GET") {
        return new Response(${adsTxtLiteral}, {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      }
      if (path === "/robots.txt" && request.method === "GET") {
        return new Response((${robotsTxtLiteral}).split("https://komen.web.id").join(url.origin), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      }
      if (path === "/sitemap.xml" && request.method === "GET") {
        return new Response((${sitemapXmlLiteral}).split("https://komen.web.id").join(url.origin), {
          headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      }
      if (
        (path === "/tentang" || path === "/tentang/" ||
          path === "/kontak" || path === "/kontak/" ||
          path === "/privasi" || path === "/privasi/" ||
          path === "/ketentuan" || path === "/ketentuan/" ||
          path === "/disclaimer" || path === "/disclaimer/" ||
          path === "/ide-kreatif" || path === "/ide-kreatif/") &&
        request.method === "GET"
      ) {
        const cleanTrust = path.replace(/^\\/+|\\/+$/g, "");
        return fetchStaticPageResponse(env, ctx, url, "/" + cleanTrust + ".html", 200);
      }

      if (
        (path === "/form-komentar" || path.startsWith("/form-komentar/") ||
          path === "/comment-form" || path.startsWith("/comment-form/")) &&
        request.method === "GET"
      ) {
        const normalizedSub = path.replace(/\\/+$/, "") || "/";
        if (normalizedSub === "/form-komentar/membuat-website-forum-mikro-komunitas-sekolah-hobi") {
          return Response.redirect(url.origin + "/form-komentar/membuat-website-forum-mikro", 301);
        }
        if (normalizedSub === "/comment-form/building-micro-forum-websites-for-schools-and-communities") {
          return Response.redirect(url.origin + "/comment-form/building-micro-forum-website-from-scratch", 301);
        }
        if (Object.prototype.hasOwnProperty.call(SUBDIR_STATIC_ROUTES, normalizedSub)) {
          return fetchStaticPageResponse(env, ctx, url, SUBDIR_STATIC_ROUTES[normalizedSub], 200);
        }
        const notFoundFile = normalizedSub.startsWith("/comment-form")
          ? "/comment-form/404.html"
          : "/form-komentar/404.html";
        return fetchStaticPageResponse(env, ctx, url, notFoundFile, 404);
      }

      if (
        (path === "/forum-mikro" || path === "/forum-mikro/" ||
          path === "/micro-forum" || path === "/micro-forum/") &&
        request.method === "GET"
      ) {
        const cleanMf = path.replace(/\\/+$/, "");
        return fetchStaticPageResponse(env, ctx, url, cleanMf + "/index.html", 200);
      }

      if (
        (path === "/menfess" || path === "/menfess/" ||
          path === "/confession" || path === "/confession/") &&
        request.method === "GET"
      ) {
        const cleanMenfess = path.replace(/\\/+$/, "");
        return fetchStaticPageResponse(env, ctx, url, cleanMenfess + "/index.html", 200);
      }

      if (
        (path === "/komunitas" || path === "/komunitas/" ||
          path === "/community" || path === "/community/") &&
        request.method === "GET"
      ) {
        const cleanCom = path.replace(/\\/+$/, "");
        return fetchStaticPageResponse(env, ctx, url, cleanCom + "/index.html", 200);
      }

      // 2b. Public Opt-In Directory (/pengguna)
      if ((path === "/pengguna" || path === "/pengguna/") && request.method === "GET") {
        await ensureSchema(env);
        const { results } = await env.DB.prepare(
          "SELECT domain, label FROM domains WHERE show_public = 1 AND is_active = 1 ORDER BY COALESCE(last_seen_at, created_at) DESC LIMIT 200"
        ).all();
        const safeRows = (results || []).filter((r) => isTrackableDomain(r.domain));
        return new Response(getPublicUsersHTML(safeRows), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=120",
          },
        });
      }

      // 3. Built-in Admin Dashboard (/adminkomen)
      if ((path === "/adminkomen" || path === "/adminkomen/") && request.method === "GET") {
        return new Response(getAdminHTML(), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Frame-Options": "DENY",
            "X-Robots-Tag": "noindex, nofollow",
          },
        });
      }

      // 3b. Self-service Owner Moderation Page (/kelola) & Service Worker (/sw.js)
      if ((path === "/kelola" || path === "/kelola/") && request.method === "GET") {
        return new Response(getOwnerHTML(), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Frame-Options": "DENY",
            "X-Robots-Tag": "noindex, nofollow",
          },
        });
      }

      if (path === "/sw.js" && request.method === "GET") {
        return new Response(getServiceWorkerJS(), {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "no-cache",
            "Service-Worker-Allowed": "/",
          },
        });
      }

      // 3c. Demo & Tester Pages (/ambil-kode-widget.html [ID], /demo-widget.html [EN])
      if (path === "/ambil-kode-widget" || path === "/ambil-kode-widget/") {
        return Response.redirect(url.origin + "/ambil-kode-widget.html", 301);
      }
      if (path === "/ambil-kode-widget.html" && request.method === "GET") {
        return fetchStaticPageResponse(env, ctx, url, "/ambil-kode-widget.html", 200, {
          "Link": "<" + url.origin + "/ambil-kode-widget.html>; rel=\\"canonical\\"",
        });
      }

      if (path === "/demo-widget" || path === "/demo-widget/") {
        return Response.redirect(url.origin + "/demo-widget.html", 301);
      }
      if (path === "/demo-widget.html" && request.method === "GET") {
        return fetchStaticPageResponse(env, ctx, url, "/demo-widget.html", 200, {
          "Link": "<" + url.origin + "/demo-widget.html>; rel=\\"canonical\\"",
        });
      }

      if (
        path === "/ide-kreatif/diary-kalender/" ||
        path === "/contoh-diary-kalender" ||
        path === "/contoh-diary-kalender/" ||
        path === "/contoh-diary-kalender.html"
      ) {
        return Response.redirect(url.origin + "/ide-kreatif/diary-kalender", 301);
      }
      if (path === "/ide-kreatif/diary-kalender" && request.method === "GET") {
        return fetchStaticPageResponse(env, ctx, url, "/ide-kreatif/diary-kalender/index.html", 200, {
          "Link": "<" + url.origin + "/ide-kreatif/diary-kalender>; rel=\\"canonical\\"",
        });
      }

      if (path === "/creative-ideas/calendar-diary/") {
        return Response.redirect(url.origin + "/creative-ideas/calendar-diary", 301);
      }
      if (path === "/creative-ideas/calendar-diary" && request.method === "GET") {
        return fetchStaticPageResponse(env, ctx, url, "/creative-ideas/calendar-diary/index.html", 200, {
          "Link": "<" + url.origin + "/creative-ideas/calendar-diary>; rel=\\"canonical\\"",
        });
      }

      await ensureSchema(env);

      // 4. Get Approved Comments (parent-aware pagination + Edge Cache)
      if (path === "/api/comments" && request.method === "GET") {
        const domain = normalizeDomain(url.searchParams.get("domain"));
        const rawSlug = String(url.searchParams.get("slug") || "").trim();
        const slug = rawSlug ? sanitizeSafeSlug(rawSlug) : "";
        if (!domain || !isValidDomainSyntax(domain) || !slug) {
          return jsonResponse({ error: "Missing or invalid domain or slug" }, 400, corsHeaders);
        }

        if (!(await isDomainAllowed(env, domain))) {
          return jsonResponse({ error: "Domain not whitelisted" }, 403, corsHeaders);
        }

        const { page, limit } = parsePaginationParams(url.searchParams.get("page"), url.searchParams.get("limit"));
        const wantsJsonLd = (url.searchParams.get("format") || "").toLowerCase() === "jsonld";
        const cache = caches.default;
        const cacheKey = getCacheKey(url.origin, domain, slug, page, limit);
        const cached = await cache.match(cacheKey);
        if (cached) {
          const cloned = cached.clone();
          const data = await cloned.json();
          const fallbackPagination = {
            page,
            limit,
            totalRoots: (data.comments || []).filter((c) => !c.parent_id).length,
            totalComments: (data.comments || []).length,
            totalPages: 1,
            hasPrev: false,
            hasNext: false,
          };
          const pagination = data.pagination || fallbackPagination;
          const linkHeader = buildPaginationLinkHeader(url.origin, domain, slug, pagination);
          if (wantsJsonLd) {
            const ldHeaders = {
              ...corsHeaders,
              "Content-Type": "application/ld+json; charset=utf-8",
              "Cache-Control": "no-cache, max-age=0, must-revalidate",
              "X-Cache-Status": "HIT",
            };
            if (linkHeader) ldHeaders["Link"] = linkHeader;
            return new Response(JSON.stringify(buildCommentsJsonLd(domain, slug, data.comments || [], pagination)), {
              status: 200,
              headers: ldHeaders,
            });
          }
          const headers = new Headers(cached.headers);
          Object.entries(corsHeaders).forEach(([k, v]) => headers.set(k, v));
          headers.set("Cache-Control", "no-cache, max-age=0, must-revalidate");
          if (linkHeader) headers.set("Link", linkHeader);
          headers.set("X-Cache-Status", "HIT");
          return new Response(cached.body, { status: 200, headers });
        }

        const countsRow = await env.DB.prepare(
          \`SELECT SUM(CASE WHEN status_code = 1 THEN 1 ELSE 0 END) AS totalComments,
                  SUM(CASE WHEN status_code = 1 AND parent_id IS NULL THEN 1 ELSE 0 END) AS totalRoots,
                  SUM(CASE WHEN status_code = 0 THEN 1 ELSE 0 END) AS pendingCount
           FROM v_comments
           WHERE domain = ? AND page_slug = ?\`
        ).bind(domain, slug).first();

        const totalComments = Number((countsRow && countsRow.totalComments) || 0);
        const totalRoots = Number((countsRow && countsRow.totalRoots) || 0);
        const pendingCount = Number((countsRow && countsRow.pendingCount) || 0);
        const totalPages = Math.max(1, Math.ceil(totalRoots / limit));
        const offset = (page - 1) * limit;

        const rootsRes = await env.DB.prepare(
          \`SELECT id, parent_id, author_name, content, is_admin, COALESCE(likes_count, 0) AS likes_count, COALESCE(reactions_json, '') AS reactions_json, created_at
           FROM v_comments
           WHERE domain = ? AND page_slug = ? AND status_code = 1 AND parent_id IS NULL
           ORDER BY ts ASC
           LIMIT ? OFFSET ?\`
        ).bind(domain, slug, limit, offset).all();

        const pageRoots = rootsRes.results || [];
        let pageReplies = [];
        if (pageRoots.length > 0) {
          const placeholders = pageRoots.map(() => "?").join(", ");
          const rootIds = pageRoots.map((r) => r.id);
          const repliesRes = await env.DB.prepare(
            \`SELECT id, parent_id, author_name, content, is_admin, COALESCE(likes_count, 0) AS likes_count, COALESCE(reactions_json, '') AS reactions_json, created_at
             FROM v_comments
             WHERE domain = ? AND page_slug = ? AND status_code = 1 AND parent_id IN (\${placeholders})
             ORDER BY ts ASC\`
          ).bind(domain, slug, ...rootIds).all();
          pageReplies = repliesRes.results || [];
        }

        const results = [...pageRoots, ...pageReplies]
          .sort((a, b) => String(a.created_at || "").localeCompare(String(b.created_at || "")))
          .map((r) => ({
            id: r.id,
            parent_id: r.parent_id,
            author_name: r.author_name,
            content: r.content,
            is_admin: r.is_admin,
            likes_count: Number(r.likes_count) || 0,
            reactions: parseReactionsObj(r.reactions_json, r.likes_count),
            created_at: r.created_at,
          }));
        const pagination = {
          page,
          limit,
          totalRoots,
          totalComments,
          totalPages,
          hasPrev: totalRoots > 0 && page > 1,
          hasNext: page < totalPages,
        };
        const linkHeader = buildPaginationLinkHeader(url.origin, domain, slug, pagination);

        const edgeRes = new Response(JSON.stringify({ comments: results, pagination, pendingCount }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=300",
          },
        });
        ctx.waitUntil(cache.put(cacheKey, edgeRes.clone()));

        if (wantsJsonLd) {
          const ldHeaders = {
            ...corsHeaders,
            "Content-Type": "application/ld+json; charset=utf-8",
            "Cache-Control": "no-cache, max-age=0, must-revalidate",
            "X-Cache-Status": "MISS",
          };
          if (linkHeader) ldHeaders["Link"] = linkHeader;
          return new Response(JSON.stringify(buildCommentsJsonLd(domain, slug, results, pagination)), {
            status: 200,
            headers: ldHeaders,
          });
        }

        const finalHeaders = new Headers(edgeRes.headers);
        Object.entries(corsHeaders).forEach(([k, v]) => finalHeaders.set(k, v));
        finalHeaders.set("Cache-Control", "no-cache, max-age=0, must-revalidate");
        if (linkHeader) finalHeaders.set("Link", linkHeader);
        finalHeaders.set("X-Cache-Status", "MISS");
        return new Response(edgeRes.body, { status: 200, headers: finalHeaders });
      }

      // 4a-bis. Latest Approved Comments Feed for Sidebar Widget (/recent.js)
      if (path === "/api/recent" && request.method === "GET") {
        const domain = normalizeDomain(url.searchParams.get("domain"));
        if (!domain || !isValidDomainSyntax(domain)) {
          return jsonResponse({ error: "Missing or invalid domain" }, 400, corsHeaders);
        }
        if (!(await isDomainAllowed(env, domain))) {
          return jsonResponse({ error: "Domain not whitelisted" }, 403, corsHeaders);
        }
        const rawLim = parseInt(url.searchParams.get("limit") || "5", 10);
        const lim = Number.isFinite(rawLim) ? Math.min(10, Math.max(1, rawLim)) : 5;
        const recentRes = await env.DB.prepare(
          "SELECT id, page_slug, author_name, content, is_admin, COALESCE(likes_count, 0) AS likes_count, COALESCE(reactions_json, '') AS reactions_json, created_at " +
          "FROM v_comments WHERE domain = ? AND status_code = 1 ORDER BY ts DESC, id DESC LIMIT ?"
        ).bind(domain, lim).all();
        const items = (recentRes.results || []).map((r) => ({
          id: r.id,
          page_slug: r.page_slug,
          author_name: r.author_name,
          content: r.content,
          is_admin: r.is_admin,
          likes_count: Number(r.likes_count) || 0,
          reactions: parseReactionsObj(r.reactions_json, r.likes_count),
          created_at: r.created_at,
        }));
        return jsonResponse({ domain, comments: items }, 200, { ...corsHeaders, "Cache-Control": "public, max-age=60" });
      }

      // 4b. Toggle 1-Click Reaction (/react) or Legacy Love (/like)
      if (/^\\/api\\/comments\\/\\d+\\/(react|like)$/.test(path) && request.method === "POST") {
        const parts = path.split("/");
        const cid = parseInt(parts[3], 10);
        const isLegacyLike = parts[4] === "like";
        if (!Number.isFinite(cid) || cid <= 0) {
          return jsonResponse({ error: "Invalid comment id" }, 400, corsHeaders);
        }
        let reaction = "love";
        if (!isLegacyLike) {
          let rBody = {};
          try { rBody = await request.json(); } catch (_e) {}
          reaction = String((rBody && rBody.reaction) || "").trim().toLowerCase();
          if (!REACTION_KEYS.includes(reaction)) {
            return jsonResponse({ error: "Invalid reaction key" }, 400, corsHeaders);
          }
        }
        const row = await env.DB.prepare(
          "SELECT id, domain, page_slug, COALESCE(likes_count, 0) AS likes_count, COALESCE(reactions_json, '') AS reactions_json FROM v_comments WHERE id = ? AND status_code = 1"
        ).bind(cid).first();
        if (!row) {
          return jsonResponse({ error: "Comment not found" }, 404, corsHeaders);
        }
        const rawIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "anon";
        const cleanIp = rawIp.split(",")[0].trim();
        const reactRlKey = "rct:" + (await sha256Hex(cleanIp)).slice(0, 24);
        if (!(await bumpD1RateLimit(env, reactRlKey, 40, 2 * 60 * 1000))) {
          return jsonResponse({ error: "Too many reaction requests. Please wait a moment." }, 429, corsHeaders);
        }
        const voterHash = await sha256Hex(cleanIp + ":komen-react:" + cid);
        const existingReact = await env.DB.prepare(
          "SELECT 1 AS ok FROM comment_reactions WHERE comment_id = ? AND reaction = ? AND voter_hash = ?"
        ).bind(cid, reaction, voterHash).first();
        const counts = parseReactionsObj(row.reactions_json, row.likes_count);
        let reacted = false;
        if (existingReact) {
          counts[reaction] = Math.max(0, (counts[reaction] || 0) - 1);
          await env.DB.prepare(
            "DELETE FROM comment_reactions WHERE comment_id = ? AND reaction = ? AND voter_hash = ?"
          ).bind(cid, reaction, voterHash).run();
          reacted = false;
        } else {
          counts[reaction] = (counts[reaction] || 0) + 1;
          await env.DB.prepare(
            "INSERT OR IGNORE INTO comment_reactions (comment_id, reaction, voter_hash) VALUES (?, ?, ?)"
          ).bind(cid, reaction, voterHash).run();
          reacted = true;
        }
        const nextJson = serializeReactionsObj(counts);
        const nextLikes = counts.love || 0;
        await env.DB.prepare(
          "UPDATE comments SET reactions_json = ?, likes_count = ? WHERE id = ?"
        ).bind(nextJson, nextLikes, cid).run();

        if (ctx && typeof ctx.waitUntil === "function") {
          ctx.waitUntil(purgeCommentCache(url.origin, row.domain, row.page_slug));
        }
        return jsonResponse({
          reacted,
          liked: reacted,
          reaction,
          reactions: counts,
          likes_count: nextLikes,
        }, 200, corsHeaders);
      }

      // 4b-bis. 1-Click Unsubscribe from Opt-in Reply Email Notification
      if (path === "/api/reply-unsub" && request.method === "GET") {
        const cid = parseInt(url.searchParams.get("id") || "", 10);
        const sig = String(url.searchParams.get("sig") || "").trim();
        const expected = Number.isFinite(cid) && cid > 0 ? await signReplyUnsubToken(env, cid) : "";
        if (!expected || !sig || !safeEqual(sig, expected)) {
          return new Response("<!doctype html><html><body style='font-family:system-ui;padding:40px;text-align:center'><h2>Tautan tidak valid</h2><p>Link berhenti berlangganan notifikasi balasan tidak valid atau kedaluwarsa.</p></body></html>", {
            status: 400,
            headers: { "Content-Type": "text/html; charset=utf-8" },
          });
        }
        await env.DB.prepare("UPDATE comments SET flags = flags & ~4 WHERE id = ?").bind(cid).run();
        return new Response("<!doctype html><html><body style='font-family:system-ui;padding:40px;text-align:center;color:#0f172a'><h2>Notifikasi Balasan Dihentikan</h2><p>Anda tidak akan menerima email lagi untuk balasan pada komentar ini.</p></body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html; charset=utf-8" },
        });
      }

      // 4c. Public lightweight webmaster telemetry beacon (events_daily, no raw IP/UA/ASN)
      if (path === "/api/event" && request.method === "POST") {
        let ev = {};
        try { ev = await request.json(); } catch (_e) {}
        const ctxMap = { widget_open: 0, widget_generate: 1 };
        const ctxCode = Object.prototype.hasOwnProperty.call(ctxMap, ev.context) ? ctxMap[ev.context] : -1;
        const evDomain = normalizeDomain(ev.domain || "komen.web.id");
        if (ctxCode >= 0 && isValidDomainSyntax(evDomain)) {
          ctx.waitUntil(recordEventDaily(env, request, ctxCode, evDomain, ev.screen_w));
        }
        return new Response(null, { status: 204, headers: corsHeaders });
      }

      // 5. Submit Comment
      if (path === "/api/comments" && request.method === "POST") {
        let body = {};
        try {
          body = await request.json();
        } catch (_e) {
          return jsonResponse({ error: "Invalid JSON payload." }, 400, corsHeaders);
        }
        const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang, screen_w, notify_reply } = body || {};
        const isEn = lang === "en";

        if (honeypot) {
          return jsonResponse({ success: true, message: isEn ? "Moderated" : "Terkirim." }, 200, corsHeaders);
        }

        const cleanDomain = normalizeDomain(domain);
        const rawSlugInput = cleanControlChars(slug).trim();
        const cleanSlug = rawSlugInput ? sanitizeSafeSlug(rawSlugInput).slice(0, 200) : "";
        const cleanName = cleanControlChars(name).trim();
        const cleanEmail = cleanControlChars(email).trim().slice(0, 120);
        const cleanContent = cleanControlChars(content).trim();

        if (!cleanDomain || !isValidDomainSyntax(cleanDomain) || !cleanSlug || !cleanName || !cleanContent) {
          return jsonResponse({
            error: isEn ? "Name and comment are required." : "Nama dan komentar wajib diisi."
          }, 400, corsHeaders);
        }

        if (!(await isDomainAllowed(env, cleanDomain))) {
          return jsonResponse({
            error: isEn ? "This domain is not authorized." : "Domain ini belum terdaftar di whitelist."
          }, 403, corsHeaders);
        }

        if (cleanContent.length > 2000 || cleanName.length > 60) {
          return jsonResponse({
            error: isEn ? "Text exceeds maximum length." : "Teks melebihi batas panjang."
          }, 400, corsHeaders);
        }

        const geo = extractCfGeo(request, env);
        const ipSeed = geo.ip || "anon";
        const ipLimitKey = "cmt:" + (await sha256Hex(ipSeed)).slice(0, 24);
        if (!(await bumpD1RateLimit(env, ipLimitKey, 12, 5 * 60 * 1000))) {
          return jsonResponse({
            error: isEn ? "Too many comments submitted. Please wait a few minutes." : "Terlalu banyak komentar dikirim. Silakan tunggu beberapa menit."
          }, 429, corsHeaders);
        }
        const threadLimitKey = "cmtt:" + (await sha256Hex(ipSeed + "|" + cleanDomain + "|" + cleanSlug)).slice(0, 24);
        if (!(await bumpD1RateLimit(env, threadLimitKey, 5, 2 * 60 * 1000))) {
          return jsonResponse({
            error: isEn ? "Please wait a moment before commenting again on this page." : "Mohon tunggu sebentar sebelum mengirim komentar lagi di halaman ini."
          }, 429, corsHeaders);
        }

        if (env.TURNSTILE_SECRET_KEY) {
          const tsParams = \`secret=\${encodeURIComponent(env.TURNSTILE_SECRET_KEY)}&response=\${encodeURIComponent(turnstile_token || "")}\${geo.ip && geo.ip !== "0.0.0.0" ? "&remoteip=" + encodeURIComponent(geo.ip) : ""}\`;
          const tsVerify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: tsParams,
          });
          const tsResult = await tsVerify.json();
          if (!tsResult.success) {
            return jsonResponse({
              error: isEn ? "Security check failed. Please refresh." : "Verifikasi keamanan gagal. Silakan muat ulang."
            }, 403, corsHeaders);
          }
        }

        const pageId = await getOrCreatePageId(env, cleanDomain, cleanSlug);
        let finalParentId = null;
        if (parent_id) {
          const numericParent = Number(parent_id);
          if (Number.isFinite(numericParent) && numericParent > 0) {
            const parentRow = await env.DB.prepare(
              "SELECT id, parent_id FROM comments WHERE id = ? AND page_id = ?"
            ).bind(Math.floor(numericParent), pageId).first();
            if (parentRow) {
              finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
            }
          }
        }

        const cityId = await getOrCreateCityId(env, geo.city, geo.country);
        const netBytes = await computeNetworkHashBytes(env, geo.ip);
        const sw = parseScreenW(screen_w);
        const isValidEmail = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(cleanEmail);
        const wantNotifyReply = isValidEmail && notify_reply === true;
        const flags = (geo.isMobile ? 1 : 0) | (sw != null ? 2 : 0) | (wantNotifyReply ? 4 : 0);
        const tsNow = Math.floor(Date.now() / 1000);

        const insertRes = await env.DB.prepare(
          \`INSERT INTO comments (page_id, parent_id, author_name, author_email, content, status_code, ts, city_id, network_hash, flags, screen_w)
           VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)\`
        ).bind(pageId, finalParentId, cleanName, cleanEmail, cleanContent, tsNow, cityId, netBytes, flags, sw).run();

        const newId = insertRes.meta.last_row_id;
        const alertPayload = { id: newId, domain: cleanDomain, slug: cleanSlug, name: cleanName, contact: cleanEmail, content: cleanContent, lang: isEn ? "EN" : "ID" };

        ctx.waitUntil(Promise.all([
          purgeCommentCache(url.origin, cleanDomain, cleanSlug),
          sendTelegramAlert(env, alertPayload),
          sendResendAlert(env, alertPayload),
          sendWebPushAlerts(env, url.origin, alertPayload),
          sendWebhookAlert(env, alertPayload)
        ]));

        return jsonResponse({
          success: true,
          message: isEn
            ? "Comment submitted and awaiting approval by the site owner."
            : "Komentar terkirim dan menunggu persetujuan pemilik situs."
        }, 201, corsHeaders);
      }

      // 6. Telegram Webhook (1-Click Approve / Delete)
      if (env.ADMIN_SECRET && path.startsWith("/api/telegram-webhook/") && request.method === "POST") {
        const providedSecret = path.slice("/api/telegram-webhook/".length);
        if (!safeEqual(providedSecret, env.ADMIN_SECRET)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }
        const update = await request.json();
        if (update.callback_query) {
          const cb = update.callback_query;
          const [action, commentId] = String(cb.data || "").split(":");
          const target = await env.DB.prepare("SELECT domain, page_slug, parent_id FROM v_comments WHERE id = ?").bind(commentId).first();

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status_code = 1 WHERE id = ?").bind(commentId).run();
            if (target) {
              ctx.waitUntil(purgeCommentCache(url.origin, target.domain, target.page_slug));
              if (target.parent_id) ctx.waitUntil(maybeSendReplyNotification(env, url.origin, Number(commentId)));
            }
            await answerTelegramCallback(env, cb, \`✅ Komentar #\${commentId} DISETUJUI & tayang!\`);
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(commentId, commentId).run();
            if (target) ctx.waitUntil(purgeCommentCache(url.origin, target.domain, target.page_slug));
            await answerTelegramCallback(env, cb, \`🗑️ Komentar #\${commentId} DIHAPUS.\`);
          }
        }
        return new Response("OK");
      }

      // 6b. Self-service Website Owner API (/api/owner/*)
      if (path.startsWith("/api/owner/")) {
        if (path === "/api/owner/challenge" && request.method === "GET") {
          const dom = normalizeDomain(url.searchParams.get("domain"));
          if (!dom || !dom.includes(".") || isBlockedVerifyHost(dom)) {
            return jsonResponse({ error: "Domain tidak valid." }, 400, corsHeaders);
          }
          const info = await ensureVerifyState(env, dom);
          return jsonResponse({
            domain: dom,
            verifyCode: info.verifyCode,
            isVerified: info.isVerified,
            hasPin: info.hasPin,
            magicEmailEnabled: Boolean(env.RESEND_API_KEY),
          }, 200, corsHeaders);
        }

        if (path === "/api/owner/magic-link/request" && request.method === "POST") {
          if (!verifyOwnerCsrf(request, url)) {
            return jsonResponse({ error: "Permintaan lintas situs ditolak." }, 403, corsHeaders);
          }
          if (!env.RESEND_API_KEY) {
            return jsonResponse({ error: "Fitur Magic Link email domain belum diaktifkan di server ini." }, 400, corsHeaders);
          }
          const body = await request.json().catch(() => ({}));
          const rawDom = String((body && (body.domain || body.url)) || "").trim();
          const prefix = String((body && body.prefix) || "admin").trim().toLowerCase();
          if (prefix !== "admin" && prefix !== "webmaster" && prefix !== "postmaster") {
            return jsonResponse({ error: "Hanya email resmi admin@, webmaster@, atau postmaster@ domain yang diizinkan." }, 400, corsHeaders);
          }
          let dom = "";
          if (/^https?:\\/\\//i.test(rawDom) || rawDom.includes("/")) {
            try {
              const candidate = /^https?:\\/\\//i.test(rawDom) ? rawDom : "https://" + rawDom;
              dom = normalizeDomain(new URL(candidate).hostname);
            } catch (_e) { dom = ""; }
          } else {
            dom = normalizeDomain(rawDom);
          }
          if (!dom || !dom.includes(".") || isBlockedVerifyHost(dom)) {
            return jsonResponse({ error: "Alamat domain publik tidak valid." }, 400, corsHeaders);
          }

          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "unknown";
          const mlKey = "ml:" + (await sha256Hex(clientIp + "|" + dom)).slice(0, 24);
          const nowMs = Date.now();
          const rlRow = await env.DB.prepare("SELECT fails, reset_at FROM owner_rate_limits WHERE k = ?").bind(mlKey).first();
          if (rlRow && Number(rlRow.reset_at) > nowMs && Number(rlRow.fails) >= 3) {
            return jsonResponse({ error: "Maksimal 3 tautan email per 15 menit untuk domain ini. Silakan cek kotak masuk/spam Anda." }, 429, corsHeaders);
          }
          const nextFails = (rlRow && Number(rlRow.reset_at) > nowMs) ? Number(rlRow.fails) + 1 : 1;
          const nextReset = (rlRow && Number(rlRow.reset_at) > nowMs) ? Number(rlRow.reset_at) : nowMs + 15 * 60 * 1000;
          await env.DB.prepare(
            "INSERT INTO owner_rate_limits (k, fails, reset_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET fails = excluded.fails, reset_at = excluded.reset_at"
          ).bind(mlKey, nextFails, nextReset).run();

          await ensureVerifyState(env, dom);
          const recipient = prefix + "@" + dom;
          const rawMagic = randomTokenHex(32);
          const magicHash = await sha256Hex(rawMagic);
          const expiresAt = nowMs + 15 * 60 * 1000;
          await env.DB.prepare("DELETE FROM owner_magic_links WHERE expires_at < ? OR domain = ?").bind(nowMs, dom).run();
          await env.DB.prepare(
            "INSERT INTO owner_magic_links (token_hash, domain, recipient, expires_at) VALUES (?, ?, ?, ?)"
          ).bind(magicHash, dom, recipient, expiresAt).run();

          const magicUrl = url.origin + "/kelola?domain=" + encodeURIComponent(dom) + "&magic=" + encodeURIComponent(rawMagic);
          const safeDom = escapeHtml(dom);
          const safeRecip = escapeHtml(recipient);
          const safeLink = escapeHtml(magicUrl);
          try {
            const mailRes = await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                "Authorization": "Bearer " + env.RESEND_API_KEY,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: env.RESEND_FROM_EMAIL || "noreply@komen.web.id",
                to: [recipient],
                subject: "Masuk Panel Kelola komen.web.id untuk " + dom,
                html: "<div style=\\"font-family:sans-serif;max-width:520px;line-height:1.5;color:#1c1917\\">" +
                  "<h2 style=\\"color:#059669\\">Masuk ke Panel Kelola " + safeDom + "</h2>" +
                  "<p>Permintaan akses pemilik situs dikirim ke <strong>" + safeRecip + "</strong>. Klik tombol berikut untuk membuka dashboard moderasi komentar (berlaku 15 menit, 1x pakai):</p>" +
                  "<p><a href=\\"" + safeLink + "\\" style=\\"display:inline-block;padding:12px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700\\">Buka Panel " + safeDom + "</a></p>" +
                  "<p style=\\"font-size:12px;color:#57534e\\">Jika Anda tidak meminta tautan ini, abaikan email ini.</p></div>",
              }),
            });
            if (!mailRes.ok) {
              await env.DB.prepare("DELETE FROM owner_magic_links WHERE token_hash = ?").bind(magicHash).run();
              return jsonResponse({ error: "Gagal mengirim email ke " + recipient + ". Pastikan email domain aktif menerima pesan atau gunakan DNS TXT." }, 502, corsHeaders);
            }
          } catch (_e) {
            await env.DB.prepare("DELETE FROM owner_magic_links WHERE token_hash = ?").bind(magicHash).run();
            return jsonResponse({ error: "Koneksi pengiriman email gagal. Gunakan metode DNS TXT atau file .well-known." }, 502, corsHeaders);
          }
          return jsonResponse({ success: true, domain: dom, recipient, expiresMinutes: 15 }, 200, corsHeaders);
        }

        if (path === "/api/owner/magic-link/consume" && request.method === "POST") {
          if (!verifyOwnerCsrf(request, url)) {
            return jsonResponse({ error: "Permintaan lintas situs ditolak." }, 403, corsHeaders);
          }
          const body = await request.json().catch(() => ({}));
          const rawMagic = String((body && body.token) || "").trim();
          if (!rawMagic || rawMagic.length < 32) {
            return jsonResponse({ error: "Tautan masuk tidak valid." }, 400, corsHeaders);
          }
          const magicHash = await sha256Hex(rawMagic);
          const nowMs = Date.now();
          const linkRow = await env.DB.prepare(
            "SELECT domain, expires_at FROM owner_magic_links WHERE token_hash = ?"
          ).bind(magicHash).first();
          if (!linkRow) {
            return jsonResponse({ error: "Tautan email sudah kedaluwarsa atau pernah dipakai." }, 400, corsHeaders);
          }
          const delRes = await env.DB.prepare(
            "DELETE FROM owner_magic_links WHERE token_hash = ? AND expires_at >= ?"
          ).bind(magicHash, nowMs).run();
          if (!delRes || !delRes.meta || Number(delRes.meta.changes || 0) < 1) {
            await env.DB.prepare("DELETE FROM owner_magic_links WHERE token_hash = ?").bind(magicHash).run();
            return jsonResponse({ error: "Tautan email sudah kedaluwarsa (lewat 15 menit). Silakan minta tautan baru." }, 400, corsHeaders);
          }
          const dom = String(linkRow.domain);
          const stateInfo = await ensureVerifyState(env, dom);
          const nextOneTimeCode = "km-" + randomTokenHex(6);
          await env.DB.prepare(
            "UPDATE domains SET is_verified = 1, verify_rotated = 1, verify_code = ?, verified_at = COALESCE(verified_at, CURRENT_TIMESTAMP) WHERE domain = ?"
          ).bind(nextOneTimeCode, dom).run();

          const rawToken = randomTokenHex(32);
          const tokenHash = await sha256Hex(rawToken);
          const expiresAt = new Date(Date.now() + 90 * 86400 * 1000).toISOString();
          await env.DB.prepare(
            "INSERT INTO owner_sessions (token_hash, domain, expires_at) VALUES (?, ?, ?)"
          ).bind(tokenHash, dom, expiresAt).run();

          const isSecure = url.protocol === "https:";
          const cookie = isSecure
            ? "komen_owner_session=" + rawToken + "; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=" + (90 * 86400)
            : "komen_owner_session=" + rawToken + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + (90 * 86400);
          return new Response(JSON.stringify({ success: true, domain: dom, hasPin: stateInfo.hasPin, verifyMethod: "magic_email" }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json", "Set-Cookie": cookie },
          });
        }

        if (path === "/api/owner/login-pin" && request.method === "POST") {
          if (!verifyOwnerCsrf(request, url)) {
            return jsonResponse({ error: "Permintaan lintas situs ditolak." }, 403, corsHeaders);
          }
          const body = await request.json().catch(() => ({}));
          const rawUrlOrDom = String((body && (body.domain || body.url)) || "").trim();
          const pin = String((body && body.pin) || "");
          if (!rawUrlOrDom) {
            return jsonResponse({ error: "Masukkan domain atau URL website Anda." }, 400, corsHeaders);
          }
          let dom = "";
          if (/^https?:\\/\\//i.test(rawUrlOrDom) || rawUrlOrDom.includes("/")) {
            try {
              const candidate = /^https?:\\/\\//i.test(rawUrlOrDom) ? rawUrlOrDom : "https://" + rawUrlOrDom;
              dom = normalizeDomain(new URL(candidate).hostname);
            } catch (_e) {
              dom = "";
            }
          } else {
            dom = normalizeDomain(rawUrlOrDom);
          }
          if (!dom || !dom.includes(".") || isBlockedVerifyHost(dom)) {
            return jsonResponse({ error: "Alamat domain tidak valid." }, 400, corsHeaders);
          }
          if (pin.length < 6 || pin.length > 64) {
            return jsonResponse({ error: "PIN/Sandi minimal 6 karakter." }, 400, corsHeaders);
          }

          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "unknown";
          const limitKey = "pin:" + (await sha256Hex(clientIp + "|" + dom)).slice(0, 24);
          const nowMs = Date.now();
          const rlRow = await env.DB.prepare("SELECT fails, reset_at FROM owner_rate_limits WHERE k = ?").bind(limitKey).first();
          if (rlRow && Number(rlRow.reset_at) > nowMs && Number(rlRow.fails) >= 5) {
            return jsonResponse({ error: "Terlalu banyak percobaan PIN salah. Coba lagi dalam 15 menit." }, 429, corsHeaders);
          }

          const row = await env.DB.prepare(
            "SELECT pin_hash FROM domains WHERE domain = ?"
          ).bind(dom).first();
          if (!row || !row.pin_hash) {
            return jsonResponse({ error: "PIN Pemilik belum diatur untuk situs ini. Masuk dulu lewat halaman yang sudah dipasang widget, lalu atur PIN." }, 400, corsHeaders);
          }

          const validPin = await verifyOwnerPin(pin, String(row.pin_hash));
          if (!validPin) {
            const nextFails = (rlRow && Number(rlRow.reset_at) > nowMs) ? Number(rlRow.fails) + 1 : 1;
            const nextReset = (rlRow && Number(rlRow.reset_at) > nowMs) ? Number(rlRow.reset_at) : nowMs + 15 * 60 * 1000;
            await env.DB.prepare(
              "INSERT INTO owner_rate_limits (k, fails, reset_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET fails = excluded.fails, reset_at = excluded.reset_at"
            ).bind(limitKey, nextFails, nextReset).run();
            return jsonResponse({ error: "PIN Pemilik salah." }, 401, corsHeaders);
          }

          await env.DB.prepare("DELETE FROM owner_rate_limits WHERE k = ?").bind(limitKey).run();
          await env.DB.prepare(
            "UPDATE domains SET is_verified = 1, verify_rotated = 1, verified_at = COALESCE(verified_at, CURRENT_TIMESTAMP) WHERE domain = ?"
          ).bind(dom).run();

          const rawToken = randomTokenHex(32);
          const tokenHash = await sha256Hex(rawToken);
          const expiresAt = new Date(Date.now() + 90 * 86400 * 1000).toISOString();
          await env.DB.prepare(
            "INSERT INTO owner_sessions (token_hash, domain, expires_at) VALUES (?, ?, ?)"
          ).bind(tokenHash, dom, expiresAt).run();

          const isSecure = url.protocol === "https:";
          const cookie = isSecure
            ? "komen_owner_session=" + rawToken + "; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=" + (90 * 86400)
            : "komen_owner_session=" + rawToken + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + (90 * 86400);
          return new Response(JSON.stringify({ success: true, domain: dom, hasPin: true }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json", "Set-Cookie": cookie },
          });
        }

        if (path === "/api/owner/verify" && request.method === "POST") {
          if (!verifyOwnerCsrf(request, url)) {
            return jsonResponse({ error: "Permintaan lintas situs ditolak." }, 403, corsHeaders);
          }
          const body = await request.json().catch(() => ({}));
          const rawUrl = String((body && (body.url || body.domain)) || "").trim();
          const claimedDomain = body && body.domain ? normalizeDomain(body.domain) : "";
          const rawMethod = String((body && body.method) || "auto").trim().toLowerCase();
          const verifyMethod = (rawMethod === "dns_txt" || rawMethod === "static_file" || rawMethod === "html_meta") ? rawMethod : "auto";
          if (!rawUrl) {
            return jsonResponse({ error: "Masukkan domain atau URL halaman yang sudah dipasang widget komen.web.id.", reason: "invalid_url" }, 400, corsHeaders);
          }
          const candidateUrl = /^https?:\\/\\//i.test(rawUrl) ? rawUrl : "https://" + rawUrl;
          let parsedUrl;
          try {
            parsedUrl = new URL(candidateUrl);
          } catch (_e) {
            return jsonResponse({ error: "Format URL tidak valid. Contoh yang benar: https://blog.com/", reason: "invalid_url" }, 400, corsHeaders);
          }
          if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
            return jsonResponse({ error: "URL harus memakai https:// atau http://.", reason: "invalid_url" }, 400, corsHeaders);
          }
          if (parsedUrl.username || parsedUrl.password) {
            return jsonResponse({ error: "URL tidak boleh menyertakan kredensial.", reason: "invalid_url" }, 400, corsHeaders);
          }
          if (!isStandardHttpPort(parsedUrl)) {
            return jsonResponse({ error: "Hanya port standar HTTP/HTTPS (80/443) yang diizinkan.", reason: "blocked_host" }, 400, corsHeaders);
          }
          const dom = normalizeDomain(parsedUrl.hostname);
          if (!dom || !dom.includes(".") || isBlockedVerifyHost(dom)) {
            return jsonResponse({ error: "Alamat domain tidak diizinkan (gunakan domain publik website Anda).", reason: "blocked_host" }, 400, corsHeaders);
          }
          if (claimedDomain && claimedDomain !== dom) {
            return jsonResponse({
              error: "Domain pada URL (" + dom + ") tidak cocok dengan domain yang diminta (" + claimedDomain + ").",
              reason: "domain_mismatch",
              domain: dom,
            }, 400, corsHeaders);
          }

          const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "unknown";
          const vrfKey = "vrf:" + (await sha256Hex(clientIp + "|" + dom)).slice(0, 24);
          const nowMs = Date.now();
          const rlRow = await env.DB.prepare("SELECT fails, reset_at FROM owner_rate_limits WHERE k = ?").bind(vrfKey).first();
          if (rlRow && Number(rlRow.reset_at) > nowMs && Number(rlRow.fails) >= 12) {
            return jsonResponse({ error: "Terlalu banyak percobaan verifikasi. Tunggu beberapa menit sebelum mencoba lagi.", reason: "rate_limited" }, 429, corsHeaders);
          }

          const stateInfo = await ensureVerifyState(env, dom);
          if (stateInfo.rotatedLegacy) {
            return jsonResponse({
              error: "Situs ini pernah diverifikasi. " + (stateInfo.hasPin ? "Masuk dengan PIN Pemilik, atau pakai kode baru di bawah." : "Pakai kode baru di bawah untuk masuk.") + " (Kode lama hangus supaya orang lain tidak bisa masuk lewat kode yang terlihat di HTML publik.)",
              reason: "reauth_required",
              domain: dom,
              verifyCode: stateInfo.verifyCode,
              isVerified: true,
              hasPin: stateInfo.hasPin,
              widgetFound: true,
              suggestedPath: "/verifikasi-komen",
            }, 403, corsHeaders);
          }

          const check = await fetchAndVerifyPage(parsedUrl.toString(), dom, stateInfo.verifyCode, verifyMethod);
          if (!check.ok) {
            const nextFails = (rlRow && Number(rlRow.reset_at) > nowMs) ? Number(rlRow.fails) + 1 : 1;
            const nextReset = (rlRow && Number(rlRow.reset_at) > nowMs) ? Number(rlRow.reset_at) : nowMs + 15 * 60 * 1000;
            await env.DB.prepare(
              "INSERT INTO owner_rate_limits (k, fails, reset_at) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET fails = excluded.fails, reset_at = excluded.reset_at"
            ).bind(vrfKey, nextFails, nextReset).run();
            return jsonResponse({
              error: stateInfo.isVerified && (check.reason === "verify_code_missing" || check.reason === "widget_not_found" || check.reason === "dns_not_propagated" || check.reason === "static_file_missing")
                ? "Situs ini pernah diverifikasi. " + (stateInfo.hasPin ? "Pakai kode baru di bawah, atau masuk dengan PIN Pemilik." : "Pakai kode baru di bawah untuk masuk.") + " (Kode lama hangus supaya orang lain tidak bisa masuk lewat kode yang terlihat di HTML publik.)"
                : check.error,
              reason: check.reason || "verify_failed",
              domain: dom,
              verifyCode: stateInfo.verifyCode,
              isVerified: stateInfo.isVerified,
              hasPin: stateInfo.hasPin,
              widgetFound: !!check.widgetFound,
              diag: check.diag || null,
              redirectTargetHost: check.redirectTargetHost || "",
              suggestedPath: "/verifikasi-komen",
            }, stateInfo.isVerified ? 403 : 400, corsHeaders);
          }

          await env.DB.prepare("DELETE FROM owner_rate_limits WHERE k = ?").bind(vrfKey).run();

          // Immediately rotate verify_code so public proofs cannot be replayed by third parties
          const nextOneTimeCode = "km-" + randomTokenHex(6);
          await env.DB.prepare(
            "UPDATE domains SET is_verified = 1, verify_rotated = 1, verify_code = ?, verified_at = COALESCE(verified_at, CURRENT_TIMESTAMP) WHERE domain = ?"
          ).bind(nextOneTimeCode, dom).run();

          const rawToken = randomTokenHex(32);
          const tokenHash = await sha256Hex(rawToken);
          const expiresAt = new Date(Date.now() + 90 * 86400 * 1000).toISOString();
          await env.DB.prepare(
            "INSERT INTO owner_sessions (token_hash, domain, expires_at) VALUES (?, ?, ?)"
          ).bind(tokenHash, dom, expiresAt).run();

          const isSecure = url.protocol === "https:";
          const cookie = isSecure
            ? "komen_owner_session=" + rawToken + "; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=" + (90 * 86400)
            : "komen_owner_session=" + rawToken + "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" + (90 * 86400);
          return new Response(JSON.stringify({ success: true, domain: dom, hasPin: stateInfo.hasPin, verifyMethod: check.verifyMethod || verifyMethod }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json", "Set-Cookie": cookie },
          });
        }

        if (path === "/api/owner/logout" && request.method === "POST") {
          if (!verifyOwnerCsrf(request, url)) {
            return jsonResponse({ error: "Permintaan lintas situs ditolak." }, 403, corsHeaders);
          }
          const rawToken = getCookieValue(request, "komen_owner_session");
          if (rawToken) {
            const tokenHash = await sha256Hex(rawToken);
            await env.DB.prepare("DELETE FROM owner_sessions WHERE token_hash = ?").bind(tokenHash).run();
          }
          const isSecure = url.protocol === "https:";
          const cookie = isSecure
            ? "komen_owner_session=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0"
            : "komen_owner_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
          return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json", "Set-Cookie": cookie },
          });
        }

        if (path === "/api/owner/push/config" && request.method === "GET") {
          const enabled = !!(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);
          return jsonResponse({ enabled, publicKey: enabled ? env.VAPID_PUBLIC_KEY : "" }, 200, corsHeaders);
        }

        const ownerSession = await requireOwnerSession(request, env);
        if (!ownerSession) {
          return jsonResponse({ error: "Sesi pemilik situs tidak aktif. Silakan verifikasi ulang." }, 401, corsHeaders);
        }

        if (request.method === "POST" && !verifyOwnerCsrf(request, url)) {
          return jsonResponse({ error: "Permintaan lintas situs ditolak." }, 403, corsHeaders);
        }

        if (path === "/api/owner/me" && request.method === "GET") {
          const domRow = await env.DB.prepare("SELECT pin_hash FROM domains WHERE domain = ?").bind(ownerSession.domain).first();
          return jsonResponse({
            domain: ownerSession.domain,
            hasPin: Boolean(domRow && domRow.pin_hash),
          }, 200, corsHeaders);
        }

        if (path === "/api/owner/pin" && request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          const pin = String((body && body.pin) || "");
          if (pin.length < 6 || pin.length > 64) {
            return jsonResponse({ error: "PIN / Sandi Pemilik harus 6 sampai 64 karakter." }, 400, corsHeaders);
          }
          const hashed = await hashOwnerPin(pin);
          await env.DB.prepare(
            "UPDATE domains SET pin_hash = ?, is_verified = 1, verify_rotated = 1 WHERE domain = ?"
          ).bind(hashed, ownerSession.domain).run();
          return jsonResponse({ success: true, hasPin: true }, 200, corsHeaders);
        }

        if (path === "/api/owner/comments" && request.method === "GET") {
          const rawStatus = String(url.searchParams.get("status") || "all").trim().toLowerCase();
          const filterStatus = rawStatus === "pending" || rawStatus === "approved" ? rawStatus : "all";
          const reqPage = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
          const reqLimitRaw = parseInt(url.searchParams.get("limit") || "200", 10);
          const limit = Math.min(500, Math.max(1, Number.isFinite(reqLimitRaw) && reqLimitRaw > 0 ? reqLimitRaw : 200));

          const countRes = await env.DB.prepare(
            \`SELECT c.status_code, COUNT(*) AS cnt
             FROM comments c
             INNER JOIN pages p ON p.id = c.page_id
             WHERE p.domain = ?
             GROUP BY c.status_code\`
          ).bind(ownerSession.domain).all();
          let pendingCount = 0;
          let approvedCount = 0;
          for (const row of (countRes.results || [])) {
            const sc = Number(row.status_code);
            const cnt = Number(row.cnt || 0);
            if (sc === 1) approvedCount += cnt;
            else pendingCount += cnt;
          }
          const allCount = pendingCount + approvedCount;
          const total = filterStatus === "pending" ? pendingCount : filterStatus === "approved" ? approvedCount : allCount;
          const totalPages = Math.max(1, Math.ceil(total / limit));
          const safePage = Math.min(reqPage, totalPages);
          const offset = (safePage - 1) * limit;

          const statusClause = filterStatus === "pending"
            ? " AND status_code = 0"
            : filterStatus === "approved"
              ? " AND status_code = 1"
              : "";
          const orderClause = filterStatus === "all"
            ? "ORDER BY status_code ASC, ts DESC, id DESC"
            : "ORDER BY ts DESC, id DESC";

          const { results } = await env.DB.prepare(
            \`SELECT id, domain, page_slug, parent_id, author_name, content, is_admin, status, created_at
             FROM v_comments
             WHERE domain = ?\` + statusClause + " " + orderClause + \` LIMIT ? OFFSET ?\`
          ).bind(ownerSession.domain, limit, offset).all();

          return jsonResponse(
            {
              domain: ownerSession.domain,
              comments: results || [],
              counts: {
                pending: pendingCount,
                approved: approvedCount,
                all: allCount,
              },
              pagination: {
                status: filterStatus,
                page: safePage,
                limit,
                total,
                totalPages,
                hasPrev: safePage > 1,
                hasNext: safePage < totalPages,
              },
            },
            200,
            corsHeaders
          );
        }

        if (path === "/api/owner/action" && request.method === "POST") {
          const { action, id, reply_content, screen_w } = await request.json();
          const commentId = Number(id);
          const existing = await env.DB.prepare(
            "SELECT id, page_id, domain, page_slug, parent_id FROM v_comments WHERE id = ? AND domain = ?"
          ).bind(commentId, ownerSession.domain).first();
          if (!existing) {
            return jsonResponse({ error: "Komentar tidak ditemukan pada domain Anda." }, 404, corsHeaders);
          }

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status_code = 1 WHERE id = ?").bind(commentId).run();
            ctx.waitUntil(recordEventDaily(env, request, 2, ownerSession.domain, screen_w));
            if (existing.parent_id) ctx.waitUntil(maybeSendReplyNotification(env, url.origin, commentId));
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(commentId, commentId).run();
          } else if (action === "reply") {
            const text = String(reply_content || "").trim();
            if (!text) return jsonResponse({ error: "Balasan wajib diisi." }, 400, corsHeaders);
            await env.DB.prepare("UPDATE comments SET status_code = 1 WHERE id = ?").bind(commentId).run();
            const targetParent = existing.parent_id ? existing.parent_id : existing.id;
            const tsNow = Math.floor(Date.now() / 1000);
            const replyIns = await env.DB.prepare(
              \`INSERT INTO comments (page_id, parent_id, author_name, content, is_admin, status_code, ts)
               VALUES (?, ?, 'Admin', ?, 1, 1, ?)\`
            ).bind(existing.page_id, targetParent, text, tsNow).run();
            ctx.waitUntil(recordEventDaily(env, request, 2, ownerSession.domain, screen_w));
            if (replyIns.meta && replyIns.meta.last_row_id) {
              ctx.waitUntil(maybeSendReplyNotification(env, url.origin, Number(replyIns.meta.last_row_id)));
            }
          } else {
            return jsonResponse({ error: "Aksi tidak dikenal." }, 400, corsHeaders);
          }

          ctx.waitUntil(purgeCommentCache(url.origin, ownerSession.domain, existing.page_slug));
          return jsonResponse({ success: true }, 200, corsHeaders);
        }

        if (path === "/api/owner/push/subscribe" && request.method === "POST") {
          const { endpoint, p256dh, auth } = await request.json();
          const ep = String(endpoint || "").trim();
          const kP = String(p256dh || "").trim();
          const kA = String(auth || "").trim();
          if (!isSafeHttpsEndpoint(ep) || !kP || !kA) {
            return jsonResponse({ error: "Data langganan push tidak valid." }, 400, corsHeaders);
          }
          await env.DB.prepare(
            "INSERT OR REPLACE INTO push_subscriptions (domain, endpoint, p256dh, auth) VALUES (?, ?, ?, ?)"
          ).bind(ownerSession.domain, ep, kP, kA).run();
          return jsonResponse({ success: true, domain: ownerSession.domain }, 201, corsHeaders);
        }

        if (path === "/api/owner/push/unsubscribe" && request.method === "POST") {
          const { endpoint } = await request.json();
          const ep = String(endpoint || "").trim();
          if (ep) {
            await env.DB.prepare("DELETE FROM push_subscriptions WHERE domain = ? AND endpoint = ?").bind(ownerSession.domain, ep).run();
          }
          return jsonResponse({ success: true }, 200, corsHeaders);
        }

        if (path === "/api/owner/push/test" && request.method === "POST") {
          if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) {
            return jsonResponse({ error: "VAPID key belum dikonfigurasi di server." }, 400, corsHeaders);
          }
          const result = await sendWebPushAlerts(env, url.origin, {
            domain: ownerSession.domain,
            slug: "/",
            name: "Tes Notifikasi",
            content: "Notifikasi browser aktif untuk seluruh halaman " + ownerSession.domain + ".",
          });
          return jsonResponse({ success: true, sent: result.sent, removed: result.removed }, 200, corsHeaders);
        }

        if (path === "/api/owner/import-comments" && request.method === "POST") {
          const body = await request.json();
          const out = await handleImportCommentsChunk(env, ctx, url.origin, ownerSession.domain, body, false);
          return jsonResponse(out.body, out.status, corsHeaders);
        }
      }

      // 7. Admin API (Protected by ADMIN_SECRET Bearer Token)
      if (path.startsWith("/api/admin")) {
        const auth = request.headers.get("Authorization") || "";
        const expected = env.ADMIN_SECRET ? \`Bearer \${env.ADMIN_SECRET}\` : "";
        if (!env.ADMIN_SECRET || !safeEqual(auth, expected)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        if (path === "/api/admin/list" && request.method === "GET") {
          const rawStatus = String(url.searchParams.get("status") || "all").trim().toLowerCase();
          const filterStatus = rawStatus === "pending" || rawStatus === "approved" ? rawStatus : "all";
          const rawDomain = String(url.searchParams.get("domain") || "all").trim();
          const domainFilter = rawDomain && rawDomain.toLowerCase() !== "all" ? normalizeDomain(rawDomain) : "all";
          const reqPage = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
          const reqLimitRaw = parseInt(url.searchParams.get("limit") || "200", 10);
          const limit = Math.min(500, Math.max(1, Number.isFinite(reqLimitRaw) && reqLimitRaw > 0 ? reqLimitRaw : 200));

          const [globalCountRes, domCountRes, domListRes, enforceWhitelist] = await Promise.all([
            env.DB.prepare("SELECT status_code, COUNT(*) AS cnt FROM comments GROUP BY status_code").all(),
            domainFilter !== "all"
              ? env.DB.prepare(
                  "SELECT c.status_code, COUNT(*) AS cnt FROM comments c INNER JOIN pages p ON p.id = c.page_id WHERE p.domain = ? GROUP BY c.status_code"
                ).bind(domainFilter).all()
              : Promise.resolve(null),
            env.DB.prepare(
              "SELECT DISTINCT p.domain FROM pages p INNER JOIN comments c ON c.page_id = p.id ORDER BY p.domain ASC"
            ).all(),
            getWhitelistFlag(env),
          ]);

          let globalPending = 0;
          let globalApproved = 0;
          for (const row of (globalCountRes.results || [])) {
            if (Number(row.status_code) === 1) globalApproved += Number(row.cnt || 0);
            else globalPending += Number(row.cnt || 0);
          }
          const globalAll = globalPending + globalApproved;

          let tabPending = globalPending;
          let tabApproved = globalApproved;
          if (domCountRes) {
            tabPending = 0;
            tabApproved = 0;
            for (const row of (domCountRes.results || [])) {
              if (Number(row.status_code) === 1) tabApproved += Number(row.cnt || 0);
              else tabPending += Number(row.cnt || 0);
            }
          }
          const tabAll = tabPending + tabApproved;
          const total = filterStatus === "pending" ? tabPending : filterStatus === "approved" ? tabApproved : tabAll;
          const totalPages = Math.max(1, Math.ceil(total / limit));
          const safePage = Math.min(reqPage, totalPages);
          const offset = (safePage - 1) * limit;

          const whereParts = [];
          const bindArgs = [];
          if (domainFilter !== "all") {
            whereParts.push("domain = ?");
            bindArgs.push(domainFilter);
          }
          if (filterStatus === "pending") {
            whereParts.push("status_code = 0");
          } else if (filterStatus === "approved") {
            whereParts.push("status_code = 1");
          }
          const whereClause = whereParts.length ? " WHERE " + whereParts.join(" AND ") : "";
          const orderClause = filterStatus === "all"
            ? " ORDER BY status_code ASC, ts DESC, id DESC"
            : " ORDER BY ts DESC, id DESC";

          const { results } = await env.DB.prepare(
            "SELECT * FROM v_comments" + whereClause + orderClause + " LIMIT ? OFFSET ?"
          ).bind(...bindArgs, limit, offset).all();

          const commentDomains = (domListRes.results || [])
            .map((r) => String(r.domain || "").trim())
            .filter(Boolean);

          return jsonResponse({
            comments: results || [],
            enforceWhitelist,
            commentDomains,
            stats: {
              pending: globalPending,
              approved: globalApproved,
              all: globalAll,
            },
            counts: {
              pending: tabPending,
              approved: tabApproved,
              all: tabAll,
            },
            pagination: {
              status: filterStatus,
              domain: domainFilter,
              page: safePage,
              limit,
              total,
              totalPages,
              hasPrev: safePage > 1,
              hasNext: safePage < totalPages,
            },
          }, 200, corsHeaders);
        }

        if (path === "/api/admin/telemetry" && request.method === "GET") {
          const [sumRes, a1Res, a2Res, a3CommentRes, a3EventRes] = await Promise.all([
            env.DB.prepare(
              "SELECT COUNT(*) AS totalComments, " +
              "SUM(CASE WHEN network_hash IS NOT NULL AND length(network_hash) > 0 THEN 1 ELSE 0 END) AS withNetwork, " +
              "SUM(CASE WHEN city_id IS NOT NULL THEN 1 ELSE 0 END) AS withCity, " +
              "SUM(CASE WHEN screen_w IS NOT NULL THEN 1 ELSE 0 END) AS withScreen, " +
              "SUM(CASE WHEN (flags & 1) = 1 THEN 1 ELSE 0 END) AS mobileComments " +
              "FROM comments"
            ).first(),
            env.DB.prepare(
              "SELECT hex(c.network_hash) AS net, COUNT(DISTINCT lower(trim(c.author_email))) AS guests, " +
              "COUNT(*) AS comments, GROUP_CONCAT(DISTINCT ci.name) AS cities " +
              "FROM comments c LEFT JOIN cities ci ON ci.id = c.city_id " +
              "WHERE (c.flags & 1) = 0 AND c.network_hash IS NOT NULL AND length(c.network_hash) > 0 " +
              "AND c.author_email IS NOT NULL AND trim(c.author_email) != '' " +
              "GROUP BY c.network_hash HAVING guests > 1 ORDER BY guests DESC, comments DESC LIMIT 50"
            ).all(),
            env.DB.prepare(
              "SELECT ci.country_code, ci.name AS city, COUNT(*) AS count " +
              "FROM comments c INNER JOIN cities ci ON ci.id = c.city_id " +
              "GROUP BY ci.country_code, ci.name ORDER BY count DESC LIMIT 30"
            ).all(),
            env.DB.prepare(
              "SELECT CASE " +
              "WHEN screen_w IS NULL THEN -1 WHEN screen_w < 360 THEN 0 WHEN screen_w < 480 THEN 1 " +
              "WHEN screen_w < 768 THEN 2 WHEN screen_w < 1024 THEN 3 WHEN screen_w < 1440 THEN 4 ELSE 5 END AS bucket, " +
              "COUNT(*) AS hits FROM comments GROUP BY bucket"
            ).all(),
            env.DB.prepare(
              "SELECT context, screen_bucket AS bucket, SUM(hits) AS hits FROM events_daily GROUP BY context, screen_bucket"
            ).all()
          ]);
          const evTotals = await env.DB.prepare(
            "SELECT context, SUM(hits) AS hits FROM events_daily GROUP BY context"
          ).all();
          const bucketLabels = { "-1": "Tidak diketahui", "0": "< 360 px", "1": "360–479 px", "2": "480–767 px", "3": "768–1023 px", "4": "1024–1439 px", "5": "≥ 1440 px" };
          const mapBuckets = (rows) => {
            const m = {};
            for (const r of rows || []) m[String(r.bucket)] = (m[String(r.bucket)] || 0) + Number(r.hits || 0);
            return Object.keys(bucketLabels).map((k) => ({ bucket: Number(k), label: bucketLabels[k], hits: m[k] || 0 }));
          };
          const evRows = (a3EventRes && a3EventRes.results) || [];
          const wmBuckets = mapBuckets(evRows);
          const guestBuckets = mapBuckets((a3CommentRes && a3CommentRes.results) || []);
          const ctxMap = { 0: 0, 1: 0, 2: 0 };
          for (const t of (evTotals && evTotals.results) || []) ctxMap[Number(t.context)] = Number(t.hits || 0);
          return jsonResponse({
            schemaVersion: 2,
            saltConfigured: !!String(env.NETWORK_SALT || "").trim(),
            summary: {
              totalComments: Number((sumRes && sumRes.totalComments) || 0),
              withNetwork: Number((sumRes && sumRes.withNetwork) || 0),
              withCity: Number((sumRes && sumRes.withCity) || 0),
              withScreen: Number((sumRes && sumRes.withScreen) || 0),
              mobileComments: Number((sumRes && sumRes.mobileComments) || 0),
              widgetOpens: ctxMap[0] || 0,
              widgetGenerates: ctxMap[1] || 0,
              approves: ctxMap[2] || 0,
            },
            cooccupancy: (a1Res && a1Res.results) || [],
            cities: (a2Res && a2Res.results) || [],
            screenBuckets: { guest: guestBuckets, webmaster: wmBuckets },
          }, 200, corsHeaders);
        }

        if (path === "/api/admin/action" && request.method === "POST") {
          const { action, id, domain, slug, reply_content } = await request.json();
          const existing = await env.DB.prepare("SELECT page_id, domain, page_slug, parent_id FROM v_comments WHERE id = ?").bind(id).first();
          const targetDomain = domain || existing?.domain;
          const targetSlug = slug || existing?.page_slug;

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status_code = 1 WHERE id = ?").bind(id).run();
            if (existing && existing.parent_id) {
              ctx.waitUntil(maybeSendReplyNotification(env, url.origin, Number(id)));
            }
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(id, id).run();
          } else if (action === "reply" && reply_content) {
            await env.DB.prepare("UPDATE comments SET status_code = 1 WHERE id = ?").bind(id).run();
            const targetParent = existing?.parent_id ? existing.parent_id : id;
            const pid = (existing && existing.page_id) || (targetDomain && targetSlug ? await getOrCreatePageId(env, targetDomain, targetSlug) : null);
            if (pid) {
              const tsNow = Math.floor(Date.now() / 1000);
              const replyIns = await env.DB.prepare(
                \`INSERT INTO comments (page_id, parent_id, author_name, content, is_admin, status_code, ts)
                 VALUES (?, ?, 'Admin', ?, 1, 1, ?)\`
              ).bind(pid, targetParent, String(reply_content).trim(), tsNow).run();
              if (replyIns.meta && replyIns.meta.last_row_id) {
                ctx.waitUntil(maybeSendReplyNotification(env, url.origin, Number(replyIns.meta.last_row_id)));
              }
            }
          }

          if (targetDomain && targetSlug) {
            ctx.waitUntil(purgeCommentCache(url.origin, targetDomain, targetSlug));
          }
          return jsonResponse({ success: true }, 200, corsHeaders);
        }

        if (path === "/api/admin/settings" && request.method === "PATCH") {
          const { enforceWhitelist } = await request.json();
          const next = enforceWhitelist ? "1" : "0";
          await env.DB.prepare(
            "INSERT OR REPLACE INTO settings (key, value) VALUES ('enforce_whitelist', ?)"
          ).bind(next).run();
          return jsonResponse({ success: true, enforceWhitelist: next === "1" }, 200, corsHeaders);
        }

        if (path === "/api/admin/domains" && request.method === "GET") {
          const q = String(url.searchParams.get("q") || "").trim().toLowerCase();
          const reqPage = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10) || 1);
          const reqLimitRaw = parseInt(url.searchParams.get("limit") || "200", 10);
          const limit = Math.min(500, Math.max(1, Number.isFinite(reqLimitRaw) && reqLimitRaw > 0 ? reqLimitRaw : 200));

          const likeArg = q ? "%" + q + "%" : "";
          const [totalAllRow, filteredRow, enforceWhitelist] = await Promise.all([
            env.DB.prepare("SELECT COUNT(*) AS cnt FROM domains").first(),
            q
              ? env.DB.prepare(
                  "SELECT COUNT(*) AS cnt FROM domains WHERE lower(domain) LIKE ? OR lower(COALESCE(label, '')) LIKE ?"
                ).bind(likeArg, likeArg).first()
              : Promise.resolve(null),
            getWhitelistFlag(env),
          ]);

          const totalDomains = Number((totalAllRow && totalAllRow.cnt) || 0);
          const total = q ? Number((filteredRow && filteredRow.cnt) || 0) : totalDomains;
          const totalPages = Math.max(1, Math.ceil(total / limit));
          const safePage = Math.min(reqPage, totalPages);
          const offset = (safePage - 1) * limit;

          const domSql = q
            ? "SELECT * FROM domains WHERE lower(domain) LIKE ? OR lower(COALESCE(label, '')) LIKE ? ORDER BY COALESCE(last_seen_at, created_at) DESC, domain ASC LIMIT ? OFFSET ?"
            : "SELECT * FROM domains ORDER BY COALESCE(last_seen_at, created_at) DESC, domain ASC LIMIT ? OFFSET ?";
          const { results } = q
            ? await env.DB.prepare(domSql).bind(likeArg, likeArg, limit, offset).all()
            : await env.DB.prepare(domSql).bind(limit, offset).all();

          return jsonResponse({
            domains: results || [],
            enforceWhitelist,
            totalDomains,
            pagination: {
              q,
              page: safePage,
              limit,
              total,
              totalPages,
              hasPrev: safePage > 1,
              hasNext: safePage < totalPages,
            },
          }, 200, corsHeaders);
        }

        if (path === "/api/admin/domains" && request.method === "POST") {
          const { domain, label, default_lang } = await request.json();
          const clean = normalizeDomain(domain);
          if (!clean || !clean.includes(".")) return jsonResponse({ error: "Invalid domain" }, 400, corsHeaders);
          const langVal = default_lang === "id" || default_lang === "en" ? default_lang : "auto";
          await env.DB.prepare(
            "INSERT INTO domains (domain, label, default_lang, is_active, show_public) VALUES (?, ?, ?, 1, 0) " +
            "ON CONFLICT(domain) DO UPDATE SET label = excluded.label, default_lang = excluded.default_lang, is_active = 1"
          ).bind(clean, String(label || "").trim(), langVal).run();
          return jsonResponse({ success: true, domain: clean }, 201, corsHeaders);
        }

        if (path.startsWith("/api/admin/domains/") && request.method === "PATCH") {
          const dom = normalizeDomain(decodeURIComponent(path.replace("/api/admin/domains/", "")));
          const body = await request.json();
          if (typeof body.is_active === "boolean") {
            await env.DB.prepare("UPDATE domains SET is_active = ? WHERE domain = ?").bind(body.is_active ? 1 : 0, dom).run();
          }
          if (typeof body.show_public === "boolean") {
            await env.DB.prepare("UPDATE domains SET show_public = ? WHERE domain = ?").bind(body.show_public ? 1 : 0, dom).run();
          }
          if (typeof body.label === "string") {
            await env.DB.prepare("UPDATE domains SET label = ? WHERE domain = ?").bind(body.label.trim(), dom).run();
          }
          return jsonResponse({ success: true }, 200, corsHeaders);
        }

        if (path.startsWith("/api/admin/domains/") && request.method === "DELETE") {
          const dom = normalizeDomain(decodeURIComponent(path.replace("/api/admin/domains/", "")));
          await env.DB.prepare("DELETE FROM domains WHERE domain = ?").bind(dom).run();
          return jsonResponse({ success: true }, 200, corsHeaders);
        }

        if (path === "/api/admin/seed-targets" && request.method === "GET") {
          const { results: commentRows } = await env.DB.prepare(
            "SELECT domain, page_slug, " +
            "COUNT(CASE WHEN status_code = 1 THEN 1 END) AS approved_count, " +
            "COUNT(CASE WHEN status_code = 0 THEN 1 END) AS pending_count, " +
            "COUNT(*) AS total_count, " +
            "MAX(created_at) AS last_activity " +
            "FROM v_comments " +
            "GROUP BY domain, page_slug"
          ).all();
          const { results: domainRows } = await env.DB.prepare(
            "SELECT domain, label, default_lang, hit_count, last_slug, last_seen_at FROM domains"
          ).all();

          const domMap = new Map();
          for (const d of domainRows || []) {
            domMap.set(d.domain, d);
          }

          const targetMap = new Map();
          for (const c of commentRows || []) {
            const dom = normalizeDomain(c.domain);
            const slug = String(c.page_slug || "/").trim() || "/";
            const key = dom + "::" + slug;
            const dInfo = domMap.get(dom);
            targetMap.set(key, {
              domain: dom,
              slug: slug,
              url: "https://" + dom + (slug.startsWith("/") ? slug : "/" + slug),
              label: (dInfo && dInfo.label) || "",
              defaultLang: (dInfo && dInfo.default_lang) || "auto",
              approvedCount: Number(c.approved_count) || 0,
              pendingCount: Number(c.pending_count) || 0,
              totalCount: Number(c.total_count) || 0,
              hitCount: Number(dInfo && dInfo.hit_count) || 0,
              lastActivityAt: String(c.last_activity || ""),
            });
          }

          for (const d of domainRows || []) {
            if (d.last_slug) {
              const dom = normalizeDomain(d.domain);
              const slug = String(d.last_slug).trim();
              const key = dom + "::" + slug;
              if (!targetMap.has(key)) {
                targetMap.set(key, {
                  domain: dom,
                  slug: slug,
                  url: "https://" + dom + (slug.startsWith("/") ? slug : "/" + slug),
                  label: d.label || "",
                  defaultLang: d.default_lang || "auto",
                  approvedCount: 0,
                  pendingCount: 0,
                  totalCount: 0,
                  hitCount: Number(d.hit_count) || 0,
                  lastActivityAt: String(d.last_seen_at || ""),
                });
              }
            }
          }

          const list = Array.from(targetMap.values()).sort((a, b) => {
            if (a.approvedCount !== b.approvedCount) return a.approvedCount - b.approvedCount;
            return b.lastActivityAt.localeCompare(a.lastActivityAt);
          });
          return jsonResponse({ targets: list, hasGeminiKey: !!env.GEMINI_API_KEY }, 200, corsHeaders);
        }

        if (path === "/api/admin/seed-import" && request.method === "POST") {
          const body = await request.json();
          const dom = normalizeDomain(body && body.domain);
          const rawSlug = String((body && body.slug) || "/").trim() || "/";
          const slug = (rawSlug.startsWith("/") ? rawSlug : "/" + rawSlug).slice(0, 200);
          if (!dom || !dom.includes(".")) {
            return jsonResponse({ error: "Domain target tidak valid." }, 400, corsHeaders);
          }
          const status = body && body.status === "pending" ? "pending" : "approved";
          let threads = Array.isArray(body && body.threads) ? body.threads : [];
          if (!threads.length && body && typeof body.jsonText === "string") {
            try {
              const parsed = JSON.parse(body.jsonText);
              threads = Array.isArray(parsed) ? parsed : (parsed.threads || parsed.comments || []);
            } catch (_e) {
              return jsonResponse({ error: "Format JSON komentar tidak valid." }, 400, corsHeaders);
            }
          }
          if (!threads.length) {
            return jsonResponse({ error: "Tidak ada komentar valid untuk diimpor." }, 400, corsHeaders);
          }

          await env.DB.prepare(
            "INSERT INTO domains (domain, label, default_lang, is_active, show_public, last_slug) " +
            "VALUES (?, '', 'auto', 1, 0, ?) " +
            "ON CONFLICT(domain) DO UPDATE SET last_slug = excluded.last_slug"
          ).bind(dom, slug).run();

          const seedPageId = await getOrCreatePageId(env, dom, slug);
          const seedStatusCode = status === "pending" ? 0 : 1;
          const nowSec = Math.floor(Date.now() / 1000);
          let insertedParents = 0;
          let insertedReplies = 0;

          for (const t of threads) {
            const author = String(t.author_name || (t.is_admin ? "Admin" : "Pembaca")).trim().slice(0, 60);
            const content = String(t.content || t.comment || t.text || "").trim().slice(0, 2000);
            if (!content) continue;
            const parentHours = Math.max(0.05, Number(t.hours_ago) || 12);
            const parentTs = Math.floor(nowSec - parentHours * 3600);
            const likes = Math.min(999, Math.max(0, parseInt(t.likes_count, 10) || 0));
            const isAdmin = t.is_admin ? 1 : 0;

            const insertRes = await env.DB.prepare(
              "INSERT INTO comments (page_id, parent_id, author_name, author_email, content, is_admin, likes_count, status_code, ts) " +
              "VALUES (?, NULL, ?, '', ?, ?, ?, ?, ?)"
            ).bind(seedPageId, author, content, isAdmin, likes, seedStatusCode, parentTs).run();

            const parentId = insertRes.meta && insertRes.meta.last_row_id;
            insertedParents++;

            if (parentId && Array.isArray(t.replies)) {
              for (const r of t.replies) {
                const rAuthor = String(r.author_name || (r.is_admin ? "Admin" : "Pembaca")).trim().slice(0, 60);
                const rContent = String(r.content || r.comment || r.text || "").trim().slice(0, 2000);
                if (!rContent) continue;
                const rReqHours = Math.max(0.02, Number(r.hours_ago) || parentHours * 0.65);
                const rSafeHours = rReqHours >= parentHours ? Math.max(0.02, parentHours * 0.65) : rReqHours;
                const rTs = Math.floor(nowSec - rSafeHours * 3600);
                const rLikes = Math.min(999, Math.max(0, parseInt(r.likes_count, 10) || 0));
                const rAdmin = r.is_admin ? 1 : 0;

                await env.DB.prepare(
                  "INSERT INTO comments (page_id, parent_id, author_name, author_email, content, is_admin, likes_count, status_code, ts) " +
                  "VALUES (?, ?, ?, '', ?, ?, ?, ?, ?)"
                ).bind(seedPageId, parentId, rAuthor, rContent, rAdmin, rLikes, seedStatusCode, rTs).run();
                insertedReplies++;
              }
            }
          }

          ctx.waitUntil(purgeCommentCache(url.origin, dom, slug));
          return jsonResponse({
            success: true,
            domain: dom,
            slug,
            status,
            insertedParents,
            insertedReplies,
            totalInserted: insertedParents + insertedReplies,
          }, 201, corsHeaders);
        }

        if (path === "/api/admin/import-comments" && request.method === "POST") {
          const body = await request.json();
          const dom = normalizeDomain(body && body.domain);
          if (!dom || !dom.includes(".")) {
            return jsonResponse({ error: "Domain target tidak valid." }, 400, corsHeaders);
          }
          const out = await handleImportCommentsChunk(env, ctx, url.origin, dom, body, true);
          return jsonResponse(out.body, out.status, corsHeaders);
        }
      }

      return new Response("Not Found", { status: 404 });
    } catch (err) {
      return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
  }
};

async function handleImportCommentsChunk(env, ctx, origin, domain, body, allowAdminFlag) {
  const items = Array.isArray(body && body.items) ? body.items.slice(0, 100) : [];
  if (!items.length) {
    return { status: 400, body: { error: "Tidak ada komentar dalam batch." } };
  }
  const statusMode = body && (body.status_mode === "approved" || body.status_mode === "pending")
    ? body.status_mode
    : "source";
  const skipDuplicates = !(body && body.skip_duplicates === false);
  const extMap = Object.assign({}, (body && body.ext_map && typeof body.ext_map === "object") ? body.ext_map : {});
  const nowSec = Math.floor(Date.now() / 1000);

  const normalized = [];
  const uniqueSlugs = new Set();
  for (const raw of items) {
    if (!raw || typeof raw !== "object") continue;
    const slug = sanitizeSafeSlug(raw.slug || "/").slice(0, 200);
    const content = cleanControlChars(raw.content).trim().slice(0, 4000);
    if (!content) continue;
    const authorName = (cleanControlChars(raw.author_name || "Tamu").trim() || "Tamu").slice(0, 60);
    const authorEmail = cleanControlChars(raw.author_email).trim().slice(0, 120);
    let ts = Math.floor(Number(raw.ts) || nowSec);
    if (!Number.isFinite(ts) || ts < 946684800 || ts > nowSec + 86400) ts = nowSec;
    const statusCode = statusMode === "approved"
      ? 1
      : statusMode === "pending"
        ? 0
        : (raw.status === "pending" ? 0 : 1);
    const isAdmin = allowAdminFlag && raw.is_admin ? 1 : 0;
    const extId = String(raw.ext_id || "").trim().slice(0, 160);
    const parentExtId = raw.parent_ext_id ? String(raw.parent_ext_id).trim().slice(0, 160) : null;
    const explicitParentId = Number(raw.parent_id);
    uniqueSlugs.add(slug);
    normalized.push({
      extId,
      parentExtId,
      explicitParentId: Number.isFinite(explicitParentId) && explicitParentId > 0 ? Math.floor(explicitParentId) : null,
      slug,
      authorName,
      authorEmail,
      content,
      isAdmin,
      statusCode,
      ts,
    });
  }

  if (!normalized.length) {
    return { status: 400, body: { error: "Semua item batch kosong atau tidak valid." } };
  }

  const firstSlug = normalized[0].slug;
  await env.DB.prepare(
    "INSERT INTO domains (domain, label, default_lang, is_active, show_public, last_slug) " +
    "VALUES (?, '', 'auto', 1, 0, ?) " +
    "ON CONFLICT(domain) DO UPDATE SET last_slug = excluded.last_slug"
  ).bind(domain, firstSlug).run();

  const pageIdBySlug = new Map();
  for (const s of uniqueSlugs) {
    const pid = await getOrCreatePageId(env, domain, s);
    pageIdBySlug.set(s, pid);
  }

  const dupByPage = new Map();
  if (skipDuplicates) {
    for (const [s, pid] of pageIdBySlug.entries()) {
      const exRes = await env.DB.prepare(
        "SELECT id, ts, author_name, substr(content, 1, 64) AS head FROM comments WHERE page_id = ?"
      ).bind(pid).all();
      const map = new Map();
      for (const r of (exRes && exRes.results) || []) {
        const key = String(r.ts) + "|" + String(r.author_name || "") + "|" + String(r.head || "");
        if (!map.has(key)) map.set(key, Number(r.id));
      }
      dupByPage.set(s, map);
    }
  }

  let inserted = 0;
  let skipped = 0;
  const insertedIdMap = {};
  const purgedSlugs = new Set();

  for (const it of normalized) {
    const pid = pageIdBySlug.get(it.slug);
    const dupMap = dupByPage.get(it.slug);
    const dupKey = String(it.ts) + "|" + it.authorName + "|" + it.content.slice(0, 64);
    if (dupMap && dupMap.has(dupKey)) {
      const existingId = dupMap.get(dupKey);
      if (it.extId && existingId) {
        extMap[it.extId] = existingId;
        insertedIdMap[it.extId] = existingId;
      }
      skipped++;
      continue;
    }

    let parentId = it.explicitParentId;
    if (!parentId && it.parentExtId && extMap[it.parentExtId]) {
      const mapped = Number(extMap[it.parentExtId]);
      if (Number.isFinite(mapped) && mapped > 0) parentId = Math.floor(mapped);
    }

    const ins = await env.DB.prepare(
      "INSERT INTO comments (page_id, parent_id, author_name, author_email, content, is_admin, likes_count, status_code, ts) " +
      "VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?)"
    ).bind(pid, parentId, it.authorName, it.authorEmail, it.content, it.isAdmin, it.statusCode, it.ts).run();

    const newId = ins && ins.meta && ins.meta.last_row_id ? Number(ins.meta.last_row_id) : 0;
    if (newId > 0) {
      if (it.extId) {
        extMap[it.extId] = newId;
        insertedIdMap[it.extId] = newId;
      }
      if (dupMap) dupMap.set(dupKey, newId);
    }
    inserted++;
    purgedSlugs.add(it.slug);
  }

  for (const ps of purgedSlugs) {
    ctx.waitUntil(purgeCommentCache(origin, domain, ps));
  }

  return {
    status: 201,
    body: {
      success: true,
      domain,
      inserted,
      skipped,
      id_map: insertedIdMap,
    },
  };
}

async function getWhitelistFlag(env) {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'enforce_whitelist'").first();
  return !!(row && row.value === "1");
}

async function isDomainAllowed(env, domain) {
  if (normalizeDomain(domain) === "komen.web.id") return true;
  if (!(await getWhitelistFlag(env))) return true;
  const match = await env.DB.prepare("SELECT is_active FROM domains WHERE domain = ? AND is_active = 1").bind(domain).first();
  return !!match;
}

function parsePaginationParams(rawPage, rawLimit) {
  const pageNum = parseInt(String(rawPage || "1"), 10);
  const limitNum = parseInt(String(rawLimit || "10"), 10);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1;
  const limit = Number.isFinite(limitNum) ? Math.min(50, Math.max(1, limitNum)) : 10;
  return { page, limit };
}

function getCacheKey(origin, domain, slug, page, limit) {
  const p = page || 1;
  const l = limit || 10;
  return new Request(\`\${origin}/api/comments?domain=\${encodeURIComponent(domain)}&slug=\${encodeURIComponent(slug)}&page=\${p}&limit=\${l}\`);
}

async function purgeCommentCache(origin, domain, slug) {
  if (!domain || !slug) return;
  const legacyKey = new Request(\`\${origin}/api/comments?domain=\${encodeURIComponent(domain)}&slug=\${encodeURIComponent(slug)}\`);
  const keys = [legacyKey];
  for (let p = 1; p <= 5; p++) {
    keys.push(getCacheKey(origin, domain, slug, p, 10));
  }
  const customLimits = [5, 15, 20, 25, 50];
  for (const lim of customLimits) {
    for (let p = 1; p <= 3; p++) {
      keys.push(getCacheKey(origin, domain, slug, p, lim));
    }
  }
  await Promise.all(keys.map((k) => caches.default.delete(k)));
}

function buildPaginationLinkHeader(origin, domain, slug, pagination) {
  if (!pagination) return "";
  const links = [];
  const makeUrl = (p) =>
    \`\${origin}/api/comments?domain=\${encodeURIComponent(domain)}&slug=\${encodeURIComponent(slug)}&page=\${p}&limit=\${pagination.limit}\`;
  if (pagination.hasPrev) {
    links.push(\`<\${makeUrl(Math.min(pagination.page - 1, pagination.totalPages))}>; rel="prev"\`);
  }
  if (pagination.hasNext) {
    links.push(\`<\${makeUrl(pagination.page + 1)}>; rel="next"\`);
  }
  return links.join(", ");
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

function detectContactLabel(raw) {
  const val = String(raw || "").trim();
  if (!val) return "";
  const lower = val.toLowerCase();
  if (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(val)) return "Email";
  if (lower.startsWith("wa:") || lower.startsWith("whatsapp:") || (/^[\\d+\\-\\s().]{8,20}$/.test(val) && val.replace(/\\D/g, "").length >= 8)) return "WA";
  if (lower.includes("instagram.com/") || lower.startsWith("ig:") || lower.startsWith("instagram:")) return "IG";
  if (lower.includes("t.me/") || lower.startsWith("tg:") || lower.startsWith("telegram:")) return "TG";
  if (lower.includes("facebook.com/") || lower.includes("fb.com/") || lower.startsWith("fb:") || lower.startsWith("facebook:")) return "FB";
  if (lower.includes("x.com/") || lower.includes("twitter.com/") || lower.startsWith("x:") || lower.startsWith("twitter:")) return "X";
  if (val.startsWith("@")) return "@Handle";
  return "Kontak";
}

function toIsoDate(raw) {
  const s = String(raw || "");
  if (!s) return "";
  return /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(" ", "T") + "Z";
}

function buildCommentsJsonLd(domain, slug, comments, pagination) {
  const pageUrl = \`https://\${domain}\${slug.startsWith("/") ? slug : "/" + slug}\`;
  const pPage = (pagination && pagination.page) || 1;
  const collectionUrl = pPage > 1 ? \`\${pageUrl}?komen_page=\${pPage}\` : pageUrl;
  const parents = comments.filter((c) => !c.parent_id);
  const children = comments.filter((c) => !!c.parent_id);
  const totalRoots = pagination && typeof pagination.totalRoots === "number" ? pagination.totalRoots : parents.length;

  const graph = [
    {
      "@type": "CollectionPage",
      "@id": \`\${collectionUrl}#komen-page\`,
      url: collectionUrl,
      numberOfItems: totalRoots,
      mainEntityOfPage: pageUrl,
    },
    ...parents.map((p) => {
      const replies = children.filter((r) => String(r.parent_id) === String(p.id));
      const node = {
        "@type": "Comment",
        "@id": \`\${pageUrl}#komen-\${p.id}\`,
        url: \`\${pageUrl}#komen-\${p.id}\`,
        text: String(p.content || ""),
        datePublished: toIsoDate(p.created_at),
        author: { "@type": "Person", name: String(p.author_name || "Guest") },
        about: { "@type": "WebPage", "@id": pageUrl },
      };
      if (replies.length) {
        node.comment = replies.map((r) => ({
          "@type": "Comment",
          "@id": \`\${pageUrl}#komen-\${r.id}\`,
          url: \`\${pageUrl}#komen-\${r.id}\`,
          text: String(r.content || ""),
          datePublished: toIsoDate(r.created_at),
          author: { "@type": "Person", name: String(r.author_name || (r.is_admin ? "Admin" : "Guest")) },
        }));
      }
      return node;
    }),
  ];

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

async function sendTelegramAlert(env, comment) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const contactTag = detectContactLabel(comment.contact);
  const contactLine = comment.contact ? \`\\n📇 Kontak: \${comment.contact} (\${contactTag})\` : "";
  const text = \`💬 Komentar Baru (#\${comment.id}) [\${comment.lang}]\\n🌐 Domain: \${comment.domain}\\n📄 Halaman: \${comment.slug}\\n👤 Nama: \${comment.name}\${contactLine}\\n\\n"\${comment.content}"\\n\\n⏳ Status: Menunggu persetujuan Anda via Telegram.\`;
  await fetch(\`https://api.telegram.org/bot\${env.TELEGRAM_BOT_TOKEN}/sendMessage\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      reply_markup: {
        inline_keyboard: [[
          { text: "✅ Approve", callback_data: \`approve:\${comment.id}\` },
          { text: "🗑️ Hapus", callback_data: \`delete:\${comment.id}\` },
        ]],
      },
    }),
  });
}

async function answerTelegramCallback(env, cb, statusText) {
  await fetch(\`https://api.telegram.org/bot\${env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: cb.id, text: statusText }),
  });
  await fetch(\`https://api.telegram.org/bot\${env.TELEGRAM_BOT_TOKEN}/editMessageText\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: \`\${cb.message.text}\\n\\n--- \${statusText} ---\`,
    }),
  });
}

async function sendResendAlert(env, comment) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return;
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": \`Bearer \${env.RESEND_API_KEY}\`,
    },
    body: JSON.stringify({
      from: env.RESEND_FROM_EMAIL || "noreply@komen.web.id",
      to: [env.NOTIFY_EMAIL],
      subject: \`[komen.web.id] Komentar baru di \${comment.domain}\`,
      text: \`#\${comment.id} [\${comment.lang}]\\nDomain: \${comment.domain}\\nSlug: \${comment.slug}\\nNama: \${comment.name}\\n\\n\${comment.content}\`,
    }),
  });
}

async function sendWebhookAlert(env, comment) {
  const hookUrl = String((env && env.WEBHOOK_URL) || "").trim();
  if (!hookUrl || !/^https?:\\/\\//i.test(hookUrl)) return;
  try {
    const snippet = String(comment.content || "").slice(0, 300);
    const pageUrl = "https://" + comment.domain + (String(comment.slug || "/").startsWith("/") ? comment.slug : "/" + comment.slug);
    let bodyObj;
    if (/discord\\.com\\/api\\/webhooks|discordapp\\.com\\/api\\/webhooks/i.test(hookUrl)) {
      bodyObj = {
        content: \`💬 Komentar Baru (#\${comment.id}) di **\${comment.domain}**\`,
        embeds: [{
          title: \`\${comment.name} • \${comment.slug}\`,
          description: snippet,
          url: pageUrl,
          color: 2450411,
        }],
      };
    } else if (/hooks\\.slack\\.com\\//i.test(hookUrl)) {
      bodyObj = {
        text: \`*Komentar Baru (#\${comment.id})* di *\${comment.domain}\${comment.slug}*\\n*\${comment.name}*: \${snippet}\\n<\${pageUrl}|Lihat Halaman>\`,
      };
    } else {
      bodyObj = {
        event: "comment.created",
        id: comment.id,
        domain: comment.domain,
        slug: comment.slug,
        url: pageUrl,
        author_name: comment.name,
        content: comment.content,
        lang: comment.lang,
        created_at: new Date().toISOString(),
      };
    }
    const rawBody = JSON.stringify(bodyObj);
    const headers = { "Content-Type": "application/json", "User-Agent": "komen.web.id-webhook/1.0" };
    const secret = String((env && env.WEBHOOK_SECRET) || "").trim();
    if (secret) {
      const enc = new TextEncoder();
      const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      const sig = await crypto.subtle.sign("HMAC", k, enc.encode(rawBody));
      headers["X-Komen-Signature"] = Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    await fetch(hookUrl, { method: "POST", headers, body: rawBody });
  } catch (_e) {}
}

async function signReplyUnsubToken(env, cid) {
  const secret = String((env && (env.ADMIN_SECRET || env.NETWORK_SALT || env.RESEND_API_KEY)) || "").trim();
  if (!secret || !cid) return "";
  const enc = new TextEncoder();
  const k = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode("reply-unsub:" + String(cid)));
  return Array.from(new Uint8Array(sig)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function maybeSendReplyNotification(env, origin, replyCommentId) {
  if (!env || !env.RESEND_API_KEY || !replyCommentId) return;
  try {
    const replyRow = await env.DB.prepare(
      "SELECT id, domain, page_slug, parent_id, author_name, author_email, content, status_code FROM v_comments WHERE id = ?"
    ).bind(replyCommentId).first();
    if (!replyRow || Number(replyRow.status_code) !== 1 || !replyRow.parent_id) return;

    const parentRow = await env.DB.prepare(
      "SELECT id, author_name, author_email, notify_reply FROM v_comments WHERE id = ?"
    ).bind(replyRow.parent_id).first();
    if (!parentRow || Number(parentRow.notify_reply) !== 1) return;

    const toEmail = String(parentRow.author_email || "").trim();
    if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$/.test(toEmail)) return;
    if (toEmail.toLowerCase() === String(replyRow.author_email || "").trim().toLowerCase()) return;

    const sig = await signReplyUnsubToken(env, Number(parentRow.id));
    const slugPath = String(replyRow.page_slug || "/").startsWith("/") ? replyRow.page_slug : "/" + replyRow.page_slug;
    const articleUrl = "https://" + replyRow.domain + slugPath + "#komen-" + String(replyRow.id);
    const unsubUrl = sig ? (String(origin || "https://komen.web.id").replace(/\\/+$/, "") + "/api/reply-unsub?id=" + encodeURIComponent(String(parentRow.id)) + "&sig=" + encodeURIComponent(sig)) : "";

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": \`Bearer \${env.RESEND_API_KEY}\`,
      },
      body: JSON.stringify({
        from: env.RESEND_FROM_EMAIL || "noreply@komen.web.id",
        to: [toEmail],
        subject: \`Balasan baru untuk komentar Anda di \${replyRow.domain}\`,
        text: [
          \`Halo \${parentRow.author_name || "Pembaca"},\`,
          \`\`,
          \`\${replyRow.author_name || "Admin"} membalas komentar Anda di \${replyRow.domain}\${slugPath}:\`,
          \`"\${String(replyRow.content || "").slice(0, 400)}"\`,
          \`\`,
          \`Lihat diskusi: \${articleUrl}\`,
          unsubUrl ? \`\\nBerhenti berlangganan notifikasi balasan ini: \${unsubUrl}\` : "",
        ].filter(Boolean).join("\\n"),
      }),
    });
  } catch (_e) {}
}

${webPushRuntime}

function randomTokenHex(byteCount) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteCount));
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(str || "")));
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getCookieValue(request, name) {
  const header = request.headers.get("Cookie") || "";
  const parts = header.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) return decodeURIComponent(part.slice(idx + 1).trim());
  }
  return "";
}

function isBlockedVerifyHost(host) {
  const h = String(host || "").toLowerCase().replace(/\\.+$/, "");
  if (!h || !h.includes(".")) return true;
  if (h.includes(":") || h.includes("[") || h.includes("]")) return true;
  if (!/^[a-z0-9.-]+$/.test(h)) return true;
  if (h.startsWith(".") || h.includes("..")) return true;
  if (
    h === "localhost" ||
    h === "0.0.0.0" ||
    h === "metadata.google.internal" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal") ||
    h.endsWith(".home.arpa")
  ) return true;
  if (/^\\d+(\\.\\d+){0,3}$/.test(h)) return true;
  if (/^0x[0-9a-f]+$/i.test(h)) return true;
  const labels = h.split(".");
  if (labels.some((lbl) => !lbl || lbl.startsWith("-") || lbl.endsWith("-"))) return true;
  return false;
}

function bytesToHex(bytes) {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashOwnerPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMat = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(pin || "")),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    keyMat,
    256
  );
  return "pbkdf2$100000$" + bytesToHex(salt) + "$" + bytesToHex(new Uint8Array(bits));
}

async function verifyOwnerPin(pin, storedHash) {
  const parts = String(storedHash || "").split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = parseInt(parts[1], 10);
  const saltBytes = hexToBytes(parts[2]);
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations < 10000 || !saltBytes || !expectedHex) return false;
  const keyMat = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(String(pin || "")),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" },
    keyMat,
    256
  );
  return safeEqual(bytesToHex(new Uint8Array(bits)), expectedHex);
}

async function ensureVerifyState(env, domain) {
  const existing = await env.DB.prepare(
    "SELECT verify_code, is_verified, verify_rotated, pin_hash FROM domains WHERE domain = ?"
  ).bind(domain).first();
  if (existing && existing.verify_code) {
    const isVerified = Number(existing.is_verified || 0) === 1;
    const isRotated = Number(existing.verify_rotated || 0) === 1;
    const hasPin = Boolean(existing.pin_hash);
    if (isVerified && !isRotated) {
      const freshCode = "km-" + randomTokenHex(6);
      await env.DB.prepare(
        "UPDATE domains SET verify_code = ?, verify_rotated = 1 WHERE domain = ?"
      ).bind(freshCode, domain).run();
      return { verifyCode: freshCode, isVerified: true, hasPin, rotatedLegacy: true };
    }
    return { verifyCode: String(existing.verify_code), isVerified, hasPin, rotatedLegacy: false };
  }
  const code = "km-" + randomTokenHex(6);
  if (existing) {
    await env.DB.prepare("UPDATE domains SET verify_code = ?, verify_rotated = 0 WHERE domain = ?").bind(code, domain).run();
  } else {
    await env.DB.prepare(
      "INSERT INTO domains (domain, label, default_lang, is_active, verify_code, is_verified, verify_rotated, pin_hash) VALUES (?, '', 'auto', 0, ?, 0, 0, '')"
    ).bind(domain, code).run();
  }
  return { verifyCode: code, isVerified: false, hasPin: false, rotatedLegacy: false };
}

async function readBoundedText(res, maxBytes) {
  if (!res || !res.body || !res.body.getReader) {
    return (await res.text()).slice(0, maxBytes);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let out = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      out += decoder.decode(value.slice(0, Math.max(0, maxBytes - (received - value.byteLength))), { stream: true });
      try { await reader.cancel(); } catch (_e) {}
      break;
    }
    out += decoder.decode(value, { stream: true });
  }
  out += decoder.decode();
  return out;
}

async function checkDnsTxtVerification(expectedDomain, verifyCode) {
  if (!expectedDomain || !verifyCode || isBlockedVerifyHost(expectedDomain)) return false;
  const targets = [
    { name: "_komen-verify." + expectedDomain, allowBare: true },
    { name: expectedDomain, allowBare: false },
  ];
  const dohEndpoints = [
    "https://cloudflare-dns.com/dns-query",
    "https://dns.google/resolve",
  ];
  for (const tgt of targets) {
    for (const base of dohEndpoints) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3000);
      try {
        const dohUrl = base + "?name=" + encodeURIComponent(tgt.name) + "&type=TXT";
        const res = await fetch(dohUrl, {
          method: "GET",
          signal: controller.signal,
          headers: { "Accept": "application/dns-json" },
        });
        if (!res || !res.ok) continue;
        const data = await res.json().catch(() => null);
        const answers = data && Array.isArray(data.Answer) ? data.Answer : [];
        for (const ans of answers) {
          if (!ans || Number(ans.type) !== 16) continue;
          const cleanTxt = String(ans.data || "").replace(/"\\s*"/g, "").replace(/^"|"$/g, "").trim();
          if (!cleanTxt) continue;
          if (cleanTxt === "komen-verify=" + verifyCode || (tgt.allowBare && cleanTxt === verifyCode)) {
            return true;
          }
        }
        // Cloudflare DoH succeeded with Answer/no-match; still fall through to Google only if needed or next target
        break;
      } catch (_e) {
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return false;
}

async function checkWellKnownVerification(scheme, expectedDomain, verifyCode) {
  if (!expectedDomain || !verifyCode || isBlockedVerifyHost(expectedDomain)) return false;
  const proto = scheme === "http:" ? "http:" : "https:";
  const paths = ["/.well-known/komen-verify.txt", "/komen-verify.txt"];
  const escaped = verifyCode.replace(/[-/\\\\^$*+?.()|[\\]{}]/g, "\\\\$&");
  const exactTokenRe = new RegExp("(^|[\\\\s=])" + escaped + "($|[\\\\s])");

  for (const relPath of paths) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      let cur = proto + "//" + expectedDomain + relPath;
      let txtRes = null;
      for (let hop = 0; hop < 3; hop++) {
        let hu;
        try { hu = new URL(cur); } catch (_e) { txtRes = null; break; }
        if ((hu.protocol !== "https:" && hu.protocol !== "http:") || hu.username || hu.password || !isStandardHttpPort(hu)) {
          txtRes = null; break;
        }
        const hh = normalizeDomain(hu.hostname);
        if (isBlockedVerifyHost(hh) || hh !== expectedDomain) { txtRes = null; break; }
        txtRes = await fetch(hu.toString(), {
          method: "GET",
          redirect: "manual",
          signal: controller.signal,
          headers: { "User-Agent": "komen.web.id-verifier/1.0", "Cache-Control": "no-cache, no-store", "Pragma": "no-cache" },
        });
        if (txtRes.status >= 300 && txtRes.status < 400) {
          const loc = txtRes.headers.get("Location");
          if (!loc) { txtRes = null; break; }
          cur = new URL(loc, hu.toString()).toString();
          continue;
        }
        break;
      }
      if (!txtRes || !txtRes.ok) continue;
      const body = await readBoundedText(txtRes, 16384);
      if (exactTokenRe.test(body)) return true;
    } catch (_e) {
    } finally {
      clearTimeout(timer);
    }
  }
  return false;
}

async function fetchAndVerifyPage(targetUrl, expectedDomain, verifyCode, preferredMethod = "auto") {
  let startScheme = "https:";
  try { startScheme = new URL(targetUrl).protocol; } catch (_e) {}

  if (preferredMethod === "dns_txt") {
    if (await checkDnsTxtVerification(expectedDomain, verifyCode)) {
      return { ok: true, verifyMethod: "dns_txt" };
    }
    return {
      ok: false,
      reason: "dns_not_propagated",
      diag: { code: "dns_not_propagated" },
      error: "Record DNS TXT komen-verify=" + verifyCode + " belum terbaca di _komen-verify." + expectedDomain + " maupun " + expectedDomain + ". Tunggu beberapa saat lalu cek lagi, atau pakai cara HTML di atas.",
    };
  }

  if (preferredMethod === "static_file") {
    if (await checkWellKnownVerification(startScheme, expectedDomain, verifyCode)) {
      return { ok: true, verifyMethod: "well_known" };
    }
    return {
      ok: false,
      reason: "static_file_missing",
      diag: { code: "static_file_missing" },
      error: "File teks belum terbaca di https://" + expectedDomain + "/.well-known/komen-verify.txt maupun /komen-verify.txt. Pastikan isi file persis " + verifyCode + " dan bisa dibuka publik, atau pakai cara HTML di atas.",
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    let currentUrl = targetUrl;
    let res = null;
    for (let hop = 0; hop < 4; hop++) {
      let hopUrl;
      try {
        hopUrl = new URL(currentUrl);
      } catch (_e) {
        return { ok: false, reason: "invalid_url", error: "Alamat pengalihan (redirect) tidak valid." };
      }
      if (hopUrl.protocol !== "https:" && hopUrl.protocol !== "http:") {
        return { ok: false, reason: "blocked_host", error: "Halaman mengarah ke protokol yang tidak diizinkan." };
      }
      if (hopUrl.username || hopUrl.password || !isStandardHttpPort(hopUrl)) {
        return { ok: false, reason: "blocked_host", error: "Halaman mengarah ke port atau kredensial yang tidak diizinkan." };
      }
      const hopHost = normalizeDomain(hopUrl.hostname);
      if (isBlockedVerifyHost(hopHost)) {
        return { ok: false, reason: "blocked_host", error: "Halaman mengarah ke alamat lokal/privat yang tidak diizinkan." };
      }
      if (hopHost !== expectedDomain) {
        if (preferredMethod === "auto" && await checkDnsTxtVerification(expectedDomain, verifyCode)) {
          return { ok: true, verifyMethod: "dns_txt" };
        }
        return {
          ok: false,
          reason: "domain_mismatch",
          redirectTargetHost: hopHost,
          diag: { code: "domain_mismatch", targetHost: hopHost },
          error: "Alamat ini mengarah (redirect) ke " + hopHost + ". Karena komentar menempel di situs tujuan itu, masukkan " + hopHost + " lalu cek lagi (atau pakai cara cadangan di bawah).",
        };
      }
      res = await fetch(hopUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "komen.web.id-verifier/1.0", "Cache-Control": "no-cache, no-store", "Pragma": "no-cache" },
      });
      if (res.status >= 300 && res.status < 400) {
        const location = res.headers.get("Location");
        if (!location) {
          return { ok: false, reason: "http_error", error: "Halaman mengembalikan redirect tanpa alamat tujuan." };
        }
        currentUrl = new URL(location, hopUrl.toString()).toString();
        continue;
      }
      break;
    }

    const tryFallbackVerify = async () => {
      if (preferredMethod === "html_meta") return null;
      if (await checkWellKnownVerification(startScheme, expectedDomain, verifyCode)) {
        return { ok: true, verifyMethod: "well_known" };
      }
      if (await checkDnsTxtVerification(expectedDomain, verifyCode)) {
        return { ok: true, verifyMethod: "dns_txt" };
      }
      return null;
    };

    if (!res || (res.status >= 300 && res.status < 400)) {
      const fb = await tryFallbackVerify();
      if (fb) return fb;
      return { ok: false, reason: "unreachable", diag: { code: "redirect_loop" }, error: "Terlalu banyak pengalihan (redirect) pada halaman tersebut." };
    }
    if (!res.ok) {
      const fb = await tryFallbackVerify();
      if (fb) return fb;
      const cfMitigated = String(res.headers.get("cf-mitigated") || "").toLowerCase();
      const isWaf = res.status === 403 || res.status === 429 || res.status === 503 || cfMitigated.includes("challenge");
      return {
        ok: false,
        reason: isWaf ? "waf_blocked" : "http_error",
        diag: { code: isWaf ? "waf_blocked" : "http_error", httpStatus: res.status },
        error: isWaf
          ? "Situsmu menolak pengecekan otomatis (HTTP " + res.status + "). Coba lagi nanti atau pakai cara cadangan di bawah (file .txt atau DNS TXT)."
          : "Halaman merespons HTTP " + res.status + ". Pastikan alamatnya benar dan bisa dibuka tanpa login, atau pakai cara cadangan di bawah.",
      };
    }

    const text = await readBoundedText(res, 262144);
    const escaped = verifyCode.replace(/[-/\\\\^$*+?.()|[\\]{}]/g, "\\\\$&");
    const isTxtPath = /\\/komen-verify\\.txt$/i.test(targetUrl);
    if (isTxtPath) {
      const exactTokenRe = new RegExp("(^|[\\\\s=])" + escaped + "($|[\\\\s])");
      if (exactTokenRe.test(text)) {
        return { ok: true, verifyMethod: "well_known" };
      }
    }
    const attrRe = new RegExp("data-verify\\\\s*=\\\\s*[\\"']?" + escaped + "[\\"']?", "i");
    const metaRe = new RegExp("<meta[^>]*komen-verify[^>]*content\\\\s*=\\\\s*[\\"']?" + escaped + "[\\"']?[^>]*>", "i");
    const metaRevRe = new RegExp("<meta[^>]*content\\\\s*=\\\\s*[\\"']?" + escaped + "[\\"']?[^>]*komen-verify[^>]*>", "i");
    if (attrRe.test(text) || metaRe.test(text) || metaRevRe.test(text)) {
      return { ok: true, verifyMethod: "html" };
    }

    const fb = await tryFallbackVerify();
    if (fb) return fb;

    const cfCache = res.headers.get("cf-cache-status") || "";
    const xCache = res.headers.get("x-cache") || "";
    const ageHdr = res.headers.get("age") || "";
    const cacheStatus = cfCache || xCache || "";
    const cacheStale = /HIT/i.test(cacheStatus) || (ageHdr !== "" && Number(ageHdr) > 0);
    const widgetFound = /id\\s*=\\s*["']?komen-thread["']?/i.test(text) || /komen\\.web\\.id\\/embed\\.js/i.test(text);
    if (widgetFound) {
      return {
        ok: false,
        reason: "verify_code_missing",
        widgetFound: true,
        diag: { code: "cache_stale", httpStatus: res.status, cacheStatus, age: ageHdr, cacheStale },
        error: "Kami belum menemukan kode di halamanmu" + (cacheStale ? " (terbaca cache: " + (cacheStatus || ("Age " + ageHdr + "s")) + ")" : "") + ". Sering karena cache. Coba: (1) tunggu 1–2 menit lalu cek lagi, (2) purge/clear cache jika ada, (3) pastikan kode ditempel di mode HTML bukan visual, (4) atau pakai cara cadangan di bawah.",
      };
    }
    return {
      ok: false,
      reason: "widget_not_found",
      widgetFound: false,
      diag: { code: "widget_not_found", httpStatus: res.status, cacheStatus, age: ageHdr, cacheStale },
      error: "Kami belum menemukan kode di halamanmu. Sering karena cache. Coba: (1) tunggu 1–2 menit lalu cek lagi, (2) purge/clear cache jika ada, (3) pastikan kode ditempel di mode HTML bukan visual, (4) atau pakai cara cadangan di bawah.",
    };
  } catch (_e) {
    if (preferredMethod === "auto" && await checkDnsTxtVerification(expectedDomain, verifyCode)) {
      return { ok: true, verifyMethod: "dns_txt" };
    }
    return {
      ok: false,
      reason: "unreachable",
      diag: { code: "unreachable" },
      error: "Halaman belum bisa dibuka dari server kami. Cek lagi alamatnya (pastikan bisa dibuka publik), lalu coba lagi atau pakai cara cadangan di bawah.",
    };
  } finally {
    clearTimeout(timer);
  }
}

async function requireOwnerSession(request, env) {
  const rawToken = getCookieValue(request, "komen_owner_session");
  if (!rawToken) return null;
  const tokenHash = await sha256Hex(rawToken);
  const row = await env.DB.prepare(
    "SELECT domain, expires_at FROM owner_sessions WHERE token_hash = ?"
  ).bind(tokenHash).first();
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await env.DB.prepare("DELETE FROM owner_sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return { domain: row.domain };
}

async function sendWebPushAlerts(env, origin, comment) {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return { sent: 0, removed: 0 };
  const { results } = await env.DB.prepare(
    "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE domain = ?"
  ).bind(comment.domain).all();
  const subs = results || [];
  if (!subs.length) return { sent: 0, removed: 0 };

  const vapid = {
    publicKey: env.VAPID_PUBLIC_KEY,
    privateKey: env.VAPID_PRIVATE_KEY,
    subject: env.VAPID_SUBJECT || "mailto:admin@komen.web.id",
  };
  const payload = {
    title: "Komentar baru di " + comment.domain,
    body: String(comment.name || "Tamu") + ": " + String(comment.content || "").slice(0, 120),
    domain: comment.domain,
    tag: "komen-" + comment.domain,
    url: origin + "/kelola?domain=" + encodeURIComponent(comment.domain) + "&slug=" + encodeURIComponent(comment.slug || "/"),
  };

  let sent = 0;
  let removed = 0;
  await Promise.all(subs.map(async (sub) => {
    try {
      const res = await sendSingleWebPush(sub, payload, vapid);
      if (res.status === 404 || res.status === 410) {
        removed++;
        await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint = ?").bind(sub.endpoint).run();
      } else if (res.ok) {
        sent++;
      }
    } catch (_e) {
      // Ignore single-device push error
    }
  }));
  return { sent, removed };
}

function getEmbedScript(apiBase) {
  return (${sampleEmbedLiteral})
    .replace("https://komen.web.id", String(apiBase || "").replace(/\\/+$/, ""));
}

function getRecentScript(apiBase) {
  return (${recentEmbedLiteral})
    .replace("https://komen.web.id", String(apiBase || "").replace(/\\/+$/, ""));
}

function getEmbedFrameHTML(config) {
  const safeJson = JSON.stringify(config).replace(/</g, "\\\\u003c");
  return (${embedFrameTemplateLiteral}).replace("__KOMEN_CONFIG_JSON__", safeJson);
}

function escapeHtml(str) {
  return String(str == null ? "" : str).replace(/[&<>"']/g, function (m) {
    return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[m];
  });
}

function sanitizeSafeSlug(rawSlug) {
  const cleaned = cleanControlChars(rawSlug || "/").replace(/[\\r\\n\\t]+/g, "").trim();
  if (!cleaned) return "/";
  const withSlash = cleaned.startsWith("/") ? cleaned : "/" + cleaned;
  return withSlash.replace(/^\\/{2,}/, "/").slice(0, 300);
}

function formatPreviewShortDate(raw, lang) {
  if (!raw) return "";
  try {
    const s = String(raw);
    const iso = /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(" ", "T") + "Z";
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return "";
    return dt.toLocaleString(lang === "en" ? "en-US" : "id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta"
    }) + " WIB";
  } catch (_e) {
    return "";
  }
}

const TRENDING_CATEGORIES_LIST = ${trendingCatsLiteral};
const UPPER_TITLE_ACRONYMS = new Set([
  "dns", "seo", "html", "css", "js", "api", "vps", "umkm", "ssl", "ai", "sql", "d1", "cdn", "php", "ui", "ux", "ssr", "http", "https"
]);
const MINOR_TITLE_WORDS = new Set([
  "dan", "di", "ke", "dari", "untuk", "yang", "and", "or", "for", "the", "of", "in", "to", "on", "with"
]);

function inferTrendingCategoryKey(domain, slug, label) {
  const hay = (String(domain || "") + " " + String(slug || "") + " " + String(label || "")).toLowerCase();
  if (/(coding|code|js|javascript|typescript|react|next|sqlite|postgres|python|rust|go|api|git|css|html)/.test(hay)) return "coding";
  if (/(kuliner|resep|masak|soto|goreng|kopi|culinary|recipe|food|kitchen|coffee|bake|bread|noodle)/.test(hay)) return "kuliner";
  if (/(umkm|warung|usaha|bisnis|pembukuan|marketing|freelance|invoice|small-business|pricing|shop)/.test(hay)) return "umkm";
  if (/(buku|resensi|book|review|productivity|produktivitas|reading|study|notes)/.test(hay)) return "buku";
  if (/(rumah|tanam|kebun|pot|garden|home|plant|indoor|clean|diy)/.test(hay)) return "rumah";
  return "teknologi";
}

function getTrendingCategoryLabel(key, lang) {
  const found = TRENDING_CATEGORIES_LIST.find((c) => c.key === key);
  if (found) return lang === "en" ? found.labelEn : found.labelId;
  return lang === "en" ? "General" : "Umum";
}

function slugToArticleTitle(slug, lang) {
  const clean = sanitizeSafeSlug(slug).replace(/^\\/+|\\/+$/g, "");
  if (!clean) return lang === "en" ? "Home Page" : "Halaman Utama";
  const parts = clean.split("/");
  const lastSeg = parts[parts.length - 1] || clean;
  const words = lastSeg.replace(/\\.[a-z0-9]+$/i, "").split(/[-_]+/).filter(Boolean);
  if (!words.length) return lang === "en" ? "Home Page" : "Halaman Utama";
  return words.map((w, idx) => {
    const low = w.toLowerCase();
    if (UPPER_TITLE_ACRONYMS.has(low)) return low.toUpperCase();
    if (idx > 0 && MINOR_TITLE_WORDS.has(low)) return low;
    return low.charAt(0).toUpperCase() + low.slice(1);
  }).join(" ");
}

function renderWorkerTrendingHTML(lang, origin, data) {
  const isEn = lang === "en";
  const locale = isEn ? "en-US" : "id-ID";
  const safeOrigin = String(origin || "").replace(/\\/+$/, "").replace(/[<>"'&]/g, "");
  const basePath = isEn ? "/trending-topics-100-english" : "/trending-topics-100-indonesia";
  const sort = data.sort === "latest" ? "latest" : "best";
  const category = TRENDING_CATEGORIES_LIST.some((c) => c.key === data.category) ? data.category : "all";
  const page = Math.max(1, Number(data.page) || 1);
  const totalPages = Math.max(1, Number(data.totalPages) || 1);
  const totalUrls = Math.max(0, Number(data.totalUrls) || 0);
  const startIdx = Math.max(0, Number(data.startIdx) || 0);
  const pageItems = data.items || [];
  const safeDomains = (data.topDomains || []).filter((d) => isTrackableDomain(d.domain) && Number(d.comment_count) > 0).slice(0, 6);

  const makeUrl = function (p, s, c) {
    const sv = s || sort;
    const cv = c || category;
    const qs = [];
    if (sv !== "best") qs.push("sort=" + encodeURIComponent(sv));
    if (cv !== "all") qs.push("cat=" + encodeURIComponent(cv));
    if (p > 1) qs.push("page=" + p);
    return basePath + (qs.length ? "?" + qs.join("&") : "");
  };

  const canonicalUrl = safeOrigin + makeUrl(page, "best", "all");
  const prevNextLinks =
    (page > 1 ? '<link rel="prev" href="' + safeOrigin + makeUrl(page - 1) + '" />\\n  ' : "") +
    (page < totalPages ? '<link rel="next" href="' + safeOrigin + makeUrl(page + 1) + '" />' : "");

  const jsonLdObj = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: isEn ? "Top 100 Most Commented Articles (English)" : "Top 100 Artikel Paling Ramai Dikomentari (Indonesia)",
    numberOfItems: totalUrls,
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    itemListElement: pageItems.map((it, idx) => {
      const dom = normalizeDomain(it.domain);
      const slug = sanitizeSafeSlug(it.page_slug);
      return {
        "@type": "ListItem",
        position: startIdx + idx + 1,
        name: slugToArticleTitle(slug, lang),
        url: "https://" + dom + slug,
      };
    }),
  };
  const jsonLdScript = '<script type="application/ld+json">' + JSON.stringify(jsonLdObj).replace(/</g, "\\\\u003c") + "</script>";

  const subtitleHtml = isEn
    ? "Ranked by cumulative approved reader comments across active public sites on komen.web.id."
    : "Peringkat disusun dari akumulasi komentar pembaca yang telah disetujui pemilik situs di jaringan komen.web.id.";

  const rangeText = totalUrls > 0
    ? (isEn
        ? "Showing " + (startIdx + 1) + "\\u2013" + (startIdx + pageItems.length) + " of " + totalUrls + " URLs"
        : "Menampilkan " + (startIdx + 1) + "\\u2013" + (startIdx + pageItems.length) + " dari " + totalUrls + " URL")
    : (isEn ? "0 URLs" : "0 URL");

  const controlsHtml =
    '<div class="filter-left">' +
      '<div class="sort-group" role="group" aria-label="' + (isEn ? "Sort order" : "Urutkan") + '">' +
        '<a class="sort-btn' + (sort === "best" ? " active" : "") + '" href="' + makeUrl(1, "best", category) + '">' + (isEn ? "Top (Most Loved)" : "Terbaik (Love Terbanyak)") + "</a>" +
        '<a class="sort-btn' + (sort === "latest" ? " active" : "") + '" href="' + makeUrl(1, "latest", category) + '">' + (isEn ? "Latest" : "Terkini") + "</a>" +
      "</div>" +
      '<select class="cat-select" aria-label="' + (isEn ? "Filter by topic" : "Filter topik") + '" onchange="window.location.href=this.value">' +
        TRENDING_CATEGORIES_LIST.map((c) => {
          const lbl = isEn ? c.labelEn : c.labelId;
          const href = makeUrl(1, sort, c.key);
          return '<option value="' + href + '"' + (c.key === category ? " selected" : "") + ">" + escapeHtml(lbl) + "</option>";
        }).join("") +
      "</select>" +
    "</div>" +
    '<div class="range-info">' + rangeText + "</div>";

  const renderQuoteLi = function (q) {
    const author = escapeHtml(String(q.author_name || (isEn ? "Guest" : "Tamu")).trim());
    const likes = Math.max(0, Number(q.likes_count) || 0);
    const rawTxt = String(q.content || "").replace(/\\s+/g, " ").trim();
    const clipped = rawTxt.length > 170 ? rawTxt.slice(0, 170) + "…" : rawTxt;
    const dtStr = formatPreviewShortDate(q.created_at, lang);
    const right = '<span class="quote-right">' +
      (dtStr ? '<span class="quote-date">' + escapeHtml(dtStr) + "</span>" : "") +
      (likes > 0 ? '<span class="quote-love">&hearts; ' + likes.toLocaleString(locale) + "</span>" : "") +
    "</span>";
    return '<li class="quote-item">' +
      '<div class="quote-meta">' +
        '<span><span class="quote-author">' + author + "</span>" + (q.is_admin ? '<span class="quote-admin">Admin</span>' : "") + "</span>" +
        right +
      "</div>" +
      "<div>" + escapeHtml(clipped) + "</div>" +
    "</li>";
  };

  const mainHtml = pageItems.length
    ? '<ol class="trend-list" start="' + (startIdx + 1) + '">' + pageItems.map((it, idx) => {
        const rank = startIdx + idx + 1;
        const dom = escapeHtml(normalizeDomain(it.domain));
        const slug = sanitizeSafeSlug(it.page_slug);
        const safeSlug = escapeHtml(slug);
        const title = escapeHtml(slugToArticleTitle(slug, lang));
        const catKey = it.category || inferTrendingCategoryKey(dom, slug, "");
        const catLabel = escapeHtml(getTrendingCategoryLabel(catKey, lang));
        const count = Number(it.comment_count) || 0;
        const countLabel = isEn
          ? count.toLocaleString("en-US") + " comments"
          : count.toLocaleString("id-ID") + " komentar";
        const rawQuotes = it.top_comments || [];
        const primaryQuotes = rawQuotes.slice(0, 2);
        const extraQuotes = rawQuotes.slice(2, 5);
        const quotesHtml = primaryQuotes.length
          ? '<ul class="quote-list">' + primaryQuotes.map(renderQuoteLi).join("") + "</ul>" +
            (extraQuotes.length
              ? '<details class="quote-more"><summary>' + (isEn ? "Show all quotes (+" + extraQuotes.length + ")" : "Lihat semua kutipan (+" + extraQuotes.length + ")") + '</summary><ul class="quote-list">' + extraQuotes.map(renderQuoteLi).join("") + "</ul></details>"
              : "")
          : "";
        const updatedDate = formatPreviewShortDate(it.last_comment_at || (rawQuotes[0] && rawQuotes[0].created_at), lang);
        const updatedText = updatedDate
          ? (isEn ? "Updated " + updatedDate : "Diperbarui " + updatedDate)
          : (isEn ? "Active thread" : "Diskusi aktif");
        return '<li class="trend-card">' +
          '<div class="card-top">' +
            '<div class="card-left-meta">' +
              '<span class="rank-tag' + (rank <= 3 ? " top3" : "") + '">#' + rank + "</span>" +
              '<span class="dom-tag">' + dom + "</span>" +
            "</div>" +
            '<span class="comment-total">' + countLabel + "</span>" +
          "</div>" +
          '<a class="article-title" href="https://' + dom + safeSlug + '" target="_blank" rel="nofollow ugc noreferrer">' + title + "</a>" +
          '<div class="article-slug">' + dom + safeSlug + "</div>" +
          quotesHtml +
          '<div class="card-foot"><span>' + catLabel + "</span><span>" + escapeHtml(updatedText) + "</span></div>" +
        "</li>";
      }).join("") + "</ol>"
    : '<div class="empty-box">' +
        (isEn
          ? "No approved public articles match this filter yet. Install KOMEN and enable public directory in the admin panel to appear here."
          : "Belum ada artikel publik yang disetujui pada kategori ini. Pasang KOMEN dan aktifkan tampil publik di panel admin agar muncul di daftar.") +
      "</div>";

  const paginationHtml = totalPages > 1
    ? '<nav class="pager" id="trending-pagination" aria-label="' + (isEn ? "Pagination" : "Paginasi") + '">' +
        '<div class="pager-row">' +
          '<a class="pager-btn' + (page <= 1 ? " disabled" : "") + '" href="' + makeUrl(Math.max(1, page - 1)) + '">&larr; ' + (isEn ? "Prev" : "Sebelumnya") + "</a>" +
          Array.from({ length: totalPages }, (_, i) => i + 1).map((p) =>
            '<a class="pager-btn' + (p === page ? " active" : "") + '" href="' + makeUrl(p) + '"' + (p === page ? ' aria-current="page"' : "") + ">" + p + "</a>"
          ).join("") +
          '<a class="pager-btn' + (page >= totalPages ? " disabled" : "") + '" href="' + makeUrl(Math.min(totalPages, page + 1)) + '">' + (isEn ? "Next" : "Berikutnya") + " &rarr;</a>" +
        "</div>" +
      "</nav>"
    : "";

  const sidebarHtml =
    '<div class="side-card">' +
      "<h2>TOP Domain</h2>" +
      (safeDomains.length
        ? '<ul class="side-dom-list">' + safeDomains.map((d) => {
            const dom = escapeHtml(normalizeDomain(d.domain));
            const cnt = Number(d.comment_count) || 0;
            return '<li class="side-dom-item">' +
              '<a class="side-dom-name" href="https://' + dom + '" target="_blank" rel="nofollow ugc noreferrer" title="' + dom + '">' + dom + "</a>" +
              '<span class="side-dom-cnt">' + cnt.toLocaleString(locale) + "</span>" +
            "</li>";
          }).join("") + "</ul>"
        : '<p style="font-size:15.5px;color:var(--muted);margin:0 0 12px;">' + (isEn ? "No public domains listed yet." : "Belum ada domain publik aktif.") + "</p>") +
      '<a class="side-all-link" href="/pengguna">' + (isEn ? "All user sites" : "Semua situs pengguna") + " &rarr;</a>" +
    "</div>" +
    '<div class="side-card side-cta">' +
      "<h2>" + (isEn ? "Have busy articles?" : "Punya artikel ramai?") + "</h2>" +
      "<p>" + (isEn ? "Install KOMEN free in 30 seconds — under 4 KB gzip, no accounts required." : "Pasang KOMEN gratis dalam 30 detik — ringan di bawah 4 KB gzip, tanpa buat akun.") + "</p>" +
      '<a class="btn btn-primary" style="width:100%;" href="/#pasang">' + (isEn ? "Install Free Now" : "Pasang Sekarang") + "</a>" +
    "</div>";

  const tpl = isEn ? (${trendingEnTemplateLiteral}) : (${trendingIdTemplateLiteral});
  return tpl
    .split("https://komen.web.id").join(safeOrigin)
    .replace("__TRENDING_CANONICAL__", canonicalUrl)
    .replace("__TRENDING_PREV_NEXT__", prevNextLinks)
    .replace("__TRENDING_JSONLD__", jsonLdScript)
    .replace("__TRENDING_SUBTITLE__", subtitleHtml)
    .replace("__TRENDING_CONTROLS__", controlsHtml)
    .replace("__TRENDING_MAIN__", mainHtml)
    .replace("__TRENDING_PAGINATION__", paginationHtml)
    .replace("__TRENDING_SIDEBAR__", sidebarHtml);
}

function getLandingHTML(origin) {
  return (${landingHtmlLiteral}).split("https://komen.web.id").join(String(origin || "").replace(/\\/+$/, ""));
}

async function fetchStaticPageResponse(env, ctx, url, staticPath, statusCode, extraHeaders) {
  const staticBase = String((env && env.STATIC_PAGES_ORIGIN) || DEFAULT_STATIC_ORIGIN).replace(/\\/+$/, "");
  const upstreamUrl = staticBase + staticPath;
  const safeOrigin = String(url.origin || "").replace(/\\/+$/, "");
  const cache = typeof caches !== "undefined" && caches && caches.default ? caches.default : null;
  const cacheKey = new Request(upstreamUrl, { method: "GET" });

  let html = "";
  let hitOk = false;

  if (statusCode === 200 && cache) {
    try {
      const cached = await cache.match(cacheKey);
      if (cached && cached.ok) {
        html = await cached.text();
        hitOk = true;
      }
    } catch (_e) {}
  }

  if (!hitOk) {
    try {
      const upstreamRes = await fetch(upstreamUrl, {
        cf: statusCode === 200 ? { cacheEverything: true, cacheTtl: 300 } : undefined,
      });
      if (upstreamRes && upstreamRes.ok) {
        html = await upstreamRes.text();
        hitOk = true;
        if (statusCode === 200 && cache && ctx && typeof ctx.waitUntil === "function") {
          const cacheRes = new Response(html, {
            status: 200,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
          ctx.waitUntil(cache.put(cacheKey, cacheRes));
        }
      }
    } catch (_fe) {}
  }

  if (!hitOk) {
    return new Response(
      "Static HTML origin is unreachable or missing file: " + upstreamUrl + "\\nPlease upload the static-pages bundle to " + staticBase + " before deploying this Worker.",
      {
        status: 503,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }

  if (safeOrigin && safeOrigin !== "https://komen.web.id") {
    html = html.split("https://komen.web.id").join(safeOrigin);
  }

  const outHeaders = {
    "Content-Type": "text/html; charset=utf-8",
    "Cache-Control": statusCode === 200 ? "public, max-age=300" : "no-store",
    "X-Komen-Static-Origin": staticBase,
    ...(extraHeaders || {}),
  };
  return new Response(html, { status: statusCode, headers: outHeaders });
}

function getPublicUsersHTML(sites) {
  const safeSites = (sites || []).filter((s) => isTrackableDomain(s.domain));
  const body = safeSites.length
    ? '<ul class="site-grid">' + safeSites.map((s) => {
        const dom = escapeHtml(normalizeDomain(s.domain));
        const lbl = s.label ? '<span class="site-label">' + escapeHtml(String(s.label).trim()) + '</span>' : '';
        return '<li class="site-card"><a class="site-link" href="https://' + dom + '" target="_blank" rel="nofollow noreferrer">' + dom + '</a>' + lbl + '</li>';
      }).join('') + '</ul>'
    : '<div class="empty-state">Belum ada situs yang ditampilkan di direktori publik saat ini.</div>';
  return (${publicUsersTemplateLiteral}).replace("__KOMEN_SITE_LIST__", body);
}

function getAdminHTML() {
  return ${adminHtmlLiteral};
}

function getOwnerHTML() {
  return ${ownerHtmlLiteral};
}

function getServiceWorkerJS() {
  return ${swScriptLiteral};
}
`;
}
