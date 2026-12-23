export interface FooterCustomLink {
  id: string;
  label: string;
  url: string;
  column: 1 | 2 | 3;
  isExternal?: boolean;
}

export interface FooterConfig {
  customText?: string;
  customLinks?: FooterCustomLink[];
}

export const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  customText: 'Form Komentar gratis yang ringan, cepat, dan terbuka.',
  customLinks: [],
};

// Global in-memory storage for local Node.js server
export let currentFooterConfig: FooterConfig = { ...DEFAULT_FOOTER_CONFIG };

export function updateCurrentFooterConfig(next: Partial<FooterConfig>): FooterConfig {
  currentFooterConfig = {
    customText: typeof next.customText === 'string' ? next.customText.trim() : currentFooterConfig.customText,
    customLinks: Array.isArray(next.customLinks)
      ? next.customLinks
          .filter((item) => item && typeof item.label === 'string' && typeof item.url === 'string')
          .map((item) => ({
            id: String(item.id || `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
            label: String(item.label).trim().slice(0, 60),
            url: String(item.url).trim().slice(0, 300),
            column: (item.column === 1 || item.column === 2 || item.column === 3 ? item.column : 2) as 1 | 2 | 3,
            isExternal: Boolean(item.isExternal || /^https?:\/\//i.test(item.url)),
          }))
      : currentFooterConfig.customLinks || [],
  };
  return currentFooterConfig;
}

export const SHARED_FOOTER_CSS = `
  /* Sticky Layout & Unified 3-Column Dark Responsive Footer */
  html, body {
    min-height: 100vh;
  }
  body {
    display: flex;
    flex-direction: column;
  }
  main {
    flex: 1 0 auto;
  }
  .site-footer {
    margin-top: auto;
    background: #090d16;
    color: #94a3b8;
    border-top: 1px solid #1e293b;
    font-size: 15.5px;
    line-height: 1.6;
    padding: 56px 0 32px;
  }
  .site-footer a {
    color: #cbd5e1;
    text-decoration: none;
    transition: color 0.15s ease, transform 0.15s ease;
  }
  .site-footer a:hover {
    color: #60a5fa;
    text-decoration: underline;
  }
  .footer-grid {
    display: grid;
    grid-template-columns: 1.4fr 1fr 1fr;
    gap: 40px;
    align-items: start;
    margin-bottom: 40px;
  }
  .footer-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .footer-heading {
    font-size: 14.5px;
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
    margin: 10px 0 0;
  }
  .footer-status-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 600;
    color: #34d399;
    background: rgba(16, 185, 129, 0.1);
    border: 1px solid rgba(16, 185, 129, 0.25);
    padding: 4px 12px;
    border-radius: 999px;
    margin-top: 10px;
    width: fit-content;
  }
  .footer-status-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 0 8px #10b981;
  }
  .footer-custom-badge {
    font-size: 11px;
    background: #1e293b;
    color: #93c5fd;
    padding: 2px 6px;
    border-radius: 4px;
    margin-left: 6px;
  }
  .footer-bottom-bar {
    border-top: 1px solid #1e293b;
    padding-top: 24px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
    font-size: 14px;
    color: #64748b;
  }
  .footer-bottom-bar a {
    color: #94a3b8;
  }
  .footer-bottom-bar a:hover {
    color: #60a5fa;
  }
  .footer-notice-box {
    background: #0f172a;
    border: 1px solid #1e293b;
    border-radius: 8px;
    padding: 10px 14px;
    margin-top: 14px;
    font-size: 13.5px;
    color: #94a3b8;
    line-height: 1.5;
  }
  .footer-brand-wrap .brand-word .bw-a {
    color: #f8fafc !important;
  }
  .footer-brand-wrap .brand-sub {
    color: #94a3b8 !important;
  }

  @media (max-width: 860px) {
    .footer-grid {
      grid-template-columns: 1fr;
      gap: 32px;
    }
    .site-footer {
      padding: 42px 0 28px;
    }
  }
`.trim();

function escHtml(str: string | null | undefined): string {
  return String(str == null ? '' : str).replace(/[&<>"']/g, (m) => {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[m] || m;
  });
}

export function renderSharedFooterHTML(
  origin: string = '',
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

  return `
  <footer class="site-footer" role="contentinfo">
    <div class="wrap">
      <div class="footer-grid">
        <!-- Kolom 1: Brand & Visi -->
        <div class="footer-col">
          <div class="footer-brand-wrap">
            <a class="brand" href="/" aria-label="KOMEN — komen.web.id">
              <span class="brand-word"><span class="bw-a">KO</span><span class="bw-b">MEN</span></span>
              <span class="brand-sub">komen.web.id</span>
            </a>
          </div>
          <p class="footer-brand-desc">
            ${isEn
              ? 'Ultra-lightweight (< 4 KB gzip), fast, and privacy-first comment widget for websites and blogs. Zero accounts needed for readers, spam-free moderation, and developer-friendly.'
              : 'Form Komentar gratis yang super ringan (&lt; 4 KB gzip), cepat, dan terbuka untuk blog serta website. Tanpa registrasi akun pembaca, bebas spam, dan privasi terjaga.'
            }
          </p>
          <div class="footer-status-pill">
            <span class="footer-status-dot" aria-hidden="true"></span>
            <span>${isEn ? 'Systems Operational &bull; Global Edge' : 'Sistem Normal &bull; Edge Cache Global'}</span>
          </div>
          ${col1Custom.length ? `
            <div style="margin-top: 10px;">
              <ul class="footer-links-list">
                ${col1Custom.map((l) => `
                  <li>
                    <a href="${escHtml(l.url)}"${l.isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>
                      ${escHtml(l.label)}
                      ${l.isExternal ? '<span class="footer-custom-badge">&nearr;</span>' : ''}
                    </a>
                  </li>
                `).join('')}
              </ul>
            </div>
          ` : ''}
        </div>

        <!-- Kolom 2: Navigasi & Fitur Utama (Tanpa link ke /adminkomen) -->
        <div class="footer-col">
          <h3 class="footer-heading">${isEn ? 'Features &amp; Directory' : 'Fitur &amp; Navigasi'}</h3>
          <ul class="footer-links-list">
            <li><a href="/#cara-pasang">${isEn ? 'Install Widget' : 'Pasang Widget'}</a></li>
            <li><a href="/kelola">${isEn ? 'Owner Moderation' : 'Kelola Komentar'}</a></li>
            <li><a href="/pengguna">${isEn ? 'User Sites Directory' : 'Direktori Pengguna'}</a></li>
            <li><a href="/trending-topics-100-indonesia">${isEn ? 'Trending Top 100 (ID)' : 'Top 100 Indonesia'}</a></li>
            <li><a href="/trending-topics-100-english">${isEn ? 'Trending Top 100 (EN)' : 'Top 100 English'}</a></li>
            <li><a href="/preview">${isEn ? 'Widget Simulator' : 'Widget Simulator'}</a></li>
            ${col2Custom.map((l) => `
              <li>
                <a href="${escHtml(l.url)}"${l.isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>
                  ${escHtml(l.label)}
                  ${l.isExternal ? '<span class="footer-custom-badge">&nearr;</span>' : ''}
                </a>
              </li>
            `).join('')}
          </ul>
        </div>

        <!-- Kolom 3: Kebijakan & Transparansi AdSense -->
        <div class="footer-col">
          <h3 class="footer-heading">${isEn ? 'Legal &amp; Transparency' : 'Informasi &amp; Legal'}</h3>
          <ul class="footer-links-list">
            <li><a href="/tentang">${isEn ? 'About Us' : 'Tentang Kami'}</a></li>
            <li><a href="/kontak">${isEn ? 'Contact' : 'Kontak'}</a></li>
            <li><a href="/privasi">${isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}</a></li>
            <li><a href="/ketentuan">${isEn ? 'Terms of Service' : 'Syarat &amp; Ketentuan'}</a></li>
            <li><a href="/disclaimer">Disclaimer</a></li>
            <li><a href="/ads.txt">ads.txt</a></li>
            <li><a href="/sitemap.xml">Sitemap (XML)</a></li>
            ${col3Custom.map((l) => `
              <li>
                <a href="${escHtml(l.url)}"${l.isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>
                  ${escHtml(l.label)}
                  ${l.isExternal ? '<span class="footer-custom-badge">&nearr;</span>' : ''}
                </a>
              </li>
            `).join('')}
          </ul>
        </div>
      </div>

      ${customText ? `
        <div class="footer-notice-box">
          ${escHtml(customText)}
        </div>
      ` : ''}

      <div class="footer-bottom-bar">
        <span>&copy; 2026 komen.web.id &bull; ${isEn ? 'All rights reserved.' : 'Hak cipta dilindungi.'}</span>
        <span>${isEn ? 'Capital-efficient open comment infrastructure.' : 'Form Komentar gratis yang ringan, dan cepat.'}</span>
      </div>
    </div>
  </footer>
  `.trim();
}
