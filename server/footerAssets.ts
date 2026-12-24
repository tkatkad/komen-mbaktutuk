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
  /* Sticky Layout & Unified 3-Column Dark Responsive Footer */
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
    grid-template-columns: 1.35fr 1fr 1fr;
    gap: 40px;
    align-items: start;
    margin-bottom: 36px;
  }
  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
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
    gap: 9px;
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
    max-width: 380px;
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
    gap: 8px 12px;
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

  @media (max-width: 900px) {
    .footer-grid {
      grid-template-columns: 1fr 1fr;
      gap: 32px;
    }
    .footer-col:first-child {
      grid-column: 1 / -1;
    }
  }
  @media (max-width: 600px) {
    .footer-grid {
      grid-template-columns: 1fr;
      gap: 28px;
    }
    .footer-col:first-child {
      grid-column: auto;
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

  return `
  <footer class="site-footer" role="contentinfo">
    <div class="wrap">
      <div class="footer-grid">
        <!-- Kolom 1: Brand & Deskripsi -->
        <div class="footer-col">
          <div class="footer-brand-wrap">
            <a class="brand" href="/" aria-label="KOMEN — komen.web.id">
              <span class="brand-word"><span class="bw-a">KO</span><span class="bw-b">MEN</span></span>
              <span class="brand-sub">komen.web.id</span>
            </a>
          </div>
          <p class="footer-brand-desc" data-fi18n="desc">
            ${isEn
              ? 'Ultra-lightweight (&lt; 4 KB gzip), fast, and privacy-first comment widget for websites and blogs. Zero accounts needed for readers, spam-free moderation, and ad-free.'
              : 'Form Komentar gratis yang super ringan (&lt; 4 KB gzip), cepat, dan bebas iklan untuk blog serta website. Tanpa registrasi akun pembaca, bebas spam, dan privasi terjaga.'
            }
          </p>
          ${col1Custom.length ? `
            <div style="margin-top: 8px;">
              <ul class="footer-links-list">
                ${col1Custom.map(renderCustomItem).join('')}
              </ul>
            </div>
          ` : ''}
        </div>

        <!-- Kolom 2: Navigasi & Fitur Utama (Tanpa link ke /adminkomen) -->
        <div class="footer-col">
          <h3 class="footer-heading" data-fi18n="col2">${isEn ? 'Features &amp; Directory' : 'Fitur &amp; Navigasi'}</h3>
          <ul class="footer-links-list">
            <li><a href="/" data-fi18n="home">${isEn ? 'Home' : 'Beranda'}</a></li>
            <li><a href="/#cara-pasang" data-fi18n="install">${isEn ? 'Install Widget' : 'Pasang Widget'}</a></li>
            <li><a href="/ambil-kode-widget.html" data-fi18n="getCodeId" data-save-ui-lang="id">${isEn ? 'Get Widget Code (ID)' : 'Ambil Kode Widget (ID)'}</a></li>
            <li><a href="/demo-widget.html" data-fi18n="demo" data-save-ui-lang="en">${isEn ? 'Free Comment Widget Demo (EN)' : 'Demo Free Comment Widget (EN)'}</a></li>
            <li><a href="/kelola" data-fi18n="manage">${isEn ? 'Owner Moderation' : 'Kelola Komentar'}</a></li>
            <li><a href="/pengguna" data-fi18n="dir">${isEn ? 'User Sites Directory' : 'Situs Pengguna'}</a></li>
            <li><a href="/trending-topics-100-indonesia" data-fi18n="trendId">${isEn ? 'Trending Top 100 (ID)' : 'Trending 100 Indonesia'}</a></li>
            <li><a href="/trending-topics-100-english" data-fi18n="trendEn">${isEn ? 'Trending Top 100 (EN)' : 'Trending 100 English'}</a></li>
            <li><a href="/ide-kreatif" data-fi18n="ideas">${isEn ? 'Creative Ideas with a Free Comment Form' : 'Ide-ide Kreatif dengan Form Komentar Gratis'}</a></li>
            <li><a href="/form-komentar" data-fi18n="subId" data-save-ui-lang="id">${isEn ? 'Comment Form Articles (ID)' : 'Artikel Form Komentar (ID)'}</a></li>
            <li><a href="/comment-form" data-fi18n="subEn" data-save-ui-lang="en">${isEn ? 'Comment Form Guides (EN)' : 'Panduan Comment Form (EN)'}</a></li>
            <li><a href="/forum-mikro/" data-fi18n="microForumId" data-save-ui-lang="id">${isEn ? 'User Feedback Forum (ID)' : 'Forum Aspirasi Widget (ID)'}</a></li>
            <li><a href="/micro-forum/" data-fi18n="microForumEn" data-save-ui-lang="en">${isEn ? 'User Service Forum (EN)' : 'User Service Forum (EN)'}</a></li>
            <li><a href="/menfess" data-fi18n="menfessId" data-save-ui-lang="id">${isEn ? 'Menfess Wall (ID)' : 'Dinding Menfess (ID)'}</a></li>
            <li><a href="/confession" data-fi18n="confessionEn" data-save-ui-lang="en">${isEn ? 'Confession Wall (EN)' : 'Confession Wall (EN)'}</a></li>
            ${col2Custom.map(renderCustomItem).join('')}
          </ul>
        </div>

        <!-- Kolom 3: Informasi, Kebijakan & Transparansi -->
        <div class="footer-col">
          <h3 class="footer-heading" data-fi18n="col3">${isEn ? 'Legal &amp; Information' : 'Informasi &amp; Legal'}</h3>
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
          <span data-fi18n="tagline">${isEn ? 'Lightweight, fast, and ad-free comment engine.' : 'Form Komentar gratis yang ringan, cepat, dan bebas iklan.'}</span>
        </div>
      </div>
    </div>
  </footer>
  `.trim();
}
