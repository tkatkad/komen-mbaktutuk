import type { FooterConfig, FooterCustomLink } from '../types';

interface SiteFooterProps {
  footerConfig: FooterConfig;
}

function sanitizeUrl(raw: string): string {
  const u = String(raw || '').trim();
  if (!u) return '/';
  if (u.startsWith('/') || u.startsWith('#') || /^https?:\/\//i.test(u) || /^mailto:/i.test(u)) {
    return u;
  }
  return '/';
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
        className="inline-flex items-center gap-1.5 text-slate-300 transition hover:text-blue-400 hover:underline"
      >
        <span>{link.label}</span>
        {external && (
          <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-blue-300">
            ↗
          </span>
        )}
      </a>
    </li>
  );
}

export function SiteFooter({ footerConfig }: SiteFooterProps) {
  const customLinks = footerConfig.customLinks || [];
  const col1Custom = customLinks.filter((l) => l.column === 1);
  const col2Custom = customLinks.filter((l) => l.column === 2);
  const col3Custom = customLinks.filter((l) => l.column === 3);
  const customText = (footerConfig.customText || '').trim();

  return (
    <footer
      role="contentinfo"
      className="mt-auto w-full border-t border-slate-800 bg-gradient-to-b from-[#0b1120] to-[#070b14] text-[15px] leading-relaxed text-slate-400"
    >
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-7 sm:px-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr] lg:gap-10">
          {/* Kolom 1: Brand & Deskripsi */}
          <div className="flex flex-col gap-3 sm:col-span-2 lg:col-span-1">
            <a href="/" className="inline-flex w-fit flex-col items-start gap-1 no-underline" aria-label="KOMEN — komen.web.id">
              <span className="relative inline-flex items-baseline pb-1 text-2xl font-extrabold tracking-[0.09em] leading-none">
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
              <span className="text-xs font-bold tracking-[0.05em] text-slate-400">komen.web.id</span>
            </a>

            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Form Komentar gratis yang super ringan (&lt; 4 KB gzip), cepat, dan bebas iklan untuk blog serta website.
              Tanpa registrasi akun pembaca, bebas spam, dan privasi terjaga.
            </p>

            {col1Custom.length > 0 && (
              <ul className="mt-1 flex flex-col gap-2 text-sm">
                {col1Custom.map((l) => (
                  <CustomLinkItem key={l.id} link={l} />
                ))}
              </ul>
            )}
          </div>

          {/* Kolom 2: Fitur & Navigasi (tanpa /adminkomen) */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-slate-50">
              Fitur &amp; Navigasi
            </h3>
            <ul className="flex flex-col gap-2 text-sm">
              <li><a href="/" className="text-slate-300 transition hover:text-blue-400 hover:underline">Beranda</a></li>
              <li><a href="/#cara-pasang" className="text-slate-300 transition hover:text-blue-400 hover:underline">Pasang Widget</a></li>
              <li><a href="/demo-widget.html" rel="noindex nofollow" className="text-slate-300 transition hover:text-blue-400 hover:underline">Test Widget</a></li>
              <li><a href="/kelola" className="text-slate-300 transition hover:text-blue-400 hover:underline">Kelola Komentar</a></li>
              <li><a href="/pengguna" className="text-slate-300 transition hover:text-blue-400 hover:underline">Situs Pengguna</a></li>
              <li><a href="/trending-topics-100-indonesia" className="text-slate-300 transition hover:text-blue-400 hover:underline">Trending 100 Indonesia</a></li>
              <li><a href="/trending-topics-100-english" className="text-slate-300 transition hover:text-blue-400 hover:underline">Trending 100 English</a></li>
              {col2Custom.map((l) => (
                <CustomLinkItem key={l.id} link={l} />
              ))}
            </ul>
          </div>

          {/* Kolom 3: Informasi & Legal */}
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.08em] text-slate-50">
              Informasi &amp; Legal
            </h3>
            <ul className="flex flex-col gap-2 text-sm">
              <li><a href="/tentang" className="text-slate-300 transition hover:text-blue-400 hover:underline">Tentang Kami</a></li>
              <li><a href="/kontak" className="text-slate-300 transition hover:text-blue-400 hover:underline">Kontak</a></li>
              <li><a href="/privasi" className="text-slate-300 transition hover:text-blue-400 hover:underline">Kebijakan Privasi</a></li>
              <li><a href="/ketentuan" className="text-slate-300 transition hover:text-blue-400 hover:underline">Syarat &amp; Ketentuan</a></li>
              <li><a href="/disclaimer" className="text-slate-300 transition hover:text-blue-400 hover:underline">Disclaimer</a></li>
              <li><a href="/sitemap.xml" className="text-slate-300 transition hover:text-blue-400 hover:underline">Sitemap (XML)</a></li>
              {col3Custom.map((l) => (
                <CustomLinkItem key={l.id} link={l} />
              ))}
            </ul>
          </div>
        </div>

        {customText && (
          <div className="mt-8 rounded-lg border border-slate-800 bg-slate-900/80 px-4 py-3 text-sm text-slate-300">
            {customText}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-5 text-xs text-slate-500">
          <span>&copy; 2026 komen.web.id &bull; Hak cipta dilindungi.</span>
          <span>Form Komentar gratis yang ringan, cepat, dan bebas iklan.</span>
        </div>
      </div>
    </footer>
  );
}
