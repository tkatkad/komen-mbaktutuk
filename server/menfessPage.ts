import {
  ADSENSE_HEAD_TAGS,
  BRAND_FONT_LINK,
  BRAND_LOCKUP_CSS,
  FAVICON_HEAD_TAGS,
  SITE_LANG_TOGGLE_CSS,
  STANDARD_HEADER_SUBBAR_CSS,
  renderLinkLangToggleHTML,
  renderStandardHeaderHTML,
  renderStandardSubbarHTML,
} from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';

export type MenfessLang = 'id' | 'en';

interface FaqItem {
  q: string;
  a: string;
}

interface PromptTag {
  tag: string;
  hint: string;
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

function jsonLdScript(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function renderMenfessHeader(lang: MenfessLang): string {
  const isEn = lang === 'en';
  const idPath = '/menfess';
  const enPath = '/confession';
  const currentHref = isEn ? enPath : idPath;
  const forumHref = isEn ? '/micro-forum/' : '/forum-mikro/';
  const guideHref = isEn
    ? '/comment-form/building-digital-guestbooks-menfess-walls-and-bulletin-boards'
    : '/form-komentar/membangun-buku-tamu-digital-dinding-menfess-dan-papan-buletin';

  const demoHref = isEn ? '/demo-widget.html' : '/ambil-kode-widget.html';

  return `${renderStandardHeaderHTML({
    lang,
    langToggleHtml: renderLinkLangToggleHTML(lang, idPath, enPath),
  })}
  ${renderStandardSubbarHTML(
    [
      { label: isEn ? 'Confessions' : 'Menfess', href: currentHref, active: true },
      { label: isEn ? 'Feedback' : 'Aspirasi', href: forumHref },
      { label: isEn ? 'Build Guide' : 'Cara Bikin', href: guideHref },
      { label: isEn ? 'Live Demo' : 'Ambil Kode', href: demoHref },
    ],
    isEn ? 'Confession Wall navigation' : 'Navigasi Dinding Menfess',
  )}`;
}

const MENFESS_CSS = `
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
      width: min(1040px, calc(100% - clamp(36px, 8vw, 120px)));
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
    ${STANDARD_HEADER_SUBBAR_CSS}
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
    main { padding: 28px 0 68px; }
    .crumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 7px;
      font-size: 14px;
      color: var(--muted);
      margin-bottom: 16px;
    }
    .crumb a { font-weight: 600; color: var(--primary); }
    .hero-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 36px 38px 34px;
      margin-bottom: 24px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
    }
    .badge-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-bottom: 14px;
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
      margin: 0 0 12px;
      font-size: clamp(28px, 3.8vw, 42px);
      line-height: 1.2;
      letter-spacing: -0.025em;
      color: var(--text);
      font-weight: 800;
    }
    .hero-lead {
      margin: 0;
      font-size: clamp(17px, 2vw, 19.5px);
      line-height: 1.62;
      color: var(--body);
      max-width: 70ch;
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
    .btn:hover { background: #f1f5f9; text-decoration: none; }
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
    .stats-strip {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 12px;
      margin-top: 24px;
      padding-top: 20px;
      border-top: 1px solid var(--border);
    }
    .stat-item strong {
      display: block;
      font-size: 16.5px;
      color: var(--text);
      font-weight: 800;
      margin-bottom: 2px;
    }
    .stat-item span {
      font-size: 14px;
      color: var(--muted);
    }
    .prompts-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px 24px;
      margin-bottom: 24px;
    }
    .prompts-card h2 {
      margin: 0 0 6px;
      font-size: 18px;
      font-weight: 800;
      color: var(--text);
    }
    .prompts-card p {
      margin: 0 0 14px;
      font-size: 15px;
      color: var(--muted);
    }
    .prompt-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 10px;
    }
    .prompt-btn {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      text-align: left;
      padding: 12px 14px;
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 10px;
      cursor: pointer;
      font-family: inherit;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .prompt-btn:hover {
      border-color: var(--primary-border);
      background: var(--primary-soft);
    }
    .prompt-btn.active {
      border-color: var(--teal);
      background: var(--teal-soft);
      box-shadow: 0 0 0 2px rgba(13, 148, 136, 0.14);
    }
    .prompt-btn.active strong { color: var(--teal-text); }
    .prompt-btn strong {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 13.5px;
      color: var(--primary);
      margin-bottom: 3px;
    }
    .prompt-btn span {
      font-size: 13.5px;
      color: var(--body);
      line-height: 1.4;
    }
    .wall-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 28px 34px 32px;
      margin-bottom: 26px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.03);
      scroll-margin-top: 84px;
    }
    .selected-tag-bar {
      display: none;
      align-items: center;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: 8px 12px;
      background: var(--teal-soft);
      border: 1px solid var(--teal-border);
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 16px;
      font-size: 14.5px;
      color: #134e4a;
    }
    .selected-tag-bar.show { display: flex; }
    .selected-tag-bar code {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-weight: 700;
      background: #ffffff;
      border: 1px solid var(--teal-border);
      color: var(--teal-text);
      padding: 2px 7px;
      border-radius: 6px;
    }
    .selected-tag-copy {
      appearance: none;
      border: 1px solid var(--teal);
      background: var(--teal);
      color: #ffffff;
      border-radius: 7px;
      padding: 5px 11px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
    }
    .selected-tag-copy:hover { background: var(--teal-text); }
    .wall-head {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 14px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--border);
    }
    .wall-head h2 {
      margin: 0;
      font-size: clamp(21px, 2.4vw, 26px);
      font-weight: 800;
      color: var(--text);
    }
    .wall-note {
      margin: 0 0 18px;
      font-size: 15.5px;
      color: var(--body);
    }
    .content-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 30px 34px;
      margin-bottom: 24px;
    }
    .content-card h2 {
      margin: 0 0 12px;
      font-size: clamp(21px, 2.4vw, 26px);
      line-height: 1.28;
      color: var(--text);
      font-weight: 800;
    }
    .content-card > p {
      margin: 0 0 16px;
      font-size: 16.5px;
      line-height: 1.65;
      color: var(--body);
    }
    .three-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      margin-top: 14px;
    }
    .info-box {
      background: var(--bg);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
    }
    .info-box h3 {
      margin: 6px 0 8px;
      font-size: 17.5px;
      line-height: 1.35;
      color: var(--text);
      font-weight: 800;
    }
    .info-box p {
      margin: 0;
      font-size: 15px;
      line-height: 1.6;
      color: var(--body);
    }
    .rules-list {
      margin: 12px 0 0;
      padding-left: 22px;
      color: var(--body);
      font-size: 16px;
      line-height: 1.65;
    }
    .rules-list li { margin-bottom: 8px; }
    .faq-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 14px;
    }
    .faq-item {
      border: 1px solid var(--border);
      border-radius: 12px;
      background: var(--bg);
      overflow: hidden;
    }
    .faq-item summary {
      padding: 15px 18px;
      font-weight: 700;
      font-size: 16.5px;
      color: var(--text);
      cursor: pointer;
      list-style: none;
    }
    .faq-item summary::-webkit-details-marker { display: none; }
    .faq-item summary::after {
      content: "+";
      float: right;
      color: var(--primary);
      font-weight: 800;
    }
    .faq-item[open] summary::after { content: "−"; }
    .faq-item[open] summary {
      border-bottom: 1px solid var(--border);
      background: var(--surface);
    }
    .faq-item p {
      margin: 0;
      padding: 14px 18px 16px;
      font-size: 15.5px;
      line-height: 1.65;
      color: var(--body);
      background: var(--surface);
    }
    .cta-box {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
      background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
      color: #f8fafc;
      border-radius: 18px;
      padding: 28px 34px;
    }
    .cta-box h2 {
      margin: 0 0 6px;
      font-size: clamp(20px, 2.3vw, 24px);
      color: #ffffff;
    }
    .cta-box p {
      margin: 0;
      font-size: 15.5px;
      color: #dbeafe;
      max-width: 58ch;
    }
    .cta-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .cta-box .btn-light {
      background: #ffffff;
      border-color: #ffffff;
      color: #0f172a;
    }
    .cta-box .btn-light:hover { background: #eff6ff; }
    .cta-box .btn-outline {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.45);
      color: #ffffff;
    }
    .cta-box .btn-outline:hover { background: rgba(255, 255, 255, 0.12); }
    .toast-copy {
      position: fixed;
      left: 50%;
      bottom: 22px;
      transform: translateX(-50%) translateY(16px);
      background: #0f172a;
      color: #ffffff;
      padding: 9px 16px;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s ease, transform 0.18s ease;
      z-index: 50;
    }
    .toast-copy.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }
    ${SHARED_FOOTER_CSS}
    @media (max-width: 820px) {
      .prompt-grid, .three-grid, .stats-strip { grid-template-columns: 1fr; }
    }
    @media (max-width: 720px) {
      .wrap { width: min(1040px, calc(100% - 24px)); }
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
      main { padding: 18px 0 48px; }
      .hero-card, .wall-card, .content-card, .cta-box {
        padding: 22px 18px;
        border-radius: 14px;
      }
      .prompts-card { padding: 18px; }
      .hero-card h1 { font-size: 25px; }
    }
`.trim();

function getPrompts(lang: MenfessLang): PromptTag[] {
  if (lang === 'en') {
    return [
      { tag: '[Confession]', hint: 'Share something off your chest' },
      { tag: '[Shoutout]', hint: 'Send a warm note or greeting' },
      { tag: '[Casual Q&A]', hint: 'Ask the crowd a light question' },
      { tag: '[Appreciation]', hint: 'Thank someone who made your day' },
      { tag: '[Honest Thought]', hint: 'Drop a respectful opinion' },
      { tag: '[Idea]', hint: 'Pitch a creative web or club idea' },
    ];
  }
  return [
    { tag: '[Curhat]', hint: 'Tulis unek-unek dengan lega' },
    { tag: '[Salam Hangat]', hint: 'Kirim sapaan untuk seseorang' },
    { tag: '[Tanya Santai]', hint: 'Lempar pertanyaan ringan ke warga' },
    { tag: '[Apresiasi]', hint: 'Ucapkan terima kasih pada siapa pun' },
    { tag: '[Opini Jujur]', hint: 'Bagikan sudut pandang secara sopan' },
    { tag: '[Ide]', hint: 'Tulis gagasan website atau komunitas' },
  ];
}

function getFaqs(lang: MenfessLang): FaqItem[] {
  if (lang === 'en') {
    return [
      {
        q: 'Do I need to create an account or sign in to post a confession?',
        a: 'No. Visitors can post immediately using a nickname or alias without registering an account, downloading an app, or sharing a phone number.',
      },
      {
        q: 'Are messages published instantly or moderated first?',
        a: 'Every submission goes through automated pre-publish moderation before appearing on the public wall. This keeps the board free from spam links, bullying, and doxxing while preserving a relaxed atmosphere.',
      },
      {
        q: 'Is my real identity kept private?',
        a: 'Yes. Never include your full legal name, phone number, home address, or private account details inside your message. Use a friendly alias or write anonymously as requested.',
      },
      {
        q: 'How is this Confession Wall different from X/Twitter, Facebook, WhatsApp Channels, or Telegram?',
        a: 'Unlike social media feeds run by algorithms, WhatsApp Channels (one-way broadcasts), or Telegram groups (which require an account and move too fast), a web confession wall stays organized on a single searchable page with pre-publish moderation and zero ads.',
      },
      {
        q: 'Can I build my own anonymous confession wall for free?',
        a: 'Yes. You can embed the exact same sub-4 KB komen.web.id widget on any HTML page, blog, or static site in under a minute for free, complete with one-time domain verification, an optional Owner PIN, and Telegram alerts.',
      },
    ];
  }
  return [
    {
      q: 'Apakah harus membuat akun atau login untuk mengirim menfess?',
      a: 'Tidak perlu. Siapa saja bisa langsung menulis pesan memakai nama samaran atau anonim tanpa mendaftar akun, tanpa instal aplikasi, dan tanpa memberikan nomor telepon.',
    },
    {
      q: 'Apakah pesan langsung tayang atau dimoderasi terlebih dahulu?',
      a: 'Setiap menfess melewati moderasi pra-tayang otomatis sebelum muncul di dinding publik. Langkah ini menjaga halaman tetap nyaman, sopan, serta bebas tautan spam atau judi online.',
    },
    {
      q: 'Bagaimana menjaga privasi saat menulis curhat anonim?',
      a: 'Gunakan nama panggilan atau samaran dan hindari menuliskan nama lengkap, nomor HP, alamat rumah, maupun data pribadi orang lain (doxxing) di dalam isi pesan.',
    },
    {
      q: 'Apa bedanya dinding menfess website dengan Twitter/X, Facebook, WA Channel, atau Telegram?',
      a: 'Media sosial diatur algoritma feed dan rentan limit API, WA Channel bersifat satu arah, sedangkan grup Telegram mewajibkan akun dan cepat tertimbun chat. Dinding menfess di web tersusun rapi di satu halaman tanpa login, bebas iklan, dan dimoderasi admin.',
    },
    {
      q: 'Bisakah saya membuat dinding menfess sendiri secara gratis?',
      a: 'Bisa. Anda cukup memasang dua baris kode widget komen.web.id (ukuran di bawah 4 KB gzip) di halaman HTML statis atau blog mana pun, lengkap dengan verifikasi domain 1x di /kelola, PIN Pemilik opsional, dan notifikasi Telegram.',
    },
  ];
}

function getMenfessScript(lang: MenfessLang): string {
  const isEn = lang === 'en';
  const wallId = isEn ? 'confession-wall' : 'dinding-menfess';
  const copiedMsg = isEn ? 'inserted into box & copied!' : 'dimasukkan ke kolom & disalin!';
  const insertedMsg = isEn ? 'inserted into the confession box below!' : 'sudah dimasukkan ke kolom menfess di bawah!';
  const manualCopiedMsg = isEn ? 'Copied!' : 'Tersalin!';

  return `<script>
    (function () {
      var toast = document.getElementById('mf-toast');
      var bar = document.getElementById('mf-selected-bar');
      var barCode = document.getElementById('mf-selected-code');
      var barText = document.getElementById('mf-selected-text');
      var barCopyBtn = document.getElementById('mf-selected-copy');
      var wall = document.getElementById(${JSON.stringify(wallId)});
      var activeTag = '';
      var timer = null;

      function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add('show');
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
      }

      function copyFallback(text) {
        var ok = false;
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.left = '-9999px';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, text.length);
          ok = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (err) {}
        return ok;
      }

      function tryCopy(text, onDone) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            onDone(true);
          }).catch(function () {
            onDone(copyFallback(text));
          });
          return;
        }
        onDone(copyFallback(text));
      }

      function applyTagSelection(tag, btn) {
        activeTag = tag;
        var allBtns = document.querySelectorAll('[data-starter-tag]');
        for (var i = 0; i < allBtns.length; i++) {
          var isMatch = allBtns[i] === btn;
          allBtns[i].classList.toggle('active', isMatch);
          allBtns[i].setAttribute('aria-pressed', isMatch ? 'true' : 'false');
        }
        if (typeof window.__komenPrefill === 'function') {
          window.__komenPrefill(tag);
        }
        if (bar && barCode && barText) {
          barCode.textContent = tag;
          barText.textContent = ${JSON.stringify(insertedMsg)};
          bar.classList.add('show');
        }
        if (wall && wall.scrollIntoView) {
          wall.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        tryCopy(tag + ' ', function (didCopy) {
          var status = didCopy ? ${JSON.stringify(copiedMsg)} : ${JSON.stringify(insertedMsg)};
          if (barText) barText.textContent = status;
          showToast(tag + ' ' + status);
        });
      }

      document.addEventListener('click', function (e) {
        var langLink = e.target && e.target.closest ? e.target.closest('[data-save-ui-lang]') : null;
        if (langLink) {
          try {
            localStorage.setItem('komen_ui_lang', langLink.getAttribute('data-save-ui-lang') === 'en' ? 'en' : 'id');
          } catch (err) {}
        }
        var btn = e.target && e.target.closest ? e.target.closest('[data-starter-tag]') : null;
        if (btn) {
          var tag = (btn.getAttribute('data-starter-tag') || '').trim();
          if (tag) applyTagSelection(tag, btn);
          return;
        }
        if (barCopyBtn && e.target === barCopyBtn && activeTag) {
          tryCopy(activeTag + ' ', function () {
            var prev = barCopyBtn.textContent;
            barCopyBtn.textContent = ${JSON.stringify(manualCopiedMsg)};
            setTimeout(function () { barCopyBtn.textContent = prev; }, 1400);
          });
        }
      });
    })();
  </script>`;
}

export function renderMenfessHTML(lang: MenfessLang, origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  const isEn = lang === 'en';
  const idPath = '/menfess';
  const enPath = '/confession';
  const currentPath = isEn ? enPath : idPath;
  const canonical = `${safeOrigin}${currentPath}`;
  const wallAnchorId = isEn ? 'confession-wall' : 'dinding-menfess';
  const guideHref = isEn
    ? '/comment-form/building-digital-guestbooks-menfess-walls-and-bulletin-boards'
    : '/form-komentar/membangun-buku-tamu-digital-dinding-menfess-dan-papan-buletin';

  // Strictly tuned lengths per SEO guidelines (Title 30-60 chars, Desc 120-160 chars)
  const metaTitle = isEn
    ? 'Anonymous Confession Wall Free, No Login – komen.web.id'
    : 'Dinding Menfess Online Gratis Tanpa Login – komen.web.id';
  const metaDescription = isEn
    ? 'Share anonymous confessions, kind notes, and honest thoughts free without signing up on the komen.web.id Confession Wall. Safe and moderated.'
    : 'Kirim menfess, curhat, salam hangat, atau pesan anonim gratis tanpa login di dinding menfess komen.web.id. Aman, termoderasi, dan bebas spam.';

  const h1 = isEn
    ? 'Anonymous Confession Wall'
    : 'Dinding Menfess Online Gratis';
  const lead = isEn
    ? 'A calm, ad-free space to drop anonymous confessions, shoutouts, and honest thoughts—no account signup required and safely moderated before publishing.'
    : 'Ruang santai bebas iklan untuk mengirim menfess, curhat, salam hangat, atau opini jujur secara anonim—tanpa daftar akun dan dimoderasi sebelum tayang.';

  const prompts = getPrompts(lang);
  const faqs = getFaqs(lang);

  const schemaGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonical}#webpage`,
        url: canonical,
        name: metaTitle,
        description: metaDescription,
        inLanguage: isEn ? 'en' : 'id',
        isPartOf: {
          '@type': 'WebSite',
          name: 'KOMEN (komen.web.id)',
          url: `${safeOrigin}/`,
        },
        breadcrumb: { '@id': `${canonical}#breadcrumb` },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: isEn ? 'Home' : 'Beranda',
            item: `${safeOrigin}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: isEn ? 'Confession Wall' : 'Menfess',
            item: canonical,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      },
    ],
  };

  const promptsHtml = prompts
    .map(
      (p) => `
        <button type="button" class="prompt-btn" data-starter-tag="${escapeHtml(p.tag)}">
          <strong>${escapeHtml(p.tag)}</strong>
          <span>${escapeHtml(p.hint)}</span>
        </button>`,
    )
    .join('\n');

  const faqsHtml = faqs
    .map(
      (f, idx) => `
        <details class="faq-item"${idx === 0 ? ' open' : ''}>
          <summary>${escapeHtml(f.q)}</summary>
          <p>${escapeHtml(f.a)}</p>
        </details>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDescription)}" />
  <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1" />
${FAVICON_HEAD_TAGS}
  <link rel="canonical" href="${canonical}" />
  <link rel="alternate" hreflang="id" href="${safeOrigin}${idPath}" />
  <link rel="alternate" hreflang="en" href="${safeOrigin}${enPath}" />
  <link rel="alternate" hreflang="x-default" href="${safeOrigin}${idPath}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${escapeHtml(metaTitle)}" />
  <meta property="og:description" content="${escapeHtml(metaDescription)}" />
  <meta property="og:url" content="${canonical}" />
  <meta property="og:site_name" content="KOMEN (komen.web.id)" />
  <meta property="og:locale" content="${isEn ? 'en_US' : 'id_ID'}" />
  <meta property="og:locale:alternate" content="${isEn ? 'id_ID' : 'en_US'}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(metaTitle)}" />
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}" />
  <script type="application/ld+json">${jsonLdScript(schemaGraph)}</script>
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>${MENFESS_CSS}</style>
</head>
<body>
  ${renderMenfessHeader(lang)}
  <main class="wrap">
    <nav class="crumb" aria-label="${isEn ? 'Breadcrumb' : 'Jejak navigasi'}">
      <a href="/">${isEn ? 'Home' : 'Beranda'}</a>
      <span>/</span>
      <span>${isEn ? 'Confession Wall' : 'Dinding Menfess'}</span>
    </nav>

    <article>
      <section class="hero-card">
        <div class="badge-row">
          <span class="badge badge-teal">${isEn ? 'No Login Required' : 'Tanpa Login'}</span>
          <span class="badge badge-teal">${isEn ? 'Pre-Moderated' : 'Moderasi Aman'}</span>
          <span class="badge badge-primary">&lt; 4 KB gzip</span>
        </div>
        <h1>${escapeHtml(h1)}</h1>
        <p class="hero-lead">${escapeHtml(lead)}</p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#${wallAnchorId}">${isEn ? 'Post a Confession Now' : 'Kirim Menfess Sekarang'}</a>
          <a class="btn" href="${guideHref}">${isEn ? 'Build Your Own Wall' : 'Cara Bikin Dinding Sendiri'}</a>
        </div>
        <div class="stats-strip">
          <div class="stat-item">
            <strong>${isEn ? 'Zero Sign-Up' : 'Tanpa Akun'}</strong>
            <span>${isEn ? 'Use any friendly alias instantly' : 'Langsung tulis dengan nama samaran'}</span>
          </div>
          <div class="stat-item">
            <strong>${isEn ? 'Human-Curated Queue' : 'Saringan Pra-Tayang'}</strong>
            <span>${isEn ? 'Spam & abuse held before going live' : 'Bebas spam & ujaran kasar'}</span>
          </div>
          <div class="stat-item">
            <strong>${isEn ? 'Strictly Ad-Free' : 'Bebas Iklan'}</strong>
            <span>${isEn ? 'Fast on mobile, clean reading flow' : 'Ringan di ponsel, nyaman dibaca'}</span>
          </div>
        </div>
      </section>

      <section class="prompts-card" aria-label="${isEn ? 'Message starter tags' : 'Pilihan tag pembuka'}">
        <h2>${isEn ? 'Quick Topic Starters' : 'Pilih Topik Pembuka Cepat'}</h2>
        <p>${isEn ? 'Tap a tag to auto-fill it into the confession box below and jump straight there.' : 'Klik salah satu tag untuk langsung mengisikannya ke kolom menfess dan menuju ke sana.'}</p>
        <div class="prompt-grid">
          ${promptsHtml}
        </div>
      </section>

      <section class="wall-card" id="${wallAnchorId}" aria-label="${isEn ? 'Live confession wall thread' : 'Kolom dinding menfess'}">
        <div class="wall-head">
          <h2>${isEn ? 'Live Confession Wall' : 'Kirim &amp; Baca Menfess'}</h2>
          <span class="badge badge-teal">${isEn ? 'Moderated Wall' : 'Termoderasi'}</span>
        </div>
        <p class="wall-note">
          ${isEn
            ? 'Write kindly, stay safe, and press send—every note enters a quick moderation review before appearing on the wall.'
            : 'Tulis dengan santai dan saling menghargai. Setiap pesan melewati pemeriksaan singkat sebelum tampil di dinding publik.'}
        </p>
        <div class="selected-tag-bar" id="mf-selected-bar" role="status" aria-live="polite">
          <span><code id="mf-selected-code"></code> <span id="mf-selected-text"></span></span>
          <button type="button" class="selected-tag-copy" id="mf-selected-copy">${isEn ? 'Copy tag' : 'Salin tag'}</button>
        </div>
        <div id="komen-thread" data-slug="${currentPath}" data-theme="auto"></div>
        <script async src="${safeOrigin}/embed.js"></script>
      </section>

      <section class="content-card">
        <h2>${isEn ? 'Community Guidelines & Privacy Rules' : 'Aturan Singkat &amp; Keamanan Bersama'}</h2>
        <p>${isEn
          ? 'Anonymous boards thrive when everyone feels safe to speak honestly without risking personal privacy.'
          : 'Ruang menfess tetap hangat dan seru apabila semua pengunjung saling menjaga kenyamanan serta privasi.'}</p>
        <ul class="rules-list">
          ${isEn
            ? `<li><strong>No doxxing or personal data:</strong> Never post full names, phone numbers, home addresses, or private photos of yourself or others.</li>
               <li><strong>Respectful tone only:</strong> Honest feelings are welcome, while harassment, slurs, threats, and hate speech will not be approved.</li>
               <li><strong>No spam or promotional links:</strong> Automated gambling links, referral scams, and repeated ads are blocked automatically.</li>`
            : `<li><strong>Dilarang doxxing &amp; data pribadi:</strong> Jangan mencantumkan nama lengkap, nomor HP, alamat, atau identitas pribadi siapa pun.</li>
               <li><strong>Jaga kesopanan:</strong> Curhat jujur sangat diterima, namun perundungan, ancaman, dan ujaran kebencian tidak akan ditayangkan.</li>
               <li><strong>Bebas spam &amp; promosi liar:</strong> Tautan judi online, penipuan, maupun iklan berulang otomatis disaring sebelum tampil.</li>`}
        </ul>
      </section>

      <section class="content-card">
        <h2>${isEn ? 'Why a Web Confession Wall Beats Social Feeds & Chat Channels' : 'Mengapa Dinding Menfess Web Berbeda dari Medsos &amp; Channel Chat?'}</h2>
        <p>${isEn
          ? 'Inspired by classic internet guestbooks and anonymous postcard projects like PostSecret (2004), web confession walls keep discussions calm, organized, and completely independent from platform algorithms.'
          : 'Terinspirasi dari buku tamu web klasik dan proyek kartu pos anonim seperti PostSecret (2004), dinding menfess di website memberi ruang interaksi yang tenang, rapi, dan tidak tergantung algoritma platform.'}</p>
        <div class="three-grid">
          <div class="info-box">
            <span class="badge badge-teal">${isEn ? 'Best Fit' : 'Paling Ringkas'}</span>
            <h3>${isEn ? 'Web Confession Wall' : 'Dinding Menfess Web'}</h3>
            <p>${isEn
              ? 'Open to anyone without an account, neatly stacked on one page, pre-moderated before publishing, and free of ad trackers.'
              : 'Bisa langsung menulis tanpa akun, tersusun rapi di satu halaman, dimoderasi pra-tayang, dan bebas iklan.'}</p>
          </div>
          <div class="info-box">
            <span class="badge badge-primary">${isEn ? 'Algorithmic' : 'Berbasis Akun'}</span>
            <h3>${isEn ? 'X / Twitter & Facebook' : 'Twitter/X &amp; Facebook'}</h3>
            <p>${isEn
              ? 'Requires logins, relies on volatile feeds and API rules, and buries community threads beneath noisy unrelated posts.'
              : 'Wajib login, bergantung pada algoritma feed serta aturan API, sehingga pesan komunitas mudah tenggelam.'}</p>
          </div>
          <div class="info-box">
            <span class="badge badge-admin">${isEn ? 'App-Locked' : 'Terkunci Aplikasi'}</span>
            <h3>${isEn ? 'WhatsApp Channel & Telegram' : 'WA Channel &amp; Telegram'}</h3>
            <p>${isEn
              ? 'WhatsApp Channels are strictly one-way broadcasts, while Telegram groups require an app and bury older notes fast.'
              : 'WA Channel bersifat satu arah, sedangkan grup Telegram mewajibkan aplikasi dan pesan lama cepat tertumpuk.'}</p>
          </div>
        </div>
      </section>

      <section class="content-card" id="faq">
        <h2>${isEn ? 'Frequently Asked Questions' : 'Pertanyaan yang Sering Diajukan (FAQ)'}</h2>
        <div class="faq-list">
          ${faqsHtml}
        </div>
      </section>

      <section class="cta-box">
        <div>
          <h2>${isEn ? 'Want Your Own Free Confession Wall?' : 'Ingin Punya Dinding Menfess Sendiri?'}</h2>
          <p>${isEn
            ? 'Drop the two-line komen.web.id widget (< 4 KB gzip) onto any blog or static HTML page—free forever, zero ads, and one-click moderation.'
            : 'Pasang widget komen.web.id (< 4 KB gzip) cukup dengan 2 baris kode di blog atau HTML statis Anda—gratis, bebas iklan, dan moderasi 1-klik.'}</p>
        </div>
        <div class="cta-actions">
          <a class="btn btn-light" href="/#cara-pasang">${isEn ? 'Install Free Widget' : 'Pasang Widget Gratis'}</a>
          <a class="btn btn-outline" href="${isEn ? '/demo-widget.html' : '/ambil-kode-widget.html'}">${isEn ? 'Try Live Demo' : 'Buka Demo'}</a>
        </div>
      </section>
    </article>
  </main>
  <div class="toast-copy" id="mf-toast" role="status" aria-live="polite"></div>
  ${renderSharedFooterHTML(safeOrigin, lang)}
  ${getMenfessScript(lang)}
</body>
</html>`;
}

export function getMenfessSitemapPaths(): string[] {
  return ['/menfess', '/confession'];
}

export function getAllMenfessHtmlMap(origin: string): Record<string, string> {
  const safeOrigin = sanitizeOrigin(origin);
  return {
    '/menfess': renderMenfessHTML('id', safeOrigin),
    '/menfess/': renderMenfessHTML('id', safeOrigin),
    '/confession': renderMenfessHTML('en', safeOrigin),
    '/confession/': renderMenfessHTML('en', safeOrigin),
  };
}
