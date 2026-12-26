import {
  ADSENSE_HEAD_TAGS,
  BRAND_FONT_LINK,
  BRAND_LOCKUP_CSS,
  FAVICON_HEAD_TAGS,
  SITE_LANG_TOGGLE_CSS,
  STANDARD_HEADER_SUBBAR_CSS,
  buildStandardSeoMetaAndJsonLd,
  renderLinkLangToggleHTML,
  renderStandardHeaderHTML,
  renderStandardSubbarHTML,
} from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';

export type TrendingLang = 'id' | 'en';
export type TrendingSort = 'best' | 'latest';

export interface TrendingCommentQuote {
  id?: number;
  author_name: string;
  content: string;
  likes_count?: number;
  is_admin?: number;
  created_at?: string;
}

export interface TrendingArticleItem {
  domain: string;
  page_slug: string;
  title?: string;
  category?: string;
  comment_count: number;
  total_likes?: number;
  last_comment_at?: string;
  top_comments?: TrendingCommentQuote[];
}

export interface TrendingDomainItem {
  domain: string;
  label?: string;
  comment_count: number;
  page_count?: number;
}

export interface TrendingPageRenderData {
  lang: TrendingLang;
  origin: string;
  sort: TrendingSort;
  category: string;
  page: number;
  perPage: number;
  totalUrls: number;
  items: TrendingArticleItem[];
  topDomains: TrendingDomainItem[];
  isSimulated: boolean;
}

export interface TrendingCategoryDef {
  key: string;
  labelId: string;
  labelEn: string;
}

export const TRENDING_CATEGORIES: TrendingCategoryDef[] = [
  { key: 'all', labelId: 'Semua Topik', labelEn: 'All Topics' },
  { key: 'teknologi', labelId: 'Teknologi', labelEn: 'Technology' },
  { key: 'coding', labelId: 'Coding', labelEn: 'Coding' },
  { key: 'kuliner', labelId: 'Kuliner', labelEn: 'Culinary' },
  { key: 'umkm', labelId: 'UMKM', labelEn: 'Small Business' },
  { key: 'buku', labelId: 'Buku & Edukasi', labelEn: 'Books & Guides' },
  { key: 'rumah', labelId: 'Rumah & Kebun', labelEn: 'Home & Garden' },
];

const ID_FLAG_SVG =
  '<svg class="nav-flag" width="22" height="15" viewBox="0 0 22 15" aria-hidden="true">' +
  '<rect width="22" height="7.5" fill="#dc2626"/>' +
  '<rect y="7.5" width="22" height="7.5" fill="#ffffff"/>' +
  '<rect x="0.35" y="0.35" width="21.3" height="14.3" rx="1.6" fill="none" stroke="rgba(15,23,42,0.18)" stroke-width="0.7"/>' +
  '</svg>';

const EN_FLAG_SVG =
  '<svg class="nav-flag" width="22" height="15" viewBox="0 0 22 15" aria-hidden="true">' +
  '<rect width="22" height="15" fill="#1d4ed8"/>' +
  '<path d="M0 0L22 15M22 0L0 15" stroke="#ffffff" stroke-width="2.7"/>' +
  '<path d="M0 0L22 15M22 0L0 15" stroke="#dc2626" stroke-width="1.35"/>' +
  '<path d="M11 0V15M0 7.5H22" stroke="#ffffff" stroke-width="4.4"/>' +
  '<path d="M11 0V15M0 7.5H22" stroke="#dc2626" stroke-width="2.5"/>' +
  '<rect x="0.35" y="0.35" width="21.3" height="14.3" rx="1.6" fill="none" stroke="rgba(15,23,42,0.18)" stroke-width="0.7"/>' +
  '</svg>';

export function escapeTrendingHtml(str: string): string {
  return String(str == null ? '' : str).replace(/[&<>"']/g, (m) => {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[m] || m;
  });
}

export function sanitizeTrendingDomain(domain: string): string {
  const d = String(domain || '').trim().toLowerCase();
  if (!d || d.length > 253 || !d.includes('.') || d.startsWith('.') || d.endsWith('.') || d.includes('..')) {
    return '';
  }
  return /^[a-z0-9.-]+$/.test(d) ? d : '';
}

export function sanitizeTrendingSlug(rawSlug: string): string {
  const cleaned = String(rawSlug || '/').replace(/[\r\n\t]+/g, '').trim();
  if (!cleaned) return '/';
  const withSlash = cleaned.startsWith('/') ? cleaned : '/' + cleaned;
  return withSlash.replace(/^\/{2,}/, '/').slice(0, 300);
}

const UPPER_ACRONYMS = new Set([
  'dns', 'seo', 'html', 'css', 'js', 'api', 'vps', 'umkm', 'ssl', 'ai', 'sql', 'd1', 'cdn', 'php', 'ui', 'ux', 'ssr', 'http', 'https',
]);

export function slugToArticleTitle(slug: string, lang: TrendingLang): string {
  const clean = sanitizeTrendingSlug(slug).replace(/^\/+|\/+$/g, '');
  if (!clean) return lang === 'en' ? 'Home Page' : 'Halaman Utama';
  const lastSeg = clean.split('/').pop() || clean;
  const words = lastSeg
    .replace(/\.[a-z0-9]+$/i, '')
    .split(/[-_]+/)
    .filter(Boolean);
  if (!words.length) return lang === 'en' ? 'Home Page' : 'Halaman Utama';
  return words
    .map((w, idx) => {
      const low = w.toLowerCase();
      if (UPPER_ACRONYMS.has(low)) return low.toUpperCase();
      if (idx > 0 && ['dan', 'di', 'ke', 'dari', 'untuk', 'yang', 'and', 'or', 'for', 'the', 'of', 'in', 'to', 'on', 'with'].includes(low)) {
        return low;
      }
      return low.charAt(0).toUpperCase() + low.slice(1);
    })
    .join(' ');
}

export function inferCategoryKey(domain: string, slug: string, label = ''): string {
  const hay = `${domain} ${slug} ${label}`.toLowerCase();
  if (/(coding|code|js|javascript|typescript|react|next|sqlite|postgres|python|rust|go|api|git|css|html)/.test(hay)) return 'coding';
  if (/(kuliner|resep|masak|soto|goreng|kopi|culinary|recipe|food|kitchen|coffee|bake|bread|noodle)/.test(hay)) return 'kuliner';
  if (/(umkm|warung|usaha|bisnis|pembukuan|marketing|freelance|invoice|small-business|pricing|shop)/.test(hay)) return 'umkm';
  if (/(buku|resensi|book|review|productivity|produktivitas|reading|study|notes)/.test(hay)) return 'buku';
  if (/(rumah|tanam|kebun|pot|garden|home|plant|indoor|clean|diy)/.test(hay)) return 'rumah';
  if (/(dns|cloudflare|vps|worker|server|linux|tech|teknologi|browser|kecepatan|speed|cache)/.test(hay)) return 'teknologi';
  return 'teknologi';
}

export function getCategoryLabel(key: string, lang: TrendingLang): string {
  const found = TRENDING_CATEGORIES.find((c) => c.key === key);
  if (found) return lang === 'en' ? found.labelEn : found.labelId;
  return lang === 'en' ? 'General' : 'Umum';
}

function formatShortDate(raw: string | undefined, lang: TrendingLang): string {
  if (!raw) return '';
  try {
    const s = String(raw);
    const iso = /Z$|[+-]\d{2}:\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return '';
    return dt.toLocaleString(lang === 'en' ? 'en-US' : 'id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta'
    }) + ' WIB';
  } catch (_e) {
    return '';
  }
}

export function getTrendingPageTemplate(lang: TrendingLang, origin: string): string {
  const isEn = lang === 'en';
  const safeOrigin = origin.replace(/\/+$/, '').replace(/[<>"'&]/g, '');
  const idPath = '/trending-topics-100-indonesia';
  const enPath = '/trending-topics-100-english';

  const t = isEn
    ? {
        docTitle: 'Top 100 Most Commented Articles (EN) – komen.web.id',
        metaDesc: 'Explore the top 100 most commented articles powered by the free komen.web.id comment widget in English. Discover trending stories and topics.',
        navHome: 'Home',
        navDir: 'User Sites',
        navManage: 'Manage Comments',
        h1: 'Top 100 Most Commented Articles (English)',
        ctaInstall: 'Install Comment Widget on Your Site',
        crossHref: idPath,
        crossText: 'View Indonesian Version',
        crossFlag: ID_FLAG_SVG,
        closingHeading: 'Ready to turn readers into an active community?',
        closingBtn: 'Install KOMEN Free in 30 Seconds',
        footRight: 'Free, lightweight, and ad-free comments for your website.',
      }
    : {
        docTitle: 'Top 100 Artikel Paling Ramai Dikomentari – komen.web.id',
        metaDesc: 'Jelajahi 100 artikel paling ramai dikomentari pengguna widget komen.web.id di Indonesia. Temukan topik populer, kutipan, dan diskusi lengkap.',
        navHome: 'Beranda',
        navDir: 'Situs Pengguna',
        navManage: 'Kelola Komentar',
        h1: 'Top 100 Artikel Paling Ramai Dikomentari (Indonesia)',
        ctaInstall: 'Pasang Widget Komentar di Situs Anda',
        crossHref: enPath,
        crossText: 'View English Version',
        crossFlag: EN_FLAG_SVG,
        closingHeading: 'Siap menampung diskusi pembaca di website Anda?',
        closingBtn: 'Pasang KOMEN Gratis dalam 30 Detik',
        footRight: 'Gratis, ringan, dan bebas iklan untuk website Anda.',
      };

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${t.docTitle}</title>
  <meta name="description" content="${t.metaDesc}" />
${FAVICON_HEAD_TAGS}
  __TRENDING_SEO_HEAD__
  __TRENDING_PREV_NEXT__
  __TRENDING_JSONLD__
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --body: #334155;
      --muted: #475569;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --accent-soft: #eff6ff;
      --accent-border: #bfdbfe;
      --ok-bg: #ecfdf5;
      --ok-text: #047857;
    }
    * { box-sizing: border-box; }
    html { font-size: 16px; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 18px;
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }
    header {
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .wrap {
      width: min(1320px, calc(100% - clamp(40px, 10vw, 180px)));
      margin: 0 auto;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      min-height: 78px;
      padding: 10px 0;
      gap: 12px 18px;
    }
    ${BRAND_LOCKUP_CSS}
    .top-nav {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px 16px;
    }
    .top-link {
      font-size: 16px;
      font-weight: 600;
      color: var(--body);
      text-decoration: none;
      padding: 8px 6px;
      border-radius: 8px;
    }
    .top-link:hover { color: var(--accent); text-decoration: underline; }
    .lang-switch {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      padding: 3px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      background: #fff;
      flex-shrink: 0;
    }
    .lang-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 38px;
      min-height: 36px;
      padding: 4px 7px;
      border-radius: 7px;
      text-decoration: none;
      background: transparent;
      opacity: 0.56;
      transition: opacity 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
    }
    .lang-btn:hover { opacity: 0.95; background: #f1f5f9; }
    .lang-btn.active {
      opacity: 1;
      background: #eff6ff;
      box-shadow: inset 0 0 0 1px #93c5fd;
    }
    .nav-flag {
      display: block;
      border-radius: 2px;
      flex-shrink: 0;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 46px;
      padding: 10px 20px;
      border-radius: 11px;
      font-size: 16.5px;
      font-weight: 600;
      font-family: inherit;
      text-decoration: none;
      border: 1px solid #cbd5e1;
      background: var(--surface);
      color: var(--text);
      cursor: pointer;
    }
    .btn:hover { background: #f1f5f9; }
    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }
    .btn-primary:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
    }

    main { padding: 36px 0 68px; }
    .page-hero {
      margin-bottom: 24px;
    }
    h1 {
      margin: 0 0 10px;
      font-size: clamp(28px, 3.2vw, 42px);
      line-height: 1.2;
      letter-spacing: -0.025em;
      color: var(--text);
      text-wrap: balance;
    }
    .hero-sub {
      margin: 0 0 18px;
      font-size: 18px;
      line-height: 1.6;
      color: var(--body);
      max-width: 900px;
    }
    .sim-note {
      display: inline-block;
      margin-top: 6px;
      font-size: 15.5px;
      color: #92400e;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 8px;
      padding: 4px 10px;
    }

    /* Sticky Compact Filter & Sort Bar */
    .filter-bar {
      position: sticky;
      top: 78px;
      z-index: 15;
      background: rgba(248, 250, 252, 0.96);
      backdrop-filter: blur(8px);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 16px;
      margin-bottom: 26px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 18px;
    }
    .filter-left {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 14px;
    }
    .sort-group {
      display: inline-flex;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      overflow: hidden;
      background: #fff;
    }
    .sort-btn {
      min-height: 42px;
      padding: 8px 15px;
      font-size: 15.5px;
      font-weight: 600;
      text-decoration: none;
      color: var(--body);
      display: inline-flex;
      align-items: center;
      cursor: pointer;
    }
    .sort-btn + .sort-btn { border-left: 1px solid #cbd5e1; }
    .sort-btn:hover { background: #f1f5f9; }
    .sort-btn.active {
      background: var(--text);
      color: #fff;
    }
    .cat-select {
      min-height: 42px;
      padding: 8px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      background: #fff;
      color: var(--text);
      font-size: 15.5px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .range-info {
      font-size: 15.5px;
      font-weight: 600;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
    }

    /* Main 2-column Layout */
    .trend-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 330px;
      gap: 28px;
      align-items: start;
    }
    .trend-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .trend-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px 24px;
      transition: border-color 0.14s ease;
    }
    .trend-card:hover { border-color: #93c5fd; }
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px 14px;
      margin-bottom: 10px;
    }
    .card-left-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }
    .rank-tag {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 44px;
      height: 32px;
      padding: 0 10px;
      border-radius: 8px;
      background: #f1f5f9;
      color: #334155;
      font-size: 15.5px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
    }
    .rank-tag.top3 {
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent-hover);
    }
    .dom-tag {
      font-size: 15px;
      font-weight: 600;
      color: var(--muted);
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 3px 10px;
    }
    .comment-total {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }
    .article-title {
      display: block;
      font-size: 20.5px;
      font-weight: 700;
      line-height: 1.35;
      color: var(--text);
      text-decoration: none;
      margin-bottom: 3px;
      word-break: break-word;
    }
    .article-title:hover { color: var(--accent); text-decoration: underline; }
    .article-slug {
      font-size: 14.5px;
      color: var(--muted);
      word-break: break-all;
      margin-bottom: 14px;
    }

    /* 1-2 Comment Quotes + Expandable All Quotes */
    .quote-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 9px;
    }
    .quote-item {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 11px 14px;
      font-size: 16px;
      line-height: 1.55;
      color: var(--body);
    }
    .quote-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 4px;
      font-size: 14.5px;
    }
    .quote-author {
      font-weight: 700;
      color: var(--text);
    }
    .quote-admin {
      font-size: 12.5px;
      font-weight: 700;
      padding: 1px 7px;
      border-radius: 5px;
      background: #dbeafe;
      color: #1e40af;
      margin-left: 6px;
    }
    .quote-love {
      font-size: 14px;
      font-weight: 700;
      color: #be123c;
      font-variant-numeric: tabular-nums;
    }
    .quote-right {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .quote-date {
      font-size: 13.5px;
      color: var(--muted);
      white-space: nowrap;
    }
    .quote-more {
      margin-top: 10px;
    }
    .quote-more summary {
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 15px;
      font-weight: 600;
      color: var(--accent);
      list-style: none;
      padding: 4px 0;
    }
    .quote-more summary::-webkit-details-marker { display: none; }
    .quote-more summary:hover { text-decoration: underline; }
    .quote-more .quote-list { margin-top: 8px; }

    .card-foot {
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 14.5px;
      color: var(--muted);
    }

    /* Right Sidebar */
    .trend-sidebar {
      position: sticky;
      top: 96px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .side-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px 22px;
    }
    .side-card h2 {
      margin: 0 0 12px;
      font-size: 19px;
      line-height: 1.3;
      color: var(--text);
    }
    .side-dom-list {
      list-style: none;
      margin: 0 0 14px;
      padding: 0;
    }
    .side-dom-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 9px 0;
      border-top: 1px solid #f1f5f9;
      font-size: 15.5px;
    }
    .side-dom-item:first-child { border-top: none; padding-top: 0; }
    .side-dom-name {
      font-weight: 600;
      color: var(--text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-decoration: none;
    }
    .side-dom-name:hover { color: var(--accent); text-decoration: underline; }
    .side-dom-cnt {
      font-weight: 700;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      font-size: 14.5px;
    }
    .side-all-link {
      font-size: 15.5px;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
    }
    .side-all-link:hover { text-decoration: underline; }
    .side-cta {
      background: var(--accent-soft);
      border-color: var(--accent-border);
    }
    .side-cta p {
      margin: 0 0 16px;
      font-size: 16px;
      color: var(--body);
      line-height: 1.55;
    }

    /* Pagination */
    .pager {
      margin: 28px 0 32px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 10px;
    }
    .pager-row {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 8px;
    }
    .pager-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 46px;
      height: 46px;
      padding: 0 15px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: var(--surface);
      color: var(--text);
      font-size: 16.5px;
      font-weight: 600;
      text-decoration: none;
      font-variant-numeric: tabular-nums;
    }
    .pager-btn:hover { background: #f1f5f9; }
    .pager-btn.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }
    .pager-btn.disabled {
      opacity: 0.45;
      pointer-events: none;
    }

    /* Conversion Banner before footer */
    .closing-banner {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 30px 32px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px 24px;
      margin-top: 8px;
    }
    .closing-banner h2 {
      margin: 0 0 6px;
      font-size: clamp(21px, 2vw, 27px);
      line-height: 1.3;
      color: var(--text);
    }
    .cross-link {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      font-size: 16px;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
    }
    .cross-link:hover { text-decoration: underline; }

    .empty-box {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 16px;
      padding: 36px 24px;
      text-align: center;
      color: var(--muted);
      font-size: 17.5px;
    }

    ${SHARED_FOOTER_CSS}

    @media (max-width: 1020px) {
      .trend-layout { grid-template-columns: 1fr; }
      .trend-sidebar { position: static; }
      .filter-bar { position: static; }
    }
    @media (max-width: 720px) {
      .wrap { width: min(1320px, calc(100% - 24px)); }
      .nav {
        flex-wrap: nowrap;
        min-height: 50px;
        padding: 7px 0;
        gap: 8px;
      }
      .top-nav {
        flex-wrap: nowrap;
        gap: 6px;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .top-nav::-webkit-scrollbar { display: none; }
      .top-link {
        font-size: 13px;
        padding: 5px 6px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      .lang-switch {
        gap: 2px;
        padding: 2px;
        border-radius: 8px;
      }
      .lang-btn {
        min-width: 28px;
        min-height: 28px;
        padding: 2px 4px;
        border-radius: 6px;
      }
      .nav-flag {
        width: 17px;
        height: 11.5px;
      }
      body { font-size: 17px; }
      main { padding: 24px 0 48px; }
      .trend-card, .side-card, .closing-banner { padding: 18px 16px; border-radius: 14px; }
      .article-title { font-size: 18.5px; }
      .sort-btn, .cat-select { width: 100%; justify-content: center; }
      .filter-left { width: 100%; }
      .sort-group { width: 100%; }
      .sort-btn { flex: 1; }
    }
    ${SITE_LANG_TOGGLE_CSS}
    ${STANDARD_HEADER_SUBBAR_CSS}
  </style>
</head>
<body>
  ${renderStandardHeaderHTML({
    lang,
    manageLabel: t.navManage,
    langToggleHtml: renderLinkLangToggleHTML(lang, idPath, enPath),
  })}
  ${renderStandardSubbarHTML(
    [
      { label: t.navHome, href: '/' },
      { label: 'Trending ID', href: idPath, active: !isEn },
      { label: 'Trending EN', href: enPath, active: isEn },
      { label: t.navDir, href: '/pengguna' },
      { label: isEn ? 'User Forum' : 'Forum Aspirasi', href: isEn ? '/micro-forum/' : '/forum-mikro/' },
    ],
    isEn ? 'Trending navigation' : 'Navigasi Trending',
  )}

  <main class="wrap">
    <section class="page-hero">
      <h1>${t.h1}</h1>
      <p class="hero-sub">__TRENDING_SUBTITLE__</p>
      <a class="btn btn-primary" href="/#pasang">${t.ctaInstall}</a>
    </section>

    <div class="filter-bar" id="trending-controls">
      __TRENDING_CONTROLS__
    </div>

    <div class="trend-layout">
      <div class="trend-main">
        __TRENDING_MAIN__
        __TRENDING_PAGINATION__
      </div>

      <aside class="trend-sidebar" aria-label="${isEn ? 'Highlights and install CTA' : 'Ringkasan domain dan ajakan pasang'}">
        __TRENDING_SIDEBAR__
      </aside>
    </div>

    <section class="closing-banner">
      <div>
        <h2>${t.closingHeading}</h2>
        <a class="cross-link" href="${t.crossHref}" hreflang="${isEn ? 'id' : 'en'}" data-save-ui-lang="${isEn ? 'id' : 'en'}">
          ${t.crossFlag}
          <span>${t.crossText} &rarr;</span>
        </a>
      </div>
      <a class="btn btn-primary" href="/#pasang">${t.closingBtn}</a>
    </section>
  </main>

  ${renderSharedFooterHTML(safeOrigin, lang)}

  <script>
    (function () {
      document.addEventListener('click', function (e) {
        var el = e.target && e.target.closest ? e.target.closest('[data-save-ui-lang]') : null;
        if (el) {
          try {
            localStorage.setItem('komen_ui_lang', el.getAttribute('data-save-ui-lang') === 'en' ? 'en' : 'id');
          } catch (err) {}
        }
      });
    })();
  </script>
</body>
</html>`;
}

export function renderTrendingPageHTML(data: TrendingPageRenderData): string {
  const isEn = data.lang === 'en';
  const safeOrigin = data.origin.replace(/\/+$/, '').replace(/[<>"'&]/g, '');
  const basePath = isEn ? '/trending-topics-100-english' : '/trending-topics-100-indonesia';
  const sort: TrendingSort = data.sort === 'latest' ? 'latest' : 'best';
  const category = TRENDING_CATEGORIES.some((c) => c.key === data.category) ? data.category : 'all';
  const perPage = Math.max(1, Math.min(20, Number(data.perPage) || 20));

  const safeAllItems = (data.items || []).filter((it) => sanitizeTrendingDomain(it.domain) && Number(it.comment_count) > 0);
  const filtered = category === 'all'
    ? safeAllItems
    : safeAllItems.filter((it) => (it.category || inferCategoryKey(it.domain, it.page_slug)) === category);

  const sorted = [...filtered].sort((a, b) => {
    if (sort === 'latest') {
      const tb = String(b.last_comment_at || '');
      const ta = String(a.last_comment_at || '');
      if (tb !== ta) return tb.localeCompare(ta);
      return Number(b.comment_count) - Number(a.comment_count);
    }
    const la = Number(a.total_likes) || (a.top_comments || []).reduce((s, c) => s + (Number(c.likes_count) || 0), 0);
    const lb = Number(b.total_likes) || (b.top_comments || []).reduce((s, c) => s + (Number(c.likes_count) || 0), 0);
    if (Number(b.comment_count) !== Number(a.comment_count)) return Number(b.comment_count) - Number(a.comment_count);
    return lb - la;
  }).slice(0, 100);

  const totalUrls = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalUrls / perPage));
  const page = Math.max(1, Math.min(totalPages, Number(data.page) || 1));
  const startIdx = (page - 1) * perPage;
  const pageItems = sorted.slice(startIdx, startIdx + perPage);

  const makeUrl = (p: number, s: TrendingSort = sort, c: string = category) => {
    const qs: string[] = [];
    if (s !== 'best') qs.push('sort=' + encodeURIComponent(s));
    if (c !== 'all') qs.push('cat=' + encodeURIComponent(c));
    if (p > 1) qs.push('page=' + p);
    return basePath + (qs.length ? '?' + qs.join('&') : '');
  };

  const canonicalUrl = safeOrigin + makeUrl(page, 'best', 'all');
  const prevNextLinks =
    (page > 1 ? `<link rel="prev" href="${safeOrigin}${makeUrl(page - 1)}" />\n  ` : '') +
    (page < totalPages ? `<link rel="next" href="${safeOrigin}${makeUrl(page + 1)}" />` : '');

  const docTitle = isEn
    ? 'Top 100 Most Commented Articles (EN) – komen.web.id'
    : 'Top 100 Artikel Paling Ramai Dikomentari – komen.web.id';
  const metaDesc = isEn
    ? 'Explore the top 100 most commented articles powered by the free komen.web.id comment widget in English. Discover trending stories and topics.'
    : 'Jelajahi 100 artikel paling ramai dikomentari pengguna widget komen.web.id di Indonesia. Temukan topik populer, kutipan, dan diskusi lengkap.';
  const seoHead = buildStandardSeoMetaAndJsonLd({
    lang: data.lang,
    title: docTitle,
    description: metaDesc,
    canonicalUrl: canonicalUrl,
    idUrl: `${safeOrigin}/trending-topics-100-indonesia`,
    enUrl: `${safeOrigin}/trending-topics-100-english`,
    xDefaultUrl: `${safeOrigin}/trending-topics-100-indonesia`,
    breadcrumbs: [
      { name: isEn ? 'Home' : 'Beranda', url: `${safeOrigin}/` },
      { name: isEn ? 'Top 100 Trending (EN)' : 'Top 100 Trending (ID)', url: canonicalUrl },
    ],
    faqs: isEn
      ? [
          { question: 'How are the Top 100 most commented articles ranked?', answer: 'Articles are ranked by cumulative approved reader comments across public websites using the free komen.web.id comment widget.' },
          { question: 'How can my website appear in this trending directory?', answer: 'Install the free komen.web.id widget and opt in to the public directory inside the moderation panel at /kelola.' },
        ]
      : [
          { question: 'Bagaimana peringkat Top 100 artikel ramai dikomentari dihitung?', answer: 'Peringkat disusun dari akumulasi komentar pembaca yang telah disetujui pemilik situs di jaringan widget komentar gratis komen.web.id.' },
          { question: 'Bagaimana cara website saya tampil di daftar trending ini?', answer: 'Pasang widget komen.web.id gratis lalu aktifkan opsi direktori publik melalui panel moderasi di /kelola.' },
        ],
  });

  const jsonLdObj = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: isEn ? 'Top 100 Most Commented Articles (English)' : 'Top 100 Artikel Paling Ramai Dikomentari (Indonesia)',
    numberOfItems: totalUrls,
    itemListOrder: 'https://schema.org/ItemListOrderDescending',
    itemListElement: pageItems.map((it, idx) => {
      const dom = sanitizeTrendingDomain(it.domain);
      const slug = sanitizeTrendingSlug(it.page_slug);
      return {
        '@type': 'ListItem',
        position: startIdx + idx + 1,
        name: it.title || slugToArticleTitle(slug, data.lang),
        url: `https://${dom}${slug}`,
      };
    }),
  };
  const jsonLdScript = `<script type="application/ld+json">${JSON.stringify(jsonLdObj).replace(/</g, '\\u003c')}</script>`;

  const subtitleHtml = isEn
    ? `Ranked by cumulative approved reader comments across active public sites on komen.web.id.` +
      (data.isSimulated ? `<br/><span class="sim-note">Preview mode: displaying sample simulation data until live public sites have approved comments.</span>` : '')
    : `Peringkat disusun dari akumulasi komentar pembaca yang telah disetujui pemilik situs di jaringan komen.web.id.` +
      (data.isSimulated ? `<br/><span class="sim-note">Mode pratinjau: menampilkan data contoh simulasi sampai situs publik aktif memiliki komentar disetujui.</span>` : '');

  const rangeText = totalUrls > 0
    ? isEn
      ? `Showing ${startIdx + 1}–${startIdx + pageItems.length} of ${totalUrls} URLs`
      : `Menampilkan ${startIdx + 1}–${startIdx + pageItems.length} dari ${totalUrls} URL`
    : isEn
      ? '0 URLs'
      : '0 URL';

  const controlsHtml =
    `<div class="filter-left">` +
      `<div class="sort-group" role="group" aria-label="${isEn ? 'Sort order' : 'Urutkan'}">` +
        `<a class="sort-btn${sort === 'best' ? ' active' : ''}" href="${makeUrl(1, 'best', category)}">${isEn ? 'Top (Most Loved)' : 'Terbaik (Love Terbanyak)'}</a>` +
        `<a class="sort-btn${sort === 'latest' ? ' active' : ''}" href="${makeUrl(1, 'latest', category)}">${isEn ? 'Latest' : 'Terkini'}</a>` +
      `</div>` +
      `<select class="cat-select" aria-label="${isEn ? 'Filter by topic' : 'Filter topik'}" onchange="window.location.href=this.value">` +
        TRENDING_CATEGORIES.map((c) => {
          const lbl = isEn ? c.labelEn : c.labelId;
          const href = makeUrl(1, sort, c.key);
          return `<option value="${href}"${c.key === category ? ' selected' : ''}>${escapeTrendingHtml(lbl)}</option>`;
        }).join('') +
      `</select>` +
    `</div>` +
    `<div class="range-info">${rangeText}</div>`;

  const mainHtml = pageItems.length
    ? `<ol class="trend-list" start="${startIdx + 1}">${pageItems.map((it, idx) => {
        const rank = startIdx + idx + 1;
        const dom = escapeTrendingHtml(sanitizeTrendingDomain(it.domain));
        const slug = sanitizeTrendingSlug(it.page_slug);
        const safeSlug = escapeTrendingHtml(slug);
        const title = escapeTrendingHtml(it.title || slugToArticleTitle(slug, data.lang));
        const catKey = it.category || inferCategoryKey(dom, slug);
        const catLabel = escapeTrendingHtml(getCategoryLabel(catKey, data.lang));
        const count = Number(it.comment_count) || 0;
        const countLabel = isEn
          ? `${count.toLocaleString('en-US')} comments`
          : `${count.toLocaleString('id-ID')} komentar`;

        const rawQuotes = [...(it.top_comments || [])];
        rawQuotes.sort((a, b) => {
          if (sort === 'latest') {
            return String(b.created_at || '').localeCompare(String(a.created_at || ''));
          }
          const dl = (Number(b.likes_count) || 0) - (Number(a.likes_count) || 0);
          return dl !== 0 ? dl : String(b.created_at || '').localeCompare(String(a.created_at || ''));
        });

        const primaryQuotes = rawQuotes.slice(0, 2);
        const extraQuotes = rawQuotes.slice(2, 5);
        const renderQuoteLi = (q: TrendingCommentQuote) => {
          const author = escapeTrendingHtml(String(q.author_name || (isEn ? 'Guest' : 'Tamu')).trim());
          const likes = Math.max(0, Number(q.likes_count) || 0);
          const rawTxt = String(q.content || '').replace(/\s+/g, ' ').trim();
          const clipped = rawTxt.length > 170 ? rawTxt.slice(0, 170) + '…' : rawTxt;
          const dtStr = formatShortDate(q.created_at, data.lang);
          const right = `<span class="quote-right">` +
            (dtStr ? `<span class="quote-date">${escapeTrendingHtml(dtStr)}</span>` : '') +
            (likes > 0 ? `<span class="quote-love">&hearts; ${likes.toLocaleString(isEn ? 'en-US' : 'id-ID')}</span>` : '') +
          `</span>`;
          return `<li class="quote-item">` +
            `<div class="quote-meta">` +
              `<span><span class="quote-author">${author}</span>${q.is_admin ? '<span class="quote-admin">Admin</span>' : ''}</span>` +
              right +
            `</div>` +
            `<div>${escapeTrendingHtml(clipped)}</div>` +
          `</li>`;
        };

        const quotesHtml = primaryQuotes.length
          ? `<ul class="quote-list">${primaryQuotes.map(renderQuoteLi).join('')}</ul>` +
            (extraQuotes.length
              ? `<details class="quote-more"><summary>${isEn ? `Show all quotes (+${extraQuotes.length})` : `Lihat semua kutipan (+${extraQuotes.length})`}</summary><ul class="quote-list">${extraQuotes.map(renderQuoteLi).join('')}</ul></details>`
              : '')
          : '';

        const updatedDate = formatShortDate(it.last_comment_at || rawQuotes[0]?.created_at, data.lang);
        const updatedText = updatedDate
          ? (isEn ? `Updated ${updatedDate}` : `Diperbarui ${updatedDate}`)
          : (isEn ? 'Active thread' : 'Diskusi aktif');

        return `<li class="trend-card">` +
          `<div class="card-top">` +
            `<div class="card-left-meta">` +
              `<span class="rank-tag${rank <= 3 ? ' top3' : ''}">#${rank}</span>` +
              `<span class="dom-tag">${dom}</span>` +
            `</div>` +
            `<span class="comment-total">${countLabel}</span>` +
          `</div>` +
          `<a class="article-title" href="https://${dom}${safeSlug}" target="_blank" rel="nofollow ugc noreferrer">${title}</a>` +
          `<div class="article-slug">${dom}${safeSlug}</div>` +
          quotesHtml +
          `<div class="card-foot"><span>${catLabel}</span><span>${escapeTrendingHtml(updatedText)}</span></div>` +
        `</li>`;
      }).join('')}</ol>`
    : `<div class="empty-box">${isEn ? 'No approved public articles match this filter yet.' : 'Belum ada artikel publik disetujui pada kategori ini.'}</div>`;

  const paginationHtml = totalPages > 1
    ? `<nav class="pager" id="trending-pagination" aria-label="${isEn ? 'Pagination' : 'Paginasi'}">` +
        `<div class="pager-row">` +
          `<a class="pager-btn${page <= 1 ? ' disabled' : ''}" href="${makeUrl(Math.max(1, page - 1))}">&larr; ${isEn ? 'Prev' : 'Sebelumnya'}</a>` +
          Array.from({ length: totalPages }, (_, i) => i + 1).map((p) =>
            `<a class="pager-btn${p === page ? ' active' : ''}" href="${makeUrl(p)}"${p === page ? ' aria-current="page"' : ''}>${p}</a>`
          ).join('') +
          `<a class="pager-btn${page >= totalPages ? ' disabled' : ''}" href="${makeUrl(Math.min(totalPages, page + 1))}">${isEn ? 'Next' : 'Berikutnya'} &rarr;</a>` +
        `</div>` +
      `</nav>`
    : '';

  const safeDomains = (data.topDomains || []).filter((d) => sanitizeTrendingDomain(d.domain) && Number(d.comment_count) > 0).slice(0, 6);
  const sidebarHtml =
    `<div class="side-card">` +
      `<h2>TOP Domain</h2>` +
      (safeDomains.length
        ? `<ul class="side-dom-list">${safeDomains.map((d) => {
            const dom = escapeTrendingHtml(sanitizeTrendingDomain(d.domain));
            const cnt = Number(d.comment_count) || 0;
            return `<li class="side-dom-item">` +
              `<a class="side-dom-name" href="https://${dom}" target="_blank" rel="nofollow ugc noreferrer" title="${dom}">${dom}</a>` +
              `<span class="side-dom-cnt">${cnt.toLocaleString(isEn ? 'en-US' : 'id-ID')}</span>` +
            `</li>`;
          }).join('')}</ul>`
        : `<p style="font-size:15.5px;color:var(--muted);margin:0 0 12px;">${isEn ? 'No public domains listed yet.' : 'Belum ada domain publik aktif.'}</p>`) +
      `<a class="side-all-link" href="/pengguna">${isEn ? 'All user sites' : 'Semua situs pengguna'} &rarr;</a>` +
    `</div>` +
    `<div class="side-card side-cta">` +
      `<h2>${isEn ? 'Have busy articles?' : 'Punya artikel ramai?'}</h2>` +
      `<p>${isEn ? 'Install KOMEN free in 30 seconds — under 4 KB gzip, no accounts required.' : 'Pasang KOMEN gratis dalam 30 detik — ringan di bawah 4 KB gzip, tanpa buat akun.'}</p>` +
      `<a class="btn btn-primary" style="width:100%;" href="/#pasang">${isEn ? 'Install Free Now' : 'Pasang Sekarang'}</a>` +
    `</div>`;

  return getTrendingPageTemplate(data.lang, safeOrigin)
    .replace('__TRENDING_SEO_HEAD__', seoHead)
    .replace('__TRENDING_PREV_NEXT__', prevNextLinks)
    .replace('__TRENDING_JSONLD__', jsonLdScript)
    .replace('__TRENDING_SUBTITLE__', subtitleHtml)
    .replace('__TRENDING_CONTROLS__', controlsHtml)
    .replace('__TRENDING_MAIN__', mainHtml)
    .replace('__TRENDING_PAGINATION__', paginationHtml)
    .replace('__TRENDING_SIDEBAR__', sidebarHtml);
}

export function getSampleTrendingData(lang: TrendingLang): {
  items: TrendingArticleItem[];
  topDomains: TrendingDomainItem[];
} {
  const isEn = lang === 'en';
  const domainSpecs = isEn
    ? [
        { domain: 'cloud-journal.example', label: 'Web Architecture & Edge Guides', cat: 'teknologi', count: 1420, pages: 34 },
        { domain: 'rust-and-ts.example', label: 'Practical TypeScript & Systems Notes', cat: 'coding', count: 1185, pages: 28 },
        { domain: 'sunday-kitchen.example', label: 'Home Cooking & Sourdough Experiments', cat: 'kuliner', count: 960, pages: 21 },
        { domain: 'indie-makers.example', label: 'Bootstrapped Small Business Playbook', cat: 'umkm', count: 740, pages: 19 },
        { domain: 'margin-notes.example', label: 'Non-Fiction Book Summaries & Study Habits', cat: 'buku', count: 590, pages: 16 },
        { domain: 'patio-greens.example', label: 'Balcony Gardening & Home Care Tips', cat: 'rumah', count: 430, pages: 12 },
      ]
    : [
        { domain: 'blog-teknologi.example', label: 'Tutorial Web & Linux Bahasa Indonesia', cat: 'teknologi', count: 1420, pages: 34 },
        { domain: 'jurnal-coding.example', label: 'Catatan Belajar JavaScript & Go', cat: 'coding', count: 1185, pages: 28 },
        { domain: 'catatan-kuliner.example', label: 'Resep Rumahan & Ulasan Warung Nusantara', cat: 'kuliner', count: 960, pages: 21 },
        { domain: 'panduan-umkm.example', label: 'Tips Pembukuan & Pemasaran Usaha Kecil', cat: 'umkm', count: 740, pages: 19 },
        { domain: 'review-buku.example', label: 'Resensi Buku Non-Fiksi & Produktivitas', cat: 'buku', count: 590, pages: 16 },
        { domain: 'tips-rumah.example', label: 'Perawatan Rumah & Berkebun Lahan Sempit', cat: 'rumah', count: 430, pages: 12 },
      ];

  const topics = isEn
    ? [
        { slug: '/cloudflare-workers-d1-beginner-guide', title: 'Cloudflare Workers & D1 Beginner Guide', cat: 'teknologi' },
        { slug: '/zero-dependency-typescript-patterns', title: 'Zero-Dependency TypeScript Patterns', cat: 'coding' },
        { slug: '/slow-simmered-chicken-ramen-at-home', title: 'Slow-Simmered Chicken Ramen at Home', cat: 'kuliner' },
        { slug: '/simple-cashflow-sheet-for-solo-founders', title: 'Simple Cashflow Sheet for Solo Founders', cat: 'umkm' },
        { slug: '/best-engineering-management-books-2026', title: 'Best Engineering Management Books in 2026', cat: 'buku' },
        { slug: '/growing-basil-and-tomatoes-on-a-balcony', title: 'Growing Basil and Tomatoes on a Balcony', cat: 'rumah' },
        { slug: '/dns-caching-mistakes-that-slow-blogs', title: 'DNS Caching Mistakes That Slow Down Blogs', cat: 'teknologi' },
        { slug: '/sqlite-indexing-tips-for-read-heavy-apps', title: 'SQLite Indexing Tips for Read-Heavy Apps', cat: 'coding' },
        { slug: '/crispy-garlic-chili-noodles-in-15-minutes', title: 'Crispy Garlic Chili Noodles in 15 Minutes', cat: 'kuliner' },
        { slug: '/how-we-cut-saas-hosting-bills-by-80-percent', title: 'How We Cut SaaS Hosting Bills by 80%', cat: 'umkm' },
      ]
    : [
        { slug: '/cara-setting-dns-cloudflare-pemula', title: 'Cara Setting DNS Cloudflare untuk Pemula', cat: 'teknologi' },
        { slug: '/perbandingan-sqlite-d1-dan-postgresql', title: 'Perbandingan SQLite D1 dan PostgreSQL', cat: 'coding' },
        { slug: '/resep-soto-lamongan-asli-kuah-kuning', title: 'Resep Soto Lamongan Asli Kuah Kuning', cat: 'kuliner' },
        { slug: '/panduan-pembukuan-warung-sederhana', title: 'Panduan Pembukuan Warung Sederhana', cat: 'umkm' },
        { slug: '/rekomendasi-buku-produktivitas-2026', title: 'Rekomendasi Buku Produktivitas Terbaik 2026', cat: 'buku' },
        { slug: '/merawat-tanaman-cabai-di-pot', title: 'Cara Merawat Tanaman Cabai di Pot agar Lebat', cat: 'rumah' },
        { slug: '/optimasi-kecepatan-blog-statis', title: 'Optimasi Kecepatan Blog Statis di Edge', cat: 'teknologi' },
        { slug: '/belajar-fetch-api-async-await', title: 'Belajar Fetch API dan Async Await dari Nol', cat: 'coding' },
        { slug: '/resep-nasi-goreng-tek-tek-malam', title: 'Resep Nasi Goreng Tek-Tek Khas Gerobak', cat: 'kuliner' },
        { slug: '/tips-hemat-biaya-vps-dan-worker', title: 'Tips Hemat Biaya VPS dan Worker untuk UMKM', cat: 'umkm' },
      ];

  const authors = isEn
    ? ['Daniel Brooks', 'Maya Lin', 'Hannah Reed', 'Samira Patel', 'Lucas Meyer', 'Claire Evans']
    : ['Budi Santoso', 'Siti Rahma', 'Andi Wijaya', 'Rina Kartika', 'Dedi Kurniawan', 'Fajar Nugroho'];

  const quotesPool = isEn
    ? [
        'Crystal clear walkthrough—followed every step and got it running in ten minutes.',
        'Bookmarked for later! The troubleshooting note at the end saved me hours.',
        'Tried this setup yesterday afternoon and the latency drop was immediately noticeable.',
        'One extra tip from experience: always double-check cache headers after deploying.',
        'Cleanest explanation on this topic I have read all year. Keep these coming!',
      ]
    : [
        'Sangat membantu! Saya ikuti langkahnya dari awal sampai selesai langsung berhasil.',
        'Penjelasannya runtut dan gampang dipahami bahkan untuk pemula seperti saya.',
        'Izin simpan artikelnya ya, tips bagian akhirnya benar-benar menghemat banyak waktu.',
        'Tambahan dari pengalaman saya: pastikan cache dibersihkan dulu setelah update.',
        'Sudah saya praktikkan kemarin sore dan hasilnya memuaskan sekali!',
      ];

  const baseNow = Date.UTC(2026, 11, 22, 16, 0, 0);
  const items: TrendingArticleItem[] = [];

  for (let i = 0; i < 100; i++) {
    const t = topics[i % topics.length];
    const series = Math.floor(i / topics.length) + 1;
    const domSpec = domainSpecs.find((d) => d.cat === t.cat) || domainSpecs[i % domainSpecs.length];
    const slug = series === 1 ? t.slug : `${t.slug}-${isEn ? 'part' : 'bagian'}-${series}`;
    const title = series === 1 ? t.title : `${t.title} (${isEn ? 'Part' : 'Seri'} ${series})`;
    const commentCount = Math.max(14, 168 - i * 1 - Math.floor(i / 4));
    const hasLikes = i % 4 !== 2;

    const topComments: TrendingCommentQuote[] = Array.from({ length: 5 }, (_, cIdx) => {
      const likes = hasLikes ? Math.max(2, 32 - cIdx * 5 - (i % 4)) : 0;
      return {
        id: i * 10 + cIdx + 1,
        author_name: authors[(i + cIdx) % authors.length],
        content: quotesPool[(i + cIdx) % quotesPool.length],
        likes_count: likes,
        is_admin: cIdx === 1 && i % 3 === 0 ? 1 : 0,
        created_at: new Date(baseNow - (i * 2 + cIdx * 3) * 3600000).toISOString(),
      };
    });

    items.push({
      domain: domSpec.domain,
      page_slug: slug,
      title,
      category: t.cat,
      comment_count: commentCount,
      total_likes: topComments.reduce((s, c) => s + (c.likes_count || 0), 0),
      last_comment_at: new Date(baseNow - i * 5400000).toISOString(),
      top_comments: topComments,
    });
  }

  return {
    items,
    topDomains: domainSpecs.map((d) => ({
      domain: d.domain,
      label: d.label,
      comment_count: d.count,
      page_count: d.pages,
    })),
  };
}
