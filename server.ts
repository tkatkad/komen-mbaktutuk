import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getEmbedScript } from './server/embedScript.ts';
import { renderEmbedFrameHTML } from './server/embedFramePage.ts';
import { getCloudflareWorkerSource } from './server/workerTemplate.ts';

interface CommentRecord {
  id: number;
  domain: string;
  page_slug: string;
  parent_id: number | null;
  author_name: string;
  author_email: string;
  content: string;
  is_admin: number;
  status: 'pending' | 'approved';
  created_at: string;
}

interface DomainRecord {
  domain: string;
  label: string;
  default_lang: 'auto' | 'id' | 'en';
  is_active: boolean;
  created_at: string;
}

interface NotificationLog {
  id: string;
  comment_id: number;
  channel: 'telegram' | 'resend';
  delivery: 'sent' | 'simulated' | 'failed';
  domain: string;
  slug: string;
  lang: 'ID' | 'EN';
  preview: string;
  created_at: string;
  resolved?: 'approved' | 'deleted';
}

const PORT = 3000;
const HOST = '0.0.0.0';

const ADMIN_SECRET = (process.env.ADMIN_SECRET || '').trim();
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();
const TURNSTILE_SITE_KEY = (process.env.TURNSTILE_SITE_KEY || '').trim();
const TURNSTILE_SECRET_KEY = (process.env.TURNSTILE_SECRET_KEY || '').trim();
const RESEND_API_KEY = (process.env.RESEND_API_KEY || '').trim();
const RESEND_FROM_EMAIL = (process.env.RESEND_FROM_EMAIL || 'noreply@komen.web.id').trim();
const NOTIFY_EMAIL = (process.env.NOTIFY_EMAIL || '').trim();

// In-memory store replacing Cloudflare D1 & Edge Cache for local Node.js runtime
let nextCommentId = 5;
let enforceWhitelist = false;

const commentsStore: CommentRecord[] = [
  {
    id: 1,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: null,
    author_name: 'Raka Pratama',
    author_email: 'raka@example.com',
    content: 'Ringkas banget arsitekturnya. Satu widget bisa dipakai di banyak domain sekaligus tanpa ribet deploy ulang.',
    is_admin: 0,
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 2,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: 1,
    author_name: 'Admin',
    author_email: '',
    content: 'Betul, cukup pasang 2 baris snippet dan semua moderasi masuk ke Telegram atau dashboard ini.',
    is_admin: 1,
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 3,
    domain: 'notes.example.org',
    page_slug: '/hello-world',
    parent_id: null,
    author_name: 'Alex Morgan',
    author_email: 'alex@example.org',
    content: 'Great bilingual setup! Automatic language detection from <html lang> works seamlessly.',
    is_admin: 0,
    status: 'approved',
    created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
  },
  {
    id: 4,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: null,
    author_name: 'Sinta Wijaya',
    author_email: 'sinta@example.com',
    content: 'Apakah whitelist domain bisa diaktifkan sewaktu-waktu supaya situs lain tidak bisa menumpang?',
    is_admin: 0,
    status: 'pending',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

const domainsStore = new Map<string, DomainRecord>([
  [
    'blog.example.com',
    {
      domain: 'blog.example.com',
      label: 'Blog Utama (ID)',
      default_lang: 'id',
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    },
  ],
  [
    'notes.example.org',
    {
      domain: 'notes.example.org',
      label: 'Engineering Notes (EN)',
      default_lang: 'en',
      is_active: true,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ],
]);

const notificationsStore: NotificationLog[] = [
  {
    id: 'tg-init-4',
    comment_id: 4,
    channel: 'telegram',
    delivery: 'simulated',
    domain: 'blog.example.com',
    slug: '/panduan-cloudflare-d1',
    lang: 'ID',
    preview:
      '💬 Komentar Baru (#4) [ID]\n🌐 Domain: blog.example.com\n📄 Halaman: /panduan-cloudflare-d1\n👤 Nama: Sinta Wijaya\n\n"Apakah whitelist domain bisa diaktifkan sewaktu-waktu supaya situs lain tidak bisa menumpang?"',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString(),
  },
];

// In-memory Edge Cache simulation
const edgeCache = new Map<string, { payload: string; cachedAt: string }>();

function getCacheKey(domain: string, slug: string): string {
  return `${domain.trim().toLowerCase()}::${slug.trim()}`;
}

function purgeCommentCache(domain: string, slug: string): void {
  edgeCache.delete(getCacheKey(domain, slug));
}

function isDomainAllowed(domain: string): boolean {
  if (!enforceWhitelist) return true;
  const record = domainsStore.get(domain.trim().toLowerCase());
  return Boolean(record && record.is_active);
}

function normalizeDomain(input: string): string {
  return String(input || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '');
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function resolveOrigin(req: express.Request): string {
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction): void {
  if (!ADMIN_SECRET) {
    next();
    return;
  }
  const auth = req.get('Authorization') || '';
  if (!auth.startsWith('Bearer ') || !safeEqual(auth.slice(7), ADMIN_SECRET)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

async function dispatchAlerts(comment: CommentRecord, lang: 'ID' | 'EN'): Promise<void> {
  const text = `💬 Komentar Baru (#${comment.id}) [${lang}]\n🌐 Domain: ${comment.domain}\n📄 Halaman: ${comment.page_slug}\n👤 Nama: ${comment.author_name}\n\n"${comment.content}"`;

  // Telegram Bot API (real if configured, simulated preview otherwise)
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text,
          reply_markup: {
            inline_keyboard: [
              [
                { text: '✅ Approve', callback_data: `approve:${comment.id}` },
                { text: '🗑️ Hapus', callback_data: `delete:${comment.id}` },
              ],
            ],
          },
        }),
      });
      notificationsStore.unshift({
        id: `tg-${Date.now()}-${comment.id}`,
        comment_id: comment.id,
        channel: 'telegram',
        delivery: tgRes.ok ? 'sent' : 'failed',
        domain: comment.domain,
        slug: comment.page_slug,
        lang,
        preview: text,
        created_at: new Date().toISOString(),
      });
    } catch {
      notificationsStore.unshift({
        id: `tg-${Date.now()}-${comment.id}`,
        comment_id: comment.id,
        channel: 'telegram',
        delivery: 'failed',
        domain: comment.domain,
        slug: comment.page_slug,
        lang,
        preview: text,
        created_at: new Date().toISOString(),
      });
    }
  } else {
    notificationsStore.unshift({
      id: `tg-${Date.now()}-${comment.id}`,
      comment_id: comment.id,
      channel: 'telegram',
      delivery: 'simulated',
      domain: comment.domain,
      slug: comment.page_slug,
      lang,
      preview: text,
      created_at: new Date().toISOString(),
    });
  }

  // Optional Resend Email fallback (if configured)
  if (RESEND_API_KEY && NOTIFY_EMAIL) {
    try {
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: RESEND_FROM_EMAIL,
          to: [NOTIFY_EMAIL],
          subject: `[komen.web.id] Komentar baru di ${comment.domain}`,
          text,
        }),
      });
      notificationsStore.unshift({
        id: `mail-${Date.now()}-${comment.id}`,
        comment_id: comment.id,
        channel: 'resend',
        delivery: mailRes.ok ? 'sent' : 'failed',
        domain: comment.domain,
        slug: comment.page_slug,
        lang,
        preview: `To: ${NOTIFY_EMAIL}\nSubject: [komen.web.id] Komentar baru di ${comment.domain}\n\n${comment.content}`,
        created_at: new Date().toISOString(),
      });
    } catch {
      notificationsStore.unshift({
        id: `mail-${Date.now()}-${comment.id}`,
        comment_id: comment.id,
        channel: 'resend',
        delivery: 'failed',
        domain: comment.domain,
        slug: comment.page_slug,
        lang,
        preview: `Failed sending email notification to ${NOTIFY_EMAIL}`,
        created_at: new Date().toISOString(),
      });
    }
  }

  if (notificationsStore.length > 50) {
    notificationsStore.length = 50;
  }
}

async function handleModerationAction(
  action: string,
  commentId: number,
  extra?: { domain?: string; slug?: string; reply_content?: string },
): Promise<{ ok: boolean; error?: string }> {
  const existing = commentsStore.find((c) => c.id === commentId);
  const targetDomain = extra?.domain || existing?.domain;
  const targetSlug = extra?.slug || existing?.page_slug;

  if (action === 'approve') {
    if (!existing) return { ok: false, error: 'Comment not found' };
    existing.status = 'approved';
    notificationsStore.forEach((n) => {
      if (n.comment_id === commentId) n.resolved = 'approved';
    });
  } else if (action === 'delete') {
    for (let i = commentsStore.length - 1; i >= 0; i--) {
      if (commentsStore[i].id === commentId || commentsStore[i].parent_id === commentId) {
        commentsStore.splice(i, 1);
      }
    }
    notificationsStore.forEach((n) => {
      if (n.comment_id === commentId) n.resolved = 'deleted';
    });
  } else if (action === 'reply') {
    const replyContent = String(extra?.reply_content || '').trim();
    if (!replyContent) return { ok: false, error: 'Reply content is required' };
    if (!existing) return { ok: false, error: 'Parent comment not found' };
    existing.status = 'approved';
    const rootParentId = existing.parent_id ? existing.parent_id : existing.id;
    commentsStore.push({
      id: nextCommentId++,
      domain: existing.domain,
      page_slug: existing.page_slug,
      parent_id: rootParentId,
      author_name: 'Admin',
      author_email: '',
      content: replyContent,
      is_admin: 1,
      status: 'approved',
      created_at: new Date().toISOString(),
    });
  } else {
    return { ok: false, error: 'Unknown action' };
  }

  if (targetDomain && targetSlug) {
    purgeCommentCache(targetDomain, targetSlug);
  }
  return { ok: true };
}

async function createApp(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  // Dynamic CORS for multi-tenant embed script & comment API
  app.use((req, res, next) => {
    const origin = req.get('Origin') || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'X-Cache-Status');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // 1. Embed Widget Script (auto-resizing iframe loader)
  app.get('/embed.js', (req, res) => {
    const apiBase = resolveOrigin(req);
    const script = getEmbedScript(apiBase);
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(script);
  });

  // 1b. Embed Iframe Page (keeps Turnstile on single hostname)
  app.get('/embed', (req, res) => {
    const rawLang = String(req.query.lang || 'id').toLowerCase();
    const rawTheme = String(req.query.theme || 'light').toLowerCase();
    const colors: Record<string, string> = {};
    for (const key of ['bg', 'surface', 'text', 'body', 'muted', 'border', 'accent', 'accentHover']) {
      if (typeof req.query[key] === 'string' && req.query[key]) {
        colors[key] = String(req.query[key]);
      }
    }
    const html = renderEmbedFrameHTML({
      domain: normalizeDomain(String(req.query.domain || 'localhost')),
      slug: String(req.query.slug || '/').trim() || '/',
      lang: rawLang.startsWith('en') ? 'en' : 'id',
      theme: rawTheme === 'dark' || rawTheme === 'auto' ? rawTheme : 'light',
      siteKey: TURNSTILE_SITE_KEY,
      forceTurnstile: req.query.turnstile === 'force',
      colors,
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(html);
  });

  // 2. Downloadable Cloudflare Worker & D1 Schema
  app.get('/worker.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.send(getCloudflareWorkerSource());
  });

  app.get('/schema.sql', async (_req, res) => {
    const sql = await fs.readFile(path.resolve(process.cwd(), 'schema.sql'), 'utf-8');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(sql);
  });

  // 3. Public non-sensitive runtime configuration
  app.get('/api/public-config', (req, res) => {
    res.json({
      apiBase: resolveOrigin(req),
      authRequired: Boolean(ADMIN_SECRET),
      enforceWhitelist,
      cacheEntries: edgeCache.size,
      integrations: {
        turnstile: Boolean(TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY),
        telegram: Boolean(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID),
        resend: Boolean(RESEND_API_KEY && NOTIFY_EMAIL),
      },
      schemaReady: true,
    });
  });

  // 4. GET /api/comments?domain=...&slug=... (with Edge Cache simulation)
  app.get('/api/comments', (req, res) => {
    const domain = normalizeDomain(String(req.query.domain || ''));
    const slug = String(req.query.slug || '').trim();
    if (!domain || !slug) {
      res.status(400).json({ error: 'Missing domain or slug' });
      return;
    }

    if (!isDomainAllowed(domain)) {
      res.status(403).json({
        error: `Domain "${domain}" is not registered in the whitelist.`,
      });
      return;
    }

    const key = getCacheKey(domain, slug);
    const cached = edgeCache.get(key);
    if (cached) {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('X-Cache-Status', 'HIT');
      res.send(cached.payload);
      return;
    }

    const approved = commentsStore
      .filter((c) => c.domain === domain && c.page_slug === slug && c.status === 'approved')
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map(({ id, parent_id, author_name, content, is_admin, created_at }) => ({
        id,
        parent_id,
        author_name,
        content,
        is_admin,
        created_at,
      }));

    const payload = JSON.stringify({ comments: approved });
    edgeCache.set(key, { payload, cachedAt: new Date().toISOString() });

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('X-Cache-Status', 'MISS');
    res.send(payload);
  });

  // 5. POST /api/comments
  app.post('/api/comments', async (req, res) => {
    const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang } = req.body || {};
    const isEn = lang === 'en';

    if (honeypot) {
      res.status(200).json({
        success: true,
        message: isEn ? 'Moderated' : 'Terkirim.',
      });
      return;
    }

    const cleanDomain = normalizeDomain(domain);
    const cleanSlug = String(slug || '').trim();
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim();
    const cleanContent = String(content || '').trim();

    if (!cleanDomain || !cleanSlug || !cleanName || !cleanContent) {
      res.status(400).json({
        error: isEn ? 'Name and comment are required.' : 'Nama dan komentar wajib diisi.',
      });
      return;
    }

    if (!isDomainAllowed(cleanDomain)) {
      res.status(403).json({
        error: isEn
          ? `Domain "${cleanDomain}" is not whitelisted.`
          : `Domain "${cleanDomain}" belum terdaftar di whitelist.`,
      });
      return;
    }

    if (cleanContent.length > 2000 || cleanName.length > 60) {
      res.status(400).json({
        error: isEn ? 'Text exceeds maximum length.' : 'Teks melebihi batas panjang.',
      });
      return;
    }

    if (TURNSTILE_SECRET_KEY) {
      try {
        const tsVerify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `secret=${encodeURIComponent(TURNSTILE_SECRET_KEY)}&response=${encodeURIComponent(
            String(turnstile_token || ''),
          )}`,
        });
        const tsResult = (await tsVerify.json()) as { success?: boolean };
        if (!tsResult.success) {
          res.status(403).json({
            error: isEn
              ? 'Security check failed. Please refresh.'
              : 'Verifikasi keamanan gagal. Silakan muat ulang.',
          });
          return;
        }
      } catch {
        res.status(502).json({
          error: isEn ? 'Unable to verify Turnstile token.' : 'Gagal memverifikasi token Turnstile.',
        });
        return;
      }
    }

    // Clamp nesting to strictly 1 level
    let finalParentId: number | null = null;
    if (parent_id !== null && parent_id !== undefined && parent_id !== '') {
      const numericParent = Number(parent_id);
      const parentRow = commentsStore.find((c) => c.id === numericParent);
      if (parentRow) {
        finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
      }
    }

    const record: CommentRecord = {
      id: nextCommentId++,
      domain: cleanDomain,
      page_slug: cleanSlug,
      parent_id: finalParentId,
      author_name: cleanName,
      author_email: cleanEmail,
      content: cleanContent,
      is_admin: 0,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    commentsStore.push(record);

    void dispatchAlerts(record, isEn ? 'EN' : 'ID');

    res.status(201).json({
      success: true,
      id: record.id,
      message: isEn
        ? 'Comment submitted and awaiting moderation.'
        : 'Komentar terkirim dan menunggu moderasi.',
    });
  });

  // 6. Telegram Webhook (production secret route)
  app.post('/api/telegram-webhook/:secret', async (req, res) => {
    const provided = String(req.params.secret || '');
    if (!ADMIN_SECRET || !safeEqual(provided, ADMIN_SECRET)) {
      res.status(401).json({ error: 'Unauthorized webhook secret' });
      return;
    }

    const update = req.body || {};
    if (update.callback_query) {
      const cb = update.callback_query;
      const [action, rawId] = String(cb.data || '').split(':');
      const commentId = Number(rawId);
      if (action === 'approve' || action === 'delete') {
        await handleModerationAction(action, commentId);
        if (TELEGRAM_BOT_TOKEN && cb.id) {
          const statusText =
            action === 'approve'
              ? `✅ Komentar #${commentId} DISETUJUI & tayang!`
              : `🗑️ Komentar #${commentId} DIHAPUS.`;
          await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/answerCallbackQuery`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ callback_query_id: cb.id, text: statusText }),
          }).catch(() => undefined);
        }
      }
    }
    res.send('OK');
  });

  // 7. Admin APIs
  app.get('/api/admin/list', requireAdmin, (_req, res) => {
    const sorted = [...commentsStore].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      return b.created_at.localeCompare(a.created_at);
    });
    res.json({
      comments: sorted,
      stats: {
        total: commentsStore.length,
        pending: commentsStore.filter((c) => c.status === 'pending').length,
        approved: commentsStore.filter((c) => c.status === 'approved').length,
        domains: domainsStore.size,
        cacheEntries: edgeCache.size,
      },
      enforceWhitelist,
    });
  });

  app.post('/api/admin/action', requireAdmin, async (req, res) => {
    const { action, id, domain, slug, reply_content } = req.body || {};
    const result = await handleModerationAction(String(action || ''), Number(id), {
      domain,
      slug,
      reply_content,
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    res.json({ success: true });
  });

  app.get('/api/admin/activity', requireAdmin, (_req, res) => {
    res.json({ notifications: notificationsStore });
  });

  app.post('/api/admin/cache/purge', requireAdmin, (_req, res) => {
    const count = edgeCache.size;
    edgeCache.clear();
    res.json({ success: true, purged: count });
  });

  app.get('/api/admin/domains', requireAdmin, (_req, res) => {
    const list = Array.from(domainsStore.values()).map((d) => ({
      ...d,
      commentCount: commentsStore.filter((c) => c.domain === d.domain).length,
      pendingCount: commentsStore.filter((c) => c.domain === d.domain && c.status === 'pending').length,
    }));
    res.json({ domains: list, enforceWhitelist });
  });

  app.post('/api/admin/domains', requireAdmin, (req, res) => {
    const { domain, label, default_lang } = req.body || {};
    const clean = normalizeDomain(domain);
    if (!clean || !clean.includes('.')) {
      res.status(400).json({ error: 'Please enter a valid domain name (e.g. blog.example.com).' });
      return;
    }
    const langVal = default_lang === 'id' || default_lang === 'en' ? default_lang : 'auto';
    const record: DomainRecord = {
      domain: clean,
      label: String(label || '').trim(),
      default_lang: langVal,
      is_active: true,
      created_at: new Date().toISOString(),
    };
    domainsStore.set(clean, record);
    res.status(201).json({ success: true, domain: record });
  });

  app.patch('/api/admin/domains/:domain', requireAdmin, (req, res) => {
    const clean = normalizeDomain(String(req.params.domain || ''));
    const existing = domainsStore.get(clean);
    if (!existing) {
      res.status(404).json({ error: 'Domain not found' });
      return;
    }
    if (typeof req.body?.is_active === 'boolean') {
      existing.is_active = req.body.is_active;
    }
    if (typeof req.body?.label === 'string') {
      existing.label = req.body.label.trim();
    }
    if (req.body?.default_lang === 'auto' || req.body?.default_lang === 'id' || req.body?.default_lang === 'en') {
      existing.default_lang = req.body.default_lang;
    }
    res.json({ success: true, domain: existing });
  });

  app.delete('/api/admin/domains/:domain', requireAdmin, (req, res) => {
    const clean = normalizeDomain(String(req.params.domain || ''));
    domainsStore.delete(clean);
    res.json({ success: true });
  });

  app.patch('/api/admin/settings', requireAdmin, (req, res) => {
    if (typeof req.body?.enforceWhitelist === 'boolean') {
      enforceWhitelist = req.body.enforceWhitelist;
    }
    res.json({ success: true, enforceWhitelist });
  });

  // Frontend serving (Vite middleware in dev, dist/ in production)
  const isProd = process.env.NODE_ENV === 'production';
  let viteClose: (() => Promise<void>) | null = null;
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, host: HOST, port: PORT, allowedHosts: true, hmr: false },
      appType: 'spa',
    });
    viteClose = () => vite.close();
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = app.listen(PORT, HOST, () => {
    console.log(`komen.web.id server running on http://${HOST}:${PORT}`);
  });

  const shutdown = async () => {
    server.close();
    if (viteClose) await viteClose().catch(() => undefined);
    process.exit(0);
  };
  process.on('SIGTERM', () => {
    void shutdown();
  });
  process.on('SIGINT', () => {
    void shutdown();
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
