import type { FooterConfig, FooterCustomLink } from '../types';

interface SiteFooterProps {
  footerConfig: FooterConfig;
  lang?: 'id' | 'en';
}

function sanitizeUrl(raw: string): string {
  const u = String(raw || '').trim();
  if (!u) return '/';
  if (u.startsWith('/') || u.startsWith('#') || /^https?:\/\//i.test(u) || /^mailto:/i.test(u)) {
    return u;
  }
  return '/';
}

function saveUiLang(target: 'id' | 'en') {
  try {
    localStorage.setItem('komen_ui_lang', target);
  } catch {
    // ignore storage errors
  }
}

function CustomLinkItem({ link }: { link: FooterCustomLink }) {
  const href = sanitizeUrl(link.url);
  const external = Boolean(link.isExternal || /^https?:\/\//i.test(href));
  const relParts: string[] = [];
  if (external) relParts.push('noopener', 'noreferrer');
  if (link.isNoindex) relParts.push('noindex', 'nofollow');
  return (
    <li>
      <a
        href={href}
        target={external ? '_blank' : undefined}
        rel={relParts.length > 0 ? relParts.join(' ') : undefined}
        className="inline-flex min-h-[36px] items-center gap-1.5 py-1 text-slate-300 transition hover:text-blue-400 hover:underline sm:min-h-0 sm:py-0"
      >
        <span>{link.label}</span>
        {external && (
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300">
            &#8599;
          </span>
        )}
      </a>
    </li>
  );
}

export function SiteFooter({ footerConfig, lang = 'id' }: SiteFooterProps) {
  const isEn = lang === 'en';
  const customLinks = footerConfig.customLinks || [];
  const col1Custom = customLinks.filter((l) => l.column === 1);
  const col2Custom = customLinks.filter((l) => l.column === 2);
  const col3Custom = customLinks.filter((l) => l.column === 3);
  const customText = (footerConfig.customText || '').trim();

  const getCodeHref = isEn ? '/demo-widget.html' : '/ambil-kode-widget.html';
  const trendHref = isEn ? '/trending-topics-100-english' : '/trending-topics-100-indonesia';
  const guidesHref = isEn ? '/comment-form' : '/form-komentar';
  const communityHref = isEn ? '/community' : '/komunitas';
  const crossLangHref = isEn ? '/ambil-kode-widget.html' : '/demo-widget.html';
  const crossLangTarget: 'id' | 'en' = isEn ? 'id' : 'en';

  const linkClass =
    'inline-flex min-h-[36px] items-center py-1 text-slate-300 transition hover:text-blue-400 hover:underline sm:min-h-0 sm:py-0';

  return (
    <footer
      role="contentinfo"
      className="mt-auto w-full border-t border-slate-800 bg-gradient-to-b from-[#0b1120] to-[#070b14] pt-10 pb-6 text-[15.5px] leading-[1.6] text-slate-400 sm:pt-[52px] sm:pb-7"
    >
      <div className="mx-auto w-[min(1320px,calc(100%-24px))] md:w-[min(1320px,calc(100%-clamp(52px,14vw,220px)))]">
        <div className="mb-9 grid grid-cols-1 items-start gap-6 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-7 lg:grid-cols-[1.45fr_1fr_1fr_1fr] lg:gap-9">
          {/* Brand Column */}
          <div className="flex min-w-0 flex-col gap-3 sm:col-span-3 lg:col-span-1">
            <a
              href="/"
              className="inline-flex w-fit flex-col items-start gap-1 leading-none no-underline"
              aria-label="KOMEN — komen.web.id"
              style={{ fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
            >
              <span className="relative inline-flex items-baseline pb-[5px] text-[27px] font-extrabold tracking-[0.09em] leading-none">
                <span className="text-slate-50">KO</span>
                <span className="text-blue-400">MEN</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] rounded-full"
                  style={{
                    background: 'linear-gradient(90deg, #f8fafc 0%, #f8fafc 39%, #60a5fa 39%, #60a5fa 100%)',
                  }}
                />
              </span>
              <span className="text-[13.5px] font-bold tracking-[0.05em] text-slate-400 leading-[1.1]">
                komen.web.id
              </span>
            </a>

            <p className="mt-1 max-w-[340px] text-[15px] leading-[1.65] text-slate-400 sm:max-w-[560px] lg:max-w-[340px]">
              {isEn
                ? 'Free comment widget under 4 KB gzip, fast and privacy-first for websites and blogs. No reader accounts needed, spam-free moderation, and ad-free.'
                : 'Widget komentar gratis di bawah 4 KB gzip, cepat, dan bebas iklan untuk blog serta website. Tanpa akun pembaca, bebas spam, dan privasi terjaga.'}
            </p>
          </div>

          {/* Column 1: Produk & Pasang / Product & Setup */}
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="mb-1 text-[13.5px] font-bold uppercase tracking-[0.08em] text-slate-50">
              {isEn ? 'Product & Setup' : 'Produk & Pasang'}
            </h3>
            <ul className="flex flex-col gap-1 sm:gap-2">
              <li>
                <a href="/#cara-pasang" className={linkClass}>
                  {isEn ? 'Install Widget' : 'Pasang Widget'}
                </a>
              </li>
              <li>
                <a
                  href={getCodeHref}
                  onClick={() => saveUiLang(lang)}
                  className={linkClass}
                >
                  {isEn ? 'Live Demo & Code' : 'Ambil Kode Widget'}
                </a>
              </li>
              <li>
                <a href="/kelola" className={linkClass}>
                  {isEn ? 'Owner Moderation' : 'Kelola Komentar'}
                </a>
              </li>
              {col1Custom.map((l) => (
                <CustomLinkItem key={l.id} link={l} />
              ))}
            </ul>
          </div>

          {/* Column 2: Bukti & Panduan / Proof & Guides */}
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="mb-1 text-[13.5px] font-bold uppercase tracking-[0.08em] text-slate-50">
              {isEn ? 'Proof & Guides' : 'Bukti & Panduan'}
            </h3>
            <ul className="flex flex-col gap-1 sm:gap-2">
              <li>
                <a href="/pengguna" className={linkClass}>
                  {isEn ? 'User Sites Directory' : 'Situs Pengguna'}
                </a>
              </li>
              <li>
                <a href={trendHref} className={linkClass}>
                  {isEn ? 'Trending Top 100' : 'Trending 100'}
                </a>
              </li>
              <li>
                <a
                  href={guidesHref}
                  onClick={() => saveUiLang(lang)}
                  className={linkClass}
                >
                  {isEn ? 'Guides & Articles' : 'Panduan & Artikel'}
                </a>
              </li>
              <li>
                <a
                  href={communityHref}
                  onClick={() => saveUiLang(lang)}
                  className={linkClass}
                >
                  {isEn ? 'Community & Archive' : 'Komunitas & Arsip'}
                </a>
              </li>
              {col2Custom.map((l) => (
                <CustomLinkItem key={l.id} link={l} />
              ))}
            </ul>
          </div>

          {/* Column 3: Legal & Info */}
          <div className="flex min-w-0 flex-col gap-3">
            <h3 className="mb-1 text-[13.5px] font-bold uppercase tracking-[0.08em] text-slate-50">
              {isEn ? 'Legal & Info' : 'Legal & Info'}
            </h3>
            <ul className="flex flex-col gap-1 sm:gap-2">
              <li>
                <a href="/tentang" className={linkClass}>
                  {isEn ? 'About Us' : 'Tentang Kami'}
                </a>
              </li>
              <li>
                <a href="/kontak" className={linkClass}>
                  {isEn ? 'Contact' : 'Kontak'}
                </a>
              </li>
              <li>
                <a href="/privasi" className={linkClass}>
                  {isEn ? 'Privacy Policy' : 'Kebijakan Privasi'}
                </a>
              </li>
              <li>
                <a href="/ketentuan" className={linkClass}>
                  {isEn ? 'Terms of Service' : 'Syarat & Ketentuan'}
                </a>
              </li>
              <li>
                <a href="/disclaimer" className={linkClass}>
                  Disclaimer
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" className={linkClass}>
                  Sitemap (XML)
                </a>
              </li>
              {col3Custom.map((l) => (
                <CustomLinkItem key={l.id} link={l} />
              ))}
            </ul>
          </div>
        </div>

        {customText && (
          <div className="mb-6 rounded-[10px] border border-slate-800 bg-slate-900/85 px-4 py-3 text-[14.5px] leading-[1.55] text-slate-300">
            {customText}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-slate-800 pt-[22px] text-[14px] text-slate-500">
          <span>
            &copy; 2026 komen.web.id &bull; {isEn ? 'All rights reserved.' : 'Hak cipta dilindungi.'}
          </span>
          <div className="inline-flex flex-wrap items-center gap-x-3.5 gap-y-2">
            <span>
              {isEn
                ? 'Lightweight, fast, and ad-free comment widget.'
                : 'Widget komentar ringan, cepat, dan bebas iklan.'}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              &bull;
            </span>
            <a
              href={crossLangHref}
              hrefLang={crossLangTarget}
              onClick={() => saveUiLang(crossLangTarget)}
              className="inline-flex min-h-[34px] items-center font-semibold text-slate-300 transition hover:text-blue-400 hover:underline sm:min-h-0"
            >
              {isEn ? 'Versi Indonesia' : 'English Demo'}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
