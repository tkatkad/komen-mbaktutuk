import {
  ADSENSE_HEAD_TAGS,
  BRAND_FONT_LINK,
  BRAND_LOCKUP_CSS,
  SITE_LANG_TOGGLE_CSS,
  STANDARD_HEADER_SUBBAR_CSS,
  buildStandardSeoMetaAndJsonLd,
  renderLinkLangToggleHTML,
  renderStandardHeaderHTML,
  renderStandardSubbarHTML,
} from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';

export type MicroForumLang = 'id' | 'en';

interface FeedbackCategory {
  id: string;
  tag: string;
  accent: 'primary' | 'teal' | 'admin';
  badge: string;
  title: string;
  desc: string;
  tips: string;
  href: string;
  linkLabel: string;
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

function renderMicroForumHeader(lang: MicroForumLang): string {
  const isEn = lang === 'en';
  const idPath = '/forum-mikro/';
  const enPath = '/micro-forum/';
  const currentForumHref = isEn ? enPath : idPath;
  const guidesHref = isEn ? '/comment-form' : '/form-komentar';
  const menfessHref = isEn ? '/confession' : '/menfess';
  const demoHref = isEn ? '/demo-widget.html' : '/ambil-kode-widget.html';
  return `${renderStandardHeaderHTML({
    lang,
    langToggleHtml: renderLinkLangToggleHTML(lang, idPath, enPath),
  })}
  ${renderStandardSubbarHTML(
    [
      { label: isEn ? 'User Forum' : 'Aspirasi', href: currentForumHref, active: true },
      { label: isEn ? 'Guides' : 'Panduan', href: guidesHref },
      { label: isEn ? 'Confessions' : 'Menfess', href: menfessHref },
      { label: isEn ? 'Live Demo' : 'Ambil Kode', href: demoHref },
    ],
    isEn ? 'User Feedback Forum navigation' : 'Navigasi Forum Aspirasi',
  )}`;
}

const MICRO_FORUM_CSS = `
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --body: #334155;
      --muted: #475569;
      --primary: #1d4ed8;
      --primary-hover: #1e40af;
      --primary-soft: #eff6ff;
      --primary-border: #bfdbfe;
      --teal: #0d9488;
      --teal-text: #0f766e;
      --teal-soft: #f0fdfa;
      --teal-border: #99f6e4;
      --amber: #b45309;
      --amber-soft: #fffbeb;
      --amber-border: #fde68a;
    }
    * { box-sizing: border-box; }
    html { font-size: 16px; scroll-behavior: smooth; }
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
    body > header {
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .wrap {
      width: min(1120px, calc(100% - clamp(36px, 8vw, 140px)));
      margin: 0 auto;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: nowrap;
      min-height: 70px;
      padding: 10px 0;
      gap: 14px;
    }
    ${BRAND_LOCKUP_CSS}
    ${SITE_LANG_TOGGLE_CSS}
    .top-nav {
      display: flex;
      align-items: center;
      flex-wrap: nowrap;
      gap: 8px;
      min-width: 0;
    }
    .top-link {
      font-size: 15px;
      font-weight: 600;
      color: var(--body);
      padding: 7px 11px;
      border-radius: 8px;
      white-space: nowrap;
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .top-link:hover {
      background: #f1f5f9;
      color: var(--text);
      text-decoration: none;
    }
    .top-link.active {
      background: var(--primary-soft);
      color: var(--primary);
    }
    main { padding: 34px 0 68px; }
    .hero-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 36px 38px 34px;
      margin-bottom: 26px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    }
    .badge-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 6px;
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      line-height: 1.4;
      border: 1px solid transparent;
    }
    .badge-teal {
      background: var(--teal-soft);
      border-color: var(--teal-border);
      color: var(--teal-text);
    }
    .badge-primary {
      background: var(--primary-soft);
      border-color: var(--primary-border);
      color: var(--primary);
    }
    .badge-admin {
      background: var(--amber-soft);
      border-color: var(--amber-border);
      color: var(--amber);
    }
    .hero-card h1 {
      margin: 0 0 14px;
      font-size: clamp(27px, 3.6vw, 40px);
      line-height: 1.22;
      letter-spacing: -0.025em;
      color: var(--text);
      font-weight: 800;
    }
    .hero-lead {
      margin: 0;
      font-size: clamp(17px, 2vw, 19.5px);
      line-height: 1.62;
      color: var(--body);
      max-width: 74ch;
    }
    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 22px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 44px;
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 15.5px;
      font-weight: 700;
      line-height: 1.2;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .btn:hover {
      background: #f1f5f9;
      text-decoration: none;
    }
    .btn-primary {
      background: var(--primary);
      border-color: var(--primary);
      color: #ffffff;
    }
    .btn-primary:hover {
      background: var(--primary-hover);
      border-color: var(--primary-hover);
      color: #ffffff;
    }
    .btn-dark {
      background: var(--text);
      border-color: var(--text);
      color: #ffffff;
    }
    .btn-dark:hover {
      background: #1e293b;
      border-color: #1e293b;
      color: #ffffff;
    }
    .section-head {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 16px;
    }
    .section-head h2 {
      margin: 0 0 4px;
      font-size: clamp(22px, 2.5vw, 26px);
      line-height: 1.28;
      color: var(--text);
      font-weight: 800;
    }
    .section-head p {
      margin: 0;
      font-size: 16px;
      color: var(--muted);
    }
    .cat-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 26px;
    }
    .cat-card {
      display: flex;
      flex-direction: column;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px 26px;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    .cat-card:hover {
      border-color: var(--primary-border);
      box-shadow: 0 6px 20px rgba(29, 78, 216, 0.06);
    }
    .cat-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 10px;
    }
    .cat-tag {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 12.5px;
      font-weight: 700;
      color: var(--muted);
      background: #f1f5f9;
      border: 1px solid var(--border);
      padding: 2px 8px;
      border-radius: 6px;
    }
    .cat-card h3 {
      margin: 0 0 8px;
      font-size: 20px;
      line-height: 1.35;
      color: var(--text);
      font-weight: 800;
    }
    .cat-card p {
      margin: 0 0 12px;
      font-size: 16px;
      line-height: 1.6;
      color: var(--body);
      flex: 1;
    }
    .cat-tip {
      font-size: 14px;
      line-height: 1.55;
      color: var(--muted);
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 12px;
      margin-bottom: 14px;
    }
    .cat-foot {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      font-size: 14px;
    }
    .cat-copy-tag {
      appearance: none;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .cat-copy-tag:hover {
      background: var(--primary-soft);
      border-color: var(--primary-border);
      color: var(--primary);
    }
    .cat-link {
      font-weight: 700;
      color: var(--primary);
      white-space: nowrap;
    }
    .guide-strip {
      background: var(--surface);
      border: 1px solid var(--border);
      border-left: 4px solid var(--amber);
      border-radius: 14px;
      padding: 20px 24px;
      margin-bottom: 26px;
    }
    .guide-strip-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-bottom: 8px;
    }
    .guide-strip h2 {
      margin: 0;
      font-size: 18.5px;
      color: var(--text);
      font-weight: 800;
    }
    .guide-strip ul {
      margin: 8px 0 0;
      padding-left: 20px;
      color: var(--body);
      font-size: 15.5px;
      line-height: 1.65;
    }
    .guide-strip li { margin-bottom: 4px; }
    .thread-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 28px 34px 32px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    }
    .thread-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 14px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }
    .thread-head h2 {
      margin: 0;
      font-size: clamp(21px, 2.3vw, 25px);
      font-weight: 800;
      color: var(--text);
    }
    .thread-meta {
      margin: 0 0 18px;
      font-size: 15.5px;
      color: var(--body);
      line-height: 1.6;
    }
    .thread-meta code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 0.9em;
      background: #f1f5f9;
      border: 1px solid var(--border);
      padding: 1px 6px;
      border-radius: 5px;
      color: var(--text);
    }
    ${STANDARD_HEADER_SUBBAR_CSS}
    ${SHARED_FOOTER_CSS}
    @media (max-width: 820px) {
      .cat-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 720px) {
      .wrap { width: min(1120px, calc(100% - 24px)); }
      .nav {
        flex-wrap: nowrap;
        min-height: 50px;
        padding: 7px 0;
        gap: 8px;
      }
      .top-nav {
        flex-wrap: nowrap;
        gap: 5px;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .top-nav::-webkit-scrollbar { display: none; }
      .top-link {
        font-size: 13px;
        padding: 5px 7px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      main { padding: 20px 0 48px; }
      .hero-card, .thread-card { padding: 22px 18px; border-radius: 14px; }
      .cat-card { padding: 18px; }
      .guide-strip { padding: 16px 18px; }
      .hero-card h1 { font-size: 25px; }
    }
`.trim();

function getCategories(lang: MicroForumLang): FeedbackCategory[] {
  if (lang === 'en') {
    return [
      {
        id: 'features',
        tag: '[Feature Request]',
        accent: 'teal',
        badge: 'Free Widget',
        title: 'Feature Requests & Widget Customization',
        desc: 'Suggest new theme options, language packs, layout presets, or developer attributes you want added to the komen.web.id widget.',
        tips: 'Include your site platform (HTML, Astro, WordPress, Blogger) and why the feature helps your readers.',
        href: '/demo-widget.html#customized',
        linkLabel: 'Open Theme Demo',
      },
      {
        id: 'bugs',
        tag: '[Bug / CORS]',
        accent: 'primary',
        badge: 'Technical Support',
        title: 'Bug Reports, CORS & Embed Issues',
        desc: 'Report loading errors, blocked CORS requests, domain allow-list snags, or mobile iframe height glitches.',
        tips: 'Share the public page URL, browser name, and any console error message (never paste secret tokens).',
        href: '/comment-form/how-to-install-free-comment-form-blogger-wordpress-static-sites',
        linkLabel: 'Setup Guide',
      },
      {
        id: 'moderation',
        tag: '[Moderation]',
        accent: 'admin',
        badge: 'Admin',
        title: 'Moderation',
        desc: 'Ask about anti-spam pre-publish filtering, instant Telegram 1-click approval, Web Push notifications, or the owner panel.',
        tips: 'Check your domain status inside the owner dashboard before submitting spam-filter questions.',
        href: '/kelola',
        linkLabel: 'Open /kelola Panel',
      },
      {
        id: 'faq',
        tag: '[FAQ / Migration]',
        accent: 'primary',
        badge: 'Help Desk',
        title: 'FAQ & Migration',
        desc: 'Get guidance on moving off bloated comment plugins, separating multi-page threads with data-slug, or multi-domain template setups.',
        tips: 'Tell us which comment plugin you are migrating from and roughly how many pages use comments.',
        href: '/comment-form/replacing-bloated-comment-plugins-in-blogs-and-cms-templates',
        linkLabel: 'Migration Guide',
      },
    ];
  }

  return [
    {
      id: 'features',
      tag: '[Usulan Fitur]',
      accent: 'teal',
      badge: 'Free Widget',
      title: 'Permintaan Fitur & Kustomisasi Widget',
      desc: 'Ajukan saran tema warna, dukungan bahasa baru, preset tampilan, atau atribut pengembang yang paling Anda butuhkan di komen.web.id.',
      tips: 'Sebutkan platform situs Anda (HTML, Astro, WordPress, Blogger) serta manfaat fitur tersebut bagi pembaca.',
      href: '/ambil-kode-widget.html#customized',
      linkLabel: 'Buka Demo Tema',
    },
    {
      id: 'bugs',
      tag: '[Bug / CORS]',
      accent: 'primary',
      badge: 'Bantuan Teknis',
      title: 'Laporan Bug, CORS & Pemasangan',
      desc: 'Laporkan kendala skrip gagal dimuat, error CORS, masalah daftar domain, atau tinggi iframe di layar ponsel.',
      tips: 'Sertakan alamat halaman publik, nama browser, dan pesan error (jangan pernah menempelkan token rahasia).',
      href: '/form-komentar/cara-pasang-form-komentar-blogger-wordpress-html-statis',
      linkLabel: 'Panduan Pasang',
    },
    {
      id: 'moderation',
      tag: '[Moderasi]',
      accent: 'admin',
      badge: 'Admin',
      title: 'Moderasi, Anti-Spam & Notifikasi',
      desc: 'Tanyakan cara kerja filter spam pra-tayang, notifikasi Telegram 1-klik, Web Push, atau pengelolaan komentar di panel kelola.',
      tips: 'Periksa status verifikasi domain Anda di panel kelola sebelum melaporkan notifikasi yang belum masuk.',
      href: '/kelola',
      linkLabel: 'Buka Panel /kelola',
    },
    {
      id: 'faq',
      tag: '[FAQ / Migrasi]',
      accent: 'primary',
      badge: 'Tanya Jawab',
      title: 'Pertanyaan Umum & Migrasi',
      desc: 'Bantuan berpindah dari plugin komentar berat, memisahkan utas memakai data-slug, serta pemasangan template multi-domain.',
      tips: 'Cantumkan plugin komentar sebelumnya dan perkiraan jumlah halaman aktif agar jawaban lebih tepat sasaran.',
      href: '/form-komentar/pengganti-plugin-komentar-berat-di-blog-dan-template-cms',
      linkLabel: 'Panduan Migrasi',
    },
  ];
}

function getMicroForumScript(lang: MicroForumLang): string {
  const copiedText = lang === 'en' ? 'Tag copied!' : 'Tag disalin!';
  return `<script>
    (function () {
      document.addEventListener('click', function (e) {
        var langLink = e.target && e.target.closest ? e.target.closest('[data-save-ui-lang]') : null;
        if (langLink) {
          try {
            localStorage.setItem('komen_ui_lang', langLink.getAttribute('data-save-ui-lang') === 'en' ? 'en' : 'id');
          } catch (err) {}
        }
        var copyBtn = e.target && e.target.closest ? e.target.closest('[data-copy-tag]') : null;
        if (copyBtn) {
          var tag = copyBtn.getAttribute('data-copy-tag') || '';
          if (tag && navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(tag + ' ').then(function () {
              var prev = copyBtn.textContent;
              copyBtn.textContent = ${JSON.stringify(copiedText)};
              setTimeout(function () { copyBtn.textContent = prev; }, 1600);
            }).catch(function () {});
          }
          var thread = document.getElementById('komen-thread');
          if (thread && thread.scrollIntoView) {
            thread.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }
      });
    })();
  </script>`;
}

export function renderMicroForumHTML(lang: MicroForumLang, origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  const isEn = lang === 'en';
  const idPath = '/forum-mikro/';
  const enPath = '/micro-forum/';
  const canonical = `${safeOrigin}${isEn ? enPath : idPath}`;
  const threadSlug = isEn ? '/micro-forum/widget-feedback' : '/forum-mikro/aspirasi-widget';
  const threadAnchorId = isEn ? 'user-feedback' : 'diskusi-pengguna';

  const metaTitle = isEn
    ? 'User Feedback & Support Forum for Widget – komen.web.id'
    : 'Forum Aspirasi & Layanan Pengguna Widget – komen.web.id';
  const h1 = isEn
    ? 'User Feedback & Support Forum — Free Comment Widget'
    : 'Ruang Aspirasi Pengguna Widget Komentar Gratis komen.web.id';
  const summary = isEn
    ? 'Request features, report embed issues, or ask about moderation.'
    : 'Kirim saran fitur, laporan kendala instalasi, atau tanya jawab moderasi di panel kelola.';
  const description = isEn
    ? 'Request features, report embed or CORS issues, and ask moderation questions about the free komen.web.id comment widget with our support team.'
    : 'Kirim saran fitur, laporan bug pemasangan, atau tanya jawab moderasi widget komentar gratis komen.web.id langsung bersama tim resmi sekarang.';
  const seoHead = buildStandardSeoMetaAndJsonLd({
    lang,
    title: metaTitle,
    description,
    canonicalUrl: canonical,
    idUrl: `${safeOrigin}${idPath}`,
    enUrl: `${safeOrigin}${enPath}`,
    xDefaultUrl: `${safeOrigin}${idPath}`,
    breadcrumbs: [
      { name: isEn ? 'Home' : 'Beranda', url: `${safeOrigin}/` },
      { name: isEn ? 'User Feedback Forum' : 'Forum Aspirasi Widget', url: canonical },
    ],
    faqs: isEn
      ? [
          { question: 'How do I report a widget embed or CORS issue?', answer: 'Start your post with [Bug / CORS], include your public website URL and browser name, and avoid posting private tokens or passwords.' },
          { question: 'Can I request a new feature for the free comment widget?', answer: 'Yes. Use the [Feature Request] tag in the thread below so our team can track and prioritize improvements.' },
        ]
      : [
          { question: 'Bagaimana cara melaporkan kendala embed atau CORS?', answer: 'Awali pesan dengan tag [Bug / CORS], sertakan URL halaman publik dan nama browser, tanpa membagikan token rahasia atau kata sandi.' },
          { question: 'Bisakah saya mengusulkan fitur baru untuk widget komentar gratis?', answer: 'Bisa. Gunakan tag [Usulan Fitur] di utas bawah ini agar tim pengelola dapat mencatat dan memprioritaskannya.' },
        ],
  });

  const categories = getCategories(lang);
  const categoryCardsHtml = categories
    .map((c) => {
      const badgeClass =
        c.accent === 'teal'
          ? 'badge-teal'
          : c.accent === 'admin'
            ? 'badge-admin'
            : 'badge-primary';
      return `
      <article class="cat-card" id="cat-${c.id}">
        <div class="cat-top">
          <span class="cat-tag">${escapeHtml(c.tag)}</span>
          <span class="badge ${badgeClass}">${escapeHtml(c.badge)}</span>
        </div>
        <h3>${escapeHtml(c.title)}</h3>
        <p>${escapeHtml(c.desc)}</p>
        <div class="cat-tip">${escapeHtml(c.tips)}</div>
        <div class="cat-foot">
          <button type="button" class="cat-copy-tag" data-copy-tag="${escapeHtml(c.tag)}">${isEn ? 'Copy tag & jump' : 'Salin tag & tulis'}</button>
          <a class="cat-link" href="${c.href}">${escapeHtml(c.linkLabel)} &rarr;</a>
        </div>
      </article>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  ${seoHead}
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>${MICRO_FORUM_CSS}</style>
</head>
<body>
  ${renderMicroForumHeader(lang)}
  <main class="wrap">
    <section class="hero-card">
      <div class="badge-row">
        <span class="badge badge-teal">&lt; 4 KB</span>
        <span class="badge badge-teal">Free Widget</span>
        <span class="badge badge-primary">${isEn ? 'Free User Service' : 'Layanan Pengguna Gratis'}</span>
        <span class="badge badge-admin">Admin</span>
      </div>
      <h1>${escapeHtml(h1)}</h1>
      <p class="hero-lead">${escapeHtml(summary)}</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="#${threadAnchorId}">${isEn ? 'Post Feedback or Bug Report' : 'Tulis Aspirasi / Laporan Bug'}</a>
        <a class="btn btn-dark" href="/kelola">${isEn ? 'Open /kelola Panel' : 'Buka Panel Kelola'}</a>
        <a class="btn" href="${isEn ? '/demo-widget.html' : '/ambil-kode-widget.html'}">${isEn ? 'Try Widget Demo' : 'Coba Demo Widget'}</a>
      </div>
    </section>

    <section aria-label="${isEn ? 'Feedback and support categories' : 'Kategori aspirasi dan layanan pengguna'}">
      <div class="section-head">
        <div>
          <h2>${isEn ? 'Feedback & Support Categories' : 'Kategori Aspirasi & Layanan Pengguna'}</h2>
          <p>${isEn
            ? 'Pick a tag below so our team can sort your feature request, bug report, or moderation question quickly.'
            : 'Pilih kategori di bawah agar tim kami dapat menindaklanjuti saran fitur, kendala teknis, atau pertanyaan moderasi lebih cepat.'}</p>
        </div>
      </div>
      <div class="cat-grid">
        ${categoryCardsHtml}
      </div>
    </section>

    <section class="guide-strip" aria-label="${isEn ? 'Tips for faster responses' : 'Panduan laporan cepat'}">
      <div class="guide-strip-head">
        <span class="badge badge-admin">Admin</span>
        <h2>${isEn ? 'How to Get a Faster Response' : 'Tips Agar Pesan Cepat Ditanggapi Admin'}</h2>
      </div>
      <ul>
        ${isEn
          ? `<li>Start your reply with a category tag such as <strong>[Bug / CORS]</strong>, <strong>[Feature Request]</strong>, <strong>[Moderation]</strong>, or <strong>[FAQ / Migration]</strong>.</li>
             <li>Include your public website URL and browser name for embed issues—never share admin tokens, passwords, or API keys in public replies.</li>
             <li>Official responses from the komen.web.id team carry the soft amber <strong>Admin</strong> badge.</li>`
          : `<li>Awali pesan Anda dengan tag kategori seperti <strong>[Bug / CORS]</strong>, <strong>[Usulan Fitur]</strong>, <strong>[Moderasi]</strong>, atau <strong>[FAQ / Migrasi]</strong>.</li>
             <li>Untuk kendala pemasangan, cantumkan URL halaman publik dan jenis browser—jangan bagikan token admin, kata sandi, atau kunci API di kolom publik.</li>
             <li>Tanggapan resmi dari pengelola komen.web.id selalu ditandai dengan lencana <strong>Admin</strong> berwarna amber lembut.</li>`}
      </ul>
    </section>

    <section class="thread-card" id="${threadAnchorId}" aria-label="${isEn ? 'User feedback thread' : 'Kolom aspirasi pengguna'}">
      <div class="thread-head">
        <h2>${isEn ? 'Submit Feedback, Bug Report, or Question' : 'Kirim Aspirasi, Laporan Bug, atau Pertanyaan'}</h2>
        <span class="badge badge-teal">&lt; 4 KB</span>
      </div>
      <p class="thread-meta">
        ${isEn
          ? `This live user-service thread runs directly on the free komen.web.id widget with <code>data-slug="${threadSlug}"</code>. No reader account required.`
          : `Utas layanan pengguna ini berjalan langsung di atas widget gratis komen.web.id dengan <code>data-slug="${threadSlug}"</code>. Tidak perlu membuat akun.`}
      </p>
      <div id="komen-thread" data-slug="${threadSlug}" data-theme="auto"></div>
      <script async src="${safeOrigin}/embed.js"></script>
    </section>
  </main>
  ${renderSharedFooterHTML(safeOrigin, lang)}
  ${getMicroForumScript(lang)}
</body>
</html>`;
}

export function getMicroForumSitemapPaths(): string[] {
  return ['/forum-mikro/', '/micro-forum/'];
}

export function getAllMicroForumHtmlMap(origin: string): Record<string, string> {
  const safeOrigin = sanitizeOrigin(origin);
  return {
    '/forum-mikro': renderMicroForumHTML('id', safeOrigin),
    '/forum-mikro/': renderMicroForumHTML('id', safeOrigin),
    '/micro-forum': renderMicroForumHTML('en', safeOrigin),
    '/micro-forum/': renderMicroForumHTML('en', safeOrigin),
  };
}
