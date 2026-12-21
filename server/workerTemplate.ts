import { getEmbedScript } from './embedScript.ts';
import { getEmbedFrameTemplate } from './embedFramePage.ts';
import { getWorkerAdminHTML, getWorkerLandingHTML } from './workerPages.ts';

export function getCloudflareWorkerSource(): string {
  const sampleEmbedLiteral = JSON.stringify(getEmbedScript('https://komen.web.id'));
  const embedFrameTemplateLiteral = JSON.stringify(getEmbedFrameTemplate());
  const landingHtmlLiteral = JSON.stringify(getWorkerLandingHTML('https://komen.web.id'));
  const adminHtmlLiteral = JSON.stringify(getWorkerAdminHTML());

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
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
    )\`),
    env.DB.prepare(\`CREATE INDEX IF NOT EXISTS idx_domain_slug_status ON comments(domain, page_slug, status)\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS domains (
      domain TEXT PRIMARY KEY,
      label TEXT DEFAULT '',
      default_lang TEXT DEFAULT 'auto',
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )\`),
    env.DB.prepare(\`CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )\`),
    env.DB.prepare(\`INSERT OR IGNORE INTO settings (key, value) VALUES ('enforce_whitelist', '0')\`)
  ]);
  schemaReady = true;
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
    .replace(/:\\d+$/, "");
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = request.headers.get("Origin") || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": origin,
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
        return new Response(getEmbedFrameHTML(config), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      }

      // 2. Public Landing Page (/)
      if ((path === "/" || path === "/index.html") && request.method === "GET") {
        return new Response(getLandingHTML(url.origin), {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "public, max-age=300",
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
            const ldHeaders = { ...corsHeaders, "Content-Type": "application/ld+json; charset=utf-8", "X-Cache-Status": "HIT" };
            if (linkHeader) ldHeaders["Link"] = linkHeader;
            return new Response(JSON.stringify(buildCommentsJsonLd(domain, slug, data.comments || [], pagination)), {
              status: 200,
              headers: ldHeaders,
            });
          }
          const headers = new Headers(cached.headers);
          Object.entries(corsHeaders).forEach(([k, v]) => headers.set(k, v));
          if (linkHeader) headers.set("Link", linkHeader);
          headers.set("X-Cache-Status", "HIT");
          return new Response(cached.body, { status: 200, headers });
        }

        const countsRow = await env.DB.prepare(
          \`SELECT COUNT(*) AS totalComments,
                  SUM(CASE WHEN parent_id IS NULL THEN 1 ELSE 0 END) AS totalRoots
           FROM comments
           WHERE domain = ? AND page_slug = ? AND status = 'approved'\`
        ).bind(domain, slug).first();

        const totalComments = Number((countsRow && countsRow.totalComments) || 0);
        const totalRoots = Number((countsRow && countsRow.totalRoots) || 0);
        const totalPages = Math.max(1, Math.ceil(totalRoots / limit));
        const offset = (page - 1) * limit;

        const rootsRes = await env.DB.prepare(
          \`SELECT id, parent_id, author_name, content, is_admin, created_at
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
            \`SELECT id, parent_id, author_name, content, is_admin, created_at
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

        const res = new Response(JSON.stringify({ comments: results, pagination }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=300",
          },
        });
        ctx.waitUntil(cache.put(cacheKey, res.clone()));

        if (wantsJsonLd) {
          const ldHeaders = { ...corsHeaders, "Content-Type": "application/ld+json; charset=utf-8", "X-Cache-Status": "MISS" };
          if (linkHeader) ldHeaders["Link"] = linkHeader;
          return new Response(JSON.stringify(buildCommentsJsonLd(domain, slug, results, pagination)), {
            status: 200,
            headers: ldHeaders,
          });
        }

        const finalHeaders = new Headers(res.headers);
        Object.entries(corsHeaders).forEach(([k, v]) => finalHeaders.set(k, v));
        if (linkHeader) finalHeaders.set("Link", linkHeader);
        finalHeaders.set("X-Cache-Status", "MISS");
        return new Response(res.body, { status: 200, headers: finalHeaders });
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
          sendTelegramAlert(env, alertPayload),
          sendResendAlert(env, alertPayload)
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
          const { results } = await env.DB.prepare("SELECT * FROM domains ORDER BY created_at DESC").all();
          const enforceWhitelist = await getWhitelistFlag(env);
          return jsonResponse({ domains: results, enforceWhitelist }, 200, corsHeaders);
        }

        if (path === "/api/admin/domains" && request.method === "POST") {
          const { domain, label, default_lang } = await request.json();
          const clean = normalizeDomain(domain);
          if (!clean || !clean.includes(".")) return jsonResponse({ error: "Invalid domain" }, 400, corsHeaders);
          await env.DB.prepare(
            "INSERT OR REPLACE INTO domains (domain, label, default_lang, is_active) VALUES (?, ?, ?, 1)"
          ).bind(clean, String(label || "").trim(), default_lang === "id" || default_lang === "en" ? default_lang : "auto").run();
          return jsonResponse({ success: true, domain: clean }, 201, corsHeaders);
        }

        if (path.startsWith("/api/admin/domains/") && request.method === "PATCH") {
          const dom = normalizeDomain(decodeURIComponent(path.replace("/api/admin/domains/", "")));
          const body = await request.json();
          if (typeof body.is_active === "boolean") {
            await env.DB.prepare("UPDATE domains SET is_active = ? WHERE domain = ?").bind(body.is_active ? 1 : 0, dom).run();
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

function getEmbedScript(apiBase) {
  return (${sampleEmbedLiteral})
    .replace("https://komen.web.id", String(apiBase || "").replace(/\\/+$/, ""));
}

function getEmbedFrameHTML(config) {
  const safeJson = JSON.stringify(config).replace(/</g, "\\\\u003c");
  return (${embedFrameTemplateLiteral}).replace("__KOMEN_CONFIG_JSON__", safeJson);
}

function getLandingHTML(origin) {
  return (${landingHtmlLiteral}).split("https://komen.web.id").join(String(origin || "").replace(/\\/+$/, ""));
}

function getAdminHTML() {
  return ${adminHtmlLiteral};
}
`;
}
