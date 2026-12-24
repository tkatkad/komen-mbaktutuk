import fs from 'node:fs';
import path from 'node:path';
import { getEmbedScript } from './embedScript.ts';
import { getEmbedFrameTemplate } from './embedFramePage.ts';
import { getWorkerAdminHTML, getWorkerLandingTemplate, getPublicUsersTemplate } from './workerPages.ts';
import { getTrendingPageTemplate, TRENDING_CATEGORIES } from './trendingPages.ts';
import { getTrustPageHTML, getRobotsTxt, getSitemapXml } from './trustPages.ts';
import { getAllSubdirHtmlMap } from './articleSubdirs.ts';
import { getAllMicroForumHtmlMap } from './microForumPage.ts';
import { getAllMenfessHtmlMap } from './menfessPage.ts';
import { getAllCommunityHtmlMap } from './communityHubPage.ts';
import { getOwnerManageHTML } from './ownerPage.ts';
import { getServiceWorkerScript, getWebPushRuntimeSnippet } from './webPush.ts';
import { ADSENSE_ADS_TXT, FAVICON_ICO_BASE64 } from './brandAssets.ts';

export const WORKER_VERSION = '2026.12.24-v10';

export function getCloudflareWorkerSource(): string {
  const sampleEmbedLiteral = JSON.stringify(getEmbedScript('https://komen.web.id'));
  const embedFrameTemplateLiteral = JSON.stringify(getEmbedFrameTemplate());
  const landingHtmlLiteral = JSON.stringify(getWorkerLandingTemplate('https://komen.web.id'));
  const trendingIdTemplateLiteral = JSON.stringify(getTrendingPageTemplate('id', 'https://komen.web.id'));
  const trendingEnTemplateLiteral = JSON.stringify(getTrendingPageTemplate('en', 'https://komen.web.id'));
  const trendingCatsLiteral = JSON.stringify(TRENDING_CATEGORIES);
  const tentangHtmlLiteral = JSON.stringify(getTrustPageHTML('tentang', 'https://komen.web.id'));
  const kontakHtmlLiteral = JSON.stringify(getTrustPageHTML('kontak', 'https://komen.web.id'));
  const privasiHtmlLiteral = JSON.stringify(getTrustPageHTML('privasi', 'https://komen.web.id'));
  const ketentuanHtmlLiteral = JSON.stringify(getTrustPageHTML('ketentuan', 'https://komen.web.id'));
  const disclaimerHtmlLiteral = JSON.stringify(getTrustPageHTML('disclaimer', 'https://komen.web.id'));
  const ideKreatifHtmlLiteral = JSON.stringify(getTrustPageHTML('ide-kreatif', 'https://komen.web.id'));
  const subdirHtmlMapLiteral = JSON.stringify(getAllSubdirHtmlMap('https://komen.web.id'));
  const microForumHtmlMapLiteral = JSON.stringify(getAllMicroForumHtmlMap('https://komen.web.id'));
  const menfessHtmlMapLiteral = JSON.stringify(getAllMenfessHtmlMap('https://komen.web.id'));
  const communityHtmlMapLiteral = JSON.stringify(getAllCommunityHtmlMap('https://komen.web.id'));
  const adsTxtLiteral = JSON.stringify(ADSENSE_ADS_TXT);
  const robotsTxtLiteral = JSON.stringify(getRobotsTxt('https://komen.web.id'));
  const sitemapXmlLiteral = JSON.stringify(getSitemapXml('https://komen.web.id'));
  const publicUsersTemplateLiteral = JSON.stringify(getPublicUsersTemplate());
  const adminHtmlLiteral = JSON.stringify(getWorkerAdminHTML());
  const ownerHtmlLiteral = JSON.stringify(getOwnerManageHTML());
  const swScriptLiteral = JSON.stringify(getServiceWorkerScript());
  const webPushRuntime = getWebPushRuntimeSnippet();
  const faviconBase64Literal = JSON.stringify(FAVICON_ICO_BASE64);
  const demoWidgetHtmlLiteral = JSON.stringify(
    fs.readFileSync(path.resolve(process.cwd(), 'public/demo-widget.html'), 'utf8')
  );
  const ambilKodeWidgetHtmlLiteral = JSON.stringify(
    fs.readFileSync(path.resolve(process.cwd(), 'public/ambil-kode-widget.html'), 'utf8')
  );
  const heroImageNames = [
    'hero-emerald-editor.jpg',
    'hero-midnight-editor.jpg',
    'hero-terracotta-hijab.jpg',
    'hero-violet-editor.jpg',
    'hero-rose-noir-hijab.jpg',
    'hero-oceanic-teal-editor.jpg',
    'hero-crimson-glasses.jpg',
    'hero-teal-glasses.jpg',
    'hero-amber-glasses.jpg',
  ];
  const heroImagesMap: Record<string, string> = {};
  for (const name of heroImageNames) {
    const imgPath = path.resolve(process.cwd(), 'public/images', name);
    if (fs.existsSync(imgPath)) {
      heroImagesMap[name] = fs.readFileSync(imgPath).toString('base64');
    }
  }
  const heroImagesMapLiteral = JSON.stringify(heroImagesMap);

  return `// komen.web.id — Production Cloudflare Worker + D1
// Version: ${WORKER_VERSION}
// Verify live version: GET /api/worker-version or GET /health
// Includes:
// - Landing page at GET / (9 random desktop themes + synced footer + embedded /images/hero-*.jpg)
// - Dedicated Trending 100 SEO pages at GET /trending-topics-100-indonesia & GET /trending-topics-100-english
// - Trust & AdSense compliance pages (/tentang, /kontak, /privasi, /ketentuan, /disclaimer, /robots.txt, /sitemap.xml)
// - Protected Admin Dashboard at GET /adminkomen (Moderation + Domain Whitelist GUI)
// - Auto-bootstraps D1 schema (comments, domains, settings)
// - Bilingual ID/EN embed widget (/embed.js) with lazy Turnstile & SPA cleanup
// - Edge Cache + instant cache purge on Approve / Delete / Reply
// - Telegram Bot 1-click inline moderation + Resend email fallback

const WORKER_VERSION = ${JSON.stringify(WORKER_VERSION)};
const HERO_IMAGES = ${heroImagesMapLiteral};

let schemaReady = false;

async function ensureSchema(env) {
  if (schemaReady) return;
  await env.DB.batch([
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT NOT NULL,
      page_slug TEXT NOT NULL,
      parent_id INTEGER DEFAULT NULL,
      author_name TEXT NOT NULL,
      author_email TEXT DEFAULT '',
      content TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0,
      likes_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
    )\`),
    env.DB.prepare(\`CREATE INDEX IF NOT EXISTS idx_domain_slug_status ON comments(domain, page_slug, status)\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS comment_likes (
      comment_id INTEGER NOT NULL,
      voter_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (comment_id, voter_hash),
      FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
    )\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS domains (
      domain TEXT PRIMARY KEY,
      label TEXT DEFAULT '',
      default_lang TEXT DEFAULT 'auto',
      is_active INTEGER DEFAULT 1,
      verify_code TEXT DEFAULT '',
      is_verified INTEGER DEFAULT 0,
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
    env.DB.prepare(\`CREATE INDEX IF NOT EXISTS idx_owner_sessions_domain ON owner_sessions(domain)\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS push_subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT NOT NULL,
      endpoint TEXT NOT NULL UNIQUE,
      p256dh TEXT NOT NULL,
      auth TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )\`),
    env.DB.prepare(\`CREATE INDEX IF NOT EXISTS idx_push_subs_domain ON push_subscriptions(domain)\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )\`),
    env.DB.prepare(\`INSERT OR IGNORE INTO settings (key, value) VALUES ('enforce_whitelist', '0')\`)
  ]);
  // Safe auto-migration for existing D1 databases created before owner verification, tracking & likes
  for (const sql of [
    "ALTER TABLE comments ADD COLUMN likes_count INTEGER DEFAULT 0",
    "ALTER TABLE domains ADD COLUMN verify_code TEXT DEFAULT ''",
    "ALTER TABLE domains ADD COLUMN is_verified INTEGER DEFAULT 0",
    "ALTER TABLE domains ADD COLUMN verified_at DATETIME DEFAULT NULL",
    "ALTER TABLE domains ADD COLUMN last_seen_at DATETIME DEFAULT NULL",
    "ALTER TABLE domains ADD COLUMN last_slug TEXT DEFAULT ''",
    "ALTER TABLE domains ADD COLUMN show_public INTEGER DEFAULT 0",
    "ALTER TABLE domains ADD COLUMN hit_count INTEGER DEFAULT 0"
  ]) {
    try {
      await env.DB.prepare(sql).run();
    } catch (_e) {
      // Column already exists
    }
  }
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
    const cleanSlug = String(slug || "/").trim().slice(0, 200) || "/";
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

function verifyOwnerCsrf(request, url) {
  const xrw = (request.headers.get("X-Requested-With") || "").trim();
  if (xrw === "komen-owner") return true;
  const originHeader = request.headers.get("Origin");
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
          "Vary": "Origin",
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
            imagesCount: Object.keys(HERO_IMAGES).length,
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
            heroImages: Object.keys(HERO_IMAGES),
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
            "Cache-Control": "public, max-age=86400",
          },
        });
      }
      if (path.startsWith("/images/") && request.method === "GET") {
        const imgName = path.slice("/images/".length);
        const imgB64 = Object.prototype.hasOwnProperty.call(HERO_IMAGES, imgName) ? HERO_IMAGES[imgName] : "";
        if (imgB64) {
          const bin = atob(imgB64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
          return new Response(bytes, {
            headers: {
              "Content-Type": "image/jpeg",
              "Cache-Control": "public, max-age=31536000, immutable",
              "Cross-Origin-Resource-Policy": "cross-origin",
              "X-Komen-Worker-Version": WORKER_VERSION,
            },
          });
        }
      }

      // 1. Embed Widget JS (auto-resizing iframe loader)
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

      // 1b. Embed Iframe Page (Turnstile executes on komen.web.id ONLY)
      if ((path === "/embed" || path === "/embed/") && request.method === "GET") {
        const rawLang = (url.searchParams.get("lang") || "id").toLowerCase();
        const rawTheme = (url.searchParams.get("theme") || "light").toLowerCase();
        const colors = {};
        for (const key of ["bg", "surface", "text", "body", "muted", "border", "accent", "accentHover"]) {
          const val = url.searchParams.get(key);
          if (val) colors[key] = val;
        }
        const { page, limit } = parsePaginationParams(url.searchParams.get("page"), url.searchParams.get("limit"));
        const config = {
          domain: normalizeDomain(url.searchParams.get("domain") || "localhost"),
          slug: (url.searchParams.get("slug") || "/").trim() || "/",
          lang: rawLang.startsWith("en") ? "en" : "id",
          theme: rawTheme === "dark" || rawTheme === "auto" ? rawTheme : "light",
          siteKey: env.TURNSTILE_SITE_KEY || "",
          forceTurnstile: url.searchParams.get("turnstile") === "force",
          page,
          limit,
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
              "FROM comments c INNER JOIN domains d ON d.domain = c.domain " +
              "WHERE c.status = 'approved' AND d.show_public = 1 AND d.is_active = 1 " +
              "  AND COALESCE(d.default_lang, 'auto') IN (?, 'auto', '') " +
              "GROUP BY c.domain, c.page_slug " +
              "ORDER BY comment_count DESC, last_comment_at DESC LIMIT 200"
            ).bind(trendLang).all(),
            env.DB.prepare(
              "SELECT c.domain, COALESCE(d.label, '') AS label, COUNT(*) AS comment_count, COUNT(DISTINCT c.page_slug) AS page_count " +
              "FROM comments c INNER JOIN domains d ON d.domain = c.domain " +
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
          ? "ORDER BY created_at DESC LIMIT 5"
          : "ORDER BY COALESCE(likes_count, 0) DESC, created_at DESC LIMIT 5";

        const itemsWithQuotes = await Promise.all(sliceItems.map(async (u) => {
          try {
            const cRes = await env.DB.prepare(
              "SELECT id, author_name, content, COALESCE(likes_count, 0) AS likes_count, is_admin, created_at " +
              "FROM comments WHERE domain = ? AND page_slug = ? AND status = 'approved' " +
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
        return new Response(getTrustHTML(cleanTrust, url.origin), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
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
        const subMap = ${subdirHtmlMapLiteral};
        const safeOrigin = String(url.origin || "").replace(/\\/+$/, "");
        if (Object.prototype.hasOwnProperty.call(subMap, normalizedSub)) {
          return new Response(subMap[normalizedSub].split("https://komen.web.id").join(safeOrigin), {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
        }
        const nfKey = normalizedSub.startsWith("/comment-form") ? "__404_en__" : "__404_id__";
        return new Response(subMap[nfKey].split("https://komen.web.id").join(safeOrigin), {
          status: 404,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      }

      if (
        (path === "/forum-mikro" || path === "/forum-mikro/" ||
          path === "/micro-forum" || path === "/micro-forum/") &&
        request.method === "GET"
      ) {
        const mfMap = ${microForumHtmlMapLiteral};
        const safeOrigin = String(url.origin || "").replace(/\\/+$/, "");
        if (Object.prototype.hasOwnProperty.call(mfMap, path)) {
          return new Response(mfMap[path].split("https://komen.web.id").join(safeOrigin), {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
        }
      }

      if (
        (path === "/menfess" || path === "/menfess/" ||
          path === "/confession" || path === "/confession/") &&
        request.method === "GET"
      ) {
        const menfessMap = ${menfessHtmlMapLiteral};
        const safeOrigin = String(url.origin || "").replace(/\\/+$/, "");
        if (Object.prototype.hasOwnProperty.call(menfessMap, path)) {
          return new Response(menfessMap[path].split("https://komen.web.id").join(safeOrigin), {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
        }
      }

      if (
        (path === "/komunitas" || path === "/komunitas/" ||
          path === "/community" || path === "/community/") &&
        request.method === "GET"
      ) {
        const communityMap = ${communityHtmlMapLiteral};
        const safeOrigin = String(url.origin || "").replace(/\\/+$/, "");
        if (Object.prototype.hasOwnProperty.call(communityMap, path)) {
          return new Response(communityMap[path].split("https://komen.web.id").join(safeOrigin), {
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=300",
            },
          });
        }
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
        return new Response(${ambilKodeWidgetHtmlLiteral}, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=300",
            "Link": "<" + url.origin + "/ambil-kode-widget.html>; rel=\\"canonical\\"",
          },
        });
      }

      if (path === "/demo-widget" || path === "/demo-widget/") {
        return Response.redirect(url.origin + "/demo-widget.html", 301);
      }
      if (path === "/demo-widget.html" && request.method === "GET") {
        return new Response(${demoWidgetHtmlLiteral}, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=300",
            "Link": "<" + url.origin + "/demo-widget.html>; rel=\\"canonical\\"",
          },
        });
      }

      await ensureSchema(env);

      // 4. Get Approved Comments (parent-aware pagination + Edge Cache)
      if (path === "/api/comments" && request.method === "GET") {
        const domain = normalizeDomain(url.searchParams.get("domain"));
        const slug = (url.searchParams.get("slug") || "").trim();
        if (!domain || !slug) {
          return jsonResponse({ error: "Missing domain or slug" }, 400, corsHeaders);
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
          \`SELECT SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS totalComments,
                  SUM(CASE WHEN status = 'approved' AND parent_id IS NULL THEN 1 ELSE 0 END) AS totalRoots,
                  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pendingCount
           FROM comments
           WHERE domain = ? AND page_slug = ?\`
        ).bind(domain, slug).first();

        const totalComments = Number((countsRow && countsRow.totalComments) || 0);
        const totalRoots = Number((countsRow && countsRow.totalRoots) || 0);
        const pendingCount = Number((countsRow && countsRow.pendingCount) || 0);
        const totalPages = Math.max(1, Math.ceil(totalRoots / limit));
        const offset = (page - 1) * limit;

        const rootsRes = await env.DB.prepare(
          \`SELECT id, parent_id, author_name, content, is_admin, COALESCE(likes_count, 0) AS likes_count, created_at
           FROM comments
           WHERE domain = ? AND page_slug = ? AND status = 'approved' AND parent_id IS NULL
           ORDER BY created_at ASC
           LIMIT ? OFFSET ?\`
        ).bind(domain, slug, limit, offset).all();

        const pageRoots = rootsRes.results || [];
        let pageReplies = [];
        if (pageRoots.length > 0) {
          const placeholders = pageRoots.map(() => "?").join(", ");
          const rootIds = pageRoots.map((r) => r.id);
          const repliesRes = await env.DB.prepare(
            \`SELECT id, parent_id, author_name, content, is_admin, COALESCE(likes_count, 0) AS likes_count, created_at
             FROM comments
             WHERE domain = ? AND page_slug = ? AND status = 'approved' AND parent_id IN (\${placeholders})
             ORDER BY created_at ASC\`
          ).bind(domain, slug, ...rootIds).all();
          pageReplies = repliesRes.results || [];
        }

        const results = [...pageRoots, ...pageReplies].sort((a, b) =>
          String(a.created_at || "").localeCompare(String(b.created_at || ""))
        );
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

      // 4b. Toggle Love/Like on an approved comment (hashed voter dedup, no raw IP stored)
      if (/^\\/api\\/comments\\/\\d+\\/like$/.test(path) && request.method === "POST") {
        const cid = parseInt(path.split("/")[3], 10);
        if (!Number.isFinite(cid) || cid <= 0) {
          return jsonResponse({ error: "Invalid comment id" }, 400, corsHeaders);
        }
        const row = await env.DB.prepare(
          "SELECT id, domain, page_slug, COALESCE(likes_count, 0) AS likes_count FROM comments WHERE id = ? AND status = 'approved'"
        ).bind(cid).first();
        if (!row) {
          return jsonResponse({ error: "Comment not found" }, 404, corsHeaders);
        }
        const rawIp = request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "anon";
        const voterHash = await sha256Hex(rawIp.split(",")[0].trim() + ":komen-like:" + cid);
        const existingLike = await env.DB.prepare(
          "SELECT 1 AS ok FROM comment_likes WHERE comment_id = ? AND voter_hash = ?"
        ).bind(cid, voterHash).first();
        let liked = false;
        if (existingLike) {
          await env.DB.batch([
            env.DB.prepare("DELETE FROM comment_likes WHERE comment_id = ? AND voter_hash = ?").bind(cid, voterHash),
            env.DB.prepare("UPDATE comments SET likes_count = MAX(0, COALESCE(likes_count, 0) - 1) WHERE id = ?").bind(cid),
          ]);
          liked = false;
        } else {
          await env.DB.batch([
            env.DB.prepare("INSERT OR IGNORE INTO comment_likes (comment_id, voter_hash) VALUES (?, ?)").bind(cid, voterHash),
            env.DB.prepare("UPDATE comments SET likes_count = COALESCE(likes_count, 0) + 1 WHERE id = ?").bind(cid),
          ]);
          liked = true;
        }
        const updated = await env.DB.prepare(
          "SELECT COALESCE(likes_count, 0) AS likes_count FROM comments WHERE id = ?"
        ).bind(cid).first();
        if (ctx && typeof ctx.waitUntil === "function") {
          ctx.waitUntil(purgeCommentCache(url.origin, row.domain, row.page_slug));
        }
        return jsonResponse({ liked, likes_count: Number((updated && updated.likes_count) || 0) }, 200, corsHeaders);
      }

      // 5. Submit Comment
      if (path === "/api/comments" && request.method === "POST") {
        const body = await request.json();
        const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang } = body;
        const isEn = lang === "en";

        if (honeypot) {
          return jsonResponse({ success: true, message: isEn ? "Moderated" : "Terkirim." }, 200, corsHeaders);
        }

        const cleanDomain = normalizeDomain(domain);
        const cleanSlug = String(slug || "").trim();
        const cleanName = String(name || "").trim();
        const cleanEmail = String(email || "").trim();
        const cleanContent = String(content || "").trim();

        if (!cleanDomain || !cleanSlug || !cleanName || !cleanContent) {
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

        if (env.TURNSTILE_SECRET_KEY) {
          const tsVerify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: \`secret=\${encodeURIComponent(env.TURNSTILE_SECRET_KEY)}&response=\${encodeURIComponent(turnstile_token || "")}\`,
          });
          const tsResult = await tsVerify.json();
          if (!tsResult.success) {
            return jsonResponse({
              error: isEn ? "Security check failed. Please refresh." : "Verifikasi keamanan gagal. Silakan muat ulang."
            }, 403, corsHeaders);
          }
        }

        let finalParentId = null;
        if (parent_id) {
          const parentRow = await env.DB.prepare("SELECT id, parent_id FROM comments WHERE id = ?").bind(parent_id).first();
          if (parentRow) {
            finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
          }
        }

        const insertRes = await env.DB.prepare(
          \`INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, status)
           VALUES (?, ?, ?, ?, ?, ?, 'pending')\`
        ).bind(cleanDomain, cleanSlug, finalParentId, cleanName, cleanEmail, cleanContent).run();

        const newId = insertRes.meta.last_row_id;
        const alertPayload = { id: newId, domain: cleanDomain, slug: cleanSlug, name: cleanName, contact: cleanEmail.slice(0, 120), content: cleanContent, lang: isEn ? "EN" : "ID" };

        ctx.waitUntil(Promise.all([
          purgeCommentCache(url.origin, cleanDomain, cleanSlug),
          sendTelegramAlert(env, alertPayload),
          sendResendAlert(env, alertPayload),
          sendWebPushAlerts(env, url.origin, alertPayload)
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
          const target = await env.DB.prepare("SELECT domain, page_slug FROM comments WHERE id = ?").bind(commentId).first();

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(commentId).run();
            if (target) ctx.waitUntil(purgeCommentCache(url.origin, target.domain, target.page_slug));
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
          const verifyCode = await ensureVerifyCode(env, dom);
          return jsonResponse({ domain: dom, verifyCode }, 200, corsHeaders);
        }

        if (path === "/api/owner/verify" && request.method === "POST") {
          const body = await request.json().catch(() => ({}));
          const rawUrl = String((body && body.url) || "").trim();
          const claimedDomain = body && body.domain ? normalizeDomain(body.domain) : "";
          if (!rawUrl) {
            return jsonResponse({ error: "Masukkan URL halaman yang sudah dipasang widget komen.web.id.", reason: "invalid_url" }, 400, corsHeaders);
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

          const verifyCode = await ensureVerifyCode(env, dom);
          const check = await fetchAndVerifyPage(parsedUrl.toString(), dom, verifyCode);
          if (!check.ok) {
            return jsonResponse({
              error: check.error,
              reason: check.reason || "verify_failed",
              domain: dom,
              verifyCode,
              widgetFound: !!check.widgetFound,
              suggestedPath: "/verifikasi-komen",
            }, 400, corsHeaders);
          }

          await env.DB.prepare(
            "UPDATE domains SET is_verified = 1, verified_at = CURRENT_TIMESTAMP WHERE domain = ?"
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
          return new Response(JSON.stringify({ success: true, domain: dom }), {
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
          return jsonResponse({ domain: ownerSession.domain }, 200, corsHeaders);
        }

        if (path === "/api/owner/comments" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            \`SELECT id, domain, page_slug, parent_id, author_name, content, is_admin, status, created_at
             FROM comments
             WHERE domain = ?
             ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC
             LIMIT 200\`
          ).bind(ownerSession.domain).all();
          return jsonResponse({ domain: ownerSession.domain, comments: results || [] }, 200, corsHeaders);
        }

        if (path === "/api/owner/action" && request.method === "POST") {
          const { action, id, reply_content } = await request.json();
          const commentId = Number(id);
          const existing = await env.DB.prepare(
            "SELECT id, domain, page_slug, parent_id FROM comments WHERE id = ? AND domain = ?"
          ).bind(commentId, ownerSession.domain).first();
          if (!existing) {
            return jsonResponse({ error: "Komentar tidak ditemukan pada domain Anda." }, 404, corsHeaders);
          }

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ? AND domain = ?").bind(commentId, ownerSession.domain).run();
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE domain = ? AND (id = ? OR parent_id = ?)").bind(ownerSession.domain, commentId, commentId).run();
          } else if (action === "reply") {
            const text = String(reply_content || "").trim();
            if (!text) return jsonResponse({ error: "Balasan wajib diisi." }, 400, corsHeaders);
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ? AND domain = ?").bind(commentId, ownerSession.domain).run();
            const targetParent = existing.parent_id ? existing.parent_id : existing.id;
            await env.DB.prepare(
              \`INSERT INTO comments (domain, page_slug, parent_id, author_name, content, is_admin, status)
               VALUES (?, ?, ?, 'Admin', ?, 1, 'approved')\`
            ).bind(ownerSession.domain, existing.page_slug, targetParent, text).run();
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
          if (!ep.startsWith("https://") || !kP || !kA) {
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
      }

      // 7. Admin API (Protected by ADMIN_SECRET Bearer Token)
      if (path.startsWith("/api/admin")) {
        const auth = request.headers.get("Authorization") || "";
        const expected = env.ADMIN_SECRET ? \`Bearer \${env.ADMIN_SECRET}\` : "";
        if (!env.ADMIN_SECRET || !safeEqual(auth, expected)) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        if (path === "/api/admin/list" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT * FROM comments ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 200"
          ).all();
          const enforceWhitelist = await getWhitelistFlag(env);
          return jsonResponse({ comments: results, enforceWhitelist }, 200, corsHeaders);
        }

        if (path === "/api/admin/action" && request.method === "POST") {
          const { action, id, domain, slug, reply_content } = await request.json();
          const existing = await env.DB.prepare("SELECT domain, page_slug, parent_id FROM comments WHERE id = ?").bind(id).first();
          const targetDomain = domain || existing?.domain;
          const targetSlug = slug || existing?.page_slug;

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(id, id).run();
          } else if (action === "reply" && reply_content) {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
            const targetParent = existing?.parent_id ? existing.parent_id : id;
            await env.DB.prepare(
              \`INSERT INTO comments (domain, page_slug, parent_id, author_name, content, is_admin, status)
               VALUES (?, ?, ?, 'Admin', ?, 1, 'approved')\`
            ).bind(targetDomain, targetSlug, targetParent, String(reply_content).trim()).run();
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
          const { results } = await env.DB.prepare(
            "SELECT * FROM domains ORDER BY COALESCE(last_seen_at, created_at) DESC"
          ).all();
          const enforceWhitelist = await getWhitelistFlag(env);
          return jsonResponse({ domains: results, enforceWhitelist }, 200, corsHeaders);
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
            "COUNT(CASE WHEN status = 'approved' THEN 1 END) AS approved_count, " +
            "COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_count, " +
            "COUNT(*) AS total_count, " +
            "MAX(created_at) AS last_activity " +
            "FROM comments " +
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

          const nowMs = Date.now();
          let insertedParents = 0;
          let insertedReplies = 0;

          for (const t of threads) {
            const author = String(t.author_name || (t.is_admin ? "Admin" : "Pembaca")).trim().slice(0, 60);
            const content = String(t.content || t.comment || t.text || "").trim().slice(0, 2000);
            if (!content) continue;
            const parentHours = Math.max(0.05, Number(t.hours_ago) || 12);
            const parentIso = new Date(nowMs - parentHours * 3600 * 1000).toISOString().slice(0, 19).replace("T", " ");
            const likes = Math.min(999, Math.max(0, parseInt(t.likes_count, 10) || 0));
            const isAdmin = t.is_admin ? 1 : 0;

            const insertRes = await env.DB.prepare(
              "INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, is_admin, likes_count, status, created_at) " +
              "VALUES (?, ?, NULL, ?, '', ?, ?, ?, ?, ?)"
            ).bind(dom, slug, author, content, isAdmin, likes, status, parentIso).run();

            const parentId = insertRes.meta && insertRes.meta.last_row_id;
            insertedParents++;

            if (parentId && Array.isArray(t.replies)) {
              for (const r of t.replies) {
                const rAuthor = String(r.author_name || (r.is_admin ? "Admin" : "Pembaca")).trim().slice(0, 60);
                const rContent = String(r.content || r.comment || r.text || "").trim().slice(0, 2000);
                if (!rContent) continue;
                const rReqHours = Math.max(0.02, Number(r.hours_ago) || parentHours * 0.65);
                const rSafeHours = rReqHours >= parentHours ? Math.max(0.02, parentHours * 0.65) : rReqHours;
                const rIso = new Date(nowMs - rSafeHours * 3600 * 1000).toISOString().slice(0, 19).replace("T", " ");
                const rLikes = Math.min(999, Math.max(0, parseInt(r.likes_count, 10) || 0));
                const rAdmin = r.is_admin ? 1 : 0;

                await env.DB.prepare(
                  "INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, is_admin, likes_count, status, created_at) " +
                  "VALUES (?, ?, ?, ?, '', ?, ?, ?, ?, ?)"
                ).bind(dom, slug, parentId, rAuthor, rContent, rAdmin, rLikes, status, rIso).run();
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
      }

      return new Response("Not Found", { status: 404 });
    } catch (err) {
      return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
  }
};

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

async function ensureVerifyCode(env, domain) {
  const existing = await env.DB.prepare("SELECT verify_code FROM domains WHERE domain = ?").bind(domain).first();
  if (existing && existing.verify_code) return existing.verify_code;
  const code = "km-" + randomTokenHex(6);
  if (existing) {
    await env.DB.prepare("UPDATE domains SET verify_code = ? WHERE domain = ?").bind(code, domain).run();
  } else {
    await env.DB.prepare(
      "INSERT INTO domains (domain, label, default_lang, is_active, verify_code, is_verified) VALUES (?, '', 'auto', 0, ?, 0)"
    ).bind(domain, code).run();
  }
  return code;
}

async function fetchAndVerifyPage(targetUrl, expectedDomain, verifyCode) {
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
      const hopHost = normalizeDomain(hopUrl.hostname);
      if (isBlockedVerifyHost(hopHost)) {
        return { ok: false, reason: "blocked_host", error: "Halaman mengarah ke alamat lokal/privat yang tidak diizinkan." };
      }
      if (hopHost !== expectedDomain) {
        return {
          ok: false,
          reason: "domain_mismatch",
          error: "URL mengalihkan (redirect) ke domain berbeda (" + hopHost + "). Gunakan URL akhir di domain " + expectedDomain + ".",
        };
      }
      res = await fetch(hopUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: { "User-Agent": "komen.web.id-verifier/1.0" },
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
    if (!res || (res.status >= 300 && res.status < 400)) {
      return { ok: false, reason: "unreachable", error: "Terlalu banyak pengalihan (redirect) pada halaman tersebut." };
    }
    if (!res.ok) {
      return { ok: false, reason: "http_error", error: "Halaman merespons HTTP " + res.status + ". Pastikan URL dapat diakses publik." };
    }
    const text = (await res.text()).slice(0, 524288);
    const escaped = verifyCode.replace(/[-/\\\\^$*+?.()|[\\]{}]/g, "\\\\$&");
    const attrRe = new RegExp("data-verify\\\\s*=\\\\s*[\\"']?" + escaped + "[\\"']?", "i");
    const metaRe = new RegExp("<meta[^>]*komen-verify[^>]*content\\\\s*=\\\\s*[\\"']?" + escaped + "[\\"']?[^>]*>", "i");
    const metaRevRe = new RegExp("<meta[^>]*content\\\\s*=\\\\s*[\\"']?" + escaped + "[\\"']?[^>]*komen-verify[^>]*>", "i");
    if (attrRe.test(text) || metaRe.test(text) || metaRevRe.test(text)) {
      return { ok: true };
    }
    const widgetFound = /id\\s*=\\s*["']?komen-thread["']?/i.test(text) || /komen\\.web\\.id\\/embed\\.js/i.test(text);
    if (widgetFound) {
      return {
        ok: false,
        reason: "verify_code_missing",
        widgetFound: true,
        error: "Widget komen.web.id terdeteksi di halaman ini, tetapi kode kepemilikan domain belum terbaca di HTML awal.",
      };
    }
    return {
      ok: false,
      reason: "widget_not_found",
      widgetFound: false,
      error: "Widget komen.web.id belum terbaca di URL ini. Pastikan URL mengarah ke halaman yang sudah dipasang widget.",
    };
  } catch (_e) {
    return { ok: false, reason: "unreachable", error: "Halaman tidak dapat diakses. Periksa kembali alamat URL Anda." };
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
  const cleaned = String(rawSlug || "/").replace(/[\\r\\n\\t]+/g, "").trim();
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
    return dt.toLocaleDateString(lang === "en" ? "en-US" : "id-ID", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" });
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
    const right = likes > 0
      ? '<span class="quote-love">&hearts; ' + likes.toLocaleString(locale) + "</span>"
      : '<span class="quote-date">' + escapeHtml(formatPreviewShortDate(q.created_at, lang)) + "</span>";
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

function getTrustHTML(slug, origin) {
  const safeOrigin = String(origin || "").replace(/\\/+$/, "");
  const map = {
    tentang: ${tentangHtmlLiteral},
    kontak: ${kontakHtmlLiteral},
    privasi: ${privasiHtmlLiteral},
    ketentuan: ${ketentuanHtmlLiteral},
    disclaimer: ${disclaimerHtmlLiteral},
    "ide-kreatif": ${ideKreatifHtmlLiteral},
  };
  const tpl = map[slug] || map.tentang;
  return tpl.split("https://komen.web.id").join(safeOrigin);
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
