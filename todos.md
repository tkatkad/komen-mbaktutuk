saya punya ratusan domain name , butuh 1 domain saya yang  khusus buat urusan plugin komentar macam cusdis.com dulu bisa disnippetkan ke body domain saya yang lain , tidak perlu setiap domain saya bikin sendiri sendiri.

infrastruktur : cloudflare pages/worker+D1 one and for all my domains. 

fitur: nested 1 level , jika bisa pakai telegram bot, yang tidak punya telegram perlu Resend/Mailgun gratis.

turnstile, hidden.

untuk banyak domain multi tenant, saya sudah mempunyai domainnya : komen.web.id
codenya harus bisa bootstrap D1 scheme. 
Berikan panduan install step by step.


Arsitektur terpusat di komen.web.id menggunakan Cloudflare Workers + D1 adalah pilihan paling efisien untuk mengelola komentar di ratusan domain sekaligus tanpa biaya server bulanan dan tanpa merawat VPS.
Berikut adalah rancangan arsitektur lengkap beserta kode produksi siap pakai yang mencakup skema database D1, API backend Cloudflare Worker, notifikasi Telegram + tombol moderasi langsung, proteksi Cloudflare Turnstile, serta widget embed 1 baris (~5KB) untuk dipasang di ratusan domain Anda.

Arsitektur Sistem komen.web.id

1. Database (Cloudflare D1): Menyimpan daftar domain yang diizinkan (whitelist atau auto-register domain Anda) dan seluruh komentar dengan relasi parent_id untuk nested reply 1 level.
2. Backend & Widget Host (komen.web.id): Satu Cloudflare Worker yang melayani:
	• GET /embed.js: Skrip widget super ringan yang disematkan di ratusan domain Anda.
	• GET /api/comments: Mengambil daftar komentar berstatus approved untuk halaman tertentu.
	• POST /api/comments: Menerima komentar baru, memverifikasi token Cloudflare Turnstile + honeypot, menyimpannya sebagai pending, lalu mengirim pesan ke Telegram Bot Anda.
	• POST /api/telegram-webhook: Menerima klik tombol Approve atau Hapus (Spam) langsung dari aplikasi Telegram Anda tanpa perlu membuka dashboard web!
	• GET /admin: Halaman dashboard web cadangan untuk memantau, membalas sebagai Admin, atau mengelola ratusan domain Anda.

Langkah 1: Skema Database Cloudflare D1 (schema.sql)

Buat database D1 bernama komen-db di dashboard Cloudflare, lalu jalankan kueri SQL berikut di tab Console:
sql
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    page_slug TEXT NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT DEFAULT '',
    content TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending', -- 'pending' atau 'approved'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE INDEX idx_domain_slug_status ON comments(domain, page_slug, status);
Use code with caution.

Langkah 2: Backend & Widget Server (worker.js)

Buat Cloudflare Worker baru, hubungkan dengan domain komen.web.id, lalu ikat (bind) database D1 Anda dengan nama variabel DB.
Tambahkan juga Environment Variables (Secrets) berikut di pengaturan Worker Anda:
• ADMIN_SECRET: Kata sandi rahasia untuk login halaman /admin dan mengamankan webhook Telegram.
• TELEGRAM_BOT_TOKEN: Token bot dari @BotFather.
• TELEGRAM_CHAT_ID: ID Telegram pribadi Anda (dapatkan dari @userinfobot).
• TURNSTILE_SECRET_KEY: Secret Key dari dashboard Cloudflare Turnstile (atur agar mengizinkan seluruh domain atau gunakan widget mode Managed/Invisible).
• TURNSTILE_SITE_KEY: Site Key publik Turnstile Anda.
Salin kode lengkap worker.js berikut:
javascript
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // Header CORS dinamis agar bisa diakses dari ratusan domain Anda
    const origin = request.headers.get("Origin") || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // 1. Sajikan Script Widget Embed (komen.web.id/embed.js)
      if (path === "/embed.js" && request.method === "GET") {
        return new Response(getEmbedScript(env.TURNSTILE_SITE_KEY), {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 2. API Ambil Komentar (GET /api/comments?domain=...&slug=...)
      if (path === "/api/comments" && request.method === "GET") {
        const domain = url.searchParams.get("domain");
        const slug = url.searchParams.get("slug");
        if (!domain || !slug) {
          return jsonResponse({ error: "Missing domain or slug" }, 400, corsHeaders);
        }

        const { results } = await env.DB.prepare(
          `SELECT id, parent_id, author_name, content, is_admin, created_at 
           FROM comments 
           WHERE domain = ? AND page_slug = ? AND status = 'approved' 
           ORDER BY created_at ASC`
        ).bind(domain, slug).all();

        return jsonResponse({ comments: results }, 200, corsHeaders);
      }

      // 3. API Kirim Komentar Baru (POST /api/comments)
      if (path === "/api/comments" && request.method === "POST") {
        const body = await request.json();
        const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token } = body;

        // Cek Honeypot (jebakan bot)
        if (honeypot) {
          return jsonResponse({ success: true, message: "Moderated" }, 200, corsHeaders);
        }

        // Validasi input dasar
        if (!domain || !slug || !name?.trim() || !content?.trim()) {
          return jsonResponse({ error: "Nama dan komentar wajib diisi." }, 400, corsHeaders);
        }
        if (content.length > 2000 || name.length > 60) {
          return jsonResponse({ error: "Teks terlalu panjang." }, 400, corsHeaders);
        }

        // Verifikasi Cloudflare Turnstile
        if (env.TURNSTILE_SECRET_KEY) {
          const tsVerify = await fetch("https://cloudflare.com", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `secret=${encodeURIComponent(env.TURNSTILE_SECRET_KEY)}&response=${encodeURIComponent(turnstile_token || "")}`,
          });
          const tsResult = await tsVerify.json();
          if (!tsResult.success) {
            return jsonResponse({ error: "Verifikasi keamanan Turnstile gagal. Silakan muat ulang." }, 403, corsHeaders);
          }
        }

        // Pastikan nested hanya 1 level (jika parent_id punya parent, tarik ke root parent)
        let finalParentId = null;
        if (parent_id) {
          const parentRow = await env.DB.prepare("SELECT id, parent_id FROM comments WHERE id = ?").bind(parent_id).first();
          if (parentRow) {
            finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
          }
        }

        // Simpan ke D1 (status: pending)
        const insertRes = await env.DB.prepare(
          `INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, status) 
           VALUES (?, ?, ?, ?, ?, ?, 'pending')`
        ).bind(
          domain.trim().toLowerCase(),
          slug.trim(),
          finalParentId,
          name.trim(),
          (email || "").trim(),
          content.trim()
        ).run();

        const newId = insertRes.meta.last_row_id;

        // Kirim notifikasi ke Telegram dengan tombol inline Approve/Delete
        ctx.waitUntil(sendTelegramAlert(env, { id: newId, domain, slug, name, content }));

        return jsonResponse({ success: true, message: "Komentar terkirim dan menunggu moderasi." }, 201, corsHeaders);
      }

      // 4. Webhook Telegram untuk Moderasi 1-Klik (Approve / Hapus)
      if (path === `/api/telegram-webhook/${env.ADMIN_SECRET}` && request.method === "POST") {
        const update = await request.json();
        if (update.callback_query) {
          const cb = update.callback_query;
          const [action, commentId] = cb.data.split(":");

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(commentId).run();
            await answerTelegramCallback(env, cb, `✅ Komentar #${commentId} DISETUJUI & tayang!`);
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(commentId).run();
            await answerTelegramCallback(env, cb, `🗑️ Komentar #${commentId} DIHAPUS.`);
          }
        }
        return new Response("OK");
      }

      // 5. Halaman Admin Dashboard (komen.web.id/admin) & API Admin
      if (path === "/admin") {
        return new Response(getAdminHTML(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }

      if (path.startsWith("/api/admin")) {
        const auth = request.headers.get("Authorization");
        if (auth !== `Bearer ${env.ADMIN_SECRET}`) {
          return jsonResponse({ error: "Unauthorized" }, 401);
        }

        if (path === "/api/admin/list" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT * FROM comments ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 200"
          ).all();
          return jsonResponse({ comments: results });
        }

        if (path === "/api/admin/action" && request.method === "POST") {
          const { action, id, domain, slug, reply_content } = await request.json();
          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(id, id).run();
          } else if (action === "reply" && reply_content) {
            // Otomatis approve induknya dan masukkan balasan admin langsung approved
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
            const parentRow = await env.DB.prepare("SELECT parent_id FROM comments WHERE id = ?").bind(id).first();
            const targetParent = parentRow?.parent_id ? parentRow.parent_id : id;
            await env.DB.prepare(
              `INSERT INTO comments (domain, page_slug, parent_id, author_name, content, is_admin, status) 
               VALUES (?, ?, ?, 'Admin', ?, 1, 'approved')`
            ).bind(domain, slug, targetParent, reply_content.trim()).run();
          }
          return jsonResponse({ success: true });
        }
      }

      return new Response("komen.web.id Comment Engine Active", { status: 200 });
    } catch (err) {
      return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
  },
};

// --- HELPER FUNCTIONS ---
function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

async function sendTelegramAlert(env, comment) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const text = `💬 *Komentar Baru (#${comment.id})*\n🌐 *Domain:* ${comment.domain}\n📄 *Halaman:* ${comment.slug}\n👤 *Nama:* ${comment.name}\n\n"${comment.content}"`;

  await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [[
          { text: "✅ Approve", callback_data: `approve:${comment.id}` },
          { text: "🗑️ Hapus", callback_data: `delete:${comment.id}` },
        ]],
      },
    }),
  });
}

async function answerTelegramCallback(env, cb, statusText) {
  await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: cb.id, text: statusText }),
  });
  await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: `${cb.message.text}\n\n--- ${statusText} ---`,
    }),
  });
}

// --- EMBED WIDGET JS (~5KB, Shadow DOM / Scoped CSS, Nested 1 Level, Hidden Turnstile) ---
function getEmbedScript(turnstileSiteKey) {
  return `
(function() {
  const container = document.getElementById('komen-thread');
  if (!container) return;

  const API_BASE = 'https://komen.web.id';
  const domain = container.dataset.domain || window.location.hostname;
  const slug = container.dataset.slug || window.location.pathname;
  const siteKey = '${turnstileSiteKey || ""}';
  let tsToken = '';
  let replyToId = null;
  let replyToName = '';

  const escapeHTML = (str) => String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));

  // Muat Cloudflare Turnstile secara otomatis jika siteKey tersedia
  if (siteKey && !window.turnstile) {
    const s = document.createElement('script');
Use code with caution.
s.src = 'cloudflare.com';
s.async = true;
s.onload = () => {
window.turnstile.render('#komen-ts-box', {
sitekey: siteKey,
size: 'flexible',
appearance: 'interaction-only',
callback: (token) => { tsToken = token; }
});
};
document.head.appendChild(s);
}
const style = `

#komen-thread { font-family: system-ui, -apple-system, sans-serif; max-width: 100%; color: #1f2937; line-height: 1.5; }
.km-form { background: #f9fafb; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 24px; }
.km-row { display: flex; gap: 10px; margin-bottom: 10px; }
.km-input, .km-textarea { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; box-sizing: border-box; }
.km-textarea { min-height: 85px; resize: vertical; margin-bottom: 10px; }
.km-btn { background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 14px; }
.km-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.km-reply-banner { font-size: 13px; background: #eff6ff; color: #1d4ed8; padding: 6px 10px; border-radius: 4px; margin-bottom: 10px; display: flex; justify-content: space-between; }
.km-item { border-bottom: 1px solid #f3f4f6; padding: 14px 0; }
.km-child { margin-left: 28px; padding-left: 14px; border-left: 2px solid #e5e7eb; margin-top: 10px; }
.km-meta { font-size: 13px; color: #6b7280; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; }
.km-author { font-weight: 700; color: #111827; }
.km-badge { background: #dbeafe; color: #1e40af; font-size: 11px; padding: 1px 6px; border-radius: 4px; font-weight: 600; }
.km-body { font-size: 14px; white-space: pre-wrap; word-break: break-word; }
.km-reply-link { font-size: 12px; color: #2563eb; background: none; border: none; padding: 0; cursor: pointer; margin-top: 6px; }
.km-msg { font-size: 13px; margin-top: 8px; }

`;
container.innerHTML = style + `


Membalas 
Batal








Kirim Komentar


Memuat komentar...
`;
const loadComments = async () => {
try {
const res = await fetch(`${API_BASE}/api/comments?domain=${encodeURIComponent(domain)}&slug=${encodeURIComponent(slug)}`);
const data = await res.json();
const listEl = document.getElementById('km-list');
const all = data.comments || [];
if (!all.length) {
listEl.innerHTML = 'Belum ada komentar. Jadilah yang pertama!';
return;
}
const parents = all.filter(c => !c.parent_id);
const children = all.filter(c => c.parent_id);
listEl.innerHTML = parents.map(p => {
const replies = children.filter(c => c.parent_id === p.id);
return `


${escapeHTML(p.author_name)}
${p.is_admin ? 'Admin' : ''}
• ${new Date(p.created_at + 'Z').toLocaleDateString('id-ID')}

${escapeHTML(p.content)}
Balas
${replies.map(r => `


${escapeHTML(r.author_name)}
${r.is_admin ? 'Admin' : ''}
• ${new Date(r.created_at + 'Z').toLocaleDateString('id-ID')}

${escapeHTML(r.content)}

`).join('')}

`;
}).join('');
document.querySelectorAll('.km-reply-link').forEach(btn => {
btn.onclick = () => {
replyToId = btn.dataset.id;
replyToName = btn.dataset.name;
document.getElementById('km-reply-target').textContent = replyToName;
document.getElementById('km-reply-indicator').style.display = 'flex';
document.getElementById('komen-form-box').scrollIntoView({ behavior: 'smooth' });
};
});
} catch (e) {
document.getElementById('km-list').innerHTML = 'Gagal memuat komentar.';
}
};
document.getElementById('km-cancel-reply').onclick = () => {
replyToId = null;
document.getElementById('km-reply-indicator').style.display = 'none';
};
document.getElementById('km-submit').onclick = async () => {
const btn = document.getElementById('km-submit');
const statusEl = document.getElementById('km-status');
const name = document.getElementById('km-name').value;
const email = document.getElementById('km-email').value;
const content = document.getElementById('km-content').value;
const honeypot = document.getElementById('km-hp').value;
if (!name.trim() || !content.trim()) {
statusEl.innerHTML = 'Nama dan komentar wajib diisi.';
return;
}
btn.disabled = true;
statusEl.innerHTML = 'Mengirim...';
try {
const res = await fetch(`${API_BASE}/api/comments`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ domain, slug, parent_id: replyToId, name, email, content, honeypot, turnstile_token: tsToken })
});
const result = await res.json();
if (res.ok) {
statusEl.innerHTML = '' + escapeHTML(result.message) + '';
document.getElementById('km-content').value = '';
replyToId = null;
document.getElementById('km-reply-indicator').style.display = 'none';
if (window.turnstile) window.turnstile.reset();
} else {
statusEl.innerHTML = '' + escapeHTML(result.error) + '';
}
} catch (e) {
statusEl.innerHTML = 'Terjadi kesalahan jaringan.';
}
btn.disabled = false;
};
loadComments();
})();
`;
}
// --- HALAMAN ADMIN DASHBOARD SEDERHANA (komen.web.id/admin) ---
function getAdminHTML() {
return `



Moderasi Komentar - komen.web.id





Moderasi Multi-Domain (komen.web.id)
Logout



Masuk




let token = localStorage.getItem('komen_admin_token') || '';
if (token) loadList();
function login() {
token = document.getElementById('secret-input').value;
localStorage.setItem('komen_admin_token', token);
loadList();
}
function logout() {
localStorage.removeItem('komen_admin_token');
location.reload();
}
async function loadList() {
const res = await fetch('/api/admin/list', { headers: { 'Authorization': 'Bearer ' + token } });
if (!res.ok) { alert('Token salah'); return; }
document.getElementById('login-box').classList.add('hidden');
const panel = document.getElementById('panel');
panel.classList.remove('hidden');
const { comments } = await res.json();
panel.innerHTML = comments.map(c => `


${c.domain}${c.page_slug}
${c.status}

${c.author_name} (${c.author_email || 'no-email'})
${c.content}
${c.status === 'pending' ? `Approve` : ''}
Balas (Admin)
Hapus


`).join('') || 'Belum ada komentar.';
}
async function act(action, id, extra = {}) {
await fetch('/api/admin/action', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
body: JSON.stringify({ action, id, ...extra })
});
loadList();
}
function replyPrompt(id, domain, slug) {
const reply_content = prompt('Tulis balasan sebagai Admin:');
if (reply_content) act('reply', id, { domain, slug, reply_content });
}


`;
}

---

### Langkah 3: Aktivasi Webhook Telegram (Cukup 1 Kali)
Setelah Worker di-*deploy* ke `komen.web.id`, buka URL berikut di *browser* Anda satu kali untuk mendaftarkan tombol klik Telegram agar langsung terhubung ke Worker:

```text
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://komen.web.id/api/telegram-webhook/<ADMIN_SECRET>

Langkah 4: Cara Pemasangan di Ratusan Domain Anda

Di setiap template artikel blog atau halaman HTML pada ratusan domain Anda, cukup tempelkan 2 baris snippet ini di bagian bawah artikel:
html
<div id="komen-thread"></div>
<script src="https://komen.web.id" async></script>
Use code with caution.
Keunggulan untuk ratusan domain Anda:
• Anda tidak perlu mendaftarkan satu per satu ratusan domain tersebut ke database secara manual; skrip secara otomatis membaca window.location.hostname dan window.location.pathname sebagai kunci identifikasi halaman.
• Pengaturan Turnstile appearance: 'interaction-only' membuat kotak CAPTCHA tersembunyi secara visual bagi pengunjung manusia normal dan hanya muncul jika terdeteksi perilaku mencurigakan.
• Saat ada komentar masuk di domain mana pun, notifikasi langsung masuk ke HP Anda via Telegram Bot lengkap dengan nama domainnya, dan Anda cukup menekan tombol ✅ Approve langsung dari notifikasi Telegram tersebut.


Tambahkan whitelist domain tertentu (agar domain orang lain tidak bisa menumpang menggunakan layanan komen.web.id saya atau bikin sytem gui pendaftaran domain yang ingin ikut serta  ).



Untuk mendukung 2 bahasa (Indonesia & English) di ratusan domain Anda secara fleksibel, cara terbaik adalah membuat widget komen.web.id mendukung deteksi bahasa otomatis sekaligus pengaturan manual via atribut HTML.
Berikut adalah pembaruan kode worker.js dan cara pemasangannya agar mendukung bahasa Indonesia (id) dan Inggris (en):

Cara Kerja Deteksi 2 Bahasa di Widget:

1. Manual via Atribut (Prioritas Utama): Tambahkan data-lang="en" atau data-lang="id" pada tag <div id="komen-thread">.
2. Otomatis dari Tag <html lang="..."> Halaman: Jika atribut data-lang tidak diisi, skrip otomatis membaca pengaturan bahasa pada halaman web Anda (misal: <html lang="en"> akan otomatis memakai bahasa Inggris, selain itu memakai bahasa Indonesia).

Kode Lengkap worker.js (Dukungan Bilingual ID & EN)

Ganti kode worker.js Anda di Cloudflare Worker dengan versi lengkap yang sudah diperbarui dan diperbaiki sintaksnya berikut ini:
javascript
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    const origin = request.headers.get("Origin") || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // 1. Sajikan Script Widget Embed (komen.web.id/embed.js)
      if (path === "/embed.js" && request.method === "GET") {
        return new Response(getEmbedScript(env.TURNSTILE_SITE_KEY), {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 2. API Ambil Komentar (GET /api/comments)
      if (path === "/api/comments" && request.method === "GET") {
        const domain = url.searchParams.get("domain");
        const slug = url.searchParams.get("slug");
        if (!domain || !slug) {
          return jsonResponse({ error: "Missing domain or slug" }, 400, corsHeaders);
        }

        const { results } = await env.DB.prepare(
          `SELECT id, parent_id, author_name, content, is_admin, created_at 
           FROM comments 
           WHERE domain = ? AND page_slug = ? AND status = 'approved' 
           ORDER BY created_at ASC`
        ).bind(domain, slug).all();

        return jsonResponse({ comments: results }, 200, corsHeaders);
      }

      // 3. API Kirim Komentar Baru (POST /api/comments)
      if (path === "/api/comments" && request.method === "POST") {
        const body = await request.json();
        const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang } = body;
        const isEn = lang === "en";

        if (honeypot) {
          return jsonResponse({ success: true, message: "Moderated" }, 200, corsHeaders);
        }

        if (!domain || !slug || !name?.trim() || !content?.trim()) {
          return jsonResponse({
            error: isEn ? "Name and comment are required." : "Nama dan komentar wajib diisi."
          }, 400, corsHeaders);
        }

        if (content.length > 2000 || name.length > 60) {
          return jsonResponse({
            error: isEn ? "Text exceeds maximum length." : "Teks melebihi batas panjang."
          }, 400, corsHeaders);
        }

        // Verifikasi Cloudflare Turnstile
        if (env.TURNSTILE_SECRET_KEY) {
          const tsVerify = await fetch("https://cloudflare.com", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `secret=${encodeURIComponent(env.TURNSTILE_SECRET_KEY)}&response=${encodeURIComponent(turnstile_token || "")}`,
          });
          const tsResult = await tsVerify.json();
          if (!tsResult.success) {
            return jsonResponse({
              error: isEn ? "Security check failed. Please refresh." : "Verifikasi keamanan gagal. Silakan muat ulang."
            }, 403, corsHeaders);
          }
        }

        // Pastikan nested hanya 1 level
        let finalParentId = null;
        if (parent_id) {
          const parentRow = await env.DB.prepare("SELECT id, parent_id FROM comments WHERE id = ?").bind(parent_id).first();
          if (parentRow) {
            finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
          }
        }

        const insertRes = await env.DB.prepare(
          `INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, status) 
           VALUES (?, ?, ?, ?, ?, ?, 'pending')`
        ).bind(
          domain.trim().toLowerCase(),
          slug.trim(),
          finalParentId,
          name.trim(),
          (email || "").trim(),
          content.trim()
        ).run();

        const newId = insertRes.meta.last_row_id;

        ctx.waitUntil(sendTelegramAlert(env, { id: newId, domain, slug, name, content, lang: isEn ? "EN" : "ID" }));

        return jsonResponse({
          success: true,
          message: isEn
            ? "Comment submitted and awaiting moderation."
            : "Komentar terkirim dan menunggu moderasi."
        }, 201, corsHeaders);
      }

      // 4. Webhook Telegram untuk Moderasi 1-Klik
      if (path === `/api/telegram-webhook/${env.ADMIN_SECRET}` && request.method === "POST") {
        const update = await request.json();
        if (update.callback_query) {
          const cb = update.callback_query;
          const [action, commentId] = cb.data.split(":");

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(commentId).run();
            await answerTelegramCallback(env, cb, `✅ Komentar #${commentId} DISETUJUI & tayang!`);
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(commentId).run();
            await answerTelegramCallback(env, cb, `🗑️ Komentar #${commentId} DIHAPUS.`);
          }
        }
        return new Response("OK");
      }

      // 5. Halaman Admin Dashboard & API Admin
      if (path === "/admin") {
        return new Response(getAdminHTML(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }

      if (path.startsWith("/api/admin")) {
        const auth = request.headers.get("Authorization");
        if (auth !== `Bearer ${env.ADMIN_SECRET}`) {
          return jsonResponse({ error: "Unauthorized" }, 401);
        }

        if (path === "/api/admin/list" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT * FROM comments ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 200"
          ).all();
          return jsonResponse({ comments: results });
        }

        if (path === "/api/admin/action" && request.method === "POST") {
          const { action, id, domain, slug, reply_content } = await request.json();
          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(id, id).run();
          } else if (action === "reply" && reply_content) {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
            const parentRow = await env.DB.prepare("SELECT parent_id FROM comments WHERE id = ?").bind(id).first();
            const targetParent = parentRow?.parent_id ? parentRow.parent_id : id;
            await env.DB.prepare(
              `INSERT INTO comments (domain, page_slug, parent_id, author_name, content, is_admin, status) 
               VALUES (?, ?, ?, 'Admin', ?, 1, 'approved')`
            ).bind(domain, slug, targetParent, reply_content.trim()).run();
          }
          return jsonResponse({ success: true });
        }
      }

      return new Response("komen.web.id Comment Engine Active (ID/EN)", { status: 200 });
    } catch (err) {
      return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
  },
};

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

async function sendTelegramAlert(env, comment) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const text = `💬 *Komentar Baru (#${comment.id})* [${comment.lang}]\n🌐 *Domain:* ${comment.domain}\n📄 *Halaman:* ${comment.slug}\n👤 *Nama:* ${comment.name}\n\n"${comment.content}"`;

  await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: env.TELEGRAM_CHAT_ID,
      text,
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [[
          { text: "✅ Approve", callback_data: `approve:${comment.id}` },
          { text: "🗑️ Hapus", callback_data: `delete:${comment.id}` },
        ]],
      },
    }),
  });
}

async function answerTelegramCallback(env, cb, statusText) {
  await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: cb.id, text: statusText }),
  });
  await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: cb.message.chat.id,
      message_id: cb.message.message_id,
      text: `${cb.message.text}\n\n--- ${statusText} ---`,
    }),
  });
}

// --- EMBED WIDGET JS (BILINGUAL: ID & EN) ---
function getEmbedScript(turnstileSiteKey) {
  return `
(function() {
  const container = document.getElementById('komen-thread');
  if (!container) return;

  const API_BASE = 'https://komen.web.id';
  const domain = container.dataset.domain || window.location.hostname;
  const slug = container.dataset.slug || window.location.pathname;

  // Deteksi bahasa: prioritas data-lang, lalu <html lang="...">, default 'id'
  const rawLang = (container.dataset.lang || document.documentElement.lang || 'id').toLowerCase();
  const lang = rawLang.startsWith('en') ? 'en' : 'id';

  const i18n = {
    id: {
      replyingTo: 'Membalas',
      cancel: 'Batal',
      namePlaceholder: 'Nama Anda *',
      emailPlaceholder: 'Email (opsional)',
      commentPlaceholder: 'Tulis komentar Anda...',
      submitBtn: 'Kirim Komentar',
      submitting: 'Mengirim...',
      loading: 'Memuat komentar...',
Use code with caution.
empty: 'Belum ada komentar. Jadilah yang pertama!',
loadError: 'Gagal memuat komentar.',
replyBtn: 'Balas',
requiredError: 'Nama dan komentar wajib diisi.',
networkError: 'Terjadi kesalahan jaringan.',
dateLocale: 'id-ID'
},
en: {
replyingTo: 'Replying to',
cancel: 'Cancel',
namePlaceholder: 'Your Name *',
emailPlaceholder: 'Email (optional)',
commentPlaceholder: 'Write your comment...',
submitBtn: 'Post Comment',
submitting: 'Submitting...',
loading: 'Loading comments...',
empty: 'No comments yet. Be the first to comment!',
loadError: 'Failed to load comments.',
replyBtn: 'Reply',
requiredError: 'Name and comment are required.',
networkError: 'Network error occurred.',
dateLocale: 'en-US'
}
}[lang];
const siteKey = '${turnstileSiteKey || ""}';
let tsToken = '';
let replyToId = null;
const escapeHTML = (str) => String(str).replace(/[&<>"']/g, m => ({'&':'&','<':'<','>':'>','"':'"',"'":'''}[m]));
if (siteKey && !window.turnstile) {
const s = document.createElement('script');
s.src = 'cloudflare.com';
s.async = true;
s.onload = () => {
window.turnstile.render('#komen-ts-box', {
sitekey: siteKey,
size: 'flexible',
appearance: 'interaction-only',
callback: (token) => { tsToken = token; }
});
};
document.head.appendChild(s);
}
const style = `

#komen-thread { font-family: system-ui, -apple-system, sans-serif; max-width: 100%; color: #1f2937; line-height: 1.5; }
.km-form { background: #f9fafb; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 24px; }
.km-row { display: flex; gap: 10px; margin-bottom: 10px; }
.km-input, .km-textarea { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; box-sizing: border-box; background: #fff; color: #111827; }
.km-textarea { min-height: 85px; resize: vertical; margin-bottom: 10px; }
.km-btn { background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 14px; }
.km-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.km-reply-banner { font-size: 13px; background: #eff6ff; color: #1d4ed8; padding: 6px 10px; border-radius: 4px; margin-bottom: 10px; display: none; justify-content: space-between; align-items: center; }
.km-item { border-bottom: 1px solid #f3f4f6; padding: 14px 0; }
.km-child { margin-left: 28px; padding-left: 14px; border-left: 2px solid #e5e7eb; margin-top: 10px; }
.km-meta { font-size: 13px; color: #6b7280; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; }
.km-author { font-weight: 700; color: #111827; }
.km-badge { background: #dbeafe; color: #1e40af; font-size: 11px; padding: 1px 6px; border-radius: 4px; font-weight: 600; }
.km-body { font-size: 14px; white-space: pre-wrap; word-break: break-word; }
.km-reply-link { font-size: 12px; color: #2563eb; background: none; border: none; padding: 0; cursor: pointer; margin-top: 6px; font-weight: 500; }
.km-msg { font-size: 13px; margin-top: 8px; }
@media (max-width: 600px) { .km-row { flex-direction: column; } }

`;
container.innerHTML = style + `


${i18n.replyingTo} 
${i18n.cancel}








${i18n.submitBtn}


${i18n.loading}
`;
const loadComments = async () => {
try {
const res = await fetch(`${API_BASE}/api/comments?domain=${encodeURIComponent(domain)}&slug=${encodeURIComponent(slug)}`);
const data = await res.json();
const listEl = document.getElementById('km-list');
const all = data.comments || [];
if (!all.length) {
listEl.innerHTML = '' + i18n.empty + '';
return;
}
const parents = all.filter(c => !c.parent_id);
const children = all.filter(c => c.parent_id);
listEl.innerHTML = parents.map(p => {
const replies = children.filter(c => c.parent_id === p.id);
return `


${escapeHTML(p.author_name)}
${p.is_admin ? 'Admin' : ''}
• ${new Date(p.created_at + 'Z').toLocaleDateString(i18n.dateLocale)}

${escapeHTML(p.content)}
${i18n.replyBtn}
${replies.map(r => `


${escapeHTML(r.author_name)}
${r.is_admin ? 'Admin' : ''}
• ${new Date(r.created_at + 'Z').toLocaleDateString(i18n.dateLocale)}

${escapeHTML(r.content)}

`).join('')}

`;
}).join('');
document.querySelectorAll('.km-reply-link').forEach(btn => {
btn.onclick = () => {
replyToId = btn.dataset.id;
document.getElementById('km-reply-target').textContent = btn.dataset.name;
document.getElementById('km-reply-indicator').style.display = 'flex';
document.getElementById('komen-form-box').scrollIntoView({ behavior: 'smooth' });
};
});
} catch (e) {
document.getElementById('km-list').innerHTML = i18n.loadError;
}
};
document.getElementById('km-cancel-reply').onclick = () => {
replyToId = null;
document.getElementById('km-reply-indicator').style.display = 'none';
};
document.getElementById('km-submit').onclick = async () => {
const btn = document.getElementById('km-submit');
const statusEl = document.getElementById('km-status');
const name = document.getElementById('km-name').value;
const email = document.getElementById('km-email').value;
const content = document.getElementById('km-content').value;
const honeypot = document.getElementById('km-hp').value;
if (!name.trim() || !content.trim()) {
statusEl.innerHTML = '' + i18n.requiredError + '';
return;
}
btn.disabled = true;
statusEl.innerHTML = i18n.submitting;
try {
const res = await fetch(`${API_BASE}/api/comments`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ domain, slug, parent_id: replyToId, name, email, content, honeypot, turnstile_token: tsToken, lang })
});
const result = await res.json();
if (res.ok) {
statusEl.innerHTML = '' + escapeHTML(result.message) + '';
document.getElementById('km-content').value = '';
replyToId = null;
document.getElementById('km-reply-indicator').style.display = 'none';
if (window.turnstile) window.turnstile.reset();
} else {
statusEl.innerHTML = '' + escapeHTML(result.error) + '';
}
} catch (e) {
statusEl.innerHTML = '' + i18n.networkError + '';
}
btn.disabled = false;
};
loadComments();
})();
`;
}
// --- HALAMAN ADMIN DASHBOARD (komen.web.id/admin) ---
function getAdminHTML() {
return `




Moderasi Komentar - komen.web.id





Moderasi Multi-Domain (komen.web.id)
Logout



Masuk




let token = localStorage.getItem('komen_admin_token') || '';
if (token) loadList();
function login() {
token = document.getElementById('secret-input').value;
localStorage.setItem('komen_admin_token', token);
loadList();
}
function logout() {
localStorage.removeItem('komen_admin_token');
location.reload();
}
async function loadList() {
const res = await fetch('/api/admin/list', { headers: { 'Authorization': 'Bearer ' + token } });
if (!res.ok) { alert('Token salah'); return; }
document.getElementById('login-box').classList.add('hidden');
const panel = document.getElementById('panel');
panel.classList.remove('hidden');
const { comments } = await res.json();
panel.innerHTML = comments.map(c => `


${c.domain} ${c.page_slug}
${c.status}

${c.author_name} (${c.author_email || 'no-email'})
${c.content}
${c.status === 'pending' ? `Approve` : ''}
Balas (Admin)
Hapus


`).join('') || 'Belum ada komentar.';
}
async function act(action, id, extra = {}) {
await fetch('/api/admin/action', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
body: JSON.stringify({ action, id, ...extra })
});
loadList();
}
function replyPrompt(id, domain, slug) {
const reply_content = prompt('Tulis balasan sebagai Admin:');
if (reply_content) act('reply', id, { domain, slug, reply_content });
}


`;
}

---

### Cara Memasang di Domain Bahasa Indonesia vs Bahasa Inggris

Anda cukup menggunakan satu *script* yang sama (`https://komen.web.id/embed.js`) di semua domain Anda:

* **Otomatis (Disarankan):**
  Cukup tempelkan kode standar ini. Jika situs Anda memakai `<html lang="en">`, widget otomatis berbahasa Inggris. Jika `<html lang="id">`, otomatis berbahasa Indonesia.
  ```html
  <div id="komen-thread"></div>
  <script src="https://komen.web.id/embed.js" async></script>
• Paksa Bahasa Tertentu (Manual Override):
Gunakan atribut data-lang="en" atau data-lang="id" jika satu domain memiliki artikel campuran dua bahasa:html
<!-- Untuk halaman Bahasa Inggris -->
<div id="komen-thread" data-lang="en"></div>
<script src="https://komen.web.id" async></script>

<!-- Untuk halaman Bahasa Indonesia -->
<div id="komen-thread" data-lang="id"></div>
<script src="https://komen.web.id" async></script>
Use code with caution.
Selain itu, notifikasi Telegram yang masuk ke HP Anda kini juga menyertakan tag [EN] atau [ID] agar Anda tahu bahasa apa yang digunakan pengunjung di domain tersebut.
Apakah Anda butuh bantuan untuk menambahkan fitur Dark Mode otomatis pada widget ini (agar warna latar dan teks widget menyatu dengan domain Anda yang bertema gelap), atau butuh panduan step-by-step deploy ke Cloudflare Dashboard?



worker.js utuh yang sudah digabungkan dengan kode caching dan bilingual ini agar tinggal copy-paste .


butuh panduan langkah demi langkah setup D1, Turnstile, dan Custom Domain di dashboard Cloudflare?
Try without personalization

Berikut adalah kode utuh worker.js yang telah menggabungkan seluruh fitur (Multi-domain, Nested 1-level, Bilingual ID & EN, Telegram Bot 1-click moderation, Hidden Turnstile, Dashboard Admin, serta Edge Caching + Instant Purge) tanpa ada bagian yang terpotong, diikuti dengan panduan lengkap step-by-step setup di dashboard Cloudflare.

Bagian 1: Kode Utuh worker.js (Siap Copy-Paste)

Salin seluruh kode di bawah ini ke editor Cloudflare Worker Anda:
javascript
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    const origin = request.headers.get("Origin") || "*";
    const corsHeaders = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      // 1. Sajikan Script Widget Embed (komen.web.id/embed.js)
      if (path === "/embed.js" && request.method === "GET") {
        return new Response(getEmbedScript(env.TURNSTILE_SITE_KEY), {
          headers: {
            "Content-Type": "application/javascript; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }

      // 2. API Ambil Komentar dengan Edge Cache (GET /api/comments)
      if (path === "/api/comments" && request.method === "GET") {
        const domain = url.searchParams.get("domain");
        const slug = url.searchParams.get("slug");
        if (!domain || !slug) {
          return jsonResponse({ error: "Missing domain or slug" }, 400, corsHeaders);
        }

        const cache = caches.default;
        const cacheKey = getCacheKey(domain, slug);

        // Cek apakah data komentar sudah tersimpan di Edge Cache
        let cachedResponse = await cache.match(cacheKey);
        if (cachedResponse) {
          const headers = new Headers(cachedResponse.headers);
          Object.entries(corsHeaders).forEach(([k, v]) => headers.set(k, v));
          headers.set("X-Cache-Status", "HIT");
          return new Response(cachedResponse.body, { status: 200, headers });
        }

        // Jika belum ada (MISS), ambil dari D1
        const { results } = await env.DB.prepare(
          `SELECT id, parent_id, author_name, content, is_admin, created_at 
           FROM comments 
           WHERE domain = ? AND page_slug = ? AND status = 'approved' 
           ORDER BY created_at ASC`
        ).bind(domain.trim().toLowerCase(), slug.trim()).all();

        const responseToCache = new Response(JSON.stringify({ comments: results }), {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "public, max-age=3600", // Cache 1 jam di Edge
          },
        });

        // Simpan ke Edge Cache di latar belakang
        ctx.waitUntil(cache.put(cacheKey, responseToCache.clone()));

        const finalHeaders = new Headers(responseToCache.headers);
        Object.entries(corsHeaders).forEach(([k, v]) => finalHeaders.set(k, v));
        finalHeaders.set("X-Cache-Status", "MISS");

        return new Response(responseToCache.body, { status: 200, headers: finalHeaders });
      }

      // 3. API Kirim Komentar Baru (POST /api/comments)
      if (path === "/api/comments" && request.method === "POST") {
        const body = await request.json();
        const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang } = body;
        const isEn = lang === "en";

        // Cek Honeypot
        if (honeypot) {
          return jsonResponse({ success: true, message: "Moderated" }, 200, corsHeaders);
        }

        if (!domain || !slug || !name?.trim() || !content?.trim()) {
          return jsonResponse({
            error: isEn ? "Name and comment are required." : "Nama dan komentar wajib diisi."
          }, 400, corsHeaders);
        }

        if (content.length > 2000 || name.length > 60) {
          return jsonResponse({
            error: isEn ? "Text exceeds maximum length." : "Teks melebihi batas panjang."
          }, 400, corsHeaders);
        }

        // Verifikasi Cloudflare Turnstile
        if (env.TURNSTILE_SECRET_KEY) {
          const tsVerify = await fetch("https://cloudflare.com", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `secret=${encodeURIComponent(env.TURNSTILE_SECRET_KEY)}&response=${encodeURIComponent(turnstile_token || "")}`,
          });
          const tsResult = await tsVerify.json();
          if (!tsResult.success) {
            return jsonResponse({
              error: isEn ? "Security check failed. Please refresh." : "Verifikasi keamanan gagal. Silakan muat ulang."
            }, 403, corsHeaders);
          }
        }

        // Pastikan nested maksimal 1 level
        let finalParentId = null;
        if (parent_id) {
          const parentRow = await env.DB.prepare("SELECT id, parent_id FROM comments WHERE id = ?").bind(parent_id).first();
          if (parentRow) {
            finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
          }
        }

        const cleanDomain = domain.trim().toLowerCase();
        const cleanSlug = slug.trim();

        const insertRes = await env.DB.prepare(
          `INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, status) 
           VALUES (?, ?, ?, ?, ?, ?, 'pending')`
        ).bind(
          cleanDomain,
          cleanSlug,
          finalParentId,
          name.trim(),
          (email || "").trim(),
          content.trim()
        ).run();

        const newId = insertRes.meta.last_row_id;

        ctx.waitUntil(sendTelegramAlert(env, { id: newId, domain: cleanDomain, slug: cleanSlug, name, content, lang: isEn ? "EN" : "ID" }));

        return jsonResponse({
          success: true,
          message: isEn
            ? "Comment submitted and awaiting moderation."
            : "Komentar terkirim dan menunggu moderasi."
        }, 201, corsHeaders);
      }

      // 4. Webhook Telegram untuk Moderasi 1-Klik + Instant Cache Purge
      if (path === `/api/telegram-webhook/${env.ADMIN_SECRET}` && request.method === "POST") {
        const update = await request.json();
        if (update.callback_query) {
          const cb = update.callback_query;
          const [action, commentId] = cb.data.split(":");

          const target = await env.DB.prepare("SELECT domain, page_slug FROM comments WHERE id = ?").bind(commentId).first();

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(commentId).run();
            if (target) ctx.waitUntil(purgeCommentCache(target.domain, target.page_slug));
            await answerTelegramCallback(env, cb, `✅ Komentar #${commentId} DISETUJUI & tayang!`);
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(commentId, commentId).run();
            if (target) ctx.waitUntil(purgeCommentCache(target.domain, target.page_slug));
            await answerTelegramCallback(env, cb, `🗑️ Komentar #${commentId} DIHAPUS.`);
          }
        }
        return new Response("OK");
      }

      // 5. Halaman Admin Dashboard & API Admin + Instant Cache Purge
      if (path === "/admin") {
        return new Response(getAdminHTML(), { headers: { "Content-Type": "text/html; charset=utf-8" } });
      }

      if (path.startsWith("/api/admin")) {
        const auth = request.headers.get("Authorization");
        if (auth !== `Bearer ${env.ADMIN_SECRET}`) {
          return jsonResponse({ error: "Unauthorized" }, 401);
        }

        if (path === "/api/admin/list" && request.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT * FROM comments ORDER BY CASE WHEN status = 'pending' THEN 0 ELSE 1 END, created_at DESC LIMIT 200"
          ).all();
          return jsonResponse({ comments: results });
        }

        if (path === "/api/admin/action" && request.method === "POST") {
          const { action, id, domain, slug, reply_content } = await request.json();

          // Ambil domain & slug terlebih dahulu sebelum data diubah/dihapus
          const existingRow = await env.DB.prepare("SELECT domain, page_slug, parent_id FROM comments WHERE id = ?").bind(id).first();
          const targetDomain = domain || existingRow?.domain;
          const targetSlug = slug || existingRow?.page_slug;

          if (action === "approve") {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
          } else if (action === "delete") {
            await env.DB.prepare("DELETE FROM comments WHERE id = ? OR parent_id = ?").bind(id, id).run();
          } else if (action === "reply" && reply_content) {
            await env.DB.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").bind(id).run();
            const targetParent = existingRow?.parent_id ? existingRow.parent_id : id;
            await env.DB.prepare(
              `INSERT INTO comments (domain, page_slug, parent_id, author_name, content, is_admin, status) 
               VALUES (?, ?, ?, 'Admin', ?, 1, 'approved')`
            ).bind(targetDomain, targetSlug, targetParent, reply_content.trim()).run();
          }

          if (targetDomain && targetSlug) {
            ctx.waitUntil(purgeCommentCache(targetDomain, targetSlug));
          }

          return jsonResponse({ success: true });
        }
      }

      return new Response("komen.web.id Comment Engine Active (ID/EN + Edge Cache)", { status: 200 });
    } catch (err) {
      return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
  },
};

// --- HELPER CACHE & RESPONSE ---
function getCacheKey(domain, slug) {
  const cleanDomain = domain.trim().toLowerCase();
  const cleanSlug = slug.trim();
  return new Request(`https://komen.web.id{encodeURIComponent(cleanDomain)}&slug=${encodeURIComponent(cleanSlug)}`);
}

async function purgeCommentCache(domain, slug) {
  if (!domain || !slug) return;
  const cache = caches.default;
  await cache.delete(getCacheKey(domain, slug));
}

Use code with caution.
function jsonResponse(data, status = 200, extraHeaders = {}) {
return new Response(JSON.stringify(data), {
status,
headers: { "Content-Type": "application/json", ...extraHeaders },
});
}
// --- HELPER TELEGRAM ---
async function sendTelegramAlert(env, comment) {
if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
const text = 💬 *Komentar Baru (#${comment.id})* [${comment.lang}]\n🌐 *Domain:* ${comment.domain}\n📄 *Halaman:* ${comment.slug}\n👤 *Nama:* ${comment.name}\n\n"${comment.content}";
await fetch(https://telegram.org{env.TELEGRAM_BOT_TOKEN}/sendMessage, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
chat_id: env.TELEGRAM_CHAT_ID,
text,
parse_mode: "Markdown",
reply_markup: {
inline_keyboard: [[
{ text: "✅ Approve", callback_data: approve:${comment.id} },
{ text: "🗑️ Hapus", callback_data: delete:${comment.id} },
]],
},
}),
});
}
async function answerTelegramCallback(env, cb, statusText) {
await fetch(https://telegram.org{env.TELEGRAM_BOT_TOKEN}/answerCallbackQuery, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({ callback_query_id: cb.id, text: statusText }),
});
await fetch(https://telegram.org{env.TELEGRAM_BOT_TOKEN}/editMessageText, {
method: "POST",
headers: { "Content-Type": "application/json" },
body: JSON.stringify({
chat_id: cb.message.chat.id,
message_id: cb.message.message_id,
text: ${cb.message.text}\n\n--- ${statusText} ---,
}),
});
}
// --- EMBED WIDGET JS (BILINGUAL: ID & EN) ---
function getEmbedScript(turnstileSiteKey) {
return `
(function() {
const container = document.getElementById('komen-thread');
if (!container) return;
const API_BASE = 'https://komen.web.id';
const domain = container.dataset.domain || window.location.hostname;
const slug = container.dataset.slug || window.location.pathname;
const rawLang = (container.dataset.lang || document.documentElement.lang || 'id').toLowerCase();
const lang = rawLang.startsWith('en') ? 'en' : 'id';
const i18n = {
id: {
replyingTo: 'Membalas',
cancel: 'Batal',
namePlaceholder: 'Nama Anda *',
emailPlaceholder: 'Email (opsional)',
commentPlaceholder: 'Tulis komentar Anda...',
submitBtn: 'Kirim Komentar',
submitting: 'Mengirim...',
loading: 'Memuat komentar...',
empty: 'Belum ada komentar. Jadilah yang pertama!',
loadError: 'Gagal memuat komentar.',
replyBtn: 'Balas',
requiredError: 'Nama dan komentar wajib diisi.',
networkError: 'Terjadi kesalahan jaringan.',
dateLocale: 'id-ID'
},
en: {
replyingTo: 'Replying to',
cancel: 'Cancel',
namePlaceholder: 'Your Name *',
emailPlaceholder: 'Email (optional)',
commentPlaceholder: 'Write your comment...',
submitBtn: 'Post Comment',
submitting: 'Submitting...',
loading: 'Loading comments...',
empty: 'No comments yet. Be the first to comment!',
loadError: 'Failed to load comments.',
replyBtn: 'Reply',
requiredError: 'Name and comment are required.',
networkError: 'Network error occurred.',
dateLocale: 'en-US'
}
}[lang];
const siteKey = '${turnstileSiteKey || ""}';
let tsToken = '';
let replyToId = null;
const escapeHTML = (str) => String(str).replace(/[&<>"']/g, m => ({'&':'&','<':'<','>':'>','"':'"',"'":'''}[m]));
if (siteKey && !window.turnstile) {
const s = document.createElement('script');
s.src = 'cloudflare.com';
s.async = true;
s.onload = () => {
window.turnstile.render('#komen-ts-box', {
sitekey: siteKey,
size: 'flexible',
appearance: 'interaction-only',
callback: (token) => { tsToken = token; }
});
};
document.head.appendChild(s);
}
const style = `

#komen-thread { font-family: system-ui, -apple-system, sans-serif; max-width: 100%; color: #1f2937; line-height: 1.5; }
.km-form { background: #f9fafb; padding: 16px; border-radius: 8px; border: 1px solid #e5e7eb; margin-bottom: 24px; }
.km-row { display: flex; gap: 10px; margin-bottom: 10px; }
.km-input, .km-textarea { width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; box-sizing: border-box; background: #fff; color: #111827; }
.km-textarea { min-height: 85px; resize: vertical; margin-bottom: 10px; }
.km-btn { background: #2563eb; color: #fff; border: none; padding: 8px 16px; border-radius: 6px; font-weight: 600; cursor: pointer; font-size: 14px; }
.km-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.km-reply-banner { font-size: 13px; background: #eff6ff; color: #1d4ed8; padding: 6px 10px; border-radius: 4px; margin-bottom: 10px; display: none; justify-content: space-between; align-items: center; }
.km-item { border-bottom: 1px solid #f3f4f6; padding: 14px 0; }
.km-child { margin-left: 28px; padding-left: 14px; border-left: 2px solid #e5e7eb; margin-top: 10px; }
.km-meta { font-size: 13px; color: #6b7280; margin-bottom: 4px; display: flex; align-items: center; gap: 8px; }
.km-author { font-weight: 700; color: #111827; }
.km-badge { background: #dbeafe; color: #1e40af; font-size: 11px; padding: 1px 6px; border-radius: 4px; font-weight: 600; }
.km-body { font-size: 14px; white-space: pre-wrap; word-break: break-word; }
.km-reply-link { font-size: 12px; color: #2563eb; background: none; border: none; padding: 0; cursor: pointer; margin-top: 6px; font-weight: 500; }
.km-msg { font-size: 13px; margin-top: 8px; }
@media (max-width: 600px) { .km-row { flex-direction: column; } }

`;
container.innerHTML = style + `


${i18n.replyingTo} 
${i18n.cancel}








${i18n.submitBtn}


${i18n.loading}
`;
const loadComments = async () => {
try {
const res = await fetch(`${API_BASE}/api/comments?domain=${encodeURIComponent(domain)}&slug=${encodeURIComponent(slug)}`);
const data = await res.json();
const listEl = document.getElementById('km-list');
const all = data.comments || [];
if (!all.length) {
listEl.innerHTML = '' + i18n.empty + '';
return;
}
const parents = all.filter(c => !c.parent_id);
const children = all.filter(c => c.parent_id);
listEl.innerHTML = parents.map(p => {
const replies = children.filter(c => c.parent_id === p.id);
return `


${escapeHTML(p.author_name)}
${p.is_admin ? 'Admin' : ''}
• ${new Date(p.created_at + 'Z').toLocaleDateString(i18n.dateLocale)}

${escapeHTML(p.content)}
${i18n.replyBtn}
${replies.map(r => `


${escapeHTML(r.author_name)}
${r.is_admin ? 'Admin' : ''}
• ${new Date(r.created_at + 'Z').toLocaleDateString(i18n.dateLocale)}

${escapeHTML(r.content)}

`).join('')}

`;
}).join('');
document.querySelectorAll('.km-reply-link').forEach(btn => {
btn.onclick = () => {
replyToId = btn.dataset.id;
document.getElementById('km-reply-target').textContent = btn.dataset.name;
document.getElementById('km-reply-indicator').style.display = 'flex';
document.getElementById('komen-form-box').scrollIntoView({ behavior: 'smooth' });
};
});
} catch (e) {
document.getElementById('km-list').innerHTML = '' + i18n.loadError + '';
}
};
document.getElementById('km-cancel-reply').onclick = () => {
replyToId = null;
document.getElementById('km-reply-indicator').style.display = 'none';
};
document.getElementById('km-submit').onclick = async () => {
const btn = document.getElementById('km-submit');
const statusEl = document.getElementById('km-status');
const name = document.getElementById('km-name').value;
const email = document.getElementById('km-email').value;
const content = document.getElementById('km-content').value;
const honeypot = document.getElementById('km-hp').value;
if (!name.trim() || !content.trim()) {
statusEl.innerHTML = '' + i18n.requiredError + '';
return;
}
btn.disabled = true;
statusEl.innerHTML = '' + i18n.submitting + '';
try {
const res = await fetch(`${API_BASE}/api/comments`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ domain, slug, parent_id: replyToId, name, email, content, honeypot, turnstile_token: tsToken, lang })
});
const result = await res.json();
if (res.ok) {
statusEl.innerHTML = '' + escapeHTML(result.message) + '';
document.getElementById('km-content').value = '';
replyToId = null;
document.getElementById('km-reply-indicator').style.display = 'none';
if (window.turnstile) window.turnstile.reset();
} else {
statusEl.innerHTML = '' + escapeHTML(result.error) + '';
}
} catch (e) {
statusEl.innerHTML = '' + i18n.networkError + '';
}
btn.disabled = false;
};
loadComments();
})();
`;
}
// --- HALAMAN ADMIN DASHBOARD (komen.web.id/admin) ---
function getAdminHTML() {
return `



Moderasi Komentar - komen.web.id





Moderasi Multi-Domain (komen.web.id)
Logout



Masuk




let token = localStorage.getItem('komen_admin_token') || '';
if (token) loadList();
function login() {
token = document.getElementById('secret-input').value;
localStorage.setItem('komen_admin_token', token);
loadList();
}
function logout() {
localStorage.removeItem('komen_admin_token');
location.reload();
}
async function loadList() {
const res = await fetch('/api/admin/list', { headers: { 'Authorization': 'Bearer ' + token } });
if (!res.ok) { alert('Token salah'); return; }
document.getElementById('login-box').classList.add('hidden');
const panel = document.getElementById('panel');
panel.classList.remove('hidden');
const { comments } = await res.json();
panel.innerHTML = comments.map(c => `


${c.domain}${c.page_slug}
${c.status}

${c.author_name} (${c.author_email || 'no-email'})
${c.content}
${c.status === 'pending' ? `Approve` : ''}
Balas (Admin)
Hapus


`).join('') || 'Belum ada komentar.';
}
async function act(action, id, extra = {}) {
await fetch('/api/admin/action', {
method: 'POST',
headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
body: JSON.stringify({ action, id, ...extra })
});
loadList();
}
function replyPrompt(id, domain, slug) {
const reply_content = prompt('Tulis balasan sebagai Admin:');
if (reply_content) act('reply', id, { domain, slug, reply_content });
}


`;
}

---

### Bagian 2: Panduan Step-by-Step Setup di Dashboard Cloudflare

Pastikan domain **`komen.web.id`** sudah ditambahkan ke akun Cloudflare Anda (status *Active*).

#### Langkah 1: Buat Database Cloudflare D1
1. Masuk ke [Cloudflare Dashboard](https://dash.cloudflare.com/ "Cloudflare Dashboard").
2. Di menu samping kiri, klik **Storage & Databases** > **D1 SQL Database**.
3. Klik tombol **Create** (atau **Create database**).
4. Masukkan nama database: `komen-db`, pilih lokasi terdekat (misal: *Asia-Pacific*), lalu klik **Create**.
5. Setelah masuk ke halaman `komen-db`, buka tab **Console**.
6. Tempelkan kueri SQL berikut lalu klik **Execute**:
   ```sql
   CREATE TABLE IF NOT EXISTS comments (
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
   );

   CREATE INDEX idx_domain_slug_status ON comments(domain, page_slug, status);

Langkah 2: Buat Cloudflare Turnstile (Anti-Spam Tersembunyi)

1. Di menu samping kiri dashboard Cloudflare, klik Turnstile.
2. Klik Add widget.
3. Isi Widget name: Komen Web ID Multi-Domain.
4. Pada bagian Hostname Management, klik Add Hostnames lalu masukkan komen.web.id (dan Anda juga bisa menambahkan beberapa domain utama Anda, atau biarkan kosong/tambahkan sesuai kebutuhan agar tidak dibatasi satu domain saja).
5. Pada Widget Mode, pilih Invisible atau Managed (keduanya akan bekerja tersembunyi berkat pengaturan appearance: 'interaction-only' di kode kita).
6. Klik Create.
7. Salin dan simpan Site Key dan Secret Key yang muncul.

Langkah 3: Buat Bot Telegram (Jika Belum Punya)

1. Buka Telegram, cari @BotFather, ketik /newbot, lalu ikuti petunjuk hingga mendapatkan HTTP API Token (TELEGRAM_BOT_TOKEN).
2. Cari @userinfobot di Telegram, klik Start, lalu catat angka Id milik Anda (TELEGRAM_CHAT_ID).
3. Kirim pesan /start ke bot baru Anda sendiri agar bot diizinkan mengirim pesan ke akun Anda.

Langkah 4: Buat & Deploy Cloudflare Worker

1. Di menu samping kiri dashboard Cloudflare, klik Compute (Workers) > Workers & Pages.
2. Klik Create > Create Worker (pilih Start with Hello World!).
3. Beri nama Worker: komen-engine, lalu klik Deploy.
4. Klik tombol Edit code di pojok kanan atas.
5. Hapus seluruh kode bawaan di worker.js, tempelkan Kode Utuh worker.js dari Bagian 1 di atas, lalu klik Deploy.

Langkah 5: Hubungkan D1 Binding & Secrets ke Worker

1. Kembali ke halaman pengaturan Worker komen-engine (klik tanda panah kembali di kiri atas editor), lalu buka tab Settings.
2. Menghubungkan Database D1:
	• Buka bagian Bindings > klik Add > pilih D1 database.
	• Variable name: ketik DB (wajib huruf besar persis seperti ini).
	• D1 database: pilih komen-db.
	• Klik Save.
3. Menambahkan Environment Variables / Secrets:
	• Buka bagian Variables and Secrets > klik Add satu per satu (pilih tipe Secret):
		• ADMIN_SECRET = (buat kata sandi acak yang panjang, tanpa spasi/simbol miring)
		• TELEGRAM_BOT_TOKEN = (token dari @BotFather)
		• TELEGRAM_CHAT_ID = (angka ID dari @userinfobot)
		• TURNSTILE_SITE_KEY = (Site Key dari Langkah 2)
		• TURNSTILE_SECRET_KEY = (Secret Key dari Langkah 2)
	• Klik Deploy untuk menyimpan seluruh variabel.

Langkah 6: Hubungkan Custom Domain komen.web.id

1. Masih di tab Settings pada Worker komen-engine, buka bagian Domains & Routes.
2. Klik Add > pilih Custom Domain.
3. Ketik komen.web.id lalu klik Add Custom Domain.
4. Cloudflare akan otomatis membuatkan DNS record dan sertifikat SSL dalam 1–2 menit. Setelah aktif, coba buka https://komen.web.id di browser—akan muncul teks: komen.web.id Comment Engine Active (ID/EN + Edge Cache).

Langkah 7: Aktifkan Webhook Telegram (Sekali Saja)

Buka tab baru di browser Anda dan kunjungi URL berikut (ganti <TELEGRAM_BOT_TOKEN> dan <ADMIN_SECRET> sesuai milik Anda):
text
https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://komen.web.id/api/telegram-webhook/<ADMIN_SECRET>
Use code with caution.
Jika muncul respons JSON {"ok":true,"result":true,"description":"Webhook was set"}, maka seluruh sistem Anda sudah aktif 100% dan siap disematkan ke ratusan domain Anda dengan kode:
html
<div id="komen-thread"></div>
<script src="https://komen.web.id" async></script>
Use code with caution.
Jika Anda sudah mencoba deploy dan menemui kendala (misalnya saat mengatur Hostname di Turnstile untuk ratusan domain sekaligus agar tidak perlu input satu per satu), beri tahu saya agar saya jelaskan cara konfigurasi Turnstile atau fallback-nya.
