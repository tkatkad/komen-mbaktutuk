import {
  BRAND_FONT_LINK,
  BRAND_LOCKUP_CSS,
  FAVICON_HEAD_TAGS,
  GOOGLE_TAG_HEAD_SCRIPT,
  SITE_LANG_TOGGLE_CSS,
  STANDARD_HEADER_SUBBAR_CSS,
  getBrandLockupHTML,
  getSiteI18nScript,
  getSiteLangToggleHTML,
  renderStandardSubbarHTML,
} from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';
import { getClientXmlImporterScript } from './importHelper.ts';

export function getOwnerManageHTML(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Kelola Komentar — KOMEN (komen.web.id)</title>
${FAVICON_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  ${GOOGLE_TAG_HEAD_SCRIPT}
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --ok-bg: #ecfdf5;
      --ok-border: #a7f3d0;
      --ok-text: #065f46;
      --warn-bg: #fffbeb;
      --warn-border: #fcd34d;
      --warn-text: #92400e;
      --err-bg: #fef2f2;
      --err-border: #fecaca;
      --err-text: #991b1b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 17px;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
    }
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
    main { padding: 32px 0 56px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 26px;
      margin-bottom: 18px;
    }
    h1 { font-size: 26px; line-height: 1.25; margin: 0 0 8px; letter-spacing: -0.02em; }
    h2 { font-size: 18px; margin: 0 0 8px; }
    .sub { color: var(--muted); font-size: 16px; margin: 0 0 22px; }
    label { display: block; font-size: 16px; font-weight: 600; margin-bottom: 8px; color: var(--text); }
    input[type="text"], input[type="url"], textarea {
      width: 100%;
      padding: 12px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      font-size: 16px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    input:focus, textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37,99,235,0.16);
    }
    .field { margin-bottom: 18px; }
    .stack-row {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    @media (min-width: 560px) {
      .stack-row { flex-direction: row; }
      .stack-row input { flex: 1; }
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 12px 18px;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--text);
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
      white-space: nowrap;
    }
    .btn:hover { background: #f1f5f9; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-ok { background: #059669; border-color: #059669; color: #fff; }
    .btn-ok:hover { background: #047857; }
    .btn-danger { background: #fff; border-color: #fecaca; color: #dc2626; }
    .btn-danger:hover { background: #fef2f2; }
    .btn-danger-solid { background: #dc2626; border-color: #dc2626; color: #fff; }
    .btn-sm { padding: 8px 14px; font-size: 14px; }
    .btn-block { width: 100%; }
    .verify-section {
      margin-top: 22px;
      padding-top: 22px;
      border-top: 1px solid var(--border);
    }
    .code-row {
      display: flex;
      flex-direction: column;
      gap: 10px;
      background: #0f172a;
      color: #f8fafc;
      border-radius: 10px;
      padding: 14px 16px;
      margin: 8px 0 12px;
    }
    @media (min-width: 520px) {
      .code-row {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
      }
    }
    .code-text {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      line-height: 1.5;
      word-break: break-all;
      color: #f8fafc;
    }
    .btn-copy-dark {
      background: #1e293b;
      border-color: #334155;
      color: #f8fafc;
      padding: 9px 14px;
      font-size: 14px;
      flex-shrink: 0;
    }
    .btn-copy-dark:hover { background: #334155; }
    .recovery-box {
      margin-top: 22px;
    }
    details.recovery-details {
      border: 1px solid var(--warn-border);
      border-radius: 12px;
      background: var(--warn-bg);
      padding: 14px 18px;
    }
    details.recovery-details summary {
      cursor: pointer;
      font-size: 16px;
      font-weight: 700;
      color: var(--warn-text);
      line-height: 1.45;
    }
    details.recovery-details[open] summary {
      margin-bottom: 14px;
    }
    .recovery-option {
      background: #fff;
      border: 1px solid #fde68a;
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .recovery-option:last-child {
      margin-bottom: 0;
    }
    .recovery-title {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin: 0 0 6px;
    }
    .recovery-desc {
      font-size: 15px;
      color: var(--muted);
      margin: 0 0 10px;
      line-height: 1.55;
    }
    .recovery-slug {
      display: inline-block;
      background: #f1f5f9;
      color: var(--text);
      padding: 2px 7px;
      border-radius: 6px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 14px;
      word-break: break-all;
    }
    .note-muted {
      font-size: 15px;
      color: var(--muted);
      margin: 14px 0 0;
      text-align: center;
    }
    .alert {
      padding: 12px 15px;
      border-radius: 10px;
      font-size: 15px;
      margin-bottom: 16px;
      border: 1px solid var(--border);
    }
    .alert-ok { background: var(--ok-bg); border-color: var(--ok-border); color: var(--ok-text); }
    .alert-warn { background: var(--warn-bg); border-color: var(--warn-border); color: var(--warn-text); }
    .alert-err { background: var(--err-bg); border-color: var(--err-border); color: var(--err-text); }
    .tabs {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }
    .tab {
      padding: 9px 16px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: #fff;
      font-size: 15px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
    }
    .tab.active {
      background: var(--text);
      border-color: var(--text);
      color: #fff;
    }
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 14px;
      margin-bottom: 16px;
    }
    .filter-bar .tabs { margin-bottom: 0; }
    .per-page-wrap {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      color: var(--muted);
    }
    .per-page-select {
      padding: 6px 10px;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: #fff;
      color: var(--text);
      font-size: 14px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .per-page-select:focus {
      outline: none;
      border-color: var(--accent);
    }
    .pager {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 12px;
      margin: 12px 0;
      padding: 10px 14px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 10px;
    }
    .pager-info {
      font-size: 13.5px;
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
      height: 32px;
      padding: 0 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text);
      font-size: 13.5px;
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
      font-size: 13px;
    }
    .comment-card {
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 12px;
      background: #fff;
    }
    .comment-card.pending {
      border-color: #fcd34d;
      background: #fffdf5;
    }
    .c-meta {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 14px;
      color: var(--muted);
      margin-bottom: 8px;
    }
    .c-author { font-weight: 700; color: var(--text); font-size: 16px; }
    .c-pill {
      padding: 2px 9px;
      border-radius: 999px;
      font-size: 12.5px;
      font-weight: 700;
    }
    .c-pill-pending { background: #fef3c7; color: #92400e; }
    .c-pill-approved { background: #d1fae5; color: #065f46; }
    .c-pill-admin { background: #dbeafe; color: #1e40af; }
    .c-slug-link {
      color: var(--accent);
      font-weight: 600;
      text-decoration: none;
      word-break: break-all;
    }
    .c-slug-link:hover { text-decoration: underline; }
    .c-body {
      font-size: 16px;
      white-space: pre-wrap;
      word-break: break-word;
      margin-bottom: 14px;
    }
    .c-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .reply-box {
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      display: none;
    }
    .push-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 16px 18px;
      margin-bottom: 18px;
    }
    .push-info { flex: 1; min-width: 220px; }
    .push-title { font-size: 16px; font-weight: 700; margin: 0 0 4px; }
    .push-desc { font-size: 14px; color: var(--muted); margin: 0; }
    .row-actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .hidden { display: none !important; }
    .empty { text-align: center; color: var(--muted); padding: 32px 14px; font-size: 16px; }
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
      header .row-actions {
        flex-wrap: nowrap;
        gap: 6px;
        flex-shrink: 0;
        min-width: 0;
      }
      #nav-domain {
        font-size: 12px !important;
        max-width: 110px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      header .btn-sm {
        min-height: 30px;
        padding: 4px 9px;
        font-size: 12px;
      }
    }
    .import-details {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 18px;
      margin-bottom: 18px;
    }
    .import-details summary {
      cursor: pointer;
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .import-details summary::-webkit-details-marker { display: none; }
    .import-details summary::after { content: '+'; font-size: 19px; color: var(--muted); font-weight: 600; }
    .import-details[open] summary::after { content: '−'; }
    .import-details[open] summary { margin-bottom: 14px; }
    .import-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px;
      margin-bottom: 14px;
    }
    .import-select, .import-file {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 9px;
      font-size: 15px;
      font-family: inherit;
      background: #fff;
      color: var(--text);
    }
    .import-opts {
      display: flex;
      flex-wrap: wrap;
      gap: 10px 18px;
      font-size: 14.5px;
      color: var(--muted);
      margin-bottom: 14px;
    }
    .import-opts label {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 500;
      margin: 0;
      cursor: pointer;
    }
    .import-preview {
      border: 1px solid var(--border);
      background: #f8fafc;
      border-radius: 10px;
      padding: 12px 14px;
      font-size: 14.5px;
      margin-bottom: 12px;
    }
    .import-prev-item {
      padding: 8px 0;
      border-bottom: 1px solid var(--border);
    }
    .import-prev-item:last-child { border-bottom: none; }
    .import-progress {
      width: 100%;
      height: 10px;
      background: #e2e8f0;
      border-radius: 999px;
      overflow: hidden;
      margin: 10px 0 6px;
    }
    .import-bar {
      height: 100%;
      width: 0%;
      background: var(--accent);
      transition: width 0.2s ease;
    }
    ${STANDARD_HEADER_SUBBAR_CSS}
  </style>
</head>
<body>
  <header class="site-header">
    <div class="wrap nav">
      ${getBrandLockupHTML('/')}
      <div class="row-actions">
        <span id="nav-domain" style="font-size:15px;color:var(--muted);font-family:monospace;"></span>
        <button type="button" id="logout-btn" class="btn btn-sm hidden" data-k-i18n="logout">Keluar</button>
        ${getSiteLangToggleHTML()}
      </div>
    </div>
  </header>
  ${renderStandardSubbarHTML(
    [
      { label: 'Beranda', href: '/' },
      { label: 'Ambil Kode', href: '/ambil-kode-widget.html' },
      { label: 'Forum Aspirasi', href: '/forum-mikro/' },
    ],
    'Navigasi panel kelola',
  )}

  <main class="wrap">
    <div id="global-msg" class="alert hidden"></div>

    <!-- Step 1: Verify View (single URL verification with progressive-disclosure recovery) -->
    <section id="verify-view" class="hidden">
      <div class="card">
        <h1 data-k-i18n="verifyH1">Kelola Komentar Website Anda</h1>
        <p class="sub" data-k-i18n="verifySub">
          Sistem akan memeriksa kecocokan domain URL, keberadaan widget komen.web.id di halaman tersebut, serta mengikat akses ke sesi browser 90 hari.
        </p>

        <div class="field">
          <label for="url-input" data-k-i18n="urlLabel">URL halaman terpasang</label>
          <input id="url-input" type="url" placeholder="https://blog.com/" autocomplete="url" />
        </div>

        <button type="button" id="verify-btn" class="btn btn-primary btn-block" style="font-size:16px;padding:14px 18px;" data-k-i18n="verifyBtn">Verifikasi &amp; Buka Komentar</button>
        <p class="note-muted" data-k-i18n="verifyNote">
          Setelah terverifikasi, sesi browser ini diingat selama 90 hari.
        </p>

        <div id="pin-login-box" class="verify-section hidden">
          <p class="recovery-title" style="margin-bottom:6px;" data-k-i18n="pinLoginTitle">Masuk dengan PIN Pemilik</p>
          <p class="recovery-desc" style="margin-bottom:10px;" data-k-i18n="pinLoginDesc">Domain ini sudah terverifikasi dan dilindungi PIN Pemilik.</p>
          <div class="field" style="margin-bottom:12px;">
            <label for="pin-login-input" data-k-i18n="pinLabel">PIN / Sandi Pemilik</label>
            <input id="pin-login-input" type="password" autocomplete="current-password" placeholder="Minimal 6 karakter" />
          </div>
          <button type="button" id="pin-login-btn" class="btn btn-primary btn-block" data-k-i18n="pinLoginBtn">Masuk dengan PIN</button>
        </div>

        <div id="recovery-box" class="recovery-box hidden">
          <details id="recovery-details" class="recovery-details">
            <summary data-k-i18n="recSummary">Opsi pemulihan verifikasi (bila gagal otomatis)</summary>

            <div class="recovery-option">
              <p class="recovery-title" data-k-i18n="recATitle">a) Buat halaman khusus di domain yang sama</p>
              <p class="recovery-desc">
                <span data-k-i18n="recADescPre">Buat 1 halaman/slug baru misalnya</span> <span class="recovery-slug" id="recovery-slug-example"></span> <span data-k-i18n="recADescPost">yang memuat kode di bawah, lalu masukkan URL halaman tersebut di kolom atas dan klik verifikasi lagi.</span>
              </p>
              <div class="code-row" style="margin:0;">
                <code class="code-text" id="recovery-page-code"></code>
                <button type="button" id="copy-page-btn" class="btn btn-copy-dark" data-k-i18n="copyPage">Salin Kode Halaman</button>
              </div>
            </div>

            <div class="recovery-option">
              <p class="recovery-title" data-k-i18n="recBTitle">b) Pasang 1 baris tag &lt;meta&gt; di &lt;head&gt;</p>
              <p class="recovery-desc">
                <span data-k-i18n="recBDescPre">Khusus kasus sulit (misalnya tema dinamis), letakkan tag berikut di bagian kepala (<code>&lt;head&gt;</code>) situs</span> <strong id="recovery-domain-label"></strong><span data-k-i18n="recBDescPost">, simpan, lalu klik verifikasi lagi.</span>
              </p>
              <div class="code-row" style="margin:0;">
                <code class="code-text" id="meta-code"></code>
                <button type="button" id="copy-meta-btn" class="btn btn-copy-dark" data-k-i18n="copyMeta">Salin Tag Meta</button>
              </div>
            </div>
          </details>
        </div>
      </div>
    </section>

    <!-- Step 2: Owner Moderation View -->
    <section id="manage-view" class="hidden">
      <div class="card" style="padding:20px 24px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <h1 style="font-size:22px;margin:0;"><span data-k-i18n="commentsOn">Komentar di</span> <span id="active-domain" style="color:var(--accent);"></span></h1>
            <p style="font-size:15px;color:var(--muted);margin:4px 0 0;" data-k-i18n="manageSub">Hanya komentar yang Anda setujui yang akan tampil di situs Anda. Kontak tamu tetap privat.</p>
          </div>
          <button type="button" id="refresh-btn" class="btn btn-sm" data-k-i18n="refresh">Muat Ulang</button>
        </div>
      </div>

      <!-- Subdomain-wide Web Push (default on until turned off) -->
      <div id="push-bar" class="push-bar">
        <div class="push-info">
          <p class="push-title" data-k-i18n="pushTitle">Notifikasi Browser</p>
          <p class="push-desc" id="push-desc" data-k-i18n="pushInitDesc">Otomatis aktif untuk seluruh halaman domain/subdomain ini sampai Anda mematikannya.</p>
        </div>
        <div class="row-actions">
          <button type="button" id="push-test-btn" class="btn btn-sm hidden" data-k-i18n="pushTest">Tes Notifikasi</button>
          <button type="button" id="push-toggle-btn" class="btn btn-primary btn-sm" data-k-i18n="pushEnable">Aktifkan</button>
        </div>
      </div>

      <!-- Owner PIN Security Card -->
      <details id="pin-security-box" class="import-details" style="margin-bottom:16px;">
        <summary style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
          <span data-k-i18n="pinCardSummary">Keamanan Login Perangkat Baru (PIN Pemilik)</span>
          <span id="pin-status-badge" class="c-pill c-pill-pending" data-k-i18n="pinUnsetBadge">Belum Diatur</span>
        </summary>
        <p style="font-size:14.5px;color:var(--muted);margin:0 0 12px;" data-k-i18n="pinCardDesc">
          Atur PIN atau kata sandi pribadi agar Anda bisa masuk ke panel kelola dari HP atau browser lain tanpa perlu memasang ulang tag HTML verifikasi.
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <input id="pin-set-input" type="password" autocomplete="new-password" placeholder="Minimal 6 karakter" style="flex:1 1 220px;" />
          <button type="button" id="pin-set-btn" class="btn btn-primary btn-sm" data-k-i18n="pinSaveBtn">Simpan PIN</button>
        </div>
      </details>

      <!-- Client-side XML Comment Importer (Disqus / WordPress WXR / Blogger Atom) -->
      <details id="import-box" class="import-details">
        <summary data-k-i18n="impSummary">Impor Komentar Lama (Disqus XML, WordPress WXR, Blogger Atom)</summary>
        <p style="font-size:14.5px;color:var(--muted);margin:0 0 14px;" data-k-i18n="impDesc">
          File XML dibaca langsung di browser Anda (tanpa membebani server) lalu dikirim bertahap ke halaman sesuai URL slug aslinya.
        </p>
        <div class="import-grid">
          <div>
            <label for="imp-file" style="font-size:14.5px;margin-bottom:5px;" data-k-i18n="impFileLabel">File Ekspor (.xml)</label>
            <input type="file" id="imp-file" class="import-file" accept=".xml,text/xml,application/xml" />
          </div>
          <div>
            <label for="imp-format" style="font-size:14.5px;margin-bottom:5px;" data-k-i18n="impFmtLabel">Format Sumber</label>
            <select id="imp-format" class="import-select">
              <option value="auto" data-k-i18n="impFmtAuto">Deteksi Otomatis</option>
              <option value="disqus">Disqus XML</option>
              <option value="wordpress">WordPress WXR (.xml)</option>
              <option value="blogger">Blogger Atom (.xml)</option>
            </select>
          </div>
          <div>
            <label for="imp-status" style="font-size:14.5px;margin-bottom:5px;" data-k-i18n="impStatusLabel">Status Komentar</label>
            <select id="imp-status" class="import-select">
              <option value="source" data-k-i18n="impStatusSource">Ikuti Status Asli XML</option>
              <option value="approved" data-k-i18n="impStatusApp">Semua Langsung Tayang</option>
              <option value="pending" data-k-i18n="impStatusPend">Semua Menunggu Moderasi</option>
            </select>
          </div>
        </div>
        <div class="import-opts">
          <label><input type="checkbox" id="imp-strip-slash" /> <span data-k-i18n="impOptSlash">Hapus garis miring akhir slug (/artikel/ &rarr; /artikel)</span></label>
          <label><input type="checkbox" id="imp-skip-dup" checked /> <span data-k-i18n="impOptDup">Lewati duplikat jika sudah ada</span></label>
          <label><input type="checkbox" id="imp-include-email" checked /> <span data-k-i18n="impOptEmail">Sertakan email pengirim (privat)</span></label>
        </div>
        <div id="imp-preview" class="import-preview hidden"></div>
        <div id="imp-progress-wrap" class="hidden" style="margin-bottom:12px;">
          <div class="import-progress"><div id="imp-progress-bar" class="import-bar"></div></div>
          <div id="imp-progress-text" style="font-size:14px;color:var(--muted);"></div>
        </div>
        <div class="row-actions">
          <button type="button" id="imp-run-btn" class="btn btn-primary btn-sm hidden" data-k-i18n="impRunBtn">Impor ke Situs Ini</button>
          <button type="button" id="imp-reset-btn" class="btn btn-sm hidden" data-k-i18n="impResetBtn">Reset File</button>
        </div>
      </details>

      <div id="filter-bar" class="filter-bar">
        <div class="tabs">
          <button type="button" class="tab active" data-filter="pending"><span data-k-i18n="tabPending">Menunggu</span> (<span id="count-pending">0</span>)</button>
          <button type="button" class="tab" data-filter="approved"><span data-k-i18n="tabApproved">Tayang</span> (<span id="count-approved">0</span>)</button>
          <button type="button" class="tab" data-filter="all"><span data-k-i18n="tabAll">Semua</span> (<span id="count-all">0</span>)</button>
        </div>
        <label class="per-page-wrap" for="per-page-select">
          <span data-k-i18n="perPageLabel">Tampilkan:</span>
          <select id="per-page-select" class="per-page-select" aria-label="Komentar per halaman">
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

      <div id="pager-top" class="pager hidden"></div>
      <div id="comments-box"></div>
      <div id="pager-bottom" class="pager hidden"></div>
    </section>

  </main>

  ${renderSharedFooterHTML('', 'id')}

  ${getSiteI18nScript()}
  ${getClientXmlImporterScript()}
  <script>
    (function () {
      var params = new URLSearchParams(window.location.search || '');
      var initialDomain = (params.get('domain') || '').trim().toLowerCase();
      var initialSlug = (params.get('slug') || '/').trim() || '/';

      var globalMsg = document.getElementById('global-msg');
      var verifyView = document.getElementById('verify-view');
      var manageView = document.getElementById('manage-view');
      var navDomain = document.getElementById('nav-domain');
      var logoutBtn = document.getElementById('logout-btn');

      var urlInput = document.getElementById('url-input');
      var verifyBtn = document.getElementById('verify-btn');
      var pinLoginBox = document.getElementById('pin-login-box');
      var pinLoginInput = document.getElementById('pin-login-input');
      var pinLoginBtn = document.getElementById('pin-login-btn');
      var recoveryBox = document.getElementById('recovery-box');
      var recoveryDetails = document.getElementById('recovery-details');
      var recoverySlugExample = document.getElementById('recovery-slug-example');
      var recoveryDomainLabel = document.getElementById('recovery-domain-label');
      var recoveryPageCode = document.getElementById('recovery-page-code');
      var copyPageBtn = document.getElementById('copy-page-btn');
      var metaCodeEl = document.getElementById('meta-code');
      var copyMetaBtn = document.getElementById('copy-meta-btn');

      var activeDomainEl = document.getElementById('active-domain');
      var refreshBtn = document.getElementById('refresh-btn');
      var filterBarEl = document.getElementById('filter-bar');
      var perPageSelect = document.getElementById('per-page-select');
      var pagerTopEl = document.getElementById('pager-top');
      var pagerBottomEl = document.getElementById('pager-bottom');
      var commentsBox = document.getElementById('comments-box');
      var countPendingEl = document.getElementById('count-pending');
      var countApprovedEl = document.getElementById('count-approved');
      var countAllEl = document.getElementById('count-all');

      var pushBar = document.getElementById('push-bar');
      var pushDesc = document.getElementById('push-desc');
      var pushToggleBtn = document.getElementById('push-toggle-btn');
      var pushTestBtn = document.getElementById('push-test-btn');
      var pinSecurityBox = document.getElementById('pin-security-box');
      var pinStatusBadge = document.getElementById('pin-status-badge');
      var pinSetInput = document.getElementById('pin-set-input');
      var pinSetBtn = document.getElementById('pin-set-btn');

      var OWNER_I18N = {
        id: {
          docTitle: 'Kelola Komentar — KOMEN (komen.web.id)',
          logout: 'Keluar',
          verifyH1: 'Kelola Komentar Website Anda',
          verifySub: 'Masukkan URL halaman situs Anda. Verifikasi pertama kali memakai kode kepemilikan sekali pakai lalu membuka sesi 90 hari. Jika sudah mengatur PIN Pemilik, Anda bisa langsung masuk dengan PIN di perangkat lain.',
          urlLabel: 'URL halaman terpasang',
          verifyBtn: 'Verifikasi & Buka Komentar',
          verifyChecking: 'Memeriksa halaman...',
          verifyNote: 'Kode verifikasi HTML otomatis kedaluwarsa setelah dipakai pertama kali. Atur PIN Pemilik setelah masuk untuk login cepat dari HP/browser lain.',
          recSummary: 'Opsi pemulihan verifikasi (bila gagal otomatis)',
          recATitle: 'a) Buat halaman khusus di domain yang sama',
          recADescPre: 'Buat 1 halaman/slug baru misalnya',
          recADescPost: 'yang memuat kode di bawah, lalu masukkan URL halaman tersebut di kolom atas dan klik verifikasi lagi.',
          copyPage: 'Salin Kode Halaman',
          recBTitle: 'b) Pasang 1 baris tag <meta> di <head>',
          recBDescPre: 'Khusus kasus sulit (misalnya tema dinamis), letakkan tag berikut di bagian kepala (<head>) situs',
          recBDescPost: ', simpan, lalu klik verifikasi lagi.',
          copyMeta: 'Salin Tag Meta',
          commentsOn: 'Komentar di',
          manageSub: 'Hanya komentar yang Anda setujui yang akan tampil di situs Anda. Kontak tamu tetap privat.',
          refresh: 'Muat Ulang',
          pushTitle: 'Notifikasi Browser',
          pushInitDesc: 'Otomatis aktif untuk seluruh halaman domain/subdomain ini sampai Anda mematikannya.',
          pushTest: 'Tes Notifikasi',
          pushEnable: 'Aktifkan',
          pushDisable: 'Matikan',
          pushBlockedBtn: 'Diblokir Browser',
          pushUnsupportedBtn: 'Tidak Didukung',
          pushNotReadyBtn: 'Belum Aktif',
          tabPending: 'Menunggu',
          tabApproved: 'Tayang',
          tabAll: 'Semua',
          perPageLabel: 'Per halaman:',
          showingRange: 'Menampilkan {from}–{to} dari {total} komentar (Hal {page}/{pages})',
          prevPage: 'Sebelumnya',
          nextPage: 'Berikutnya',
          copied: 'Tersalin!',
          errEnterUrl: 'Masukkan URL halaman yang sudah dipasang widget komen.web.id.',
          errVerify: 'Verifikasi belum berhasil. Periksa kembali URL Anda.',
          okVerified: 'Berhasil! Situs {dom} sudah terverifikasi.',
          errConnVerify: 'Koneksi bermasalah saat verifikasi. Coba lagi sebentar.',
          okLogout: 'Anda sudah keluar dari sesi pengelolaan.',
          loadingComments: 'Memuat komentar...',
          errLoadComments: 'Gagal memuat daftar komentar.',
          emptyPending: 'Tidak ada komentar yang menunggu persetujuan. Semua beres!',
          emptyOther: 'Belum ada komentar di kategori ini.',
          statusPending: 'Menunggu',
          statusApproved: 'Tayang',
          btnApprove: 'Tayangkan',
          btnReply: 'Balas',
          btnConfirmDelete: 'Yakin Hapus?',
          btnCancel: 'Batal',
          btnDelete: 'Hapus',
          replyPlaceholder: 'Tulis balasan Anda sebagai pemilik situs...',
          btnSendReply: 'Kirim Balasan',
          btnClose: 'Tutup',
          okApproved: 'Komentar ditayangkan!',
          okDeleted: 'Komentar dihapus.',
          errEmptyReply: 'Tulis isi balasan terlebih dahulu.',
          okReplied: 'Balasan terkirim dan komentar ditayangkan!',
          errAction: 'Aksi gagal.',
          errConn: 'Koneksi bermasalah.',
          pushActiveDesc: 'Aktif untuk seluruh halaman di {dom}. Browser ini akan memberi tahu saat ada komentar baru.',
          pushOptOutDesc: 'Notifikasi browser dimatikan untuk {dom}. Klik Aktifkan bila ingin menyalakannya kembali.',
          pushDeniedDesc: 'Izin notifikasi diblokir di pengaturan browser Anda. Aktifkan kembali lewat ikon gembok di bilah alamat untuk menerima pemberitahuan di {dom}.',
          pushGestureDesc: 'Klik Aktifkan sekali untuk mengizinkan browser ini menerima pemberitahuan otomatis di seluruh halaman {dom}.',
          pushSaveErr: 'Gagal menyimpan langganan notifikasi.',
          pushDeniedErr: 'Izin notifikasi ditolak di browser.',
          pushEnabledOk: 'Notifikasi browser aktif untuk seluruh halaman {dom}!',
          pushEnableErr: 'Gagal mengaktifkan notifikasi browser.',
          pushUnsupportedDesc: 'Browser ini belum mendukung Web Push notification.',
          pushNoVapidDesc: 'Fitur Web Push belum diaktifkan oleh pengelola server (VAPID key belum diisi).',
          pushStatusErr: 'Status notifikasi tidak dapat dimuat.',
          pushDisabledOk: 'Notifikasi browser dimatikan untuk perangkat ini.',
          pushDisableErr: 'Gagal mematikan notifikasi.',
          pushTestErr: 'Gagal mengirim tes notifikasi.',
          pushTestOk: 'Tes notifikasi terkirim ({n} perangkat).',
          impSummary: 'Impor Komentar Lama (Disqus XML, WordPress WXR, Blogger Atom)',
          impDesc: 'File XML dibaca langsung di browser Anda (tanpa membebani server) lalu dikirim bertahap ke halaman sesuai URL slug aslinya.',
          impFileLabel: 'File Ekspor (.xml)',
          impFmtLabel: 'Format Sumber',
          impFmtAuto: 'Deteksi Otomatis',
          impStatusLabel: 'Status Komentar',
          impStatusSource: 'Ikuti Status Asli XML',
          impStatusApp: 'Semua Langsung Tayang',
          impStatusPend: 'Semua Menunggu Moderasi',
          impOptSlash: 'Hapus garis miring akhir slug (/artikel/ → /artikel)',
          impOptDup: 'Lewati duplikat jika sudah ada',
          impOptEmail: 'Sertakan email pengirim (privat)',
          impRunBtn: 'Impor ke Situs Ini',
          impResetBtn: 'Reset File',
          impDetected: 'Terdeteksi {fmt}: {count} komentar valid di {slugs} URL halaman.',
          impSkippedMeta: 'Dilewati (spam/hapus/kosong): {n}.',
          impHostWarn: 'Catatan: XML berasal dari host ({hosts}), komentar akan dimasukkan ke {dom}.',
          impNoValid: 'Tidak ada komentar valid ditemukan di file XML ini.',
          impProgress: 'Mengimpor batch {b}/{totalB} ({done}/{total} komentar)...',
          impDone: 'Impor selesai! Masuk: {ins}, dilewati/duplikat: {skip}.',
          impErr: 'Gagal memproses impor XML.',
          pinLoginTitle: 'Masuk dengan PIN Pemilik',
          pinLoginDesc: 'Domain ini sudah terverifikasi dan dilindungi PIN Pemilik.',
          pinLabel: 'PIN / Sandi Pemilik',
          pinLoginBtn: 'Masuk dengan PIN',
          pinLoginChecking: 'Memeriksa PIN...',
          pinCardSummary: 'Keamanan Login Perangkat Baru (PIN Pemilik)',
          pinUnsetBadge: 'Belum Diatur',
          pinActiveBadge: 'PIN Aktif',
          pinCardDesc: 'Atur PIN atau kata sandi pribadi agar Anda bisa masuk ke panel kelola dari HP atau browser lain tanpa perlu memasang ulang tag HTML verifikasi.',
          pinSaveBtn: 'Simpan PIN',
          pinSavedOk: 'PIN Pemilik disimpan! Gunakan PIN ini saat masuk dari HP atau browser lain.',
          pinTooShort: 'PIN / Sandi minimal 6 karakter.'
        },
        en: {
          docTitle: 'Manage Comments — KOMEN (komen.web.id)',
          logout: 'Sign Out',
          verifyH1: 'Manage Your Website Comments',
          verifySub: 'Enter your site URL. First-time verification checks a one-time ownership code and creates a 90-day session. If you have set an Owner PIN, you can sign in with your PIN from any device.',
          urlLabel: 'Installed page URL',
          verifyBtn: 'Verify & Open Comments',
          verifyChecking: 'Checking page...',
          verifyNote: 'HTML verification codes expire after first use. Set an Owner PIN inside to sign in easily from phones or other browsers.',
          recSummary: 'Verification recovery options (if auto-check fails)',
          recATitle: 'a) Create a dedicated page on the same domain',
          recADescPre: 'Create one new page/slug such as',
          recADescPost: 'containing the code below, then paste that page URL above and click verify again.',
          copyPage: 'Copy Page Code',
          recBTitle: 'b) Add 1 <meta> tag inside <head>',
          recBDescPre: 'For tricky setups (such as dynamic themes), place this tag in the <head> section of',
          recBDescPost: ', save, and click verify again.',
          copyMeta: 'Copy Meta Tag',
          commentsOn: 'Comments on',
          manageSub: 'Only comments you approve will appear on your site. Guest contact info stays private.',
          refresh: 'Refresh',
          pushTitle: 'Browser Notifications',
          pushInitDesc: 'Active across all pages of this domain/subdomain until you turn it off.',
          pushTest: 'Send Test',
          pushEnable: 'Enable',
          pushDisable: 'Disable',
          pushBlockedBtn: 'Blocked in Browser',
          pushUnsupportedBtn: 'Not Supported',
          pushNotReadyBtn: 'Unavailable',
          tabPending: 'Pending',
          tabApproved: 'Approved',
          tabAll: 'All',
          perPageLabel: 'Per page:',
          showingRange: 'Showing {from}–{to} of {total} comments (Page {page}/{pages})',
          prevPage: 'Prev',
          nextPage: 'Next',
          copied: 'Copied!',
          errEnterUrl: 'Enter the URL of a page where the komen.web.id widget is installed.',
          errVerify: 'Verification failed. Please double-check your page URL.',
          okVerified: 'Verified! {dom} is ready to moderate.',
          errConnVerify: 'Network issue during verification. Please try again shortly.',
          okLogout: 'You have signed out of the moderation session.',
          loadingComments: 'Loading comments...',
          errLoadComments: 'Failed to load comments.',
          emptyPending: 'No comments awaiting approval. All caught up!',
          emptyOther: 'No comments in this view yet.',
          statusPending: 'Pending',
          statusApproved: 'Approved',
          btnApprove: 'Approve',
          btnReply: 'Reply',
          btnConfirmDelete: 'Confirm Delete?',
          btnCancel: 'Cancel',
          btnDelete: 'Delete',
          replyPlaceholder: 'Write your reply as the site owner...',
          btnSendReply: 'Send Reply',
          btnClose: 'Close',
          okApproved: 'Comment approved and published!',
          okDeleted: 'Comment deleted.',
          errEmptyReply: 'Please write a reply first.',
          okReplied: 'Reply sent and comment approved!',
          errAction: 'Action failed.',
          errConn: 'Network error.',
          pushActiveDesc: 'Active across all pages on {dom}. This browser will notify you when new comments arrive.',
          pushOptOutDesc: 'Browser notifications are turned off for {dom}. Click Enable to turn them back on.',
          pushDeniedDesc: 'Notification permission is blocked in your browser settings. Re-enable it via the lock icon in your address bar for {dom}.',
          pushGestureDesc: 'Click Enable once to allow this browser to receive automatic notifications across {dom}.',
          pushSaveErr: 'Failed to save notification subscription.',
          pushDeniedErr: 'Notification permission was denied in the browser.',
          pushEnabledOk: 'Browser notifications enabled across {dom}!',
          pushEnableErr: 'Failed to enable browser notifications.',
          pushUnsupportedDesc: 'This browser does not support Web Push notifications.',
          pushNoVapidDesc: 'Web Push notifications are not configured on this server yet (missing VAPID key).',
          pushStatusErr: 'Could not load notification status.',
          pushDisabledOk: 'Browser notifications turned off for this device.',
          pushDisableErr: 'Failed to disable notifications.',
          pushTestErr: 'Failed to send test notification.',
          pushTestOk: 'Test notification sent ({n} devices).',
          impSummary: 'Import Legacy Comments (Disqus XML, WordPress WXR, Blogger Atom)',
          impDesc: 'XML is parsed directly in your browser (zero server CPU load) and uploaded in small batches matching original page slugs.',
          impFileLabel: 'Export File (.xml)',
          impFmtLabel: 'Source Format',
          impFmtAuto: 'Auto Detect',
          impStatusLabel: 'Comment Status',
          impStatusSource: 'Keep Original XML Status',
          impStatusApp: 'Approve All Immediately',
          impStatusPend: 'Set All as Pending',
          impOptSlash: 'Strip trailing slash on slugs (/post/ → /post)',
          impOptDup: 'Skip duplicates already in database',
          impOptEmail: 'Include author emails (kept private)',
          impRunBtn: 'Import to This Site',
          impResetBtn: 'Reset File',
          impDetected: 'Detected {fmt}: {count} valid comments across {slugs} page URLs.',
          impSkippedMeta: 'Skipped (spam/deleted/empty): {n}.',
          impHostWarn: 'Note: XML references host ({hosts}); comments will be imported into {dom}.',
          impNoValid: 'No valid comments found inside this XML file.',
          impProgress: 'Importing batch {b}/{totalB} ({done}/{total} comments)...',
          impDone: 'Import finished! Added: {ins}, skipped/duplicates: {skip}.',
          impErr: 'Failed to import XML.',
          pinLoginTitle: 'Sign In with Owner PIN',
          pinLoginDesc: 'This domain is verified and protected with an Owner PIN.',
          pinLabel: 'Owner PIN / Password',
          pinLoginBtn: 'Sign In with PIN',
          pinLoginChecking: 'Checking PIN...',
          pinCardSummary: 'New-Device Login Security (Owner PIN)',
          pinUnsetBadge: 'Not Set',
          pinActiveBadge: 'PIN Active',
          pinCardDesc: 'Set a personal PIN or password so you can sign in from your phone or another browser without editing verification HTML tags again.',
          pinSaveBtn: 'Save PIN',
          pinSavedOk: 'Owner PIN saved! Use it next time you sign in from another device.',
          pinTooShort: 'PIN / Password must be at least 6 characters.'
        }
      };

      function getLang() {
        return window.__komenGetSiteLang ? window.__komenGetSiteLang() : 'id';
      }

      function tr(key, vars) {
        var lang = getLang();
        var str = (OWNER_I18N[lang] && OWNER_I18N[lang][key]) || OWNER_I18N.id[key] || key;
        if (vars) {
          Object.keys(vars).forEach(function (k) {
            str = str.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
          });
        }
        return str;
      }

      var ALLOWED_LIMITS = [5, 10, 20, 30, 50, 100, 200, 500];
      function readSavedPerPage() {
        try {
          var v = parseInt(localStorage.getItem('komen_owner_per_page') || '', 10);
          if (ALLOWED_LIMITS.indexOf(v) !== -1) return v;
        } catch (e) {}
        return 20;
      }

      var state = {
        domain: '',
        verifyCode: '',
        comments: [],
        counts: { pending: 0, approved: 0, all: 0 },
        pagination: { page: 1, limit: readSavedPerPage(), total: 0, totalPages: 1, hasPrev: false, hasNext: false },
        commentsLoaded: false,
        filter: 'pending',
        page: 1,
        limit: readSavedPerPage(),
        confirmDeleteId: null,
        pushEnabled: false,
        vapidPublicKey: '',
        pushSubscribed: false,
        pushEndpoint: '',
        pushMode: ''
      };
      if (perPageSelect) perPageSelect.value = String(state.limit);

      function prefillInitialUrl() {
        if (initialDomain) {
          var slugPart = initialSlug.indexOf('/') === 0 ? initialSlug : '/' + initialSlug;
          urlInput.value = 'https://' + initialDomain + slugPart;
        }
      }
      prefillInitialUrl();

      function showMsg(text, kind) {
        if (!text) {
          globalMsg.className = 'alert hidden';
          globalMsg.textContent = '';
          return;
        }
        globalMsg.className = 'alert ' + (kind === 'ok' ? 'alert-ok' : kind === 'warn' ? 'alert-warn' : 'alert-err');
        globalMsg.textContent = text;
      }

      function escapeHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
          return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
        });
      }
      var esc = escapeHtml;

      function formatDate(raw) {
        try {
          var s = String(raw || '');
          var iso = /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
          return new Date(iso).toLocaleDateString(getLang() === 'en' ? 'en-US' : 'id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        } catch (e) { return String(raw || ''); }
      }

      function b64uToUint8Array(base64String) {
        var padding = '='.repeat((4 - (base64String.length % 4)) % 4);
        var base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
        var raw = atob(base64);
        var out = new Uint8Array(raw.length);
        for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
        return out;
      }

      function copyText(text, btn, labelKey) {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = tr('copied');
          setTimeout(function () { btn.textContent = tr(labelKey); }, 1500);
        });
      }

      function hideRecovery() {
        if (recoveryBox) recoveryBox.classList.add('hidden');
        if (recoveryDetails) recoveryDetails.removeAttribute('open');
      }

      function updatePinBadge(hasPin) {
        state.hasPin = !!hasPin;
        if (!pinStatusBadge) return;
        if (state.hasPin) {
          pinStatusBadge.className = 'c-pill c-pill-approved';
          pinStatusBadge.textContent = tr('pinActiveBadge');
        } else {
          pinStatusBadge.className = 'c-pill c-pill-pending';
          pinStatusBadge.textContent = tr('pinUnsetBadge');
        }
      }

      function togglePinLoginBox(show) {
        if (!pinLoginBox) return;
        if (show) pinLoginBox.classList.remove('hidden');
        else pinLoginBox.classList.add('hidden');
      }

      function populateRecovery(dom, code, suggestedPath, openDetails) {
        if (!dom || !code || !recoveryBox) return;
        state.domain = dom;
        state.verifyCode = code;
        var pathSlug = suggestedPath || '/verifikasi-komen';
        var pageSnippet = '<div id="komen-thread" data-domain="' + dom + '" data-verify="' + code + '"></div>';
        var metaTag = '<meta name="komen-verify" content="' + code + '">';
        if (recoverySlugExample) recoverySlugExample.textContent = 'https://' + dom + pathSlug;
        if (recoveryDomainLabel) recoveryDomainLabel.textContent = dom;
        if (recoveryPageCode) recoveryPageCode.textContent = pageSnippet;
        if (metaCodeEl) metaCodeEl.textContent = metaTag;
        if (recoveryDetails) {
          if (openDetails) recoveryDetails.setAttribute('open', 'open');
          else recoveryDetails.removeAttribute('open');
        }
        recoveryBox.classList.remove('hidden');
      }

      function checkDomainAuthState(dom) {
        if (!dom) return;
        fetch('/api/owner/challenge?domain=' + encodeURIComponent(dom))
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (info) {
            if (!info) return;
            togglePinLoginBox(!!info.hasPin);
            if (info.isVerified && info.verifyCode && !info.hasPin) {
              populateRecovery(info.domain || dom, info.verifyCode, '/verifikasi-komen', false);
            }
          })
          .catch(function () {});
      }

      copyPageBtn.addEventListener('click', function () {
        var pageSnippet = '<div id="komen-thread" data-domain="' + state.domain + '" data-verify="' + state.verifyCode + '"></div>';
        copyText(pageSnippet, copyPageBtn, 'copyPage');
      });

      copyMetaBtn.addEventListener('click', function () {
        copyText('<meta name="komen-verify" content="' + state.verifyCode + '">', copyMetaBtn, 'copyMeta');
      });

      urlInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          verifyBtn.click();
        }
      });

      if (pinLoginInput) {
        pinLoginInput.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            if (pinLoginBtn) pinLoginBtn.click();
          }
        });
      }

      if (pinLoginBtn) {
        pinLoginBtn.addEventListener('click', function () {
          showMsg('');
          var rawInput = (urlInput.value || '').trim();
          var pin = pinLoginInput ? pinLoginInput.value : '';
          if (!rawInput) {
            showMsg(tr('errEnterUrl'), 'err');
            return;
          }
          if (!pin || pin.length < 6) {
            showMsg(tr('pinTooShort'), 'err');
            return;
          }
          pinLoginBtn.disabled = true;
          pinLoginBtn.textContent = tr('pinLoginChecking');
          fetch('/api/owner/login-pin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
            body: JSON.stringify({ url: rawInput, pin: pin })
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
            .then(function (res) {
              if (!res.ok) {
                showMsg((res.data && res.data.error) || tr('errVerify'), 'err');
                return;
              }
              if (pinLoginInput) pinLoginInput.value = '';
              hideRecovery();
              togglePinLoginBox(false);
              showMsg(tr('okVerified', { dom: res.data.domain }), 'ok');
              enterManageMode(res.data.domain, true);
            })
            .catch(function () { showMsg(tr('errConnVerify'), 'err'); })
            .finally(function () {
              pinLoginBtn.disabled = false;
              pinLoginBtn.textContent = tr('pinLoginBtn');
            });
        });
      }

      if (pinSetBtn) {
        pinSetBtn.addEventListener('click', function () {
          showMsg('');
          var pin = pinSetInput ? pinSetInput.value : '';
          if (!pin || pin.length < 6) {
            showMsg(tr('pinTooShort'), 'err');
            return;
          }
          pinSetBtn.disabled = true;
          fetch('/api/owner/pin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
            body: JSON.stringify({ pin: pin })
          })
            .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
            .then(function (res) {
              if (!res.ok) {
                showMsg((res.data && res.data.error) || tr('errAction'), 'err');
                return;
              }
              if (pinSetInput) pinSetInput.value = '';
              updatePinBadge(true);
              if (pinSecurityBox) pinSecurityBox.removeAttribute('open');
              showMsg(tr('pinSavedOk'), 'ok');
            })
            .catch(function () { showMsg(tr('errConn'), 'err'); })
            .finally(function () { pinSetBtn.disabled = false; });
        });
      }

      verifyBtn.addEventListener('click', function () {
        showMsg('');
        var rawInput = (urlInput.value || '').trim();
        if (!rawInput) {
          showMsg(tr('errEnterUrl'), 'err');
          return;
        }
        var normalizedUrl = /^https?:\\/\\//i.test(rawInput) ? rawInput : 'https://' + rawInput;
        verifyBtn.disabled = true;
        verifyBtn.textContent = tr('verifyChecking');
        fetch('/api/owner/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
          body: JSON.stringify({ url: normalizedUrl })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              var errText = (res.data && res.data.error) || tr('errVerify');
              showMsg(errText, 'err');
              togglePinLoginBox(!!(res.data && res.data.hasPin));
              if (res.data && res.data.domain && res.data.verifyCode) {
                var openRec = res.data.reason === 'reauth_required' || (res.data.isVerified && !res.data.hasPin);
                populateRecovery(res.data.domain, res.data.verifyCode, res.data.suggestedPath, openRec);
              } else {
                hideRecovery();
              }
              return;
            }
            hideRecovery();
            togglePinLoginBox(false);
            showMsg(tr('okVerified', { dom: res.data.domain }), 'ok');
            enterManageMode(res.data.domain, !!(res.data && res.data.hasPin));
          })
          .catch(function () { showMsg(tr('errConnVerify'), 'err'); })
          .finally(function () {
            verifyBtn.disabled = false;
            verifyBtn.textContent = tr('verifyBtn');
          });
      });

      logoutBtn.addEventListener('click', function () {
        fetch('/api/owner/logout', { method: 'POST', headers: { 'X-Requested-With': 'komen-owner' } }).finally(function () {
          state.domain = '';
          state.verifyCode = '';
          state.commentsLoaded = false;
          state.pushMode = '';
          hideRecovery();
          togglePinLoginBox(false);
          manageView.classList.add('hidden');
          verifyView.classList.remove('hidden');
          logoutBtn.classList.add('hidden');
          navDomain.textContent = '';
          prefillInitialUrl();
          showMsg(tr('okLogout'), 'ok');
        });
      });

      function enterManageMode(dom, hasPin) {
        state.domain = dom;
        hideRecovery();
        togglePinLoginBox(false);
        verifyView.classList.add('hidden');
        manageView.classList.remove('hidden');
        logoutBtn.classList.remove('hidden');
        navDomain.textContent = dom;
        activeDomainEl.textContent = dom;
        updatePinBadge(!!hasPin);
        if (pinSecurityBox) {
          if (!hasPin) pinSecurityBox.setAttribute('open', 'open');
          else pinSecurityBox.removeAttribute('open');
        }
        loadComments();
        initPushUI();
      }

      function loadComments() {
        state.commentsLoaded = false;
        commentsBox.innerHTML = '<div class="empty">' + escapeHtml(tr('loadingComments')) + '</div>';
        if (pagerTopEl) pagerTopEl.classList.add('hidden');
        if (pagerBottomEl) pagerBottomEl.classList.add('hidden');
        var q = '?status=' + encodeURIComponent(state.filter) +
          '&page=' + encodeURIComponent(state.page) +
          '&limit=' + encodeURIComponent(state.limit);
        fetch('/api/owner/comments' + q)
          .then(function (r) {
            if (r.status === 401) {
              manageView.classList.add('hidden');
              verifyView.classList.remove('hidden');
              logoutBtn.classList.add('hidden');
              navDomain.textContent = '';
              prefillInitialUrl();
              return null;
            }
            return r.json();
          })
          .then(function (data) {
            if (!data) return;
            state.comments = data.comments || [];
            if (data.counts) {
              state.counts = {
                pending: Number(data.counts.pending || 0),
                approved: Number(data.counts.approved || 0),
                all: Number(data.counts.all || 0)
              };
            } else {
              var pCnt = state.comments.filter(function (c) { return c.status === 'pending'; }).length;
              var aCnt = state.comments.filter(function (c) { return c.status === 'approved'; }).length;
              state.counts = { pending: pCnt, approved: aCnt, all: state.comments.length };
            }
            if (data.pagination) {
              state.pagination = {
                page: Number(data.pagination.page || 1),
                limit: Number(data.pagination.limit || state.limit),
                total: Number(data.pagination.total || 0),
                totalPages: Math.max(1, Number(data.pagination.totalPages || 1)),
                hasPrev: !!data.pagination.hasPrev,
                hasNext: !!data.pagination.hasNext
              };
              state.page = state.pagination.page;
            } else {
              state.pagination = {
                page: 1,
                limit: state.limit,
                total: state.comments.length,
                totalPages: 1,
                hasPrev: false,
                hasNext: false
              };
            }
            state.commentsLoaded = true;
            renderComments();
          })
          .catch(function () {
            commentsBox.innerHTML = '<div class="alert alert-err">' + escapeHtml(tr('errLoadComments')) + '</div>';
          });
      }

      function buildPageNumbers(curr, totalPages) {
        if (totalPages <= 7) {
          var simple = [];
          for (var i = 1; i <= totalPages; i++) simple.push(i);
          return simple;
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

      function renderPagerBar(el) {
        if (!el) return;
        var pg = state.pagination;
        var total = Number(pg.total || 0);
        if (!total) {
          el.classList.add('hidden');
          el.innerHTML = '';
          return;
        }
        var page = Number(pg.page || 1);
        var limit = Number(pg.limit || state.limit || 20);
        var totalPages = Math.max(1, Number(pg.totalPages || 1));
        var from = (page - 1) * limit + 1;
        var to = Math.min(total, (page - 1) * limit + state.comments.length);
        var infoHtml = '<span class="pager-info">' + escapeHtml(tr('showingRange', { from: from, to: to, total: total, page: page, pages: totalPages })) + '</span>';

        var btnsHtml = '';
        if (totalPages > 1) {
          var nums = buildPageNumbers(page, totalPages);
          btnsHtml = '<div class="pager-btns">' +
            '<button type="button" class="pager-btn" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>' + escapeHtml(tr('prevPage')) + '</button>' +
            nums.map(function (item) {
              if (item === '...') return '<span class="pager-ellipsis">&hellip;</span>';
              return '<button type="button" class="pager-btn' + (item === page ? ' active' : '') + '" data-page="' + item + '">' + item + '</button>';
            }).join('') +
            '<button type="button" class="pager-btn" data-page="' + (page + 1) + '"' + (page >= totalPages ? ' disabled' : '') + '>' + escapeHtml(tr('nextPage')) + '</button>' +
          '</div>';
        }
        el.innerHTML = infoHtml + btnsHtml;
        el.classList.remove('hidden');

        var pBtns = el.querySelectorAll('button[data-page]');
        for (var k = 0; k < pBtns.length; k++) {
          pBtns[k].addEventListener('click', function () {
            var nextPage = Number(this.getAttribute('data-page'));
            if (!nextPage || nextPage === state.page || nextPage < 1 || nextPage > totalPages) return;
            state.page = nextPage;
            loadComments();
            if (filterBarEl && filterBarEl.scrollIntoView) {
              filterBarEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          });
        }
      }

      function renderComments() {
        countPendingEl.textContent = String(state.counts.pending || 0);
        countApprovedEl.textContent = String(state.counts.approved || 0);
        countAllEl.textContent = String(state.counts.all || 0);

        renderPagerBar(pagerTopEl);
        renderPagerBar(pagerBottomEl);

        var list = state.comments || [];
        if (!list.length) {
          commentsBox.innerHTML = '<div class="empty">' + escapeHtml(state.filter === 'pending' ? tr('emptyPending') : tr('emptyOther')) + '</div>';
          return;
        }

        function buildTenantSlugUrl(dom, slug) {
          var cleanDom = String(dom || '').trim().toLowerCase().replace(/^https?:\\/\\//, '').replace(/\\/.*$/, '');
          if (!/^[a-z0-9.-]+\\.[a-z]{2,}$/i.test(cleanDom) && cleanDom !== 'localhost') return '';
          var rawSlug = String(slug || '/').trim();
          if (/^https?:\\/\\//i.test(rawSlug)) {
            try {
              var parsed = new URL(rawSlug);
              rawSlug = (parsed.pathname || '/') + (parsed.search || '');
            } catch (_e) {
              rawSlug = '/';
            }
          }
          var normPath = '/' + rawSlug.replace(/^\\/+/, '');
          return 'https://' + cleanDom + normPath;
        }

        commentsBox.innerHTML = list.map(function (c) {
          var isPending = c.status === 'pending';
          var isConfirm = String(state.confirmDeleteId) === String(c.id);
          var slugUrl = buildTenantSlugUrl(c.domain || state.domain, c.page_slug);
          var slugHtml = slugUrl
            ? '<a class="c-slug-link" href="' + escapeHtml(slugUrl) + '" target="_blank" rel="nofollow ugc noopener noreferrer" title="' + escapeHtml(slugUrl) + '">' + escapeHtml(c.page_slug) + ' &#8599;</a>'
            : escapeHtml(c.page_slug);
          return '<div class="comment-card ' + (isPending ? 'pending' : '') + '">' +
            '<div class="c-meta">' +
              '<span class="c-author">' + escapeHtml(c.author_name) + '</span>' +
              (c.is_admin ? '<span class="c-pill c-pill-admin">Admin</span>' : '') +
              '<span class="c-pill ' + (isPending ? 'c-pill-pending' : 'c-pill-approved') + '">' + escapeHtml(isPending ? tr('statusPending') : tr('statusApproved')) + '</span>' +
              '<span>&bull; ' + slugHtml + '</span>' +
              '<span>&bull; ' + escapeHtml(formatDate(c.created_at)) + '</span>' +
            '</div>' +
            '<div class="c-body">' + escapeHtml(c.content) + '</div>' +
            '<div class="c-actions">' +
              (isPending ? '<button type="button" class="btn btn-ok btn-sm" data-action="approve" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnApprove')) + '</button>' : '') +
              '<button type="button" class="btn btn-sm" data-action="toggle-reply" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnReply')) + '</button>' +
              (isConfirm
                ? '<button type="button" class="btn btn-danger-solid btn-sm" data-action="confirm-delete" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnConfirmDelete')) + '</button>' +
                  '<button type="button" class="btn btn-sm" data-action="cancel-delete" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnCancel')) + '</button>'
                : '<button type="button" class="btn btn-danger btn-sm" data-action="ask-delete" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnDelete')) + '</button>') +
            '</div>' +
            '<div class="reply-box" id="reply-box-' + escapeHtml(c.id) + '">' +
              '<textarea id="reply-text-' + escapeHtml(c.id) + '" rows="2" placeholder="' + escapeHtml(tr('replyPlaceholder')) + '"></textarea>' +
              '<div style="margin-top:8px;display:flex;gap:8px;">' +
                '<button type="button" class="btn btn-primary btn-sm" data-action="send-reply" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnSendReply')) + '</button>' +
                '<button type="button" class="btn btn-sm" data-action="toggle-reply" data-id="' + escapeHtml(c.id) + '">' + escapeHtml(tr('btnClose')) + '</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join('');

        var buttons = commentsBox.querySelectorAll('button[data-action]');
        for (var i = 0; i < buttons.length; i++) {
          buttons[i].addEventListener('click', handleActionClick);
        }
      }

      function handleActionClick(e) {
        var btn = e.currentTarget;
        var action = btn.dataset.action;
        var id = Number(btn.dataset.id);
        if (action === 'ask-delete') {
          state.confirmDeleteId = id;
          renderComments();
        } else if (action === 'cancel-delete') {
          state.confirmDeleteId = null;
          renderComments();
        } else if (action === 'toggle-reply') {
          var box = document.getElementById('reply-box-' + id);
          if (box) box.style.display = box.style.display === 'block' ? 'none' : 'block';
        } else if (action === 'approve') {
          runOwnerAction({ action: 'approve', id: id }, tr('okApproved'));
        } else if (action === 'confirm-delete') {
          state.confirmDeleteId = null;
          runOwnerAction({ action: 'delete', id: id }, tr('okDeleted'));
        } else if (action === 'send-reply') {
          var ta = document.getElementById('reply-text-' + id);
          var text = ta ? ta.value.trim() : '';
          if (!text) {
            showMsg(tr('errEmptyReply'), 'err');
            return;
          }
          runOwnerAction({ action: 'reply', id: id, reply_content: text }, tr('okReplied'));
        }
      }

      function runOwnerAction(payload, okText) {
        showMsg('');
        var bodyObj = Object.assign({}, payload, { screen_w: (window.screen && window.screen.width) || null });
        fetch('/api/owner/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
          body: JSON.stringify(bodyObj)
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              showMsg((res.data && res.data.error) || tr('errAction'), 'err');
              return;
            }
            showMsg(okText, 'ok');
            loadComments();
          })
          .catch(function () { showMsg(tr('errConn'), 'err'); });
      }

      var tabButtons = document.querySelectorAll('.tab');
      for (var t = 0; t < tabButtons.length; t++) {
        tabButtons[t].addEventListener('click', function () {
          state.filter = this.dataset.filter;
          state.page = 1;
          for (var j = 0; j < tabButtons.length; j++) tabButtons[j].classList.remove('active');
          this.classList.add('active');
          loadComments();
        });
      }

      if (perPageSelect) {
        perPageSelect.addEventListener('change', function () {
          var nextLimit = parseInt(this.value, 10);
          if (ALLOWED_LIMITS.indexOf(nextLimit) === -1) nextLimit = 20;
          state.limit = nextLimit;
          state.page = 1;
          try { localStorage.setItem('komen_owner_per_page', String(nextLimit)); } catch (e) {}
          loadComments();
        });
      }

      refreshBtn.addEventListener('click', loadComments);

      // Web Push (subdomain-wide, default ON until user clicks Disable)
      var pushAutoAttemptedDomain = '';
      var pushSyncedEndpoint = '';

      function getPushOptOutKey(dom) {
        return 'komen_push_optout:' + String(dom || '').toLowerCase();
      }

      function isPushOptedOut(dom) {
        try {
          return localStorage.getItem(getPushOptOutKey(dom)) === '1';
        } catch (e) {
          return false;
        }
      }

      function setPushOptOut(dom, val) {
        try {
          if (val) localStorage.setItem(getPushOptOutKey(dom), '1');
          else localStorage.removeItem(getPushOptOutKey(dom));
        } catch (e) {}
      }

      function renderPushState(mode) {
        state.pushMode = mode;
        if (mode === 'active') {
          pushDesc.textContent = tr('pushActiveDesc', { dom: state.domain });
          pushToggleBtn.textContent = tr('pushDisable');
          pushToggleBtn.className = 'btn btn-sm';
          pushToggleBtn.disabled = false;
          pushTestBtn.classList.remove('hidden');
        } else if (mode === 'opted-out') {
          pushDesc.textContent = tr('pushOptOutDesc', { dom: state.domain });
          pushToggleBtn.textContent = tr('pushEnable');
          pushToggleBtn.className = 'btn btn-primary btn-sm';
          pushToggleBtn.disabled = false;
          pushTestBtn.classList.add('hidden');
        } else if (mode === 'denied') {
          pushDesc.textContent = tr('pushDeniedDesc', { dom: state.domain });
          pushToggleBtn.textContent = tr('pushBlockedBtn');
          pushToggleBtn.className = 'btn btn-sm';
          pushToggleBtn.disabled = true;
          pushTestBtn.classList.add('hidden');
        } else if (mode === 'needs-gesture') {
          pushDesc.textContent = tr('pushGestureDesc', { dom: state.domain });
          pushToggleBtn.textContent = tr('pushEnable');
          pushToggleBtn.className = 'btn btn-primary btn-sm';
          pushToggleBtn.disabled = false;
          pushTestBtn.classList.add('hidden');
        } else if (mode === 'unsupported') {
          pushDesc.textContent = tr('pushUnsupportedDesc');
          pushToggleBtn.disabled = true;
          pushToggleBtn.textContent = tr('pushUnsupportedBtn');
          pushTestBtn.classList.add('hidden');
        } else if (mode === 'no-vapid') {
          pushDesc.textContent = tr('pushNoVapidDesc');
          pushToggleBtn.disabled = true;
          pushToggleBtn.textContent = tr('pushNotReadyBtn');
          pushTestBtn.classList.add('hidden');
        } else if (mode === 'status-err') {
          pushDesc.textContent = tr('pushStatusErr');
        }
      }

      function saveSubscriptionToServer(sub) {
        var json = sub.toJSON();
        return fetch('/api/owner/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
          body: JSON.stringify({
            endpoint: json.endpoint,
            p256dh: json.keys && json.keys.p256dh,
            auth: json.keys && json.keys.auth
          })
        }).then(function (r) {
          if (!r.ok) throw new Error(tr('pushSaveErr'));
          pushSyncedEndpoint = json.endpoint || '';
        });
      }

      function subscribePushFlow(isAuto) {
        var domainNow = state.domain;
        pushToggleBtn.disabled = true;
        var ensurePerm = Notification.permission === 'granted'
          ? Promise.resolve('granted')
          : Notification.requestPermission();

        return ensurePerm
          .then(function (perm) {
            if (perm === 'denied') {
              renderPushState('denied');
              if (!isAuto) throw new Error(tr('pushDeniedErr'));
              return null;
            }
            if (perm !== 'granted') {
              renderPushState('needs-gesture');
              return null;
            }
            return navigator.serviceWorker.register('/sw.js', { scope: '/' })
              .then(function (reg) {
                return reg.pushManager.getSubscription().then(function (existing) {
                  if (existing) return existing;
                  return reg.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: b64uToUint8Array(state.vapidPublicKey)
                  });
                });
              })
              .then(function (sub) {
                return saveSubscriptionToServer(sub).then(function () { return sub; });
              })
              .then(function (sub) {
                if (state.domain !== domainNow) return;
                state.pushSubscribed = true;
                state.pushEndpoint = sub.endpoint;
                setPushOptOut(state.domain, false);
                renderPushState('active');
                if (!isAuto) {
                  showMsg(tr('pushEnabledOk', { dom: state.domain }), 'ok');
                }
              });
          })
          .catch(function (err) {
            if (isAuto) {
              if (Notification.permission === 'denied') renderPushState('denied');
              else renderPushState('needs-gesture');
              return;
            }
            showMsg((err && err.message) || tr('pushEnableErr'), 'err');
            if (Notification.permission === 'denied') renderPushState('denied');
            else renderPushState('needs-gesture');
          })
          .finally(function () {
            if (Notification.permission !== 'denied') pushToggleBtn.disabled = false;
          });
      }

      function initPushUI() {
        if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
          renderPushState('unsupported');
          return;
        }
        fetch('/api/owner/push/config')
          .then(function (r) { return r.json(); })
          .then(function (cfg) {
            state.pushEnabled = !!cfg.enabled;
            state.vapidPublicKey = cfg.publicKey || '';
            if (!state.pushEnabled) {
              renderPushState('no-vapid');
              return;
            }
            var optedOut = isPushOptedOut(state.domain);
            if (optedOut) {
              state.pushSubscribed = false;
              state.pushEndpoint = '';
              renderPushState('opted-out');
              return;
            }
            if (Notification.permission === 'denied') {
              state.pushSubscribed = false;
              state.pushEndpoint = '';
              renderPushState('denied');
              return;
            }
            return navigator.serviceWorker.register('/sw.js', { scope: '/' })
              .then(function (reg) { return reg.pushManager.getSubscription(); })
              .then(function (sub) {
                if (sub) {
                  state.pushSubscribed = true;
                  state.pushEndpoint = sub.endpoint;
                  renderPushState('active');
                  if (pushSyncedEndpoint !== sub.endpoint) {
                    saveSubscriptionToServer(sub).catch(function () {});
                  }
                  return;
                }
                state.pushSubscribed = false;
                state.pushEndpoint = '';
                if (pushAutoAttemptedDomain !== state.domain) {
                  pushAutoAttemptedDomain = state.domain;
                  return subscribePushFlow(true);
                }
                renderPushState('needs-gesture');
              });
          })
          .catch(function () {
            renderPushState('status-err');
          });
      }

      pushToggleBtn.addEventListener('click', function () {
        if (!state.pushEnabled) return;
        if (state.pushSubscribed) {
          pushToggleBtn.disabled = true;
          navigator.serviceWorker.ready
            .then(function (reg) { return reg.pushManager.getSubscription(); })
            .then(function (sub) {
              var ep = sub ? sub.endpoint : state.pushEndpoint;
              return fetch('/api/owner/push/unsubscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
                body: JSON.stringify({ endpoint: ep })
              }).then(function () { return sub ? sub.unsubscribe() : true; });
            })
            .then(function () {
              state.pushSubscribed = false;
              state.pushEndpoint = '';
              pushSyncedEndpoint = '';
              setPushOptOut(state.domain, true);
              showMsg(tr('pushDisabledOk'), 'ok');
              renderPushState('opted-out');
            })
            .catch(function () { showMsg(tr('pushDisableErr'), 'err'); })
            .finally(function () { pushToggleBtn.disabled = false; });
          return;
        }

        setPushOptOut(state.domain, false);
        subscribePushFlow(false);
      });

      pushTestBtn.addEventListener('click', function () {
        pushTestBtn.disabled = true;
        fetch('/api/owner/push/test', { method: 'POST', headers: { 'X-Requested-With': 'komen-owner' } })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              showMsg((res.data && res.data.error) || tr('pushTestErr'), 'err');
              return;
            }
            showMsg(tr('pushTestOk', { n: res.data.sent || 0 }), 'ok');
          })
          .catch(function () { showMsg(tr('pushTestErr'), 'err'); })
          .finally(function () { pushTestBtn.disabled = false; });
      });

      window.__komenApplyPageLang = function (lang) {
        var dict = OWNER_I18N[lang === 'en' ? 'en' : 'id'];
        document.title = dict.docTitle;
        var nodes = document.querySelectorAll('[data-k-i18n]');
        for (var i = 0; i < nodes.length; i++) {
          var key = nodes[i].getAttribute('data-k-i18n');
          if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
            nodes[i].textContent = dict[key];
          }
        }
        if (state.commentsLoaded) renderComments();
        if (state.pushMode) renderPushState(state.pushMode);
      };
      window.__komenApplyPageLang(getLang());

      // Client-side XML Importer logic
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

      function resetImporterUI() {
        impRawXml = '';
        impParsedItems = [];
        if (impFileEl) impFileEl.value = '';
        if (impPreviewEl) {
          impPreviewEl.innerHTML = '';
          impPreviewEl.classList.add('hidden');
        }
        if (impProgressWrap) impProgressWrap.classList.add('hidden');
        if (impRunBtn) impRunBtn.classList.add('hidden');
        if (impResetBtn) impResetBtn.classList.add('hidden');
      }

      function parseAndRenderImportPreview() {
        if (!impRawXml || !window.__komenParseCommentXml) return;
        try {
          var res = window.__komenParseCommentXml(impRawXml, {
            format: impFormatEl ? impFormatEl.value : 'auto',
            stripTrailingSlash: !!(impStripSlashEl && impStripSlashEl.checked),
            includeEmail: !!(impIncludeEmailEl && impIncludeEmailEl.checked)
          });
          impParsedItems = res.items || [];
          if (!impParsedItems.length) {
            impPreviewEl.innerHTML = '<div style="color:var(--warn-text);font-weight:600;">' + esc(tr('impNoValid')) + '</div>';
            impPreviewEl.classList.remove('hidden');
            impRunBtn.classList.add('hidden');
            impResetBtn.classList.remove('hidden');
            return;
          }
          var slugSet = {};
          for (var i = 0; i < impParsedItems.length; i++) slugSet[impParsedItems[i].slug] = true;
          var slugCount = Object.keys(slugSet).length;
          var skippedTotal = (res.skippedSpam || 0) + (res.skippedEmpty || 0);
          var html = '<div style="font-weight:700;margin-bottom:4px;">' +
            esc(tr('impDetected', { fmt: String(res.format || '').toUpperCase(), count: impParsedItems.length, slugs: slugCount })) +
            '</div>';
          if (skippedTotal > 0) {
            html += '<div style="font-size:13.5px;color:var(--muted);margin-bottom:4px;">' +
              esc(tr('impSkippedMeta', { n: skippedTotal })) + '</div>';
          }
          if (res.detectedHosts && res.detectedHosts.length && state.domain) {
            var mismatch = res.detectedHosts.every(function (h) {
              return h !== state.domain && state.domain.indexOf(h) === -1 && h.indexOf(state.domain) === -1;
            });
            if (mismatch) {
              html += '<div style="font-size:13.5px;color:var(--warn-text);margin-bottom:6px;">' +
                esc(tr('impHostWarn', { hosts: res.detectedHosts.slice(0, 3).join(', '), dom: state.domain })) + '</div>';
            }
          }
          var sample = impParsedItems.slice(0, 4);
          for (var j = 0; j < sample.length; j++) {
            var it = sample[j];
            var snippet = it.content.length > 140 ? it.content.slice(0, 140) + '...' : it.content;
            html += '<div class="import-prev-item">' +
              '<div><strong>' + esc(it.author_name) + '</strong> · <span style="font-family:monospace;font-size:13px;color:var(--accent);">' + esc(it.slug) + '</span>' +
              (it.parent_ext_id ? ' · <em>reply</em>' : '') + '</div>' +
              '<div style="color:var(--muted);font-size:13.5px;margin-top:2px;">' + esc(snippet) + '</div>' +
              '</div>';
          }
          impPreviewEl.innerHTML = html;
          impPreviewEl.classList.remove('hidden');
          impRunBtn.classList.remove('hidden');
          impResetBtn.classList.remove('hidden');
        } catch (err) {
          impParsedItems = [];
          impPreviewEl.innerHTML = '<div style="color:var(--err-text);font-weight:600;">' + esc(err && err.message ? err.message : tr('impErr')) + '</div>';
          impPreviewEl.classList.remove('hidden');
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
            parseAndRenderImportPreview();
          };
          reader.readAsText(f, 'UTF-8');
        });
      }
      if (impFormatEl) impFormatEl.addEventListener('change', parseAndRenderImportPreview);
      if (impStripSlashEl) impStripSlashEl.addEventListener('change', parseAndRenderImportPreview);
      if (impIncludeEmailEl) impIncludeEmailEl.addEventListener('change', parseAndRenderImportPreview);
      if (impResetBtn) impResetBtn.addEventListener('click', resetImporterUI);

      if (impRunBtn) {
        impRunBtn.addEventListener('click', async function () {
          if (!impParsedItems.length || !state.domain) return;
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
              var pct = Math.round(((b) / totalBatches) * 100);
              impProgressBar.style.width = pct + '%';
              impProgressText.textContent = tr('impProgress', { b: b + 1, totalB: totalBatches, done: b * chunkSize, total: total });
              var res = await fetch('/api/owner/import-comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'komen-owner' },
                body: JSON.stringify({
                  status_mode: impStatusEl ? impStatusEl.value : 'source',
                  skip_duplicates: !!(impSkipDupEl && impSkipDupEl.checked),
                  ext_map: neededExt,
                  items: slice
                })
              });
              var data = await res.json();
              if (!res.ok) throw new Error((data && data.error) || tr('impErr'));
              totalInserted += Number(data.inserted || 0);
              totalSkipped += Number(data.skipped || 0);
              if (data.id_map) {
                Object.keys(data.id_map).forEach(function (key) { extMap[key] = data.id_map[key]; });
              }
            }
            impProgressBar.style.width = '100%';
            var doneMsg = tr('impDone', { ins: totalInserted, skip: totalSkipped });
            impProgressText.textContent = doneMsg;
            showMsg(doneMsg, 'ok');
            state.page = 1;
            loadComments();
          } catch (err) {
            showMsg((err && err.message) || tr('impErr'), 'err');
          } finally {
            impRunBtn.disabled = false;
            impResetBtn.disabled = false;
          }
        });
      }

      // Boot: check existing 90-day session cookie first
      fetch('/api/owner/me')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (me) {
          if (me && me.domain && (!initialDomain || me.domain === initialDomain)) {
            enterManageMode(me.domain, !!me.hasPin);
          } else {
            verifyView.classList.remove('hidden');
            prefillInitialUrl();
            if (initialDomain) checkDomainAuthState(initialDomain);
          }
        })
        .catch(function () {
          verifyView.classList.remove('hidden');
          prefillInitialUrl();
          if (initialDomain) checkDomainAuthState(initialDomain);
        });
    })();
  </script>
</body>
</html>`;
}
