import { getEmbedScript } from './embedScript.ts';
import { getEmbedFrameTemplate } from './embedFramePage.ts';
import { getWorkerAdminHTML, getWorkerLandingTemplate, getPublicUsersTemplate } from './workerPages.ts';
import { getOwnerManageHTML } from './ownerPage.ts';
import { getServiceWorkerScript, getWebPushRuntimeSnippet } from './webPush.ts';

export function getCloudflareWorkerSource(): string {
  const sampleEmbedLiteral = JSON.stringify(getEmbedScript('https://komen.web.id'));
  const embedFrameTemplateLiteral = JSON.stringify(getEmbedFrameTemplate());
  const landingHtmlLiteral = JSON.stringify(getWorkerLandingTemplate('https://komen.web.id'));
  const publicUsersTemplateLiteral = JSON.stringify(getPublicUsersTemplate());
  const adminHtmlLiteral = JSON.stringify(getWorkerAdminHTML());
  const ownerHtmlLiteral = JSON.stringify(getOwnerManageHTML());
  const swScriptLiteral = JSON.stringify(getServiceWorkerScript());
  const webPushRuntime = getWebPushRuntimeSnippet();

  return `// komen.web.id — Production Cloudflare Worker + D1
// Includes:
// - Landing page at GET /
// - Protected Admin Dashboard at GET /admin (Moderation + Domain Whitelist GUI)
// - Auto-bootstraps D1 schema (comments, domains, settings)
// - Bilingual ID/EN embed widget (/embed.js) with lazy Turnstile & SPA cleanup
// - Edge Cache + instant cache purge on Approve / Delete / Reply
// - Telegram Bot 1-click inline moderation + Resend email fallback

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
      // 0. Health check
      if (path === "/health" && request.method === "GET") {
        return jsonResponse({ ok: true, service: "komen.web.id" }, 200, corsHeaders);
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

      // 2. Public Landing Page (/) with paginated TOP 100 URL + 5 best/latest comments & TOP DOMAIN
      if ((path === "/" || path === "/index.html") && request.method === "GET") {
        const rawTopPage = parseInt(String(url.searchParams.get("top_page") || "1"), 10);
        const perPage = 10;
        const reqPage = Number.isFinite(rawTopPage) && rawTopPage > 0 ? Math.min(10, rawTopPage) : 1;
        let topUrls = [];
        let topDomains = [];
        let totalUrls = 0;
        let maxCount = 1;
        let activePage = reqPage;
        try {
          await ensureSchema(env);
          const [metaRes, domRes] = await Promise.all([
            env.DB.prepare(
              "SELECT COUNT(*) AS total_urls, COALESCE(MAX(cnt), 1) AS max_cnt FROM (" +
              "  SELECT COUNT(*) AS cnt FROM comments c INNER JOIN domains d ON d.domain = c.domain " +
              "  WHERE c.status = 'approved' AND d.show_public = 1 AND d.is_active = 1 " +
              "  GROUP BY c.domain, c.page_slug ORDER BY cnt DESC LIMIT 100" +
              ")"
            ).first(),
            env.DB.prepare(
              "SELECT c.domain, COALESCE(d.label, '') AS label, COUNT(*) AS comment_count, COUNT(DISTINCT c.page_slug) AS page_count " +
              "FROM comments c INNER JOIN domains d ON d.domain = c.domain " +
              "WHERE c.status = 'approved' AND d.show_public = 1 AND d.is_active = 1 " +
              "GROUP BY c.domain " +
              "ORDER BY comment_count DESC, page_count DESC LIMIT 6"
            ).all(),
          ]);
          totalUrls = Math.min(100, Number((metaRes && metaRes.total_urls) || 0));
          maxCount = Math.max(1, Number((metaRes && metaRes.max_cnt) || 1));
          const totalPages = Math.max(1, Math.ceil(totalUrls / perPage));
          activePage = Math.max(1, Math.min(totalPages, reqPage));
          const offset = (activePage - 1) * perPage;

          const urlRes = await env.DB.prepare(
            "SELECT c.domain, c.page_slug, COUNT(*) AS comment_count, MAX(c.created_at) AS last_comment_at " +
            "FROM comments c INNER JOIN domains d ON d.domain = c.domain " +
            "WHERE c.status = 'approved' AND d.show_public = 1 AND d.is_active = 1 " +
            "GROUP BY c.domain, c.page_slug " +
            "ORDER BY comment_count DESC, last_comment_at DESC LIMIT ? OFFSET ?"
          ).bind(perPage, offset).all();

          const rawUrls = (urlRes && urlRes.results ? urlRes.results : []).filter((u) => isTrackableDomain(u.domain));
          topUrls = await Promise.all(rawUrls.map(async (u) => {
            try {
              const cRes = await env.DB.prepare(
                "SELECT id, author_name, content, COALESCE(likes_count, 0) AS likes_count, is_admin, created_at " +
                "FROM comments WHERE domain = ? AND page_slug = ? AND status = 'approved' " +
                "ORDER BY COALESCE(likes_count, 0) DESC, created_at DESC LIMIT 5"
              ).bind(u.domain, u.page_slug).all();
              return { ...u, top_comments: cRes && cRes.results ? cRes.results : [] };
            } catch (_ce) {
              return { ...u, top_comments: [] };
            }
          }));
          topDomains = (domRes && domRes.results ? domRes.results : []).filter((d) => isTrackableDomain(d.domain));
        } catch (_e) {
          topUrls = [];
          topDomains = [];
        }
        return new Response(getLandingHTML(url.origin, { topUrls, topDomains, page: activePage, perPage, totalUrls, maxCount }), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=120",
          },
        });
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

      // 3. Built-in Admin Dashboard (/admin)
      if ((path === "/admin" || path === "/admin/") && request.method === "GET") {
        return new Response(getAdminHTML(), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Frame-Options": "DENY",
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
            ? "Comment submitted and awaiting approval by the site owner via Telegram."
            : "Komentar terkirim dan menunggu persetujuan pemilik situs via Telegram."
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

function formatPreviewShortDate(raw) {
  if (!raw) return "";
  try {
    const s = String(raw);
    const iso = /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(" ", "T") + "Z";
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return "";
    return dt.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  } catch (_e) {
    return "";
  }
}

function renderLeaderboardHTML(board) {
  const data = board || {};
  const perPage = Math.max(1, Math.min(20, Number(data.perPage) || 10));
  const totalUrls = Math.min(100, Number(data.totalUrls != null ? data.totalUrls : (data.topUrls || []).length) || 0);
  const totalPages = Math.max(1, Math.ceil(totalUrls / perPage));
  const page = Math.max(1, Math.min(totalPages, Number(data.page) || 1));
  const startRank = (page - 1) * perPage;

  const safeUrls = (data.topUrls || []).filter((u) => isTrackableDomain(u.domain) && Number(u.comment_count) > 0).slice(0, perPage);
  const safeDoms = (data.topDomains || []).filter((d) => isTrackableDomain(d.domain) && Number(d.comment_count) > 0).slice(0, 6);
  const maxUrl = Math.max(1, Number(data.maxCount) || safeUrls.reduce((m, u) => Math.max(m, Number(u.comment_count) || 0), 1));
  const maxDom = safeDoms.reduce((m, d) => Math.max(m, Number(d.comment_count) || 0), 1);

  const pagerHtml = totalPages > 1
    ? '<nav class="top-pager" id="top-url-pagination" aria-label="Paginasi TOP URL">' +
        '<div class="pager-row">' +
          '<a class="pager-btn' + (page <= 1 ? ' disabled' : '') + '" href="/?top_page=' + Math.max(1, page - 1) + '#top-url">&larr; Sebelumnya</a>' +
          Array.from({ length: totalPages }, (_, i) => i + 1).map((p) =>
            '<a class="pager-btn' + (p === page ? ' active' : '') + '" href="/?top_page=' + p + '#top-url"' + (p === page ? ' aria-current="page"' : '') + '>' + p + '</a>'
          ).join("") +
          '<a class="pager-btn' + (page >= totalPages ? ' disabled' : '') + '" href="/?top_page=' + Math.min(totalPages, page + 1) + '#top-url">Berikutnya &rarr;</a>' +
        '</div>' +
        '<div class="pager-meta">Halaman ' + page + ' dari ' + totalPages + ' &bull; Menampilkan ' + (startRank + 1) + '&ndash;' + Math.min(totalUrls, startRank + safeUrls.length) + ' dari ' + totalUrls + ' URL teratas (maks. 100)</div>' +
      '</nav>'
    : totalUrls > 0
      ? '<div class="pager-meta" style="margin:12px 0 26px;">Menampilkan ' + safeUrls.length + ' dari ' + totalUrls + ' URL teratas (maks. 100)</div>'
      : '';

  const urlBlock = safeUrls.length
    ? '<ul class="url-cards">' + safeUrls.map((u, idx) => {
        const rank = startRank + idx + 1;
        const dom = escapeHtml(normalizeDomain(u.domain));
        const slug = sanitizeSafeSlug(u.page_slug);
        const safeSlug = escapeHtml(slug);
        const count = Number(u.comment_count) || 0;
        const pct = Math.max(6, Math.round((count / maxUrl) * 100));
        const rankCls = rank === 1 ? "top1" : rank === 2 ? "top2" : rank === 3 ? "top3" : "";

        const comments = (u.top_comments || []).slice(0, 5);
        const hasLoved = comments.some((c) => (Number(c.likes_count) || 0) > 0);
        const snipTitle = hasLoved ? "5 Komentar Terbaik" : "5 Komentar Terkini";
        const snipSub = hasLoved ? "Diurutkan dari love terbanyak" : "Terbaru disetujui";

        const snipsHtml = comments.length
          ? '<div class="url-snippets">' +
              '<div class="snip-head"><span>' + snipTitle + '</span><span style="font-weight:500;text-transform:none;letter-spacing:0;">' + snipSub + '</span></div>' +
              '<ul class="snip-list">' + comments.map((c) => {
                const author = escapeHtml(String(c.author_name || "Tamu").trim() || "Tamu");
                const rawTxt = String(c.content || "").replace(/\\s+/g, " ").trim();
                const shortTxt = rawTxt.length > 180 ? rawTxt.slice(0, 180) + "…" : rawTxt;
                const safeTxt = escapeHtml(shortTxt);
                const likes = Math.max(0, Number(c.likes_count) || 0);
                const rightBadge = likes > 0
                  ? '<span class="snip-love" title="' + likes + ' love">&hearts; ' + likes.toLocaleString("id-ID") + '</span>'
                  : '<span class="snip-date">' + escapeHtml(formatPreviewShortDate(c.created_at)) + '</span>';
                return '<li class="snip-item">' +
                  '<div class="snip-meta">' +
                    '<span class="snip-author-wrap"><span class="snip-author">' + author + '</span>' + (c.is_admin ? '<span class="snip-admin">Admin</span>' : '') + '</span>' +
                    rightBadge +
                  '</div>' +
                  '<div class="snip-text">' + safeTxt + '</div>' +
                '</li>';
              }).join("") + '</ul>' +
            '</div>'
          : '';

        return '<li class="url-card">' +
          '<a class="url-row" href="https://' + dom + safeSlug + '" target="_blank" rel="nofollow noreferrer">' +
            '<span class="rank-num ' + rankCls + '">' + rank + '</span>' +
            '<div class="url-info">' +
              '<div class="url-domain">' + dom + '</div>' +
              '<div class="url-path" title="' + dom + safeSlug + '">' + safeSlug + '</div>' +
              '<div class="url-bar-track"><div class="url-bar-fill" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<div class="url-stat"><div class="url-count">' + count.toLocaleString("id-ID") + '</div><div class="url-count-label">komentar</div></div>' +
          '</a>' +
          snipsHtml +
        '</li>';
      }).join("") + '</ul>' + pagerHtml
    : '<div class="board-empty" style="margin-bottom:24px;">Belum ada artikel publik yang memiliki komentar disetujui. Pasang widget di bawah untuk mulai masuk peringkat.</div>';

  const domBlock = safeDoms.length
    ? '<ul class="dom-grid">' + safeDoms.map((d, idx) => {
        const dom = escapeHtml(normalizeDomain(d.domain));
        const lbl = d.label ? escapeHtml(String(d.label).trim()) : "Situs pengguna aktif komen.web.id";
        const count = Number(d.comment_count) || 0;
        const pages = Number(d.page_count) || 0;
        const pct = Math.max(10, Math.round((count / maxDom) * 100));
        const rankCls = idx === 0 ? "top1" : idx === 1 ? "top2" : idx === 2 ? "top3" : "";
        const pageMeta = pages > 0 ? pages.toLocaleString("id-ID") + " halaman aktif" : "Aktif";
        return '<li><a class="dom-card" href="https://' + dom + '" target="_blank" rel="nofollow noreferrer">' +
          '<div class="dom-top">' +
            '<span class="rank-num ' + rankCls + '">' + (idx + 1) + '</span>' +
            '<div class="dom-total">' + count.toLocaleString("id-ID") + ' <span>komentar</span></div>' +
          '</div>' +
          '<div class="dom-name" title="' + dom + '">' + dom + '</div>' +
          '<div class="dom-label">' + lbl + '</div>' +
          '<div class="url-bar-track" style="margin-top:2px;"><div class="url-bar-fill" style="width:' + pct + '%"></div></div>' +
          '<div class="dom-meta"><span>' + pageMeta + '</span><span>Kunjungi &rarr;</span></div>' +
        '</a></li>';
      }).join("") + '</ul>'
    : '<div class="board-empty">Belum ada domain publik pada agregat komentar saat ini.</div>';

  return '<section class="board-section" id="top-url" style="scroll-margin-top:82px;" aria-label="Peringkat Diskusi Teramai">' +
    '<div class="board-head">' +
      '<div><h2>TOP 100 URL Paling Ramai Dikomentari</h2><p>Halaman artikel dengan komentar disetujui terbanyak beserta 5 komentar terbaik (love terbanyak) atau 5 terkini.</p></div>' +
      '<a class="board-link" href="/pengguna">Semua situs pengguna &rarr;</a>' +
    '</div>' +
    urlBlock +
    '<div class="board-head" style="margin-top:6px;">' +
      '<div><h2>TOP Domain</h2><p>Akumulasi komentar disetujui terbesar dari seluruh halaman di masing-masing domain.</p></div>' +
    '</div>' +
    domBlock +
    '<p class="board-note">Hanya menampilkan domain aktif yang disetujui tampil publik oleh admin.</p>' +
  '</section>';
}

function getLandingHTML(origin, board) {
  const base = (${landingHtmlLiteral}).split("https://komen.web.id").join(String(origin || "").replace(/\\/+$/, ""));
  return base.replace("__KOMEN_LEADERBOARD__", renderLeaderboardHTML(board));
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
