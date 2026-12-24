export interface FooterCustomLink {
  id: string;
  label: string;
  url: string;
  column: 1 | 2 | 3;
  isExternal?: boolean;
  isNoindex?: boolean;
}

export interface FooterConfig {
  customText?: string;
  customLinks?: FooterCustomLink[];
}

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  customText: '',
  customLinks: [],
};

// Global in-memory storage for local Node.js server
export let currentFooterConfig: FooterConfig = { ...DEFAULT_FOOTER_CONFIG };

function sanitizeFooterUrl(rawUrl: string): string {
  const u = String(rawUrl || '').trim().slice(0, 300);
  if (!u) return '/';
  if (
    u.startsWith('/') ||
    u.startsWith('#') ||
    /^https?:\/\//i.test(u) ||
    /^mailto:/i.test(u)
  ) {
    return u;
  }
  return '/';
}

export function updateCurrentFooterConfig(next: Partial<FooterConfig>): FooterConfig {
  currentFooterConfig = {
    customText: typeof next.customText === 'string' ? next.customText.trim().slice(0, 500) : currentFooterConfig.customText,
    customLinks: Array.isArray(next.customLinks)
      ? next.customLinks
          .filter((item) => item && typeof item.label === 'string' && typeof item.url === 'string' && item.label.trim())
          .map((item) => {
            const safeUrl = sanitizeFooterUrl(item.url);
            return {
              id: String(item.id || `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
              label: String(item.label).trim().slice(0, 60),
              url: safeUrl,
              column: (item.column === 1 || item.column === 2 || item.column === 3 ? item.column : 2) as 1 | 2 | 3,
              isExternal: Boolean(item.isExternal || /^https?:\/\//i.test(safeUrl)),
            };
          })
      : currentFooterConfig.customLinks || [],
  };
  return currentFooterConfig;
}

export const SHARED_FOOTER_CSS = `
  /* Sticky Layout & Unified 4-Column Dark Responsive Footer (1 Brand + 3 Link Columns) */
  html {
    min-height: 100%;
  }
  body {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
  }
  main {
    flex: 1 0 auto;
    width: 100%;
  }
  .site-footer {
    width: 100%;
    margin-top: auto;
    background: linear-gradient(180deg, #0b1120 0%, #070b14 100%);
    color: #94a3b8;
    border-top: 1px solid #1e293b;
    font-size: 15.5px;
    line-height: 1.6;
    padding: 52px 0 28px;
  }
  .site-footer a {
    color: #cbd5e1;
    text-decoration: none;
    transition: color 0.15s ease;
  }
  .site-footer a:hover {
    color: #60a5fa;
    text-decoration: underline;
  }
  .footer-grid {
    display: grid;
    grid-template-columns: 1.45fr 1fr 1fr 1fr;
    gap: 36px;
    align-items: start;
    margin-bottom: 36px;
  }
  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }
  .footer-heading {
    font-size: 13.5px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #f8fafc;
    margin: 0 0 4px;
  }
  .footer-links-list {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .footer-links-list li {
    margin: 0;
    padding: 0;
  }
  .footer-brand-desc {
    color: #94a3b8;
    font-size: 15px;
    line-height: 1.65;
    margin: 8px 0 0;
    max-width: 340px;
  }
  .footer-custom-badge {
    font-size: 11px;
    background: #1e293b;
    color: #93c5fd;
    padding: 2px 6px;
    border-radius: 4px;
    margin-left: 6px;
  }
  .footer-notice-box {
    background: rgba(15, 23, 42, 0.85);
    border: 1px solid #1e293b;
    border-radius: 10px;
    padding: 12px 16px;
    margin-bottom: 24px;
    font-size: 14.5px;
    color: #cbd5e1;
    line-height: 1.55;
  }
  .footer-bottom-bar {
    border-top: 1px solid #1e293b;
    padding-top: 22px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px 24px;
    font-size: 14px;
    color: #64748b;
  }
  .footer-bottom-bar a {
    color: #94a3b8;
  }
  .footer-bottom-bar a:hover {
    color: #60a5fa;
  }
  .footer-bottom-links {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
  }
  .footer-bottom-link {
    color: #cbd5e1 !important;
    font-weight: 600;
  }
  .footer-bottom-link:hover {
    color: #60a5fa !important;
  }
  .footer-bottom-sep {
    color: #475569;
  }
  .footer-brand-wrap .brand-word .bw-a {
    color: #f8fafc !important;
  }
  .footer-brand-wrap .brand-word .bw-b {
    color: #60a5fa !important;
  }
  .footer-brand-wrap .brand-word::after {
    background: linear-gradient(90deg, #f8fafc 0%, #f8fafc 39%, #60a5fa 39%, #60a5fa 100%) !important;
  }
  .footer-brand-wrap .brand-sub {
    color: #94a3b8 !important;
  }

  @media (max-width: 960px) {
    .footer-grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 28px 24px;
    }
    .footer-col:first-child {
      grid-column: 1 / -1;
    }
    .footer-brand-desc {
      max-width: 560px;
    }
  }
  @media (max-width: 640px) {
    .footer-grid {
      grid-template-columns: 1fr;
      gap: 24px;
    }
    .footer-col:first-child {
      grid-column: auto;
    }
    .footer-links-list {
      gap: 4px;
    }
    .footer-links-list a {
      display: inline-flex;
      align-items: center;
      min-height: 36px;
      padding: 4px 0;
    }
    .footer-bottom-link {
      display: inline-flex;
      align-items: center;
      min-height: 34px;
    }
    .site-footer {
      padding: 40px 0 24px;
    }
  }
`.trim();

function escHtml(str: string | null | undefined): string {
  return String(str == null ? '' : str).replace(/[&<>"']/g, (m) => {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[m] || m;
  });
}

export function renderSharedFooterHTML(
  _origin: string = '',
  lang: 'id' | 'en' = 'id',
  cfg?: FooterConfig,
): string {
  const isEn = lang === 'en';
  const effectiveCfg = cfg || currentFooterConfig || DEFAULT_FOOTER_CONFIG;
  const customLinks = effectiveCfg.customLinks || [];
  const col1Custom = customLinks.filter((l) => l.column === 1);
  const col2Custom = customLinks.filter((l) => l.column === 2);
  const col3Custom = customLinks.filter((l) => l.column === 3);

  const customText = (effectiveCfg.customText || '').trim();

  const renderCustomItem = (l: FooterCustomLink) => {
    const relParts: string[] = [];
    if (l.isExternal) relParts.push('noopener', 'noreferrer');
    if (l.isNoindex) relParts.push('noindex', 'nofollow');
    const relAttr = relParts.length ? ` rel="${relParts.join(' ')}"` : '';
    const targetAttr = l.isExternal ? ' target="_blank"' : '';
    return `
    <li>
      <a href="${escHtml(sanitizeFooterUrl(l.url))}"${targetAttr}${relAttr}>
        ${escHtml(l.label)}${l.isExternal ? '<span class="footer-custom-badge">&nearr;</span>' : ''}
      </a>
    </li>`;
  };

  const getCodeHref = isEn ? '/demo-widget.html' : '/ambil-kode-widget.html';
  const trendHref = isEn ? '/trending-topics-100-english' : '/trending-topics-100-indonesia';
  const guidesHref = isEn ? '/comment-form' : '/form-komentar';
  const communityHref = isEn ? '/community' : '/komunitas';
  const crossLangHref = isEn ? '/ambil-kode-widget.html' : '/demo-widget.html';
  const crossLangTarget = isEn ? 'id' : 'en';

  return `
  <footer class="site-footer" role="contentinfo">
    <div class="wrap">
      <div class="footer-grid">
        <!-- Brand Column -->
        <div class="footer-col">
          <div class="footer-brand-wrap">
            <a class="brand" href="/" aria-label="KOMEN — komen.web.id">
              <span class="brand-word"><span class="bw-a">KO</span><span class="bw-b">MEN</span></span>
              <span class="brand-sub">komen.web.id</span>
            </a>
          </div>
          <p class="footer-brand-desc" data-fi18n="desc">
            ${isEn
              ? 'Free comment widget under 4 KB gzip, fast and privacy-first for websites and blogs. No reader accounts needed, spam-free moderation, and ad-free.'
              : 'Widget komentar gratis di bawah 4 KB gzip, cepat, dan bebas iklan untuk blog serta website. Tanpa akun pembaca, bebas spam, dan privasi terjaga.'
            }
          </p>
        </div>

        <!-- Column 1: Produk & Pasang / Product & Setup -->
        <div class="footer-col">
          <h3 class="footer-heading" data-fi18n="col1">${isEn ? 'Product &amp; Setup' : 'Produk &amp; Pasang'}</h3>
          <ul class="footer-links-list">
            <li><a href="/#cara-pasang" data-fi18n="install">${isEn ? 'Install Widget' : 'Pasang Widget'}</a></li>
            <li><a href="${getCodeHref}" data-fi18n="getCode" data-fi18n-href="getCode" data-fi18n-save-lang="self" data-save-ui-lang="${lang}">${isEn ? 'Live Demo &amp; Code' : 'Ambil Kode Widget'}</a></li>
            <li><a href="/kelola" data-fi18n="manage">${isEn ? 'Owner Moderation' : 'Kelola Komentar'}</a></li>
            ${col1Custom.map(renderCustomItem).join('')}
          </ul>
        </div>

        <!-- Column 2: Bukti & Panduan / Proof & Guides -->
        <div class="footer-col">
          <h3 class="footer-heading" data-fi18n="col2">${isEn ? 'Proof &amp; Guides' : 'Bukti &amp; Panduan'}</h3>
          <ul class="footer-links-list">
            <li><a href="/pengguna" data-fi18n="dir">${isEn ? 'User Sites Directory' : 'Situs Pengguna'}</a></li>
            <li><a href="${trendHref}" data-fi18n="trend" data-fi18n-href="trend">${isEn ? 'Trending Top 100' : 'Trending 100'}</a></li>
            <li><a href="${guidesHref}" data-fi18n="guides" data-fi18n-href="guides" data-fi18n-save-lang="self" data-save-ui-lang="${lang}">${isEn ? 'Guides &amp; Articles' : 'Panduan &amp; Artikel'}</a></li>
            <li><a href="${communityHref}" data-fi18n="community" data-fi18n-href="community" data-fi18n-save-lang="self" data-save-ui-lang="${lang}">${isEn ? 'Community &amp; Archive' : 'Komunitas &amp; Arsip'}</a></li>
            ${col2Custom.map(renderCustomItem).join('')}
          </ul>
        </div>

        <!-- Column 3: Legal & Info -->
        <div class="footer-col">
          <h3 class="footer-heading" data-fi18n="col3">${isEn ? 'Legal &amp; Info' : 'Legal &amp; Info'}</h3>
          <ul class="footer-links-list">
            <li><a href="/tentang" data-fi18n="about">${isEn ? 'About Us' : 'Tentang Kami'}</a></li>
            <li><a href="/kontak" data-fi18n="contact">${isEn ? 'Contact' : 'Kontak'}</a></li>
            <li><a href="/privasi" data-fi18n="privacy">${isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}</a></li>
            <li><a href="/ketentuan" data-fi18n="terms">${isEn ? 'Terms of Service' : 'Syarat &amp; Ketentuan'}</a></li>
            <li><a href="/disclaimer">Disclaimer</a></li>
            <li><a href="/sitemap.xml">Sitemap (XML)</a></li>
            ${col3Custom.map(renderCustomItem).join('')}
          </ul>
        </div>
      </div>

      ${customText ? `
        <div class="footer-notice-box">
          ${escHtml(customText)}
        </div>
      ` : ''}

      <div class="footer-bottom-bar">
        <span data-fi18n="rights">&copy; 2026 komen.web.id &bull; ${isEn ? 'All rights reserved.' : 'Hak cipta dilindungi.'}</span>
        <div class="footer-bottom-links">
          <span data-fi18n="tagline">${isEn ? 'Lightweight, fast, and ad-free comment widget.' : 'Widget komentar ringan, cepat, dan bebas iklan.'}</span>
          <span class="footer-bottom-sep" aria-hidden="true">&bull;</span>
          <a class="footer-bottom-link" href="${crossLangHref}" hreflang="${crossLangTarget}" data-fi18n="crossLang" data-fi18n-href="crossLang" data-fi18n-hreflang="crossLang" data-fi18n-save-lang="crossLang" data-save-ui-lang="${crossLangTarget}">${isEn ? 'Versi Indonesia' : 'English Demo'}</a>
        </div>
      </div>
    </div>
  </footer>
  `.trim();
}
