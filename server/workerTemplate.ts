import { getEmbedScript } from './embedScript.ts';

export function getCloudflareWorkerSource(): string {
  const sampleEmbedBody = getEmbedScript('https://komen.web.id', '');
  const escapedEmbed = sampleEmbedBody
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${');

  return `// komen.web.id — Production Cloudflare Worker + D1
// Features:
// - Auto-bootstraps D1 schema (comments, domains, settings)
// - Multi-tenant domain whitelist toggle
// - Bilingual ID/EN embed widget (/embed.js) with 1-level nested replies
// - Edge Cache + instant cache purge on Approve / Delete / Reply
// - Cloudflare Turnstile (interaction-only) + Honeypot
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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = request.headers.get("Origin") || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      await ensureSchema(env);

      // 1. Embed Widget JS
      if (path === "/embed.js" && request.method === "GET") {
        const script = getEmbedScript(url.origin, env.TURNSTILE_SITE_KEY || "");
        return new Response(script, {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 2. Get Approved Comments (with Edge Cache)
      if (path === "/api/comments" && request.method === "GET") {
        const domain = (url.searchParams.get("domain") || "").trim().toLowerCase();
        const slug = (url.searchParams.get("slug") || "").trim();
        if (!domain || !slug) {
          return jsonResponse({ error: "Missing domain or slug" }, 400, corsHeaders);
        }

        if (!(await isDomainAllowed(env, domain))) {
          return jsonResponse({ error: "Domain not whitelisted" }, 403, corsHeaders);
        }

        const cache = caches.default;
        const cacheKey = getCacheKey(url.origin, domain, slug);
        const cached = await cache.match(cacheKey);
        if (cached) {
          const headers = new Headers(cached.headers);
          Object.entries(corsHeaders).forEach(([k, v]) => headers.set(k, v));
          headers.set("X-Cache-Status", "HIT");
          return new Response(cached.body, { status: 200, headers });
        }

        const { results } = await env.DB.prepare(
          \`SELECT id, parent_id, author_name, content, is_admin, created_at
           FROM comments
           WHERE domain = ? AND page_slug = ? AND status = 'approved'
           ORDER BY created_at ASC\`
        ).bind(domain, slug).all();

        const res = new Response(JSON.stringify({ comments: results }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=3600",
          },
        });
        ctx.waitUntil(cache.put(cacheKey, res.clone()));

        const finalHeaders = new Headers(res.headers);
        Object.entries(corsHeaders).forEach(([k, v]) => finalHeaders.set(k, v));
        finalHeaders.set("X-Cache-Status", "MISS");
        return new Response(res.body, { status: 200, headers: finalHeaders });
      }

      // 3. Submit Comment
      if (path === "/api/comments" && request.method === "POST") {
        const body = await request.json();
        const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang } = body;
        const isEn = lang === "en";

        if (honeypot) {
          return jsonResponse({ success: true, message: isEn ? "Moderated" : "Terkirim." }, 200, corsHeaders);
        }

        const cleanDomain = String(domain || "").trim().toLowerCase();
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

        // Enforce 1-level nesting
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
        const alertPayload = { id: newId, domain: cleanDomain, slug: cleanSlug, name: cleanName, content: cleanContent, lang: isEn ? "EN" : "ID" };

        ctx.waitUntil(Promise.all([
          sendTelegramAlert(env, alertPayload),
          sendResendAlert(env, alertPayload)
        ]));

        return jsonResponse({
          success: true,
          message: isEn ? "Comment submitted and awaiting moderation." : "Komentar terkirim dan menunggu moderasi."
        }, 201, corsHeaders);
      }

      // 4. Telegram Webhook (1-Click Approve / Delete)
      if (env.ADMIN_SECRET && path === \`/api/telegram-webhook/\${env.ADMIN_SECRET}\` && request.method === "POST") {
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

      // 5. Admin API
      if (path.startsWith("/api/admin")) {
        const auth = request.headers.get("Authorization");
        if (!env.ADMIN_SECRET || auth !== \`Bearer \${env.ADMIN_SECRET}\`) {
          return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
        }

        if (path === "/api/admin/list" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT * FROM comments ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 200"
          ).all();
          return jsonResponse({ comments: results }, 200, corsHeaders);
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

        if (path === "/api/admin/domains" && request.method === "GET") {
          const { results } = await env.DB.prepare("SELECT * FROM domains ORDER BY created_at DESC").all();
          return jsonResponse({ domains: results }, 200, corsHeaders);
        }

        if (path === "/api/admin/domains" && request.method === "POST") {
          const { domain, label, default_lang } = await request.json();
          const clean = String(domain || "").trim().toLowerCase().replace(/^https?:\\/\\//, "").replace(/\\/.*$/, "");
          if (!clean) return jsonResponse({ error: "Invalid domain" }, 400, corsHeaders);
          await env.DB.prepare(
            "INSERT OR REPLACE INTO domains (domain, label, default_lang, is_active) VALUES (?, ?, ?, 1)"
          ).bind(clean, String(label || ""), default_lang || "auto").run();
          return jsonResponse({ success: true, domain: clean }, 201, corsHeaders);
        }

        if (path.startsWith("/api/admin/domains/") && request.method === "DELETE") {
          const dom = decodeURIComponent(path.replace("/api/admin/domains/", "")).toLowerCase();
          await env.DB.prepare("DELETE FROM domains WHERE domain = ?").bind(dom).run();
          return jsonResponse({ success: true }, 200, corsHeaders);
        }
      }

      return new Response("komen.web.id Comment Engine Active (ID/EN + Edge Cache)", { status: 200 });
    } catch (err) {
      return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
  }
};

async function isDomainAllowed(env, domain) {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'enforce_whitelist'").first();
  if (!row || row.value !== "1") return true;
  const match = await env.DB.prepare("SELECT is_active FROM domains WHERE domain = ? AND is_active = 1").bind(domain).first();
  return !!match;
}

function getCacheKey(origin, domain, slug) {
  return new Request(\`\${origin}/api/comments?domain=\${encodeURIComponent(domain)}&slug=\${encodeURIComponent(slug)}\`);
}

async function purgeCommentCache(origin, domain, slug) {
  if (!domain || !slug) return;
  await caches.default.delete(getCacheKey(origin, domain, slug));
}

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

async function sendTelegramAlert(env, comment) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const text = \`💬 Komentar Baru (#\${comment.id}) [\${comment.lang}]\\n🌐 Domain: \${comment.domain}\\n📄 Halaman: \${comment.slug}\\n👤 Nama: \${comment.name}\\n\\n"\${comment.content}"\`;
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

function getEmbedScript(apiBase, turnstileSiteKey) {
  return \`${escapedEmbed}\`
    .replace("https://komen.web.id", apiBase)
    .replace("var siteKey = '';", \`var siteKey = '\${turnstileSiteKey || ""}';\`);
}
`;
}
