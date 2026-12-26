import {
  ADSENSE_HEAD_TAGS,
  BRAND_FONT_LINK,
  BRAND_LOCKUP_CSS,
  FAVICON_HEAD_TAGS,
  SITE_LANG_TOGGLE_CSS,
  STANDARD_HEADER_SUBBAR_CSS,
  buildStandardSeoMetaAndJsonLd,
  getBrandLockupHTML,
  getSiteI18nScript,
  getSiteLangToggleHTML,
  renderStandardHeaderHTML,
  renderStandardSubbarHTML,
} from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';
import { getClientXmlImporterScript } from './importHelper.ts';

export interface TopCommentPreview {
  id?: number;
  author_name: string;
  content: string;
  likes_count?: number;
  is_admin?: number;
  created_at?: string;
}

export interface TopUrlItem {
  domain: string;
  page_slug: string;
  comment_count: number;
  top_comments?: TopCommentPreview[];
}

export interface TopDomainItem {
  domain: string;
  label?: string;
  comment_count: number;
  page_count?: number;
}

export interface LandingLeaderboardData {
  topUrls: TopUrlItem[];
  topDomains: TopDomainItem[];
  page?: number;
  perPage?: number;
  totalUrls?: number;
  maxCount?: number;
}

export function getWorkerLandingTemplate(origin: string): string {
  const safeOrigin = origin.replace(/\/+$/, '').replace(/[<>"'&]/g, '');
  const homeTitle = 'Form Komentar Gratis, Ringan Tanpa Login – komen.web.id';
  const homeDesc = 'Pasang form komentar gratis di bawah 4 KB gzip tanpa login pembaca dan bebas iklan. Moderasi cepat 1-klik serta ramah SEO untuk blog dan web.';
  const homeSeoHead = buildStandardSeoMetaAndJsonLd({
    lang: 'id',
    title: homeTitle,
    description: homeDesc,
    canonicalUrl: `${safeOrigin}/`,
    idUrl: `${safeOrigin}/`,
    xDefaultUrl: `${safeOrigin}/`,
    breadcrumbs: [{ name: 'Beranda', url: `${safeOrigin}/` }],
    extraGraph: [
      {
        '@type': 'SoftwareApplication',
        name: 'komen.web.id — Widget Komentar Gratis',
        url: `${safeOrigin}/`,
        inLanguage: 'id',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'All',
        browserRequirements: 'Membutuhkan browser web modern & JavaScript',
        isAccessibleForFree: true,
        description: homeDesc,
        featureList: [
          '100% gratis dan bebas iklan',
          'Snippet embed 2 baris di bawah 4 KB gzip',
          'Tanpa login atau pendaftaran akun pembaca',
          'Verifikasi kepemilikan 1x + PIN Pemilik opsional di /kelola',
          'Mendukung Blogger, WordPress, HTML statis, Astro, Hugo, dan Cloudflare Pages',
          'Markup SEO Schema.org Comment JSON-LD bawaan',
        ],
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'IDR',
        },
        publisher: {
          '@type': 'Organization',
          name: 'komen.web.id',
          url: `${safeOrigin}/`,
        },
      },
    ],
    faqs: [
      {
        question: 'Berapa ukuran script widget komentar komen.web.id?',
        answer: 'Ukuran loader embed komen.web.id di bawah 4 KB (gzip) sehingga tetap ringan dan menjaga kecepatan halaman.',
      },
      {
        question: 'Apakah pembaca harus membuat akun untuk berkomentar?',
        answer: 'Tidak. Pembaca dapat langsung mengirim komentar tanpa login, sementara pemilik website memoderasi dengan cepat di /kelola.',
      },
    ],
  });
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${homeTitle}</title>
  <meta name="description" content="${homeDesc}" />
${FAVICON_HEAD_TAGS}
  ${homeSeoHead}
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <link rel="preconnect" href="https://img.komen.web.id" crossorigin />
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
      --ok-border: #a7f3d0;
      --code-bg: #0f172a;
      --code-text: #f8fafc;
    }
    * { box-sizing: border-box; }
    html { font-size: 16px; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 18px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    header {
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .wrap {
      width: min(1320px, calc(100% - clamp(52px, 14vw, 220px)));
      margin: 0 auto;
      padding: 0;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      min-height: 82px;
      padding: 12px 0;
      gap: 12px 20px;
    }
    ${BRAND_LOCKUP_CSS}
    ${SITE_LANG_TOGGLE_CSS}
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 48px;
      padding: 12px 22px;
      border-radius: 11px;
      font-size: 17px;
      font-weight: 600;
      font-family: inherit;
      text-decoration: none;
      border: 1px solid #cbd5e1;
      background: var(--surface);
      color: var(--text);
      cursor: pointer;
      transition: background-color 0.16s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.16s cubic-bezier(0.16, 1, 0.3, 1), transform 0.16s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.16s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .btn:hover { background: #f1f5f9; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
      box-shadow: 0 1px 2px rgba(37, 99, 235, 0.2), 0 6px 16px -4px rgba(37, 99, 235, 0.32);
    }
    .btn-primary:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 14px -2px rgba(37, 99, 235, 0.42);
    }
    .btn-primary:active {
      transform: translateY(0);
      box-shadow: 0 1px 3px rgba(37, 99, 235, 0.25);
    }
    .btn-ghost {
      min-height: 46px;
      padding: 10px 18px;
      font-size: 16.5px;
      background: var(--surface);
    }
    main { padding: 0 0 72px; }

    /* Hero + Live Demo Split on Soft Slate-Blue Surface */
    .hero-band {
      background: linear-gradient(180deg, #ffffff 0%, #f4f7fc 55%, #eaf0f9 100%);
      border-bottom: 1px solid #dbe4f0;
      padding: 46px 0 44px;
      margin-bottom: 44px;
    }
    .hero {
      text-align: left;
      margin: 0;
    }
    .hero-split {
      display: grid;
      grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.08fr);
      gap: 32px 46px;
      align-items: start;
    }
    h1,
    .hero-legacy-h2 {
      font-size: clamp(32px, 3.6vw, 46px);
      line-height: 1.18;
      margin: 0 0 18px;
      letter-spacing: -0.025em;
      color: var(--text);
      text-wrap: balance;
    }
    .lead {
      font-size: clamp(18px, 1.45vw, 21px);
      line-height: 1.65;
      color: var(--body);
      margin: 0 0 26px;
    }
    .hero-cta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px 14px;
    }
    .hero-trust {
      margin: 16px 0 0;
      font-size: 15.5px;
      color: var(--muted);
      line-height: 1.55;
    }

    /* Interactive Live Demo Widget Card */
    .demo-frame {
      --dw-bg: #ffffff;
      --dw-surface: #f2f7f4;
      --dw-input-bg: #ffffff;
      --dw-border: #cfe3d8;
      --dw-input-border: #b7d4c4;
      --dw-head-bg: #f6faf8;
      --dw-head-border: #cfe3d8;
      --dw-toggle-bg: #ffffff;
      --dw-toggle-border: #cbd5e1;
      --dw-text: #0f291e;
      --dw-body: #1f3d2f;
      --dw-muted: #557164;
      --dw-accent: #059669;
      --dw-accent-hover: #047857;
      --dw-accent-rgb: 5, 150, 105;
      --dw-badge-bg: #ecfdf5;
      --dw-badge-border: #a7f3d0;
      --dw-badge-text: #047857;
      --dw-reply-bg: #f2f7f4;
      --dw-reply-border: #cfe3d8;
      --dw-reply-line: #34d399;
      --dw-ok-bg: #ecfdf5;
      --dw-ok-border: #a7f3d0;
      --dw-ok-text: #065f46;
      --dw-err-bg: #fef2f2;
      --dw-err-border: #fecaca;
      --dw-err-text: #b91c1c;
      position: relative;
      background: var(--dw-bg);
      border: 1px solid rgba(15, 23, 42, 0.11);
      border-radius: 16px;
      overflow: hidden;
      box-shadow:
        0 1px 2px rgba(15, 23, 42, 0.04),
        0 8px 20px -4px rgba(15, 23, 42, 0.07),
        0 24px 48px -12px rgba(30, 58, 138, 0.11);
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-frame.is-dark {
      border-color: rgba(148, 163, 184, 0.24);
      box-shadow:
        0 1px 2px rgba(2, 6, 23, 0.35),
        0 12px 28px -6px rgba(2, 6, 23, 0.42),
        0 28px 54px -14px rgba(15, 23, 42, 0.34);
    }
    .demo-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 10px 12px;
      padding: 11px 16px;
      background: var(--dw-head-bg);
      border-bottom: 1px solid var(--dw-head-border);
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-chrome-left {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .demo-window-dots {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
    .demo-window-dots span {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      background: #cbd5e1;
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-frame.is-dark .demo-window-dots span {
      background: rgba(148, 163, 184, 0.35);
    }
    .demo-head-title {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      min-width: 0;
      flex-wrap: wrap;
    }
    .demo-live-icon {
      color: var(--dw-accent);
      flex-shrink: 0;
      display: block;
      transition: color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-head-title strong {
      display: inline-block;
      font-size: 13.5px;
      font-weight: 700;
      color: var(--dw-text);
      line-height: 1.3;
      white-space: nowrap;
      transition: color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-preset-sep {
      font-size: 13px;
      font-weight: 600;
      color: var(--dw-muted);
      line-height: 1.3;
      white-space: nowrap;
      transition: color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-preset-link {
      font-size: 13px;
      font-weight: 600;
      color: var(--dw-accent);
      line-height: 1.3;
      white-space: nowrap;
      text-decoration: underline;
      text-underline-offset: 3px;
      text-decoration-thickness: 1.5px;
      transition: color 0.3s ease;
    }
    .demo-preset-link:hover,
    .demo-preset-link:focus-visible {
      color: var(--dw-accent-hover);
      outline: none;
    }
    .demo-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .demo-toggle-group {
      display: inline-flex;
      border: 1px solid var(--dw-toggle-border);
      border-radius: 8px;
      overflow: hidden;
      background: var(--dw-toggle-bg);
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-toggle-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 32px;
      min-width: 38px;
      padding: 4px 10px;
      border: none;
      background: transparent;
      color: var(--dw-body);
      font-size: 13px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.25s ease, color 0.25s ease;
    }
    .demo-toggle-btn svg {
      flex-shrink: 0;
      display: block;
    }
    .demo-flag {
      border-radius: 2px;
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.18);
    }
    .demo-toggle-btn + .demo-toggle-btn {
      border-left: 1px solid var(--dw-toggle-border);
      transition: border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-toggle-btn.active {
      background: var(--dw-accent);
      color: #fff;
    }
    .demo-toggle-btn.active .demo-flag {
      box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.45);
    }
    .demo-widget {
      position: relative;
      padding: 18px;
      background: var(--dw-bg);
      color: var(--dw-text);
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-form {
      background: var(--dw-surface);
      border: 1px solid var(--dw-border);
      border-radius: 12px;
      padding: 14px;
      margin-bottom: 14px;
      transition: border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-form.is-typing {
      border-color: rgba(var(--dw-accent-rgb), 0.5);
      box-shadow: 0 0 0 3px rgba(var(--dw-accent-rgb), 0.1);
    }
    .demo-input, .demo-textarea {
      width: 100%;
      padding: 10px 13px;
      border: 1px solid var(--dw-input-border);
      border-radius: 8px;
      background: var(--dw-input-bg);
      color: var(--dw-text);
      font-size: 16px;
      font-family: inherit;
      margin-bottom: 9px;
      transition: border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-input-name {
      border-color: rgba(var(--dw-accent-rgb), 0.42);
      box-shadow: 0 0 0 3px rgba(var(--dw-accent-rgb), 0.1);
    }
    .demo-input::placeholder, .demo-textarea::placeholder {
      color: var(--dw-muted);
      opacity: 0.85;
    }
    .demo-input:focus, .demo-textarea:focus {
      outline: none;
      border-color: var(--dw-accent);
      box-shadow: 0 0 0 3px rgba(var(--dw-accent-rgb), 0.24);
    }
    .demo-textarea {
      min-height: 68px;
      resize: vertical;
    }
    .demo-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
    }
    .demo-actions-meta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .demo-typing-feedback {
      font-size: 13px;
      font-weight: 600;
      color: var(--dw-muted);
      font-variant-numeric: tabular-nums;
      opacity: 0;
      transform: translateY(2px);
      transition: opacity 0.16s ease, transform 0.16s ease, color 0.3s ease;
    }
    .demo-typing-feedback.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .demo-typing-feedback.ready {
      color: var(--dw-accent);
    }
    .demo-submit {
      min-height: 44px;
      padding: 9px 18px;
      border: none;
      border-radius: 9px;
      background: var(--dw-accent);
      color: #fff;
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      box-shadow: 0 1px 2px rgba(var(--dw-accent-rgb), 0.24), 0 4px 12px -2px rgba(var(--dw-accent-rgb), 0.3);
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), transform 0.16s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-submit:hover {
      background: var(--dw-accent-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 14px -2px rgba(var(--dw-accent-rgb), 0.44);
    }
    .demo-submit:active {
      transform: translateY(0);
      box-shadow: 0 1px 3px rgba(var(--dw-accent-rgb), 0.25);
    }
    .demo-count {
      font-size: 14.5px;
      color: var(--dw-muted);
      font-variant-numeric: tabular-nums;
    }
    .demo-toast {
      display: none;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      margin: 0 0 14px;
      padding: 10px 13px;
      border-radius: 10px;
      border: 1px solid var(--dw-ok-border);
      background: var(--dw-ok-bg);
      color: var(--dw-ok-text);
      font-size: 14px;
      line-height: 1.45;
      box-shadow: 0 8px 20px -8px rgba(4, 120, 87, 0.28);
    }
    .demo-toast.open {
      display: flex;
      animation: demoToastIn 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .demo-toast.is-error {
      border-color: var(--dw-err-border);
      background: var(--dw-err-bg);
      color: var(--dw-err-text);
      box-shadow: 0 8px 20px -8px rgba(185, 28, 28, 0.22);
    }
    .demo-toast-body {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      min-width: 0;
    }
    .demo-toast-icon {
      flex-shrink: 0;
      margin-top: 2px;
      display: block;
    }
    .demo-toast-title {
      display: block;
      font-weight: 700;
      font-size: 14.5px;
    }
    .demo-toast-sub {
      display: block;
      font-size: 13px;
      opacity: 0.92;
      margin-top: 1px;
    }
    .demo-toast-close {
      border: none;
      background: transparent;
      color: inherit;
      opacity: 0.72;
      font-size: 18px;
      line-height: 1;
      padding: 2px 4px;
      cursor: pointer;
      flex-shrink: 0;
    }
    .demo-toast-close:hover { opacity: 1; }
    .demo-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .demo-item {
      padding: 13px 0;
      border-top: 1px solid var(--dw-border);
      transition: border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-item.is-new {
      animation: demoItemIn 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .demo-item:first-child {
      border-top: none;
      padding-top: 2px;
    }
    .demo-item:last-child { padding-bottom: 2px; }
    .demo-thread-branch {
      margin: 12px 0 2px 10px;
      padding-left: 14px;
      border-left: 1.5px solid var(--dw-reply-line);
      transition: border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-child {
      background: var(--dw-reply-bg);
      border: 1px solid var(--dw-reply-border);
      border-radius: 10px;
      padding: 11px 13px;
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 5px;
    }
    .demo-author-wrap {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .demo-author {
      font-size: 15.5px;
      font-weight: 700;
      color: var(--dw-text);
      transition: color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-admin {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12.5px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 6px;
      background: var(--dw-badge-bg);
      border: 1px solid var(--dw-badge-border);
      color: var(--dw-badge-text);
      line-height: 1.3;
      transition: background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-pending-note {
      font-size: 12.5px;
      font-weight: 600;
      color: var(--dw-ok-text);
    }
    .demo-time {
      font-size: 13.5px;
      color: var(--dw-muted);
      transition: color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-text {
      font-size: 15.5px;
      line-height: 1.58;
      color: var(--dw-body);
      margin: 0 0 8px;
      word-break: break-word;
      transition: color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-love {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      min-height: 36px;
      padding: 4px 11px;
      border-radius: 8px;
      border: 1px solid var(--dw-border);
      background: var(--dw-surface);
      color: var(--dw-muted);
      font-size: 14.5px;
      font-weight: 600;
      font-family: inherit;
      font-variant-numeric: tabular-nums;
      cursor: pointer;
      transition: transform 0.15s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.85s cubic-bezier(0.22, 1, 0.36, 1), color 0.85s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    }
    .demo-love:hover {
      transform: translateY(-1px);
      border-color: #fda4af;
      color: #be123c;
    }
    .demo-love:active {
      transform: scale(0.96);
    }
    .demo-love .demo-heart {
      display: inline-block;
      transition: transform 0.16s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .demo-love.loved {
      color: #be123c;
      background: #fff1f2;
      border-color: #fda4af;
    }
    .demo-love.loved .demo-heart {
      animation: demoHeartPop 0.22s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .demo-widget.is-dark .demo-love:hover {
      border-color: rgba(251, 113, 133, 0.48);
      color: #fda4af;
    }
    .demo-widget.is-dark .demo-love.loved {
      color: #fda4af;
      background: rgba(244, 63, 94, 0.18);
      border-color: rgba(251, 113, 133, 0.45);
    }
    @keyframes demoHeartPop {
      0% { transform: scale(1); }
      50% { transform: scale(1.28); }
      100% { transform: scale(1); }
    }
    @keyframes demoToastIn {
      0% { opacity: 0; transform: translateY(-4px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @keyframes demoItemIn {
      0% { opacity: 0; transform: translateY(-6px); }
      100% { opacity: 1; transform: translateY(0); }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        transition-duration: 0.01ms !important;
      }
    }

    .hero-benefits {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px 24px;
      margin-top: 34px;
      padding-top: 28px;
      border-top: 1px solid #dbe4f0;
    }
    .benefit {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .check-dot {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      background: var(--ok-bg);
      border: 1px solid var(--ok-border);
      color: var(--ok-text);
      font-size: 15px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 3px;
    }
    .benefit strong {
      display: block;
      font-size: 18.5px;
      line-height: 1.35;
      color: var(--text);
      margin-bottom: 4px;
    }
    .benefit span {
      display: block;
      font-size: 16px;
      color: var(--muted);
      line-height: 1.55;
    }

    /* Trust & Pricing Section ("Gratis & Privasi") */
    .trust-section {
      margin-bottom: 32px;
      scroll-margin-top: 88px;
    }
    .trust-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .trust-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 28px 30px;
    }
    .trust-card h2 {
      margin: 0 0 10px;
      font-size: clamp(21px, 1.9vw, 25px);
      line-height: 1.3;
      color: var(--text);
      letter-spacing: -0.015em;
    }
    .trust-card p {
      margin: 0 0 14px;
      font-size: 17.5px;
      line-height: 1.65;
      color: var(--body);
    }
    .trust-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: 16.5px;
      color: var(--text);
      font-weight: 500;
    }
    .trust-list li {
      display: flex;
      align-items: flex-start;
      gap: 9px;
      line-height: 1.5;
    }
    .trust-mark {
      color: var(--ok-text);
      font-weight: 800;
      flex-shrink: 0;
    }

    /* Compact Trending 100 Card on Front Page */
    .trending-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 32px 36px;
      margin-bottom: 28px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 20px 28px;
    }
    .trending-copy {
      flex: 1;
      min-width: 260px;
    }
    .trending-copy h2 {
      margin: 0 0 8px;
      font-size: clamp(23px, 2.2vw, 30px);
      line-height: 1.25;
      color: var(--text);
      letter-spacing: -0.02em;
    }
    .trending-copy p {
      margin: 0;
      font-size: 17.5px;
      color: var(--body);
      line-height: 1.6;
      max-width: 680px;
    }
    .trending-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
    }
    .trending-dir-link {
      font-size: 16px;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
      margin-left: 4px;
    }
    .trending-dir-link:hover { text-decoration: underline; }

    /* Cards & Steps */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 36px;
      margin-bottom: 32px;
    }
    .card-title {
      font-size: clamp(24px, 2.3vw, 31px);
      line-height: 1.25;
      letter-spacing: -0.02em;
      margin: 0 0 10px;
    }
    .card-sub {
      font-size: 18px;
      color: var(--muted);
      margin: 0 0 30px;
      line-height: 1.6;
    }
    .step {
      display: flex;
      gap: 20px;
      padding: 24px 0;
      border-top: 1px solid #e2e8f0;
    }
    .step:first-of-type {
      border-top: none;
      padding-top: 4px;
    }
    .step:last-of-type {
      padding-bottom: 0;
    }
    .step-num {
      width: 42px;
      height: 42px;
      border-radius: 999px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent);
      font-size: 19px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .step-body { flex: 1; min-width: 0; }
    .step-body h3 {
      font-size: 22px;
      line-height: 1.3;
      margin: 0 0 8px;
      color: var(--text);
    }
    .step-body p {
      font-size: 17.5px;
      color: var(--body);
      margin: 0 0 14px;
      line-height: 1.65;
    }
    .input-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .input-domain {
      flex: 1;
      min-width: 220px;
      min-height: 50px;
      padding: 12px 16px;
      border: 1px solid #94a3b8;
      border-radius: 11px;
      font-size: 18px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    .input-domain:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
    }
    pre {
      margin: 0;
      background: var(--code-bg);
      color: var(--code-text);
      padding: 18px 20px;
      border-radius: 12px;
      overflow-x: auto;
      font-size: 16px;
      line-height: 1.65;
    }
    .copy-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: 14px;
    }
    .gen-note {
      font-size: 16px;
      color: var(--muted);
      margin: 0;
      flex: 1;
      min-width: 220px;
      line-height: 1.55;
    }
    .gen-note.ready { color: var(--ok-text); font-weight: 600; }
    .gen-note.error { color: #b91c1c; font-weight: 600; }

    /* Help Accordion ("Untuk apa kode ini?") */
    .help-details {
      margin-top: 14px;
      font-size: 16px;
      color: var(--muted);
    }
    .help-details summary {
      cursor: pointer;
      color: var(--accent);
      font-weight: 600;
      list-style: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .help-details summary::-webkit-details-marker { display: none; }
    .help-details summary:hover { text-decoration: underline; }
    .help-list {
      margin: 10px 0 0;
      padding: 14px 18px 14px 36px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 10px;
      font-size: 16px;
      color: var(--body);
      line-height: 1.65;
    }
    .help-list li + li { margin-top: 6px; }
    .step-ready pre {
      border: 2px solid var(--ok-text);
      box-shadow: 0 0 0 4px rgba(4, 120, 87, 0.1);
      transition: box-shadow 0.2s ease, border-color 0.2s ease;
    }

    /* Step 3 Install Method Tabs (Manual / AI Prompt / Popular CMS / Custom CMS) */
    .install-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 14px 0 16px;
    }
    .install-tab {
      min-height: 46px;
      padding: 10px 18px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--body);
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .install-tab:hover {
      background: #f1f5f9;
      color: var(--text);
    }
    .install-tab.active {
      background: var(--text);
      border-color: var(--text);
      color: #fff;
    }
    .install-panel {
      display: none;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
    }
    .install-panel.active {
      display: block;
    }
    .install-panel p {
      font-size: 17px;
      color: var(--body);
      margin: 0 0 12px;
      line-height: 1.65;
    }
    .install-panel p:last-child {
      margin-bottom: 0;
    }
    .field-label {
      display: block;
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin: 0 0 8px;
    }
    .select-field {
      width: 100%;
      max-width: 460px;
      min-height: 48px;
      padding: 10px 14px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      font-size: 17px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
      margin-bottom: 14px;
    }
    .prompt-pre {
      margin: 0;
      background: var(--code-bg);
      color: var(--code-text);
      padding: 16px 18px;
      border-radius: 12px;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15.5px;
      line-height: 1.65;
    }
    .cms-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 6px 0 14px;
    }
    .cms-pill {
      min-height: 42px;
      padding: 8px 16px;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--body);
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .cms-pill:hover { background: #f1f5f9; }
    .cms-pill.active {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--accent);
    }
    .cms-guide {
      display: none;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 20px;
    }
    .cms-guide.active { display: block; }
    .cms-guide ol {
      margin: 8px 0 0;
      padding-left: 22px;
      font-size: 17px;
      color: var(--body);
      line-height: 1.7;
    }
    .cms-guide li { margin-bottom: 6px; }
    .mini-note {
      font-size: 15.5px !important;
      color: var(--muted) !important;
      margin-top: 12px !important;
    }

    /* Owner Approval Card */
    .approve-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 36px;
      margin-bottom: 32px;
    }
    .approve-card p {
      font-size: 18px;
      color: var(--body);
      margin: 0 0 24px;
      max-width: 1080px;
      line-height: 1.65;
    }
    .approve-note {
      font-size: 16px !important;
      color: var(--muted) !important;
      margin: 16px 0 0 !important;
    }

    /* Advanced Developer Accordion (Optional & Closed by default) */
    .adv-details {
      background: #f8fafc;
      border: 1px dashed #cbd5e1;
      border-radius: 16px;
      margin-bottom: 28px;
      overflow: hidden;
      scroll-margin-top: 88px;
    }
    .adv-details[open] {
      background: var(--surface);
      border-style: solid;
    }
    .adv-details summary {
      padding: 20px 26px;
      font-size: 18px;
      font-weight: 700;
      color: var(--text);
      cursor: pointer;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .adv-details summary::-webkit-details-marker { display: none; }
    .adv-details summary:hover { background: #f8fafc; color: var(--text); }
    .adv-chevron {
      font-size: 15px;
      color: var(--muted);
      transition: transform 0.15s ease;
    }
    .adv-details[open] .adv-chevron { transform: rotate(180deg); }
    .adv-body {
      padding: 22px 26px 26px;
      border-top: 1px solid var(--border);
    }
    .adv-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px 20px;
      margin-bottom: 20px;
    }
    .adv-field label {
      display: block;
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 6px;
    }
    .adv-field .adv-hint {
      font-size: 14.5px;
      color: var(--muted);
      margin-top: 6px;
      line-height: 1.5;
    }
    .adv-input, .adv-select {
      width: 100%;
      min-height: 48px;
      padding: 10px 14px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      font-size: 17px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    .adv-input:focus, .adv-select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }
    .adv-checks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 12px 16px;
      margin-bottom: 20px;
    }
    .adv-check {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      background: #f8fafc;
      font-size: 16px;
      color: var(--body);
      cursor: pointer;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .adv-check:hover { border-color: #94a3b8; background: #f1f5f9; }
    .adv-check input {
      width: 20px;
      height: 20px;
      margin-top: 3px;
      accent-color: var(--accent);
      flex-shrink: 0;
    }
    .adv-check strong {
      display: block;
      font-size: 16.5px;
      color: var(--text);
      line-height: 1.35;
    }
    .adv-check span {
      display: block;
      font-size: 14.5px;
      color: var(--muted);
      margin-top: 4px;
      line-height: 1.45;
    }
    .adv-colors {
      display: none;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      margin: -4px 0 20px;
      padding: 16px 18px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
    }
    .adv-colors.open { display: grid; }
    .adv-color-item label {
      display: block;
      font-size: 15.5px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 8px;
    }
    .adv-color-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .adv-color-row input[type="color"] {
      width: 44px;
      height: 38px;
      padding: 0;
      border: 1px solid #94a3b8;
      border-radius: 8px;
      background: #fff;
      cursor: pointer;
      flex-shrink: 0;
    }
    .adv-color-hex {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15.5px;
      color: var(--body);
    }
    .adv-out-label {
      font-size: 16.5px;
      font-weight: 700;
      color: var(--text);
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .adv-meta-box {
      display: none;
      margin-top: 12px;
      padding: 14px 16px;
      border-radius: 10px;
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      font-size: 15.5px;
      color: #1e3a8a;
      line-height: 1.55;
    }
    .adv-meta-box.open { display: block; }
    .adv-meta-box code {
      display: block;
      margin-top: 8px;
      background: #fff;
      border: 1px solid #bfdbfe;
      padding: 10px 12px;
      border-radius: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      color: #0f172a;
      overflow-x: auto;
      white-space: pre;
    }
    .adv-btn-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 14px;
    }
    code.inline {
      background: #e2e8f0;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 15px;
      color: #0f172a;
    }

    ${SHARED_FOOTER_CSS}

    /* Closing CTA + QR Card before footer */
    .closing-cta {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 32px 36px;
      margin-top: 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 28px;
      text-align: left;
    }
    .closing-cta-main {
      flex: 1;
      min-width: 240px;
    }
    .closing-cta h2 {
      margin: 0 0 10px;
      font-size: clamp(23px, 2.2vw, 30px);
      line-height: 1.3;
      color: var(--text);
      letter-spacing: -0.02em;
    }
    .closing-cta-sub {
      margin: 0 0 20px;
      font-size: 16.5px;
      color: var(--muted);
      line-height: 1.55;
      max-width: 560px;
    }
    .closing-qr-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px 18px;
      flex-shrink: 0;
    }
    .closing-qr-box {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 6px;
      line-height: 0;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
      flex-shrink: 0;
    }
    .closing-qr-caption {
      display: flex;
      flex-direction: column;
      gap: 4px;
      max-width: 156px;
    }
    .closing-qr-caption strong {
      font-size: 15px;
      font-weight: 700;
      color: var(--text);
    }
    .closing-qr-caption span {
      font-size: 13.5px;
      color: var(--muted);
      line-height: 1.45;
    }
    .closing-qr-caption code {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
      font-weight: 600;
      color: var(--accent);
    }

    /* Tablet breakpoint */
    @media (max-width: 1180px) {
      .hero-benefits { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .adv-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    @media (max-width: 1020px) {
      .hero-split { grid-template-columns: 1fr; gap: 28px; }
    }
    @media (max-width: 820px) {
      .closing-cta { flex-direction: column; text-align: center; gap: 22px; }
      .closing-cta-sub { margin-left: auto; margin-right: auto; }
      .closing-qr-card { justify-content: center; text-align: left; }
    }
    /* Mobile & small tablet breakpoint */
    @media (max-width: 720px) {
      .wrap { width: min(1320px, calc(100% - 24px)); }
      body { font-size: 17px; }
      main { padding: 0 0 52px; }
      .hero-band { padding: 20px 0 28px; margin-bottom: 28px; }
      .hero { margin-bottom: 0; }
      .demo-head { padding: 10px 13px; }
      .hero-benefits, .trust-grid { grid-template-columns: 1fr; gap: 16px; }
      .adv-grid, .adv-checks, .adv-colors { grid-template-columns: 1fr; }
      .card, .approve-card, .trust-card, .closing-cta, .trending-card { padding: 24px 18px; border-radius: 14px; }
      .adv-details summary { padding: 16px 18px; font-size: 17px; }
      .adv-body { padding: 16px 18px 20px; }
      .step { flex-direction: column; gap: 12px; }
      .input-row { flex-direction: column; }
      .input-row .btn, .input-row .input-domain { width: 100%; }
      pre, .prompt-pre { font-size: 14.5px; padding: 14px; }
      .nav {
        flex-wrap: nowrap;
        justify-content: space-between;
        min-height: 50px;
        padding: 7px 0;
        gap: 8px;
      }
      .nav-actions {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 6px;
        flex-shrink: 0;
        min-width: 0;
      }
      header .btn {
        min-height: 32px;
        padding: 5px 10px;
        font-size: 12.5px;
        border-radius: 8px;
        white-space: nowrap;
      }
    }
    @media (max-width: 390px) {
      .wrap { width: min(1320px, calc(100% - 20px)); }
      header .btn {
        padding: 4px 8px;
        font-size: 12px;
      }
    }
    /* Desktop-only Midnight Glass Above-the-Fold Hero */
    .mg-hero {
      display: none;
    }
    header {
      transition: background-color 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    header .brand-word .bw-a,
    header .brand-word .bw-b,
    header .brand-sub,
    header .btn-ghost {
      transition: color 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    @media (min-width: 1024px) {
      html { scroll-behavior: smooth; }

      /* 9 Randomizable Preset Theme Palettes (synced with DEMO_PRESETS & Footer) */
      body[data-mg-theme="midnight"],
      body:not([data-mg-theme]) {
        --mg-bg-1: #060b18;
        --mg-bg-2: #091326;
        --mg-bg-3: #0b1528;
        --mg-glow-a: rgba(37, 99, 235, 0.28);
        --mg-glow-b: rgba(56, 189, 248, 0.12);
        --mg-header-bg: rgba(6, 11, 24, 0.62);
        --mg-glass-bg: rgba(11, 22, 46, 0.68);
        --mg-btn-sec-bg: rgba(15, 27, 52, 0.58);
        --mg-btn-sec-hover: rgba(30, 48, 84, 0.72);
        --mg-accent: #3b82f6;
        --mg-accent-hover: #2563eb;
        --mg-accent-soft: #93c5fd;
        --mg-accent-brand: #60a5fa;
        --mg-accent-rgb: 59, 130, 246;
      }
      body[data-mg-theme="emerald"] {
        --mg-bg-1: #031511;
        --mg-bg-2: #05251e;
        --mg-bg-3: #062f26;
        --mg-glow-a: rgba(16, 185, 129, 0.25);
        --mg-glow-b: rgba(52, 211, 153, 0.11);
        --mg-header-bg: rgba(3, 21, 17, 0.64);
        --mg-glass-bg: rgba(6, 38, 30, 0.7);
        --mg-btn-sec-bg: rgba(6, 44, 35, 0.58);
        --mg-btn-sec-hover: rgba(10, 62, 49, 0.74);
        --mg-accent: #059669;
        --mg-accent-hover: #047857;
        --mg-accent-soft: #6ee7b7;
        --mg-accent-brand: #34d399;
        --mg-accent-rgb: 5, 150, 105;
      }
      body[data-mg-theme="terracotta"] {
        --mg-bg-1: #180b07;
        --mg-bg-2: #29130c;
        --mg-bg-3: #33180f;
        --mg-glow-a: rgba(234, 88, 12, 0.25);
        --mg-glow-b: rgba(251, 146, 60, 0.12);
        --mg-header-bg: rgba(24, 11, 7, 0.64);
        --mg-glass-bg: rgba(42, 20, 12, 0.72);
        --mg-btn-sec-bg: rgba(52, 25, 15, 0.6);
        --mg-btn-sec-hover: rgba(74, 36, 21, 0.76);
        --mg-accent: #ea580c;
        --mg-accent-hover: #c2410c;
        --mg-accent-soft: #fdba74;
        --mg-accent-brand: #fb923c;
        --mg-accent-rgb: 234, 88, 12;
      }
      body[data-mg-theme="violet"] {
        --mg-bg-1: #0c071c;
        --mg-bg-2: #170e33;
        --mg-bg-3: #1e1240;
        --mg-glow-a: rgba(124, 58, 237, 0.28);
        --mg-glow-b: rgba(167, 139, 250, 0.13);
        --mg-header-bg: rgba(12, 7, 28, 0.64);
        --mg-glass-bg: rgba(25, 15, 54, 0.72);
        --mg-btn-sec-bg: rgba(31, 19, 66, 0.6);
        --mg-btn-sec-hover: rgba(48, 30, 96, 0.76);
        --mg-accent: #7c3aed;
        --mg-accent-hover: #6d28d9;
        --mg-accent-soft: #c4b5fd;
        --mg-accent-brand: #a78bfa;
        --mg-accent-rgb: 124, 58, 237;
      }
      body[data-mg-theme="rose"] {
        --mg-bg-1: #14080e;
        --mg-bg-2: #240d18;
        --mg-bg-3: #2e1120;
        --mg-glow-a: rgba(225, 29, 72, 0.25);
        --mg-glow-b: rgba(251, 113, 133, 0.12);
        --mg-header-bg: rgba(20, 8, 14, 0.64);
        --mg-glass-bg: rgba(38, 15, 26, 0.72);
        --mg-btn-sec-bg: rgba(46, 18, 32, 0.6);
        --mg-btn-sec-hover: rgba(68, 27, 46, 0.76);
        --mg-accent: #e11d48;
        --mg-accent-hover: #be123c;
        --mg-accent-soft: #fda4af;
        --mg-accent-brand: #fb7185;
        --mg-accent-rgb: 225, 29, 72;
      }
      body[data-mg-theme="oceanic"] {
        --mg-bg-1: #041419;
        --mg-bg-2: #07232c;
        --mg-bg-3: #092c37;
        --mg-glow-a: rgba(13, 148, 136, 0.27);
        --mg-glow-b: rgba(45, 212, 191, 0.12);
        --mg-header-bg: rgba(4, 20, 25, 0.64);
        --mg-glass-bg: rgba(8, 36, 45, 0.72);
        --mg-btn-sec-bg: rgba(10, 44, 54, 0.6);
        --mg-btn-sec-hover: rgba(14, 62, 76, 0.76);
        --mg-accent: #0d9488;
        --mg-accent-hover: #0f766e;
        --mg-accent-soft: #5eead4;
        --mg-accent-brand: #2dd4bf;
        --mg-accent-rgb: 13, 148, 136;
      }
      body[data-mg-theme="crimson"] {
        --mg-bg-1: #120609;
        --mg-bg-2: #240c13;
        --mg-bg-3: #2e1019;
        --mg-glow-a: rgba(220, 38, 38, 0.26);
        --mg-glow-b: rgba(251, 146, 60, 0.11);
        --mg-header-bg: rgba(18, 6, 9, 0.66);
        --mg-glass-bg: rgba(38, 13, 20, 0.72);
        --mg-btn-sec-bg: rgba(48, 17, 25, 0.6);
        --mg-btn-sec-hover: rgba(72, 24, 36, 0.76);
        --mg-accent: #dc2626;
        --mg-accent-hover: #b91c1c;
        --mg-accent-soft: #fca5a5;
        --mg-accent-brand: #f87171;
        --mg-accent-rgb: 220, 38, 38;
      }
      body[data-mg-theme="teal-slate"] {
        --mg-bg-1: #041317;
        --mg-bg-2: #08242b;
        --mg-bg-3: #0b2e37;
        --mg-glow-a: rgba(6, 182, 212, 0.24);
        --mg-glow-b: rgba(34, 211, 238, 0.11);
        --mg-header-bg: rgba(4, 19, 23, 0.66);
        --mg-glass-bg: rgba(8, 37, 44, 0.72);
        --mg-btn-sec-bg: rgba(11, 46, 55, 0.6);
        --mg-btn-sec-hover: rgba(15, 64, 76, 0.76);
        --mg-accent: #0891b2;
        --mg-accent-hover: #0e7490;
        --mg-accent-soft: #67e8f9;
        --mg-accent-brand: #22d3ee;
        --mg-accent-rgb: 8, 145, 178;
      }
      body[data-mg-theme="amber"] {
        --mg-bg-1: #140d05;
        --mg-bg-2: #241709;
        --mg-bg-3: #2e1e0c;
        --mg-glow-a: rgba(217, 119, 6, 0.26);
        --mg-glow-b: rgba(251, 191, 36, 0.12);
        --mg-header-bg: rgba(20, 13, 5, 0.66);
        --mg-glass-bg: rgba(38, 25, 10, 0.72);
        --mg-btn-sec-bg: rgba(48, 31, 12, 0.6);
        --mg-btn-sec-hover: rgba(70, 45, 18, 0.76);
        --mg-accent: #d97706;
        --mg-accent-hover: #b45309;
        --mg-accent-soft: #fde68a;
        --mg-accent-brand: #fbbf24;
        --mg-accent-rgb: 217, 119, 6;
      }

      body.mg-at-top header {
        background: var(--mg-header-bg);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border-bottom-color: rgba(148, 163, 184, 0.14);
        box-shadow: none;
      }
      body.mg-at-top header .brand-word .bw-a { color: #f8fafc; }
      body.mg-at-top header .brand-word .bw-b { color: var(--mg-accent-brand); }
      body.mg-at-top header .brand-word::after {
        background: linear-gradient(90deg, #f8fafc 0%, #f8fafc 39%, var(--mg-accent-brand) 39%, var(--mg-accent-brand) 100%);
      }
      body.mg-at-top header .brand-sub { color: #cbd5e1; }
      body.mg-at-top header .btn-ghost {
        background: rgba(255, 255, 255, 0.08);
        border-color: rgba(148, 163, 184, 0.28);
        color: #f8fafc;
      }
      body.mg-at-top header .btn-ghost:hover {
        background: rgba(255, 255, 255, 0.16);
        border-color: rgba(148, 163, 184, 0.44);
      }
      body.mg-at-top header .site-lang-toggle {
        background: var(--mg-glass-bg);
        border-color: rgba(148, 163, 184, 0.26);
      }
      body.mg-at-top header .site-lang-btn.active {
        background: rgba(var(--mg-accent-rgb), 0.28);
      }

      .mg-hero {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-height: max(760px, 100vh);
        margin-top: -82px;
        padding: 106px 0 34px;
        overflow: hidden;
        color: #f8fafc;
        background:
          radial-gradient(62% 58% at 76% 42%, var(--mg-glow-a) 0%, rgba(0, 0, 0, 0) 72%),
          radial-gradient(48% 52% at 14% 24%, var(--mg-glow-b) 0%, rgba(0, 0, 0, 0) 70%),
          linear-gradient(155deg, var(--mg-bg-1) 0%, var(--mg-bg-2) 48%, var(--mg-bg-3) 100%);
        border-bottom: 1px solid rgba(148, 163, 184, 0.16);
        transition: background 0.35s ease;
      }
      .mg-grid {
        position: relative;
        z-index: 2;
        display: grid;
        grid-template-columns: minmax(0, 1.02fr) minmax(0, 0.98fr);
        align-items: center;
        gap: clamp(32px, 4.5vw, 68px);
        flex: 1;
      }
      .mg-copy {
        max-width: 590px;
      }
      .mg-kicker {
        margin: 0 0 18px;
        font-size: 14.5px;
        font-weight: 600;
        letter-spacing: 0.02em;
        color: var(--mg-accent-soft);
        line-height: 1.4;
      }
      .mg-h1 {
        margin: 0 0 22px;
        font-size: clamp(2.55rem, 4.05vw, 3.7rem);
        font-weight: 800;
        line-height: 1.09;
        letter-spacing: -0.03em;
        color: #f8fafc;
        text-wrap: balance;
      }
      .mg-lead {
        margin: 0 0 32px;
        font-size: clamp(17.5px, 1.35vw, 19.5px);
        line-height: 1.65;
        letter-spacing: 0.008em;
        color: #cbd5e1;
        max-width: 52ch;
      }
      .mg-actions {
        display: flex;
        align-items: center;
        flex-wrap: nowrap;
        gap: 14px;
      }
      .mg-btn-primary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 50px;
        padding: 12px 28px;
        border-radius: 12px;
        font-size: 16.5px;
        font-weight: 700;
        color: #ffffff;
        background: var(--mg-accent);
        border: 1px solid rgba(255, 255, 255, 0.22);
        text-decoration: none;
        white-space: nowrap;
        flex-shrink: 0;
        box-shadow: 0 10px 28px -8px rgba(var(--mg-accent-rgb), 0.65);
        transition: background-color 0.16s cubic-bezier(0.16, 1, 0.3, 1), transform 0.16s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.16s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .mg-btn-primary:hover {
        background: var(--mg-accent-hover);
        transform: translateY(-1px);
        box-shadow: 0 14px 32px -8px rgba(var(--mg-accent-rgb), 0.78);
      }
      .mg-btn-secondary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        min-height: 50px;
        padding: 12px 24px;
        border-radius: 12px;
        font-size: 16px;
        font-weight: 600;
        color: #e2e8f0;
        background: var(--mg-btn-sec-bg);
        border: 1px solid rgba(148, 163, 184, 0.28);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        text-decoration: none;
        white-space: nowrap;
        flex-shrink: 0;
        transition: background-color 0.16s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.16s cubic-bezier(0.16, 1, 0.3, 1), color 0.16s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .mg-btn-secondary:hover {
        background: var(--mg-btn-sec-hover);
        border-color: rgba(148, 163, 184, 0.48);
        color: #ffffff;
      }
      .mg-trust {
        margin: 22px 0 0;
        font-size: 14.5px;
        letter-spacing: 0.01em;
        color: #cbd5e1;
        opacity: 0.86;
        font-variant-numeric: tabular-nums;
      }
      .mg-visual {
        position: relative;
        display: flex;
        justify-content: flex-end;
        align-items: center;
        padding: 14px 12px 22px 28px;
      }
      .mg-photo-frame {
        position: relative;
        width: min(100%, 490px);
        aspect-ratio: 3 / 4;
        max-height: min(630px, calc(100vh - 178px));
        border-radius: 24px;
        overflow: hidden;
        background:
          radial-gradient(circle at 60% 30%, var(--mg-glow-a), rgba(0, 0, 0, 0.6) 68%),
          linear-gradient(160deg, var(--mg-bg-2) 0%, var(--mg-bg-1) 100%);
        border: 1px solid rgba(148, 163, 184, 0.24);
        box-shadow: 0 32px 72px -24px rgba(0, 0, 0, 0.78), 0 0 0 1px rgba(255, 255, 255, 0.04) inset;
      }
      .mg-photo-frame img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 18%;
        transition: opacity 0.25s ease;
      }
      .mg-photo-scrim {
        position: absolute;
        inset: 0;
        pointer-events: none;
        background: linear-gradient(180deg, rgba(0, 0, 0, 0.06) 0%, rgba(0, 0, 0, 0) 46%, rgba(0, 0, 0, 0.62) 100%);
      }
      .mg-glass-card {
        position: absolute;
        z-index: 3;
        background: var(--mg-glass-bg);
        border: 1px solid rgba(148, 163, 184, 0.26);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        border-radius: 16px;
        box-shadow: 0 18px 40px -16px rgba(0, 0, 0, 0.68);
        color: #f8fafc;
      }
      .mg-card-metric {
        top: 34px;
        right: -6px;
        padding: 14px 18px;
        min-width: 176px;
        animation: mgFloatA 7s ease-in-out infinite;
      }
      .mg-metric-val {
        font-size: 20px;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: #f8fafc;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
      }
      .mg-metric-sub {
        margin-top: 4px;
        font-size: 12.5px;
        color: #cbd5e1;
        line-height: 1.35;
      }
      .mg-card-comment {
        left: 0;
        bottom: 42px;
        max-width: 316px;
        padding: 16px 18px;
        animation: mgFloatB 8.2s ease-in-out infinite;
      }
      .mg-comment-meta {
        font-size: 12.5px;
        font-weight: 600;
        color: var(--mg-accent-soft);
        line-height: 1.3;
        margin-bottom: 6px;
      }
      .mg-comment-quote {
        margin: 0 0 8px;
        font-size: 14px;
        line-height: 1.5;
        color: #f1f5f9;
        letter-spacing: 0.005em;
      }
      .mg-comment-foot {
        font-size: 12.5px;
        color: #cbd5e1;
        opacity: 0.85;
        line-height: 1.3;
      }
      .mg-bottom-bar {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-top: 18px;
      }
      .mg-scroll-cue {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-size: 13.5px;
        font-weight: 500;
        color: #cbd5e1;
        opacity: 0.85;
        text-decoration: none;
        transition: opacity 0.16s cubic-bezier(0.16, 1, 0.3, 1), color 0.16s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .mg-scroll-cue:hover { opacity: 1; color: #ffffff; }
      .mg-theme-switch {
        background: none;
        border: none;
        padding: 4px 0;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 500;
        color: #cbd5e1;
        opacity: 0.85;
        cursor: pointer;
        white-space: nowrap;
        transition: opacity 0.16s cubic-bezier(0.16, 1, 0.3, 1), color 0.16s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .mg-theme-switch:hover { opacity: 1; color: #ffffff; }
      .mg-theme-switch strong {
        color: var(--mg-accent-soft);
        font-weight: 600;
      }

      /* Sync desktop footer base color & accent with active hero theme */
      body[data-mg-theme] .site-footer {
        background:
          radial-gradient(62% 85% at 50% 0%, var(--mg-glow-b) 0%, rgba(0, 0, 0, 0) 72%),
          linear-gradient(180deg, var(--mg-bg-2) 0%, var(--mg-bg-1) 100%);
        border-top-color: rgba(148, 163, 184, 0.16);
        color: rgba(203, 213, 225, 0.86);
        transition: background 0.35s ease, border-color 0.35s ease;
      }
      body[data-mg-theme] .site-footer .footer-brand-desc {
        color: rgba(203, 213, 225, 0.84);
      }
      body[data-mg-theme] .site-footer .footer-notice-box {
        background: var(--mg-glass-bg);
        border-color: rgba(148, 163, 184, 0.22);
      }
      body[data-mg-theme] .site-footer .footer-custom-badge {
        background: rgba(var(--mg-accent-rgb), 0.22);
        color: var(--mg-accent-soft);
      }
      body[data-mg-theme] .site-footer .footer-bottom-bar {
        border-top-color: rgba(148, 163, 184, 0.16);
        color: rgba(203, 213, 225, 0.72);
      }
      body[data-mg-theme] .site-footer .footer-bottom-bar a {
        color: rgba(203, 213, 225, 0.88);
      }
      body[data-mg-theme] .site-footer .footer-bottom-sep {
        color: rgba(148, 163, 184, 0.45);
      }
      body[data-mg-theme] .site-footer a:hover,
      body[data-mg-theme] .site-footer .footer-bottom-bar a:hover,
      body[data-mg-theme] .site-footer .footer-bottom-link:hover {
        color: var(--mg-accent-brand) !important;
      }
      body[data-mg-theme] .site-footer .footer-brand-wrap .brand-word .bw-b {
        color: var(--mg-accent-brand) !important;
      }
      body[data-mg-theme] .site-footer .footer-brand-wrap .brand-word::after {
        background: linear-gradient(90deg, #f8fafc 0%, #f8fafc 39%, var(--mg-accent-brand) 39%, var(--mg-accent-brand) 100%) !important;
      }
      body[data-mg-theme] .site-footer .footer-brand-wrap .brand-sub {
        color: rgba(203, 213, 225, 0.8) !important;
      }

      @keyframes mgFloatA {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-6px); }
      }
      @keyframes mgFloatB {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(6px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .mg-card-metric,
        .mg-card-comment {
          animation: none;
        }
        body[data-mg-theme] .site-footer {
          transition: none;
        }
        html { scroll-behavior: auto; }
      }
    }
  </style>
</head>
<body class="mg-at-top" data-mg-theme="midnight">
  <header>
    <div class="wrap nav">
      ${getBrandLockupHTML('/')}
      <div class="nav-actions" style="display:flex;align-items:center;gap:10px;flex-wrap:nowrap;">
        <a class="btn btn-ghost" href="/kelola" data-p-i18n="navManage">Kelola Komentar</a>
        ${getSiteLangToggleHTML()}
      </div>
    </div>
  </header>

  <main>
    <!-- 0. Desktop-Only Randomized Preset Theme Above-the-Fold Hero -->
    <section class="mg-hero" id="midnight-hero" aria-label="komen.web.id">
      <div class="wrap mg-grid">
        <div class="mg-copy">
          <p class="mg-kicker" data-p-i18n="mgKicker">Widget Komentar Gratis &middot; Tanpa Login</p>
          <h1 class="mg-h1" data-p-i18n="mgH1">Form Komentar Ringan yang Bikin Diskusi Tetap Hidup.</h1>
          <p class="mg-lead" data-p-i18n="mgLead">
            Aktif dalam 30 detik hanya dengan 2 baris kode. Gratis selamanya, bebas iklan, moderasi pra-tayang aman di /kelola, dan ukuran di bawah 4 KB gzip.
          </p>
          <div class="mg-actions">
            <a class="mg-btn-primary" href="#cara-pasang" data-p-i18n="mgCtaPrimary">Pasang Sekarang</a>
            <a class="mg-btn-secondary" href="#live-demo" data-p-i18n="mgCtaSecondary">Lihat Demo &darr;</a>
          </div>
          <p class="mg-trust" data-p-i18n="mgTrust">&lt; 4 KB gzip &middot; 2 baris kode &middot; 100% bebas iklan</p>
        </div>

        <div class="mg-visual">
          <div class="mg-photo-frame">
            <img
              id="mg-hero-img"
              src="https://img.komen.web.id/hero-midnight-editor.jpg"
              alt="Editor wanita modern bekerja mengelola komentar website pada laptop di studio kaca elegan"
              width="480"
              height="640"
              loading="eager"
              fetchpriority="high"
              decoding="async"
              referrerpolicy="no-referrer"
            />
            <div class="mg-photo-scrim" aria-hidden="true"></div>
          </div>

          <div class="mg-glass-card mg-card-metric">
            <div class="mg-metric-val" data-p-i18n="mgMetricVal">&lt; 4 KB gzip</div>
            <div class="mg-metric-sub" data-p-i18n="mgMetricSub">2 baris kode &middot; bebas iklan</div>
          </div>

          <div class="mg-glass-card mg-card-comment">
            <div class="mg-comment-meta" data-p-i18n="mgCommentMeta">Komentar baru &middot; Baru saja</div>
            <p class="mg-comment-quote" data-p-i18n="mgCommentQuote">&ldquo;Ringan sekali di blog saya, langsung aktif tanpa login pembaca.&rdquo;</p>
            <div class="mg-comment-foot" data-p-i18n="mgCommentFoot">Moderasi pra-tayang &middot; 1-klik</div>
          </div>
        </div>
      </div>

      <div class="wrap mg-bottom-bar">
        <a class="mg-scroll-cue" href="#live-demo" data-p-i18n="mgScrollCue">Gulir ke bawah untuk demo interaktif &darr;</a>
        <button type="button" class="mg-theme-switch" id="mg-theme-switch" title="Ganti preset tema dan potret">
          <span data-p-i18n="mgThemePrefix">Tema:</span> <strong id="mg-theme-name">Midnight Glass</strong> &middot; <span data-p-i18n="mgThemeNext">Ganti tema &#8635;</span>
        </button>
      </div>
    </section>
    <script>
      (function () {
        var HERO_THEMES = [
          { id: 'emerald', name: 'Emerald Editorial', presetIdx: 0, img: 'https://img.komen.web.id/hero-emerald-editor.jpg', alt: 'Editor wanita modern bergaya dengan blazer zamrud mengelola komentar website di studio kaca gelap' },
          { id: 'midnight', name: 'Midnight Glass', presetIdx: 1, img: 'https://img.komen.web.id/hero-midnight-editor.jpg', alt: 'Editor wanita modern bekerja mengelola komentar website pada laptop di studio kaca bernuansa midnight' },
          { id: 'terracotta', name: 'Warm Terracotta', presetIdx: 2, img: 'https://img.komen.web.id/hero-terracotta-hijab.jpg', alt: 'Wanita modern Indonesia berhijab terracotta mengelola diskusi pembaca di studio kaca hangat' },
          { id: 'violet', name: 'Royal Violet', presetIdx: 3, img: 'https://img.komen.web.id/hero-violet-editor.jpg', alt: 'Wanita kosmopolitan modern dengan blazer ungu gelap memoderasi komentar website saat senja' },
          { id: 'rose', name: 'Rose Noir', presetIdx: 4, img: 'https://img.komen.web.id/hero-rose-noir-hijab.jpg', alt: 'Wanita modern elegan berhijab dusty rose meninjau komentar pembaca di studio kaca gelap' },
          { id: 'oceanic', name: 'Oceanic Teal', presetIdx: 5, img: 'https://img.komen.web.id/hero-oceanic-teal-editor.jpg', alt: 'Wanita modern dengan blazer teal mengelola kolom komentar website di kantor kaca malam' },
          { id: 'crimson', name: 'Crimson Studio', presetIdx: 6, img: 'https://img.komen.web.id/hero-crimson-glasses.jpg', alt: 'Wanita modern berkacamata mengenakan blazer crimson bekerja di meja kayu dengan laptop di studio kaca senja' },
          { id: 'teal-slate', name: 'Teal Slate', presetIdx: 7, img: 'https://img.komen.web.id/hero-teal-glasses.jpg', alt: 'Wanita modern berkacamata mengenakan blazer teal bekerja di meja PC modern berlatar studio kaca malam' },
          { id: 'amber', name: 'Amber Espresso', presetIdx: 8, img: 'https://img.komen.web.id/hero-amber-glasses.jpg', alt: 'Wanita modern berkacamata mengenakan blazer camel bekerja elegan di meja laptop dengan lampu kuningan hangat' }
        ];
        var lastId = '';
        try { lastId = sessionStorage.getItem('komen_mg_last_theme') || ''; } catch (e) {}
        var pool = HERO_THEMES.filter(function (t) { return t.id !== lastId; });
        if (!pool.length) pool = HERO_THEMES;
        var chosen = pool[Math.floor(Math.random() * pool.length)];
        var curIdx = HERO_THEMES.indexOf(chosen);
        window.__komenHeroThemes = HERO_THEMES;
        window.__komenHeroPresetIdx = chosen.presetIdx;
        function applyHeroTheme(idx) {
          var t = HERO_THEMES[(idx + HERO_THEMES.length) % HERO_THEMES.length];
          if (!t) return;
          curIdx = HERO_THEMES.indexOf(t);
          document.body.setAttribute('data-mg-theme', t.id);
          var imgEl = document.getElementById('mg-hero-img');
          if (imgEl && imgEl.getAttribute('src') !== t.img) {
            imgEl.setAttribute('src', t.img);
            imgEl.setAttribute('alt', t.alt);
          }
          var nameEl = document.getElementById('mg-theme-name');
          if (nameEl) nameEl.textContent = t.name;
          window.__komenHeroPresetIdx = t.presetIdx;
          try { sessionStorage.setItem('komen_mg_last_theme', t.id); } catch (e) {}
          if (typeof window.__komenApplyDemoPreset === 'function') {
            window.__komenApplyDemoPreset(t.presetIdx);
          }
        }
        window.__komenApplyHeroTheme = applyHeroTheme;
        applyHeroTheme(curIdx);
        var btn = document.getElementById('mg-theme-switch');
        if (btn) {
          btn.addEventListener('click', function () {
            applyHeroTheme(curIdx + 1);
          });
        }
      })();
    </script>

    <!-- 1. Hero Split + Live Widget Demo (Preserved Original Design) -->
    <section class="hero-band">
      <div class="wrap">
        <div class="hero">
          <div class="hero-split">
            <div class="hero-copy">
              <h2 class="hero-legacy-h2" data-p-i18n="heroH1">Form Komentar Gratis — Aktif dalam 30 Detik.</h2>
              <p class="lead" data-p-i18n="heroLead">
                Cepat, ringan (&lt; 4 KB gzip), gratis, tanpa daftar akun. Kolom komentar langsung aktif di blog atau website Anda.
              </p>
              <div class="hero-cta-row">
                <a class="btn btn-primary" href="#cara-pasang" data-p-i18n="heroCtaPrimary">Pasang Sekarang</a>
                <a class="btn btn-ghost" href="#gratis-privasi" data-p-i18n="heroCtaSecondary">Gratis &amp; Privasi</a>
              </div>
              <p class="hero-trust" data-p-i18n="heroTrust">Ukuran &lt; 4 KB gzip &bull; Cukup 2 baris kode &bull; 100% gratis &amp; bebas iklan</p>
            </div>

            <div class="demo-frame" id="live-demo" aria-label="Demo contoh form komentar">
              <div class="demo-head">
                <div class="demo-chrome-left">
                  <span class="demo-window-dots" aria-hidden="true"><span></span><span></span><span></span></span>
                  <div class="demo-head-title">
                    <svg class="demo-live-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="10 8 15 12 10 16"/></svg>
                    <strong id="demo-head-label">Live Preview &bull; Bisa diklik</strong>
                    <span class="demo-preset-sep" aria-hidden="true">&bull;</span>
                    <a class="demo-preset-link" id="demo-preset-name" href="/ambil-kode-widget.html?preset=emerald#customized" title="Buka &amp; kustomisasi tema ini">Emerald Editorial</a>
                  </div>
                </div>
                <div class="demo-controls">
                  <div class="demo-toggle-group" role="group" aria-label="Tema pratinjau">
                    <button type="button" class="demo-toggle-btn active" data-demo-theme="light" aria-label="Tema Terang" title="Terang">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
                    </button>
                    <button type="button" class="demo-toggle-btn" data-demo-theme="dark" aria-label="Tema Gelap" title="Gelap">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
                    </button>
                  </div>
                  <div class="demo-toggle-group" role="group" aria-label="Bahasa pratinjau">
                    <button type="button" class="demo-toggle-btn active" data-demo-lang="id" aria-label="Bahasa Indonesia" title="Indonesia">
                      <svg class="demo-flag" width="18" height="13" viewBox="0 0 18 13" aria-hidden="true"><rect width="18" height="6.5" fill="#dc2626"/><rect y="6.5" width="18" height="6.5" fill="#ffffff"/></svg>
                      <span>ID</span>
                    </button>
                    <button type="button" class="demo-toggle-btn" data-demo-lang="en" aria-label="English" title="English">
                      <svg class="demo-flag" width="18" height="13" viewBox="0 0 18 13" aria-hidden="true"><rect width="18" height="13" fill="#1d4ed8"/><path d="M0 0L18 13M18 0L0 13" stroke="#ffffff" stroke-width="2.4"/><path d="M0 0L18 13M18 0L0 13" stroke="#dc2626" stroke-width="1.2"/><path d="M9 0V13M0 6.5H18" stroke="#ffffff" stroke-width="4"/><path d="M9 0V13M0 6.5H18" stroke="#dc2626" stroke-width="2.2"/></svg>
                      <span>EN</span>
                    </button>
                  </div>
                </div>
              </div>

              <div class="demo-widget" id="demo-widget">
                <form class="demo-form" id="demo-form">
                  <input id="demo-name" class="demo-input demo-input-name" type="text" maxlength="60" placeholder="Nama Anda *" />
                  <textarea id="demo-text" class="demo-textarea" maxlength="400" placeholder="Tulis komentar percobaan di sini..."></textarea>
                  <div class="demo-actions">
                    <button type="submit" class="demo-submit" id="demo-submit">Kirim Komentar</button>
                    <div class="demo-actions-meta">
                      <span class="demo-typing-feedback" id="demo-typing-feedback"></span>
                      <span class="demo-count" id="demo-count">2 komentar</span>
                    </div>
                  </div>
                </form>

                <div class="demo-toast" id="demo-toast" role="status" aria-live="polite">
                  <div class="demo-toast-body">
                    <svg class="demo-toast-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    <div>
                      <span class="demo-toast-title" id="demo-toast-title"></span>
                      <span class="demo-toast-sub" id="demo-toast-sub"></span>
                    </div>
                  </div>
                  <button type="button" class="demo-toast-close" id="demo-toast-close" aria-label="Tutup notifikasi">&times;</button>
                </div>

                <ul class="demo-list" id="demo-list">
                  <li class="demo-item">
                    <div class="demo-meta">
                      <span class="demo-author-wrap"><span class="demo-author">Marsha</span></span>
                      <span class="demo-time" data-demo-time="parent">2 jam lalu</span>
                    </div>
                    <p class="demo-text" data-demo-sample="parent">Penjelasannya runtut dan praktis. Akhirnya ketemu juga form komentar gratis yang ringan dan gampang dipasang. Terima kasih!</p>
                    <button type="button" class="demo-love" data-demo-love="14" aria-pressed="false"><span class="demo-heart">&hearts;</span> <span>14</span></button>

                    <div class="demo-thread-branch">
                      <div class="demo-child">
                        <div class="demo-meta">
                          <span class="demo-author-wrap">
                            <span class="demo-author">Lionel Mussi</span>
                            <span class="demo-admin"><svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>Admin</span>
                          </span>
                          <span class="demo-time" data-demo-time="reply">1 jam lalu</span>
                        </div>
                        <p class="demo-text" data-demo-sample="reply">Sama-sama Mbak Marsha, semoga komentar dari pembaca blognya makin ramai ya!</p>
                        <button type="button" class="demo-love" data-demo-love="6" aria-pressed="false"><span class="demo-heart">&hearts;</span> <span>6</span></button>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div class="hero-benefits">
            <div class="benefit">
              <span class="check-dot" aria-hidden="true">&#10003;</span>
              <div>
                <strong data-p-i18n="ben1Title">Verifikasi 1x &amp; PIN Pemilik</strong>
                <span data-p-i18n="ben1Desc">Cukup verifikasi domain sekali di /kelola, lalu atur PIN Pemilik agar mudah masuk dari HP atau browser lain.</span>
              </div>
            </div>
            <div class="benefit">
              <span class="check-dot" aria-hidden="true">&#10003;</span>
              <div>
                <strong data-p-i18n="ben2Title">Tidak bikin berat halaman</strong>
                <span data-p-i18n="ben2Desc">Muatannya sangat ringan sehingga kecepatan buka artikel dan skor website Anda tetap terjaga.</span>
              </div>
            </div>
            <div class="benefit">
              <span class="check-dot" aria-hidden="true">&#10003;</span>
              <div>
                <strong data-p-i18n="ben3Title">Bebas spam sejak awal</strong>
                <span data-p-i18n="ben3Desc">Setiap komentar baru ditahan otomatis dan baru tayang setelah Anda setujui.</span>
              </div>
            </div>
            <div class="benefit">
              <span class="check-dot" aria-hidden="true">&#10003;</span>
              <div>
                <strong data-p-i18n="ben4Title">Jalan di website mana saja</strong>
                <span data-p-i18n="ben4Desc">Langsung aktif di blog, panduan, maupun website usaha (otomatis Bahasa Indonesia &amp; Inggris).</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="wrap">

    <!-- 2. Progressive 3-Step Installation (Elevated right under Hero) -->
    <span id="pasang" style="display:block;position:relative;top:-92px;visibility:hidden;" aria-hidden="true"></span>
    <section class="card" id="cara-pasang" style="scroll-margin-top:88px;">
      <h2 class="card-title" data-p-i18n="installTitle">Cara Pasang dalam 3 Langkah</h2>
      <p class="card-sub" data-p-i18n="installSub">Ikuti urutan di bawah ini — tidak perlu pengalaman coding.</p>

      <div class="step">
        <span class="step-num">1</span>
        <div class="step-body">
          <h3 data-p-i18n="step1Title">Masukkan alamat website Anda</h3>
          <p data-p-i18n="step1Desc">Supaya kode verifikasi langsung terhubung ke website Anda. Untuk developer CMS/tema multi-domain, bagian ini boleh dikosongkan.</p>
          <div class="input-row">
            <input id="gen-domain" class="input-domain" type="text" placeholder="Contoh: blogku.com (kosong = deteksi otomatis)" data-p-ph="step1Ph" autocomplete="off" />
            <button type="button" class="btn btn-primary" id="gen-btn" data-p-i18n="genBtn">Buat Kode</button>
          </div>
        </div>
      </div>

      <div class="step" id="step-2-copy" style="scroll-margin-top:96px;">
        <span class="step-num">2</span>
        <div class="step-body">
          <h3 data-p-i18n="step2Title">Salin 2 baris kode di bawah</h3>
          <pre><code id="snippet-code">&lt;div id="komen-thread"&gt;&lt;/div&gt;
&lt;script src="${safeOrigin}/embed.js" async&gt;&lt;/script&gt;</code></pre>
          <div class="copy-bar">
            <button type="button" class="btn btn-primary" id="copy-btn" data-p-i18n="copyBtn">Salin Kode</button>
            <a id="gen-kelola-link" class="btn btn-outline hidden" href="/kelola" data-p-i18n="genKelolaBtn">Verifikasi &amp; Kelola &rarr;</a>
            <p id="gen-note" class="gen-note" data-p-i18n="genNoteInit">Isi alamat website di Langkah 1 agar kode khusus website Anda otomatis terpasang.</p>
          </div>
          <details class="help-details">
            <summary data-p-i18n="helpSummary">Untuk apa kode ini?</summary>
            <ul class="help-list">
              <li data-p-i18n="helpLi1">Menampilkan kolom komentar di bagian bawah artikel Anda.</li>
              <li data-p-i18n="helpLi2">Jika <code class="inline">data-domain</code> tidak ditulis, widget otomatis memakai domain tempat halaman dibuka (<code class="inline">location.hostname</code>) — cocok untuk CMS atau tema yang dipasang di banyak domain.</li>
              <li data-p-i18n="helpLi3">Verifikasi awal sekali pakai (<code class="inline">data-verify</code> atau <code class="inline">&lt;meta name="komen-verify"&gt;</code>) saat klaim pertama di <strong>Kelola Komentar</strong>; setelah itu kode otomatis hangus demi keamanan dan Anda dapat mengatur PIN Pemilik.</li>
            </ul>
          </details>
        </div>
      </div>

      <div class="step">
        <span class="step-num">3</span>
        <div class="step-body">
          <h3 data-p-i18n="step3Title">Tempel di bagian bawah artikel website Anda</h3>
          <p style="margin-bottom:4px;" data-p-i18n="step3Desc">Pilih cara yang paling nyaman sesuai cara Anda mengelola website:</p>

          <div class="install-tabs" role="tablist" aria-label="Pilih metode pemasangan">
            <button type="button" class="install-tab active" data-install-tab="manual" role="tab" aria-selected="true" data-p-i18n="tabManual">Manual / HTML</button>
            <button type="button" class="install-tab" data-install-tab="ai" role="tab" aria-selected="false" data-p-i18n="tabAi">Pakai Prompt AI</button>
            <button type="button" class="install-tab" data-install-tab="cms" role="tab" aria-selected="false" data-p-i18n="tabCms">CMS Populer</button>
            <button type="button" class="install-tab" data-install-tab="custom" role="tab" aria-selected="false" data-p-i18n="tabCustom">CMS Custom</button>
          </div>

          <div class="install-panel active" id="panel-manual">
            <p data-p-i18n="manualP1">
              Buka <strong>mode HTML / Kode</strong> pada editor halaman atau file template artikel Anda, lalu tempel kode dari Langkah 2 di bagian paling bawah (tepat di bawah isi artikel atau sebelum tag <code class="inline">&lt;/article&gt;</code>). Simpan, dan kolom komentar langsung siap dipakai.
            </p>
            <p class="mini-note" data-p-i18n="manualP2">
              Pastikan kode tidak ditempel di mode teks visual biasa agar tidak muncul sebagai tulisan mentah.
            </p>
          </div>

          <div class="install-panel" id="panel-ai">
            <p data-p-i18n="aiIntro">
              Klik tombol <strong>Salin Prompt AI</strong> di bawah, lalu kirimkan ke AI pembuat website atau coding yang biasa Anda pakai (ChatGPT, Claude, Gemini, Cursor, Bolt, Lovable, v0, dan lainnya). AI akan otomatis memasangkan kode dari Langkah 2 di posisi yang tepat di website Anda.
            </p>
            <label class="field-label" for="ai-stack" data-p-i18n="aiStackLabel">Website Anda dibuat dengan apa?</label>
            <select id="ai-stack" class="select-field">
              <option value="auto" data-p-i18n="aiOptAuto">Otomatis / Tidak tahu</option>
              <option value="html" data-p-i18n="aiOptHtml">HTML biasa / Template statis</option>
              <option value="react" data-p-i18n="aiOptReact">React / Next.js / Astro / Vite</option>
              <option value="php" data-p-i18n="aiOptPhp">PHP / Laravel / CodeIgniter</option>
              <option value="cms" data-p-i18n="aiOptCms">WordPress / Blogger / Ghost / Webflow</option>
            </select>
            <pre class="prompt-pre"><code id="ai-prompt-code"></code></pre>
            <div class="copy-bar">
              <button type="button" class="btn btn-primary" id="copy-ai-btn" data-p-i18n="copyAiBtn">Salin Prompt AI</button>
              <p class="gen-note" id="ai-note">Kode website dari Langkah 2 otomatis dimasukkan ke dalam prompt ini.</p>
            </div>
          </div>

          <div class="install-panel" id="panel-cms">
            <p style="margin-bottom:8px;" data-p-i18n="cmsIntro">
              Tambahkan blok <strong>Custom HTML</strong> di bagian paling bawah artikel (atau edit file template post pada tema Anda), lalu tempel kode dari Langkah 2 di dalamnya. Simpan atau perbarui halaman, dan kolom komentar akan langsung muncul. Pilih platform Anda:
            </p>
            <div class="cms-pills" role="tablist" aria-label="Pilih platform CMS">
              <button type="button" class="cms-pill active" data-cms="wordpress">WordPress</button>
              <button type="button" class="cms-pill" data-cms="blogger">Blogger</button>
              <button type="button" class="cms-pill" data-cms="ghost">Ghost</button>
              <button type="button" class="cms-pill" data-cms="webflow">Webflow</button>
              <button type="button" class="cms-pill" data-cms="other">Shopify / Wix / Squarespace</button>
            </div>

            <div class="cms-guide active" id="cms-wordpress">
              <strong>WordPress</strong>
              <ol>
                <li data-p-i18n="wpLi1">Buka editor halaman/artikel (atau template <em>single.php</em> bila ingin tampil otomatis di semua artikel).</li>
                <li data-p-i18n="wpLi2">Tambahkan blok <strong>Custom HTML</strong> tepat di bawah isi tulisan (atau pakai plugin seperti <strong>WPCode</strong> di lokasi <em>After Content</em>).</li>
                <li data-p-i18n="wpLi3">Tempel 2 baris kode dari Langkah 2, lalu simpan/terbitkan.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-blogger">
              <strong>Blogger (Blogspot)</strong>
              <ol>
                <li data-p-i18n="bgLi1">Buka menu <strong>Tema</strong> &rarr; klik panah di samping Sesuaikan &rarr; <strong>Edit HTML</strong>.</li>
                <li data-p-i18n="bgLi2">Cari baris <code class="inline">&lt;data:post.body/&gt;</code> di bagian template postingan artikel.</li>
                <li data-p-i18n="bgLi3">Tempel 2 baris kode dari Langkah 2 tepat di bawahnya, lalu klik <strong>Simpan</strong>.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-ghost">
              <strong>Ghost</strong>
              <ol>
                <li data-p-i18n="ghLi1">Unduh tema Anda dari menu <strong>Settings &rarr; Design &rarr; Change theme</strong>, lalu buka file <code class="inline">post.hbs</code>.</li>
                <li data-p-i18n="ghLi2">Tempel 2 baris kode dari Langkah 2 tepat di bawah <code class="inline">{{content}}</code>.</li>
                <li data-p-i18n="ghLi3">Unggah kembali tema tersebut dan aktifkan.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-webflow">
              <strong>Webflow</strong>
              <ol>
                <li data-p-i18n="wfLi1">Buka halaman template <strong>CMS Collection Page</strong> artikel Anda di Designer.</li>
                <li data-p-i18n="wfLi2">Tambahkan komponen <strong>Embed</strong> (Custom Code) di bawah blok isi artikel.</li>
                <li data-p-i18n="wfLi3">Tempel 2 baris kode dari Langkah 2, simpan, lalu <strong>Publish</strong>.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-other">
              <strong>Shopify / Wix / Squarespace</strong>
              <ol>
                <li data-p-i18n="otLi1">Buka halaman template artikel/blog di editor platform Anda.</li>
                <li data-p-i18n="otLi2">Tambahkan blok <strong>Custom Liquid</strong> (Shopify), <strong>Embed HTML</strong> (Wix), atau <strong>Code Block</strong> (Squarespace) di bawah konten.</li>
                <li data-p-i18n="otLi3">Tempel 2 baris kode dari Langkah 2, lalu simpan dan publikasikan.</li>
              </ol>
            </div>
          </div>

          <div class="install-panel" id="panel-custom">
            <p data-p-i18n="cusP1">
              Tempel kode dari Langkah 2 di file template atau komponen halaman artikel Anda (Next.js, Laravel, PHP, Django, Rails, Express, Go, dan lainnya), tepat setelah blok isi artikel. Widget otomatis memisahkan komentar per URL halaman.
            </p>
            <p class="mini-note" style="margin-top:0 !important;margin-bottom:8px !important;" data-p-i18n="cusP2">
              <strong>Skenario Developer CMS / Pembuat Tema (Multi-Domain):</strong> Jika CMS atau tema akan diinstal oleh banyak pengguna di domain berbeda-beda, <strong>kosongkan Langkah 1</strong> dan tempel snippet tanpa <code class="inline">data-domain</code>. Widget otomatis membaca domain aktif (<code class="inline">location.hostname</code>) di situs masing-masing pengguna, dan pemilik situs kelak tinggal menambah tag <code class="inline">&lt;meta name="komen-verify"&gt;</code> di <code class="inline">&lt;head&gt;</code> saat klaim di <a href="/kelola" style="color:var(--accent);font-weight:600;text-decoration:none;">Kelola Komentar</a>.
            </p>
            <p class="mini-note" style="margin-top:0 !important;margin-bottom:10px !important;" data-p-i18n="cusP3">
              Jika URL halaman bisa berubah atau memakai SPA, tambahkan atribut <code class="inline">data-slug="/artikel-anda"</code> di <a href="#pengaturan-lanjutan" style="color:var(--accent);font-weight:600;text-decoration:none;">Pengaturan Lanjutan</a> agar komentar tidak tercampur.
            </p>
            <pre class="prompt-pre"><code id="custom-ai-prompt-code"></code></pre>
            <div class="copy-bar">
              <button type="button" class="btn btn-primary" id="copy-custom-ai-btn" data-p-i18n="copyCusBtn">Salin Prompt untuk CMS Custom</button>
              <p class="gen-note" data-p-i18n="cusNote">Bisa langsung diberikan ke developer atau AI coding Anda.</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Clear Pricing & Privacy Guarantees -->
    <section class="trust-section" id="gratis-privasi" aria-label="Gratis dan Keamanan Privasi Data">
      <div class="trust-grid">
        <div class="trust-card">
          <h2 data-p-i18n="trust1Title">100% Gratis, Tanpa Batas Artikel</h2>
          <p data-p-i18n="trust1Desc">
            Seluruh fitur komentar inti bisa dipakai gratis selamanya untuk blog pribadi, catatan komunitas, maupun website usaha — tanpa batasan jumlah halaman atau jumlah komentar.
          </p>
          <ul class="trust-list">
            <li><span class="trust-mark" aria-hidden="true">&#10003;</span><span data-p-i18n="trust1Li1">Tidak ada iklan atau tautan sponsor di dalam widget Anda</span></li>
            <li><span class="trust-mark" aria-hidden="true">&#10003;</span><span data-p-i18n="trust1Li2">Tidak ada batasan kuota atau biaya langganan tersembunyi</span></li>
          </ul>
        </div>
        <div class="trust-card">
          <h2 data-p-i18n="trust2Title">Kode Terisolasi &amp; Privasi Data Terjaga</h2>
          <p data-p-i18n="trust2Desc">
            Widget dimuat dalam ruang terpisah sehingga tidak bisa membaca cookie, sesi login, atau isi form lain di website Anda. Data pembaca tidak dijual ke pihak ketiga.
          </p>
          <ul class="trust-list">
            <li><span class="trust-mark" aria-hidden="true">&#10003;</span><span data-p-i18n="trust2Li1">Komentar baru ditahan terlebih dahulu sampai Anda setujui</span></li>
            <li><span class="trust-mark" aria-hidden="true">&#10003;</span><span data-p-i18n="trust2Li2">Anda bebas mengedit, menghapus, atau mencopot kode kapan saja</span></li>
          </ul>
        </div>
      </div>
    </section>

    <!-- 4. Site Owner Comment Approval -->
    <section class="approve-card" id="cara-approve" style="scroll-margin-top:88px;">
      <h2 class="card-title" data-p-i18n="approveTitle">Cara Menyetujui Komentar</h2>
      <p data-p-i18n="approveDesc">
        Komentar baru otomatis ditahan agar website Anda tetap bersih dan bebas spam. Pasang widget, lakukan verifikasi kepemilikan 1 kali di <strong>Kelola Komentar</strong> (/kelola), lalu atur <strong>PIN Pemilik</strong> agar Anda bisa masuk dari HP atau browser lain.
      </p>
      <a class="btn btn-primary" href="/kelola" data-p-i18n="approveBtn">Buka Kelola Komentar</a>
      <p class="approve-note" data-p-i18n="approveNote">
        Sesi browser aktif selama 90 hari, dan kode verifikasi HTML awal otomatis kedaluwarsa setelah dipakai pertama kali agar pihak lain tidak bisa masuk lewat HTML publik Anda.
      </p>
    </section>

    <!-- 5. Compact Trending 100 URL Card (Links to dedicated ID & EN pages) -->
    <section class="trending-card" id="trending-100" aria-label="Trending 100 URL">
      <div class="trending-copy">
        <h2>Trending 100 URL</h2>
        <p data-p-i18n="trendDesc">
          Jelajahi 100 artikel paling ramai dikomentari di jaringan komen.web.id lengkap dengan kutipan diskusi terpilih dan daftar situs aktif.
        </p>
      </div>
      <div class="trending-actions">
        <a class="btn btn-primary" href="/trending-topics-100-indonesia">
          <svg class="demo-flag" width="18" height="13" viewBox="0 0 18 13" aria-hidden="true"><rect width="18" height="6.5" fill="#dc2626"/><rect y="6.5" width="18" height="6.5" fill="#ffffff"/></svg>
          <span>Trending Indonesia</span>
        </a>
        <a class="btn" href="/trending-topics-100-english">
          <svg class="demo-flag" width="18" height="13" viewBox="0 0 18 13" aria-hidden="true"><rect width="18" height="13" fill="#1d4ed8"/><path d="M0 0L18 13M18 0L0 13" stroke="#ffffff" stroke-width="2.4"/><path d="M0 0L18 13M18 0L0 13" stroke="#dc2626" stroke-width="1.2"/><path d="M9 0V13M0 6.5H18" stroke="#ffffff" stroke-width="4"/><path d="M9 0V13M0 6.5H18" stroke="#dc2626" stroke-width="2.2"/></svg>
          <span>Trending English</span>
        </a>
        <a class="trending-dir-link" href="/pengguna" data-p-i18n="trendDir">Direktori situs &rarr;</a>
      </div>
    </section>

    <!-- 6. Optional Developer & Theme Customization (Moved to bottom, distinct & clearly optional) -->
    <details class="adv-details" id="pengaturan-lanjutan">
      <summary>
        <div>
          <span data-p-i18n="advTitle">Punya kebutuhan kustom? (Tema, warna, bahasa, &amp; pengaturan developer)</span>
          <span class="board-details-sub" data-p-i18n="advSub">Opsional — tidak wajib dibuka jika hanya ingin memakai tampilan standar</span>
        </div>
        <span class="adv-chevron" aria-hidden="true">&#9660;</span>
      </summary>
      <div class="adv-body">
        <p style="font-size:16.5px;color:var(--muted);margin:0 0 18px;line-height:1.6;" data-p-i18n="advIntro">
          Pilih hanya opsi yang Anda butuhkan — kode widget di bawah (dan di Langkah 2 serta tab Prompt AI) langsung ikut berubah otomatis. Opsi default tidak ditambahkan agar kode tetap bersih.
        </p>

        <div class="adv-field" style="margin-bottom:14px;">
          <label for="adv-domain" data-p-i18n="advDomLabel">Alamat Website Anda (<code class="inline">data-domain</code> &amp; kode verifikasi)</label>
          <div class="input-row">
            <input id="adv-domain" class="adv-input" style="flex:1;min-width:210px;" type="text" placeholder="Contoh: blogku.com" data-p-ph="advDomPh" autocomplete="off" />
            <button type="button" class="btn btn-primary" id="adv-gen-btn" data-p-i18n="genBtn">Buat Kode</button>
          </div>
          <div class="adv-hint" id="adv-gen-note">Tersinkron dengan Langkah 1. Klik Buat Kode agar kode unik kepemilikan ikut dibuat otomatis.</div>
        </div>

        <div class="adv-grid">
          <div class="adv-field">
            <label for="adv-slug" data-p-i18n="advSlugLabel">ID Halaman Kustom (<code class="inline">data-slug</code>)</label>
            <input id="adv-slug" class="adv-input" type="text" placeholder="Kosong = otomatis pakai URL halaman" data-p-ph="advSlugPh" autocomplete="off" />
            <div class="adv-hint" data-p-i18n="advSlugHint">Berguna untuk CMS custom/SPA atau URL artikel yang bisa berubah.</div>
          </div>

          <div class="adv-field">
            <label for="adv-per-page" data-p-i18n="advPpLabel">Komentar per halaman (<code class="inline">data-per-page</code>)</label>
            <input id="adv-per-page" class="adv-input" type="number" min="1" max="50" value="10" />
            <div class="adv-hint" data-p-i18n="advPpHint">Rentang 1–50 komentar utama (balasan tetap bersama induknya).</div>
          </div>

          <div class="adv-field">
            <label for="adv-lang" data-p-i18n="advLangLabel">Bahasa Widget (<code class="inline">data-lang</code>)</label>
            <select id="adv-lang" class="adv-select">
              <option value="auto" data-p-i18n="advLangAuto">Otomatis (ikuti &lt;html lang&gt;)</option>
              <option value="id" data-p-i18n="advLangId">Paksa Indonesia (id)</option>
              <option value="en" data-p-i18n="advLangEn">Paksa English (en)</option>
            </select>
          </div>

          <div class="adv-field">
            <label for="adv-theme" data-p-i18n="advThemeLabel">Tema Tampilan (<code class="inline">data-theme</code>)</label>
            <select id="adv-theme" class="adv-select">
              <option value="light" data-p-i18n="advThemeLight">Terang (light — default)</option>
              <option value="dark" data-p-i18n="advThemeDark">Gelap (dark)</option>
              <option value="auto" data-p-i18n="advThemeAuto">Ikuti perangkat (auto)</option>
            </select>
          </div>
        </div>

        <div class="adv-checks">
          <label class="adv-check" for="adv-jsonld">
            <input type="checkbox" id="adv-jsonld" checked />
            <div>
              <strong>SEO Schema.org JSON-LD (<code class="inline">data-jsonld</code>)</strong>
              <span data-p-i18n="advJsonldHint">Aktif otomatis untuk Google. Hapus centang bila ingin mematikan.</span>
            </div>
          </label>

          <label class="adv-check" for="adv-custom-color">
            <input type="checkbox" id="adv-custom-color" />
            <div>
              <strong data-p-i18n="advColorTitle">Kustom warna widget</strong>
              <span data-p-i18n="advColorHint">Atur warna tombol (<code class="inline">data-accent</code>), latar, dan teks.</span>
            </div>
          </label>

          <label class="adv-check" for="adv-meta-verify">
            <input type="checkbox" id="adv-meta-verify" />
            <div>
              <strong data-p-i18n="advMetaTitle">Verifikasi lewat <code class="inline">&lt;meta&gt;</code> di <code class="inline">&lt;head&gt;</code></strong>
              <span data-p-i18n="advMetaHint">Pindahkan <code class="inline">data-verify</code> keluar dari <code class="inline">&lt;div&gt;</code> agar markup lebih bersih.</span>
            </div>
          </label>
        </div>

        <div class="adv-colors" id="adv-colors-box">
          <div class="adv-color-item">
            <label for="adv-accent" data-p-i18n="advAccLabel">Aksen (<code class="inline">data-accent</code>)</label>
            <div class="adv-color-row">
              <input type="color" id="adv-accent" value="#2563eb" />
              <span class="adv-color-hex" id="adv-accent-hex">#2563eb</span>
            </div>
          </div>
          <div class="adv-color-item">
            <label for="adv-bg" data-p-i18n="advBgLabel">Latar (<code class="inline">data-bg</code>)</label>
            <div class="adv-color-row">
              <input type="color" id="adv-bg" value="#ffffff" />
              <span class="adv-color-hex" id="adv-bg-hex">#ffffff</span>
            </div>
          </div>
          <div class="adv-color-item">
            <label for="adv-text" data-p-i18n="advTxtLabel">Teks (<code class="inline">data-text</code>)</label>
            <div class="adv-color-row">
              <input type="color" id="adv-text" value="#0f172a" />
              <span class="adv-color-hex" id="adv-text-hex">#0f172a</span>
            </div>
          </div>
        </div>

        <div class="adv-out-label">
          <span data-p-i18n="advOutLabel">Hasil Kode Widget</span>
          <span style="font-size:15px;font-weight:500;color:var(--muted);" id="adv-sync-note">Tersinkron otomatis dengan Langkah 2</span>
        </div>
        <pre><code id="adv-preview-code">&lt;div id="komen-thread"&gt;&lt;/div&gt;
&lt;script src="${safeOrigin}/embed.js" async&gt;&lt;/script&gt;</code></pre>

        <div class="adv-meta-box" id="adv-meta-box">
          <span data-p-i18n="advMetaBoxPrefix">Tempel tag berikut di dalam <code style="display:inline;padding:1px 5px;border:none;">&lt;head&gt;</code> halaman website Anda:</span>
          <code id="adv-meta-code"></code>
        </div>

        <div class="adv-btn-row">
          <button type="button" class="btn btn-primary" id="copy-adv-btn" data-p-i18n="copyAdvBtn">Salin Kode Widget</button>
          <button type="button" class="btn" id="reset-adv-btn" data-p-i18n="resetAdvBtn">Reset ke Default</button>
        </div>
      </div>
    </details>

    <!-- 7. Closing Call-to-Action + Smartphone QR -->
    <section class="closing-cta" aria-label="Ajakan memasang widget dan QR code smartphone">
      <div class="closing-cta-main">
        <h2 data-p-i18n="closeTitle">Siap menampung diskusi pembaca pertama Anda?</h2>
        <p class="closing-cta-sub" data-p-i18n="closeSub">Pasang dalam 2 menit atau pindai kode QR di samping untuk membuka <strong>komen.web.id</strong> langsung di smartphone Anda.</p>
        <a class="btn btn-primary" href="#cara-pasang" data-p-i18n="closeBtn">Pasang Sekarang &mdash; Gratis</a>
      </div>
      <div class="closing-qr-card" aria-label="QR Code menuju https://komen.web.id">
        <div class="closing-qr-box">
          <svg width="136" height="136" viewBox="-4 -4 33 33" shape-rendering="crispEdges" role="img" aria-label="QR Code menuju https://komen.web.id">
            <rect x="-4" y="-4" width="33" height="33" fill="#ffffff"/>
            <path fill="#0f172a" d="M0 0h7v1h-7zM8 0h1v1h-1zM10 0h1v1h-1zM12 0h1v1h-1zM14 0h1v1h-1zM16 0h1v1h-1zM18 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM8 1h2v1h-2zM11 1h2v1h-2zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h1v1h-1zM12 2h2v1h-2zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h3v1h-3zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM9 3h2v1h-2zM13 3h1v1h-1zM16 3h1v1h-1zM18 3h1v1h-1zM20 3h3v1h-3zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h4v1h-4zM16 4h1v1h-1zM18 4h1v1h-1zM20 4h3v1h-3zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM11 5h1v1h-1zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h7v1h-7zM9 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM16 7h1v1h-1zM0 8h1v1h-1zM3 8h6v1h-6zM12 8h1v1h-1zM14 8h4v1h-4zM20 8h1v1h-1zM22 8h3v1h-3zM0 9h2v1h-2zM7 9h4v1h-4zM14 9h2v1h-2zM19 9h5v1h-5zM1 10h10v1h-10zM15 10h2v1h-2zM19 10h1v1h-1zM21 10h1v1h-1zM24 10h1v1h-1zM5 11h1v1h-1zM7 11h1v1h-1zM11 11h2v1h-2zM15 11h1v1h-1zM20 11h5v1h-5zM1 12h6v1h-6zM8 12h4v1h-4zM13 12h3v1h-3zM18 12h2v1h-2zM24 12h1v1h-1zM0 13h1v1h-1zM2 13h4v1h-4zM9 13h1v1h-1zM12 13h1v1h-1zM14 13h3v1h-3zM20 13h1v1h-1zM23 13h1v1h-1zM0 14h5v1h-5zM6 14h3v1h-3zM10 14h1v1h-1zM14 14h4v1h-4zM20 14h5v1h-5zM0 15h1v1h-1zM3 15h2v1h-2zM9 15h2v1h-2zM12 15h4v1h-4zM17 15h3v1h-3zM21 15h2v1h-2zM24 15h1v1h-1zM0 16h1v1h-1zM2 16h1v1h-1zM4 16h1v1h-1zM6 16h1v1h-1zM8 16h1v1h-1zM11 16h2v1h-2zM16 16h5v1h-5zM22 16h2v1h-2zM8 17h1v1h-1zM11 17h1v1h-1zM16 17h1v1h-1zM20 17h1v1h-1zM22 17h2v1h-2zM0 18h7v1h-7zM8 18h1v1h-1zM10 18h1v1h-1zM12 18h3v1h-3zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM24 18h1v1h-1zM0 19h1v1h-1zM6 19h1v1h-1zM8 19h4v1h-4zM13 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM24 19h1v1h-1zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM8 20h4v1h-4zM13 20h1v1h-1zM15 20h6v1h-6zM23 20h2v1h-2zM0 21h1v1h-1zM2 21h3v1h-3zM6 21h1v1h-1zM8 21h3v1h-3zM12 21h2v1h-2zM17 21h2v1h-2zM23 21h2v1h-2zM0 22h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM9 22h1v1h-1zM11 22h1v1h-1zM13 22h1v1h-1zM16 22h2v1h-2zM20 22h5v1h-5zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h5v1h-5zM18 23h3v1h-3zM22 23h3v1h-3zM0 24h7v1h-7zM8 24h1v1h-1zM11 24h3v1h-3zM16 24h1v1h-1zM18 24h1v1h-1zM21 24h1v1h-1zM24 24h1v1h-1z"/>
          </svg>
        </div>
        <div class="closing-qr-caption">
          <strong data-p-i18n="qrTitle">Buka di Smartphone</strong>
          <span data-p-i18n="qrSub">Pindai kamera HP untuk melihat <code>https://komen.web.id</code></span>
        </div>
      </div>
    </section>
    </div>
  </main>

  ${renderSharedFooterHTML(safeOrigin, 'id')}

  ${getSiteI18nScript()}

  <script>
    var btn = document.getElementById('copy-btn');
    var code = document.getElementById('snippet-code');
    var genDomain = document.getElementById('gen-domain');
    var genKelolaLink = document.getElementById('gen-kelola-link');
    var genBtn = document.getElementById('gen-btn');
    var genNote = document.getElementById('gen-note');
    var aiStack = document.getElementById('ai-stack');
    var aiPromptCode = document.getElementById('ai-prompt-code');
    var copyAiBtn = document.getElementById('copy-ai-btn');
    var aiNote = document.getElementById('ai-note');
    var customAiPromptCode = document.getElementById('custom-ai-prompt-code');
    var copyCustomAiBtn = document.getElementById('copy-custom-ai-btn');

    var advDomain = document.getElementById('adv-domain');
    var advGenBtn = document.getElementById('adv-gen-btn');
    var advGenNote = document.getElementById('adv-gen-note');
    var advSlug = document.getElementById('adv-slug');
    var advPerPage = document.getElementById('adv-per-page');
    var advLang = document.getElementById('adv-lang');
    var advTheme = document.getElementById('adv-theme');
    var advJsonld = document.getElementById('adv-jsonld');
    var advCustomColor = document.getElementById('adv-custom-color');
    var advColorsBox = document.getElementById('adv-colors-box');
    var advAccent = document.getElementById('adv-accent');
    var advBg = document.getElementById('adv-bg');
    var advText = document.getElementById('adv-text');
    var advAccentHex = document.getElementById('adv-accent-hex');
    var advBgHex = document.getElementById('adv-bg-hex');
    var advTextHex = document.getElementById('adv-text-hex');
    var advMetaVerify = document.getElementById('adv-meta-verify');
    var advMetaBox = document.getElementById('adv-meta-box');
    var advMetaCode = document.getElementById('adv-meta-code');
    var advPreviewCode = document.getElementById('adv-preview-code');
    var copyAdvBtn = document.getElementById('copy-adv-btn');
    var resetAdvBtn = document.getElementById('reset-adv-btn');
    var advSyncNote = document.getElementById('adv-sync-note');

    var currentDomain = '';
    var currentVerify = '';
    var lastVerifiedDomain = '';
    var domainDebounceTimer = null;
    var genNoteState = 'init';
    var genNoteDomain = '';

    var PAGE_I18N = {
      id: {
        docTitle: 'Form Komentar Gratis, Ringan Tanpa Login – komen.web.id',
        navManage: 'Kelola Komentar',
        mgKicker: 'Widget Komentar Gratis &middot; Tanpa Login',
        mgH1: 'Form Komentar Ringan yang Bikin Diskusi Tetap Hidup.',
        mgLead: 'Aktif dalam 30 detik hanya dengan 2 baris kode. Gratis selamanya, bebas iklan, moderasi pra-tayang aman di /kelola, dan ukuran di bawah 4 KB gzip.',
        mgCtaPrimary: 'Pasang Sekarang',
        mgCtaSecondary: 'Lihat Demo &darr;',
        mgTrust: '&lt; 4 KB gzip &middot; 2 baris kode &middot; 100% bebas iklan',
        mgMetricVal: '&lt; 4 KB gzip',
        mgMetricSub: '2 baris kode &middot; bebas iklan',
        mgCommentMeta: 'Komentar baru &middot; Baru saja',
        mgCommentQuote: '&ldquo;Ringan sekali di blog saya, langsung aktif tanpa login pembaca.&rdquo;',
        mgCommentFoot: 'Moderasi pra-tayang &middot; 1-klik',
        mgScrollCue: 'Gulir ke bawah untuk demo interaktif &darr;',
        mgThemePrefix: 'Tema:',
        mgThemeNext: 'Ganti tema &#8635;',
        heroH1: 'Form Komentar Gratis — Aktif dalam 30 Detik.',
        heroLead: 'Cepat, ringan (&lt; 4 KB gzip), gratis, tanpa daftar akun. Kolom komentar langsung aktif di blog atau website Anda.',
        heroCtaPrimary: 'Pasang Sekarang',
        heroCtaSecondary: 'Gratis &amp; Privasi',
        heroTrust: 'Ukuran &lt; 4 KB gzip &bull; Cukup 2 baris kode &bull; 100% gratis &amp; bebas iklan',
        ben1Title: 'Verifikasi 1x &amp; PIN Pemilik',
        ben1Desc: 'Cukup verifikasi domain sekali di /kelola, lalu atur PIN Pemilik agar mudah masuk dari HP atau browser lain.',
        ben2Title: 'Tidak bikin berat halaman',
        ben2Desc: 'Muatannya sangat ringan sehingga kecepatan buka artikel dan skor website Anda tetap terjaga.',
        ben3Title: 'Bebas spam sejak awal',
        ben3Desc: 'Setiap komentar baru ditahan otomatis dan baru tayang setelah Anda setujui.',
        ben4Title: 'Jalan di website mana saja',
        ben4Desc: 'Langsung aktif di blog, panduan, maupun website usaha (otomatis Bahasa Indonesia &amp; Inggris).',
        installTitle: 'Cara Pasang dalam 3 Langkah',
        installSub: 'Ikuti urutan di bawah ini — tidak perlu pengalaman coding.',
        step1Title: 'Masukkan alamat website Anda',
        step1Desc: 'Supaya kode verifikasi langsung terhubung ke website Anda. Untuk developer CMS/tema multi-domain, bagian ini boleh dikosongkan.',
        step1Ph: 'Contoh: blogku.com (kosong = deteksi otomatis)',
        genBtn: 'Buat Kode',
        genBtnBusy: 'Membuat...',
        genBtnReadyStep2: 'Kode Siap di Langkah 2 \u2193',
        genBtnReadyAdv: 'Kode Diperbarui \u2713',
        step2Title: 'Salin 2 baris kode di bawah',
        copyBtn: 'Salin Kode',
        genKelolaBtn: 'Verifikasi & Kelola →',
        copyDone: 'Kode Tersalin!',
        genNoteInit: 'Isi alamat website di Langkah 1 agar kode khusus website Anda otomatis terpasang.',
        genNoteEmpty: 'Belum diisi? Lewati langkah ini dan langsung salin kode di Langkah 2 — domain terdeteksi otomatis.',
        genNoteInvalid: 'Masukkan alamat website yang benar (contoh: blogku.com).',
        genNoteSync: 'Kode khusus untuk {dom} sudah tersinkron otomatis di Langkah 2 & Hasil Kode Widget.',
        genNoteReady: 'Kode khusus untuk {dom} sudah siap! Tekan Salin Kode atau buka tab Pakai Prompt AI di Langkah 3.',
        genNoteFail: 'Gagal membuat kode. Coba lagi.',
        genNoteNetErr: 'Koneksi bermasalah. Silakan coba lagi.',
        helpSummary: 'Untuk apa kode ini?',
        helpLi1: 'Menampilkan kolom komentar di bagian bawah artikel Anda.',
        helpLi2: 'Jika <code class="inline">data-domain</code> tidak ditulis, widget otomatis memakai domain tempat halaman dibuka (<code class="inline">location.hostname</code>) — cocok untuk CMS atau tema yang dipasang di banyak domain.',
        helpLi3: 'Verifikasi awal sekali pakai (<code class="inline">data-verify</code> atau <code class="inline">&lt;meta name="komen-verify"&gt;</code>) saat klaim pertama di <strong>Kelola Komentar</strong>; setelah itu kode otomatis hangus demi keamanan dan Anda dapat mengatur PIN Pemilik.',
        step3Title: 'Tempel di bagian bawah artikel website Anda',
        step3Desc: 'Pilih cara yang paling nyaman sesuai cara Anda mengelola website:',
        tabManual: 'Manual / HTML',
        tabAi: 'Pakai Prompt AI',
        tabCms: 'CMS Populer',
        tabCustom: 'CMS Custom',
        manualP1: 'Buka <strong>mode HTML / Kode</strong> pada editor halaman atau file template artikel Anda, lalu tempel kode dari Langkah 2 di bagian paling bawah (tepat di bawah isi artikel atau sebelum tag <code class="inline">&lt;/article&gt;</code>). Simpan, dan kolom komentar langsung siap dipakai.',
        manualP2: 'Pastikan kode tidak ditempel di mode teks visual biasa agar tidak muncul sebagai tulisan mentah.',
        aiIntro: 'Klik tombol <strong>Salin Prompt AI</strong> di bawah, lalu kirimkan ke AI pembuat website atau coding yang biasa Anda pakai (ChatGPT, Claude, Gemini, Cursor, Bolt, Lovable, v0, dan lainnya). AI akan otomatis memasangkan kode dari Langkah 2 di posisi yang tepat di website Anda.',
        aiStackLabel: 'Website Anda dibuat dengan apa?',
        aiOptAuto: 'Otomatis / Tidak tahu',
        aiOptHtml: 'HTML biasa / Template statis',
        aiOptReact: 'React / Next.js / Astro / Vite',
        aiOptPhp: 'PHP / Laravel / CodeIgniter',
        aiOptCms: 'WordPress / Blogger / Ghost / Webflow',
        copyAiBtn: 'Salin Prompt AI',
        promptDone: 'Prompt Tersalin!',
        aiNoteReady: 'Prompt sudah menyertakan kode khusus untuk {dom}.',
        aiNoteEmpty: 'Tips: isi alamat website di Langkah 1 dulu supaya kode khusus website Anda ikut masuk ke prompt.',
        cmsIntro: 'Tambahkan blok <strong>Custom HTML</strong> di bagian paling bawah artikel (atau edit file template post pada tema Anda), lalu tempel kode dari Langkah 2 di dalamnya. Simpan atau perbarui halaman, dan kolom komentar akan langsung muncul. Pilih platform Anda:',
        wpLi1: 'Buka editor halaman/artikel (atau template <em>single.php</em> bila ingin tampil otomatis di semua artikel).',
        wpLi2: 'Tambahkan blok <strong>Custom HTML</strong> tepat di bawah isi tulisan (atau pakai plugin seperti <strong>WPCode</strong> di lokasi <em>After Content</em>).',
        wpLi3: 'Tempel 2 baris kode dari Langkah 2, lalu simpan/terbitkan.',
        bgLi1: 'Buka menu <strong>Tema</strong> &rarr; klik panah di samping Sesuaikan &rarr; <strong>Edit HTML</strong>.',
        bgLi2: 'Cari baris <code class="inline">&lt;data:post.body/&gt;</code> di bagian template postingan artikel.',
        bgLi3: 'Tempel 2 baris kode dari Langkah 2 tepat di bawahnya, lalu klik <strong>Simpan</strong>.',
        ghLi1: 'Unduh tema Anda dari menu <strong>Settings &rarr; Design &rarr; Change theme</strong>, lalu buka file <code class="inline">post.hbs</code>.',
        ghLi2: 'Tempel 2 baris kode dari Langkah 2 tepat di bawah <code class="inline">{{content}}</code>.',
        ghLi3: 'Unggah kembali tema tersebut dan aktifkan.',
        wfLi1: 'Buka halaman template <strong>CMS Collection Page</strong> artikel Anda di Designer.',
        wfLi2: 'Tambahkan komponen <strong>Embed</strong> (Custom Code) di bawah blok isi artikel.',
        wfLi3: 'Tempel 2 baris kode dari Langkah 2, simpan, lalu <strong>Publish</strong>.',
        otLi1: 'Buka halaman template artikel/blog di editor platform Anda.',
        otLi2: 'Tambahkan blok <strong>Custom Liquid</strong> (Shopify), <strong>Embed HTML</strong> (Wix), atau <strong>Code Block</strong> (Squarespace) di bawah konten.',
        otLi3: 'Tempel 2 baris kode dari Langkah 2, lalu simpan dan publikasikan.',
        cusP1: 'Tempel kode dari Langkah 2 di file template atau komponen halaman artikel Anda (Next.js, Laravel, PHP, Django, Rails, Express, Go, dan lainnya), tepat setelah blok isi artikel. Widget otomatis memisahkan komentar per URL halaman.',
        cusP2: '<strong>Skenario Developer CMS / Pembuat Tema (Multi-Domain):</strong> Jika CMS atau tema akan diinstal oleh banyak pengguna di domain berbeda-beda, <strong>kosongkan Langkah 1</strong> dan tempel snippet tanpa <code class="inline">data-domain</code>. Widget otomatis membaca domain aktif (<code class="inline">location.hostname</code>) di situs masing-masing pengguna, dan pemilik situs kelak tinggal menambah tag <code class="inline">&lt;meta name="komen-verify"&gt;</code> di <code class="inline">&lt;head&gt;</code> saat klaim di <a href="/kelola" style="color:var(--accent);font-weight:600;text-decoration:none;">Kelola Komentar</a>.',
        cusP3: 'Jika URL halaman bisa berubah atau memakai SPA, tambahkan atribut <code class="inline">data-slug="/artikel-anda"</code> di <a href="#pengaturan-lanjutan" style="color:var(--accent);font-weight:600;text-decoration:none;">Pengaturan Lanjutan</a> agar komentar tidak tercampur.',
        copyCusBtn: 'Salin Prompt untuk CMS Custom',
        cusNote: 'Bisa langsung diberikan ke developer atau AI coding Anda.',
        trust1Title: '100% Gratis, Tanpa Batas Artikel',
        trust1Desc: 'Seluruh fitur komentar inti bisa dipakai gratis selamanya untuk blog pribadi, catatan komunitas, maupun website usaha — tanpa batasan jumlah halaman atau jumlah komentar.',
        trust1Li1: 'Tidak ada iklan atau tautan sponsor di dalam widget Anda',
        trust1Li2: 'Tidak ada batasan kuota atau biaya langganan tersembunyi',
        trust2Title: 'Kode Terisolasi &amp; Privasi Data Terjaga',
        trust2Desc: 'Widget dimuat dalam ruang terpisah sehingga tidak bisa membaca cookie, sesi login, atau isi form lain di website Anda. Data pembaca tidak dijual ke pihak ketiga.',
        trust2Li1: 'Komentar baru ditahan terlebih dahulu sampai Anda setujui',
        trust2Li2: 'Anda bebas mengedit, menghapus, atau mencopot kode kapan saja',
        approveTitle: 'Cara Menyetujui Komentar',
        approveDesc: 'Komentar baru otomatis ditahan agar website Anda tetap bersih dan bebas spam. Pasang widget, lakukan verifikasi kepemilikan 1 kali di <strong>Kelola Komentar</strong> (/kelola), lalu atur <strong>PIN Pemilik</strong> agar Anda bisa masuk dari HP atau browser lain.',
        approveBtn: 'Buka Kelola Komentar',
        approveNote: 'Sesi browser aktif selama 90 hari, dan kode verifikasi HTML awal otomatis kedaluwarsa setelah dipakai pertama kali agar pihak lain tidak bisa masuk lewat HTML publik Anda.',
        trendDesc: 'Jelajahi 100 artikel paling ramai dikomentari di jaringan komen.web.id lengkap dengan kutipan diskusi terpilih dan daftar situs aktif.',
        trendDir: 'Direktori situs &rarr;',
        advTitle: 'Punya kebutuhan kustom? (Tema, warna, bahasa, &amp; pengaturan developer)',
        advSub: 'Opsional — tidak wajib dibuka jika hanya ingin memakai tampilan standar',
        advIntro: 'Pilih hanya opsi yang Anda butuhkan — kode widget di bawah (dan di Langkah 2 serta tab Prompt AI) langsung ikut berubah otomatis. Opsi default tidak ditambahkan agar kode tetap bersih.',
        advDomLabel: 'Alamat Website Anda (<code class="inline">data-domain</code> &amp; kode verifikasi)',
        advDomPh: 'Contoh: blogku.com',
        advGenHintDefault: 'Tersinkron dengan Langkah 1. Klik Buat Kode agar kode unik kepemilikan ikut dibuat otomatis.',
        advSlugLabel: 'ID Halaman Kustom (<code class="inline">data-slug</code>)',
        advSlugPh: 'Kosong = otomatis pakai URL halaman',
        advSlugHint: 'Berguna untuk CMS custom/SPA atau URL artikel yang bisa berubah.',
        advPpLabel: 'Komentar per halaman (<code class="inline">data-per-page</code>)',
        advPpHint: 'Rentang 1–50 komentar utama (balasan tetap bersama induknya).',
        advLangLabel: 'Bahasa Widget (<code class="inline">data-lang</code>)',
        advLangAuto: 'Otomatis (ikuti &lt;html lang&gt;)',
        advLangId: 'Paksa Indonesia (id)',
        advLangEn: 'Paksa English (en)',
        advThemeLabel: 'Tema Tampilan (<code class="inline">data-theme</code>)',
        advThemeLight: 'Terang (light — default)',
        advThemeDark: 'Gelap (dark)',
        advThemeAuto: 'Ikuti perangkat (auto)',
        advJsonldHint: 'Aktif otomatis untuk Google. Hapus centang bila ingin mematikan.',
        advColorTitle: 'Kustom warna widget',
        advColorHint: 'Atur warna tombol (<code class="inline">data-accent</code>), latar, dan teks.',
        advMetaTitle: 'Verifikasi lewat <code class="inline">&lt;meta&gt;</code> di <code class="inline">&lt;head&gt;</code>',
        advMetaHint: 'Pindahkan <code class="inline">data-verify</code> keluar dari <code class="inline">&lt;div&gt;</code> agar markup lebih bersih.',
        advAccLabel: 'Aksen (<code class="inline">data-accent</code>)',
        advBgLabel: 'Latar (<code class="inline">data-bg</code>)',
        advTxtLabel: 'Teks (<code class="inline">data-text</code>)',
        advOutLabel: 'Hasil Kode Widget',
        advSyncCustom: 'Opsi kustom aktif — tersinkron ke Langkah 2',
        advSyncDefault: 'Tersinkron otomatis dengan Langkah 2',
        advMetaBoxPrefix: 'Tempel tag berikut di dalam <code style="display:inline;padding:1px 5px;border:none;">&lt;head&gt;</code> halaman website Anda:',
        advMetaPlaceholder: 'ISI_KODE_VERIFIKASI_DARI_LANGKAH_1',
        copyAdvBtn: 'Salin Kode Widget',
        resetAdvBtn: 'Reset ke Default',
        closeTitle: 'Siap menampung diskusi pembaca pertama Anda?',
        closeSub: 'Pasang dalam 2 menit atau pindai kode QR di samping untuk membuka <strong>komen.web.id</strong> langsung di smartphone Anda.',
        closeBtn: 'Pasang Sekarang &mdash; Gratis',
        qrTitle: 'Buka di Smartphone',
        qrSub: 'Pindai kamera HP untuk melihat <code>https://komen.web.id</code>',
        presetLinkTitle: 'Buka & kustomisasi tema ini'
      },
      en: {
        docTitle: 'Free Comment Widget, Fast & No Login – komen.web.id',
        navManage: 'Manage Comments',
        mgKicker: 'Free Comment Widget &middot; No Login',
        mgH1: 'A Lightweight Comment Form Built for Real Discussion.',
        mgLead: 'Live in 30 seconds with just 2 lines of code. Free forever, ad-free, secure pre-publish moderation at /kelola, and under 4 KB gzip.',
        mgCtaPrimary: 'Install Now',
        mgCtaSecondary: 'Explore Demo &darr;',
        mgTrust: '&lt; 4 KB gzip &middot; 2 lines of code &middot; 100% ad-free',
        mgMetricVal: '&lt; 4 KB gzip',
        mgMetricSub: '2 lines of code &middot; ad-free',
        mgCommentMeta: 'New comment &middot; Just now',
        mgCommentQuote: '&ldquo;So light on my blog — live right away with zero reader login.&rdquo;',
        mgCommentFoot: 'Pre-publish moderation &middot; 1-click',
        mgScrollCue: 'Scroll down for live demo &darr;',
        mgThemePrefix: 'Theme:',
        mgThemeNext: 'Switch theme &#8635;',
        heroH1: 'Free Comment Form — Live in 30 Seconds.',
        heroLead: 'Fast, ultra-light (&lt; 4 KB gzip), free, no account signup required. Activate a live comment section on your blog or website right away.',
        heroCtaPrimary: 'Install Now',
        heroCtaSecondary: 'Free &amp; Privacy',
        heroTrust: 'Size &lt; 4 KB gzip &bull; Just 2 lines of code &bull; 100% free &amp; ad-free',
        ben1Title: '1-time verify &amp; Owner PIN',
        ben1Desc: 'Verify domain ownership once at /kelola, then set an Owner PIN to sign in easily from phones or other browsers.',
        ben2Title: 'Zero page slowdown',
        ben2Desc: 'Ultra-light payload keeps article loading speeds and website scores fast.',
        ben3Title: 'Spam-free from day one',
        ben3Desc: 'Every new comment is held automatically and published only after you approve it.',
        ben4Title: 'Works on any website',
        ben4Desc: 'Runs seamlessly on blogs, guides, and business sites (auto-supports Indonesian &amp; English).',
        installTitle: 'Install in 3 Simple Steps',
        installSub: 'Follow the sequence below — no coding experience required.',
        step1Title: 'Enter your website domain',
        step1Desc: 'Connects a verification key directly to your site. For multi-domain CMS or theme developers, you may leave this blank.',
        step1Ph: 'Example: myblog.com (blank = auto-detect)',
        genBtn: 'Generate Code',
        genBtnBusy: 'Generating...',
        genBtnReadyStep2: 'Code Ready at Step 2 \u2193',
        genBtnReadyAdv: 'Code Updated \u2713',
        step2Title: 'Copy the 2 lines of code below',
        copyBtn: 'Copy Code',
        genKelolaBtn: 'Verify & Manage →',
        copyDone: 'Code Copied!',
        genNoteInit: 'Enter your website address in Step 1 to automatically include your site key.',
        genNoteEmpty: 'Left blank? Skip Step 1 and copy Step 2 directly — the domain is detected automatically.',
        genNoteInvalid: 'Enter a valid domain address (example: myblog.com).',
        genNoteSync: 'Custom key for {dom} is synced automatically to Step 2 & Widget Output.',
        genNoteReady: 'Custom key for {dom} is ready! Click Copy Code or open the Use AI Prompt tab in Step 3.',
        genNoteFail: 'Failed to generate code. Please try again.',
        genNoteNetErr: 'Network error. Please try again.',
        helpSummary: 'What is this code for?',
        helpLi1: 'Displays the comment box below your article content.',
        helpLi2: 'If <code class="inline">data-domain</code> is omitted, the widget automatically uses the active hostname (<code class="inline">location.hostname</code>) — ideal for CMS or themes deployed across multiple domains.',
        helpLi3: 'One-time initial verification (<code class="inline">data-verify</code> or <code class="inline">&lt;meta name="komen-verify"&gt;</code>) when first claiming at <strong>Manage Comments</strong>; once verified, the code expires for security and you can set an Owner PIN.',
        step3Title: 'Paste at the bottom of your article',
        step3Desc: 'Pick the installation method that fits your workflow:',
        tabManual: 'Manual / HTML',
        tabAi: 'Use AI Prompt',
        tabCms: 'Popular CMS',
        tabCustom: 'Custom CMS',
        manualP1: 'Switch your page editor or article template file to <strong>HTML / Code mode</strong>, then paste the snippet from Step 2 at the bottom (right after the article body or before <code class="inline">&lt;/article&gt;</code>). Save, and your comment box is live.',
        manualP2: 'Make sure not to paste it inside a visual rich-text editor so it does not render as plain text.',
        aiIntro: 'Click <strong>Copy AI Prompt</strong> below, then paste it into your preferred AI builder or coding assistant (ChatGPT, Claude, Gemini, Cursor, Bolt, Lovable, v0, etc.). The AI will place the Step 2 snippet cleanly in the right template.',
        aiStackLabel: 'What is your website built with?',
        aiOptAuto: 'Auto / Not sure',
        aiOptHtml: 'Plain HTML / Static template',
        aiOptReact: 'React / Next.js / Astro / Vite',
        aiOptPhp: 'PHP / Laravel / CodeIgniter',
        aiOptCms: 'WordPress / Blogger / Ghost / Webflow',
        copyAiBtn: 'Copy AI Prompt',
        promptDone: 'Prompt Copied!',
        aiNoteReady: 'The prompt already includes your custom verification key for {dom}.',
        aiNoteEmpty: 'Tip: enter your website domain in Step 1 first so your site key is included in the prompt.',
        cmsIntro: 'Add a <strong>Custom HTML</strong> block at the end of your article (or edit your theme post template), then paste the Step 2 snippet. Save or publish, and comments appear instantly. Choose your platform:',
        wpLi1: 'Open the page/post editor (or <em>single.php</em> template to show comments automatically on every article).',
        wpLi2: 'Add a <strong>Custom HTML</strong> block right below the article content (or use a plugin like <strong>WPCode</strong> set to <em>After Content</em>).',
        wpLi3: 'Paste the 2-line snippet from Step 2, then save or publish.',
        bgLi1: 'Open <strong>Theme</strong> &rarr; click the arrow next to Customize &rarr; <strong>Edit HTML</strong>.',
        bgLi2: 'Find the <code class="inline">&lt;data:post.body/&gt;</code> line in your post template section.',
        bgLi3: 'Paste the 2-line snippet from Step 2 right below it, then click <strong>Save</strong>.',
        ghLi1: 'Download your theme from <strong>Settings &rarr; Design &rarr; Change theme</strong> and open <code class="inline">post.hbs</code>.',
        ghLi2: 'Paste the 2-line snippet from Step 2 right below <code class="inline">{{content}}</code>.',
        ghLi3: 'Re-upload and activate the updated theme.',
        wfLi1: 'Open your article <strong>CMS Collection Page</strong> template in Webflow Designer.',
        wfLi2: 'Add an <strong>Embed</strong> (Custom Code) element below the article body block.',
        wfLi3: 'Paste the 2-line snippet from Step 2, save, and click <strong>Publish</strong>.',
        otLi1: 'Open your blog/article template in your platform editor.',
        otLi2: 'Add a <strong>Custom Liquid</strong> (Shopify), <strong>Embed HTML</strong> (Wix), or <strong>Code Block</strong> (Squarespace) block below the content.',
        otLi3: 'Paste the 2-line snippet from Step 2, then save and publish.',
        cusP1: 'Paste the Step 2 snippet into your article template or component (Next.js, Laravel, PHP, Django, Rails, Express, Go, etc.) right below the article content. The widget separates threads automatically per page URL.',
        cusP2: '<strong>Multi-Domain CMS / Theme Developer Scenario:</strong> If your CMS or theme will be installed by users across different domains, <strong>leave Step 1 blank</strong> and embed the snippet without <code class="inline">data-domain</code>. The widget automatically detects the live domain (<code class="inline">location.hostname</code>), and site owners simply add <code class="inline">&lt;meta name="komen-verify"&gt;</code> in <code class="inline">&lt;head&gt;</code> when claiming moderation at <a href="/kelola" style="color:var(--accent);font-weight:600;text-decoration:none;">Manage Comments</a>.',
        cusP3: 'If article URLs can change or use an SPA, add a <code class="inline">data-slug="/your-article"</code> attribute in <a href="#pengaturan-lanjutan" style="color:var(--accent);font-weight:600;text-decoration:none;">Advanced Settings</a> so comment history stays attached.',
        copyCusBtn: 'Copy Custom CMS Prompt',
        cusNote: 'Ready to hand off to your developer or AI coding assistant.',
        trust1Title: '100% Free, Unlimited Articles',
        trust1Desc: 'All core comment features are free forever for personal blogs, community journals, and business websites — with no page quotas or comment caps.',
        trust1Li1: 'Zero ads or sponsored links inside your comment widget',
        trust1Li2: 'No article limits or hidden subscription fees',
        trust2Title: 'Isolated Code &amp; Protected Privacy',
        trust2Desc: 'The widget runs in an isolated frame so it cannot read cookies, login sessions, or other form fields on your site. Reader data is never sold.',
        trust2Li1: 'New comments are held until you approve them',
        trust2Li2: 'Free to edit, remove, or uninstall the snippet anytime',
        approveTitle: 'How to Approve Comments',
        approveDesc: 'New comments are held automatically so your website stays clean and spam-free. Install the widget, verify domain ownership once at <strong>Manage Comments</strong> (/kelola), then set an <strong>Owner PIN</strong> to sign in from phones or other browsers.',
        approveBtn: 'Open Manage Comments',
        approveNote: 'Browser sessions last 90 days, and initial HTML verification codes expire right after first use so strangers cannot sign in using your public HTML.',
        trendDesc: 'Explore the 100 most actively discussed articles across the komen.web.id network with highlighted comment quotes and active sites.',
        trendDir: 'Sites directory &rarr;',
        advTitle: 'Need custom options? (Theme, colors, language, &amp; developer settings)',
        advSub: 'Optional — skip if you only need the clean default widget',
        advIntro: 'Select only the options you need — the snippet below (plus Step 2 and the AI Prompt tab) updates automatically. Default attributes are omitted to keep your markup clean.',
        advDomLabel: 'Your Website Address (<code class="inline">data-domain</code> &amp; verification key)',
        advDomPh: 'Example: myblog.com',
        advGenHintDefault: 'Synced with Step 1. Click Generate Code to create your domain verification key automatically.',
        advSlugLabel: 'Custom Page ID (<code class="inline">data-slug</code>)',
        advSlugPh: 'Blank = automatically use current page URL',
        advSlugHint: 'Useful for custom CMS/SPA routes or articles whose URLs might change.',
        advPpLabel: 'Comments per page (<code class="inline">data-per-page</code>)',
        advPpHint: 'Range 1–50 top-level comments (replies remain grouped with their parent).',
        advLangLabel: 'Widget Language (<code class="inline">data-lang</code>)',
        advLangAuto: 'Auto (follow &lt;html lang&gt;)',
        advLangId: 'Force Indonesian (id)',
        advLangEn: 'Force English (en)',
        advThemeLabel: 'Display Theme (<code class="inline">data-theme</code>)',
        advThemeLight: 'Light (light — default)',
        advThemeDark: 'Dark (dark)',
        advThemeAuto: 'Match device (auto)',
        advJsonldHint: 'Enabled automatically for search engines. Uncheck to disable.',
        advColorTitle: 'Custom widget colors',
        advColorHint: 'Customize button (<code class="inline">data-accent</code>), background, and text colors.',
        advMetaTitle: 'Verify via <code class="inline">&lt;meta&gt;</code> in <code class="inline">&lt;head&gt;</code>',
        advMetaHint: 'Move <code class="inline">data-verify</code> out of <code class="inline">&lt;div&gt;</code> to keep the embed markup clean.',
        advAccLabel: 'Accent (<code class="inline">data-accent</code>)',
        advBgLabel: 'Background (<code class="inline">data-bg</code>)',
        advTxtLabel: 'Text (<code class="inline">data-text</code>)',
        advOutLabel: 'Generated Widget Snippet',
        advSyncCustom: 'Custom options active — synced to Step 2',
        advSyncDefault: 'Automatically synced with Step 2',
        advMetaBoxPrefix: 'Paste this tag inside the <code style="display:inline;padding:1px 5px;border:none;">&lt;head&gt;</code> of your website:',
        advMetaPlaceholder: 'ENTER_VERIFICATION_KEY_FROM_STEP_1',
        copyAdvBtn: 'Copy Widget Code',
        resetAdvBtn: 'Reset to Default',
        closeTitle: 'Ready to host your first reader discussion?',
        closeSub: 'Install in 2 minutes or scan the QR code beside to open <strong>komen.web.id</strong> directly on your smartphone.',
        closeBtn: 'Install Now &mdash; Free',
        qrTitle: 'Open on Smartphone',
        qrSub: 'Scan with phone camera to open <code>https://komen.web.id</code>',
        presetLinkTitle: 'Open & customize this theme'
      }
    };

    function getSiteLang() {
      return window.__komenGetSiteLang ? window.__komenGetSiteLang() : 'id';
    }
    function pt(key) {
      var l = getSiteLang();
      return (PAGE_I18N[l] && PAGE_I18N[l][key]) || PAGE_I18N.id[key] || '';
    }

    function normalizeDomainInput(val) {
      return String(val || '').trim().toLowerCase().replace(/^https?:\\/\\//, '').replace(/\\/.*$/, '').replace(/:\\d+$/, '');
    }

    function isLikelyPublicDomain(host) {
      return !!(host && /^[a-z0-9.-]+\\.[a-z]{2,}$/i.test(host));
    }

    function sanitizeAttr(val) {
      return String(val || '').replace(/["'<>\\r\\n]+/g, '').trim();
    }

    function buildWidgetSnippet() {
      var attrs = [];
      if (currentDomain) attrs.push('data-domain="' + sanitizeAttr(currentDomain) + '"');
      var useMeta = !!(advMetaVerify && advMetaVerify.checked);
      if (currentVerify && !useMeta) {
        attrs.push('data-verify="' + sanitizeAttr(currentVerify) + '"');
      }
      var slugVal = advSlug ? sanitizeAttr(advSlug.value) : '';
      if (slugVal) attrs.push('data-slug="' + slugVal + '"');
      var langVal = advLang ? advLang.value : 'auto';
      if (langVal === 'id' || langVal === 'en') attrs.push('data-lang="' + langVal + '"');
      var themeVal = advTheme ? advTheme.value : 'light';
      if (themeVal === 'dark' || themeVal === 'auto') attrs.push('data-theme="' + themeVal + '"');
      var ppRaw = advPerPage ? parseInt(advPerPage.value, 10) : 10;
      if (!isNaN(ppRaw)) {
        var pp = Math.min(50, Math.max(1, ppRaw));
        if (pp !== 10) attrs.push('data-per-page="' + pp + '"');
      }
      if (advJsonld && !advJsonld.checked) attrs.push('data-jsonld="off"');
      if (advCustomColor && advCustomColor.checked) {
        var acc = advAccent ? sanitizeAttr(advAccent.value) : '';
        var bg = advBg ? sanitizeAttr(advBg.value) : '';
        var txt = advText ? sanitizeAttr(advText.value) : '';
        if (acc) attrs.push('data-accent="' + acc + '"');
        if (bg) attrs.push('data-bg="' + bg + '"');
        if (txt) attrs.push('data-text="' + txt + '"');
      }
      var attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
      return '<div id="komen-thread"' + attrStr + '></div>\\n<script src="${safeOrigin}/embed.js" async><\\/script>';
    }

    function syncWidgetSnippet() {
      if (advColorsBox && advCustomColor) {
        advColorsBox.classList.toggle('open', !!advCustomColor.checked);
      }
      if (advAccentHex && advAccent) advAccentHex.textContent = advAccent.value;
      if (advBgHex && advBg) advBgHex.textContent = advBg.value;
      if (advTextHex && advText) advTextHex.textContent = advText.value;

      var snippet = buildWidgetSnippet();
      if (code) code.textContent = snippet;
      if (advPreviewCode) advPreviewCode.textContent = snippet;

      var useMeta = !!(advMetaVerify && advMetaVerify.checked);
      if (advMetaBox && advMetaCode) {
        if (useMeta) {
          var metaVal = currentVerify ? sanitizeAttr(currentVerify) : pt('advMetaPlaceholder');
          advMetaCode.textContent = '<meta name="komen-verify" content="' + metaVal + '">';
          advMetaBox.classList.add('open');
        } else {
          advMetaBox.classList.remove('open');
        }
      }
      if (advSyncNote) {
        var hasCustom = snippet.indexOf('data-domain=') !== -1 ||
          snippet.indexOf('data-verify=') !== -1 ||
          snippet.indexOf('data-slug=') !== -1 ||
          snippet.indexOf('data-lang=') !== -1 ||
          snippet.indexOf('data-theme=') !== -1 ||
          snippet.indexOf('data-per-page=') !== -1 ||
          snippet.indexOf('data-jsonld=') !== -1 ||
          snippet.indexOf('data-accent=') !== -1 ||
          useMeta;
        advSyncNote.textContent = hasCustom ? pt('advSyncCustom') : pt('advSyncDefault');
      }
      updateAiPrompts();
    }

    function getCurrentSnippet() {
      return (code && code.textContent ? code.textContent.trim() : '') ||
        '<div id="komen-thread"></div>\\n<script src="${safeOrigin}/embed.js" async><\\/script>';
    }

    function updateAiPrompts() {
      var snippet = getCurrentSnippet();
      var stack = aiStack ? aiStack.value : 'auto';
      var isEn = getSiteLang() === 'en';
      var stackHint = '';
      if (isEn) {
        if (stack === 'html') {
          stackHint = 'Place it directly inside the HTML page or article template (do not inject it lazily via JS).';
        } else if (stack === 'react') {
          stackHint = 'Place the <div id="komen-thread" ...> element and script tag directly inside the SSR layout/template so it renders in initial HTML without hydration warnings.';
        } else if (stack === 'php') {
          stackHint = 'Place it directly inside the article view template (Blade/PHP/Twig) right below the article content.';
        } else if (stack === 'cms') {
          stackHint = 'Embed via a Custom HTML block or article CMS template directly below the post content (do not wrap inside another shortcode or iframe).';
        } else {
          stackHint = 'Match my project structure and place it directly inside the initial article HTML/template (avoid injecting from a separate JS helper unless needed).';
        }
        var domainLineEn = currentDomain ? 'My website domain is ' + currentDomain + '. ' : '';
        var verifyNoteAiEn = currentDomain
          ? '- Keep data-domain and data-verify intact so I can moderate comments at ${safeOrigin}/kelola.\\n'
          : '- Leave data-domain omitted so the widget automatically detects the live domain at runtime (location.hostname).\\n';
        var verifyNoteCustomEn = currentDomain
          ? '- Keep data-domain and data-verify exactly as shown above so ownership verification at ${safeOrigin}/kelola passes immediately.\\n'
          : '- Multi-domain CMS mode: omit data-domain so the widget automatically adapts to whatever domain the CMS is installed on (location.hostname), and expose a <meta name="komen-verify"> slot in <head> for site owners to verify at ${safeOrigin}/kelola.\\n';
        if (aiPromptCode) {
          aiPromptCode.textContent =
            'Please add the komen.web.id comment widget below every article/post on my website.\\n\\n' +
            domainLineEn + 'Use these exact 2 lines without removing or altering any attributes:\\n\\n' +
            snippet + '\\n\\n' +
            'Important notes:\\n' +
            '- ' + stackHint + '\\n' +
            verifyNoteAiEn +
            '- Do not wrap it in overflow:hidden or a fixed height because the comment iframe resizes dynamically.\\n' +
            '- Once done, tell me which file you updated and one sample article URL where it appears.';
        }
        if (customAiPromptCode) {
          customAiPromptCode.textContent =
            'Please integrate the komen.web.id comment widget into our custom CMS project.\\n\\n' +
            domainLineEn + 'Place this exact snippet inside the article detail template (server/SSR HTML output) right below the article content:\\n\\n' +
            snippet + '\\n\\n' +
            'Integration requirements:\\n' +
            verifyNoteCustomEn +
            '- If article URLs can change, pass a dynamic data-slug attribute (e.g. permalink or stable post slug) so comments stay bound to the right article.\\n' +
            '- Optional: configure data-lang="id|en", data-theme="light|dark|auto", and data-per-page="10" if needed.\\n' +
            '- Ensure the parent container height stays flexible and does not clip the iframe.\\n' +
            '- Once finished, share the modified template path and how to test one article URL.';
        }
      } else {
        if (stack === 'html') {
          stackHint = 'Taruh langsung di file HTML halaman/template artikel (bukan disuntikkan belakangan lewat JavaScript).';
        } else if (stack === 'react') {
          stackHint = 'Letakkan elemen <div id="komen-thread" ...> dan tag script langsung pada template SSR/layout halaman artikel agar terbaca di HTML awal dan tidak memicu error hidrasi.';
        } else if (stack === 'php') {
          stackHint = 'Masukkan langsung ke file template view artikel (Blade/PHP/Twig) tepat di bawah isi konten artikel.';
        } else if (stack === 'cms') {
          stackHint = 'Pasang melalui blok Custom HTML atau template artikel CMS tepat di bawah isi tulisan (jangan diubah menjadi shortcode atau iframe lain).';
        } else {
          stackHint = 'Sesuaikan dengan struktur proyek website saya dan taruh langsung di HTML awal halaman/template artikel (jangan disuntikkan lewat fungsi JS terpisah bila tidak perlu).';
        }
        var domainLineId = currentDomain ? 'Domain website saya adalah ' + currentDomain + '. ' : '';
        var verifyNoteAiId = currentDomain
          ? '- Pertahankan atribut data-domain dan data-verify apa adanya agar saya bisa mengelola komentar di ${safeOrigin}/kelola.\\n'
          : '- Biarkan tanpa atribut data-domain agar widget otomatis mendeteksi domain website saat dijalankan (location.hostname).\\n';
        var verifyNoteCustomId = currentDomain
          ? '- Pertahankan data-domain dan data-verify persis seperti di atas agar verifikasi kepemilikan di ${safeOrigin}/kelola langsung lolos.\\n'
          : '- Mode multi-domain CMS: biarkan tanpa data-domain sehingga widget otomatis mengikuti domain tempat CMS diinstal (location.hostname), dan sediakan slot <meta name="komen-verify"> di <head> agar pemilik situs kelak bisa verifikasi di ${safeOrigin}/kelola.\\n';
        if (aiPromptCode) {
          aiPromptCode.textContent =
            'Tolong pasangkan kolom komentar komen.web.id di bagian bawah setiap halaman artikel/tulisan pada website saya.\\n\\n' +
            domainLineId + 'Gunakan persis 2 baris kode berikut tanpa menghapus atau mengubah atributnya:\\n\\n' +
            snippet + '\\n\\n' +
            'Catatan penting:\\n' +
            '- ' + stackHint + '\\n' +
            verifyNoteAiId +
            '- Jangan membungkusnya dengan overflow:hidden atau tinggi tetap karena tinggi kolom komentar menyesuaikan otomatis.\\n' +
            '- Jika sudah selesai, beri tahu saya file mana yang diubah dan satu contoh URL artikel tempat widget tampil.';
        }
        if (customAiPromptCode) {
          customAiPromptCode.textContent =
            'Tolong integrasikan kolom komentar komen.web.id ke CMS buatan sendiri (custom) pada proyek ini.\\n\\n' +
            domainLineId + 'Tempel persis kode berikut di template detail artikel (output HTML server/SSR) tepat di bawah isi artikel:\\n\\n' +
            snippet + '\\n\\n' +
            'Kebutuhan integrasi:\\n' +
            verifyNoteCustomId +
            '- Jika URL artikel bisa berubah, tambahkan atribut data-slug dinamis (misal path permanen atau slug unik artikel) agar riwayat komentar tetap menempel pada artikel yang sama.\\n' +
            '- Opsional: gunakan data-lang="id" atau data-lang="en", data-theme="light|dark|auto", dan data-per-page="10" bila diperlukan.\\n' +
            '- Pastikan tinggi container fleksibel dan tidak memotong iframe komentar.\\n' +
            '- Setelah selesai, tunjukkan file template yang diubah dan cara menguji 1 URL artikel.';
        }
      }

      if (aiNote) {
        if (currentDomain && currentVerify) {
          aiNote.className = 'gen-note ready';
          aiNote.textContent = pt('aiNoteReady').replace('{dom}', currentDomain);
        } else {
          aiNote.className = 'gen-note';
          aiNote.textContent = pt('aiNoteEmpty');
        }
      }
    }

    function bindCopy(targetBtn, getText, defaultKey, doneKey) {
      if (!targetBtn) return;
      targetBtn.addEventListener('click', function () {
        var text = getText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            targetBtn.textContent = pt(doneKey);
            setTimeout(function () { targetBtn.textContent = pt(defaultKey); }, 1800);
          });
        }
      });
    }

    bindCopy(btn, function () { return code ? (code.textContent || '') : ''; }, 'copyBtn', 'copyDone');
    bindCopy(copyAdvBtn, function () { return advPreviewCode ? (advPreviewCode.textContent || '') : ''; }, 'copyAdvBtn', 'copyDone');
    bindCopy(copyAiBtn, function () { return aiPromptCode ? (aiPromptCode.textContent || '') : ''; }, 'copyAiBtn', 'promptDone');
    bindCopy(copyCustomAiBtn, function () { return customAiPromptCode ? (customAiPromptCode.textContent || '') : ''; }, 'copyCusBtn', 'promptDone');

    [advSlug, advPerPage, advLang, advTheme, advJsonld, advCustomColor, advAccent, advBg, advText, advMetaVerify].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', syncWidgetSnippet);
      el.addEventListener('change', syncWidgetSnippet);
    });

    if (resetAdvBtn) {
      resetAdvBtn.addEventListener('click', function () {
        if (advSlug) advSlug.value = '';
        if (advPerPage) advPerPage.value = '10';
        if (advLang) advLang.value = 'auto';
        if (advTheme) advTheme.value = 'light';
        if (advJsonld) advJsonld.checked = true;
        if (advCustomColor) advCustomColor.checked = false;
        if (advAccent) advAccent.value = '#2563eb';
        if (advBg) advBg.value = '#ffffff';
        if (advText) advText.value = '#0f172a';
        if (advMetaVerify) advMetaVerify.checked = false;
        syncWidgetSnippet();
      });
    }

    if (aiStack) aiStack.addEventListener('change', updateAiPrompts);

    var installTabs = document.querySelectorAll('.install-tab');
    var installPanels = document.querySelectorAll('.install-panel');
    for (var i = 0; i < installTabs.length; i++) {
      installTabs[i].addEventListener('click', function () {
        var target = this.getAttribute('data-install-tab');
        for (var j = 0; j < installTabs.length; j++) {
          var isActive = installTabs[j] === this;
          installTabs[j].classList.toggle('active', isActive);
          installTabs[j].setAttribute('aria-selected', isActive ? 'true' : 'false');
        }
        for (var k = 0; k < installPanels.length; k++) {
          installPanels[k].classList.toggle('active', installPanels[k].id === 'panel-' + target);
        }
      });
    }

    var cmsPills = document.querySelectorAll('.cms-pill');
    var cmsGuides = document.querySelectorAll('.cms-guide');
    for (var m = 0; m < cmsPills.length; m++) {
      cmsPills[m].addEventListener('click', function () {
        var targetCms = this.getAttribute('data-cms');
        for (var n = 0; n < cmsPills.length; n++) {
          cmsPills[n].classList.toggle('active', cmsPills[n] === this);
        }
        for (var p = 0; p < cmsGuides.length; p++) {
          cmsGuides[p].classList.toggle('active', cmsGuides[p].id === 'cms-' + targetCms);
        }
      });
    }

    updateAiPrompts();

    function renderGenNote() {
      var cls = genNoteState === 'sync' || genNoteState === 'ready' ? 'ready' : genNoteState === 'invalid' || genNoteState === 'fail' || genNoteState === 'neterr' ? 'error' : '';
      var text = '';
      if (genNoteState === 'empty') text = pt('genNoteEmpty');
      else if (genNoteState === 'invalid') text = pt('genNoteInvalid');
      else if (genNoteState === 'sync') text = pt('genNoteSync').replace('{dom}', genNoteDomain);
      else if (genNoteState === 'ready') text = pt('genNoteReady').replace('{dom}', genNoteDomain);
      else if (genNoteState === 'fail') text = pt('genNoteFail');
      else if (genNoteState === 'neterr') text = pt('genNoteNetErr');
      else text = pt('genNoteInit');

      if (genNote) { genNote.className = 'gen-note' + (cls ? ' ' + cls : ''); genNote.textContent = text; }
      if (genKelolaLink) {
        if ((genNoteState === 'sync' || genNoteState === 'ready') && genNoteDomain) {
          genKelolaLink.href = '/kelola?domain=' + encodeURIComponent(genNoteDomain);
          genKelolaLink.classList.remove('hidden');
        } else {
          genKelolaLink.classList.add('hidden');
        }
      }
      if (advGenNote) {
        advGenNote.className = 'adv-hint';
        advGenNote.style.color = cls === 'ready' ? 'var(--ok-text)' : cls === 'error' ? '#b91c1c' : 'var(--muted)';
        advGenNote.textContent = genNoteState === 'init' ? pt('advGenHintDefault') : text;
      }
    }

    function setGenNote(cls, text) {
      if (genNote) { genNote.className = 'gen-note' + (cls ? ' ' + cls : ''); genNote.textContent = text; }
      if (advGenNote) {
        advGenNote.className = 'adv-hint';
        advGenNote.style.color = cls === 'ready' ? 'var(--ok-text)' : cls === 'error' ? '#b91c1c' : 'var(--muted)';
        advGenNote.textContent = text;
      }
    }

    function setGenBusy(busy) {
      [genBtn, advGenBtn].forEach(function (b) {
        if (!b) return;
        b.disabled = busy;
        b.textContent = busy ? pt('genBtnBusy') : pt('genBtn');
      });
    }

    function handleDomainInput(sourceEl) {
      var rawVal = sourceEl ? sourceEl.value : '';
      if (genDomain && genDomain !== sourceEl) genDomain.value = rawVal;
      if (advDomain && advDomain !== sourceEl) advDomain.value = rawVal;
      if (genBtn) genBtn.textContent = pt('genBtn');
      if (advGenBtn) advGenBtn.textContent = pt('genBtn');

      var norm = normalizeDomainInput(rawVal);
      currentDomain = norm;
      if (norm !== lastVerifiedDomain) {
        currentVerify = '';
      }
      syncWidgetSnippet();

      if (domainDebounceTimer) {
        clearTimeout(domainDebounceTimer);
        domainDebounceTimer = null;
      }
      if (!isLikelyPublicDomain(norm)) {
        if (!norm) {
          genNoteState = 'empty';
          renderGenNote();
        }
        return;
      }

      domainDebounceTimer = setTimeout(function () {
        var targetDom = norm;
        fetch('/api/owner/challenge?domain=' + encodeURIComponent(targetDom))
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok || currentDomain !== targetDom) return;
            lastVerifiedDomain = res.data.domain || targetDom;
            currentDomain = lastVerifiedDomain;
            currentVerify = res.data.verifyCode || '';
            syncWidgetSnippet();
            genNoteState = 'sync';
            genNoteDomain = currentDomain;
            renderGenNote();
          })
          .catch(function () {});
      }, 450);
    }

    function generateForDomain(sourceInput) {
      if (domainDebounceTimer) {
        clearTimeout(domainDebounceTimer);
        domainDebounceTimer = null;
      }
      var rawVal = sourceInput ? sourceInput.value : (genDomain ? genDomain.value : '');
      var raw = normalizeDomainInput(rawVal);
      if (!raw || raw.indexOf('.') === -1) {
        genNoteState = 'invalid';
        renderGenNote();
        return;
      }
      var fromStep1 = !sourceInput || sourceInput === genDomain;
      if (genDomain && genDomain.value !== rawVal) genDomain.value = rawVal;
      if (advDomain && advDomain.value !== rawVal) advDomain.value = rawVal;
      setGenBusy(true);
      fetch('/api/owner/challenge?domain=' + encodeURIComponent(raw))
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (!res.ok) {
            genNoteState = 'customErr';
            setGenNote('error', (res.data && res.data.error) || pt('genNoteFail'));
            return;
          }
          lastVerifiedDomain = res.data.domain || '';
          currentDomain = lastVerifiedDomain;
          currentVerify = res.data.verifyCode || '';
          if (genDomain) genDomain.value = currentDomain;
          if (advDomain) advDomain.value = currentDomain;
          syncWidgetSnippet();
          genNoteState = 'ready';
          genNoteDomain = res.data.domain || currentDomain;
          renderGenNote();
          if (genBtn) genBtn.textContent = pt('genBtnReadyStep2');
          if (advGenBtn) advGenBtn.textContent = pt('genBtnReadyAdv');
          var step2El = document.getElementById('step-2-copy');
          if (step2El) {
            step2El.classList.add('step-ready');
            if (fromStep1 && step2El.scrollIntoView) {
              step2El.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
          }
        })
        .catch(function () {
          genNoteState = 'neterr';
          renderGenNote();
        })
        .finally(function () {
          if (genBtn) genBtn.disabled = false;
          if (advGenBtn) advGenBtn.disabled = false;
          if (genBtn && (genBtn.textContent === 'Membuat...' || genBtn.textContent === 'Generating...')) genBtn.textContent = pt('genBtn');
          if (advGenBtn && (advGenBtn.textContent === 'Membuat...' || advGenBtn.textContent === 'Generating...')) advGenBtn.textContent = pt('genBtn');
        });
    }

    if (genDomain) {
      genDomain.addEventListener('input', function () { handleDomainInput(genDomain); });
      genDomain.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); generateForDomain(genDomain); }
      });
    }
    if (advDomain) {
      advDomain.addEventListener('input', function () { handleDomainInput(advDomain); });
      advDomain.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); generateForDomain(advDomain); }
      });
    }
    if (genBtn) genBtn.addEventListener('click', function () { generateForDomain(genDomain); });
    if (advGenBtn) advGenBtn.addEventListener('click', function () { generateForDomain(advDomain); });

    // Interactive Live Demo in Hero + Hash helpers + Site Language Sync
    (function () {
      var advDetails = document.getElementById('pengaturan-lanjutan');
      if (advDetails && window.location.hash === '#pengaturan-lanjutan') {
        advDetails.open = true;
      }
      document.addEventListener('click', function (e) {
        var link = e.target && e.target.closest ? e.target.closest('a[href="#pengaturan-lanjutan"]') : null;
        if (link && advDetails) {
          advDetails.open = true;
        }
      });

      var demoFrame = document.getElementById('live-demo');
      var demoWidget = document.getElementById('demo-widget');
      var demoForm = document.getElementById('demo-form');
      var demoName = document.getElementById('demo-name');
      var demoText = document.getElementById('demo-text');
      var demoSubmit = document.getElementById('demo-submit');
      var demoTypingFeedback = document.getElementById('demo-typing-feedback');
      var demoCount = document.getElementById('demo-count');
      var demoToast = document.getElementById('demo-toast');
      var demoToastTitle = document.getElementById('demo-toast-title');
      var demoToastSub = document.getElementById('demo-toast-sub');
      var demoToastClose = document.getElementById('demo-toast-close');
      var demoList = document.getElementById('demo-list');
      var demoHeadLabel = document.getElementById('demo-head-label');
      var demoPresetName = document.getElementById('demo-preset-name');
      var themeBtns = document.querySelectorAll('[data-demo-theme]');
      var langBtns = document.querySelectorAll('[data-demo-lang]');
      var currentDemoLang = getSiteLang();
      var demoTotalCount = 2;
      var demoToastTimer = null;
      var demoCycleTimer = null;
      var demoResumeTimer = null;
      var demoPresetIdx = 0;

      var DEMO_PRESETS = [
        {
          id: 'emerald',
          name: 'Emerald Editorial',
          isDark: false,
          vars: {
            '--dw-bg': '#ffffff',
            '--dw-surface': '#f2f7f4',
            '--dw-input-bg': '#ffffff',
            '--dw-border': '#cfe3d8',
            '--dw-input-border': '#b7d4c4',
            '--dw-head-bg': '#f6faf8',
            '--dw-head-border': '#cfe3d8',
            '--dw-toggle-bg': '#ffffff',
            '--dw-toggle-border': '#cbd5e1',
            '--dw-text': '#0f291e',
            '--dw-body': '#1f3d2f',
            '--dw-muted': '#557164',
            '--dw-accent': '#059669',
            '--dw-accent-hover': '#047857',
            '--dw-accent-rgb': '5, 150, 105',
            '--dw-badge-bg': '#ecfdf5',
            '--dw-badge-border': '#a7f3d0',
            '--dw-badge-text': '#047857',
            '--dw-reply-bg': '#f2f7f4',
            '--dw-reply-border': '#cfe3d8',
            '--dw-reply-line': '#34d399',
            '--dw-ok-bg': '#ecfdf5',
            '--dw-ok-border': '#a7f3d0',
            '--dw-ok-text': '#065f46'
          }
        },
        {
          id: 'midnight',
          name: 'Midnight Glass',
          isDark: true,
          vars: {
            '--dw-bg': '#111827',
            '--dw-surface': '#162033',
            '--dw-input-bg': '#0b1120',
            '--dw-border': '#293548',
            '--dw-input-border': '#3b4b66',
            '--dw-head-bg': '#0d1422',
            '--dw-head-border': '#293548',
            '--dw-toggle-bg': '#0b1120',
            '--dw-toggle-border': '#334663',
            '--dw-text': '#f8fafc',
            '--dw-body': '#cbd5e1',
            '--dw-muted': '#94a3b8',
            '--dw-accent': '#0ea5e9',
            '--dw-accent-hover': '#0284c7',
            '--dw-accent-rgb': '14, 165, 233',
            '--dw-badge-bg': 'rgba(14, 165, 233, 0.2)',
            '--dw-badge-border': 'rgba(56, 189, 248, 0.36)',
            '--dw-badge-text': '#7dd3fc',
            '--dw-reply-bg': '#162033',
            '--dw-reply-border': '#293548',
            '--dw-reply-line': 'rgba(56, 189, 248, 0.5)',
            '--dw-ok-bg': '#062c22',
            '--dw-ok-border': 'rgba(52, 211, 153, 0.38)',
            '--dw-ok-text': '#6ee7b7'
          }
        },
        {
          id: 'terracotta',
          name: 'Warm Terracotta',
          isDark: false,
          vars: {
            '--dw-bg': '#ffffff',
            '--dw-surface': '#fef2e8',
            '--dw-input-bg': '#ffffff',
            '--dw-border': '#f3d8c4',
            '--dw-input-border': '#e8bfa0',
            '--dw-head-bg': '#fff8f2',
            '--dw-head-border': '#f3d8c4',
            '--dw-toggle-bg': '#ffffff',
            '--dw-toggle-border': '#e8bfa0',
            '--dw-text': '#2c1810',
            '--dw-body': '#4a2c20',
            '--dw-muted': '#8c6252',
            '--dw-accent': '#c2410c',
            '--dw-accent-hover': '#9a3412',
            '--dw-accent-rgb': '194, 65, 12',
            '--dw-badge-bg': '#fff7ed',
            '--dw-badge-border': '#fed7aa',
            '--dw-badge-text': '#c2410c',
            '--dw-reply-bg': '#fef2e8',
            '--dw-reply-border': '#f3d8c4',
            '--dw-reply-line': '#fb923c',
            '--dw-ok-bg': '#ecfdf5',
            '--dw-ok-border': '#a7f3d0',
            '--dw-ok-text': '#065f46'
          }
        },
        {
          id: 'violet',
          name: 'Royal Violet',
          isDark: false,
          vars: {
            '--dw-bg': '#ffffff',
            '--dw-surface': '#f3f0ff',
            '--dw-input-bg': '#ffffff',
            '--dw-border': '#ddd6fe',
            '--dw-input-border': '#c4b5fd',
            '--dw-head-bg': '#f8f6ff',
            '--dw-head-border': '#ddd6fe',
            '--dw-toggle-bg': '#ffffff',
            '--dw-toggle-border': '#c4b5fd',
            '--dw-text': '#1e1b4b',
            '--dw-body': '#312e81',
            '--dw-muted': '#6b689c',
            '--dw-accent': '#7c3aed',
            '--dw-accent-hover': '#6d28d9',
            '--dw-accent-rgb': '124, 58, 237',
            '--dw-badge-bg': '#f5f3ff',
            '--dw-badge-border': '#ddd6fe',
            '--dw-badge-text': '#6d28d9',
            '--dw-reply-bg': '#f3f0ff',
            '--dw-reply-border': '#ddd6fe',
            '--dw-reply-line': '#a78bfa',
            '--dw-ok-bg': '#ecfdf5',
            '--dw-ok-border': '#a7f3d0',
            '--dw-ok-text': '#065f46'
          }
        },
        {
          id: 'rose',
          name: 'Rose Noir',
          isDark: true,
          vars: {
            '--dw-bg': '#20181d',
            '--dw-surface': '#2a1f26',
            '--dw-input-bg': '#181216',
            '--dw-border': '#442e3b',
            '--dw-input-border': '#5d3f51',
            '--dw-head-bg': '#181216',
            '--dw-head-border': '#442e3b',
            '--dw-toggle-bg': '#181216',
            '--dw-toggle-border': '#5d3f51',
            '--dw-text': '#fdf2f8',
            '--dw-body': '#f5d0fe',
            '--dw-muted': '#b894aa',
            '--dw-accent': '#e11d48',
            '--dw-accent-hover': '#be123c',
            '--dw-accent-rgb': '225, 29, 72',
            '--dw-badge-bg': 'rgba(225, 29, 72, 0.22)',
            '--dw-badge-border': 'rgba(251, 113, 133, 0.38)',
            '--dw-badge-text': '#fda4af',
            '--dw-reply-bg': '#2a1f26',
            '--dw-reply-border': '#442e3b',
            '--dw-reply-line': 'rgba(251, 113, 133, 0.5)',
            '--dw-ok-bg': '#062c22',
            '--dw-ok-border': 'rgba(52, 211, 153, 0.38)',
            '--dw-ok-text': '#6ee7b7'
          }
        },
        {
          id: 'oceanic',
          name: 'Oceanic Teal',
          isDark: false,
          vars: {
            '--dw-bg': '#ffffff',
            '--dw-surface': '#ebf7f7',
            '--dw-input-bg': '#ffffff',
            '--dw-border': '#c7e3e6',
            '--dw-input-border': '#a6d2d6',
            '--dw-head-bg': '#f3fbfb',
            '--dw-head-border': '#c7e3e6',
            '--dw-toggle-bg': '#ffffff',
            '--dw-toggle-border': '#a6d2d6',
            '--dw-text': '#0f2a2e',
            '--dw-body': '#1e464d',
            '--dw-muted': '#577b82',
            '--dw-accent': '#0d9488',
            '--dw-accent-hover': '#0f766e',
            '--dw-accent-rgb': '13, 148, 136',
            '--dw-badge-bg': '#f0fdfa',
            '--dw-badge-border': '#99f6e4',
            '--dw-badge-text': '#0f766e',
            '--dw-reply-bg': '#ebf7f7',
            '--dw-reply-border': '#c7e3e6',
            '--dw-reply-line': '#2dd4bf',
            '--dw-ok-bg': '#ecfdf5',
            '--dw-ok-border': '#a7f3d0',
            '--dw-ok-text': '#065f46'
          }
        },
        {
          id: 'crimson',
          name: 'Crimson Studio',
          isDark: true,
          vars: {
            '--dw-bg': '#1f0d13',
            '--dw-surface': '#2b131b',
            '--dw-input-bg': '#16090d',
            '--dw-border': '#4a212e',
            '--dw-input-border': '#632c3d',
            '--dw-head-bg': '#16090d',
            '--dw-head-border': '#4a212e',
            '--dw-toggle-bg': '#16090d',
            '--dw-toggle-border': '#632c3d',
            '--dw-text': '#fef2f2',
            '--dw-body': '#fecdd3',
            '--dw-muted': '#c99ca6',
            '--dw-accent': '#dc2626',
            '--dw-accent-hover': '#b91c1c',
            '--dw-accent-rgb': '220, 38, 38',
            '--dw-badge-bg': 'rgba(220, 38, 38, 0.22)',
            '--dw-badge-border': 'rgba(248, 113, 113, 0.4)',
            '--dw-badge-text': '#fca5a5',
            '--dw-reply-bg': '#2b131b',
            '--dw-reply-border': '#4a212e',
            '--dw-reply-line': 'rgba(248, 113, 113, 0.5)',
            '--dw-ok-bg': '#062c22',
            '--dw-ok-border': 'rgba(52, 211, 153, 0.38)',
            '--dw-ok-text': '#6ee7b7'
          }
        },
        {
          id: 'teal-slate',
          name: 'Teal Slate',
          isDark: true,
          vars: {
            '--dw-bg': '#092229',
            '--dw-surface': '#0e303a',
            '--dw-input-bg': '#06181d',
            '--dw-border': '#1a4a57',
            '--dw-input-border': '#256475',
            '--dw-head-bg': '#06181d',
            '--dw-head-border': '#1a4a57',
            '--dw-toggle-bg': '#06181d',
            '--dw-toggle-border': '#256475',
            '--dw-text': '#ecfeff',
            '--dw-body': '#cffafe',
            '--dw-muted': '#8ab7c2',
            '--dw-accent': '#0891b2',
            '--dw-accent-hover': '#0e7490',
            '--dw-accent-rgb': '8, 145, 178',
            '--dw-badge-bg': 'rgba(6, 182, 212, 0.22)',
            '--dw-badge-border': 'rgba(34, 211, 238, 0.38)',
            '--dw-badge-text': '#67e8f9',
            '--dw-reply-bg': '#0e303a',
            '--dw-reply-border': '#1a4a57',
            '--dw-reply-line': 'rgba(34, 211, 238, 0.5)',
            '--dw-ok-bg': '#062c22',
            '--dw-ok-border': 'rgba(52, 211, 153, 0.38)',
            '--dw-ok-text': '#6ee7b7'
          }
        },
        {
          id: 'amber',
          name: 'Amber Espresso',
          isDark: true,
          vars: {
            '--dw-bg': '#1f150a',
            '--dw-surface': '#2b1e0f',
            '--dw-input-bg': '#170f07',
            '--dw-border': '#4a341b',
            '--dw-input-border': '#634625',
            '--dw-head-bg': '#170f07',
            '--dw-head-border': '#4a341b',
            '--dw-toggle-bg': '#170f07',
            '--dw-toggle-border': '#634625',
            '--dw-text': '#fffbeb',
            '--dw-body': '#fde68a',
            '--dw-muted': '#bfa582',
            '--dw-accent': '#d97706',
            '--dw-accent-hover': '#b45309',
            '--dw-accent-rgb': '217, 119, 6',
            '--dw-badge-bg': 'rgba(217, 119, 6, 0.24)',
            '--dw-badge-border': 'rgba(251, 191, 36, 0.42)',
            '--dw-badge-text': '#fde68a',
            '--dw-reply-bg': '#2b1e0f',
            '--dw-reply-border': '#4a341b',
            '--dw-reply-line': 'rgba(251, 191, 36, 0.5)',
            '--dw-ok-bg': '#062c22',
            '--dw-ok-border': 'rgba(52, 211, 153, 0.38)',
            '--dw-ok-text': '#6ee7b7'
          }
        }
      ];

      function applyDemoPreset(idx) {
        var preset = DEMO_PRESETS[idx % DEMO_PRESETS.length];
        if (!preset || !demoFrame) return;
        demoPresetIdx = idx % DEMO_PRESETS.length;
        var keys = Object.keys(preset.vars);
        for (var i = 0; i < keys.length; i++) {
          demoFrame.style.setProperty(keys[i], preset.vars[keys[i]]);
        }
        demoFrame.classList.toggle('is-dark', preset.isDark);
        if (demoWidget) demoWidget.classList.toggle('is-dark', preset.isDark);
        if (demoPresetName) {
          var presetBase = (typeof getSiteLang === 'function' && getSiteLang() === 'en') ? '/demo-widget.html' : '/ambil-kode-widget.html';
          demoPresetName.textContent = preset.name;
          demoPresetName.setAttribute('href', presetBase + '?preset=' + encodeURIComponent(preset.id) + '#customized');
        }
        for (var u = 0; u < themeBtns.length; u++) {
          var tMode = themeBtns[u].getAttribute('data-demo-theme');
          themeBtns[u].classList.toggle('active', preset.isDark ? tMode === 'dark' : tMode === 'light');
        }
      }

      function stopDemoCycle() {
        if (demoCycleTimer) {
          clearInterval(demoCycleTimer);
          demoCycleTimer = null;
        }
      }

      function startDemoCycle() {
        stopDemoCycle();
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        demoCycleTimer = setInterval(function () {
          applyDemoPreset((demoPresetIdx + 1) % DEMO_PRESETS.length);
        }, 3000);
      }

      if (demoPresetName) {
        demoPresetName.addEventListener('mouseenter', function () {
          if (demoResumeTimer) { clearTimeout(demoResumeTimer); demoResumeTimer = null; }
          stopDemoCycle();
        });
        demoPresetName.addEventListener('mouseleave', function () {
          startDemoCycle();
        });
      }

      var i18n = {
        id: {
          headTitle: 'Live Preview • Bisa diklik',
          namePh: 'Nama Anda *',
          textPh: 'Tulis komentar percobaan di sini...',
          submit: 'Kirim Komentar',
          countUnit: 'komentar',
          justNow: 'Baru saja',
          parentTime: '2 jam lalu',
          replyTime: '1 jam lalu',
          pendingTag: 'Masuk antrean moderasi',
          readyText: 'Siap dikirim',
          emptyErrTitle: 'Isi nama dan komentar percobaan terlebih dahulu.',
          emptyErrSub: 'Kedua kolom diperlukan sebelum mengirim pratinjau.',
          postedTitle: 'Komentar masuk antrean moderasi pra-tayang.',
          postedSub: 'Di website asli, cukup buka /kelola untuk menyetujui atau membalas.',
          sampleParent: 'Penjelasannya runtut dan praktis. Akhirnya ketemu juga form komentar gratis yang ringan dan gampang dipasang. Terima kasih!',
          sampleReply: 'Sama-sama Mbak Marsha, semoga komentar dari pembaca blognya makin ramai ya!'
        },
        en: {
          headTitle: 'Live Preview • Interactive',
          namePh: 'Your Name *',
          textPh: 'Write a test comment here...',
          submit: 'Post Comment',
          countUnit: 'comments',
          justNow: 'Just now',
          parentTime: '2 hours ago',
          replyTime: '1 hour ago',
          pendingTag: 'Queued for moderation',
          readyText: 'Ready to post',
          emptyErrTitle: 'Please enter both your name and a test comment.',
          emptyErrSub: 'Both fields are required to preview a comment.',
          postedTitle: 'Comment added to pre-publish moderation queue.',
          postedSub: 'On your live site, simply visit /kelola to approve or reply.',
          sampleParent: 'Clear and practical guide. Finally found a lightweight, free comment form that is easy to install. Thank you!',
          sampleReply: "You're welcome, Marsha! Hope your blog reader comments keep growing!"
        }
      };

      function refreshCount() {
        if (demoCount) {
          demoCount.textContent = demoTotalCount + ' ' + i18n[currentDemoLang].countUnit;
        }
      }

      function refreshTypingFeedback() {
        var nameVal = demoName ? String(demoName.value || '').trim() : '';
        var textVal = demoText ? String(demoText.value || '') : '';
        var trimmedText = textVal.trim();
        var active = (document.activeElement === demoName || document.activeElement === demoText) || Boolean(nameVal || trimmedText);
        if (demoForm) demoForm.classList.toggle('is-typing', active);
        if (!demoTypingFeedback) return;
        if (nameVal && trimmedText) {
          demoTypingFeedback.textContent = i18n[currentDemoLang].readyText + ' (' + textVal.length + '/400)';
          demoTypingFeedback.classList.add('visible', 'ready');
        } else if (textVal.length > 0 || nameVal.length > 0) {
          demoTypingFeedback.textContent = textVal.length + '/400';
          demoTypingFeedback.classList.add('visible');
          demoTypingFeedback.classList.remove('ready');
        } else {
          demoTypingFeedback.textContent = '';
          demoTypingFeedback.classList.remove('visible', 'ready');
        }
      }

      function setDemoLang(lang) {
        var targetLang = lang === 'en' ? 'en' : 'id';
        currentDemoLang = targetLang;
        for (var k = 0; k < langBtns.length; k++) {
          langBtns[k].classList.toggle('active', langBtns[k].getAttribute('data-demo-lang') === targetLang);
        }
        var dict = i18n[targetLang];
        if (demoHeadLabel) demoHeadLabel.textContent = dict.headTitle;
        if (demoName) demoName.placeholder = dict.namePh;
        if (demoText) demoText.placeholder = dict.textPh;
        if (demoSubmit) demoSubmit.textContent = dict.submit;
        var pEl = document.querySelector('[data-demo-sample="parent"]');
        var rEl = document.querySelector('[data-demo-sample="reply"]');
        var ptEl = document.querySelector('[data-demo-time="parent"]');
        var rtEl = document.querySelector('[data-demo-time="reply"]');
        if (pEl) pEl.textContent = dict.sampleParent;
        if (rEl) rEl.textContent = dict.sampleReply;
        if (ptEl) ptEl.textContent = dict.parentTime;
        if (rtEl) rtEl.textContent = dict.replyTime;
        refreshCount();
        refreshTypingFeedback();
      }

      function showDemoToast(title, sub, isErr) {
        if (!demoToast) return;
        if (demoToastTimer) {
          clearTimeout(demoToastTimer);
          demoToastTimer = null;
        }
        if (demoToastTitle) demoToastTitle.textContent = title || '';
        if (demoToastSub) demoToastSub.textContent = sub || '';
        demoToast.classList.toggle('is-error', Boolean(isErr));
        demoToast.classList.remove('open');
        void demoToast.offsetWidth;
        demoToast.classList.add('open');
        demoToastTimer = setTimeout(function () {
          demoToast.classList.remove('open');
        }, 5500);
      }

      if (demoToastClose && demoToast) {
        demoToastClose.addEventListener('click', function () {
          demoToast.classList.remove('open');
          if (demoToastTimer) {
            clearTimeout(demoToastTimer);
            demoToastTimer = null;
          }
        });
      }

      [demoName, demoText].forEach(function (el) {
        if (!el) return;
        el.addEventListener('focus', function () {
          refreshTypingFeedback();
          if (demoResumeTimer) {
            clearTimeout(demoResumeTimer);
            demoResumeTimer = null;
          }
          stopDemoCycle();
        });
        el.addEventListener('blur', function () {
          refreshTypingFeedback();
          if (demoResumeTimer) clearTimeout(demoResumeTimer);
          demoResumeTimer = setTimeout(function () {
            if (document.activeElement !== demoName && document.activeElement !== demoText) {
              startDemoCycle();
            }
          }, 3000);
        });
        el.addEventListener('input', refreshTypingFeedback);
      });

      for (var t = 0; t < themeBtns.length; t++) {
        themeBtns[t].addEventListener('click', function () {
          var wantDark = this.getAttribute('data-demo-theme') === 'dark';
          var nextIdx = -1;
          for (var step = 1; step <= DEMO_PRESETS.length; step++) {
            var cand = (demoPresetIdx + step) % DEMO_PRESETS.length;
            if (DEMO_PRESETS[cand].isDark === wantDark) {
              nextIdx = cand;
              break;
            }
          }
          if (nextIdx >= 0) applyDemoPreset(nextIdx);
          startDemoCycle();
        });
      }

      window.__komenApplyDemoPreset = applyDemoPreset;
      applyDemoPreset(typeof window.__komenHeroPresetIdx === 'number' ? window.__komenHeroPresetIdx : 0);
      startDemoCycle();

      for (var l = 0; l < langBtns.length; l++) {
        langBtns[l].addEventListener('click', function () {
          setDemoLang(this.getAttribute('data-demo-lang') === 'en' ? 'en' : 'id');
        });
      }

      if (demoList) {
        demoList.addEventListener('click', function (e) {
          var target = e.target;
          while (target && target !== demoList && (!target.classList || !target.classList.contains('demo-love'))) {
            target = target.parentNode;
          }
          if (!target || target === demoList) return;
          var countSpan = target.querySelector('span:last-child');
          var base = parseInt(target.getAttribute('data-demo-love') || '0', 10) || 0;
          var isLoved = target.classList.toggle('loved');
          target.setAttribute('aria-pressed', isLoved ? 'true' : 'false');
          if (countSpan) countSpan.textContent = String(isLoved ? base + 1 : base);
        });
      }

      if (demoForm) {
        demoForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var nameVal = demoName ? String(demoName.value || '').trim() : '';
          var textVal = demoText ? String(demoText.value || '').trim() : '';
          var dict = i18n[currentDemoLang];
          if (!nameVal || !textVal) {
            showDemoToast(dict.emptyErrTitle, dict.emptyErrSub, true);
            if (!nameVal && demoName) demoName.focus();
            else if (!textVal && demoText) demoText.focus();
            return;
          }
          if (demoList) {
            var li = document.createElement('li');
            li.className = 'demo-item is-new';

            var meta = document.createElement('div');
            meta.className = 'demo-meta';

            var authorWrap = document.createElement('span');
            authorWrap.className = 'demo-author-wrap';
            var authorEl = document.createElement('span');
            authorEl.className = 'demo-author';
            authorEl.textContent = nameVal;
            var pendingEl = document.createElement('span');
            pendingEl.className = 'demo-pending-note';
            pendingEl.textContent = '• ' + dict.pendingTag;
            authorWrap.appendChild(authorEl);
            authorWrap.appendChild(pendingEl);

            var timeEl = document.createElement('span');
            timeEl.className = 'demo-time';
            timeEl.textContent = dict.justNow;

            meta.appendChild(authorWrap);
            meta.appendChild(timeEl);

            var p = document.createElement('p');
            p.className = 'demo-text';
            p.textContent = textVal;

            var loveBtn = document.createElement('button');
            loveBtn.type = 'button';
            loveBtn.className = 'demo-love';
            loveBtn.setAttribute('data-demo-love', '0');
            loveBtn.setAttribute('aria-pressed', 'false');
            loveBtn.innerHTML = '<span class="demo-heart">&hearts;</span> <span>0</span>';

            li.appendChild(meta);
            li.appendChild(p);
            li.appendChild(loveBtn);
            demoList.insertBefore(li, demoList.firstChild);
          }
          demoTotalCount += 1;
          refreshCount();
          if (demoText) demoText.value = '';
          refreshTypingFeedback();
          showDemoToast(dict.postedTitle, dict.postedSub, false);
        });
      }

      window.__komenApplyPageLang = function (lang) {
        var dict = PAGE_I18N[lang === 'en' ? 'en' : 'id'] || PAGE_I18N.id;
        document.title = dict.docTitle;
        var nodes = document.querySelectorAll('[data-p-i18n]');
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          var k = el.getAttribute('data-p-i18n');
          if (k && Object.prototype.hasOwnProperty.call(dict, k)) {
            el.innerHTML = dict[k];
          }
        }
        var phs = document.querySelectorAll('[data-p-ph]');
        for (var j = 0; j < phs.length; j++) {
          var pEl = phs[j];
          var pk = pEl.getAttribute('data-p-ph');
          if (pk && Object.prototype.hasOwnProperty.call(dict, pk)) {
            pEl.setAttribute('placeholder', dict[pk]);
          }
        }
        if (demoPresetName) {
          var presetLangBase = lang === 'en' ? '/demo-widget.html' : '/ambil-kode-widget.html';
          var curPreset = DEMO_PRESETS[demoPresetIdx % DEMO_PRESETS.length];
          demoPresetName.setAttribute('title', dict.presetLinkTitle);
          if (curPreset) demoPresetName.setAttribute('href', presetLangBase + '?preset=' + encodeURIComponent(curPreset.id) + '#customized');
        }
        renderGenNote();
        syncWidgetSnippet();
        setDemoLang(lang);
      };

      window.__komenApplyPageLang(getSiteLang());

      (function () {
        var mgHero = document.getElementById('midnight-hero');
        if (!mgHero) return;
        function syncHeaderGlass() {
          var isDesktop = window.innerWidth >= 1024;
          if (!isDesktop) {
            document.body.classList.remove('mg-at-top');
            return;
          }
          var rect = mgHero.getBoundingClientRect();
          document.body.classList.toggle('mg-at-top', rect.bottom > 96);
        }
        if ('IntersectionObserver' in window) {
          var io = new IntersectionObserver(function () {
            syncHeaderGlass();
          }, { threshold: [0, 0.08, 0.15, 0.5, 1] });
          io.observe(mgHero);
        }
        window.addEventListener('scroll', syncHeaderGlass, { passive: true });
        window.addEventListener('resize', syncHeaderGlass, { passive: true });
        syncHeaderGlass();
      })();
    })();
  </script>
</body>
</html>`;
}

function sanitizeSafeSlug(rawSlug: string): string {
  const cleaned = String(rawSlug || '/').replace(/[\r\n\t]+/g, '').trim();
  if (!cleaned) return '/';
  const withSlash = cleaned.startsWith('/') ? cleaned : '/' + cleaned;
  return withSlash.replace(/^\/{2,}/, '/').slice(0, 300);
}

function formatPreviewShortDate(raw?: string): string {
  if (!raw) return '';
  try {
    const s = String(raw);
    const iso = /Z$|[+-]\d{2}:\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' });
  } catch (_e) {
    return '';
  }
}

export function getWorkerLandingHTML(origin: string, _leaderboard?: LandingLeaderboardData): string {
  return getWorkerLandingTemplate(origin);
}

function escapePublicHtml(str: string): string {
  return String(str == null ? '' : str).replace(/[&<>"']/g, (m) => {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[m] || m;
  });
}

function isSafePublicDomain(domain: string): boolean {
  const d = String(domain || '').trim().toLowerCase();
  if (!d || d.length > 253 || !d.includes('.') || d.startsWith('.') || d.endsWith('.') || d.includes('..')) {
    return false;
  }
  return /^[a-z0-9.-]+$/.test(d);
}

export function getPublicUsersTemplate(origin: string = ''): string {
  const safeOrigin = String(origin || 'https://komen.web.id').trim().replace(/\/+$/, '').replace(/[<>"'&]/g, '') || 'https://komen.web.id';
  const dirTitle = 'Direktori Situs Pengguna Widget Komentar – komen.web.id';
  const dirDesc = 'Jelajahi daftar website dan blog aktif yang memakai widget komentar gratis komen.web.id. Cepat, ringan, bebas iklan, tanpa akun pembaca baru.';
  const dirSeoHead = buildStandardSeoMetaAndJsonLd({
    lang: 'id',
    title: dirTitle,
    description: dirDesc,
    canonicalUrl: `${safeOrigin}/pengguna`,
    idUrl: `${safeOrigin}/pengguna`,
    xDefaultUrl: `${safeOrigin}/pengguna`,
    breadcrumbs: [
      { name: 'Beranda', url: `${safeOrigin}/` },
      { name: 'Direktori Situs Pengguna', url: `${safeOrigin}/pengguna` },
    ],
    faqs: [
      {
        question: 'Bagaimana agar website saya masuk ke direktori pengguna komen.web.id?',
        answer: 'Pasang widget komen.web.id di situs Anda lalu ajukan tampil di direktori publik melalui panel moderasi di /kelola.',
      },
      {
        question: 'Apakah semua domain baru otomatis tampil di direktori ini?',
        answer: 'Tidak. Semua domain baru bersifat privat secara default sampai pemilik atau admin menyetujui tampil di publik.',
      },
    ],
  });
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${dirTitle}</title>
  <meta name="description" content="${dirDesc}" />
${FAVICON_HEAD_TAGS}
  ${dirSeoHead}
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 18px;
      line-height: 1.7;
    }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap {
      width: min(1320px, calc(100% - clamp(52px, 14vw, 220px)));
      margin: 0 auto;
      padding: 0;
    }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 82px;
      padding: 14px 0;
      flex-wrap: wrap;
    }
    ${BRAND_LOCKUP_CSS}
    .nav-links {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px 24px;
      font-size: 17px;
      font-weight: 600;
    }
    main { padding: 44px 0 64px; }
    h1 {
      margin: 0 0 12px;
      font-size: clamp(30px, 3.6vw, 44px);
      line-height: 1.2;
      letter-spacing: -0.02em;
    }
    .lead {
      margin: 0 0 32px;
      color: var(--muted);
      font-size: clamp(18px, 1.5vw, 21px);
      line-height: 1.65;
      max-width: 1080px;
    }
    .site-grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 18px;
    }
    .site-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.15s ease;
    }
    .site-card:hover { border-color: #93c5fd; }
    .site-link {
      font-weight: 700;
      font-size: 20px;
      color: var(--accent);
      word-break: break-word;
    }
    .site-label {
      font-size: 16.5px;
      color: var(--muted);
      line-height: 1.55;
      word-break: break-word;
    }
    .empty-state {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 14px;
      padding: 40px 24px;
      text-align: center;
      color: var(--muted);
      font-size: 18px;
    }
    .note {
      margin-top: 28px;
      font-size: 16px;
      color: var(--muted);
    }
    ${SITE_LANG_TOGGLE_CSS}
    ${SHARED_FOOTER_CSS}
    @media (max-width: 720px) {
      .wrap { width: min(1320px, calc(100% - 24px)); }
      .nav {
        flex-wrap: nowrap;
        min-height: 50px;
        padding: 7px 0;
        gap: 8px;
      }
      .nav-links {
        flex-wrap: nowrap;
        gap: 10px;
        font-size: 13px;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .nav-links::-webkit-scrollbar { display: none; }
      .nav-links a { white-space: nowrap; flex-shrink: 0; }
    }
    @media (max-width: 640px) {
      body { font-size: 17px; }
      main { padding: 24px 0 48px; }
      .site-grid { grid-template-columns: 1fr; }
      .site-card { padding: 18px 20px; }
    }
    .community-box {
      margin-top: 34px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px 26px;
    }
    .community-box h2 {
      margin: 0 0 6px;
      font-size: 20px;
      color: var(--text);
    }
    .community-box p {
      margin: 0 0 16px;
      font-size: 16px;
      color: var(--muted);
    }
    .community-links {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 10px;
    }
    .community-link-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 12px 15px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: #f8fafc;
      color: var(--text);
      font-size: 15px;
      font-weight: 600;
      text-decoration: none;
      transition: border-color 0.15s ease, background-color 0.15s ease, color 0.15s ease;
    }
    .community-link-card:hover {
      border-color: #93c5fd;
      background: #eff6ff;
      color: var(--accent-hover);
      text-decoration: none;
    }
    ${STANDARD_HEADER_SUBBAR_CSS}
  </style>
</head>
<body>
  ${renderStandardHeaderHTML({
    lang: 'id',
    manageI18nAttr: 'data-u-i18n="navManage"',
    langToggleHtml: getSiteLangToggleHTML(),
  })}
  ${renderStandardSubbarHTML(
    [
      { label: 'Beranda', href: '/', i18nAttr: 'data-u-i18n="navHome"' },
      { label: 'Trending 100', href: '/trending-topics-100-indonesia' },
      { label: 'Komunitas & Arsip', href: '/komunitas' },
      { label: 'Ambil Kode', href: '/ambil-kode-widget.html' },
    ],
    'Navigasi direktori pengguna',
  )}

  <main class="wrap">
    <h1 data-u-i18n="h1">Direktori Situs Pengguna komen.web.id</h1>
    <p class="lead" data-u-i18n="lead">
      Daftar situs yang memakai widget komentar komen.web.id dan disetujui tampil di direktori publik.
      Semua situs baru tersimpan privat secara default sampai admin mengaktifkannya.
    </p>
    __KOMEN_SITE_LIST__

    <section class="community-box" aria-label="Komunitas dan Arsip">
      <div data-lang-view="id">
        <h2>Komunitas &amp; Arsip</h2>
        <p>Jelajahi ruang diskusi pengguna, papan terbuka, dan arsip inspirasi di luar alur pemasangan widget.</p>
        <div class="community-links">
          <a class="community-link-card" href="/komunitas" data-save-ui-lang="id"><span>Semua Komunitas &amp; Arsip</span><span>&rarr;</span></a>
          <a class="community-link-card" href="/forum-mikro/" data-save-ui-lang="id"><span>Forum Aspirasi Widget</span><span>&rarr;</span></a>
          <a class="community-link-card" href="/menfess" data-save-ui-lang="id"><span>Dinding Menfess</span><span>&rarr;</span></a>
          <a class="community-link-card" href="/ide-kreatif"><span>Ide-ide Kreatif</span><span>&rarr;</span></a>
        </div>
      </div>
      <div data-lang-view="en" hidden>
        <h2>Community &amp; Archive</h2>
        <p>Explore feedback discussions, the open confession wall, and creative showcase archives outside the widget setup flow.</p>
        <div class="community-links">
          <a class="community-link-card" href="/community" data-save-ui-lang="en"><span>All Community &amp; Archive</span><span>&rarr;</span></a>
          <a class="community-link-card" href="/micro-forum/" data-save-ui-lang="en"><span>User Service Forum</span><span>&rarr;</span></a>
          <a class="community-link-card" href="/confession" data-save-ui-lang="en"><span>Confession Wall</span><span>&rarr;</span></a>
          <a class="community-link-card" href="/ide-kreatif"><span>Creative Ideas</span><span>&rarr;</span></a>
        </div>
      </div>
    </section>
  </main>

  ${renderSharedFooterHTML(origin, 'id')}

  ${getSiteI18nScript()}
  <script>
    (function () {
      var DIR_I18N = {
        id: {
          docTitle: 'Direktori Situs Pengguna Widget Komentar – komen.web.id',
          navHome: 'Beranda',
          navManage: 'Kelola Komentar',
          h1: 'Direktori Situs Pengguna komen.web.id',
          lead: 'Daftar situs yang memakai widget komentar komen.web.id dan disetujui tampil di direktori publik. Semua situs baru tersimpan privat secara default sampai admin mengaktifkannya.',
          emptyState: 'Belum ada situs yang ditampilkan di direktori publik saat ini.'
        },
        en: {
          docTitle: 'User Sites Directory — Free Comment Widget – komen.web.id',
          navHome: 'Home',
          navManage: 'Manage Comments',
          h1: 'User Sites Directory — komen.web.id',
          lead: 'Directory of websites using the komen.web.id comment widget that have been approved for public listing. New domains stay private by default until approved.',
          emptyState: 'No public sites are listed in the directory right now.'
        }
      };
      window.__komenApplyPageLang = function (lang) {
        var dict = DIR_I18N[lang === 'en' ? 'en' : 'id'];
        document.title = dict.docTitle;
        var nodes = document.querySelectorAll('[data-u-i18n]');
        for (var i = 0; i < nodes.length; i++) {
          var k = nodes[i].getAttribute('data-u-i18n');
          if (k && Object.prototype.hasOwnProperty.call(dict, k)) {
            nodes[i].textContent = dict[k];
          }
        }
      };
      window.__komenApplyPageLang(window.__komenGetSiteLang ? window.__komenGetSiteLang() : 'id');
    })();
  </script>
</body>
</html>`;
}

export function getPublicUsersHTML(origin: string, sites: Array<{ domain: string; label?: string }>): string {
  const safeSites = (sites || []).filter((s) => isSafePublicDomain(s.domain));
  const body = safeSites.length
    ? `<ul class="site-grid">${safeSites.map((s) => {
        const dom = escapePublicHtml(String(s.domain).trim().toLowerCase());
        const lbl = s.label ? `<span class="site-label">${escapePublicHtml(String(s.label).trim())}</span>` : '';
        return `<li class="site-card"><a class="site-link" href="https://${dom}" target="_blank" rel="nofollow noreferrer">${dom}</a>${lbl}</li>`;
      }).join('')}</ul>`
    : `<div class="empty-state" data-u-i18n="emptyState">Belum ada situs yang ditampilkan di direktori publik saat ini.</div>`;
  return getPublicUsersTemplate(origin).replace('__KOMEN_SITE_LIST__', body);
}

export function getWorkerAdminHTML(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Admin — KOMEN (komen.web.id)</title>
${FAVICON_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --green: #059669;
      --amber: #d97706;
      --red: #dc2626;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 17px;
      line-height: 1.65;
    }
    .hidden { display: none !important; }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .wrap {
      width: min(1320px, calc(100% - clamp(52px, 14vw, 220px)));
      margin: 0 auto;
      padding: 0;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px 18px;
      min-height: 82px;
      padding: 12px 0;
    }
    ${BRAND_LOCKUP_CSS}
    .tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 44px;
      border: 1px solid #cbd5e1;
      background: var(--surface);
      color: var(--text);
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .btn:hover { background: #f1f5f9; }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-green { background: var(--green); border-color: var(--green); color: #fff; }
    .btn-green:hover { background: #047857; }
    .btn-red { background: #fef2f2; border-color: #fca5a5; color: var(--red); }
    .btn-red:hover { background: #fee2e2; }
    .tab-active { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }
    main { padding: 32px 0 68px; }
    .login-card {
      max-width: 520px;
      margin: 48px auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 32px;
    }
    .login-card h1 { font-size: 26px; margin: 0 0 8px; }
    .login-card p { font-size: 17px; color: var(--muted); margin: 0 0 20px; }
    input, select {
      font: inherit;
      font-size: 17px;
      min-height: 46px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      padding: 10px 14px;
      background: #fff;
      color: var(--text);
    }
    input:focus, select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px;
      margin-bottom: 24px;
    }
    .stat {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
    }
    .stat .label { font-size: 15.5px; color: var(--muted); font-weight: 600; }
    .stat .val { font-size: 32px; font-weight: 800; margin-top: 4px; }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px 18px;
      margin-bottom: 20px;
    }
    .toolbar-group { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 14px;
      margin-bottom: 14px;
    }
    .sub-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .sub-tab {
      padding: 8px 15px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: #fff;
      font-size: 15px;
      font-weight: 600;
      font-family: inherit;
      color: var(--muted);
      cursor: pointer;
    }
    .sub-tab:hover { background: #f1f5f9; }
    .sub-tab.active {
      background: var(--text);
      border-color: var(--text);
      color: #fff;
    }
    .per-page-wrap {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 14.5px;
      font-weight: 600;
      color: var(--muted);
    }
    .per-page-select {
      min-height: 40px;
      padding: 6px 10px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      background: #fff;
      color: var(--text);
      font-size: 15px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .pager {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 12px;
      margin: 12px 0;
      padding: 10px 14px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
    }
    .pager-info {
      font-size: 14px;
      color: var(--muted);
      font-weight: 600;
    }
    .pager-btns {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .pager-btn {
      min-width: 34px;
      height: 34px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--text);
      font-size: 14px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }
    .pager-btn:hover:not(:disabled) { background: #f1f5f9; }
    .pager-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .pager-btn.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }
    .pager-ellipsis {
      padding: 0 4px;
      color: var(--muted);
      font-size: 13.5px;
    }
    .comment-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 14px;
    }
    .comment-card.pending { border-color: #fbbf24; }
    .comment-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 15px; color: #334155; word-break: break-word; }
    .author-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 6px; font-size: 16.5px; }
    .badge {
      font-size: 14px;
      font-weight: 700;
      padding: 3px 11px;
      border-radius: 999px;
      text-transform: capitalize;
    }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .badge-approved { background: #d1fae5; color: #065f46; }
    .badge-admin { background: #dbeafe; color: #1e40af; }
    .body {
      margin: 12px 0 16px;
      font-size: 17.5px;
      line-height: 1.65;
      white-space: pre-wrap;
      word-break: break-word;
      color: #0f172a;
    }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .reply-box {
      display: flex;
      gap: 10px;
      margin-top: 12px;
      padding: 14px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 10px;
      flex-wrap: wrap;
    }
    .reply-box input { flex: 1; min-width: 220px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 18px;
    }
    .dom-form {
      display: grid;
      grid-template-columns: 1.4fr 1.2fr 0.7fr auto;
      gap: 10px;
      margin-top: 12px;
    }
    @media (max-width: 820px) { .dom-form { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 560px) { .dom-form { grid-template-columns: 1fr; } }
    table { width: 100%; border-collapse: collapse; font-size: 16px; }
    th, td { text-align: left; padding: 14px 16px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    th { font-size: 15px; font-weight: 700; color: var(--muted); background: #f8fafc; white-space: nowrap; }
    tr:last-child td { border-bottom: none; }
    .err {
      margin-top: 12px;
      font-size: 15.5px;
      color: var(--red);
      background: #fef2f2;
      border: 1px solid #fca5a5;
      padding: 10px 14px;
      border-radius: 10px;
    }
    .empty {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 14px;
      padding: 40px 24px;
      text-align: center;
      color: var(--muted);
      font-size: 17.5px;
    }
    .toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      background: #0f172a;
      color: #fff;
      padding: 14px 18px;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.25);
      z-index: 50;
    }
    .toast.err { background: var(--red); color: #fff; border: none; margin: 0; }
    @media (max-width: 720px) {
      .wrap { width: min(1320px, calc(100% - 24px)); }
      .nav {
        min-height: 50px;
        padding: 7px 0;
        gap: 6px 10px;
      }
      header .tabs {
        flex-wrap: nowrap;
        gap: 5px;
        overflow-x: auto;
        scrollbar-width: none;
        width: 100%;
      }
      header .tabs::-webkit-scrollbar { display: none; }
      header .tabs .btn {
        min-height: 32px;
        padding: 5px 10px;
        font-size: 12.5px;
        border-radius: 8px;
        white-space: nowrap;
        flex-shrink: 0;
      }
    }
    @media (max-width: 640px) {
      .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .toolbar-group, .toolbar-group input, .toolbar-group select { width: 100%; }
      .comment-card, .card { padding: 16px; }
      .stat .val { font-size: 26px; }
    }
    ${SHARED_FOOTER_CSS}
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      ${getBrandLockupHTML('/')}
      <div class="tabs hidden" id="nav-controls">
        <button type="button" class="btn tab-active" id="tab-comments">Moderasi</button>
        <button type="button" class="btn" id="tab-domains">Domains</button>
        <button type="button" class="btn" id="tab-telemetry">Telemetri</button>
        <button type="button" class="btn" id="tab-seeder">Seed Traction</button>
        <button type="button" class="btn" id="tab-importer">Impor XML</button>
        <button type="button" class="btn" id="logout-btn">Keluar</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <section id="login-view" class="login-card">
      <h1>Admin Login</h1>
      <p>Masukkan <strong>ADMIN_SECRET</strong> untuk mengelola komentar dan whitelist domain.</p>
      <form id="login-form" style="display:flex;flex-direction:column;gap:10px;">
        <input type="password" id="secret-input" placeholder="ADMIN_SECRET" autocomplete="current-password" required />
        <button type="submit" class="btn btn-primary" style="justify-content:center;padding:10px;">Masuk</button>
      </form>
      <div id="login-err" class="err hidden"></div>
    </section>

    <section id="app-view" class="hidden">
      <div class="stats">
        <div class="stat"><div class="label">Pending</div><div class="val" id="st-pending" style="color:var(--amber);">0</div></div>
        <div class="stat"><div class="label">Approved</div><div class="val" id="st-approved" style="color:var(--green);">0</div></div>
        <div class="stat"><div class="label">Domains</div><div class="val" id="st-domains">0</div></div>
        <div class="stat"><div class="label">Whitelist</div><div class="val" id="st-whitelist" style="font-size:24px;padding-top:6px;">OFF</div></div>
      </div>

      <div id="view-comments">
        <div class="card" style="background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a;font-size:16px;padding:16px 20px;margin-bottom:18px;">
          <strong>Catatan Moderasi:</strong> Komentar baru berstatus <em>pending</em> dan baru tayang setelah disetujui.
          Anda bisa menyetujui dari <strong>halaman /adminkomen ini</strong> (klik <em>Approve</em> atau <em>Balas (Admin)</em>) maupun langsung dari tombol <strong>Approve di Telegram</strong> — keduanya langsung menerbitkan komentar dan membersihkan cache.
        </div>
        <div id="mod-filter-bar" class="filter-bar">
          <div class="sub-tabs" role="tablist" aria-label="Filter status komentar">
            <button type="button" class="sub-tab" data-mod-status="pending">Menunggu (<span id="mod-count-pending">0</span>)</button>
            <button type="button" class="sub-tab" data-mod-status="approved">Tayang (<span id="mod-count-approved">0</span>)</button>
            <button type="button" class="sub-tab active" data-mod-status="all">Semua (<span id="mod-count-all">0</span>)</button>
          </div>
          <label class="per-page-wrap" for="mod-per-page">
            <span>Per halaman:</span>
            <select id="mod-per-page" class="per-page-select" aria-label="Komentar per halaman">
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20" selected>20</option>
              <option value="30">30</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
              <option value="500">500</option>
            </select>
          </label>
        </div>
        <div class="toolbar">
          <div class="toolbar-group">
            <select id="filter-domain">
              <option value="all">Semua domain</option>
            </select>
          </div>
          <button type="button" class="btn" id="refresh-btn">Refresh</button>
        </div>
        <div id="mod-pager-top" class="pager hidden"></div>
        <div id="comments-list"></div>
        <div id="mod-pager-bottom" class="pager hidden"></div>
      </div>

      <div id="view-domains" class="hidden">
        <div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <strong style="font-size:18px;">Enforce Domain Whitelist</strong>
            <div style="font-size:15.5px;color:var(--muted);" id="wl-desc">Mode terbuka: semua domain bisa memasang widget otomatis.</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <a class="btn" href="/pengguna" target="_blank" rel="noopener noreferrer">Direktori Publik (/pengguna)</a>
            <button type="button" class="btn" id="toggle-wl-btn">Aktifkan Whitelist</button>
          </div>
        </div>

        <div class="card">
          <strong style="font-size:18px;">Daftarkan Domain</strong>
          <form id="add-domain-form" class="dom-form">
            <input type="text" id="dom-name" placeholder="example.com" required />
            <input type="text" id="dom-label" placeholder="Label situs (opsional)" />
            <select id="dom-lang">
              <option value="auto">Auto</option>
              <option value="id">ID</option>
              <option value="en">EN</option>
            </select>
            <button type="submit" class="btn btn-primary" style="justify-content:center;">Tambah</button>
          </form>
        </div>

        <div id="dom-toolbar" class="toolbar">
          <div class="toolbar-group">
            <input type="search" id="dom-search" placeholder="Cari domain atau label..." style="min-width:220px;" />
            <label class="per-page-wrap" for="dom-per-page">
              <span>Per halaman:</span>
              <select id="dom-per-page" class="per-page-select" aria-label="Domain per halaman">
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="20" selected>20</option>
                <option value="30">30</option>
                <option value="50">50</option>
                <option value="100">100</option>
                <option value="200">200</option>
                <option value="500">500</option>
              </select>
            </label>
          </div>
          <button type="button" class="btn" id="dom-refresh-btn">Refresh</button>
        </div>

        <div id="dom-pager-top" class="pager hidden"></div>
        <div class="card" style="padding:0;overflow-x:auto;margin-bottom:0;">
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th>Bahasa</th>
                <th>Terakhir Aktif</th>
                <th>Status</th>
                <th>Direktori</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody id="domains-body"></tbody>
          </table>
        </div>
        <div id="dom-pager-bottom" class="pager hidden"></div>
      </div>

      <div id="view-telemetry" class="hidden">
        <div id="tel-salt-banner" class="card" style="padding:14px 18px;font-size:14.5px;margin-bottom:14px;">Memuat telemetri...</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">
          <strong style="font-size:17px;">Ringkasan Telemetri Pseudonim (D1 v2)</strong>
          <button type="button" class="btn" id="btn-refresh-tel">Muat Ulang</button>
        </div>
        <div id="tel-kpis" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;margin-bottom:16px;"></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:14px;margin-bottom:16px;">
          <div class="card" style="padding:0;overflow-x:auto;margin:0;">
            <div style="padding:12px 16px;border-bottom:1px solid var(--border);font-weight:700;font-size:15px;">A1. Jaringan Non-Seluler Bersama</div>
            <table><thead><tr><th>network_hash</th><th>Tamu</th><th>Komentar</th><th>Kota</th></tr></thead><tbody id="tel-a1-body"></tbody></table>
          </div>
          <div class="card" style="padding:0;overflow-x:auto;margin:0;">
            <div style="padding:12px 16px;border-bottom:1px solid var(--border);font-weight:700;font-size:15px;">A2. Sebaran Kota &amp; Negara</div>
            <table><thead><tr><th>Negara</th><th>Kota</th><th style="text-align:right;">Komentar</th></tr></thead><tbody id="tel-a2-body"></tbody></table>
          </div>
        </div>
        <div class="card" style="margin:0;">
          <div style="font-weight:700;font-size:15px;margin-bottom:10px;">A3 &amp; A4. Lebar Layar (Tamu vs Webmaster)</div>
          <div id="tel-buckets" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;"></div>
        </div>
      </div>

      <div id="view-seeder" class="hidden">
        <div class="card" style="background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a;font-size:16px;padding:16px 20px;margin-bottom:18px;">
          <strong>Fitur Khusus Admin — Kickstart Traction Komentar:</strong>
          Generate komentar realistis (plain atau 1 level balasan) untuk URL artikel di database agar artikel baru cepat mendapatkan diskusi pembaca pertama. Gunakan Gemini API otomatis atau launcher prompt 1-klik ke ChatGPT, Claude, Perplexity, Grok, dan Gemini Web lalu impor JSON ke DB / salin SQL D1.
        </div>

        <div class="card">
          <strong style="font-size:18px;">1. Pilih URL Target di Database</strong>
          <div style="margin-top:12px;display:flex;flex-direction:column;gap:10px;">
            <select id="seed-target-select" style="width:100%;">
              <option value="">-- Memuat URL terdaftar dari database... --</option>
            </select>
            <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:10px;">
              <input type="text" id="seed-domain" placeholder="Domain (cth: blog.example.com)" />
              <input type="text" id="seed-slug" placeholder="Slug artikel (cth: /panduan-seo)" />
            </div>
            <input type="text" id="seed-title" placeholder="Judul / Topik Artikel (opsional, membantu AI membuat komentar relevan)" />
          </div>
        </div>

        <div class="card">
          <strong style="font-size:18px;">2. Pengaturan Komentar & Launcher Prompt AI</strong>
          <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:10px;">
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Jumlah Thread</label>
              <select id="seed-count" style="width:100%;">
                <option value="3">3 Thread</option>
                <option value="4" selected>4 Thread (Disarankan)</option>
                <option value="5">5 Thread</option>
                <option value="7">7 Thread</option>
              </select>
            </div>
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Bahasa</label>
              <select id="seed-lang" style="width:100%;">
                <option value="ID" selected>Bahasa Indonesia (Alami/Santai)</option>
                <option value="EN">English (Natural)</option>
              </select>
            </div>
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Struktur Diskusi</label>
              <select id="seed-struct" style="width:100%;">
                <option value="mixed" selected>Campuran (Plain + Bertingkat)</option>
                <option value="nested">Dominan Bertingkat (1-level reply)</option>
                <option value="plain">Rata Saja (Semua komentar utama)</option>
              </select>
            </div>
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Gaya / Tone</label>
              <select id="seed-tone" style="width:100%;">
                <option value="natural" selected>Natural & Santai</option>
                <option value="enthusiastic">Antusias & Apresiatif</option>
                <option value="analytical">Diskusi Kritis & Analitis</option>
                <option value="qa">Tanya Jawab Praktis</option>
              </select>
            </div>
          </div>

          <div style="margin-top:14px;display:flex;align-items:center;gap:8px;">
            <input type="checkbox" id="seed-admin-reply" checked style="min-height:auto;width:18px;height:18px;" />
            <label for="seed-admin-reply" style="font-size:15.5px;cursor:pointer;">Sertakan 1 balasan dari <strong>Admin</strong> di thread yang sesuai</label>
          </div>

          <div style="margin-top:18px;border-top:1px solid var(--border);padding-top:16px;">
            <div style="font-size:15.5px;font-weight:700;margin-bottom:10px;">Pilih Cara Pembuatan Komentar:</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;" id="seed-launchers">
              <button type="button" class="btn" id="btn-copy-prompt" style="background:#f8fafc;">📋 Salin Prompt AI</button>
              <button type="button" class="btn" id="btn-open-chatgpt" style="background:#10a37f;color:#fff;border-color:#10a37f;">🚀 Buka ChatGPT</button>
              <button type="button" class="btn" id="btn-open-claude" style="background:#d97706;color:#fff;border-color:#d97706;">🧠 Buka Claude</button>
              <button type="button" class="btn" id="btn-open-perplexity" style="background:#0f766e;color:#fff;border-color:#0f766e;">🔍 Buka Perplexity</button>
              <button type="button" class="btn" id="btn-open-grok" style="background:#1e293b;color:#fff;border-color:#1e293b;">⚡ Buka Grok</button>
              <button type="button" class="btn btn-primary" id="btn-gemini-api" style="display:none;">✨ Generate via Gemini API</button>
            </div>
            <div id="gemini-hint" style="font-size:14px;color:var(--muted);margin-top:8px;"></div>
          </div>
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <strong style="font-size:18px;">3. Data JSON & Eksekusi Impor</strong>
            <div style="display:flex;gap:8px;align-items:center;">
              <label style="font-size:15px;color:var(--muted);">Status Impor:</label>
              <select id="seed-import-status" style="min-height:38px;padding:4px 8px;">
                <option value="approved" selected>Approved (Langsung Tayang)</option>
                <option value="pending">Pending (Review di Moderasi)</option>
              </select>
            </div>
          </div>
          <textarea id="seed-json-input" rows="8" style="width:100%;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:14.5px;padding:12px;border:1px solid #94a3b8;border-radius:10px;background:#fff;color:var(--text);box-sizing:border-box;" placeholder='Tempel JSON dari AI di sini, contoh: [ { "author_name": "Budi", "content": "Tulisan sangat bermanfaat!", "hours_ago": 6, "likes_count": 2, "replies": [ { "author_name": "Admin", "is_admin": 1, "content": "Terima kasih!", "hours_ago": 2 } ] } ]'></textarea>
          
          <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <button type="button" class="btn btn-primary" id="btn-import-seed">📥 Impor Langsung ke DB</button>
            <button type="button" class="btn" id="btn-copy-d1-sql">📋 Salin SQL Cloudflare D1</button>
            <button type="button" class="btn" id="btn-clear-seed">Reset Editor</button>
          </div>

          <div id="seed-preview-card" style="margin-top:20px;border-top:1px solid var(--border);padding-top:16px;" class="hidden">
            <strong style="font-size:16.5px;">Pratinjau Hasil Impor / Threads Terpasang:</strong>
            <div id="seed-preview-list" style="margin-top:12px;"></div>
          </div>
        </div>
      </div>

      <div id="view-importer" class="hidden">
        <div class="card" style="background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a;font-size:16px;padding:16px 20px;margin-bottom:18px;">
          <strong>Impor Komentar Client-Side (Zero Worker CPU):</strong>
          File ekspor <strong>Disqus XML</strong>, <strong>WordPress WXR</strong>, dan <strong>Blogger Atom XML</strong> diparse sepenuhnya di browser Anda (<code>DOMParser</code>), dirapikan tag HTML-nya, lalu dikirim ke D1 dalam batch kecil 40 komentar sambil menjaga relasi balasan &amp; URL slug asli.
        </div>

        <div class="card">
          <strong style="font-size:18px;">1. Domain Tujuan &amp; File Ekspor XML</strong>
          <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:10px;">
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Pilih Domain Terdaftar (opsional)</label>
              <select id="imp-domain-select" style="width:100%;">
                <option value="">-- Ketik manual atau pilih domain --</option>
              </select>
            </div>
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Domain Target (wajib)</label>
              <input type="text" id="imp-domain" placeholder="contoh: blog.com" style="width:100%;" />
            </div>
          </div>
          <div style="margin-top:12px;display:grid;grid-template-columns:repeat(auto-fit, minmax(220px, 1fr));gap:10px;">
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">File Ekspor (.xml)</label>
              <input type="file" id="imp-file" accept=".xml,text/xml,application/xml" style="width:100%;padding:8px 10px;" />
            </div>
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Format Sumber</label>
              <select id="imp-format" style="width:100%;">
                <option value="auto" selected>Deteksi Otomatis</option>
                <option value="disqus">Disqus XML</option>
                <option value="wordpress">WordPress WXR (.xml)</option>
                <option value="blogger">Blogger Atom (.xml)</option>
              </select>
            </div>
            <div>
              <label style="font-size:14.5px;font-weight:600;color:var(--muted);display:block;margin-bottom:4px;">Status Komentar Impor</label>
              <select id="imp-status" style="width:100%;">
                <option value="source" selected>Ikuti Status Asli XML</option>
                <option value="approved">Semua Langsung Tayang</option>
                <option value="pending">Semua Pending (Review Moderasi)</option>
              </select>
            </div>
          </div>
          <div style="margin-top:12px;display:flex;flex-wrap:wrap;gap:12px 20px;font-size:15px;color:var(--muted);">
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="imp-strip-slash" style="min-height:auto;width:17px;height:17px;" />
              Hapus trailing slash URL (/artikel/ &rarr; /artikel)
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="imp-skip-dup" checked style="min-height:auto;width:17px;height:17px;" />
              Lewati komentar duplikat otomatis
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" id="imp-include-email" checked style="min-height:auto;width:17px;height:17px;" />
              Sertakan email pengirim (privat)
            </label>
          </div>
        </div>

        <div class="card">
          <strong style="font-size:18px;">2. Pratinjau Hasil Parse Browser &amp; Eksekusi Impor</strong>
          <div id="imp-preview" style="margin-top:12px;font-size:15px;color:var(--muted);">Pilih file <code>.xml</code> di atas untuk memproses pratinjau langsung di browser.</div>
          <div id="imp-progress-wrap" class="hidden" style="margin-top:14px;">
            <div style="width:100%;height:11px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
              <div id="imp-progress-bar" style="height:100%;width:0%;background:var(--blue);transition:width 0.2s ease;"></div>
            </div>
            <div id="imp-progress-text" style="font-size:14.5px;color:var(--muted);margin-top:6px;"></div>
          </div>
          <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;">
            <button type="button" class="btn btn-primary hidden" id="imp-run-btn">Mulai Impor ke D1</button>
            <button type="button" class="btn hidden" id="imp-reset-btn">Reset File</button>
          </div>
        </div>
      </div>
    </section>
  </main>

  ${renderSharedFooterHTML('', 'id')}

  <div id="toast" class="toast hidden"></div>

  ${getClientXmlImporterScript()}
  <script>
    (function () {
      var TOKEN_KEY = 'komen_admin_token';
      var token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
      var ALLOWED_LIMITS = [5, 10, 20, 30, 50, 100, 200, 500];
      function readSavedLimit(key) {
        try {
          var v = parseInt(localStorage.getItem(key) || '', 10);
          if (ALLOWED_LIMITS.indexOf(v) !== -1) return v;
        } catch (_e) {}
        return 20;
      }
      var comments = [];
      var domains = [];
      var commentDomains = [];
      var modStats = { pending: 0, approved: 0, all: 0 };
      var modCounts = { pending: 0, approved: 0, all: 0 };
      var modState = {
        status: 'all',
        domain: 'all',
        page: 1,
        limit: readSavedLimit('komen_admin_mod_per_page'),
        total: 0,
        totalPages: 1
      };
      var domState = {
        q: '',
        page: 1,
        limit: readSavedLimit('komen_admin_dom_per_page'),
        totalDomains: 0,
        total: 0,
        totalPages: 1
      };
      var modPerPageSel = document.getElementById('mod-per-page');
      var domPerPageSel = document.getElementById('dom-per-page');
      if (modPerPageSel) modPerPageSel.value = String(modState.limit);
      if (domPerPageSel) domPerPageSel.value = String(domState.limit);
      var seedTargets = [];
      var hasGeminiKey = false;
      var enforceWhitelist = false;
      var activeReplyId = null;
      var pendingDeleteId = null;
      var toastTimer = null;
      var domSearchTimer = null;

      function esc(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, function (m) {
          return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
        });
      }

      function toast(msg, isErr) {
        var el = document.getElementById('toast');
        el.textContent = msg;
        el.className = 'toast' + (isErr ? ' err' : '');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2400);
      }

      function api(path, opts) {
        opts = opts || {};
        opts.headers = Object.assign({ 'Authorization': 'Bearer ' + token }, opts.headers || {});
        return fetch(path, opts);
      }

      function showLogin(errMsg) {
        document.getElementById('login-view').classList.remove('hidden');
        document.getElementById('app-view').classList.add('hidden');
        document.getElementById('nav-controls').classList.add('hidden');
        var errEl = document.getElementById('login-err');
        if (errMsg) {
          errEl.textContent = errMsg;
          errEl.classList.remove('hidden');
        } else {
          errEl.classList.add('hidden');
        }
      }

      function showApp() {
        document.getElementById('login-view').classList.add('hidden');
        document.getElementById('app-view').classList.remove('hidden');
        document.getElementById('nav-controls').classList.remove('hidden');
      }

      function switchTab(name) {
        var isComments = name === 'comments';
        var isDomains = name === 'domains';
        var isTelemetry = name === 'telemetry';
        var isSeeder = name === 'seeder';
        var isImporter = name === 'importer';
        document.getElementById('view-comments').classList.toggle('hidden', !isComments);
        document.getElementById('view-domains').classList.toggle('hidden', !isDomains);
        document.getElementById('view-telemetry').classList.toggle('hidden', !isTelemetry);
        document.getElementById('view-seeder').classList.toggle('hidden', !isSeeder);
        document.getElementById('view-importer').classList.toggle('hidden', !isImporter);
        document.getElementById('tab-comments').classList.toggle('tab-active', isComments);
        document.getElementById('tab-domains').classList.toggle('tab-active', isDomains);
        document.getElementById('tab-telemetry').classList.toggle('tab-active', isTelemetry);
        document.getElementById('tab-seeder').classList.toggle('tab-active', isSeeder);
        document.getElementById('tab-importer').classList.toggle('tab-active', isImporter);
        if (isTelemetry) loadTelemetry();
        if (isSeeder && seedTargets.length === 0) loadSeedTargets();
        if (isImporter) syncImporterDomains();
      }

      function renderBucketList(title, rows, color) {
        var max = 1;
        (rows || []).forEach(function (r) { if (r.hits > max) max = r.hits; });
        return '<div><div style="font-size:13.5px;font-weight:700;margin-bottom:8px;color:var(--muted);">' + esc(title) + '</div>' +
          (rows || []).map(function (r) {
            var pct = r.hits > 0 ? Math.max(4, Math.round((r.hits / max) * 100)) : 0;
            return '<div style="display:flex;align-items:center;gap:8px;font-size:13px;margin-bottom:6px;">' +
              '<span style="width:104px;flex-shrink:0;">' + esc(r.label) + '</span>' +
              '<div style="flex:1;height:9px;background:#f1f5f9;border-radius:99px;overflow:hidden;"><div style="height:100%;width:' + pct + '%;background:' + color + ';"></div></div>' +
              '<span class="mono" style="width:34px;text-align:right;font-weight:600;">' + esc(r.hits) + '</span></div>';
          }).join('') + '</div>';
      }

      function loadTelemetry() {
        var banner = document.getElementById('tel-salt-banner');
        api('/api/admin/telemetry').then(function (res) {
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (d) {
          var s = d.summary || {};
          banner.style.background = d.saltConfigured ? '#ecfdf5' : '#fffbeb';
          banner.style.borderColor = d.saltConfigured ? '#a7f3d0' : '#fcd34d';
          banner.style.color = d.saltConfigured ? '#065f46' : '#92400e';
          banner.innerHTML = d.saltConfigured
            ? '<strong>NETWORK_SALT aktif:</strong> HMAC-SHA256 (/24 IPv4, /64 IPv6, 8 byte) aktif untuk semua negara.'
            : '<strong>NETWORK_SALT belum diatur:</strong> Tambahkan secret NETWORK_SALT di Cloudflare Worker (generator tersedia di /setup).';
          var kpis = [['Komentar', s.totalComments], ['network_hash', s.withNetwork], ['Ada Kota', s.withCity], ['screen_w', s.withScreen], ['Seluler ID', s.mobileComments], ['widget_open', s.widgetOpens], ['widget_gen', s.widgetGenerates], ['approve', s.approves]];
          document.getElementById('tel-kpis').innerHTML = kpis.map(function (k) {
            return '<div class="stat" style="padding:12px 14px;"><div class="label" style="font-size:12px;">' + esc(k[0]) + '</div><div class="val" style="font-size:22px;">' + esc(k[1] || 0) + '</div></div>';
          }).join('');
          var a1 = d.cooccupancy || [];
          document.getElementById('tel-a1-body').innerHTML = a1.length
            ? a1.map(function (r) { return '<tr><td class="mono">' + esc(r.net) + '</td><td>' + esc(r.guests) + '</td><td>' + esc(r.comments) + '</td><td>' + esc(r.cities || '-') + '</td></tr>'; }).join('')
            : '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:16px;">Belum ada klaster.</td></tr>';
          var a2 = d.cities || [];
          document.getElementById('tel-a2-body').innerHTML = a2.length
            ? a2.map(function (r) { return '<tr><td class="mono">' + esc(r.country_code || '-') + '</td><td>' + esc(r.city || '(Tidak diketahui)') + '</td><td style="text-align:right;font-weight:600;">' + esc(r.count) + '</td></tr>'; }).join('')
            : '<tr><td colspan="3" style="text-align:center;color:var(--muted);padding:16px;">Belum ada data kota.</td></tr>';
          var sb = d.screenBuckets || {};
          document.getElementById('tel-buckets').innerHTML =
            renderBucketList('Tamu (comments.screen_w)', sb.guest, '#2563eb') +
            renderBucketList('Webmaster (events_daily)', sb.webmaster, '#059669');
        }).catch(function () {
          banner.innerHTML = 'Gagal memuat data telemetri.';
        });
      }

      function renderStats() {
        document.getElementById('st-pending').textContent = String(modStats.pending || 0);
        document.getElementById('st-approved').textContent = String(modStats.approved || 0);
        document.getElementById('st-domains').textContent = String(domState.totalDomains || 0);
        document.getElementById('st-whitelist').textContent = enforceWhitelist ? 'ON' : 'OFF';
        document.getElementById('wl-desc').textContent = enforceWhitelist
          ? 'Mode ketat aktif: hanya domain aktif di bawah yang diizinkan.'
          : 'Mode terbuka: semua domain bisa memasang widget otomatis.';
        var wlBtn = document.getElementById('toggle-wl-btn');
        wlBtn.textContent = enforceWhitelist ? 'Whitelist ON (Matikan)' : 'Aktifkan Whitelist';
        wlBtn.className = 'btn ' + (enforceWhitelist ? 'btn-green' : '');
        var mp = document.getElementById('mod-count-pending');
        var ma = document.getElementById('mod-count-approved');
        var mall = document.getElementById('mod-count-all');
        if (mp) mp.textContent = String(modCounts.pending || 0);
        if (ma) ma.textContent = String(modCounts.approved || 0);
        if (mall) mall.textContent = String(modCounts.all || 0);
      }

      function renderDomainFilter() {
        var sel = document.getElementById('filter-domain');
        var prev = modState.domain || sel.value || 'all';
        var list = commentDomains.length
          ? commentDomains
          : Object.keys(comments.reduce(function (acc, c) { acc[c.domain] = true; return acc; }, {})).sort();
        sel.innerHTML = '<option value="all">Semua domain</option>' + list.map(function (d) {
          return '<option value="' + esc(d) + '">' + esc(d) + '</option>';
        }).join('');
        var hasPrev = prev !== 'all' && list.indexOf(prev) !== -1;
        modState.domain = hasPrev ? prev : 'all';
        sel.value = modState.domain;
      }

      function buildPageNumbers(curr, totalPages) {
        if (totalPages <= 7) {
          var arr = [];
          for (var i = 1; i <= totalPages; i++) arr.push(i);
          return arr;
        }
        var pages = [1];
        var left = Math.max(2, curr - 1);
        var right = Math.min(totalPages - 1, curr + 1);
        if (left > 2) pages.push('...');
        for (var p = left; p <= right; p++) pages.push(p);
        if (right < totalPages - 1) pages.push('...');
        pages.push(totalPages);
        return pages;
      }

      function renderPagerBar(el, pg, rowCount, noun, scrollTargetId, onPageSelect) {
        if (!el) return;
        var total = Number(pg.total || 0);
        if (!total) {
          el.classList.add('hidden');
          el.innerHTML = '';
          return;
        }
        var page = Number(pg.page || 1);
        var limit = Number(pg.limit || 20);
        var totalPages = Math.max(1, Number(pg.totalPages || 1));
        var from = (page - 1) * limit + 1;
        var to = Math.min(total, (page - 1) * limit + rowCount);
        var infoHtml = '<span class="pager-info">Menampilkan ' + from + '&ndash;' + to + ' dari ' + total + ' ' + esc(noun) + ' (Hal ' + page + '/' + totalPages + ')</span>';

        var btnsHtml = '';
        if (totalPages > 1) {
          var nums = buildPageNumbers(page, totalPages);
          btnsHtml = '<div class="pager-btns">' +
            '<button type="button" class="pager-btn" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>Sebelumnya</button>' +
            nums.map(function (item) {
              if (item === '...') return '<span class="pager-ellipsis">&hellip;</span>';
              return '<button type="button" class="pager-btn' + (item === page ? ' active' : '') + '" data-page="' + item + '">' + item + '</button>';
            }).join('') +
            '<button type="button" class="pager-btn" data-page="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + '>Berikutnya</button>' +
          '</div>';
        }
        el.innerHTML = infoHtml + btnsHtml;
        el.classList.remove('hidden');

        var btns = el.querySelectorAll('button[data-page]');
        for (var k = 0; k < btns.length; k++) {
          btns[k].addEventListener('click', function () {
            var nextPage = Number(this.getAttribute('data-page'));
            if (!nextPage || nextPage === page || nextPage < 1 || nextPage > totalPages) return;
            onPageSelect(nextPage);
            var anchor = scrollTargetId ? document.getElementById(scrollTargetId) : null;
            if (anchor && anchor.scrollIntoView) {
              anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        }
      }

      function renderComments() {
        renderPagerBar(document.getElementById('mod-pager-top'), modState, comments.length, 'komentar', 'mod-filter-bar', function (nextPage) {
          modState.page = nextPage;
          loadComments();
        });
        renderPagerBar(document.getElementById('mod-pager-bottom'), modState, comments.length, 'komentar', 'mod-filter-bar', function (nextPage) {
          modState.page = nextPage;
          loadComments();
        });

        var box = document.getElementById('comments-list');
        if (!comments.length) {
          box.innerHTML = '<div class="empty">Tidak ada komentar untuk filter ini.</div>';
          return;
        }

        box.innerHTML = comments.map(function (c) {
          var isPending = c.status === 'pending';
          var isReplying = activeReplyId === c.id;
          var isConfirmDel = pendingDeleteId === c.id;
          return '<div class="comment-card ' + (isPending ? 'pending' : '') + '">' +
            '<div class="comment-head">' +
              '<div>' +
                '<div class="mono">' + esc(c.domain) + esc(c.page_slug) + (c.parent_id ? ' &bull; Reply #' + esc(c.parent_id) : '') + '</div>' +
                '<div class="author-row">' +
                  '<strong>' + esc(c.author_name) + '</strong>' +
                  (c.is_admin ? '<span class="badge badge-admin">Admin</span>' : '') +
                  '<span style="color:var(--muted);font-size:15px;">' + esc(c.author_email || 'no-contact') + ' &bull; #' + esc(c.id) + '</span>' +
                '</div>' +
              '</div>' +
              '<span class="badge ' + (isPending ? 'badge-pending' : 'badge-approved') + '">' + esc(c.status) + '</span>' +
            '</div>' +
            '<div class="body">' + esc(c.content) + '</div>' +
            '<div class="actions">' +
              (isPending ? '<button type="button" class="btn btn-green" data-act="approve" data-id="' + esc(c.id) + '">Approve</button>' : '') +
              '<button type="button" class="btn" data-act="toggle-reply" data-id="' + esc(c.id) + '">Balas (Admin)</button>' +
              '<button type="button" class="btn btn-red" data-act="delete" data-id="' + esc(c.id) + '">' + (isConfirmDel ? 'Yakin Hapus?' : 'Hapus') + '</button>' +
              (isConfirmDel ? '<button type="button" class="btn" data-act="cancel-del" data-id="' + esc(c.id) + '">Batal</button>' : '') +
            '</div>' +
            (isReplying ? '<div class="reply-box"><input type="text" id="reply-input-' + esc(c.id) + '" placeholder="Tulis balasan admin..." /><button type="button" class="btn btn-primary" data-act="send-reply" data-id="' + esc(c.id) + '">Kirim</button></div>' : '') +
          '</div>';
        }).join('');
      }

      function formatShortDate(val) {
        if (!val) return '';
        var raw = String(val);
        var iso = raw.indexOf('T') === -1 && raw.indexOf(' ') !== -1 ? raw.replace(' ', 'T') + 'Z' : raw;
        var dt = new Date(iso);
        if (isNaN(dt.getTime())) return raw;
        try {
          return dt.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }) + ' WIB';
        } catch (_e) {
          return raw.slice(0, 16);
        }
      }

      function renderDomains() {
        renderPagerBar(document.getElementById('dom-pager-top'), domState, domains.length, 'domain', 'dom-toolbar', function (nextPage) {
          domState.page = nextPage;
          loadDomains();
        });
        renderPagerBar(document.getElementById('dom-pager-bottom'), domState, domains.length, 'domain', 'dom-toolbar', function (nextPage) {
          domState.page = nextPage;
          loadDomains();
        });

        var tbody = document.getElementById('domains-body');
        if (!domains.length) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px;">' + (domState.q ? 'Tidak ada domain yang cocok dengan pencarian.' : 'Belum ada domain terdaftar.') + '</td></tr>';
          return;
        }
        tbody.innerHTML = domains.map(function (d) {
          var active = Number(d.is_active) === 1 || d.is_active === true;
          var isPublic = Number(d.show_public) === 1 || d.show_public === true;
          var isVerified = Number(d.is_verified) === 1 || d.is_verified === true;
          var hits = Number(d.hit_count) || 0;
          var seenText = d.last_seen_at ? formatShortDate(d.last_seen_at) : 'Belum terdeteksi';
          var slugRaw = String(d.last_slug || '');
          var slugDisp = slugRaw.length > 34 ? slugRaw.slice(0, 34) + '…' : slugRaw;
          return '<tr>' +
            '<td>' +
              '<div class="mono" style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                esc(d.domain) +
                (isVerified ? '<span class="badge badge-approved">Terverifikasi</span>' : '') +
              '</div>' +
              (d.label ? '<div style="font-size:15px;color:var(--muted);">' + esc(d.label) + '</div>' : '') +
            '</td>' +
            '<td><span class="badge" style="background:#f1f5f9;color:#334155;">' + esc(d.default_lang || 'auto') + '</span></td>' +
            '<td style="min-width:170px;">' +
              '<div style="font-size:15.5px;">' + esc(seenText) + '</div>' +
              (slugDisp ? '<div class="mono" style="font-size:14px;color:var(--muted);" title="' + esc(slugRaw) + '">' + esc(slugDisp) + '</div>' : '') +
              (hits > 0 ? '<div style="font-size:14px;color:var(--muted);">' + esc(hits) + '× muat</div>' : '') +
            '</td>' +
            '<td><button type="button" class="btn ' + (active ? 'btn-green' : '') + '" data-dom-act="toggle" data-domain="' + esc(d.domain) + '" data-active="' + (active ? '1' : '0') + '">' + (active ? 'Aktif' : 'Pause') + '</button></td>' +
            '<td><button type="button" class="btn ' + (isPublic ? 'btn-green' : '') + '" data-dom-act="toggle-public" data-domain="' + esc(d.domain) + '" data-public="' + (isPublic ? '1' : '0') + '">' + (isPublic ? 'Publik' : 'Privat') + '</button></td>' +
            '<td style="text-align:right;white-space:nowrap;">' +
              '<button type="button" class="btn" data-dom-act="copy" data-domain="' + esc(d.domain) + '" data-lang="' + esc(d.default_lang || 'auto') + '" data-verify="' + esc(d.verify_code || '') + '" style="margin-right:6px;">Snippet</button>' +
              '<button type="button" class="btn btn-red" data-dom-act="delete" data-domain="' + esc(d.domain) + '">Hapus</button>' +
            '</td>' +
          '</tr>';
        }).join('');
      }

      function handleUnauthorized() {
        token = '';
        sessionStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(TOKEN_KEY);
        showLogin('ADMIN_SECRET salah atau belum dikonfigurasi di Worker.');
      }

      function loadComments() {
        var box = document.getElementById('comments-list');
        if (box) box.innerHTML = '<div class="empty">Memuat komentar...</div>';
        var q = '?status=' + encodeURIComponent(modState.status) +
          '&domain=' + encodeURIComponent(modState.domain) +
          '&page=' + encodeURIComponent(modState.page) +
          '&limit=' + encodeURIComponent(modState.limit);
        return api('/api/admin/list' + q).then(function (res) {
          if (res.status === 401) {
            handleUnauthorized();
            return null;
          }
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (data) {
          if (!data) return false;
          comments = data.comments || [];
          enforceWhitelist = !!(data.enforceWhitelist);
          commentDomains = data.commentDomains || [];
          if (data.stats) {
            modStats = {
              pending: Number(data.stats.pending || 0),
              approved: Number(data.stats.approved || 0),
              all: Number(data.stats.all || 0)
            };
          } else {
            var gp = comments.filter(function (c) { return c.status === 'pending'; }).length;
            var ga = comments.filter(function (c) { return c.status === 'approved'; }).length;
            modStats = { pending: gp, approved: ga, all: comments.length };
          }
          if (data.counts) {
            modCounts = {
              pending: Number(data.counts.pending || 0),
              approved: Number(data.counts.approved || 0),
              all: Number(data.counts.all || 0)
            };
          } else {
            modCounts = modStats;
          }
          if (data.pagination) {
            modState.page = Number(data.pagination.page || 1);
            modState.limit = Number(data.pagination.limit || modState.limit);
            modState.total = Number(data.pagination.total || 0);
            modState.totalPages = Math.max(1, Number(data.pagination.totalPages || 1));
          } else {
            modState.page = 1;
            modState.total = comments.length;
            modState.totalPages = 1;
          }
          showApp();
          renderStats();
          renderDomainFilter();
          renderComments();
          return true;
        }).catch(function () {
          toast('Gagal memuat komentar dari server.', true);
          return false;
        });
      }

      function loadDomains() {
        var q = '?q=' + encodeURIComponent(domState.q) +
          '&page=' + encodeURIComponent(domState.page) +
          '&limit=' + encodeURIComponent(domState.limit);
        return api('/api/admin/domains' + q).then(function (res) {
          if (res.status === 401) {
            handleUnauthorized();
            return null;
          }
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (data) {
          if (!data) return false;
          domains = data.domains || [];
          enforceWhitelist = !!(data.enforceWhitelist);
          domState.totalDomains = Number(data.totalDomains != null ? data.totalDomains : domains.length);
          if (data.pagination) {
            domState.page = Number(data.pagination.page || 1);
            domState.limit = Number(data.pagination.limit || domState.limit);
            domState.total = Number(data.pagination.total || 0);
            domState.totalPages = Math.max(1, Number(data.pagination.totalPages || 1));
          } else {
            domState.page = 1;
            domState.total = domains.length;
            domState.totalPages = 1;
          }
          showApp();
          renderStats();
          renderDomains();
          return true;
        }).catch(function () {
          toast('Gagal memuat domain dari server.', true);
          return false;
        });
      }

      function loadAll() {
        return Promise.all([loadComments(), loadDomains()]).then(function (results) {
          return !!(results[0] && results[1]);
        });
      }

      document.getElementById('login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        token = document.getElementById('secret-input').value.trim();
        if (!token) return;
        sessionStorage.setItem(TOKEN_KEY, token);
        loadAll();
      });

      document.getElementById('logout-btn').addEventListener('click', function () {
        token = '';
        sessionStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(TOKEN_KEY);
        document.getElementById('secret-input').value = '';
        showLogin('');
      });

      document.getElementById('tab-comments').addEventListener('click', function () { switchTab('comments'); });
      document.getElementById('tab-domains').addEventListener('click', function () { switchTab('domains'); });
      document.getElementById('tab-telemetry').addEventListener('click', function () { switchTab('telemetry'); });
      document.getElementById('tab-seeder').addEventListener('click', function () { switchTab('seeder'); });
      document.getElementById('tab-importer').addEventListener('click', function () { switchTab('importer'); });

      // Client-side XML Importer logic for /adminkomen
      var impDomainSel = document.getElementById('imp-domain-select');
      var impDomainInput = document.getElementById('imp-domain');
      var impFileEl = document.getElementById('imp-file');
      var impFormatEl = document.getElementById('imp-format');
      var impStatusEl = document.getElementById('imp-status');
      var impStripSlashEl = document.getElementById('imp-strip-slash');
      var impSkipDupEl = document.getElementById('imp-skip-dup');
      var impIncludeEmailEl = document.getElementById('imp-include-email');
      var impPreviewEl = document.getElementById('imp-preview');
      var impProgressWrap = document.getElementById('imp-progress-wrap');
      var impProgressBar = document.getElementById('imp-progress-bar');
      var impProgressText = document.getElementById('imp-progress-text');
      var impRunBtn = document.getElementById('imp-run-btn');
      var impResetBtn = document.getElementById('imp-reset-btn');
      var impRawXml = '';
      var impParsedItems = [];

      function syncImporterDomains() {
        if (!impDomainSel) return;
        var list = (domains && domains.length ? domains.map(function (d) { return d.domain; }) : commentDomains) || [];
        var html = '<option value="">-- Ketik manual atau pilih domain --</option>';
        for (var i = 0; i < list.length; i++) {
          html += '<option value="' + esc(list[i]) + '">' + esc(list[i]) + '</option>';
        }
        impDomainSel.innerHTML = html;
      }

      if (impDomainSel) {
        impDomainSel.addEventListener('change', function () {
          if (this.value && impDomainInput) impDomainInput.value = this.value;
        });
      }

      function resetAdminImporter() {
        impRawXml = '';
        impParsedItems = [];
        if (impFileEl) impFileEl.value = '';
        if (impPreviewEl) impPreviewEl.innerHTML = 'Pilih file <code>.xml</code> di atas untuk memproses pratinjau langsung di browser.';
        if (impProgressWrap) impProgressWrap.classList.add('hidden');
        if (impRunBtn) impRunBtn.classList.add('hidden');
        if (impResetBtn) impResetBtn.classList.add('hidden');
      }

      function parseAdminImportPreview() {
        if (!impRawXml || !window.__komenParseCommentXml) return;
        try {
          var res = window.__komenParseCommentXml(impRawXml, {
            format: impFormatEl ? impFormatEl.value : 'auto',
            stripTrailingSlash: !!(impStripSlashEl && impStripSlashEl.checked),
            includeEmail: !!(impIncludeEmailEl && impIncludeEmailEl.checked)
          });
          impParsedItems = res.items || [];
          if (!impParsedItems.length) {
            impPreviewEl.innerHTML = '<div style="color:var(--amber);font-weight:600;">Tidak ada komentar valid ditemukan di file XML ini.</div>';
            impRunBtn.classList.add('hidden');
            impResetBtn.classList.remove('hidden');
            return;
          }
          if (impDomainInput && !impDomainInput.value.trim() && res.detectedHosts && res.detectedHosts[0]) {
            impDomainInput.value = res.detectedHosts[0];
          }
          var slugSet = {};
          for (var i = 0; i < impParsedItems.length; i++) slugSet[impParsedItems[i].slug] = true;
          var skippedTotal = (res.skippedSpam || 0) + (res.skippedEmpty || 0);
          var html = '<div style="font-weight:700;color:var(--text);margin-bottom:4px;">Terdeteksi ' +
            esc(String(res.format || '').toUpperCase()) + ': ' + impParsedItems.length + ' komentar valid di ' +
            Object.keys(slugSet).length + ' URL halaman.</div>';
          if (skippedTotal > 0) {
            html += '<div style="font-size:14px;color:var(--muted);margin-bottom:6px;">Dilewati (spam/hapus/kosong): ' + skippedTotal + ' item.</div>';
          }
          var sample = impParsedItems.slice(0, 5);
          html += '<div style="border:1px solid var(--border);border-radius:10px;background:#f8fafc;padding:10px 14px;margin-top:8px;">';
          for (var j = 0; j < sample.length; j++) {
            var it = sample[j];
            var snippet = it.content.length > 150 ? it.content.slice(0, 150) + '...' : it.content;
            html += '<div style="padding:8px 0;' + (j < sample.length - 1 ? 'border-bottom:1px solid var(--border);' : '') + '">' +
              '<div><strong>' + esc(it.author_name) + '</strong> · <span class="mono" style="color:var(--blue);">' + esc(it.slug) + '</span>' +
              (it.parent_ext_id ? ' · <em>reply</em>' : '') + ' · <span style="font-size:13px;color:var(--muted);">' + esc(it.status) + '</span></div>' +
              '<div style="font-size:14px;color:var(--muted);margin-top:2px;">' + esc(snippet) + '</div></div>';
          }
          html += '</div>';
          impPreviewEl.innerHTML = html;
          impRunBtn.classList.remove('hidden');
          impResetBtn.classList.remove('hidden');
        } catch (err) {
          impParsedItems = [];
          impPreviewEl.innerHTML = '<div style="color:var(--red);font-weight:600;">' + esc(err && err.message ? err.message : 'Gagal membaca XML.') + '</div>';
          impRunBtn.classList.add('hidden');
          impResetBtn.classList.remove('hidden');
        }
      }

      if (impFileEl) {
        impFileEl.addEventListener('change', function () {
          var f = impFileEl.files && impFileEl.files[0];
          if (!f) return;
          var reader = new FileReader();
          reader.onload = function () {
            impRawXml = String(reader.result || '');
            parseAdminImportPreview();
          };
          reader.readAsText(f, 'UTF-8');
        });
      }
      if (impFormatEl) impFormatEl.addEventListener('change', parseAdminImportPreview);
      if (impStripSlashEl) impStripSlashEl.addEventListener('change', parseAdminImportPreview);
      if (impIncludeEmailEl) impIncludeEmailEl.addEventListener('change', parseAdminImportPreview);
      if (impResetBtn) impResetBtn.addEventListener('click', resetAdminImporter);

      if (impRunBtn) {
        impRunBtn.addEventListener('click', async function () {
          var targetDom = impDomainInput ? impDomainInput.value.trim().toLowerCase() : '';
          if (!targetDom || targetDom.indexOf('.') === -1) {
            toast('Masukkan domain target yang valid terlebih dahulu.', true);
            return;
          }
          if (!impParsedItems.length) return;
          impRunBtn.disabled = true;
          impResetBtn.disabled = true;
          impProgressWrap.classList.remove('hidden');
          var chunkSize = 40;
          var total = impParsedItems.length;
          var totalBatches = Math.ceil(total / chunkSize);
          var extMap = {};
          var totalInserted = 0;
          var totalSkipped = 0;
          try {
            for (var b = 0; b < totalBatches; b++) {
              var slice = impParsedItems.slice(b * chunkSize, (b + 1) * chunkSize);
              var neededExt = {};
              for (var k = 0; k < slice.length; k++) {
                var pExt = slice[k].parent_ext_id;
                if (pExt && extMap[pExt]) neededExt[pExt] = extMap[pExt];
              }
              impProgressBar.style.width = Math.round((b / totalBatches) * 100) + '%';
              impProgressText.textContent = 'Mengimpor batch ' + (b + 1) + '/' + totalBatches + ' (' + (b * chunkSize) + '/' + total + ' komentar)...';
              var res = await api('/api/admin/import-comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  domain: targetDom,
                  status_mode: impStatusEl ? impStatusEl.value : 'source',
                  skip_duplicates: !!(impSkipDupEl && impSkipDupEl.checked),
                  ext_map: neededExt,
                  items: slice
                })
              });
              var data = await res.json();
              if (!res.ok) throw new Error((data && data.error) || 'Gagal mengimpor batch.');
              totalInserted += Number(data.inserted || 0);
              totalSkipped += Number(data.skipped || 0);
              if (data.id_map) {
                Object.keys(data.id_map).forEach(function (key) { extMap[key] = data.id_map[key]; });
              }
            }
            impProgressBar.style.width = '100%';
            var msg = 'Impor selesai ke ' + targetDom + '! Masuk: ' + totalInserted + ', dilewati/duplikat: ' + totalSkipped + '.';
            impProgressText.textContent = msg;
            toast(msg);
            loadAll();
          } catch (err) {
            toast((err && err.message) || 'Gagal mengimpor XML.', true);
          } finally {
            impRunBtn.disabled = false;
            impResetBtn.disabled = false;
          }
        });
      }
      document.getElementById('btn-refresh-tel').addEventListener('click', loadTelemetry);
      document.getElementById('refresh-btn').addEventListener('click', function () { loadComments(); });
      document.getElementById('dom-refresh-btn').addEventListener('click', function () { loadDomains(); });

      var modStatusBtns = document.querySelectorAll('[data-mod-status]');
      for (var ms = 0; ms < modStatusBtns.length; ms++) {
        modStatusBtns[ms].addEventListener('click', function () {
          var nextStatus = this.getAttribute('data-mod-status') || 'all';
          if (modState.status === nextStatus && modState.page === 1) return;
          modState.status = nextStatus;
          modState.page = 1;
          for (var k = 0; k < modStatusBtns.length; k++) modStatusBtns[k].classList.remove('active');
          this.classList.add('active');
          loadComments();
        });
      }

      document.getElementById('filter-domain').addEventListener('change', function () {
        modState.domain = this.value || 'all';
        modState.page = 1;
        loadComments();
      });

      if (modPerPageSel) {
        modPerPageSel.addEventListener('change', function () {
          var nextLim = parseInt(this.value, 10);
          if (ALLOWED_LIMITS.indexOf(nextLim) === -1) nextLim = 20;
          modState.limit = nextLim;
          modState.page = 1;
          try { localStorage.setItem('komen_admin_mod_per_page', String(nextLim)); } catch (_e) {}
          loadComments();
        });
      }

      if (domPerPageSel) {
        domPerPageSel.addEventListener('change', function () {
          var nextLim = parseInt(this.value, 10);
          if (ALLOWED_LIMITS.indexOf(nextLim) === -1) nextLim = 20;
          domState.limit = nextLim;
          domState.page = 1;
          try { localStorage.setItem('komen_admin_dom_per_page', String(nextLim)); } catch (_e) {}
          loadDomains();
        });
      }

      var domSearchEl = document.getElementById('dom-search');
      if (domSearchEl) {
        domSearchEl.addEventListener('input', function () {
          var val = (this.value || '').trim();
          clearTimeout(domSearchTimer);
          domSearchTimer = setTimeout(function () {
            if (domState.q !== val) {
              domState.q = val;
              domState.page = 1;
              loadDomains();
            }
          }, 260);
        });
        domSearchEl.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            clearTimeout(domSearchTimer);
            domState.q = (this.value || '').trim();
            domState.page = 1;
            loadDomains();
          }
        });
      }

      document.getElementById('comments-list').addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-act]');
        if (!btn) return;
        var act = btn.dataset.act;
        var id = Number(btn.dataset.id);
        var row = comments.find(function (c) { return c.id === id; });

        if (act === 'toggle-reply') {
          activeReplyId = activeReplyId === id ? null : id;
          renderComments();
          return;
        }
        if (act === 'cancel-del') {
          pendingDeleteId = null;
          renderComments();
          return;
        }
        if (act === 'delete' && pendingDeleteId !== id) {
          pendingDeleteId = id;
          renderComments();
          return;
        }

        var payload = { action: act, id: id };
        if (act === 'send-reply') {
          var inp = document.getElementById('reply-input-' + id);
          var text = inp ? inp.value.trim() : '';
          if (!text) return;
          payload = { action: 'reply', id: id, domain: row && row.domain, slug: row && row.page_slug, reply_content: text };
        }

        api('/api/admin/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (res) {
          if (!res.ok) throw new Error();
          activeReplyId = null;
          pendingDeleteId = null;
          toast(act === 'approve' ? 'Komentar disetujui & cache dibersihkan.' : act === 'delete' ? 'Komentar dihapus.' : 'Balasan admin terkirim.');
          loadAll();
        }).catch(function () {
          toast('Aksi gagal dijalankan.', true);
        });
      });

      document.getElementById('toggle-wl-btn').addEventListener('click', function () {
        api('/api/admin/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enforceWhitelist: !enforceWhitelist })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          toast(!enforceWhitelist ? 'Whitelist diaktifkan.' : 'Mode terbuka diaktifkan.');
          loadAll();
        }).catch(function () {
          toast('Gagal mengubah pengaturan.', true);
        });
      });

      document.getElementById('add-domain-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var dom = document.getElementById('dom-name').value.trim();
        var label = document.getElementById('dom-label').value.trim();
        var lang = document.getElementById('dom-lang').value;
        api('/api/admin/domains', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: dom, label: label, default_lang: lang })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          document.getElementById('dom-name').value = '';
          document.getElementById('dom-label').value = '';
          toast('Domain ditambahkan.');
          loadAll();
        }).catch(function () {
          toast('Gagal menambahkan domain.', true);
        });
      });

      document.getElementById('domains-body').addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-dom-act]');
        if (!btn) return;
        var act = btn.dataset.domAct;
        var dom = btn.dataset.domain;

        if (act === 'copy') {
          var cleanAttr = function (v) { return String(v || '').replace(/["'<>\\r\\n]+/g, '').trim(); };
          var safeDom = cleanAttr(dom);
          var langVal = cleanAttr(btn.dataset.lang);
          var verifyVal = cleanAttr(btn.dataset.verify);
          var langAttr = langVal === 'id' || langVal === 'en' ? ' data-lang="' + langVal + '"' : '';
          var verifyAttr = verifyVal ? ' data-verify="' + verifyVal + '"' : '';
          var snip = '<div id="komen-thread" data-domain="' + safeDom + '"' + langAttr + verifyAttr + '></div>\\n<script src="' + window.location.origin + '/embed.js" async><\\/script>';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(snip).then(function () { toast('Snippet ' + safeDom + ' disalin.'); });
          }
          return;
        }
        if (act === 'toggle') {
          var nextActive = btn.dataset.active !== '1';
          api('/api/admin/domains/' + encodeURIComponent(dom), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_active: nextActive })
          }).then(function (res) {
            if (!res.ok) throw new Error();
            toast(dom + (nextActive ? ' diaktifkan.' : ' di-pause.'));
            loadAll();
          }).catch(function () { toast('Gagal mengubah status domain.', true); });
          return;
        }
        if (act === 'toggle-public') {
          var nextPublic = btn.dataset.public !== '1';
          api('/api/admin/domains/' + encodeURIComponent(dom), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ show_public: nextPublic })
          }).then(function (res) {
            if (!res.ok) throw new Error();
            toast(dom + (nextPublic ? ' ditampilkan di /pengguna.' : ' disembunyikan dari /pengguna.'));
            loadAll();
          }).catch(function () { toast('Gagal mengubah visibilitas direktori.', true); });
          return;
        }
        if (act === 'delete') {
          api('/api/admin/domains/' + encodeURIComponent(dom), {
            method: 'DELETE'
          }).then(function (res) {
            if (!res.ok) throw new Error();
            toast(dom + ' dihapus.');
            loadAll();
          }).catch(function () { toast('Gagal menghapus domain.', true); });
        }
      });

      function getPromptConfig() {
        var dom = (document.getElementById('seed-domain').value || '').trim();
        var slug = (document.getElementById('seed-slug').value || '').trim() || '/';
        var title = (document.getElementById('seed-title').value || '').trim();
        var count = parseInt(document.getElementById('seed-count').value, 10) || 4;
        var lang = document.getElementById('seed-lang').value;
        var struct = document.getElementById('seed-struct').value;
        var tone = document.getElementById('seed-tone').value;
        var adminReply = document.getElementById('seed-admin-reply').checked;
        return {
          domain: dom,
          slug: slug,
          title: title,
          threadCount: count,
          lang: lang,
          structure: struct,
          tone: tone,
          includeAdminReply: adminReply
        };
      }

      function buildAiSeederPrompt(cfg) {
        var fullUrl = 'https://' + (cfg.domain || 'example.com') + (cfg.slug.startsWith('/') ? cfg.slug : '/' + cfg.slug);
        var langLabel = cfg.lang === 'EN' ? 'English (natural discussion)' : 'Bahasa Indonesia (alami, santai, seperti pembaca blog sesungguhnya)';
        var toneDesc = cfg.tone === 'enthusiastic' ? 'Antusias, suportif, dan mengapresiasi artikel'
          : cfg.tone === 'analytical' ? 'Kritis, analitis, menyertakan perspektif komparasi atau teknis'
          : cfg.tone === 'qa' ? 'Tanya jawab praktis dan menanyakan tips implementasi'
          : 'Natural, santai, dan mengalir seperti pembaca asli';
        var structDesc = cfg.structure === 'plain' ? 'Semua berupa komentar utama mandiri (replies kosong []).'
          : cfg.structure === 'nested' ? 'Dominan bertingkat (masing-masing memiliki 1 komentar balasan di replies).'
          : 'Campuran: sebagian komentar mandiri, sebagian ada 1 balasan bersarang di replies.';
        var adminDesc = cfg.includeAdminReply ? 'Pastikan tepat SATU komentar balasan dikirim oleh Admin dengan author_name: "Admin" dan is_admin: 1.' : 'Semua komentar berasal dari pembaca biasa (is_admin: 0).';

        return 'Kamu adalah asisten kurator konten blog profesional.\\n' +
          'Tolong buatkan ' + cfg.threadCount + ' thread komentar organik untuk artikel berikut:\\n\\n' +
          'Target URL: ' + fullUrl + '\\n' +
          'Topik / Judul: ' + (cfg.title || 'Artikel di ' + (cfg.domain || 'blog')) + '\\n' +
          'Bahasa: ' + langLabel + '\\n' +
          'Gaya / Tone: ' + toneDesc + '\\n' +
          'Struktur: ' + structDesc + ' (Maksimal 1 level bersarang, jangan buat balasan di dalam balasan!)\\n' +
          'Admin Reply: ' + adminDesc + '\\n\\n' +
          'OUTPUT WAJIB HANYA BERUPA JSON MURNI (tanpa markdown code fence, tanpa teks pembuka/penutup). Format:\\n' +
          '[\\n' +
          '  {\\n' +
          '    "author_name": "Nama Pembaca",\\n' +
          '    "content": "Isi komentar utama yang relevan...",\\n' +
          '    "hours_ago": 7.5,\\n' +
          '    "likes_count": 2,\\n' +
          '    "is_admin": 0,\\n' +
          '    "replies": [\\n' +
          '      {\\n' +
          '        "author_name": "Admin",\\n' +
          '        "content": "Balasan admin yang ramah...",\\n' +
          '        "hours_ago": 3.1,\\n' +
          '        "likes_count": 1,\\n' +
          '        "is_admin": 1\\n' +
          '      }\\n' +
          '    ]\\n' +
          '  }\\n' +
          ']';
      }

      function loadSeedTargets() {
        return api('/api/admin/seed-targets').then(function (res) {
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (data) {
          seedTargets = data.targets || [];
          hasGeminiKey = !!data.hasGeminiKey;

          var geminiBtn = document.getElementById('btn-gemini-api');
          var geminiHint = document.getElementById('gemini-hint');
          if (hasGeminiKey) {
            geminiBtn.style.display = 'inline-flex';
            geminiHint.textContent = '✨ Server memiliki GEMINI_API_KEY — Anda bisa generate langsung sekali klik tanpa keluar halaman!';
          } else {
            geminiBtn.style.display = 'none';
            geminiHint.textContent = 'Kunci Gemini API belum diatur di env. Klik salah satu tombol launcher AI di atas untuk sekali klik ke ChatGPT, Claude, atau Grok.';
          }

          var sel = document.getElementById('seed-target-select');
          if (!seedTargets.length) {
            sel.innerHTML = '<option value="">-- Belum ada URL di database (Ketik manual domain & slug di bawah) --</option>';
            return;
          }

          var opts = ['<option value="">-- Pilih URL target di database (' + seedTargets.length + ' URL terdaftar) --</option>'];
          seedTargets.forEach(function (t, idx) {
            var needTraction = t.approvedCount === 0 ? ' [0 Komentar — Butuh Traction!]' : ' (' + t.approvedCount + ' komentar disetujui)';
            opts.push('<option value="' + idx + '">' + esc(t.domain) + esc(t.slug) + needTraction + '</option>');
          });
          opts.push('<option value="__custom__">➕ Ketik Domain & Slug Baru...</option>');
          sel.innerHTML = opts.join('');
        }).catch(function () {
          toast('Gagal memuat target URL untuk Seeder.', true);
        });
      }

      function renderSeedPreview(threads) {
        var card = document.getElementById('seed-preview-card');
        var list = document.getElementById('seed-preview-list');
        if (!threads || !threads.length) {
          card.classList.add('hidden');
          list.innerHTML = '';
          return;
        }
        card.classList.remove('hidden');
        list.innerHTML = threads.map(function (t, idx) {
          var repHtml = '';
          if (Array.isArray(t.replies) && t.replies.length) {
            repHtml = t.replies.map(function (r) {
              return '<div style="margin-top:8px;margin-left:20px;padding:10px 14px;background:#f8fafc;border-left:3px solid var(--accent);border-radius:6px;">' +
                '<div style="font-size:14.5px;font-weight:700;display:flex;align-items:center;gap:6px;">' +
                  esc(r.author_name || 'Pembaca') +
                  (r.is_admin ? '<span class="badge badge-admin" style="font-size:12px;">Admin</span>' : '') +
                  '<span style="font-size:13px;font-weight:400;color:var(--muted);">' + (r.hours_ago ? r.hours_ago + ' jam lalu' : '') + '</span>' +
                '</div>' +
                '<div style="font-size:15px;margin-top:4px;">' + esc(r.content || '') + '</div>' +
              '</div>';
            }).join('');
          }
          return '<div style="background:#fff;border:1px solid var(--border);border-radius:10px;padding:14px;margin-bottom:10px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<div style="font-weight:700;font-size:15.5px;">#' + (idx + 1) + ' ' + esc(t.author_name || 'Pembaca') + '</div>' +
              '<div style="font-size:13.5px;color:var(--muted);">' + (t.hours_ago ? t.hours_ago + ' jam lalu' : '') + (t.likes_count ? ' &bull; ❤️ ' + t.likes_count : '') + '</div>' +
            '</div>' +
            '<div style="margin-top:6px;font-size:16px;">' + esc(t.content || '') + '</div>' +
            repHtml +
          '</div>';
        }).join('');
      }

      function copyTextToClipboard(text, successMsg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            toast(successMsg || 'Berhasil disalin.');
          }).catch(function () {
            toast('Gagal menyalin ke clipboard.', true);
          });
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          toast(successMsg || 'Berhasil disalin.');
        }
      }

      function openChatLauncher(urlPattern) {
        var cfg = getPromptConfig();
        if (!cfg.domain) {
          toast('Pilih atau isi domain target terlebih dahulu.', true);
          return;
        }
        var prompt = buildAiSeederPrompt(cfg);
        copyTextToClipboard(prompt, 'Prompt disalin! Membuka chat AI...');
        var encoded = encodeURIComponent(prompt);
        var targetUrl = urlPattern.replace('{prompt}', encoded);
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }

      document.getElementById('seed-target-select').addEventListener('change', function () {
        var val = this.value;
        if (!val || val === '__custom__') {
          return;
        }
        var idx = parseInt(val, 10);
        var target = seedTargets[idx];
        if (target) {
          document.getElementById('seed-domain').value = target.domain;
          document.getElementById('seed-slug').value = target.slug;
          if (target.label) {
            document.getElementById('seed-title').value = target.label;
          }
          if (target.defaultLang === 'id' || target.defaultLang === 'en') {
            document.getElementById('seed-lang').value = target.defaultLang.toUpperCase();
          }
        }
      });

      document.getElementById('btn-copy-prompt').addEventListener('click', function () {
        var cfg = getPromptConfig();
        if (!cfg.domain) {
          toast('Pilih atau isi domain target terlebih dahulu.', true);
          return;
        }
        var prompt = buildAiSeederPrompt(cfg);
        copyTextToClipboard(prompt, 'Prompt AI berhasil disalin ke clipboard.');
      });

      document.getElementById('btn-open-chatgpt').addEventListener('click', function () {
        openChatLauncher('https://chatgpt.com/?q={prompt}');
      });

      document.getElementById('btn-open-claude').addEventListener('click', function () {
        openChatLauncher('https://claude.ai/new?q={prompt}');
      });

      document.getElementById('btn-open-perplexity').addEventListener('click', function () {
        openChatLauncher('https://www.perplexity.ai/search?q={prompt}');
      });

      document.getElementById('btn-open-grok').addEventListener('click', function () {
        openChatLauncher('https://grok.com/?q={prompt}');
      });

      document.getElementById('btn-gemini-api').addEventListener('click', function () {
        var cfg = getPromptConfig();
        if (!cfg.domain) {
          toast('Pilih atau isi domain target terlebih dahulu.', true);
          return;
        }
        var btn = this;
        btn.disabled = true;
        btn.textContent = '⏳ Menggenerate via Gemini...';
        api('/api/admin/seed-generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cfg)
        }).then(function (res) {
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (data) {
          btn.disabled = false;
          btn.textContent = '✨ Generate via Gemini API';
          var jsonStr = JSON.stringify(data.threads, null, 2);
          document.getElementById('seed-json-input').value = jsonStr;
          renderSeedPreview(data.threads);
          toast('Berhasil generate ' + (data.threads || []).length + ' thread komentar via Gemini API.');
        }).catch(function () {
          btn.disabled = false;
          btn.textContent = '✨ Generate via Gemini API';
          toast('Gagal generate via Gemini API. Gunakan tombol launcher chat AI.', true);
        });
      });

      document.getElementById('btn-import-seed').addEventListener('click', function () {
        var dom = (document.getElementById('seed-domain').value || '').trim();
        var slug = (document.getElementById('seed-slug').value || '').trim() || '/';
        var jsonText = document.getElementById('seed-json-input').value.trim();
        var status = document.getElementById('seed-import-status').value;

        if (!dom) {
          toast('Isi domain target.', true);
          return;
        }
        if (!jsonText) {
          toast('Tempel data JSON komentar terlebih dahulu.', true);
          return;
        }

        var btn = this;
        btn.disabled = true;
        btn.textContent = '⏳ Mengimpor ke DB...';

        api('/api/admin/seed-import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain: dom,
            slug: slug,
            status: status,
            jsonText: jsonText
          })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          return res.json();
        }).then(function (data) {
          btn.disabled = false;
          btn.textContent = '📥 Impor Langsung ke DB';
          toast('Sukses! Diimpor ' + data.insertedParents + ' thread (' + data.totalInserted + ' total komentar) status ' + data.status + '.');
          try {
            var parsed = JSON.parse(jsonText);
            var threads = Array.isArray(parsed) ? parsed : (parsed.threads || parsed.comments || []);
            renderSeedPreview(threads);
          } catch (_e) {}
          loadAll();
          loadSeedTargets();
        }).catch(function () {
          btn.disabled = false;
          btn.textContent = '📥 Impor Langsung ke DB';
          toast('Gagal mengimpor komentar ke database. Periksa format JSON.', true);
        });
      });

      document.getElementById('btn-copy-d1-sql').addEventListener('click', function () {
        var dom = (document.getElementById('seed-domain').value || '').trim();
        var slug = (document.getElementById('seed-slug').value || '').trim() || '/';
        var jsonText = document.getElementById('seed-json-input').value.trim();
        var status = document.getElementById('seed-import-status').value;

        if (!dom) {
          toast('Isi domain target.', true);
          return;
        }
        if (!jsonText) {
          toast('Tempel data JSON komentar terlebih dahulu.', true);
          return;
        }

        try {
          var parsed = JSON.parse(jsonText);
          var threads = Array.isArray(parsed) ? parsed : (parsed.threads || parsed.comments || []);
          if (!threads.length) throw new Error('Kosong');

          var escSql = function (s) { return String(s || '').replace(/'/g, "''"); };
          var statements = [];
          var now = Date.now();
          var stCode = status === 'approved' ? 1 : 0;
          var eDom = escSql(dom);
          var eSlug = escSql(slug);
          statements.push('-- Seed comments (v2 normalized) for https://' + dom + slug);
          statements.push("INSERT INTO domains (domain, label, default_lang, is_active, show_public, last_slug) VALUES ('" + eDom + "', '', 'auto', 1, 0, '" + eSlug + "') ON CONFLICT(domain) DO UPDATE SET last_slug = excluded.last_slug;");
          statements.push("INSERT OR IGNORE INTO pages (domain, slug) VALUES ('" + eDom + "', '" + eSlug + "');");
          var pageSub = "(SELECT id FROM pages WHERE domain = '" + eDom + "' AND slug = '" + eSlug + "')";

          threads.forEach(function (t) {
            var author = escSql(t.author_name || (t.is_admin ? 'Admin' : 'Pembaca'));
            var content = escSql(t.content || '');
            var hours = Math.max(0.05, Number(t.hours_ago) || 12);
            var tsSec = Math.floor((now - hours * 3600000) / 1000);
            var likes = Math.min(999, Math.max(0, parseInt(t.likes_count, 10) || 0));
            var isAdmin = t.is_admin ? 1 : 0;
            statements.push("INSERT INTO comments (page_id, parent_id, author_name, author_email, content, is_admin, likes_count, status_code, ts) VALUES (" + pageSub + ", NULL, '" + author + "', '', '" + content + "', " + isAdmin + ", " + likes + ", " + stCode + ", " + tsSec + ");");

            if (Array.isArray(t.replies)) {
              t.replies.forEach(function (r) {
                var rAuthor = escSql(r.author_name || (r.is_admin ? 'Admin' : 'Pembaca'));
                var rContent = escSql(r.content || '');
                var rHours = Math.max(0.02, Number(r.hours_ago) || (hours * 0.65));
                var rTsSec = Math.floor((now - rHours * 3600000) / 1000);
                var rLikes = Math.min(999, Math.max(0, parseInt(r.likes_count, 10) || 0));
                var rAdmin = r.is_admin ? 1 : 0;
                statements.push("INSERT INTO comments (page_id, parent_id, author_name, author_email, content, is_admin, likes_count, status_code, ts) VALUES (" + pageSub + ", (SELECT MAX(id) FROM comments WHERE page_id = " + pageSub + " AND parent_id IS NULL), '" + rAuthor + "', '', '" + rContent + "', " + rAdmin + ", " + rLikes + ", " + stCode + ", " + rTsSec + ");");
              });
            }
          });

          copyTextToClipboard(statements.join('\\n'), 'SQL Cloudflare D1 disalin ke clipboard.');
        } catch (_err) {
          toast('Format JSON tidak valid.', true);
        }
      });

      document.getElementById('btn-clear-seed').addEventListener('click', function () {
        document.getElementById('seed-json-input').value = '';
        renderSeedPreview([]);
        toast('Editor di-reset.');
      });

      if (token) {
        loadAll();
      } else {
        showLogin('');
      }
    })();
  </script>
</body>
</html>`;
}
