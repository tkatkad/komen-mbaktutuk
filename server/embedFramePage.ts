export function getEmbedFrameTemplate(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>komen.web.id</title>
  <style>
    :root {
      color-scheme: light;
      --km-bg: #ffffff;
      --km-surface: #f8fafc;
      --km-border: #e2e8f0;
      --km-input-border: #cbd5e1;
      --km-divider: #f1f5f9;
      --km-text: #0f172a;
      --km-body: #1e293b;
      --km-muted: #64748b;
      --km-accent: #2563eb;
      --km-accent-hover: #1d4ed8;
      --km-badge-bg: #dbeafe;
      --km-badge-text: #1e40af;
      --km-reply-bg: #eff6ff;
      --km-reply-border: #bfdbfe;
      --km-ok: #047857;
      --km-err: #dc2626;
    }
    html[data-theme="dark"] {
      color-scheme: dark;
      --km-bg: #0f172a;
      --km-surface: #1e293b;
      --km-border: #334155;
      --km-input-border: #475569;
      --km-divider: #1e293b;
      --km-text: #f1f5f9;
      --km-body: #e2e8f0;
      --km-muted: #94a3b8;
      --km-accent: #3b82f6;
      --km-accent-hover: #2563eb;
      --km-badge-bg: rgba(59, 130, 246, 0.2);
      --km-badge-text: #93c5fd;
      --km-reply-bg: rgba(59, 130, 246, 0.14);
      --km-reply-border: rgba(59, 130, 246, 0.35);
      --km-ok: #34d399;
      --km-err: #f87171;
    }
    * { box-sizing: border-box; }
    html, body {
      width: 100%;
      max-width: 100%;
      margin: 0;
      padding: 0;
      background: transparent;
      color: var(--km-text);
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.55;
      overflow: hidden;
    }
    .km-root { position: relative; width: 100%; max-width: 100%; padding: 2px; }
    .km-form {
      width: 100%;
      background: var(--km-surface);
      padding: 16px;
      border-radius: 10px;
      border: 1px solid var(--km-border);
      margin-bottom: 18px;
    }
    .km-row {
      display: flex;
      gap: 10px;
      margin-bottom: 10px;
    }
    .km-row > * { min-width: 0; }
    .km-input, .km-textarea {
      width: 100%;
      padding: 9px 12px;
      border: 1px solid var(--km-input-border);
      border-radius: 7px;
      font-size: 14px;
      background: var(--km-bg);
      color: var(--km-text);
      font-family: inherit;
    }
    .km-input::placeholder, .km-textarea::placeholder {
      color: var(--km-muted);
    }
    .km-input:focus, .km-textarea:focus {
      outline: none;
      border-color: var(--km-accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
    }
    .km-textarea {
      min-height: 88px;
      resize: vertical;
      margin-bottom: 10px;
    }
    .km-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
    }
    .km-btn {
      background: var(--km-accent);
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 7px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
      transition: background 0.15s ease;
    }
    .km-btn:hover { background: var(--km-accent-hover); }
    .km-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .km-count { font-size: 12px; color: var(--km-muted); }
    .km-reply-banner {
      font-size: 13px;
      background: var(--km-reply-bg);
      color: var(--km-accent-hover);
      padding: 7px 11px;
      border-radius: 6px;
      border: 1px solid var(--km-reply-border);
      margin-bottom: 10px;
      display: none;
      justify-content: space-between;
      align-items: center;
    }
    .km-cancel-btn {
      background: none;
      border: none;
      color: var(--km-accent-hover);
      font-weight: 600;
      cursor: pointer;
      font-size: 12px;
      padding: 0;
    }
    .km-hp {
      position: absolute;
      left: -9999px;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    .km-ts-box { margin-bottom: 10px; min-height: 0; }
    .km-item {
      border-bottom: 1px solid var(--km-divider);
      padding: 14px 0;
      border-radius: 8px;
      transition: background-color 0.35s ease;
    }
    .km-item:last-child { border-bottom: none; }
    .km-child {
      margin-left: 26px;
      padding-left: 14px;
      border-left: 2px solid var(--km-border);
      margin-top: 12px;
      border-radius: 8px;
      transition: background-color 0.35s ease;
    }
    .km-item.highlight, .km-child.highlight {
      background: rgba(37, 99, 235, 0.09);
      outline: 1px solid var(--km-reply-border);
    }
    html[data-theme="dark"] .km-item.highlight,
    html[data-theme="dark"] .km-child.highlight {
      background: rgba(59, 130, 246, 0.16);
    }
    .km-meta {
      font-size: 13px;
      color: var(--km-muted);
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      gap: 7px;
      flex-wrap: wrap;
    }
    .km-author { font-weight: 700; color: var(--km-text); }
    .km-badge {
      background: var(--km-badge-bg);
      color: var(--km-badge-text);
      font-size: 11px;
      padding: 1px 7px;
      border-radius: 999px;
      font-weight: 600;
    }
    .km-body {
      font-size: 14px;
      color: var(--km-body);
      white-space: pre-wrap;
      word-break: break-word;
    }
    .km-item-actions {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-top: 7px;
      flex-wrap: wrap;
    }
    .km-reply-link {
      font-size: 12px;
      color: var(--km-accent);
      background: none;
      border: none;
      padding: 0;
      cursor: pointer;
      font-weight: 600;
    }
    .km-reply-link:hover { text-decoration: underline; }
    .km-like-btn {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 600;
      color: var(--km-muted);
      background: none;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 2px 7px;
      margin-left: -7px;
      cursor: pointer;
      transition: color 0.14s ease, background 0.14s ease, border-color 0.14s ease;
    }
    .km-like-btn:hover {
      color: #e11d48;
      background: rgba(225, 29, 72, 0.08);
    }
    .km-like-btn.liked {
      color: #e11d48;
      background: rgba(225, 29, 72, 0.1);
      border-color: rgba(225, 29, 72, 0.25);
    }
    .km-like-btn svg {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
    }
    .km-like-btn:disabled { opacity: 0.6; cursor: wait; }
    .km-share-btn {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: #15803d;
      background: none;
      border: 1px solid transparent;
      border-radius: 999px;
      padding: 3px 5px;
      cursor: pointer;
      transition: color 0.14s ease, background 0.14s ease;
    }
    .km-share-btn:hover {
      color: #166534;
      background: rgba(21, 128, 61, 0.1);
    }
    html[data-theme="dark"] .km-share-btn {
      color: #16a34a;
    }
    html[data-theme="dark"] .km-share-btn:hover {
      color: #22c55e;
      background: rgba(34, 197, 94, 0.14);
    }
    .km-share-btn svg {
      width: 13px;
      height: 13px;
      flex-shrink: 0;
    }
    .km-share-btn[data-tooltip]::after {
      content: attr(data-tooltip);
      position: absolute;
      bottom: calc(100% + 5px);
      left: 50%;
      transform: translateX(-50%);
      padding: 3px 7px;
      border-radius: 5px;
      background: #0f172a;
      color: #ffffff;
      font-size: 11px;
      font-weight: 600;
      line-height: 1.2;
      white-space: nowrap;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.12s ease;
      z-index: 40;
    }
    html[data-theme="dark"] .km-share-btn[data-tooltip]::after {
      background: #f1f5f9;
      color: #0f172a;
    }
    .km-share-btn[data-tooltip]:hover::after,
    .km-share-btn[data-tooltip]:focus-visible::after {
      opacity: 1;
    }
    .km-share-pop {
      position: absolute;
      z-index: 50;
      display: none;
      flex-direction: column;
      gap: 2px;
      min-width: 168px;
      padding: 6px;
      background: var(--km-bg);
      border: 1px solid var(--km-border);
      border-radius: 10px;
      box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.16);
    }
    .km-share-pop.open { display: flex; }
    .km-share-opt {
      display: flex;
      align-items: center;
      width: 100%;
      padding: 6px 10px;
      border: none;
      border-radius: 6px;
      background: none;
      color: var(--km-body);
      font-size: 12.5px;
      font-weight: 600;
      font-family: inherit;
      text-decoration: none;
      text-align: left;
      cursor: pointer;
    }
    .km-share-opt:hover {
      background: var(--km-surface);
      color: var(--km-accent);
    }
    .km-msg { font-size: 13px; margin-top: 8px; }
    .km-msg-ok { color: var(--km-ok); }
    .km-msg-err { color: var(--km-err); }
    .km-hint { font-size: 11.5px; color: var(--km-muted); margin-top: 8px; }
    .km-empty { font-size: 14px; color: var(--km-muted); padding: 10px 0; }
    .km-pending-banner {
      display: none;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 12px;
      padding: 9px 13px;
      border-radius: 9px;
      border: 1px solid #f59e0b;
      background: #fffbeb;
      color: #92400e;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .km-pending-banner:hover {
      background: #fef3c7;
      border-color: #d97706;
    }
    html[data-theme="dark"] .km-pending-banner {
      background: rgba(245, 158, 11, 0.14);
      border-color: rgba(245, 158, 11, 0.5);
      color: #fcd34d;
    }
    html[data-theme="dark"] .km-pending-banner:hover {
      background: rgba(245, 158, 11, 0.22);
    }
    .km-pending-left {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .km-pending-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      height: 22px;
      padding: 0 7px;
      border-radius: 999px;
      background: #d97706;
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      line-height: 1;
      flex-shrink: 0;
    }
    .km-pending-cta {
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
      text-decoration: underline;
    }
    @media (max-width: 560px) {
      .km-form { padding: 12px; }
      .km-row { flex-direction: column; }
      .km-pending-banner { flex-direction: column; align-items: flex-start; gap: 4px; }
    }
  </style>
</head>
<body>
  <div id="km-root" class="km-root">
    <a id="km-pending-banner" class="km-pending-banner" href="https://komen.web.id/kelola" target="_blank" rel="noopener noreferrer">
      <span class="km-pending-left">
        <span id="km-pending-badge" class="km-pending-badge">0</span>
        <span id="km-pending-text"></span>
      </span>
      <span id="km-pending-cta" class="km-pending-cta"></span>
    </a>
    <div id="komen-form-box" class="km-form">
      <div id="km-reply-indicator" class="km-reply-banner">
        <span><span id="km-reply-prefix"></span> <strong id="km-reply-target"></strong></span>
        <button type="button" id="km-cancel-reply" class="km-cancel-btn"></button>
      </div>
      <div class="km-row">
        <input id="km-name" class="km-input" type="text" maxlength="60" autocomplete="name" />
        <input id="km-email" class="km-input" type="text" maxlength="120" autocomplete="off" />
      </div>
      <textarea id="km-content" class="km-textarea" maxlength="2000"></textarea>
      <input id="km-hp" class="km-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" />
      <div id="komen-ts-box" class="km-ts-box"></div>
      <div class="km-actions">
        <button type="button" id="km-submit" class="km-btn"></button>
        <span id="km-count" class="km-count"></span>
      </div>
      <div id="km-note" class="km-hint"></div>
      <div id="km-status" class="km-msg"></div>
    </div>
    <div id="km-list" class="km-empty"></div>
  </div>

  <script>
    window.__KOMEN_CONFIG__ = __KOMEN_CONFIG_JSON__;
  </script>
  <script>
    (function () {
      var cfg = window.__KOMEN_CONFIG__ || {};
      var domain = String(cfg.domain || '').trim().toLowerCase();
      var slug = String(cfg.slug || '/').trim() || '/';
      var lang = String(cfg.lang || 'id').toLowerCase().indexOf('en') === 0 ? 'en' : 'id';
      var theme = String(cfg.theme || 'light').toLowerCase();
      var siteKey = String(cfg.siteKey || '');
      var forceTurnstile = !!cfg.forceTurnstile;
      var currentPage = Math.max(1, parseInt(cfg.page, 10) || 1);
      var perPage = Math.min(50, Math.max(1, parseInt(cfg.limit, 10) || 10));
      var colors = cfg.colors || {};

      document.documentElement.lang = lang;
      if (theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else if (theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.setAttribute('data-theme', 'dark');
      }

      var allowedColors = {
        bg: '--km-bg',
        surface: '--km-surface',
        text: '--km-text',
        body: '--km-body',
        muted: '--km-muted',
        border: '--km-border',
        accent: '--km-accent',
        accentHover: '--km-accent-hover'
      };
      Object.keys(allowedColors).forEach(function (key) {
        var val = colors[key];
        if (typeof val === 'string' && /^(#[0-9a-fA-F]{3,8}|rgb\\([0-9,\\s.]+\\)|rgba\\([0-9,\\s.]+\\)|hsl\\([0-9%,\\s.]+\\)|hsla\\([0-9%,\\s.]+\\))$/.test(val.trim())) {
          document.documentElement.style.setProperty(allowedColors[key], val.trim());
        }
      });

      var i18n = {
        id: {
          replyingTo: 'Membalas',
          cancel: 'Batal',
          namePlaceholder: 'Nama Anda *',
          emailPlaceholder: 'Kontak opsional (Email, WA, @IG, @TG, FB, X)',
          commentPlaceholder: 'Tulis komentar Anda...',
          submitBtn: 'Kirim Komentar',
          approvalNote: 'Komentar baru tampil setelah disetujui pemilik situs melalui dashboard komen.web.id. Kontak bersifat privat.',
          submitting: 'Mengirim...',
          loading: 'Memuat komentar...',
          empty: 'Belum ada komentar. Jadilah yang pertama!',
          loadError: 'Gagal memuat komentar.',
          replyBtn: 'Balas',
          likeLabel: 'Suka komentar ini',
          shareBtn: 'Bagikan',
          copyLink: 'Salin Tautan',
          copiedLink: 'Tautan tersalin!',
          adminBadge: 'Admin',
          requiredError: 'Nama dan komentar wajib diisi.',
          networkError: 'Terjadi kesalahan jaringan.',
          tsError: 'Verifikasi keamanan gagal dimuat. Coba muat ulang halaman.',
          tsPending: 'Menyelesaikan verifikasi keamanan...',
          pageLabel: 'Hal.',
          pendingOne: 'komentar belum disetujui pemilik situs',
          pendingMany: 'komentar belum disetujui pemilik situs',
          pendingCta: 'Kelola & Setujui \u2192',
          dateLocale: 'id-ID'
        },
        en: {
          replyingTo: 'Replying to',
          cancel: 'Cancel',
          namePlaceholder: 'Your Name *',
          emailPlaceholder: 'Contact optional (Email, WA, @IG, @TG, FB, X)',
          commentPlaceholder: 'Write your comment...',
          submitBtn: 'Post Comment',
          approvalNote: 'New comments appear after approval by the site owner via the komen.web.id dashboard. Contact stays private.',
          submitting: 'Submitting...',
          loading: 'Loading comments...',
          empty: 'No comments yet. Be the first to comment!',
          loadError: 'Failed to load comments.',
          replyBtn: 'Reply',
          likeLabel: 'Love this comment',
          shareBtn: 'Share to',
          copyLink: 'Copy Link',
          copiedLink: 'Link copied!',
          adminBadge: 'Admin',
          requiredError: 'Name and comment are required.',
          networkError: 'Network error occurred.',
          tsError: 'Security check failed to load. Please refresh the page.',
          tsPending: 'Completing security check...',
          pageLabel: 'Page',
          pendingOne: 'comment awaiting site owner approval',
          pendingMany: 'comments awaiting site owner approval',
          pendingCta: 'Manage & Approve \u2192',
          dateLocale: 'en-US'
        }
      }[lang];

      var rootEl = document.getElementById('km-root');
      var pendingBannerEl = document.getElementById('km-pending-banner');
      var pendingBadgeEl = document.getElementById('km-pending-badge');
      var pendingTextEl = document.getElementById('km-pending-text');
      var pendingCtaEl = document.getElementById('km-pending-cta');
      var formBoxEl = document.getElementById('komen-form-box');
      var tsBoxEl = document.getElementById('komen-ts-box');
      var statusEl = document.getElementById('km-status');
      var noteEl = document.getElementById('km-note');
      var listEl = document.getElementById('km-list');
      var countEl = document.getElementById('km-count');
      var submitBtn = document.getElementById('km-submit');
      var cancelBtn = document.getElementById('km-cancel-reply');
      var bannerEl = document.getElementById('km-reply-indicator');
      var targetEl = document.getElementById('km-reply-target');
      var nameEl = document.getElementById('km-name');
      var emailEl = document.getElementById('km-email');
      var contentEl = document.getElementById('km-content');
      var hpEl = document.getElementById('km-hp');

      document.getElementById('km-reply-prefix').textContent = i18n.replyingTo;
      cancelBtn.textContent = i18n.cancel;
      nameEl.placeholder = i18n.namePlaceholder;
      emailEl.placeholder = i18n.emailPlaceholder;
      contentEl.placeholder = i18n.commentPlaceholder;
      submitBtn.textContent = i18n.submitBtn;
      if (noteEl) noteEl.textContent = i18n.approvalNote;
      if (pendingCtaEl) pendingCtaEl.textContent = i18n.pendingCta;
      if (pendingBannerEl) {
        pendingBannerEl.href = window.location.origin + '/kelola?domain=' + encodeURIComponent(domain) + '&slug=' + encodeURIComponent(slug);
      }
      listEl.textContent = i18n.loading;

      var pendingCount = 0;
      function updatePendingBanner(count) {
        var n = Math.max(0, parseInt(count, 10) || 0);
        pendingCount = n;
        if (!pendingBannerEl || !pendingBadgeEl || !pendingTextEl) return;
        if (n <= 0) {
          pendingBannerEl.style.display = 'none';
        } else {
          pendingBadgeEl.textContent = String(n);
          pendingTextEl.textContent = n === 1 ? i18n.pendingOne : i18n.pendingMany;
          pendingBannerEl.style.display = 'flex';
        }
        sendHeight();
      }

      var tsToken = '';
      var tsWidgetId = null;
      var tsLoading = false;
      var tsRendered = false;
      var tsCallbacks = [];
      var replyToId = null;
      var hostBaseUrl = '';
      var hostPageTitle = '';
      var pendingHash = window.location.hash || '';
      var likedKey = 'komen_liked_ids';
      var likedMap = {};
      try {
        var rawLiked = localStorage.getItem(likedKey);
        if (rawLiked) likedMap = JSON.parse(rawLiked) || {};
      } catch (_e) {}
      var highlightTimer = null;
      var sharePopoverEl = null;
      var activeShareUrl = '';
      var commentsLoadedOnce = false;

      function postToParent(payload) {
        try {
          if (window.parent && window.parent !== window) {
            window.parent.postMessage(Object.assign({ source: 'komen-embed' }, payload), '*');
          }
        } catch (e) {}
      }

      var lastHeight = 0;
      var hostFrameWidth = 0;
      function sendHeight() {
        if (!rootEl) return;
        var h = Math.ceil(rootEl.getBoundingClientRect().height + 4);
        if (sharePopoverEl && sharePopoverEl.classList.contains('open')) {
          var popBottom = Math.ceil(sharePopoverEl.getBoundingClientRect().bottom + 8);
          if (popBottom > h) h = popBottom;
        }
        if (h > 0 && h !== lastHeight) {
          lastHeight = h;
          postToParent({ type: 'resize', height: h });
        }
      }

      function syncViewportWidth(rawWidth) {
        if (typeof rawWidth === 'number' && isFinite(rawWidth) && rawWidth > 0) {
          hostFrameWidth = Math.round(rawWidth);
        }
        if (!hostFrameWidth) return;
        var docEl = document.documentElement;
        var bodyEl = document.body;
        if (!docEl || !bodyEl) return;
        var vw = window.innerWidth || 0;
        if (hostFrameWidth > 40 && vw > 0 && (hostFrameWidth - vw) > 12) {
          var px = hostFrameWidth + 'px';
          docEl.style.width = px;
          docEl.style.minWidth = px;
          docEl.style.maxWidth = 'none';
          docEl.style.overflow = 'visible';
          bodyEl.style.width = px;
          bodyEl.style.minWidth = px;
          bodyEl.style.maxWidth = 'none';
          bodyEl.style.overflow = 'visible';
        } else {
          docEl.style.width = '';
          docEl.style.minWidth = '';
          docEl.style.maxWidth = '';
          docEl.style.overflow = '';
          bodyEl.style.width = '';
          bodyEl.style.minWidth = '';
          bodyEl.style.maxWidth = '';
          bodyEl.style.overflow = '';
        }
        sendHeight();
      }

      var lastSentVw = 0;
      function postViewport(force) {
        var vw = window.innerWidth || 0;
        if (vw > 0 && (force || vw !== lastSentVw)) {
          lastSentVw = vw;
          postToParent({ type: 'vp', vw: vw });
        }
      }

      if (typeof ResizeObserver === 'function' && rootEl) {
        var ro = new ResizeObserver(function () { sendHeight(); });
        ro.observe(rootEl);
      }
      window.addEventListener('load', function () {
        postViewport(true);
        sendHeight();
      });
      window.addEventListener('resize', function () {
        postViewport(false);
        sendHeight();
      });

      function isLocalOrPreviewHost() {
        var host = (window.location.hostname || '').toLowerCase();
        return (
          host === 'localhost' ||
          host === '127.0.0.1' ||
          host === '::1' ||
          /\\.run\\.app$/.test(host) ||
          /\\.local$/.test(host)
        );
      }

      function shouldUseTurnstile() {
        if (!siteKey) return false;
        if (forceTurnstile) return true;
        return !isLocalOrPreviewHost();
      }

      function escapeHTML(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, function (m) {
          return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
        });
      }

      function formatDate(raw) {
        try {
          var normalized = /Z$|[+-]\\d{2}:\\d{2}$/.test(raw) ? raw : String(raw).replace(' ', 'T') + 'Z';
          return new Date(normalized).toLocaleDateString(i18n.dateLocale, {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });
        } catch (e) {
          return String(raw || '');
        }
      }

      function showStatus(msg, kind) {
        statusEl.className = 'km-msg' + (kind === 'ok' ? ' km-msg-ok' : kind === 'err' ? ' km-msg-err' : '');
        statusEl.textContent = msg;
        sendHeight();
      }

      function renderTurnstileWidget(done) {
        if (!tsBoxEl || !window.turnstile || typeof window.turnstile.render !== 'function') {
          if (done) done(false);
          return;
        }
        if (tsRendered && tsWidgetId !== null) {
          if (done) done(true);
          return;
        }
        try {
          tsBoxEl.innerHTML = '';
          tsWidgetId = window.turnstile.render(tsBoxEl, {
            sitekey: siteKey,
            size: 'flexible',
            theme: document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
            appearance: 'interaction-only',
            callback: function (token) {
              tsToken = token || '';
              sendHeight();
            },
            'expired-callback': function () {
              tsToken = '';
              sendHeight();
            },
            'error-callback': function (errorCode) {
              tsToken = '';
              var suffix = errorCode ? ' [' + errorCode + ']' : '';
              showStatus(i18n.tsError + suffix, 'err');
              return true;
            }
          });
          tsRendered = true;
          sendHeight();
          if (done) done(true);
        } catch (e) {
          tsWidgetId = null;
          tsRendered = false;
          showStatus(i18n.tsError, 'err');
          if (done) done(false);
        }
      }

      function flushTsCallbacks(ok) {
        tsLoading = false;
        var q = tsCallbacks.slice();
        tsCallbacks = [];
        for (var i = 0; i < q.length; i++) {
          try { q[i](ok); } catch (e) {}
        }
      }

      function ensureTurnstileLoaded(cb) {
        if (!shouldUseTurnstile()) {
          if (cb) cb(true);
          return;
        }
        if (window.turnstile && typeof window.turnstile.render === 'function') {
          renderTurnstileWidget(cb);
          return;
        }
        if (cb) tsCallbacks.push(cb);
        if (tsLoading) return;
        tsLoading = true;

        var s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.async = true;
        s.defer = true;
        s.crossOrigin = 'anonymous';
        s.addEventListener('load', function () {
          renderTurnstileWidget(function (ok) { flushTsCallbacks(ok); });
        }, { once: true });
        s.addEventListener('error', function () {
          showStatus(i18n.tsError, 'err');
          flushTsCallbacks(false);
        }, { once: true });
        document.head.appendChild(s);
      }

      formBoxEl.addEventListener('focusin', function () {
        if (shouldUseTurnstile() && !tsRendered) {
          ensureTurnstileLoaded();
        }
      }, { once: true });

      function loadComments() {
        var url = '/api/comments?domain=' + encodeURIComponent(domain) +
          '&slug=' + encodeURIComponent(slug) +
          '&page=' + encodeURIComponent(currentPage) +
          '&limit=' + encodeURIComponent(perPage);
        fetch(url)
          .then(function (res) {
            var cacheStatus = res.headers.get('X-Cache-Status') || 'NONE';
            return res.json().then(function (data) {
              return { ok: res.ok, data: data, cacheStatus: cacheStatus };
            });
          })
          .then(function (result) {
            if (!result.ok) {
              listEl.innerHTML = '<div class="km-msg km-msg-err">' + escapeHTML((result.data && result.data.error) || i18n.loadError) + '</div>';
              sendHeight();
              return;
            }

            var all = (result.data && result.data.comments) || [];
            if (result.data && typeof result.data.pendingCount === 'number') {
              updatePendingBanner(result.data.pendingCount);
            }
            var pagination = (result.data && result.data.pagination) || {
              page: currentPage,
              limit: perPage,
              totalRoots: all.filter(function (c) { return !c.parent_id; }).length,
              totalComments: all.length,
              totalPages: 1,
              hasPrev: false,
              hasNext: false
            };

            postToParent({
              type: 'loaded',
              cacheStatus: result.cacheStatus,
              domain: domain,
              slug: slug,
              comments: all,
              pagination: pagination,
              vw: window.innerWidth || 0
            });

            var totalCount = typeof pagination.totalComments === 'number' ? pagination.totalComments : all.length;
            var countLabel = totalCount + ' ' + (lang === 'en' ? (totalCount === 1 ? 'comment' : 'comments') : 'komentar');
            if (pagination.totalPages > 1) {
              countLabel += ' \u2022 ' + i18n.pageLabel + ' ' + pagination.page + '/' + pagination.totalPages;
            }
            countEl.textContent = countLabel;

            if (!all.length) {
              listEl.innerHTML = '<div class="km-empty">' + escapeHTML(i18n.empty) + '</div>';
              sendHeight();
              return;
            }

            var parents = all.filter(function (c) { return !c.parent_id; });
            var children = all.filter(function (c) { return !!c.parent_id; });

            function renderHeartBtn(item) {
              var cid = String(item.id);
              var isLiked = !!likedMap[cid];
              var likes = Math.max(0, parseInt(item.likes_count, 10) || 0);
              var fill = isLiked ? 'currentColor' : 'none';
              return '<button type="button" class="km-like-btn' + (isLiked ? ' liked' : '') + '" data-like-id="' + escapeHTML(cid) + '" data-likes="' + escapeHTML(likes) + '" aria-pressed="' + (isLiked ? 'true' : 'false') + '" aria-label="' + escapeHTML(i18n.likeLabel) + '">' +
                '<svg viewBox="0 0 24 24" fill="' + fill + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>' +
                '</svg>' +
                '<span class="km-like-count">' + (likes > 0 ? escapeHTML(likes) : '') + '</span>' +
              '</button>';
            }

            function renderShareBtn(item) {
              var cid = String(item.id);
              return '<button type="button" class="km-share-btn" data-share-id="komen-' + escapeHTML(cid) + '" data-tooltip="' + escapeHTML(i18n.shareBtn) + '" aria-label="' + escapeHTML(i18n.shareBtn) + '">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
                  '<path d="M18 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zm-10 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zm10 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z"/>' +
                  '<path d="M7.7 10.7l5.6-3.4M7.7 13.3l5.6 3.4"/>' +
                '</svg>' +
              '</button>';
            }

            listEl.innerHTML = parents.map(function (p) {
              var replies = children.filter(function (c) { return String(c.parent_id) === String(p.id); });
              var repliesHtml = replies.map(function (r) {
                return '<div class="km-child" id="komen-' + escapeHTML(r.id) + '">' +
                  '<div class="km-meta">' +
                    '<span class="km-author">' + escapeHTML(r.author_name) + '</span>' +
                    (r.is_admin ? '<span class="badge km-badge">' + escapeHTML(i18n.adminBadge) + '</span>' : '') +
                    '<span>&bull; ' + escapeHTML(formatDate(r.created_at)) + '</span>' +
                  '</div>' +
                  '<div class="km-body">' + escapeHTML(r.content) + '</div>' +
                  '<div class="km-item-actions">' + renderHeartBtn(r) + renderShareBtn(r) + '</div>' +
                '</div>';
              }).join('');

              return '<div class="km-item" id="komen-' + escapeHTML(p.id) + '">' +
                '<div class="km-meta">' +
                  '<span class="km-author">' + escapeHTML(p.author_name) + '</span>' +
                  (p.is_admin ? '<span class="badge km-badge">' + escapeHTML(i18n.adminBadge) + '</span>' : '') +
                  '<span>&bull; ' + escapeHTML(formatDate(p.created_at)) + '</span>' +
                '</div>' +
                '<div class="km-body">' + escapeHTML(p.content) + '</div>' +
                '<div class="km-item-actions">' +
                  '<button type="button" class="km-reply-link" data-id="' + escapeHTML(p.id) + '" data-name="' + escapeHTML(p.author_name) + '">' + escapeHTML(i18n.replyBtn) + '</button>' +
                  renderHeartBtn(p) +
                  renderShareBtn(p) +
                '</div>' +
                repliesHtml +
              '</div>';
            }).join('');

            commentsLoadedOnce = true;
            sendHeight();
            if (pendingHash) {
              focusCommentFromHash(pendingHash, true);
            }
          })
          .catch(function () {
            listEl.innerHTML = '<div class="km-msg km-msg-err">' + escapeHTML(i18n.loadError) + '</div>';
            sendHeight();
          });
      }

      function getShareBaseUrl() {
        if (hostBaseUrl) return hostBaseUrl;
        if (document.referrer) {
          try {
            var ref = new URL(document.referrer);
            return ref.origin + ref.pathname;
          } catch (_e) {}
        }
        return window.location.origin + (slug.charAt(0) === '/' ? slug : '/' + slug);
      }

      function buildCommentSlug(rawText) {
        var norm = String(rawText || '');
        if (typeof norm.normalize === 'function') {
          norm = norm.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
        }
        var words = norm.toLowerCase().replace(/[^a-z0-9\\s]+/g, ' ').trim().split(/\\s+/);
        var slugStr = words.slice(0, 6).join('-');
        if (slugStr.length > 40) {
          slugStr = slugStr.slice(0, 40).replace(/-+[^-]*$/, '') || slugStr.slice(0, 40);
        }
        return slugStr.replace(/^-+|-+$/g, '');
      }

      function closeSharePopover() {
        if (sharePopoverEl && sharePopoverEl.classList.contains('open')) {
          sharePopoverEl.classList.remove('open');
          sendHeight();
        }
      }

      function copyShareText(text, btn) {
        var done = function () {
          var orig = btn.textContent;
          btn.textContent = i18n.copiedLink;
          setTimeout(function () {
            btn.textContent = orig;
            closeSharePopover();
          }, 1200);
        };
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(text).then(done).catch(function () {
            fallbackCopy(text, done);
          });
          return;
        }
        fallbackCopy(text, done);
      }

      function fallbackCopy(text, done) {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          done();
        } catch (_e) {}
      }

      function showSharePopover(anchorBtn, shareUrl, shareText) {
        if (!sharePopoverEl) {
          sharePopoverEl = document.createElement('div');
          sharePopoverEl.id = 'km-share-popover';
          sharePopoverEl.className = 'km-share-pop';
          sharePopoverEl.setAttribute('role', 'menu');
          sharePopoverEl.innerHTML =
            '<a class="km-share-opt" data-net="wa" target="_blank" rel="noopener noreferrer">WhatsApp</a>' +
            '<a class="km-share-opt" data-net="tg" target="_blank" rel="noopener noreferrer">Telegram</a>' +
            '<a class="km-share-opt" data-net="x" target="_blank" rel="noopener noreferrer">X / Twitter</a>' +
            '<a class="km-share-opt" data-net="fb" target="_blank" rel="noopener noreferrer">Facebook</a>' +
            '<button type="button" class="km-share-opt" data-net="copy">' + escapeHTML(i18n.copyLink) + '</button>';
          rootEl.appendChild(sharePopoverEl);
          sharePopoverEl.addEventListener('click', function (ev) {
            var opt = ev.target && ev.target.closest ? ev.target.closest('.km-share-opt') : null;
            if (!opt) return;
            if (opt.getAttribute('data-net') === 'copy') {
              copyShareText(activeShareUrl, opt);
            } else {
              setTimeout(closeSharePopover, 150);
            }
          });
        }

        activeShareUrl = shareUrl;
        var encUrl = encodeURIComponent(shareUrl);
        var encText = encodeURIComponent(shareText);
        var wa = sharePopoverEl.querySelector('[data-net="wa"]');
        var tg = sharePopoverEl.querySelector('[data-net="tg"]');
        var x = sharePopoverEl.querySelector('[data-net="x"]');
        var fb = sharePopoverEl.querySelector('[data-net="fb"]');
        if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(shareText + ' ' + shareUrl);
        if (tg) tg.href = 'https://t.me/share/url?url=' + encUrl + '&text=' + encText;
        if (x) x.href = 'https://twitter.com/intent/tweet?text=' + encText + '&url=' + encUrl;
        if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encUrl;

        sharePopoverEl.classList.add('open');
        var rootRect = rootEl.getBoundingClientRect();
        var btnRect = anchorBtn.getBoundingClientRect();
        var popW = sharePopoverEl.offsetWidth || 172;
        var popH = sharePopoverEl.offsetHeight || 176;
        var left = Math.max(4, Math.min(btnRect.left - rootRect.left, rootRect.width - popW - 4));
        var top = (btnRect.bottom - rootRect.top) + 4;
        if (top + popH > rootRect.height && (btnRect.top - rootRect.top) > popH + 8) {
          top = (btnRect.top - rootRect.top) - popH - 4;
        }
        sharePopoverEl.style.left = Math.round(left) + 'px';
        sharePopoverEl.style.top = Math.round(Math.max(4, top)) + 'px';
        sendHeight();
      }

      function focusCommentFromHash(rawHash, shouldScrollHost) {
        var match = String(rawHash || '').match(/^#?komen-([a-zA-Z0-9_]+)(?:-|$)/);
        if (!match) return;
        var target = document.getElementById('komen-' + match[1]);
        if (!target) return;

        var p = target.parentNode;
        while (p && p !== rootEl) {
          if (p.tagName === 'DETAILS') p.open = true;
          if (p.hasAttribute && p.hasAttribute('hidden')) p.removeAttribute('hidden');
          if (p.classList && (p.classList.contains('is-collapsed') || p.classList.contains('collapsed'))) {
            p.classList.remove('is-collapsed', 'collapsed');
          }
          if (p.style && p.style.display === 'none') {
            p.style.display = '';
          }
          p = p.parentNode;
        }

        sendHeight();
        var prev = listEl.querySelector('.highlight');
        if (prev && prev !== target) prev.classList.remove('highlight');
        target.classList.remove('highlight');
        void target.offsetWidth;
        target.classList.add('highlight');

        clearTimeout(highlightTimer);
        highlightTimer = setTimeout(function () {
          target.classList.remove('highlight');
        }, 3200);

        try {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (_e) {}

        if (shouldScrollHost) {
          var rect = target.getBoundingClientRect();
          postToParent({
            type: 'scroll-to-comment',
            id: match[1],
            top: Math.round(rect.top),
            height: Math.round(rect.height)
          });
        }
      }

      function handleLikeClick(lbtn) {
        var cid = lbtn.dataset.likeId;
        if (!cid || lbtn.disabled) return;
        lbtn.disabled = true;
        fetch('/api/comments/' + encodeURIComponent(cid) + '/like', { method: 'POST' })
          .then(function (r) {
            return r.json().then(function (d) { return { ok: r.ok, data: d }; });
          })
          .then(function (res) {
            if (!res.ok) return;
            var isNowLiked = !!res.data.liked;
            var nextCount = Math.max(0, parseInt(res.data.likes_count, 10) || 0);
            if (isNowLiked) likedMap[cid] = 1;
            else delete likedMap[cid];
            try { localStorage.setItem(likedKey, JSON.stringify(likedMap)); } catch (_e) {}
            lbtn.className = 'km-like-btn' + (isNowLiked ? ' liked' : '');
            lbtn.setAttribute('aria-pressed', isNowLiked ? 'true' : 'false');
            var svg = lbtn.querySelector('svg');
            if (svg) svg.setAttribute('fill', isNowLiked ? 'currentColor' : 'none');
            var cnt = lbtn.querySelector('.km-like-count');
            if (cnt) cnt.textContent = nextCount > 0 ? String(nextCount) : '';
          })
          .catch(function () {})
          .finally(function () { lbtn.disabled = false; });
      }

      function handleShareClick(sbtn) {
        var rawAttr = sbtn.getAttribute('data-share-id') || '';
        var idMatch = rawAttr.match(/^komen-(.+)$/);
        if (!idMatch) return;
        var commentId = idMatch[1];
        var itemEl = sbtn.closest('.km-child, .km-item');
        var bodyEl = itemEl ? itemEl.querySelector('.km-body') : null;
        var authorEl = itemEl ? itemEl.querySelector('.km-author') : null;
        var rawText = bodyEl ? (bodyEl.textContent || '').trim() : '';
        var author = authorEl ? (authorEl.textContent || '').trim() : '';
        var kwSlug = buildCommentSlug(rawText);
        var shareUrl = getShareBaseUrl() + '#komen-' + commentId + (kwSlug ? '-' + kwSlug : '');
        var snippet = rawText.length > 100 ? rawText.slice(0, 97) + '...' : rawText;
        var shareText = (author ? author + ': ' : '') + snippet;
        var shareTitle = hostPageTitle || document.title || domain;

        if (navigator.share && typeof navigator.share === 'function') {
          navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).catch(function (err) {
            if (!err || err.name !== 'AbortError') {
              showSharePopover(sbtn, shareUrl, shareText);
            }
          });
          return;
        }
        showSharePopover(sbtn, shareUrl, shareText);
      }

      listEl.addEventListener('click', function (e) {
        var target = e.target;
        if (!target || !target.closest) return;

        var replyBtn = target.closest('.km-reply-link');
        if (replyBtn) {
          replyToId = replyBtn.dataset.id;
          targetEl.textContent = replyBtn.dataset.name || '';
          bannerEl.style.display = 'flex';
          if (shouldUseTurnstile() && !tsRendered) {
            ensureTurnstileLoaded();
          }
          sendHeight();
          if (contentEl && contentEl.focus) contentEl.focus();
          return;
        }

        var likeBtn = target.closest('.km-like-btn');
        if (likeBtn) {
          handleLikeClick(likeBtn);
          return;
        }

        var shareBtn = target.closest('[data-share-id]');
        if (shareBtn) {
          e.stopPropagation();
          handleShareClick(shareBtn);
        }
      });

      document.addEventListener('click', function (e) {
        if (sharePopoverEl && sharePopoverEl.classList.contains('open') && !sharePopoverEl.contains(e.target)) {
          closeSharePopover();
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeSharePopover();
      });
      window.addEventListener('hashchange', function () {
        pendingHash = window.location.hash || '';
        if (pendingHash) focusCommentFromHash(pendingHash, true);
      });

      cancelBtn.onclick = function () {
        replyToId = null;
        bannerEl.style.display = 'none';
        sendHeight();
      };

      submitBtn.onclick = function () {
        var name = nameEl.value || '';
        var email = emailEl.value || '';
        var content = contentEl.value || '';
        var honeypot = hpEl.value || '';

        if (!name.trim() || !content.trim()) {
          showStatus(i18n.requiredError, 'err');
          return;
        }

        var sendComment = function () {
          submitBtn.disabled = true;
          showStatus(i18n.submitting, '');

          fetch('/api/comments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              domain: domain,
              slug: slug,
              parent_id: replyToId ? Number(replyToId) : null,
              name: name,
              email: email,
              content: content,
              honeypot: honeypot,
              turnstile_token: tsToken,
              lang: lang
            })
          })
            .then(function (res) {
              return res.json().then(function (data) { return { ok: res.ok, data: data }; });
            })
            .then(function (result) {
              if (result.ok) {
                showStatus(result.data.message || 'Submitted.', 'ok');
                contentEl.value = '';
                replyToId = null;
                bannerEl.style.display = 'none';
                tsToken = '';
                if (tsWidgetId !== null && window.turnstile && typeof window.turnstile.reset === 'function') {
                  try { window.turnstile.reset(tsWidgetId); } catch (e) {}
                }
                postToParent({ type: 'submitted', domain: domain, slug: slug });
                updatePendingBanner(pendingCount + 1);
              } else {
                showStatus((result.data && result.data.error) || i18n.networkError, 'err');
              }
            })
            .catch(function () {
              showStatus(i18n.networkError, 'err');
            })
            .finally(function () {
              submitBtn.disabled = false;
              sendHeight();
            });
        };

        if (shouldUseTurnstile() && !tsRendered) {
          submitBtn.disabled = true;
          showStatus(i18n.tsPending, '');
          ensureTurnstileLoaded(function (ok) {
            submitBtn.disabled = false;
            if (!ok) {
              showStatus(i18n.tsError, 'err');
              return;
            }
            sendComment();
          });
          return;
        }

        sendComment();
      };

      window.addEventListener('message', function (event) {
        if (!event || !event.data || event.data.source !== 'komen-host') return;
        if (event.source !== window.parent) return;
        if (event.data.type === 'set-page') {
          var nextPage = parseInt(event.data.page, 10);
          if (nextPage > 0 && nextPage !== currentPage) {
            currentPage = nextPage;
            replyToId = null;
            bannerEl.style.display = 'none';
            listEl.textContent = i18n.loading;
            loadComments();
            sendHeight();
          }
        } else if (event.data.type === 'host-context') {
          if (typeof event.data.frameWidth === 'number' && event.data.frameWidth > 0) {
            syncViewportWidth(event.data.frameWidth);
          }
          if (typeof event.data.baseUrl === 'string' && event.data.baseUrl) {
            hostBaseUrl = event.data.baseUrl;
          }
          if (typeof event.data.pageTitle === 'string') {
            hostPageTitle = event.data.pageTitle;
          }
          if (typeof event.data.hash === 'string' && event.data.hash) {
            pendingHash = event.data.hash;
            if (commentsLoadedOnce) {
              focusCommentFromHash(pendingHash, !!event.data.scroll);
            }
          }
        }
      });

      window.addEventListener('resize', function () {
        if (hostFrameWidth > 0) syncViewportWidth(hostFrameWidth);
      });

      postViewport(true);
      loadComments();
      sendHeight();
    })();
  </script>
</body>
</html>`;
}

export interface EmbedFrameConfig {
  domain: string;
  slug: string;
  lang: 'id' | 'en';
  theme: 'light' | 'dark' | 'auto';
  siteKey: string;
  forceTurnstile: boolean;
  page: number;
  limit: number;
  colors: Record<string, string>;
}

export function renderEmbedFrameHTML(config: EmbedFrameConfig): string {
  const safeJson = JSON.stringify(config).replace(/</g, '\\u003c');
  return getEmbedFrameTemplate().replace('__KOMEN_CONFIG_JSON__', safeJson);
}
