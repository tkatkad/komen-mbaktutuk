import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getEmbedScript, getRecentWidgetScript } from './server/embedScript.ts';
import { renderEmbedFrameHTML } from './server/embedFramePage.ts';
import { getCloudflareWorkerSource, WORKER_VERSION } from './server/workerTemplate.ts';
import { getOwnerManageHTML } from './server/ownerPage.ts';
import { getPublicUsersHTML, getWorkerLandingTemplate } from './server/workerPages.ts';
import {
  getSampleTrendingData,
  renderTrendingPageHTML,
  inferCategoryKey,
  type TrendingArticleItem,
  type TrendingDomainItem,
  type TrendingLang,
  type TrendingSort,
} from './server/trendingPages.ts';
import { getTrustPageHTML, getRobotsTxt, getSitemapXml, type TrustPageSlug } from './server/trustPages.ts';
import { renderSubdirHubHTML, renderSubdirArticleHTML } from './server/articleSubdirs.ts';
import { renderMicroForumHTML } from './server/microForumPage.ts';
import { renderMenfessHTML } from './server/menfessPage.ts';
import { renderCommunityHubHTML } from './server/communityHubPage.ts';
import { buildStaticBundleZip, getStaticBundleFiles, STATIC_PAGES_ORIGIN } from './server/staticBundle.ts';
import { getServiceWorkerScript, sendWebPushNotification, type PushSubscriptionInput } from './server/webPush.ts';
import {
  ADSENSE_ADS_TXT,
  APPLE_TOUCH_ICON_BASE64,
  FAVICON_48_PNG_BASE64,
  FAVICON_96_PNG_BASE64,
  FAVICON_ICO_BASE64,
} from './server/brandAssets.ts';
import { currentFooterConfig, updateCurrentFooterConfig, SHARED_FOOTER_CSS, renderSharedFooterHTML } from './server/footerAssets.ts';
import {
  fetchPageContextSafe,
  generateSeedThreadsWithGemini,
  normalizeSeedPayload,
  type SeedStructure,
  type SeedTone,
} from './server/seedHelpers.ts';

interface CommentRecord {
  id: number;
  domain: string;
  page_slug: string;
  parent_id: number | null;
  author_name: string;
  author_email: string;
  content: string;
  is_admin: number;
  likes_count?: number;
  reactions?: Record<string, number>;
  notify_reply?: boolean;
  status: 'pending' | 'approved';
  created_at: string;
  city?: string | null;
  country_code?: string | null;
  network_hash_hex?: string | null;
  is_mobile?: number;
  screen_w?: number | null;
}

interface DomainRecord {
  domain: string;
  label: string;
  default_lang: 'auto' | 'id' | 'en';
  is_active: boolean;
  verify_code?: string;
  is_verified?: boolean;
  verify_rotated?: boolean;
  pin_hash?: string;
  verified_at?: string | null;
  last_seen_at?: string | null;
  last_slug?: string;
  show_public?: boolean;
  hit_count?: number;
  created_at: string;
}

interface OwnerSessionRecord {
  token_hash: string;
  domain: string;
  expires_at: number;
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
const VAPID_PUBLIC_KEY = (process.env.VAPID_PUBLIC_KEY || '').trim();
const VAPID_PRIVATE_KEY = (process.env.VAPID_PRIVATE_KEY || '').trim();
const VAPID_SUBJECT = (process.env.VAPID_SUBJECT || 'mailto:admin@komen.web.id').trim();
const GEMINI_API_KEY = (process.env.GEMINI_API_KEY || '').trim();
const NETWORK_SALT = (process.env.NETWORK_SALT || '').trim();
const WEBHOOK_URL = (process.env.WEBHOOK_URL || '').trim();
const WEBHOOK_SECRET = (process.env.WEBHOOK_SECRET || '').trim();
const MOBILE_ASNS_DEFAULT = new Set([139994, 23693, 4761, 4764, 24203, 17974]);
const REACTION_KEYS = ['helpful', 'insightful', 'fire', 'love', 'check', 'hug', 'cry'] as const;

interface LocalEventDailyRow {
  day: number;
  context: number;
  domain: string;
  city: string;
  country_code: string;
  network_hash_hex: string;
  screen_bucket: number;
  hits: number;
}
const localEventsDaily = new Map<string, LocalEventDailyRow>();

function parseScreenWLocal(val: unknown): number | null {
  const n = Math.round(Number(val));
  return Number.isFinite(n) && n >= 100 && n <= 10000 ? n : null;
}

function screenBucketLocal(w: number | null): number {
  if (w == null || !Number.isFinite(w)) return -1;
  if (w < 360) return 0;
  if (w < 480) return 1;
  if (w < 768) return 2;
  if (w < 1024) return 3;
  if (w < 1440) return 4;
  return 5;
}

function dayKeyUtcLocal(): number {
  const d = new Date();
  return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
}

function getIpPrefixLocal(ip: string): string {
  const raw = String(ip || '').split(',')[0].trim().toLowerCase();
  if (!raw) return '';
  if (raw.includes(':')) {
    const parts = raw.split(':');
    const out: string[] = [];
    for (let i = 0; i < 4; i++) out.push((parts[i] || '0').padStart(4, '0'));
    return `${out.join(':')}::/64`;
  }
  const oct = raw.split('.');
  if (oct.length >= 3) return `${oct.slice(0, 3).join('.')}.0/24`;
  return '';
}

function computeNetworkHashHexLocal(ip: string): string | null {
  if (!NETWORK_SALT) return null;
  const prefix = getIpPrefixLocal(ip);
  if (!prefix) return null;
  return crypto.createHmac('sha256', NETWORK_SALT).update(prefix).digest().subarray(0, 8).toString('hex').toUpperCase();
}

function extractLocalGeo(req: express.Request): { country: string; city: string; isMobile: number; ip: string } {
  const country = String(req.get('cf-ipcountry') || '').trim().toUpperCase().slice(0, 2);
  const city = String(req.get('cf-ipcity') || '').trim().slice(0, 80);
  const asn = Number(req.get('cf-asnumber') || 0);
  const isMobile = asn > 0 && MOBILE_ASNS_DEFAULT.has(asn) ? 1 : 0;
  const ip = String(req.get('cf-connecting-ip') || req.get('x-forwarded-for') || req.ip || '');
  return { country, city, isMobile, ip };
}

function recordLocalEventDaily(req: express.Request, contextCode: number, domain: string, rawScreenW: unknown): void {
  const { country, city, ip } = extractLocalGeo(req);
  const netHex = computeNetworkHashHexLocal(ip) || '';
  const sw = parseScreenWLocal(rawScreenW);
  const bucket = screenBucketLocal(sw);
  const day = dayKeyUtcLocal();
  const cleanDom = normalizeDomain(domain || 'komen.web.id') || 'komen.web.id';
  const key = `${day}|${contextCode}|${cleanDom}|${country}|${city}|${netHex}|${bucket}`;
  const existing = localEventsDaily.get(key);
  if (existing) {
    existing.hits += 1;
  } else {
    localEventsDaily.set(key, {
      day,
      context: contextCode,
      domain: cleanDom,
      city,
      country_code: country,
      network_hash_hex: netHex,
      screen_bucket: bucket,
      hits: 1,
    });
  }
}

// In-memory store replacing Cloudflare D1 & Edge Cache for local Node.js runtime
let nextCommentId = 9;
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
    created_at: new Date(Date.now() - 86400000 * 6).toISOString(),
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
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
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
  {
    id: 5,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: null,
    author_name: 'Dina Larasati',
    author_email: 'ig:@dinalarasati',
    content: 'Enak sekali karena pengunjung bisa isi nomor WA atau IG kalau lupa email.',
    is_admin: 0,
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 6,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: null,
    author_name: 'Budi Santoso',
    author_email: '081234567890',
    content: 'Mode iframe bikin Turnstile cuma perlu 1 hostname komen.web.id untuk semua blog saya.',
    is_admin: 0,
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 7,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: 6,
    author_name: 'Admin',
    author_email: '',
    content: 'Terima kasih! Dengan paginasi per komentar utama, balasan tidak akan pernah terpotong ke halaman berikutnya.',
    is_admin: 1,
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 8,
    domain: 'blog.example.com',
    page_slug: '/panduan-cloudflare-d1',
    parent_id: null,
    author_name: 'Fajar Nugroho',
    author_email: '@fajarnugroho',
    content: 'Paginasi crawlable dengan rel=prev/next dan JSON-LD ini sangat membantu indeksasi artikel panjang.',
    is_admin: 0,
    status: 'approved',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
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
      show_public: false,
      hit_count: 0,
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
      show_public: false,
      hit_count: 0,
      created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
  ],
]);

function isTrackableDomain(domain: string): boolean {
  const d = String(domain || '').trim().toLowerCase();
  if (!d || d.length > 253 || !d.includes('.') || d.startsWith('.') || d.endsWith('.') || d.includes('..')) {
    return false;
  }
  if (!/^[a-z0-9.-]+$/.test(d)) return false;
  return !isBlockedVerifyHost(d);
}

function recordDomainSeen(domain: string, slug: string): void {
  const clean = normalizeDomain(domain);
  if (!isTrackableDomain(clean)) return;
  const cleanSlug = sanitizeSafeSlug(slug || '/').slice(0, 200);
  const now = new Date().toISOString();
  const existing = domainsStore.get(clean);
  if (existing) {
    existing.last_seen_at = now;
    existing.last_slug = cleanSlug;
    existing.hit_count = (existing.hit_count || 0) + 1;
  } else {
    domainsStore.set(clean, {
      domain: clean,
      label: '',
      default_lang: 'auto',
      is_active: !enforceWhitelist,
      show_public: false,
      last_seen_at: now,
      last_slug: cleanSlug,
      hit_count: 1,
      created_at: now,
    });
  }
}

const commentLikesStore = new Set<string>();
const commentReactionsStore = new Set<string>();
const ownerSessionsStore = new Map<string, OwnerSessionRecord>();
const pushSubscriptionsStore = new Map<string, { domain: string } & PushSubscriptionInput>();

function getCommentReactions(c: CommentRecord): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of REACTION_KEYS) out[k] = 0;
  if (c.reactions) {
    for (const k of REACTION_KEYS) {
      out[k] = Math.max(0, Math.round(Number(c.reactions[k]) || 0));
    }
  } else if (c.likes_count && c.likes_count > 0) {
    out.love = Math.max(0, Math.round(Number(c.likes_count) || 0));
  }
  return out;
}

function sha256Hex(str: string): string {
  return crypto.createHash('sha256').update(String(str || '')).digest('hex');
}

function getCookieValue(req: express.Request, name: string): string {
  const header = req.get('Cookie') || '';
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return '';
}

function isBlockedVerifyHost(host: string): boolean {
  const h = String(host || '').toLowerCase().replace(/\.+$/, '');
  if (!h || !h.includes('.')) return true;
  if (h.includes(':') || h.includes('[') || h.includes(']')) return true;
  if (!/^[a-z0-9.-]+$/.test(h)) return true;
  if (h.startsWith('.') || h.includes('..')) return true;
  if (
    h === 'localhost' ||
    h === '0.0.0.0' ||
    h === 'metadata.google.internal' ||
    h.endsWith('.localhost') ||
    h.endsWith('.local') ||
    h.endsWith('.internal') ||
    h.endsWith('.home.arpa')
  ) return true;
  if (/^\d+(\.\d+){0,3}$/.test(h)) return true;
  if (/^0x[0-9a-f]+$/i.test(h)) return true;
  const labels = h.split('.');
  if (labels.some((lbl) => !lbl || lbl.startsWith('-') || lbl.endsWith('-'))) return true;
  return false;
}

const ownerPinRateLimits = new Map<string, { fails: number; resetAt: number }>();
const ownerVerifyRateLimits = new Map<string, { fails: number; resetAt: number }>();
const ownerMagicRateLimits = new Map<string, { fails: number; resetAt: number }>();
const ownerMagicLinksStore = new Map<string, { domain: string; recipient: string; expiresAt: number }>();

function hashOwnerPinNode(pin: string): string {
  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync(String(pin || ''), salt, 100000, 32, 'sha256');
  return `pbkdf2$100000$${salt.toString('hex')}$${derived.toString('hex')}`;
}

function verifyOwnerPinNode(pin: string, storedHash: string): boolean {
  const parts = String(storedHash || '').split('$');
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false;
  const iterations = parseInt(parts[1], 10);
  const saltHex = parts[2];
  const expectedHex = parts[3];
  if (!Number.isFinite(iterations) || iterations < 10000 || !/^[0-9a-f]+$/i.test(saltHex) || !expectedHex) {
    return false;
  }
  const derivedHex = crypto.pbkdf2Sync(String(pin || ''), Buffer.from(saltHex, 'hex'), iterations, 32, 'sha256').toString('hex');
  return safeEqual(derivedHex, expectedHex);
}

function verifyOwnerCsrf(req: express.Request): boolean {
  const xrw = String(req.get('x-requested-with') || '').trim();
  const originHeader = String(req.get('origin') || '').trim();
  const host = String(req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  if (xrw === 'komen-owner') {
    if (!originHeader) return true;
    try {
      return new URL(originHeader).host === host;
    } catch {
      return false;
    }
  }
  if (!originHeader) return false;
  try {
    return new URL(originHeader).host === host;
  } catch {
    return false;
  }
}

function ensureVerifyStateForDomain(domain: string): {
  verifyCode: string;
  isVerified: boolean;
  hasPin: boolean;
  rotatedLegacy: boolean;
} {
  const existing = domainsStore.get(domain);
  if (existing?.verify_code) {
    const isVerified = Boolean(existing.is_verified);
    const isRotated = Boolean(existing.verify_rotated);
    const hasPin = Boolean(existing.pin_hash);
    if (isVerified && !isRotated) {
      const freshCode = `km-${crypto.randomBytes(6).toString('hex')}`;
      existing.verify_code = freshCode;
      existing.verify_rotated = true;
      return { verifyCode: freshCode, isVerified: true, hasPin, rotatedLegacy: true };
    }
    return { verifyCode: existing.verify_code, isVerified, hasPin, rotatedLegacy: false };
  }
  const code = `km-${crypto.randomBytes(6).toString('hex')}`;
  if (existing) {
    existing.verify_code = code;
    existing.verify_rotated = false;
    return {
      verifyCode: code,
      isVerified: Boolean(existing.is_verified),
      hasPin: Boolean(existing.pin_hash),
      rotatedLegacy: false,
    };
  }
  domainsStore.set(domain, {
    domain,
    label: '',
    default_lang: 'auto',
    is_active: false,
    verify_code: code,
    is_verified: false,
    verify_rotated: false,
    pin_hash: '',
    verified_at: null,
    created_at: new Date().toISOString(),
  });
  return { verifyCode: code, isVerified: false, hasPin: false, rotatedLegacy: false };
}

function requireOwnerSession(req: express.Request): { domain: string } | null {
  const rawToken = getCookieValue(req, 'komen_owner_session');
  if (!rawToken) return null;
  const hash = sha256Hex(rawToken);
  const sess = ownerSessionsStore.get(hash);
  if (!sess) return null;
  if (sess.expires_at < Date.now()) {
    ownerSessionsStore.delete(hash);
    return null;
  }
  return { domain: sess.domain };
}

async function dispatchWebPush(
  origin: string,
  payload: { domain: string; slug: string; name: string; content: string },
): Promise<{ sent: number; removed: number }> {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) return { sent: 0, removed: 0 };
  const subs = Array.from(pushSubscriptionsStore.values()).filter((s) => s.domain === payload.domain);
  if (!subs.length) return { sent: 0, removed: 0 };

  let sent = 0;
  let removed = 0;
  const msg = {
    title: `Komentar baru di ${payload.domain}`,
    body: `${payload.name}: ${payload.content.slice(0, 120)}`,
    domain: payload.domain,
    tag: `komen-${payload.domain}`,
    url: `${origin}/kelola?domain=${encodeURIComponent(payload.domain)}&slug=${encodeURIComponent(payload.slug || '/')}`,
  };
  await Promise.all(
    subs.map(async (sub) => {
      try {
        const res = await sendWebPushNotification(sub, msg, {
          publicKey: VAPID_PUBLIC_KEY,
          privateKey: VAPID_PRIVATE_KEY,
          subject: VAPID_SUBJECT,
        });
        if (res.status === 404 || res.status === 410) {
          pushSubscriptionsStore.delete(sub.endpoint);
          removed++;
        } else if (res.ok) {
          sent++;
        }
      } catch {
        // Ignore single subscription failure
      }
    }),
  );
  return { sent, removed };
}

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

interface PaginationMeta {
  page: number;
  limit: number;
  totalRoots: number;
  totalComments: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
}

function parsePaginationParams(rawPage: unknown, rawLimit: unknown): { page: number; limit: number } {
  const pageNum = Number.parseInt(String(rawPage ?? '1'), 10);
  const limitNum = Number.parseInt(String(rawLimit ?? '10'), 10);
  const page = Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1;
  const limit = Number.isFinite(limitNum) ? Math.min(50, Math.max(1, limitNum)) : 10;
  return { page, limit };
}

function getCacheKey(domain: string, slug: string, page: number, limit: number): string {
  return `${domain.trim().toLowerCase()}::${slug.trim()}::${page}::${limit}`;
}

function purgeCommentCache(domain: string, slug: string): void {
  const prefix = `${domain.trim().toLowerCase()}::${slug.trim()}::`;
  for (const key of edgeCache.keys()) {
    if (key.startsWith(prefix)) {
      edgeCache.delete(key);
    }
  }
}

function isDomainAllowed(domain: string): boolean {
  if (normalizeDomain(domain) === 'komen.web.id') return true;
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
    .replace(/:\d+$/, '')
    .replace(/\.+$/, '');
}

function cleanControlChars(str: unknown): string {
  return String(str == null ? '' : str).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

function isValidDomainSyntax(domain: string): boolean {
  const d = String(domain || '').trim().toLowerCase();
  if (!d || d.length > 253 || d.startsWith('.') || d.endsWith('.') || d.includes('..')) {
    return false;
  }
  return /^[a-z0-9.-]+$/.test(d);
}

function sanitizeSafeSlug(rawSlug: unknown): string {
  const cleaned = cleanControlChars(rawSlug || '/').replace(/[\r\n\t]+/g, '').trim();
  if (!cleaned) return '/';
  const withSlash = cleaned.startsWith('/') ? cleaned : '/' + cleaned;
  return withSlash.replace(/^\/{2,}/, '/').slice(0, 300);
}

function isStandardHttpPort(u: URL): boolean {
  if (!u.port) return true;
  return (u.protocol === 'https:' && u.port === '443') || (u.protocol === 'http:' && u.port === '80');
}

function isSafeHttpsEndpoint(rawUrl: string): boolean {
  const s = String(rawUrl || '').trim();
  if (!s || s.length > 500 || !s.startsWith('https://')) return false;
  try {
    const u = new URL(s);
    if (u.protocol !== 'https:' || u.username || u.password) return false;
    if (u.port && u.port !== '443') return false;
    return !isBlockedVerifyHost(normalizeDomain(u.hostname));
  } catch {
    return false;
  }
}

const publicRateLimits = new Map<string, { count: number; resetAt: number }>();

function bumpLocalRateLimit(key: string, maxHits: number, windowMs: number): boolean {
  const now = Date.now();
  if (publicRateLimits.size > 5000) {
    for (const [k, v] of publicRateLimits.entries()) {
      if (v.resetAt <= now) publicRateLimits.delete(k);
    }
  }
  const existing = publicRateLimits.get(key);
  if (existing && existing.resetAt > now) {
    if (existing.count >= maxHits) return false;
    existing.count += 1;
    return true;
  }
  publicRateLimits.set(key, { count: 1, resetAt: now + windowMs });
  return true;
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

function detectContactLabel(raw: string): string {
  const val = String(raw || '').trim();
  if (!val) return '';
  const lower = val.toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Email';
  if (lower.startsWith('wa:') || lower.startsWith('whatsapp:') || (/^[\d+\-\s().]{8,20}$/.test(val) && val.replace(/\D/g, '').length >= 8)) return 'WA';
  if (lower.includes('instagram.com/') || lower.startsWith('ig:') || lower.startsWith('instagram:')) return 'IG';
  if (lower.includes('t.me/') || lower.startsWith('tg:') || lower.startsWith('telegram:')) return 'TG';
  if (lower.includes('facebook.com/') || lower.includes('fb.com/') || lower.startsWith('fb:') || lower.startsWith('facebook:')) return 'FB';
  if (lower.includes('x.com/') || lower.includes('twitter.com/') || lower.startsWith('x:') || lower.startsWith('twitter:')) return 'X';
  if (val.startsWith('@')) return '@Handle';
  return 'Kontak';
}

function buildPaginationLinkHeader(
  origin: string,
  domain: string,
  slug: string,
  pagination: PaginationMeta,
): string {
  const links: string[] = [];
  const makeUrl = (p: number) =>
    `${origin}/api/comments?domain=${encodeURIComponent(domain)}&slug=${encodeURIComponent(slug)}&page=${p}&limit=${pagination.limit}`;
  if (pagination.hasPrev) {
    links.push(`<${makeUrl(Math.min(pagination.page - 1, pagination.totalPages))}>; rel="prev"`);
  }
  if (pagination.hasNext) {
    links.push(`<${makeUrl(pagination.page + 1)}>; rel="next"`);
  }
  return links.join(', ');
}

function buildCommentsJsonLd(
  domain: string,
  slug: string,
  comments: Array<{ id: number; parent_id: number | null; author_name: string; content: string; is_admin: number; created_at: string }>,
  pagination: PaginationMeta,
) {
  const pageUrl = `https://${domain}${slug.startsWith('/') ? slug : `/${slug}`}`;
  const currentCollectionUrl = pagination.page > 1 ? `${pageUrl}?komen_page=${pagination.page}` : pageUrl;
  const parents = comments.filter((c) => !c.parent_id);
  const children = comments.filter((c) => Boolean(c.parent_id));

  const graph: Array<Record<string, unknown>> = [
    {
      '@type': 'CollectionPage',
      '@id': `${currentCollectionUrl}#komen-page`,
      url: currentCollectionUrl,
      numberOfItems: pagination.totalRoots,
      mainEntityOfPage: pageUrl,
    },
    ...parents.map((p) => {
      const replies = children.filter((r) => r.parent_id === p.id);
      return {
        '@type': 'Comment',
        '@id': `${pageUrl}#komen-${p.id}`,
        url: `${pageUrl}#komen-${p.id}`,
        text: p.content,
        datePublished: p.created_at,
        author: { '@type': 'Person', name: p.author_name },
        about: { '@type': 'WebPage', '@id': pageUrl },
        ...(replies.length
          ? {
              comment: replies.map((r) => ({
                '@type': 'Comment',
                '@id': `${pageUrl}#komen-${r.id}`,
                url: `${pageUrl}#komen-${r.id}`,
                text: r.content,
                datePublished: r.created_at,
                author: { '@type': 'Person', name: r.author_name },
              })),
            }
          : {}),
      };
    }),
  ];

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

async function dispatchAlerts(comment: CommentRecord, lang: 'ID' | 'EN'): Promise<void> {
  const contactTag = detectContactLabel(comment.author_email);
  const contactLine = comment.author_email ? `\n📇 Kontak: ${comment.author_email} (${contactTag})` : '';
  const text = `💬 Komentar Baru (#${comment.id}) [${lang}]\n🌐 Domain: ${comment.domain}\n📄 Halaman: ${comment.page_slug}\n👤 Nama: ${comment.author_name}${contactLine}\n\n"${comment.content}"\n\n⏳ Status: Menunggu persetujuan Anda via Telegram.`;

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

  if (WEBHOOK_URL && /^https?:\/\//i.test(WEBHOOK_URL)) {
    try {
      const snippet = String(comment.content || '').slice(0, 300);
      const slugPath = String(comment.page_slug || '/').startsWith('/') ? comment.page_slug : `/${comment.page_slug}`;
      const pageUrl = `https://${comment.domain}${slugPath}`;
      let bodyObj: Record<string, unknown>;
      if (/discord\.com\/api\/webhooks|discordapp\.com\/api\/webhooks/i.test(WEBHOOK_URL)) {
        bodyObj = {
          content: `💬 Komentar Baru (#${comment.id}) di **${comment.domain}**`,
          embeds: [{ title: `${comment.author_name} • ${comment.page_slug}`, description: snippet, url: pageUrl, color: 2450411 }],
        };
      } else if (/hooks\.slack\.com\//i.test(WEBHOOK_URL)) {
        bodyObj = {
          text: `*Komentar Baru (#${comment.id})* di *${comment.domain}${slugPath}*\n*${comment.author_name}*: ${snippet}\n<${pageUrl}|Lihat Halaman>`,
        };
      } else {
        bodyObj = {
          event: 'comment.created',
          id: comment.id,
          domain: comment.domain,
          slug: comment.page_slug,
          url: pageUrl,
          author_name: comment.author_name,
          content: comment.content,
          lang,
          created_at: comment.created_at,
        };
      }
      const rawBody = JSON.stringify(bodyObj);
      const headers: Record<string, string> = { 'Content-Type': 'application/json', 'User-Agent': 'komen.web.id-webhook/1.0' };
      if (WEBHOOK_SECRET) {
        headers['X-Komen-Signature'] = crypto.createHmac('sha256', WEBHOOK_SECRET).update(rawBody).digest('hex');
      }
      await fetch(WEBHOOK_URL, { method: 'POST', headers, body: rawBody });
    } catch {
      // Ignore webhook delivery failures in local preview
    }
  }

  if (notificationsStore.length > 50) {
    notificationsStore.length = 50;
  }
}

function signReplyUnsubLocal(cid: number): string {
  const secret = ADMIN_SECRET || NETWORK_SALT || RESEND_API_KEY || 'local-dev-unsub';
  return crypto.createHmac('sha256', secret).update(`reply-unsub:${cid}`).digest('hex').slice(0, 32);
}

async function maybeSendReplyNotificationLocal(reply: CommentRecord, origin: string): Promise<void> {
  if (!RESEND_API_KEY || reply.status !== 'approved' || !reply.parent_id) return;
  const parent = commentsStore.find((c) => c.id === reply.parent_id);
  if (!parent || !parent.notify_reply) return;
  const toEmail = String(parent.author_email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(toEmail)) return;
  if (toEmail.toLowerCase() === String(reply.author_email || '').trim().toLowerCase()) return;

  const slugPath = String(reply.page_slug || '/').startsWith('/') ? reply.page_slug : `/${reply.page_slug}`;
  const articleUrl = `https://${reply.domain}${slugPath}#komen-${reply.id}`;
  const unsubUrl = `${origin.replace(/\/+$/, '')}/api/reply-unsub?id=${encodeURIComponent(String(parent.id))}&sig=${encodeURIComponent(signReplyUnsubLocal(parent.id))}`;
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: RESEND_FROM_EMAIL,
        to: [toEmail],
        subject: `Balasan baru untuk komentar Anda di ${reply.domain}`,
        text: [
          `Halo ${parent.author_name || 'Pembaca'},`,
          '',
          `${reply.author_name || 'Admin'} membalas komentar Anda di ${reply.domain}${slugPath}:`,
          `"${String(reply.content || '').slice(0, 400)}"`,
          '',
          `Lihat diskusi: ${articleUrl}`,
          `Berhenti berlangganan notifikasi balasan ini: ${unsubUrl}`,
        ].join('\n'),
      }),
    });
  } catch {
    // Ignore mail transport errors in preview
  }
}

async function handleModerationAction(
  action: string,
  commentId: number,
  extra?: { domain?: string; slug?: string; reply_content?: string; origin?: string },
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
    if (existing.parent_id && extra?.origin) {
      void maybeSendReplyNotificationLocal(existing, extra.origin);
    }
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
    const replyRec: CommentRecord = {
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
    };
    commentsStore.push(replyRec);
    if (extra?.origin) {
      void maybeSendReplyNotificationLocal(replyRec, extra.origin);
    }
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

  // Dynamic CORS for multi-tenant embed script & comment API (never wildcard on /api/owner/*)
  app.use((req, res, next) => {
    if (req.path.startsWith('/api/owner/')) {
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
      res.setHeader('Cache-Control', 'no-store, private');
      res.setHeader('Vary', 'Origin, Cookie');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
      return;
    }
    const origin = req.get('Origin') || '*';
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Expose-Headers', 'X-Cache-Status, Link');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  // 1. Embed Widget Script & Recent Comments Script
  app.get('/embed.js', (req, res) => {
    const apiBase = resolveOrigin(req);
    const script = getEmbedScript(apiBase);
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(script);
  });

  app.get('/recent.js', (req, res) => {
    const apiBase = resolveOrigin(req);
    const script = getRecentWidgetScript(apiBase);
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache');
    res.send(script);
  });

  // 1b. Embed Iframe Page (keeps Turnstile on single hostname)
  app.get('/embed', (req, res) => {
    const rawLang = String(req.query.lang || 'id').toLowerCase();
    const rawTheme = String(req.query.theme || 'light').toLowerCase();
    const { page, limit } = parsePaginationParams(req.query.page, req.query.limit);
    const colors: Record<string, string> = {};
    for (const key of ['bg', 'surface', 'text', 'body', 'muted', 'border', 'accent', 'accentHover']) {
      if (typeof req.query[key] === 'string' && req.query[key]) {
        colors[key] = String(req.query[key]);
      }
    }
    const rawTipUrl = String(req.query.tipUrl || '').trim();
    const tipUrl = /^https?:\/\//i.test(rawTipUrl) ? rawTipUrl.slice(0, 300) : '';
    const tipLabel = tipUrl ? String(req.query.tipLabel || '').trim().slice(0, 40) : '';
    const embedDomain = normalizeDomain(String(req.query.domain || 'localhost'));
    if (!isValidDomainSyntax(embedDomain)) {
      res.status(400).type('text').send('Invalid domain');
      return;
    }
    const embedSlug = sanitizeSafeSlug(req.query.slug || '/');
    recordDomainSeen(embedDomain, embedSlug);
    const html = renderEmbedFrameHTML({
      domain: embedDomain,
      slug: embedSlug,
      lang: rawLang.startsWith('en') ? 'en' : 'id',
      theme: rawTheme === 'dark' || rawTheme === 'auto' ? rawTheme : 'light',
      siteKey: TURNSTILE_SITE_KEY,
      forceTurnstile: req.query.turnstile === 'force',
      page,
      limit,
      tipUrl,
      tipLabel,
      colors,
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(html);
  });

  // 1b-2. Public Frontpage Landing Page (/)
  app.get(['/', '/frontpage'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=120');
    res.send(getWorkerLandingTemplate(resolveOrigin(req)));
  });

  // 1c. Public Opt-In Directory (/pengguna), Owner Moderation Page (/kelola) & Service Worker (/sw.js)
  app.get(['/pengguna', '/pengguna/'], (req, res) => {
    const approved = Array.from(domainsStore.values())
      .filter((d) => d.show_public && d.is_active && isTrackableDomain(d.domain))
      .sort((a, b) => String(b.last_seen_at || b.created_at).localeCompare(String(a.last_seen_at || a.created_at)))
      .slice(0, 200)
      .map((d) => ({ domain: d.domain, label: d.label }));
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=120');
    res.send(getPublicUsersHTML(resolveOrigin(req), approved));
  });

  app.get(
    [
      '/trending-topics-100-indonesia',
      '/trending-topics-100-indonesia/',
      '/trending-topics-100-english',
      '/trending-topics-100-english/',
    ],
    (req, res) => {
      const lang: TrendingLang = req.path.includes('english') ? 'en' : 'id';
      const sort: TrendingSort = req.query.sort === 'latest' ? 'latest' : 'best';
      const category = String(req.query.cat || 'all').toLowerCase();
      const rawPage = parseInt(String(req.query.page || '1'), 10);
      const page = Number.isFinite(rawPage) && rawPage > 0 ? Math.min(5, rawPage) : 1;

      const eligibleDomains = new Map<string, DomainRecord>();
      for (const d of domainsStore.values()) {
        if (
          d.show_public &&
          d.is_active &&
          isTrackableDomain(d.domain) &&
          (d.default_lang === 'auto' || d.default_lang === lang)
        ) {
          eligibleDomains.set(d.domain, d);
        }
      }

      const groupMap = new Map<string, {
        domain: string;
        page_slug: string;
        label: string;
        comments: CommentRecord[];
        lastAt: string;
        totalLikes: number;
      }>();
      const domAggMap = new Map<string, { domain: string; label: string; count: number; slugs: Set<string> }>();

      for (const c of commentsStore) {
        if (c.status !== 'approved') continue;
        const domRec = eligibleDomains.get(c.domain);
        if (!domRec) continue;

        const slug = String(c.page_slug || '/').trim() || '/';
        const key = `${c.domain}::${slug}`;
        const likes = Math.max(0, Number(c.likes_count) || 0);
        const existing = groupMap.get(key);
        if (existing) {
          existing.comments.push(c);
          existing.totalLikes += likes;
          if (c.created_at > existing.lastAt) existing.lastAt = c.created_at;
        } else {
          groupMap.set(key, {
            domain: c.domain,
            page_slug: slug,
            label: domRec.label || '',
            comments: [c],
            lastAt: c.created_at,
            totalLikes: likes,
          });
        }

        const domAgg = domAggMap.get(c.domain);
        if (domAgg) {
          domAgg.count += 1;
          domAgg.slugs.add(slug);
        } else {
          domAggMap.set(c.domain, {
            domain: c.domain,
            label: domRec.label || '',
            count: 1,
            slugs: new Set([slug]),
          });
        }
      }

      let items: TrendingArticleItem[];
      let topDomains: TrendingDomainItem[];
      let isSimulated = false;

      if (groupMap.size > 0) {
        items = Array.from(groupMap.values()).map((g) => ({
          domain: g.domain,
          page_slug: g.page_slug,
          category: inferCategoryKey(g.domain, g.page_slug, g.label),
          comment_count: g.comments.length,
          total_likes: g.totalLikes,
          last_comment_at: g.lastAt,
          top_comments: g.comments.map((c) => ({
            id: c.id,
            author_name: c.author_name,
            content: c.content,
            likes_count: c.likes_count || 0,
            is_admin: c.is_admin,
            created_at: c.created_at,
          })),
        }));
        topDomains = Array.from(domAggMap.values())
          .sort((a, b) => b.count - a.count)
          .slice(0, 6)
          .map((d) => ({
            domain: d.domain,
            label: d.label,
            comment_count: d.count,
            page_count: d.slugs.size,
          }));
      } else {
        const sample = getSampleTrendingData(lang);
        items = sample.items;
        topDomains = sample.topDomains;
        isSimulated = true;
      }

      const html = renderTrendingPageHTML({
        lang,
        origin: resolveOrigin(req),
        sort,
        category,
        page,
        perPage: 20,
        totalUrls: items.length,
        items,
        topDomains,
        isSimulated,
      });

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.send(html);
    },
  );

  // 1d. Static AdSense Trust Pages, ads.txt, robots.txt & sitemap.xml
  app.get('/ads.txt', (_req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(ADSENSE_ADS_TXT);
  });

  app.get('/robots.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(getRobotsTxt(resolveOrigin(req)));
  });

  app.get('/sitemap.xml', (req, res) => {
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(getSitemapXml(resolveOrigin(req)));
  });

  app.get(
    [
      '/tentang',
      '/tentang/',
      '/kontak',
      '/kontak/',
      '/privasi',
      '/privasi/',
      '/ketentuan',
      '/ketentuan/',
      '/disclaimer',
      '/disclaimer/',
      '/ide-kreatif',
      '/ide-kreatif/',
    ],
    (req, res) => {
      const slug = req.path.replace(/^\/+|\/+$/g, '') as TrustPageSlug;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=300');
      res.send(getTrustPageHTML(slug, resolveOrigin(req)));
    },
  );

  app.get(['/form-komentar', '/form-komentar/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderSubdirHubHTML('id', resolveOrigin(req)));
  });

  app.get(['/comment-form', '/comment-form/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderSubdirHubHTML('en', resolveOrigin(req)));
  });

  app.get(
    [
      '/form-komentar/membuat-website-forum-mikro-komunitas-sekolah-hobi',
      '/form-komentar/membuat-website-forum-mikro-komunitas-sekolah-hobi/',
    ],
    (_req, res) => {
      res.redirect(301, '/form-komentar/membuat-website-forum-mikro');
    },
  );

  app.get(
    [
      '/comment-form/building-micro-forum-websites-for-schools-and-communities',
      '/comment-form/building-micro-forum-websites-for-schools-and-communities/',
    ],
    (_req, res) => {
      res.redirect(301, '/comment-form/building-micro-forum-website-from-scratch');
    },
  );

  app.get(['/form-komentar/:slug', '/form-komentar/:slug/'], (req, res) => {
    const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : String(req.params.slug || '');
    const out = renderSubdirArticleHTML('id', slug, resolveOrigin(req));
    res.status(out.status);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', out.status === 200 ? 'public, max-age=300' : 'no-store');
    res.send(out.html);
  });

  app.get(['/comment-form/:slug', '/comment-form/:slug/'], (req, res) => {
    const slug = Array.isArray(req.params.slug) ? req.params.slug[0] : String(req.params.slug || '');
    const out = renderSubdirArticleHTML('en', slug, resolveOrigin(req));
    res.status(out.status);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', out.status === 200 ? 'public, max-age=300' : 'no-store');
    res.send(out.html);
  });

  app.get(['/forum-mikro', '/forum-mikro/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderMicroForumHTML('id', resolveOrigin(req)));
  });

  app.get(['/micro-forum', '/micro-forum/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderMicroForumHTML('en', resolveOrigin(req)));
  });

  app.get(['/menfess', '/menfess/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderMenfessHTML('id', resolveOrigin(req)));
  });

  app.get(['/confession', '/confession/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderMenfessHTML('en', resolveOrigin(req)));
  });

  app.get(['/komunitas', '/komunitas/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderCommunityHubHTML('id', resolveOrigin(req)));
  });

  app.get(['/community', '/community/'], (req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(renderCommunityHubHTML('en', resolveOrigin(req)));
  });

  app.get(['/kelola', '/kelola/'], (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.send(getOwnerManageHTML());
  });

  app.use((req, res, next) => {
    if (
      req.path === '/ambil-kode-widget.html' ||
      req.path === '/demo-widget.html' ||
      req.path === '/ide-kreatif/diary-kalender' ||
      req.path === '/creative-ideas/calendar-diary'
    ) {
      const origin = resolveOrigin(req);
      res.setHeader('Link', `<${origin}${req.path}>; rel="canonical"`);
    }
    next();
  });

  app.get(['/ambil-kode-widget', '/ambil-kode-widget/'], (_req, res) => {
    res.redirect(301, '/ambil-kode-widget.html');
  });

  app.get(['/demo-widget', '/demo-widget/'], (_req, res) => {
    res.redirect(301, '/demo-widget.html');
  });

  app.get(
    [
      '/contoh-diary-kalender',
      '/contoh-diary-kalender/',
      '/contoh-diary-kalender.html',
    ],
    (_req, res) => {
      res.redirect(301, '/ide-kreatif/diary-kalender');
    },
  );

  app.get('/ide-kreatif/diary-kalender', (req, res) => {
    const rawPath = (req.originalUrl || req.url || '').split('?')[0];
    if (rawPath === '/ide-kreatif/diary-kalender/') {
      res.redirect(301, '/ide-kreatif/diary-kalender');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.sendFile(path.resolve(process.cwd(), 'public/contoh-diary-kalender.html'));
  });

  app.get('/creative-ideas/calendar-diary', (req, res) => {
    const rawPath = (req.originalUrl || req.url || '').split('?')[0];
    if (rawPath === '/creative-ideas/calendar-diary/') {
      res.redirect(301, '/creative-ideas/calendar-diary');
      return;
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.sendFile(path.resolve(process.cwd(), 'public/creative-ideas-calendar-diary.html'));
  });

  app.get('/favicon.ico', (_req, res) => {
    res.setHeader('Content-Type', 'image/x-icon');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(Buffer.from(FAVICON_ICO_BASE64, 'base64'));
  });

  app.get(['/favicon-48x48.png', '/favicon-96x96.png', '/apple-touch-icon.png'], (req, res) => {
    const b64 =
      req.path === '/favicon-48x48.png'
        ? FAVICON_48_PNG_BASE64
        : req.path === '/favicon-96x96.png'
          ? FAVICON_96_PNG_BASE64
          : APPLE_TOUCH_ICON_BASE64;
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=604800');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.send(Buffer.from(b64, 'base64'));
  });

  const HERO_PORTRAIT_FILES: Record<string, string> = {
    'hero-emerald-editor.jpg': 'hero_emerald_editor_1798122414133.jpg',
    'hero-midnight-editor.jpg': 'hero_midnight_editor_1798121937276.jpg',
    'hero-terracotta-hijab.jpg': 'hero_terracotta_hijab_1798122416163.jpg',
    'hero-violet-editor.jpg': 'hero_violet_editor_1798122415734.jpg',
    'hero-rose-noir-hijab.jpg': 'hero_rose_noir_hijab_1798122415062.jpg',
    'hero-oceanic-teal-editor.jpg': 'hero_oceanic_teal_editor_1798122416003.jpg',
    'hero-crimson-glasses.jpg': 'hero_crimson_glasses_editor_1798151158335.jpg',
    'hero-teal-glasses.jpg': 'hero_teal_glasses_editor_1798151160146.jpg',
    'hero-amber-glasses.jpg': 'hero_amber_glasses_editor_1798151157966.jpg',
  };

  app.get('/images/:filename', async (req, res, next) => {
    const fname = String(req.params.filename || '');
    const srcName = HERO_PORTRAIT_FILES[fname];
    if (!srcName) {
      next();
      return;
    }
    const publicImg = path.resolve(process.cwd(), 'public/images', fname);
    const srcImg = path.resolve(process.cwd(), 'src/assets/images', srcName);
    let target = '';
    try {
      await fs.access(publicImg);
      target = publicImg;
    } catch {
      try {
        await fs.access(srcImg);
        target = srcImg;
      } catch {
        res.status(404).type('text/plain').send('Not Found');
        return;
      }
    }
    res.setHeader('Content-Type', 'image/jpeg');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('X-Komen-Worker-Version', WORKER_VERSION);
    res.sendFile(target);
  });

  app.get('/sw.js', (_req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Service-Worker-Allowed', '/');
    res.send(getServiceWorkerScript());
  });

  // Baseline SHA-256 prefix of schema.sql matching the previous worker.js release
  const PREVIOUS_WORKER_SCHEMA_HASH = 'cda83e10';
  const WORKER_SOURCE_FILES = [
    'server/workerTemplate.ts',
    'server/embedScript.ts',
    'server/embedFramePage.ts',
    'server/workerPages.ts',
    'server/trendingPages.ts',
    'server/trustPages.ts',
    'server/ideasPage.ts',
    'server/articleSubdirs.ts',
    'server/microForumPage.ts',
    'server/menfessPage.ts',
    'server/footerAssets.ts',
    'server/ownerPage.ts',
    'server/importHelper.ts',
    'server/webPush.ts',
    'server/brandAssets.ts',
  ];

  async function getWorkerMeta() {
    const source = getCloudflareWorkerSource();
    const lines = source.split('\n').length;
    const bytes = Buffer.byteLength(source, 'utf-8');

    let latestWorkerMtimeMs = 0;
    for (const rel of WORKER_SOURCE_FILES) {
      try {
        const st = await fs.stat(path.resolve(process.cwd(), rel));
        if (st.mtimeMs > latestWorkerMtimeMs) latestWorkerMtimeMs = st.mtimeMs;
      } catch {
        // Ignore missing optional file
      }
    }

    const schemaPath = path.resolve(process.cwd(), 'schema.sql');
    let schemaUpdatedAt = '';
    let schemaHash = PREVIOUS_WORKER_SCHEMA_HASH;
    try {
      const [schemaSql, schemaStat] = await Promise.all([
        fs.readFile(schemaPath, 'utf-8'),
        fs.stat(schemaPath),
      ]);
      schemaUpdatedAt = schemaStat.mtime.toISOString();
      schemaHash = crypto.createHash('sha256').update(schemaSql.trim()).digest('hex').slice(0, 8);
    } catch {
      // Fallback to baseline if unreadable
    }

    return {
      source,
      updatedAt: latestWorkerMtimeMs ? new Date(latestWorkerMtimeMs).toISOString() : new Date().toISOString(),
      lines,
      bytes,
      schemaUpdatedAt,
      schemaHash,
      schemaChanged: schemaHash !== PREVIOUS_WORKER_SCHEMA_HASH,
    };
  }

  app.get('/api/worker-version', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Komen-Worker-Version', WORKER_VERSION);
    res.json({
      service: 'komen.web.id',
      version: WORKER_VERSION,
      heroImagesBase: 'https://img.komen.web.id',
      staticPagesOrigin: STATIC_PAGES_ORIGIN,
      heroImages: Object.keys(HERO_PORTRAIT_FILES),
    });
  });

  // 2. Downloadable Cloudflare Worker, Static HTML ZIP & D1 Schema
  app.get('/api/worker-meta', async (_req, res) => {
    const meta = await getWorkerMeta();
    const staticFiles = getStaticBundleFiles();
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Komen-Worker-Version', WORKER_VERSION);
    res.json({
      version: WORKER_VERSION,
      heroImagesBase: 'https://img.komen.web.id',
      heroImagesCount: Object.keys(HERO_PORTRAIT_FILES).length,
      staticPagesOrigin: STATIC_PAGES_ORIGIN,
      staticPagesCount: staticFiles.length,
      updatedAt: meta.updatedAt,
      lines: meta.lines,
      bytes: meta.bytes,
      schemaUpdatedAt: meta.schemaUpdatedAt,
      schemaHash: meta.schemaHash,
      schemaChanged: meta.schemaChanged,
    });
  });

  app.get('/api/static-bundle.zip', (_req, res) => {
    const zip = buildStaticBundleZip();
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Length', String(zip.buffer.length));
    res.setHeader('Content-Disposition', 'attachment; filename="komen-static-pages.zip"');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Static-Bundle-Files', String(zip.fileCount));
    res.setHeader('X-Static-Bundle-Raw-Bytes', String(zip.rawBytes));
    res.end(zip.buffer);
  });

  app.get('/worker.js', async (_req, res) => {
    const meta = await getWorkerMeta();
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Komen-Worker-Version', WORKER_VERSION);
    res.setHeader('X-Worker-Updated-At', meta.updatedAt);
    res.setHeader('X-Worker-Lines', String(meta.lines));
    res.setHeader('X-Schema-Hash', meta.schemaHash);
    res.setHeader('X-Schema-Changed', meta.schemaChanged ? '1' : '0');
    res.send(meta.source);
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
      hasGeminiKey: Boolean(GEMINI_API_KEY),
      cacheEntries: edgeCache.size,
      integrations: {
        turnstile: Boolean(TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY),
        telegram: Boolean(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID),
        resend: Boolean(RESEND_API_KEY && NOTIFY_EMAIL),
        webhook: Boolean(WEBHOOK_URL),
      },
      schemaReady: true,
    });
  });

  app.get('/api/public-footer', (_req, res) => {
    res.json(currentFooterConfig);
  });

  // 4. GET /api/comments?domain=...&slug=...&page=1&limit=10 (parent-aware pagination + Edge Cache)
  app.get('/api/comments', (req, res) => {
    const domain = normalizeDomain(String(req.query.domain || ''));
    const rawSlug = String(req.query.slug || '').trim();
    const slug = rawSlug ? sanitizeSafeSlug(rawSlug) : '';
    if (!domain || !isValidDomainSyntax(domain) || !slug) {
      res.status(400).json({ error: 'Missing or invalid domain or slug' });
      return;
    }

    if (!isDomainAllowed(domain)) {
      res.status(403).json({
        error: `Domain "${domain}" is not registered in the whitelist.`,
      });
      return;
    }

    const origin = resolveOrigin(req);
    const { page, limit } = parsePaginationParams(req.query.page, req.query.limit);
    const key = getCacheKey(domain, slug, page, limit);
    const wantsJsonLd = String(req.query.format || '').toLowerCase() === 'jsonld';
    const cached = edgeCache.get(key);
    if (cached) {
      const parsed = JSON.parse(cached.payload) as {
        comments: Array<{ id: number; parent_id: number | null; author_name: string; content: string; is_admin: number; created_at: string }>;
        pagination: PaginationMeta;
      };
      const linkHeader = buildPaginationLinkHeader(origin, domain, slug, parsed.pagination);
      if (linkHeader) res.setHeader('Link', linkHeader);
      res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
      res.setHeader('X-Cache-Status', 'HIT');
      if (wantsJsonLd) {
        res.setHeader('Content-Type', 'application/ld+json; charset=utf-8');
        res.send(JSON.stringify(buildCommentsJsonLd(domain, slug, parsed.comments, parsed.pagination)));
        return;
      }
      res.setHeader('Content-Type', 'application/json');
      res.send(cached.payload);
      return;
    }

    const pageApproved = commentsStore.filter(
      (c) => c.domain === domain && c.page_slug === slug,
    );
    const pendingCount = pageApproved.filter((c) => c.status === 'pending').length;
    const allApproved = pageApproved
      .filter((c) => c.status === 'approved')
      .sort((a, b) => a.created_at.localeCompare(b.created_at));

    const allRoots = allApproved.filter((c) => c.parent_id === null);
    const totalRoots = allRoots.length;
    const totalComments = allApproved.length;
    const totalPages = Math.max(1, Math.ceil(totalRoots / limit));
    const offset = (page - 1) * limit;
    const pageRoots = allRoots.slice(offset, offset + limit);
    const rootIdSet = new Set(pageRoots.map((r) => r.id));
    const pageReplies = allApproved.filter((c) => c.parent_id !== null && rootIdSet.has(c.parent_id));

    const pageComments = [...pageRoots, ...pageReplies]
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((c) => {
        const reactions = getCommentReactions(c);
        return {
          id: c.id,
          parent_id: c.parent_id,
          author_name: c.author_name,
          content: c.content,
          is_admin: c.is_admin,
          likes_count: reactions.love || 0,
          reactions,
          created_at: c.created_at,
        };
      });

    const pagination: PaginationMeta = {
      page,
      limit,
      totalRoots,
      totalComments,
      totalPages,
      hasPrev: totalRoots > 0 && page > 1,
      hasNext: page < totalPages,
    };

    const payload = JSON.stringify({ comments: pageComments, pagination, pendingCount });
    edgeCache.set(key, { payload, cachedAt: new Date().toISOString() });

    const linkHeader = buildPaginationLinkHeader(origin, domain, slug, pagination);
    if (linkHeader) res.setHeader('Link', linkHeader);
    res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate');
    res.setHeader('X-Cache-Status', 'MISS');
    if (wantsJsonLd) {
      res.setHeader('Content-Type', 'application/ld+json; charset=utf-8');
      res.send(JSON.stringify(buildCommentsJsonLd(domain, slug, pageComments, pagination)));
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.send(payload);
  });

  // 4a-bis. GET /api/recent?domain=...&limit=5 (Sidebar Recent Comments feed)
  app.get('/api/recent', (req, res) => {
    const domain = normalizeDomain(String(req.query.domain || ''));
    if (!domain || !isValidDomainSyntax(domain)) {
      res.status(400).json({ error: 'Missing or invalid domain' });
      return;
    }
    if (!isDomainAllowed(domain)) {
      res.status(403).json({ error: 'Domain not whitelisted' });
      return;
    }
    const rawLim = Number.parseInt(String(req.query.limit || '5'), 10);
    const lim = Number.isFinite(rawLim) ? Math.min(10, Math.max(1, rawLim)) : 5;
    const items = commentsStore
      .filter((c) => c.domain === domain && c.status === 'approved')
      .sort((a, b) => b.created_at.localeCompare(a.created_at) || b.id - a.id)
      .slice(0, lim)
      .map((c) => {
        const reactions = getCommentReactions(c);
        return {
          id: c.id,
          page_slug: c.page_slug,
          author_name: c.author_name,
          content: c.content,
          is_admin: c.is_admin,
          likes_count: reactions.love || 0,
          reactions,
          created_at: c.created_at,
        };
      });
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({ domain, comments: items });
  });

  // 4b. POST /api/comments/:id/react & /like (toggle 1-click reaction with hashed voter fingerprint)
  app.post(['/api/comments/:id/react', '/api/comments/:id/like'], (req, res) => {
    const cid = parseInt(String(req.params.id || ''), 10);
    const isLegacyLike = req.path.endsWith('/like');
    if (!Number.isFinite(cid) || cid <= 0) {
      res.status(400).json({ error: 'Invalid comment id' });
      return;
    }
    const reaction = isLegacyLike ? 'love' : String(req.body?.reaction || '').trim().toLowerCase();
    if (!(REACTION_KEYS as readonly string[]).includes(reaction)) {
      res.status(400).json({ error: 'Invalid reaction key' });
      return;
    }
    const target = commentsStore.find((c) => c.id === cid && c.status === 'approved');
    if (!target) {
      res.status(404).json({ error: 'Comment not found' });
      return;
    }
    const rawIp = String(req.headers['cf-connecting-ip'] || req.headers['x-forwarded-for'] || req.ip || 'anon');
    const cleanIp = rawIp.split(',')[0].trim();
    const reactLimitKey = `rct:${sha256Hex(cleanIp).slice(0, 24)}`;
    if (!bumpLocalRateLimit(reactLimitKey, 40, 2 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many reaction requests. Please wait a moment.' });
      return;
    }
    const voterHash = sha256Hex(cleanIp + ':komen-react:' + cid);
    const storeKey = `${cid}:${reaction}:${voterHash}`;
    const counts = getCommentReactions(target);
    let reacted = false;
    if (commentReactionsStore.has(storeKey) || (reaction === 'love' && commentLikesStore.has(`${cid}:${voterHash}`))) {
      commentReactionsStore.delete(storeKey);
      if (reaction === 'love') commentLikesStore.delete(`${cid}:${voterHash}`);
      counts[reaction] = Math.max(0, (counts[reaction] || 0) - 1);
      reacted = false;
    } else {
      commentReactionsStore.add(storeKey);
      counts[reaction] = (counts[reaction] || 0) + 1;
      reacted = true;
    }
    target.reactions = counts;
    target.likes_count = counts.love || 0;
    purgeCommentCache(target.domain, target.page_slug);
    res.json({ reacted, liked: reacted, reaction, reactions: counts, likes_count: target.likes_count });
  });

  // 4b-bis. GET /api/reply-unsub (1-click opt-out from reply email notifications)
  app.get('/api/reply-unsub', (req, res) => {
    const cid = parseInt(String(req.query.id || ''), 10);
    const sig = String(req.query.sig || '').trim();
    const expected = Number.isFinite(cid) && cid > 0 ? signReplyUnsubLocal(cid) : '';
    if (!expected || !sig || !safeEqual(sig, expected)) {
      res.status(400).type('html').send("<!doctype html><html><body style='font-family:system-ui;padding:40px;text-align:center'><h2>Tautan tidak valid</h2><p>Link berhenti berlangganan notifikasi balasan tidak valid atau kedaluwarsa.</p></body></html>");
      return;
    }
    const target = commentsStore.find((c) => c.id === cid);
    if (target) target.notify_reply = false;
    res.status(200).type('html').send("<!doctype html><html><body style='font-family:system-ui;padding:40px;text-align:center;color:#0f172a'><h2>Notifikasi Balasan Dihentikan</h2><p>Anda tidak akan menerima email lagi untuk balasan pada komentar ini.</p></body></html>");
  });

  // 5. POST /api/comments
  // 4c. Public lightweight webmaster telemetry beacon (matches Worker /api/event)
  app.post('/api/event', (req, res) => {
    const body = req.body || {};
    const ctxMap: Record<string, number> = { widget_open: 0, widget_generate: 1 };
    const ctxKey = String(body.context || '');
    const evDomain = normalizeDomain(String(body.domain || 'komen.web.id'));
    if (Object.prototype.hasOwnProperty.call(ctxMap, ctxKey) && isValidDomainSyntax(evDomain)) {
      recordLocalEventDaily(req, ctxMap[ctxKey], evDomain, body.screen_w);
    }
    res.status(204).end();
  });

  app.post('/api/comments', async (req, res) => {
    const { domain, slug, parent_id, name, email, content, honeypot, turnstile_token, lang, screen_w, notify_reply } = req.body || {};
    const isEn = lang === 'en';

    if (honeypot) {
      res.status(200).json({
        success: true,
        message: isEn ? 'Moderated' : 'Terkirim.',
      });
      return;
    }

    const cleanDomain = normalizeDomain(domain);
    const rawSlugInput = cleanControlChars(slug).trim();
    const cleanSlug = rawSlugInput ? sanitizeSafeSlug(rawSlugInput).slice(0, 200) : '';
    const cleanName = cleanControlChars(name).trim();
    const cleanEmail = cleanControlChars(email).trim().slice(0, 120);
    const cleanContent = cleanControlChars(content).trim();

    if (!cleanDomain || !isValidDomainSyntax(cleanDomain) || !cleanSlug || !cleanName || !cleanContent) {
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

    const geo = extractLocalGeo(req);
    const ipSeed = geo.ip || 'anon';
    if (!bumpLocalRateLimit(`cmt:${sha256Hex(ipSeed).slice(0, 24)}`, 12, 5 * 60 * 1000)) {
      res.status(429).json({
        error: isEn
          ? 'Too many comments submitted. Please wait a few minutes.'
          : 'Terlalu banyak komentar dikirim. Silakan tunggu beberapa menit.',
      });
      return;
    }
    if (!bumpLocalRateLimit(`cmtt:${sha256Hex(`${ipSeed}|${cleanDomain}|${cleanSlug}`).slice(0, 24)}`, 5, 2 * 60 * 1000)) {
      res.status(429).json({
        error: isEn
          ? 'Please wait a moment before commenting again on this page.'
          : 'Mohon tunggu sebentar sebelum mengirim komentar lagi di halaman ini.',
      });
      return;
    }

    if (TURNSTILE_SECRET_KEY) {
      try {
        const tsParams = `secret=${encodeURIComponent(TURNSTILE_SECRET_KEY)}&response=${encodeURIComponent(
          String(turnstile_token || ''),
        )}${geo.ip && geo.ip !== '127.0.0.1' ? `&remoteip=${encodeURIComponent(geo.ip)}` : ''}`;
        const tsVerify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: tsParams,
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

    // Clamp nesting to strictly 1 level within the same page/domain
    let finalParentId: number | null = null;
    if (parent_id !== null && parent_id !== undefined && parent_id !== '') {
      const numericParent = Number(parent_id);
      const parentRow = commentsStore.find(
        (c) => c.id === numericParent && c.domain === cleanDomain && c.page_slug === cleanSlug,
      );
      if (parentRow) {
        finalParentId = parentRow.parent_id ? parentRow.parent_id : parentRow.id;
      }
    }

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail);
    const record: CommentRecord = {
      id: nextCommentId++,
      domain: cleanDomain,
      page_slug: cleanSlug,
      parent_id: finalParentId,
      author_name: cleanName,
      author_email: cleanEmail,
      content: cleanContent,
      is_admin: 0,
      notify_reply: isValidEmail && notify_reply === true,
      status: 'pending',
      created_at: new Date().toISOString(),
      city: geo.city || null,
      country_code: geo.country || null,
      network_hash_hex: computeNetworkHashHexLocal(geo.ip),
      is_mobile: geo.isMobile,
      screen_w: parseScreenWLocal(screen_w),
    };
    commentsStore.push(record);
    purgeCommentCache(cleanDomain, cleanSlug);

    void dispatchAlerts(record, isEn ? 'EN' : 'ID');
    void dispatchWebPush(resolveOrigin(req), {
      domain: cleanDomain,
      slug: cleanSlug,
      name: cleanName,
      content: cleanContent,
    });

    res.status(201).json({
      success: true,
      id: record.id,
      message: isEn
        ? 'Comment submitted and awaiting approval by the site owner.'
        : 'Komentar terkirim dan menunggu persetujuan pemilik situs.',
    });
  });

  // 5b. Self-service Website Owner API (/api/owner/*)
  app.get('/api/owner/challenge', (req, res) => {
    const dom = normalizeDomain(String(req.query.domain || ''));
    if (!dom || !dom.includes('.') || isBlockedVerifyHost(dom)) {
      res.status(400).json({ error: 'Domain tidak valid.' });
      return;
    }
    const info = ensureVerifyStateForDomain(dom);
    res.json({
      domain: dom,
      verifyCode: info.verifyCode,
      isVerified: info.isVerified,
      hasPin: info.hasPin,
      magicEmailEnabled: Boolean(RESEND_API_KEY),
    });
  });

  app.post('/api/owner/magic-link/request', async (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    if (!RESEND_API_KEY) {
      res.status(400).json({ error: 'Fitur Magic Link email domain belum diaktifkan di server ini.' });
      return;
    }
    const rawDom = String(req.body?.domain || req.body?.url || '').trim();
    const prefix = String(req.body?.prefix || 'admin').trim().toLowerCase();
    if (prefix !== 'admin' && prefix !== 'webmaster' && prefix !== 'postmaster') {
      res.status(400).json({ error: 'Hanya email resmi admin@, webmaster@, atau postmaster@ domain yang diizinkan.' });
      return;
    }
    let dom = '';
    if (/^https?:\/\//i.test(rawDom) || rawDom.includes('/')) {
      try {
        const candidate = /^https?:\/\//i.test(rawDom) ? rawDom : `https://${rawDom}`;
        dom = normalizeDomain(new URL(candidate).hostname);
      } catch { dom = ''; }
    } else {
      dom = normalizeDomain(rawDom);
    }
    if (!dom || !dom.includes('.') || isBlockedVerifyHost(dom)) {
      res.status(400).json({ error: 'Alamat domain publik tidak valid.' });
      return;
    }

    const clientIp = req.ip || '127.0.0.1';
    const mlKey = sha256Hex(`${clientIp}|${dom}`).slice(0, 24);
    const nowMs = Date.now();
    const rl = ownerMagicRateLimits.get(mlKey);
    if (rl && rl.resetAt > nowMs && rl.fails >= 3) {
      res.status(429).json({ error: 'Maksimal 3 tautan email per 15 menit untuk domain ini. Silakan cek kotak masuk/spam Anda.' });
      return;
    }
    ownerMagicRateLimits.set(mlKey, {
      fails: rl && rl.resetAt > nowMs ? rl.fails + 1 : 1,
      resetAt: rl && rl.resetAt > nowMs ? rl.resetAt : nowMs + 15 * 60 * 1000,
    });

    ensureVerifyStateForDomain(dom);
    const recipient = `${prefix}@${dom}`;
    const rawMagic = crypto.randomBytes(32).toString('hex');
    const magicHash = sha256Hex(rawMagic);
    const expiresAt = nowMs + 15 * 60 * 1000;
    for (const [k, v] of ownerMagicLinksStore.entries()) {
      if (v.expiresAt < nowMs || v.domain === dom) ownerMagicLinksStore.delete(k);
    }
    ownerMagicLinksStore.set(magicHash, { domain: dom, recipient, expiresAt });

    const origin = resolveOrigin(req);
    const magicUrl = `${origin}/kelola?domain=${encodeURIComponent(dom)}&magic=${encodeURIComponent(rawMagic)}`;
    const esc = (s: string) => s.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m] || m));
    try {
      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: RESEND_FROM_EMAIL,
          to: [recipient],
          subject: `Masuk Panel Kelola komen.web.id untuk ${dom}`,
          html: `<div style="font-family:sans-serif;max-width:520px;line-height:1.5;color:#1c1917"><h2 style="color:#059669">Masuk ke Panel Kelola ${esc(dom)}</h2><p>Permintaan akses pemilik situs dikirim ke <strong>${esc(recipient)}</strong>. Klik tombol berikut untuk membuka dashboard moderasi komentar (berlaku 15 menit, 1x pakai):</p><p><a href="${esc(magicUrl)}" style="display:inline-block;padding:12px 20px;background:#059669;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:700">Buka Panel ${esc(dom)}</a></p><p style="font-size:12px;color:#57534e">Jika Anda tidak meminta tautan ini, abaikan email ini.</p></div>`,
        }),
      });
      if (!mailRes.ok) {
        ownerMagicLinksStore.delete(magicHash);
        res.status(502).json({ error: `Gagal mengirim email ke ${recipient}. Pastikan email domain aktif menerima pesan atau gunakan DNS TXT.` });
        return;
      }
    } catch {
      ownerMagicLinksStore.delete(magicHash);
      res.status(502).json({ error: 'Koneksi pengiriman email gagal. Gunakan metode DNS TXT atau file .well-known.' });
      return;
    }
    res.json({ success: true, domain: dom, recipient, expiresMinutes: 15 });
  });

  app.post('/api/owner/magic-link/consume', (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const rawMagic = String(req.body?.token || '').trim();
    if (!rawMagic || rawMagic.length < 32) {
      res.status(400).json({ error: 'Tautan masuk tidak valid.' });
      return;
    }
    const magicHash = sha256Hex(rawMagic);
    const linkRow = ownerMagicLinksStore.get(magicHash);
    if (!linkRow) {
      res.status(400).json({ error: 'Tautan email sudah kedaluwarsa atau pernah dipakai.' });
      return;
    }
    ownerMagicLinksStore.delete(magicHash);
    if (linkRow.expiresAt < Date.now()) {
      res.status(400).json({ error: 'Tautan email sudah kedaluwarsa (lewat 15 menit). Silakan minta tautan baru.' });
      return;
    }
    const dom = linkRow.domain;
    const stateInfo = ensureVerifyStateForDomain(dom);
    const existing = domainsStore.get(dom);
    if (existing) {
      existing.is_verified = true;
      existing.verify_rotated = true;
      existing.verify_code = `km-${crypto.randomBytes(6).toString('hex')}`;
      if (!existing.verified_at) existing.verified_at = new Date().toISOString();
    }
    const rawToken = crypto.randomBytes(32).toString('hex');
    ownerSessionsStore.set(sha256Hex(rawToken), {
      token_hash: sha256Hex(rawToken),
      domain: dom,
      expires_at: Date.now() + 90 * 86400 * 1000,
    });
    const isSecure = resolveOrigin(req).startsWith('https://');
    res.setHeader(
      'Set-Cookie',
      isSecure
        ? `komen_owner_session=${rawToken}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${90 * 86400}`
        : `komen_owner_session=${rawToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${90 * 86400}`,
    );
    res.json({ success: true, domain: dom, hasPin: stateInfo.hasPin, verifyMethod: 'magic_email' });
  });

  app.post('/api/owner/login-pin', (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const rawUrlOrDom = String(req.body?.domain || req.body?.url || '').trim();
    const pin = String(req.body?.pin || '');
    if (!rawUrlOrDom) {
      res.status(400).json({ error: 'Masukkan domain atau URL website Anda.' });
      return;
    }
    let dom = '';
    if (/^https?:\/\//i.test(rawUrlOrDom) || rawUrlOrDom.includes('/')) {
      try {
        const candidate = /^https?:\/\//i.test(rawUrlOrDom) ? rawUrlOrDom : `https://${rawUrlOrDom}`;
        dom = normalizeDomain(new URL(candidate).hostname);
      } catch {
        dom = '';
      }
    } else {
      dom = normalizeDomain(rawUrlOrDom);
    }
    if (!dom || !dom.includes('.') || isBlockedVerifyHost(dom)) {
      res.status(400).json({ error: 'Alamat domain tidak valid.' });
      return;
    }
    if (pin.length < 6 || pin.length > 64) {
      res.status(400).json({ error: 'PIN/Sandi minimal 6 karakter.' });
      return;
    }

    const clientIp = req.ip || '127.0.0.1';
    const rlKey = sha256Hex(`${clientIp}|${dom}`).slice(0, 24);
    const nowMs = Date.now();
    const rl = ownerPinRateLimits.get(rlKey);
    if (rl && rl.resetAt > nowMs && rl.fails >= 5) {
      res.status(429).json({ error: 'Terlalu banyak percobaan PIN salah. Coba lagi dalam 15 menit.' });
      return;
    }

    const domRow = domainsStore.get(dom);
    if (!domRow?.pin_hash) {
      res.status(400).json({ error: 'PIN Pemilik belum diatur untuk situs ini. Masuk dulu lewat halaman yang sudah dipasang widget, lalu atur PIN.' });
      return;
    }
    if (!verifyOwnerPinNode(pin, domRow.pin_hash)) {
      const nextFails = rl && rl.resetAt > nowMs ? rl.fails + 1 : 1;
      const nextReset = rl && rl.resetAt > nowMs ? rl.resetAt : nowMs + 15 * 60 * 1000;
      ownerPinRateLimits.set(rlKey, { fails: nextFails, resetAt: nextReset });
      res.status(401).json({ error: 'PIN Pemilik salah.' });
      return;
    }

    ownerPinRateLimits.delete(rlKey);
    domRow.is_verified = true;
    domRow.verify_rotated = true;
    if (!domRow.verified_at) domRow.verified_at = new Date().toISOString();

    const rawToken = crypto.randomBytes(32).toString('hex');
    ownerSessionsStore.set(sha256Hex(rawToken), {
      token_hash: sha256Hex(rawToken),
      domain: dom,
      expires_at: Date.now() + 90 * 86400 * 1000,
    });
    const isSecure = resolveOrigin(req).startsWith('https://');
    res.setHeader(
      'Set-Cookie',
      isSecure
        ? `komen_owner_session=${rawToken}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${90 * 86400}`
        : `komen_owner_session=${rawToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${90 * 86400}`,
    );
    res.json({ success: true, domain: dom, hasPin: true });
  });

  app.post('/api/owner/verify', async (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const rawUrl = String(req.body?.url || req.body?.domain || '').trim();
    const claimedDomain = req.body?.domain ? normalizeDomain(req.body.domain) : '';
    const rawMethod = String(req.body?.method || 'auto').trim().toLowerCase();
    const preferredMethod = (rawMethod === 'dns_txt' || rawMethod === 'static_file' || rawMethod === 'html_meta') ? rawMethod : 'auto';
    if (!rawUrl) {
      res.status(400).json({ error: 'Masukkan domain atau URL halaman yang sudah dipasang widget komen.web.id.', reason: 'invalid_url' });
      return;
    }
    const candidateUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(candidateUrl);
    } catch {
      res.status(400).json({ error: 'Format URL tidak valid. Contoh yang benar: https://blog.com/', reason: 'invalid_url' });
      return;
    }
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      res.status(400).json({ error: 'URL harus memakai https:// atau http://.', reason: 'invalid_url' });
      return;
    }
    if (parsedUrl.username || parsedUrl.password) {
      res.status(400).json({ error: 'URL tidak boleh menyertakan kredensial.', reason: 'invalid_url' });
      return;
    }
    if (!isStandardHttpPort(parsedUrl)) {
      res.status(400).json({ error: 'Hanya port standar HTTP/HTTPS (80/443) yang diizinkan.', reason: 'blocked_host' });
      return;
    }
    const dom = normalizeDomain(parsedUrl.hostname);
    if (!dom || !dom.includes('.') || isBlockedVerifyHost(dom)) {
      res.status(400).json({ error: 'Alamat domain tidak diizinkan (gunakan domain publik website Anda).', reason: 'blocked_host' });
      return;
    }
    if (claimedDomain && claimedDomain !== dom) {
      res.status(400).json({
        error: `Domain pada URL (${dom}) tidak cocok dengan domain yang diminta (${claimedDomain}).`,
        reason: 'domain_mismatch',
        domain: dom,
      });
      return;
    }

    const clientIp = req.ip || '127.0.0.1';
    const vrfKey = sha256Hex(`${clientIp}|${dom}`).slice(0, 24);
    const nowMs = Date.now();
    const vrfRl = ownerVerifyRateLimits.get(vrfKey);
    if (vrfRl && vrfRl.resetAt > nowMs && vrfRl.fails >= 12) {
      res.status(429).json({ error: 'Terlalu banyak percobaan verifikasi. Tunggu beberapa menit sebelum mencoba lagi.', reason: 'rate_limited' });
      return;
    }
    const bumpVerifyFail = () => {
      ownerVerifyRateLimits.set(vrfKey, {
        fails: vrfRl && vrfRl.resetAt > nowMs ? vrfRl.fails + 1 : 1,
        resetAt: vrfRl && vrfRl.resetAt > nowMs ? vrfRl.resetAt : nowMs + 15 * 60 * 1000,
      });
    };

    const stateInfo = ensureVerifyStateForDomain(dom);
    if (stateInfo.rotatedLegacy) {
      res.status(403).json({
        error: `Situs ini pernah diverifikasi. ${stateInfo.hasPin ? 'Masuk dengan PIN Pemilik, atau pakai kode baru di bawah.' : 'Pakai kode baru di bawah untuk masuk.'} (Kode lama hangus supaya orang lain tidak bisa masuk lewat kode yang terlihat di HTML publik.)`,
        reason: 'reauth_required',
        domain: dom,
        verifyCode: stateInfo.verifyCode,
        isVerified: true,
        hasPin: stateInfo.hasPin,
        widgetFound: true,
        suggestedPath: '/verifikasi-komen',
      });
      return;
    }

    const verifyCode = stateInfo.verifyCode;
    const checkDnsTxtLocal = async (expectedDomain: string, code: string): Promise<boolean> => {
      if (!expectedDomain || !code || isBlockedVerifyHost(expectedDomain)) return false;
      const targets = [
        { name: `_komen-verify.${expectedDomain}`, allowBare: true },
        { name: expectedDomain, allowBare: false },
      ];
      const dohEndpoints = ['https://cloudflare-dns.com/dns-query', 'https://dns.google/resolve'];
      for (const tgt of targets) {
        for (const base of dohEndpoints) {
          const dnsCtrl = new AbortController();
          const dnsTmr = setTimeout(() => dnsCtrl.abort(), 3000);
          try {
            const dohUrl = `${base}?name=${encodeURIComponent(tgt.name)}&type=TXT`;
            const dRes = await fetch(dohUrl, {
              method: 'GET',
              signal: dnsCtrl.signal,
              headers: { Accept: 'application/dns-json' },
            });
            if (!dRes || !dRes.ok) continue;
            const dJson = (await dRes.json().catch(() => null)) as { Answer?: Array<{ type?: number; data?: string }> } | null;
            const answers = dJson && Array.isArray(dJson.Answer) ? dJson.Answer : [];
            for (const ans of answers) {
              if (!ans || Number(ans.type) !== 16) continue;
              const cleanTxt = String(ans.data || '').replace(/"\s*"/g, '').replace(/^"|"$/g, '').trim();
              if (!cleanTxt) continue;
              if (cleanTxt === `komen-verify=${code}` || (tgt.allowBare && cleanTxt === code)) {
                return true;
              }
            }
            break;
          } catch {
          } finally {
            clearTimeout(dnsTmr);
          }
        }
      }
      return false;
    };

    const checkWellKnownLocal = async (scheme: string, expectedDomain: string, code: string): Promise<boolean> => {
      if (!expectedDomain || !code || isBlockedVerifyHost(expectedDomain)) return false;
      const proto = scheme === 'http:' ? 'http:' : 'https:';
      const paths = ['/.well-known/komen-verify.txt', '/komen-verify.txt'];
      const escapedTok = code.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
      const tokenRe = new RegExp(`(^|[\\s=])${escapedTok}($|[\\s])`);
      for (const relPath of paths) {
        const wkCtrl = new AbortController();
        const wkTmr = setTimeout(() => wkCtrl.abort(), 3500);
        try {
          let cur = `${proto}//${expectedDomain}${relPath}`;
          let txtRes: Response | null = null;
          for (let hop = 0; hop < 3; hop++) {
            let hu: URL;
            try { hu = new URL(cur); } catch { txtRes = null; break; }
            if ((hu.protocol !== 'https:' && hu.protocol !== 'http:') || hu.username || hu.password || !isStandardHttpPort(hu)) {
              txtRes = null; break;
            }
            const hh = normalizeDomain(hu.hostname);
            if (isBlockedVerifyHost(hh) || hh !== expectedDomain) { txtRes = null; break; }
            txtRes = await fetch(hu.toString(), {
              method: 'GET',
              redirect: 'manual',
              signal: wkCtrl.signal,
              headers: { 'User-Agent': 'komen.web.id-verifier/1.0', 'Cache-Control': 'no-cache, no-store', Pragma: 'no-cache' },
            });
            if (txtRes.status >= 300 && txtRes.status < 400) {
              const loc = txtRes.headers.get('location');
              if (!loc) { txtRes = null; break; }
              cur = new URL(loc, hu.toString()).toString();
              continue;
            }
            break;
          }
          if (!txtRes || !txtRes.ok) continue;
          const body = (await txtRes.text()).slice(0, 16384);
          if (tokenRe.test(body)) return true;
        } catch {
        } finally {
          clearTimeout(wkTmr);
        }
      }
      return false;
    };

    let verifiedMethod = preferredMethod === 'auto' ? 'html' : preferredMethod;
    if (preferredMethod === 'dns_txt') {
      if (!(await checkDnsTxtLocal(dom, verifyCode))) {
        bumpVerifyFail();
        res.status(stateInfo.isVerified ? 403 : 400).json({
          error: stateInfo.isVerified
            ? `Situs ini pernah diverifikasi. ${stateInfo.hasPin ? 'Pakai kode baru di bawah, atau masuk dengan PIN Pemilik.' : 'Pakai kode baru di bawah untuk masuk.'} (Kode lama hangus supaya orang lain tidak bisa masuk lewat kode yang terlihat di HTML publik.)`
            : `Record DNS TXT komen-verify=${verifyCode} belum terbaca di _komen-verify.${dom} maupun ${dom}. Tunggu beberapa saat lalu cek lagi, atau pakai cara HTML di atas.`,
          reason: 'dns_not_propagated',
          diag: { code: 'dns_not_propagated' },
          domain: dom,
          verifyCode,
          isVerified: stateInfo.isVerified,
          hasPin: stateInfo.hasPin,
          suggestedPath: '/verifikasi-komen',
        });
        return;
      }
      verifiedMethod = 'dns_txt';
    } else if (preferredMethod === 'static_file') {
      if (!(await checkWellKnownLocal(parsedUrl.protocol, dom, verifyCode))) {
        bumpVerifyFail();
        res.status(stateInfo.isVerified ? 403 : 400).json({
          error: stateInfo.isVerified
            ? `Situs ini pernah diverifikasi. ${stateInfo.hasPin ? 'Pakai kode baru di bawah, atau masuk dengan PIN Pemilik.' : 'Pakai kode baru di bawah untuk masuk.'} (Kode lama hangus supaya orang lain tidak bisa masuk lewat kode yang terlihat di HTML publik.)`
            : `File teks belum terbaca di https://${dom}/.well-known/komen-verify.txt maupun /komen-verify.txt. Pastikan isi file persis ${verifyCode} dan bisa dibuka publik, atau pakai cara HTML di atas.`,
          reason: 'static_file_missing',
          diag: { code: 'static_file_missing' },
          domain: dom,
          verifyCode,
          isVerified: stateInfo.isVerified,
          hasPin: stateInfo.hasPin,
          suggestedPath: '/verifikasi-komen',
        });
        return;
      }
      verifiedMethod = 'well_known';
    } else {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);
      try {
        let currentUrl = parsedUrl.toString();
        let fetchRes: Response | null = null;
        for (let hop = 0; hop < 4; hop++) {
          let hopUrl: URL;
          try {
            hopUrl = new URL(currentUrl);
          } catch {
            bumpVerifyFail();
            res.status(400).json({ error: 'Alamat pengalihan (redirect) tidak valid.', reason: 'invalid_url', domain: dom, verifyCode, isVerified: stateInfo.isVerified, hasPin: stateInfo.hasPin, suggestedPath: '/verifikasi-komen' });
            return;
          }
          if (hopUrl.protocol !== 'https:' && hopUrl.protocol !== 'http:') {
            bumpVerifyFail();
            res.status(400).json({ error: 'Halaman mengarah ke protokol yang tidak diizinkan.', reason: 'blocked_host', domain: dom, verifyCode, isVerified: stateInfo.isVerified, hasPin: stateInfo.hasPin, suggestedPath: '/verifikasi-komen' });
            return;
          }
          if (hopUrl.username || hopUrl.password || !isStandardHttpPort(hopUrl)) {
            bumpVerifyFail();
            res.status(400).json({ error: 'Halaman mengarah ke port atau kredensial yang tidak diizinkan.', reason: 'blocked_host', domain: dom, verifyCode, isVerified: stateInfo.isVerified, hasPin: stateInfo.hasPin, suggestedPath: '/verifikasi-komen' });
            return;
          }
          const hopHost = normalizeDomain(hopUrl.hostname);
          if (isBlockedVerifyHost(hopHost)) {
            bumpVerifyFail();
            res.status(400).json({ error: 'Halaman mengarah ke alamat lokal/privat yang tidak diizinkan.', reason: 'blocked_host', domain: dom, verifyCode, isVerified: stateInfo.isVerified, hasPin: stateInfo.hasPin, suggestedPath: '/verifikasi-komen' });
            return;
          }
          if (hopHost !== dom) {
            if (preferredMethod === 'auto' && await checkDnsTxtLocal(dom, verifyCode)) {
              verifiedMethod = 'dns_txt';
              break;
            }
            bumpVerifyFail();
            res.status(400).json({
              error: `Alamat ini mengarah (redirect) ke ${hopHost}. Karena komentar menempel di situs tujuan itu, masukkan ${hopHost} lalu cek lagi (atau pakai cara cadangan di bawah).`,
              reason: 'domain_mismatch',
              redirectTargetHost: hopHost,
              diag: { code: 'domain_mismatch', targetHost: hopHost },
              domain: dom,
              verifyCode,
              isVerified: stateInfo.isVerified,
              hasPin: stateInfo.hasPin,
              suggestedPath: '/verifikasi-komen',
            });
            return;
          }
          fetchRes = await fetch(hopUrl.toString(), {
            method: 'GET',
            redirect: 'manual',
            signal: controller.signal,
            headers: { 'User-Agent': 'komen.web.id-verifier/1.0', 'Cache-Control': 'no-cache, no-store', Pragma: 'no-cache' },
          });
          if (fetchRes.status >= 300 && fetchRes.status < 400) {
            const location = fetchRes.headers.get('location');
            if (!location) {
              bumpVerifyFail();
              res.status(400).json({ error: 'Halaman mengembalikan redirect tanpa alamat tujuan.', reason: 'http_error', domain: dom, verifyCode, isVerified: stateInfo.isVerified, hasPin: stateInfo.hasPin, suggestedPath: '/verifikasi-komen' });
              return;
            }
            currentUrl = new URL(location, hopUrl.toString()).toString();
            continue;
          }
          break;
        }

        if (verifiedMethod !== 'dns_txt') {
          const tryFallbacks = async (): Promise<string | null> => {
            if (preferredMethod === 'html_meta') return null;
            if (await checkWellKnownLocal(parsedUrl.protocol, dom, verifyCode)) return 'well_known';
            if (await checkDnsTxtLocal(dom, verifyCode)) return 'dns_txt';
            return null;
          };

          if (!fetchRes || (fetchRes.status >= 300 && fetchRes.status < 400)) {
            const fb = await tryFallbacks();
            if (fb) {
              verifiedMethod = fb;
            } else {
              bumpVerifyFail();
              res.status(400).json({ error: 'Terlalu banyak pengalihan (redirect) pada halaman tersebut.', reason: 'unreachable', diag: { code: 'redirect_loop' }, domain: dom, verifyCode, isVerified: stateInfo.isVerified, hasPin: stateInfo.hasPin, suggestedPath: '/verifikasi-komen' });
              return;
            }
          } else if (!fetchRes.ok) {
            const fb = await tryFallbacks();
            if (fb) {
              verifiedMethod = fb;
            } else {
              bumpVerifyFail();
              const cfMit = String(fetchRes.headers.get('cf-mitigated') || '').toLowerCase();
              const isWaf = fetchRes.status === 403 || fetchRes.status === 429 || fetchRes.status === 503 || cfMit.includes('challenge');
              res.status(400).json({
                error: isWaf
                  ? `Situsmu menolak pengecekan otomatis (HTTP ${fetchRes.status}). Coba lagi nanti atau pakai cara cadangan di bawah (file .txt atau DNS TXT).`
                  : `Halaman merespons HTTP ${fetchRes.status}. Pastikan alamatnya benar dan bisa dibuka tanpa login, atau pakai cara cadangan di bawah.`,
                reason: isWaf ? 'waf_blocked' : 'http_error',
                diag: { code: isWaf ? 'waf_blocked' : 'http_error', httpStatus: fetchRes.status },
                domain: dom,
                verifyCode,
                isVerified: stateInfo.isVerified,
                hasPin: stateInfo.hasPin,
                suggestedPath: '/verifikasi-komen',
              });
              return;
            }
          } else {
            const html = (await fetchRes.text()).slice(0, 262144);
            const escaped = verifyCode.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
            const isTxtPath = /\/komen-verify\.txt$/i.test(parsedUrl.pathname);
            const txtMatch = isTxtPath && new RegExp(`(^|[\\s=])${escaped}($|[\\s])`).test(html);
            const attrRe = new RegExp(`data-verify\\s*=\\s*["']?${escaped}["']?`, 'i');
            const metaRe = new RegExp(`<meta[^>]*komen-verify[^>]*content\\s*=\\s*["']?${escaped}["']?[^>]*>`, 'i');
            const metaRevRe = new RegExp(`<meta[^>]*content\\s*=\\s*["']?${escaped}["']?[^>]*komen-verify[^>]*>`, 'i');
            if (txtMatch) {
              verifiedMethod = 'well_known';
            } else if (!attrRe.test(html) && !metaRe.test(html) && !metaRevRe.test(html)) {
              const fb = await tryFallbacks();
              if (fb) {
                verifiedMethod = fb;
              } else {
                bumpVerifyFail();
                const cfCache = fetchRes.headers.get('cf-cache-status') || '';
                const xCache = fetchRes.headers.get('x-cache') || '';
                const ageHdr = fetchRes.headers.get('age') || '';
                const cacheStatus = cfCache || xCache || '';
                const cacheStale = /HIT/i.test(cacheStatus) || (ageHdr !== '' && Number(ageHdr) > 0);
                const widgetFound = /id\s*=\s*["']?komen-thread["']?/i.test(html) || /komen\.web\.id\/embed\.js/i.test(html);
                res.status(stateInfo.isVerified ? 403 : 400).json({
                  error: stateInfo.isVerified
                    ? `Situs ini pernah diverifikasi. ${stateInfo.hasPin ? 'Pakai kode baru di bawah, atau masuk dengan PIN Pemilik.' : 'Pakai kode baru di bawah untuk masuk.'} (Kode lama hangus supaya orang lain tidak bisa masuk lewat kode yang terlihat di HTML publik.)`
                    : `Kami belum menemukan kode di halamanmu${widgetFound && cacheStale ? ` (terbaca cache: ${cacheStatus || `Age ${ageHdr}s`})` : ''}. Sering karena cache. Coba: (1) tunggu 1–2 menit lalu cek lagi, (2) purge/clear cache jika ada, (3) pastikan kode ditempel di mode HTML bukan visual, (4) atau pakai cara cadangan di bawah.`,
                  reason: widgetFound ? 'verify_code_missing' : 'widget_not_found',
                  diag: {
                    code: widgetFound ? 'cache_stale' : 'widget_not_found',
                    httpStatus: fetchRes.status,
                    cacheStatus,
                    age: ageHdr,
                    cacheStale,
                  },
                  domain: dom,
                  verifyCode,
                  isVerified: stateInfo.isVerified,
                  hasPin: stateInfo.hasPin,
                  widgetFound,
                  suggestedPath: '/verifikasi-komen',
                });
                return;
              }
            }
          }
        }
      } catch {
        if (preferredMethod === 'auto' && await checkDnsTxtLocal(dom, verifyCode)) {
          verifiedMethod = 'dns_txt';
        } else {
          bumpVerifyFail();
          res.status(400).json({
            error: 'Halaman belum bisa dibuka dari server kami. Cek lagi alamatnya (pastikan bisa dibuka publik), lalu coba lagi atau pakai cara cadangan di bawah.',
            reason: 'unreachable',
            diag: { code: 'unreachable' },
            domain: dom,
            verifyCode,
            isVerified: stateInfo.isVerified,
            hasPin: stateInfo.hasPin,
            suggestedPath: '/verifikasi-komen',
          });
          return;
        }
      } finally {
        clearTimeout(timer);
      }
    }
    ownerVerifyRateLimits.delete(vrfKey);

    const existing = domainsStore.get(dom);
    if (existing) {
      existing.is_verified = true;
      existing.verify_rotated = true;
      existing.verify_code = `km-${crypto.randomBytes(6).toString('hex')}`;
      existing.verified_at = new Date().toISOString();
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    ownerSessionsStore.set(sha256Hex(rawToken), {
      token_hash: sha256Hex(rawToken),
      domain: dom,
      expires_at: Date.now() + 90 * 86400 * 1000,
    });
    const isSecure = resolveOrigin(req).startsWith('https://');
    res.setHeader(
      'Set-Cookie',
      isSecure
        ? `komen_owner_session=${rawToken}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${90 * 86400}`
        : `komen_owner_session=${rawToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${90 * 86400}`,
    );
    res.json({ success: true, domain: dom, hasPin: stateInfo.hasPin, verifyMethod: verifiedMethod });
  });

  app.post('/api/owner/logout', (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const rawToken = getCookieValue(req, 'komen_owner_session');
    if (rawToken) ownerSessionsStore.delete(sha256Hex(rawToken));
    const isSecure = resolveOrigin(req).startsWith('https://');
    res.setHeader(
      'Set-Cookie',
      isSecure
        ? 'komen_owner_session=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0'
        : 'komen_owner_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0',
    );
    res.json({ success: true });
  });

  app.get('/api/owner/push/config', (_req, res) => {
    const enabled = Boolean(VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY);
    res.json({ enabled, publicKey: enabled ? VAPID_PUBLIC_KEY : '' });
  });

  app.get('/api/owner/me', (req, res) => {
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    const domRow = domainsStore.get(sess.domain);
    res.json({ domain: sess.domain, hasPin: Boolean(domRow?.pin_hash) });
  });

  app.post('/api/owner/pin', (req, res) => {
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const pin = String(req.body?.pin || '');
    if (pin.length < 6 || pin.length > 64) {
      res.status(400).json({ error: 'PIN / Sandi Pemilik harus 6 sampai 64 karakter.' });
      return;
    }
    const domRow = domainsStore.get(sess.domain);
    if (domRow) {
      domRow.pin_hash = hashOwnerPinNode(pin);
      domRow.is_verified = true;
      domRow.verify_rotated = true;
    }
    res.json({ success: true, hasPin: true });
  });

  app.get('/api/owner/comments', (req, res) => {
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    const rawStatus = String(req.query?.status || 'all').trim().toLowerCase();
    const filterStatus = rawStatus === 'pending' || rawStatus === 'approved' ? rawStatus : 'all';
    const reqPage = Math.max(1, parseInt(String(req.query?.page || '1'), 10) || 1);
    const reqLimitRaw = parseInt(String(req.query?.limit || '200'), 10);
    const limit = Math.min(500, Math.max(1, Number.isFinite(reqLimitRaw) && reqLimitRaw > 0 ? reqLimitRaw : 200));

    const domainComments = commentsStore.filter((c) => c.domain === sess.domain);
    const pendingCount = domainComments.filter((c) => c.status === 'pending').length;
    const approvedCount = domainComments.filter((c) => c.status === 'approved').length;
    const allCount = domainComments.length;

    const filtered = (filterStatus === 'pending'
      ? domainComments.filter((c) => c.status === 'pending')
      : filterStatus === 'approved'
        ? domainComments.filter((c) => c.status === 'approved')
        : domainComments
    )
      .slice()
      .sort((a, b) => {
        if (filterStatus === 'all' && a.status !== b.status) {
          return a.status === 'pending' ? -1 : 1;
        }
        return b.created_at.localeCompare(a.created_at) || b.id - a.id;
      });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(reqPage, totalPages);
    const offset = (safePage - 1) * limit;

    const list = filtered
      .slice(offset, offset + limit)
      .map(({ id, domain, page_slug, parent_id, author_name, content, is_admin, status, created_at }) => ({
        id,
        domain,
        page_slug,
        parent_id,
        author_name,
        content,
        is_admin,
        status,
        created_at,
      }));

    res.json({
      domain: sess.domain,
      comments: list,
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
    });
  });

  app.post('/api/owner/action', async (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    const commentId = Number(req.body?.id);
    const existing = commentsStore.find((c) => c.id === commentId && c.domain === sess.domain);
    if (!existing) {
      res.status(404).json({ error: 'Komentar tidak ditemukan pada domain Anda.' });
      return;
    }
    const result = await handleModerationAction(String(req.body?.action || ''), commentId, {
      domain: sess.domain,
      slug: existing.page_slug,
      reply_content: req.body?.reply_content,
      origin: resolveOrigin(req),
    });
    if (!result.ok) {
      res.status(400).json({ error: result.error });
      return;
    }
    const actName = String(req.body?.action || '');
    if (actName === 'approve' || actName === 'reply') {
      recordLocalEventDaily(req, 2, sess.domain, req.body?.screen_w);
    }
    res.json({ success: true });
  });

  function runLocalImportChunk(domain: string, body: Record<string, unknown>, allowAdminFlag: boolean) {
    const items = Array.isArray(body?.items) ? body.items.slice(0, 100) : [];
    if (!items.length) {
      return { status: 400, body: { error: 'Tidak ada komentar dalam batch.' } };
    }
    const statusMode = body?.status_mode === 'approved' || body?.status_mode === 'pending' ? body.status_mode : 'source';
    const skipDuplicates = body?.skip_duplicates !== false;
    const extMap: Record<string, number> = Object.assign(
      {},
      body?.ext_map && typeof body.ext_map === 'object' ? (body.ext_map as Record<string, number>) : {},
    );
    const nowSec = Math.floor(Date.now() / 1000);

    if (!domainsStore.has(domain)) {
      const firstSlug = sanitizeSafeSlug((items[0] as Record<string, unknown>)?.slug || '/').slice(0, 200);
      domainsStore.set(domain, {
        domain,
        label: '',
        default_lang: 'auto',
        is_active: true,
        show_public: false,
        hit_count: 0,
        last_slug: firstSlug,
        created_at: new Date().toISOString(),
      });
    }

    let inserted = 0;
    let skipped = 0;
    const insertedIdMap: Record<string, number> = {};
    const purgedSlugs = new Set<string>();

    for (const rawItem of items) {
      if (!rawItem || typeof rawItem !== 'object') continue;
      const raw = rawItem as Record<string, unknown>;
      const slug = sanitizeSafeSlug(raw.slug || '/').slice(0, 200);
      const content = cleanControlChars(raw.content).trim().slice(0, 4000);
      if (!content) continue;
      const authorName = (cleanControlChars(raw.author_name || 'Tamu').trim() || 'Tamu').slice(0, 60);
      const authorEmail = cleanControlChars(raw.author_email).trim().slice(0, 120);
      let ts = Math.floor(Number(raw.ts) || nowSec);
      if (!Number.isFinite(ts) || ts < 946684800 || ts > nowSec + 86400) ts = nowSec;
      const status: 'approved' | 'pending' =
        statusMode === 'approved'
          ? 'approved'
          : statusMode === 'pending'
            ? 'pending'
            : raw.status === 'pending'
              ? 'pending'
              : 'approved';
      const isAdmin = allowAdminFlag && raw.is_admin ? 1 : 0;
      const extId = String(raw.ext_id || '').trim().slice(0, 160);
      const parentExtId = raw.parent_ext_id ? String(raw.parent_ext_id).trim().slice(0, 160) : null;
      const explicitParent = Number(raw.parent_id);

      const createdAtIso = new Date(ts * 1000).toISOString();
      if (skipDuplicates) {
        const dup = commentsStore.find(
          (c) =>
            c.domain === domain &&
            c.page_slug === slug &&
            Math.floor(Date.parse(c.created_at) / 1000) === ts &&
            c.author_name === authorName &&
            c.content.slice(0, 64) === content.slice(0, 64),
        );
        if (dup) {
          if (extId) {
            extMap[extId] = dup.id;
            insertedIdMap[extId] = dup.id;
          }
          skipped++;
          continue;
        }
      }

      let parentId: number | null =
        Number.isFinite(explicitParent) && explicitParent > 0 ? Math.floor(explicitParent) : null;
      if (!parentId && parentExtId && extMap[parentExtId]) {
        const mapped = Number(extMap[parentExtId]);
        if (Number.isFinite(mapped) && mapped > 0) parentId = Math.floor(mapped);
      }

      const newId = nextCommentId++;
      commentsStore.push({
        id: newId,
        domain,
        page_slug: slug,
        parent_id: parentId,
        author_name: authorName,
        author_email: authorEmail,
        content,
        is_admin: isAdmin,
        likes_count: 0,
        status,
        created_at: createdAtIso,
      });
      if (extId) {
        extMap[extId] = newId;
        insertedIdMap[extId] = newId;
      }
      inserted++;
      purgedSlugs.add(slug);
    }

    for (const s of purgedSlugs) {
      purgeCommentCache(domain, s);
    }
    return {
      status: 201,
      body: { success: true, domain, inserted, skipped, id_map: insertedIdMap },
    };
  }

  app.post('/api/owner/import-comments', (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    const out = runLocalImportChunk(sess.domain, (req.body || {}) as Record<string, unknown>, false);
    res.status(out.status).json(out.body);
  });

  app.post('/api/owner/push/subscribe', (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    const endpoint = String(req.body?.endpoint || '').trim();
    const p256dh = String(req.body?.p256dh || '').trim();
    const auth = String(req.body?.auth || '').trim();
    if (!isSafeHttpsEndpoint(endpoint) || !p256dh || !auth) {
      res.status(400).json({ error: 'Data langganan push tidak valid.' });
      return;
    }
    pushSubscriptionsStore.set(endpoint, { domain: sess.domain, endpoint, p256dh, auth });
    res.status(201).json({ success: true, domain: sess.domain });
  });

  app.post('/api/owner/push/unsubscribe', (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    const endpoint = String(req.body?.endpoint || '').trim();
    const existing = pushSubscriptionsStore.get(endpoint);
    if (existing && existing.domain === sess.domain) {
      pushSubscriptionsStore.delete(endpoint);
    }
    res.json({ success: true });
  });

  app.post('/api/owner/push/test', async (req, res) => {
    if (!verifyOwnerCsrf(req)) {
      res.status(403).json({ error: 'Permintaan lintas situs ditolak.' });
      return;
    }
    const sess = requireOwnerSession(req);
    if (!sess) {
      res.status(401).json({ error: 'Sesi pemilik situs tidak aktif.' });
      return;
    }
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
      res.status(400).json({ error: 'VAPID key belum dikonfigurasi di server.' });
      return;
    }
    const result = await dispatchWebPush(resolveOrigin(req), {
      domain: sess.domain,
      slug: '/',
      name: 'Tes Notifikasi',
      content: `Notifikasi browser aktif untuk seluruh halaman ${sess.domain}.`,
    });
    res.json({ success: true, sent: result.sent, removed: result.removed });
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
        await handleModerationAction(action, commentId, { origin: resolveOrigin(req) });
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
  app.get('/api/admin/list', requireAdmin, (req, res) => {
    const rawStatus = String(req.query?.status || 'all').trim().toLowerCase();
    const filterStatus = rawStatus === 'pending' || rawStatus === 'approved' ? rawStatus : 'all';
    const rawDomain = String(req.query?.domain || 'all').trim();
    const domainFilter = rawDomain && rawDomain.toLowerCase() !== 'all' ? normalizeDomain(rawDomain) : 'all';
    const reqPage = Math.max(1, parseInt(String(req.query?.page || '1'), 10) || 1);
    const reqLimitRaw = parseInt(String(req.query?.limit || '200'), 10);
    const limit = Math.min(500, Math.max(1, Number.isFinite(reqLimitRaw) && reqLimitRaw > 0 ? reqLimitRaw : 200));

    const globalPending = commentsStore.filter((c) => c.status === 'pending').length;
    const globalApproved = commentsStore.filter((c) => c.status === 'approved').length;
    const globalAll = commentsStore.length;

    const domainScoped = domainFilter !== 'all'
      ? commentsStore.filter((c) => c.domain === domainFilter)
      : commentsStore;
    const tabPending = domainScoped.filter((c) => c.status === 'pending').length;
    const tabApproved = domainScoped.filter((c) => c.status === 'approved').length;
    const tabAll = domainScoped.length;

    const filtered = (filterStatus === 'pending'
      ? domainScoped.filter((c) => c.status === 'pending')
      : filterStatus === 'approved'
        ? domainScoped.filter((c) => c.status === 'approved')
        : domainScoped
    )
      .slice()
      .sort((a, b) => {
        if (filterStatus === 'all' && a.status !== b.status) {
          return a.status === 'pending' ? -1 : 1;
        }
        return b.created_at.localeCompare(a.created_at) || b.id - a.id;
      });

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(reqPage, totalPages);
    const offset = (safePage - 1) * limit;
    const commentDomains = Array.from(new Set(commentsStore.map((c) => c.domain))).sort();

    res.json({
      comments: filtered.slice(offset, offset + limit),
      commentDomains,
      stats: {
        total: globalAll,
        all: globalAll,
        pending: globalPending,
        approved: globalApproved,
        domains: domainsStore.size,
        cacheEntries: edgeCache.size,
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
      enforceWhitelist,
    });
  });

  app.get('/api/admin/telemetry', requireAdmin, (_req, res) => {
    const bucketLabels: Record<string, string> = {
      '-1': 'Tidak diketahui',
      '0': '< 360 px',
      '1': '360–479 px',
      '2': '480–767 px',
      '3': '768–1023 px',
      '4': '1024–1439 px',
      '5': '≥ 1440 px',
    };
    const guestMap: Record<string, number> = {};
    const wmMap: Record<string, number> = {};
    const netMap = new Map<string, { guests: Set<string>; comments: number; cities: Set<string> }>();
    const cityMap = new Map<string, { country_code: string; city: string; count: number }>();

    let withNetwork = 0;
    let withCity = 0;
    let withScreen = 0;
    let mobileComments = 0;

    for (const c of commentsStore) {
      const sw = typeof c.screen_w === 'number' ? c.screen_w : null;
      if (sw != null) withScreen += 1;
      const bKey = String(screenBucketLocal(sw));
      guestMap[bKey] = (guestMap[bKey] || 0) + 1;

      if (c.is_mobile === 1) mobileComments += 1;
      if (c.city || c.country_code) {
        withCity += 1;
        const ck = `${c.country_code || ''}|${c.city || ''}`;
        const prev = cityMap.get(ck);
        if (prev) prev.count += 1;
        else cityMap.set(ck, { country_code: c.country_code || '', city: c.city || '', count: 1 });
      }
      if (c.network_hash_hex) {
        withNetwork += 1;
        const emailNorm = String(c.author_email || '').trim().toLowerCase();
        if (c.is_mobile !== 1 && emailNorm) {
          const entry = netMap.get(c.network_hash_hex) || { guests: new Set<string>(), comments: 0, cities: new Set<string>() };
          entry.guests.add(emailNorm);
          entry.comments += 1;
          if (c.city) entry.cities.add(c.city);
          netMap.set(c.network_hash_hex, entry);
        }
      }
    }

    const ctxTotals: Record<number, number> = { 0: 0, 1: 0, 2: 0 };
    for (const ev of localEventsDaily.values()) {
      ctxTotals[ev.context] = (ctxTotals[ev.context] || 0) + ev.hits;
      const bk = String(ev.screen_bucket);
      wmMap[bk] = (wmMap[bk] || 0) + ev.hits;
    }

    const orderedKeys = Object.keys(bucketLabels);
    res.json({
      schemaVersion: 2,
      saltConfigured: Boolean(NETWORK_SALT),
      summary: {
        totalComments: commentsStore.length,
        withNetwork,
        withCity,
        withScreen,
        mobileComments,
        widgetOpens: ctxTotals[0] || 0,
        widgetGenerates: ctxTotals[1] || 0,
        approves: ctxTotals[2] || 0,
      },
      cooccupancy: Array.from(netMap.entries())
        .filter(([, v]) => v.guests.size > 1)
        .map(([net, v]) => ({
          net,
          guests: v.guests.size,
          comments: v.comments,
          cities: Array.from(v.cities).join(',') || null,
        }))
        .sort((a, b) => b.guests - a.guests || b.comments - a.comments)
        .slice(0, 50),
      cities: Array.from(cityMap.values())
        .sort((a, b) => b.count - a.count)
        .slice(0, 30),
      screenBuckets: {
        guest: orderedKeys.map((k) => ({ bucket: Number(k), label: bucketLabels[k], hits: guestMap[k] || 0 })),
        webmaster: orderedKeys.map((k) => ({ bucket: Number(k), label: bucketLabels[k], hits: wmMap[k] || 0 })),
      },
    });
  });

  app.post('/api/admin/action', requireAdmin, async (req, res) => {
    const { action, id, domain, slug, reply_content } = req.body || {};
    const result = await handleModerationAction(String(action || ''), Number(id), {
      domain,
      slug,
      reply_content,
      origin: resolveOrigin(req),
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

  app.get('/api/admin/domains', requireAdmin, (req, res) => {
    const q = String(req.query?.q || '').trim().toLowerCase();
    const reqPage = Math.max(1, parseInt(String(req.query?.page || '1'), 10) || 1);
    const reqLimitRaw = parseInt(String(req.query?.limit || '200'), 10);
    const limit = Math.min(500, Math.max(1, Number.isFinite(reqLimitRaw) && reqLimitRaw > 0 ? reqLimitRaw : 200));

    const allSorted = Array.from(domainsStore.values())
      .sort((a, b) => String(b.last_seen_at || b.created_at).localeCompare(String(a.last_seen_at || a.created_at)) || a.domain.localeCompare(b.domain));
    const filtered = q
      ? allSorted.filter((d) => d.domain.toLowerCase().includes(q) || String(d.label || '').toLowerCase().includes(q))
      : allSorted;

    const totalDomains = allSorted.length;
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(reqPage, totalPages);
    const offset = (safePage - 1) * limit;

    const list = filtered
      .slice(offset, offset + limit)
      .map((d) => ({
        ...d,
        commentCount: commentsStore.filter((c) => c.domain === d.domain).length,
        pendingCount: commentsStore.filter((c) => c.domain === d.domain && c.status === 'pending').length,
      }));

    res.json({
      domains: list,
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
    });
  });

  app.post('/api/admin/domains', requireAdmin, (req, res) => {
    const { domain, label, default_lang } = req.body || {};
    const clean = normalizeDomain(domain);
    if (!clean || !clean.includes('.')) {
      res.status(400).json({ error: 'Please enter a valid domain name (e.g. blog.example.com).' });
      return;
    }
    const langVal = default_lang === 'id' || default_lang === 'en' ? default_lang : 'auto';
    const existing = domainsStore.get(clean);
    const record: DomainRecord = existing
      ? {
          ...existing,
          label: String(label || '').trim(),
          default_lang: langVal,
          is_active: true,
        }
      : {
          domain: clean,
          label: String(label || '').trim(),
          default_lang: langVal,
          is_active: true,
          show_public: false,
          hit_count: 0,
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
    if (typeof req.body?.show_public === 'boolean') {
      existing.show_public = req.body.show_public;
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

  // Admin Footer Configuration APIs
  app.get('/api/admin/footer', requireAdmin, (_req, res) => {
    res.json(currentFooterConfig);
  });

  app.patch('/api/admin/footer', requireAdmin, (req, res) => {
    const updated = updateCurrentFooterConfig(req.body || {});
    res.json({ success: true, footer: updated });
  });

  // 7b. Admin Dummy Comment Seeder / Traction Kickstart APIs
  app.get('/api/admin/seed-targets', requireAdmin, (_req, res) => {
    const targetMap = new Map<
      string,
      {
        domain: string;
        slug: string;
        url: string;
        label: string;
        defaultLang: 'auto' | 'id' | 'en';
        approvedCount: number;
        pendingCount: number;
        totalCount: number;
        hitCount: number;
        lastActivityAt: string;
      }
    >();

    for (const c of commentsStore) {
      const dom = normalizeDomain(c.domain);
      const slug = String(c.page_slug || '/').trim() || '/';
      if (!dom) continue;
      const key = `${dom}::${slug}`;
      const domRec = domainsStore.get(dom);
      const cur = targetMap.get(key) || {
        domain: dom,
        slug,
        url: `https://${dom}${slug.startsWith('/') ? slug : `/${slug}`}`,
        label: domRec?.label || '',
        defaultLang: domRec?.default_lang || 'auto',
        approvedCount: 0,
        pendingCount: 0,
        totalCount: 0,
        hitCount: domRec?.hit_count || 0,
        lastActivityAt: c.created_at,
      };
      if (c.status === 'approved') cur.approvedCount++;
      else cur.pendingCount++;
      cur.totalCount++;
      if (c.created_at > cur.lastActivityAt) cur.lastActivityAt = c.created_at;
      targetMap.set(key, cur);
    }

    for (const d of domainsStore.values()) {
      const dom = normalizeDomain(d.domain);
      const slug = String(d.last_slug || '').trim();
      if (!dom || !slug) continue;
      const key = `${dom}::${slug}`;
      if (!targetMap.has(key)) {
        targetMap.set(key, {
          domain: dom,
          slug,
          url: `https://${dom}${slug.startsWith('/') ? slug : `/${slug}`}`,
          label: d.label || '',
          defaultLang: d.default_lang || 'auto',
          approvedCount: 0,
          pendingCount: 0,
          totalCount: 0,
          hitCount: d.hit_count || 0,
          lastActivityAt: String(d.last_seen_at || d.created_at),
        });
      }
    }

    const targets = Array.from(targetMap.values()).sort((a, b) => {
      if (a.approvedCount !== b.approvedCount) return a.approvedCount - b.approvedCount;
      return b.lastActivityAt.localeCompare(a.lastActivityAt);
    });

    res.json({ targets, hasGeminiKey: Boolean(GEMINI_API_KEY) });
  });

  app.post('/api/admin/seed-context', requireAdmin, async (req, res) => {
    const dom = normalizeDomain(req.body?.domain);
    const rawSlug = String(req.body?.slug || '/').trim() || '/';
    if (!dom || !dom.includes('.')) {
      res.status(400).json({ error: 'Domain target tidak valid.' });
      return;
    }
    const ctx = await fetchPageContextSafe(dom, rawSlug, isBlockedVerifyHost);
    res.json(ctx);
  });

  app.post('/api/admin/seed-generate', requireAdmin, async (req, res) => {
    if (!GEMINI_API_KEY) {
      res.status(400).json({
        error: 'GEMINI_API_KEY belum tersedia di server. Gunakan mode Prompt Chat AI 1-klik lalu tempel JSON hasilnya.',
      });
      return;
    }
    const dom = normalizeDomain(req.body?.domain);
    const rawSlug = String(req.body?.slug || '/').trim() || '/';
    const slug = rawSlug.startsWith('/') ? rawSlug : `/${rawSlug}`;
    if (!dom || !dom.includes('.')) {
      res.status(400).json({ error: 'Domain target tidak valid.' });
      return;
    }

    const rawStruct = String(req.body?.structure || 'mixed');
    const structure: SeedStructure =
      rawStruct === 'plain' || rawStruct === 'nested' ? rawStruct : 'mixed';
    const rawTone = String(req.body?.tone || 'natural');
    const tone: SeedTone =
      rawTone === 'curious' || rawTone === 'expert' || rawTone === 'supportive' ? rawTone : 'natural';
    const lang: 'id' | 'en' = String(req.body?.lang || 'id').toLowerCase().startsWith('en') ? 'en' : 'id';
    const count = Math.min(25, Math.max(1, Number(req.body?.count) || 6));
    const includeAdminReplies = req.body?.includeAdminReplies !== false;
    const customBrief = String(req.body?.customBrief || '').trim().slice(0, 600);
    const fetchPageContext = req.body?.fetchPageContext !== false;

    try {
      const pageContext = fetchPageContext
        ? await fetchPageContextSafe(dom, slug, isBlockedVerifyHost)
        : undefined;
      const threads = await generateSeedThreadsWithGemini({
        apiKey: GEMINI_API_KEY,
        domain: dom,
        slug,
        count,
        structure,
        lang,
        tone,
        includeAdminReplies,
        customBrief,
        pageContext,
      });
      res.json({
        success: true,
        domain: dom,
        slug,
        model: 'gemini-helium',
        pageContext,
        threads,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menghubungi Gemini API.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/admin/seed-import', requireAdmin, (req, res) => {
    const dom = normalizeDomain(req.body?.domain);
    const rawSlug = String(req.body?.slug || '/').trim() || '/';
    const slug = (rawSlug.startsWith('/') ? rawSlug : `/${rawSlug}`).slice(0, 200);
    if (!dom || !dom.includes('.')) {
      res.status(400).json({ error: 'Domain target tidak valid.' });
      return;
    }

    const status: 'approved' | 'pending' = req.body?.status === 'pending' ? 'pending' : 'approved';

    let threads;
    try {
      const payload = req.body?.threads !== undefined ? { threads: req.body.threads } : req.body?.jsonText;
      threads = normalizeSeedPayload(payload);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Format JSON komentar tidak valid.' });
      return;
    }

    if (!domainsStore.has(dom)) {
      domainsStore.set(dom, {
        domain: dom,
        label: '',
        default_lang: 'auto',
        is_active: true,
        show_public: false,
        hit_count: 0,
        last_slug: slug,
        created_at: new Date().toISOString(),
      });
    }

    const nowMs = Date.now();
    let insertedParents = 0;
    let insertedReplies = 0;

    for (const t of threads) {
      const parentHours = Math.max(0.05, Number(t.hours_ago) || 12);
      const parentCreatedAt = new Date(nowMs - parentHours * 3600 * 1000).toISOString();
      const parentId = nextCommentId++;
      commentsStore.push({
        id: parentId,
        domain: dom,
        page_slug: slug,
        parent_id: null,
        author_name: t.author_name,
        author_email: '',
        content: t.content,
        is_admin: t.is_admin ? 1 : 0,
        likes_count: Math.max(0, Math.round(t.likes_count || 0)),
        status,
        created_at: parentCreatedAt,
      });
      insertedParents++;

      for (const r of t.replies || []) {
        const requestedHours = Math.max(0.02, Number(r.hours_ago) || parentHours * 0.65);
        const safeReplyHours = requestedHours >= parentHours ? Math.max(0.02, parentHours * 0.65) : requestedHours;
        const replyCreatedAt = new Date(nowMs - safeReplyHours * 3600 * 1000).toISOString();
        commentsStore.push({
          id: nextCommentId++,
          domain: dom,
          page_slug: slug,
          parent_id: parentId,
          author_name: r.author_name,
          author_email: '',
          content: r.content,
          is_admin: r.is_admin ? 1 : 0,
          likes_count: Math.max(0, Math.round(r.likes_count || 0)),
          status,
          created_at: replyCreatedAt,
        });
        insertedReplies++;
      }
    }

    purgeCommentCache(dom, slug);
    res.status(201).json({
      success: true,
      domain: dom,
      slug,
      status,
      insertedParents,
      insertedReplies,
      totalInserted: insertedParents + insertedReplies,
    });
  });

  app.post('/api/admin/import-comments', requireAdmin, (req, res) => {
    const dom = normalizeDomain(req.body?.domain);
    if (!dom || !dom.includes('.')) {
      res.status(400).json({ error: 'Domain target tidak valid.' });
      return;
    }
    const out = runLocalImportChunk(dom, (req.body || {}) as Record<string, unknown>, true);
    res.status(out.status).json(out.body);
  });

  // Block old guessable /admin route (moved to /adminkomen)
  app.get(['/admin', '/admin/'], (_req, res) => {
    res.status(404).type('text/plain').send('Not Found');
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
