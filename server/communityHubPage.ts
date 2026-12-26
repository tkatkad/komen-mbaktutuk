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

export type CommunityLang = 'id' | 'en';

interface CommunityCardItem {
  badge: string;
  accent: 'primary' | 'teal' | 'amber';
  title: string;
  desc: string;
  href: string;
  linkLabel: string;
  saveLang?: 'id' | 'en';
}

function sanitizeOrigin(origin: string): string {
  const clean = String(origin || '').trim().replace(/\/+$/, '');
  return /^https?:\/\//i.test(clean) ? clean : 'https://komen.web.id';
}

function escapeHtml(raw: string): string {
  return String(raw || '').replace(/[&<>"']/g, (m) => {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[m] || m;
  });
}

function getCommunityCards(lang: CommunityLang): CommunityCardItem[] {
  if (lang === 'en') {
    return [
      {
        badge: 'Support & Feedback',
        accent: 'teal',
        title: 'User Service & Feedback Forum',
        desc: 'Submit feature requests, report embed or CORS issues, and ask moderation questions directly with our team.',
        href: '/micro-forum/',
        linkLabel: 'Open User Service Forum',
        saveLang: 'en',
      },
      {
        badge: 'Open Wall',
        accent: 'amber',
        title: 'Confession Wall',
        desc: 'Read and post lightweight community notes, greetings, appreciation, and honest opinions using quick starter tags.',
        href: '/confession',
        linkLabel: 'Visit Confession Wall',
        saveLang: 'en',
      },
      {
        badge: 'Inspiration',
        accent: 'primary',
        title: 'Creative Ideas Showcase',
        desc: 'Explore 10 practical ways to turn a lightweight comment widget into micro-forums, guestbooks, Q&A desks, and catalogs.',
        href: '/ide-kreatif',
        linkLabel: 'Browse Creative Ideas',
      },
      {
        badge: 'Live Example',
        accent: 'teal',
        title: '31-Day Calendar Diary & Tracker',
        desc: 'Interactive example tracking meals, drinks, spending, income, menstrual cycle, work notes, and diary entries with HH:mm timestamps and social sharing.',
        href: '/creative-ideas/calendar-diary',
        linkLabel: 'Open Calendar Diary Demo',
      },
      {
        badge: 'Top 100',
        accent: 'primary',
        title: 'Top 100 Trending Articles',
        desc: 'Discover the most actively discussed articles across public websites powered by the komen.web.id comment widget.',
        href: '/trending-topics-100-english',
        linkLabel: 'Explore Trending Top 100',
      },
      {
        badge: 'Directory',
        accent: 'teal',
        title: 'User Sites Directory',
        desc: 'Browse verified websites and blogs that opted in to share their public comment-enabled domain in our directory.',
        href: '/pengguna',
        linkLabel: 'View User Sites Directory',
      },
      {
        badge: 'Guides',
        accent: 'primary',
        title: 'Comment Form Guides & Articles',
        desc: 'Read step-by-step tutorials on building fast, ad-free comment threads for static sites, blogs, and CMS templates.',
        href: '/comment-form',
        linkLabel: 'Read All Guides',
        saveLang: 'en',
      },
    ];
  }
  return [
    {
      badge: 'Layanan & Aspirasi',
      accent: 'teal',
      title: 'Forum Aspirasi Widget',
      desc: 'Kirim saran fitur, laporan bug pemasangan atau CORS, serta tanya jawab moderasi widget komentar langsung bersama pengelola.',
      href: '/forum-mikro/',
      linkLabel: 'Buka Forum Aspirasi',
      saveLang: 'id',
    },
    {
      badge: 'Papan Terbuka',
      accent: 'amber',
      title: 'Dinding Menfess',
      desc: 'Baca dan kirim curhat ringan, salam hangat, apresiasi, serta opini jujur dengan tag pembuka cepat yang langsung siap tulis.',
      href: '/menfess',
      linkLabel: 'Kunjungi Dinding Menfess',
      saveLang: 'id',
    },
    {
      badge: 'Inspirasi',
      accent: 'primary',
      title: 'Ide-ide Kreatif',
      desc: 'Temukan 10 ide praktis memanfaatkan form komentar ringan untuk forum mikro, buku tamu digital, tanya jawab, hingga katalog UMKM.',
      href: '/ide-kreatif',
      linkLabel: 'Lihat Ide-ide Kreatif',
    },
    {
      badge: 'Contoh Interaktif',
      accent: 'teal',
      title: 'Diary Kalender 31 Hari',
      desc: 'Contoh nyata widget komentar untuk catatan makan, minum, belanja, uang masuk, menstrual, pekerjaan, dan diary lengkap dengan jam:menit serta tombol bagikan ke medsos.',
      href: '/ide-kreatif/diary-kalender',
      linkLabel: 'Buka Contoh Diary Kalender',
    },
    {
      badge: 'Top 100',
      accent: 'primary',
      title: 'Trending 100 Indonesia',
      desc: 'Telusuri artikel paling ramai dikomentari di jaringan situs publik berbahasa Indonesia yang memakai widget komen.web.id.',
      href: '/trending-topics-100-indonesia',
      linkLabel: 'Buka Trending 100',
    },
    {
      badge: 'Direktori',
      accent: 'teal',
      title: 'Situs Pengguna',
      desc: 'Lihat daftar website dan blog aktif yang telah disetujui tampil di direktori publik pengguna widget komentar gratis.',
      href: '/pengguna',
      linkLabel: 'Lihat Situs Pengguna',
    },
    {
      badge: 'Artikel',
      accent: 'primary',
      title: 'Panduan & Artikel Form Komentar',
      desc: 'Baca arsip panduan teknis memasang komentar ringan di Blogger, WordPress, HTML statis, situs statis modern, dan template CMS.',
      href: '/form-komentar',
      linkLabel: 'Baca Semua Panduan',
      saveLang: 'id',
    },
  ];
}

const COMMUNITY_CSS = `
  :root {
    color-scheme: light;
    --bg: #f8fafc;
    --surface: #ffffff;
    --border: #e2e8f0;
    --text: #0f172a;
    --body: #334155;
    --muted: #475569;
    --primary: #1d4ed8;
    --primary-soft: #eff6ff;
    --primary-border: #bfdbfe;
    --teal-text: #0f766e;
    --teal-soft: #f0fdfa;
    --teal-border: #99f6e4;
    --amber-text: #b45309;
    --amber-soft: #fffbeb;
    --amber-border: #fde68a;
  }
  * { box-sizing: border-box; }
  html { font-size: 16px; }
  body {
    margin: 0;
    font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    background: var(--bg);
    color: var(--text);
    font-size: 17px;
    line-height: 1.65;
    -webkit-font-smoothing: antialiased;
  }
  a { color: var(--primary); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .wrap {
    width: min(1160px, calc(100% - clamp(32px, 8vw, 120px)));
    margin: 0 auto;
  }
  ${BRAND_LOCKUP_CSS}
  ${SITE_LANG_TOGGLE_CSS}
  ${STANDARD_HEADER_SUBBAR_CSS}
  ${SHARED_FOOTER_CSS}
  main {
    padding: 40px 0 68px;
  }
  .hub-hero {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 32px 34px;
    margin-bottom: 28px;
  }
  .hub-kicker {
    display: inline-block;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--primary);
    background: var(--primary-soft);
    border: 1px solid var(--primary-border);
    border-radius: 8px;
    padding: 4px 10px;
    margin-bottom: 14px;
  }
  h1 {
    margin: 0 0 12px;
    font-size: clamp(28px, 3.2vw, 40px);
    line-height: 1.2;
    letter-spacing: -0.025em;
    color: var(--text);
  }
  .hub-lead {
    margin: 0;
    max-width: 780px;
    color: var(--body);
    font-size: clamp(16.5px, 1.35vw, 19px);
    line-height: 1.65;
  }
  .hub-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 18px;
  }
  .hub-card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 24px 24px 22px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: border-color 0.16s ease, box-shadow 0.16s ease;
  }
  .hub-card:hover {
    border-color: #93c5fd;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.05);
  }
  .hub-badge {
    align-self: flex-start;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.02em;
    padding: 4px 10px;
    border-radius: 7px;
    border: 1px solid transparent;
  }
  .hub-badge-primary {
    background: var(--primary-soft);
    border-color: var(--primary-border);
    color: var(--primary);
  }
  .hub-badge-teal {
    background: var(--teal-soft);
    border-color: var(--teal-border);
    color: var(--teal-text);
  }
  .hub-badge-amber {
    background: var(--amber-soft);
    border-color: var(--amber-border);
    color: var(--amber-text);
  }
  .hub-card h2 {
    margin: 0;
    font-size: 20px;
    line-height: 1.35;
    color: var(--text);
  }
  .hub-card p {
    margin: 0;
    font-size: 15.5px;
    line-height: 1.6;
    color: var(--body);
    flex: 1;
  }
  .hub-card-link {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 15px;
    font-weight: 700;
    color: var(--primary);
    padding-top: 6px;
  }
  .hub-card-link:hover {
    text-decoration: underline;
  }
  .hub-note {
    margin-top: 26px;
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 14px 20px;
  }
  .hub-note p {
    margin: 0;
    font-size: 15.5px;
    color: var(--body);
  }
  .hub-note-link {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 8px 16px;
    border-radius: 10px;
    border: 1px solid #cbd5e1;
    background: #f8fafc;
    color: #0f172a;
    font-size: 14.5px;
    font-weight: 700;
    text-decoration: none;
    white-space: nowrap;
  }
  .hub-note-link:hover {
    background: #eff6ff;
    border-color: #93c5fd;
    color: #1d4ed8;
    text-decoration: none;
  }
  @media (max-width: 960px) {
    .hub-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 640px) {
    .wrap { width: min(1160px, calc(100% - 24px)); }
    main { padding: 24px 0 48px; }
    .hub-hero { padding: 22px 20px; border-radius: 14px; }
    .hub-grid { grid-template-columns: 1fr; gap: 14px; }
    .hub-card { padding: 20px 18px; }
    .hub-note { padding: 18px 18px; }
    .hub-note-link { width: 100%; }
  }
`.trim();

export function renderCommunityHubHTML(lang: CommunityLang, origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  const isEn = lang === 'en';
  const idPath = '/komunitas';
  const enPath = '/community';
  const canonical = `${safeOrigin}${isEn ? enPath : idPath}`;

  const title = isEn
    ? 'Community & Archive: Forum, Wall & Ideas – komen.web.id'
    : 'Komunitas & Arsip: Forum, Menfess & Ide – komen.web.id';
  const description = isEn
    ? 'Explore the komen.web.id community and archive hub: User Service Forum, Confession Wall, Creative Ideas, Top 100 Trending, and user websites.'
    : 'Jelajahi hub komunitas dan arsip komen.web.id: Forum Aspirasi Widget, Dinding Menfess, Ide Kreatif, Trending 100, serta situs pengguna aktif.';

  const seoHead = buildStandardSeoMetaAndJsonLd({
    lang,
    title,
    description,
    canonicalUrl: canonical,
    idUrl: `${safeOrigin}${idPath}`,
    enUrl: `${safeOrigin}${enPath}`,
    xDefaultUrl: `${safeOrigin}${idPath}`,
    breadcrumbs: [
      { name: isEn ? 'Home' : 'Beranda', url: `${safeOrigin}/` },
      { name: isEn ? 'Community & Archive' : 'Komunitas & Arsip', url: canonical },
    ],
    faqs: isEn
      ? [
          {
            question: 'Where can I find the User Service Forum and Confession Wall?',
            answer: 'Both spaces are linked directly inside this Community & Archive hub so the main footer stays focused on widget setup and documentation.',
          },
          {
            question: 'Is this hub meant for installing the comment widget?',
            answer: 'No. This directory groups community spaces, creative showcases, and archives. To get the 2-line embed snippet, visit the Live Demo page.',
          },
        ]
      : [
          {
            question: 'Di mana letak Forum Aspirasi Widget dan Dinding Menfess?',
            answer: 'Seluruh ruang komunitas dan arsip disatukan di halaman Komunitas & Arsip ini agar footer utama tetap ringkas dan fokus pada alur pemasangan widget.',
          },
          {
            question: 'Apakah halaman ini digunakan untuk mengambil kode embed widget?',
            answer: 'Bukan. Halaman ini khusus merangkum ruang komunitas, ide kreatif, dan arsip diskusi. Untuk mengambil snippet 2 baris, buka halaman Ambil Kode Widget.',
          },
        ],
  });

  const cardsHtml = getCommunityCards(lang)
    .map((c) => {
      const saveAttr = c.saveLang ? ` data-save-ui-lang="${c.saveLang}"` : '';
      return `
      <article class="hub-card">
        <span class="hub-badge hub-badge-${c.accent}">${escapeHtml(c.badge)}</span>
        <h2>${escapeHtml(c.title)}</h2>
        <p>${escapeHtml(c.desc)}</p>
        <a class="hub-card-link" href="${c.href}"${saveAttr}>${escapeHtml(c.linkLabel)} &rarr;</a>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
${FAVICON_HEAD_TAGS}
  ${seoHead}
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>${COMMUNITY_CSS}</style>
</head>
<body>
  ${renderStandardHeaderHTML({
    lang,
    langToggleHtml: renderLinkLangToggleHTML(lang, idPath, enPath),
  })}
  ${renderStandardSubbarHTML(
    [
      { label: isEn ? 'Home' : 'Beranda', href: '/' },
      { label: isEn ? 'Community & Archive' : 'Komunitas & Arsip', href: isEn ? enPath : idPath, active: true },
      { label: isEn ? 'User Forum' : 'Forum Aspirasi', href: isEn ? '/micro-forum/' : '/forum-mikro/' },
      { label: isEn ? 'Confessions' : 'Menfess', href: isEn ? '/confession' : '/menfess' },
      { label: isEn ? 'User Sites' : 'Situs Pengguna', href: '/pengguna' },
    ],
    isEn ? 'Community and archive navigation' : 'Navigasi Komunitas dan Arsip',
  )}

  <main class="wrap">
    <section class="hub-hero">
      <span class="hub-kicker">${isEn ? 'Community & Archive Directory' : 'Direktori Komunitas & Arsip'}</span>
      <h1>${isEn ? 'Community Spaces & Archive Hub' : 'Komunitas & Arsip komen.web.id'}</h1>
      <p class="hub-lead">
        ${isEn
          ? 'A dedicated hub uniting our non-setup spaces — feedback forum, confession wall, creative ideas, trending reads, and public site archive — separate from the widget installation flow.'
          : 'Halaman hub terpisah yang menyatukan seluruh ruang komunitas, inspirasi, dan arsip diskusi komen.web.id di luar alur pemasangan widget.'
        }
      </p>
    </section>

    <section class="hub-grid" aria-label="${isEn ? 'Community spaces and archives' : 'Daftar ruang komunitas dan arsip'}">
      ${cardsHtml}
    </section>

    <aside class="hub-note">
      <p>
        ${isEn
          ? 'Looking for the lightweight 2-line embed snippet instead of community archives?'
          : 'Ingin langsung memasang widget komentar ringan 2 baris di website Anda?'
        }
      </p>
      <a class="hub-note-link" href="${isEn ? '/demo-widget.html' : '/ambil-kode-widget.html'}" data-save-ui-lang="${lang}">
        ${isEn ? 'Open Live Demo & Code' : 'Buka Ambil Kode Widget'} &rarr;
      </a>
    </aside>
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

export function getCommunitySitemapPaths(): string[] {
  return ['/komunitas', '/community'];
}

export function getAllCommunityHtmlMap(origin: string): Record<string, string> {
  const safeOrigin = sanitizeOrigin(origin);
  const idHtml = renderCommunityHubHTML('id', safeOrigin);
  const enHtml = renderCommunityHubHTML('en', safeOrigin);
  return {
    '/komunitas': idHtml,
    '/komunitas/': idHtml,
    '/community': enHtml,
    '/community/': enHtml,
  };
}
