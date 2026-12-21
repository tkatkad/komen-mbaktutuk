export function getOwnerManageHTML(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Kelola Komentar — komen.web.id</title>
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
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
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .wrap {
      max-width: 780px;
      margin: 0 auto;
      padding: 0 20px;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      height: 60px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text);
      font-weight: 700;
      font-size: 16px;
    }
    .logo {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--accent);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 14px;
    }
    main { padding: 28px 0 48px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 22px;
      margin-bottom: 16px;
    }
    h1 { font-size: 22px; margin: 0 0 6px; letter-spacing: -0.015em; }
    h2 { font-size: 16px; margin: 0 0 6px; }
    .sub { color: var(--muted); font-size: 14px; margin: 0 0 18px; }
    label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 6px; }
    input[type="text"], input[type="url"], textarea {
      width: 100%;
      padding: 10px 12px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 14px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    input:focus, textarea:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37,99,235,0.14);
    }
    .field { margin-bottom: 14px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      padding: 9px 15px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: #fff;
      color: var(--text);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      text-decoration: none;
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
    .btn-sm { padding: 6px 12px; font-size: 12.5px; }
    .code-box {
      position: relative;
      background: #0f172a;
      color: #f8fafc;
      border-radius: 9px;
      padding: 12px 14px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12.5px;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-all;
      margin: 8px 0 12px;
    }
    .step-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: #eff6ff;
      color: var(--accent);
      font-size: 12px;
      font-weight: 700;
      margin-right: 6px;
    }
    .alert {
      padding: 10px 13px;
      border-radius: 8px;
      font-size: 13px;
      margin-bottom: 14px;
      border: 1px solid var(--border);
    }
    .alert-ok { background: var(--ok-bg); border-color: var(--ok-border); color: var(--ok-text); }
    .alert-warn { background: var(--warn-bg); border-color: var(--warn-border); color: var(--warn-text); }
    .alert-err { background: var(--err-bg); border-color: var(--err-border); color: var(--err-text); }
    .tabs {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .tab {
      padding: 7px 13px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: #fff;
      font-size: 13px;
      font-weight: 600;
      color: var(--muted);
      cursor: pointer;
    }
    .tab.active {
      background: var(--text);
      border-color: var(--text);
      color: #fff;
    }
    .comment-card {
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px;
      margin-bottom: 10px;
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
      gap: 6px;
      font-size: 12.5px;
      color: var(--muted);
      margin-bottom: 6px;
    }
    .c-author { font-weight: 700; color: var(--text); font-size: 13.5px; }
    .c-pill {
      padding: 1px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
    }
    .c-pill-pending { background: #fef3c7; color: #92400e; }
    .c-pill-approved { background: #d1fae5; color: #065f46; }
    .c-pill-admin { background: #dbeafe; color: #1e40af; }
    .c-body {
      font-size: 14px;
      white-space: pre-wrap;
      word-break: break-word;
      margin-bottom: 10px;
    }
    .c-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .reply-box {
      margin-top: 10px;
      padding-top: 10px;
      border-top: 1px solid var(--border);
      display: none;
    }
    .push-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
      margin-bottom: 16px;
    }
    .push-info { flex: 1; min-width: 220px; }
    .push-title { font-size: 13.5px; font-weight: 700; margin: 0 0 2px; }
    .push-desc { font-size: 12.5px; color: var(--muted); margin: 0; }
    .row-actions { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
    .hidden { display: none !important; }
    .empty { text-align: center; color: var(--muted); padding: 28px 12px; font-size: 14px; }
    .foot { text-align: center; font-size: 12px; color: var(--muted); margin-top: 24px; }
    .foot a { color: var(--accent); text-decoration: none; }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      <a class="brand" href="/">
        <span class="logo">K</span>
        <span>komen.web.id</span>
      </a>
      <div class="row-actions">
        <span id="nav-domain" style="font-size:12.5px;color:var(--muted);font-family:monospace;"></span>
        <button type="button" id="logout-btn" class="btn btn-sm hidden">Keluar</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div id="global-msg" class="alert hidden"></div>

    <!-- Step 1: Verify View (no login / no Telegram / no email) -->
    <section id="verify-view" class="hidden">
      <div class="card">
        <h1>Kelola Komentar Website Anda</h1>
        <p class="sub">
          Tanpa daftar akun, tanpa password, dan tanpa Telegram. Cukup tempel 1 kode kecil di halaman website Anda lalu klik tombol verifikasi.
        </p>

        <div class="field">
          <label for="domain-input"><span class="step-badge">1</span>Domain / Subdomain website Anda</label>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="domain-input" type="text" placeholder="contoh: blog.domainanda.com" style="flex:1;min-width:200px;" />
            <button type="button" id="get-code-btn" class="btn btn-primary">Lihat Kode Verifikasi</button>
          </div>
        </div>

        <div id="challenge-box" class="hidden" style="margin-top:18px;padding-top:18px;border-top:1px solid var(--border);">
          <label><span class="step-badge">2</span>Tambahkan atribut <code style="background:#f1f5f9;padding:1px 5px;border-radius:4px;">data-verify</code> pada widget komentar Anda</label>
          <p style="font-size:13px;color:var(--muted);margin:0 0 6px;">
            Tempelkan potongan ini di halaman mana saja di <strong id="chal-domain-label"></strong> (misalnya di halaman artikel atau footer). Alternatif lain: tempel tag <code style="background:#f1f5f9;padding:1px 4px;border-radius:4px;">&lt;meta&gt;</code> di bawah ke dalam <code style="background:#f1f5f9;padding:1px 4px;border-radius:4px;">&lt;head&gt;</code>.
          </p>
          <div class="code-box" id="snippet-attr"></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
            <button type="button" id="copy-attr-btn" class="btn btn-sm">Salin Snippet Lengkap</button>
            <button type="button" id="copy-meta-btn" class="btn btn-sm">Salin Tag Meta</button>
          </div>

          <div class="field">
            <label for="url-input"><span class="step-badge">3</span>Halaman yang sudah dipasang kode di atas</label>
            <input id="url-input" type="url" placeholder="https://blog.domainanda.com/artikel-pertama" />
          </div>

          <button type="button" id="verify-btn" class="btn btn-ok">Verifikasi &amp; Buka Komentar</button>
          <p style="font-size:12px;color:var(--muted);margin:10px 0 0;">
            Setelah terverifikasi, browser ini otomatis diingat selama 90 hari. Jika nanti ganti HP/laptop, cukup klik tombol yang sama lagi.
          </p>
        </div>
      </div>
    </section>

    <!-- Step 2: Owner Moderation View -->
    <section id="manage-view" class="hidden">
      <div class="card" style="padding:18px 22px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
          <div>
            <h1 style="font-size:20px;margin:0;">Komentar di <span id="active-domain" style="color:var(--accent);"></span></h1>
            <p style="font-size:13px;color:var(--muted);margin:2px 0 0;">Hanya komentar yang Anda setujui yang akan tampil di situs Anda. Kontak tamu tetap privat.</p>
          </div>
          <button type="button" id="refresh-btn" class="btn btn-sm">Muat Ulang</button>
        </div>
      </div>

      <!-- Optional Subdomain-wide Web Push -->
      <div id="push-bar" class="push-bar">
        <div class="push-info">
          <p class="push-title">Notifikasi Browser (Opsional)</p>
          <p class="push-desc" id="push-desc">Terima pemberitahuan otomatis di browser ini setiap ada komentar baru di seluruh halaman domain/subdomain ini.</p>
        </div>
        <div class="row-actions">
          <button type="button" id="push-test-btn" class="btn btn-sm hidden">Tes Notifikasi</button>
          <button type="button" id="push-toggle-btn" class="btn btn-primary btn-sm">Aktifkan</button>
        </div>
      </div>

      <div class="tabs">
        <button type="button" class="tab active" data-filter="pending">Menunggu (<span id="count-pending">0</span>)</button>
        <button type="button" class="tab" data-filter="approved">Tayang (<span id="count-approved">0</span>)</button>
        <button type="button" class="tab" data-filter="all">Semua (<span id="count-all">0</span>)</button>
      </div>

      <div id="comments-box"></div>
    </section>

    <div class="foot">
      komen.web.id &bull; <a href="/">Panduan Utama</a>
    </div>
  </main>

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

      var domainInput = document.getElementById('domain-input');
      var getCodeBtn = document.getElementById('get-code-btn');
      var challengeBox = document.getElementById('challenge-box');
      var chalDomainLabel = document.getElementById('chal-domain-label');
      var snippetAttr = document.getElementById('snippet-attr');
      var copyAttrBtn = document.getElementById('copy-attr-btn');
      var copyMetaBtn = document.getElementById('copy-meta-btn');
      var urlInput = document.getElementById('url-input');
      var verifyBtn = document.getElementById('verify-btn');

      var activeDomainEl = document.getElementById('active-domain');
      var refreshBtn = document.getElementById('refresh-btn');
      var commentsBox = document.getElementById('comments-box');
      var countPendingEl = document.getElementById('count-pending');
      var countApprovedEl = document.getElementById('count-approved');
      var countAllEl = document.getElementById('count-all');

      var pushBar = document.getElementById('push-bar');
      var pushDesc = document.getElementById('push-desc');
      var pushToggleBtn = document.getElementById('push-toggle-btn');
      var pushTestBtn = document.getElementById('push-test-btn');

      var state = {
        domain: '',
        verifyCode: '',
        comments: [],
        filter: 'pending',
        confirmDeleteId: null,
        pushEnabled: false,
        vapidPublicKey: '',
        pushSubscribed: false,
        pushEndpoint: ''
      };

      if (initialDomain) domainInput.value = initialDomain;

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

      function formatDate(raw) {
        try {
          var s = String(raw || '');
          var iso = /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
          return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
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

      function copyText(text, btn, defaultLabel) {
        if (!navigator.clipboard) return;
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = 'Tersalin!';
          setTimeout(function () { btn.textContent = defaultLabel; }, 1500);
        });
      }

      function loadChallenge(dom) {
        showMsg('');
        var clean = String(dom || '').trim().toLowerCase().replace(/^https?:\\/\\//, '').replace(/\\/.*$/, '').replace(/:\\d+$/, '');
        if (!clean || clean.indexOf('.') === -1) {
          showMsg('Masukkan nama domain yang valid (mis. blog.domainanda.com).', 'err');
          return;
        }
        getCodeBtn.disabled = true;
        fetch('/api/owner/challenge?domain=' + encodeURIComponent(clean))
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              showMsg((res.data && res.data.error) || 'Gagal membuat kode verifikasi.', 'err');
              return;
            }
            state.domain = res.data.domain;
            state.verifyCode = res.data.verifyCode;
            domainInput.value = res.data.domain;
            chalDomainLabel.textContent = res.data.domain;
            var fullSnippet = '<div id="komen-thread" data-domain="' + res.data.domain + '" data-verify="' + res.data.verifyCode + '"></div>\\n<script src="' + window.location.origin + '/embed.js" async><\\/script>';
            snippetAttr.textContent = fullSnippet;
            var slugPart = initialSlug.indexOf('/') === 0 ? initialSlug : '/' + initialSlug;
            urlInput.value = 'https://' + res.data.domain + (initialDomain === res.data.domain ? slugPart : '/');
            challengeBox.classList.remove('hidden');
          })
          .catch(function () { showMsg('Koneksi bermasalah. Coba lagi.', 'err'); })
          .finally(function () { getCodeBtn.disabled = false; });
      }

      getCodeBtn.addEventListener('click', function () {
        loadChallenge(domainInput.value);
      });

      copyAttrBtn.addEventListener('click', function () {
        var fullSnippet = '<div id="komen-thread" data-domain="' + state.domain + '" data-verify="' + state.verifyCode + '"></div>\\n<script src="' + window.location.origin + '/embed.js" async><\\/script>';
        copyText(fullSnippet, copyAttrBtn, 'Salin Snippet Lengkap');
      });

      copyMetaBtn.addEventListener('click', function () {
        copyText('<meta name="komen-verify" content="' + state.verifyCode + '">', copyMetaBtn, 'Salin Tag Meta');
      });

      verifyBtn.addEventListener('click', function () {
        showMsg('');
        var checkUrl = (urlInput.value || '').trim();
        if (!checkUrl) {
          showMsg('Masukkan alamat halaman yang sudah dipasang kode verifikasi.', 'err');
          return;
        }
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Memeriksa halaman...';
        fetch('/api/owner/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: state.domain, url: checkUrl })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              showMsg((res.data && res.data.error) || 'Verifikasi gagal.', 'err');
              return;
            }
            showMsg('Berhasil! Situs ' + res.data.domain + ' sudah terverifikasi.', 'ok');
            enterManageMode(res.data.domain);
          })
          .catch(function () { showMsg('Koneksi bermasalah saat verifikasi.', 'err'); })
          .finally(function () {
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verifikasi & Buka Komentar';
          });
      });

      logoutBtn.addEventListener('click', function () {
        fetch('/api/owner/logout', { method: 'POST' }).finally(function () {
          state.domain = '';
          manageView.classList.add('hidden');
          verifyView.classList.remove('hidden');
          logoutBtn.classList.add('hidden');
          navDomain.textContent = '';
          showMsg('Anda sudah keluar dari sesi pengelolaan.', 'ok');
          if (initialDomain) loadChallenge(initialDomain);
        });
      });

      function enterManageMode(dom) {
        state.domain = dom;
        verifyView.classList.add('hidden');
        manageView.classList.remove('hidden');
        logoutBtn.classList.remove('hidden');
        navDomain.textContent = dom;
        activeDomainEl.textContent = dom;
        loadComments();
        initPushUI();
      }

      function loadComments() {
        commentsBox.innerHTML = '<div class="empty">Memuat komentar...</div>';
        fetch('/api/owner/comments')
          .then(function (r) {
            if (r.status === 401) {
              manageView.classList.add('hidden');
              verifyView.classList.remove('hidden');
              logoutBtn.classList.add('hidden');
              navDomain.textContent = '';
              if (initialDomain) loadChallenge(initialDomain);
              return null;
            }
            return r.json();
          })
          .then(function (data) {
            if (!data) return;
            state.comments = data.comments || [];
            renderComments();
          })
          .catch(function () {
            commentsBox.innerHTML = '<div class="alert alert-err">Gagal memuat daftar komentar.</div>';
          });
      }

      function renderComments() {
        var pending = state.comments.filter(function (c) { return c.status === 'pending'; });
        var approved = state.comments.filter(function (c) { return c.status === 'approved'; });
        countPendingEl.textContent = String(pending.length);
        countApprovedEl.textContent = String(approved.length);
        countAllEl.textContent = String(state.comments.length);

        var list = state.filter === 'pending' ? pending : state.filter === 'approved' ? approved : state.comments;
        if (!list.length) {
          commentsBox.innerHTML = '<div class="empty">' + (state.filter === 'pending' ? 'Tidak ada komentar yang menunggu persetujuan. Semua beres!' : 'Belum ada komentar di kategori ini.') + '</div>';
          return;
        }

        commentsBox.innerHTML = list.map(function (c) {
          var isPending = c.status === 'pending';
          var isConfirm = String(state.confirmDeleteId) === String(c.id);
          return '<div class="comment-card ' + (isPending ? 'pending' : '') + '">' +
            '<div class="c-meta">' +
              '<span class="c-author">' + escapeHtml(c.author_name) + '</span>' +
              (c.is_admin ? '<span class="c-pill c-pill-admin">Admin</span>' : '') +
              '<span class="c-pill ' + (isPending ? 'c-pill-pending' : 'c-pill-approved') + '">' + (isPending ? 'Menunggu' : 'Tayang') + '</span>' +
              '<span>&bull; ' + escapeHtml(c.page_slug) + '</span>' +
              '<span>&bull; ' + escapeHtml(formatDate(c.created_at)) + '</span>' +
            '</div>' +
            '<div class="c-body">' + escapeHtml(c.content) + '</div>' +
            '<div class="c-actions">' +
              (isPending ? '<button type="button" class="btn btn-ok btn-sm" data-action="approve" data-id="' + escapeHtml(c.id) + '">Tayangkan</button>' : '') +
              '<button type="button" class="btn btn-sm" data-action="toggle-reply" data-id="' + escapeHtml(c.id) + '">Balas</button>' +
              (isConfirm
                ? '<button type="button" class="btn btn-danger-solid btn-sm" data-action="confirm-delete" data-id="' + escapeHtml(c.id) + '">Yakin Hapus?</button>' +
                  '<button type="button" class="btn btn-sm" data-action="cancel-delete" data-id="' + escapeHtml(c.id) + '">Batal</button>'
                : '<button type="button" class="btn btn-danger btn-sm" data-action="ask-delete" data-id="' + escapeHtml(c.id) + '">Hapus</button>') +
            '</div>' +
            '<div class="reply-box" id="reply-box-' + escapeHtml(c.id) + '">' +
              '<textarea id="reply-text-' + escapeHtml(c.id) + '" rows="2" placeholder="Tulis balasan Anda sebagai pemilik situs..."></textarea>' +
              '<div style="margin-top:8px;display:flex;gap:8px;">' +
                '<button type="button" class="btn btn-primary btn-sm" data-action="send-reply" data-id="' + escapeHtml(c.id) + '">Kirim Balasan</button>' +
                '<button type="button" class="btn btn-sm" data-action="toggle-reply" data-id="' + escapeHtml(c.id) + '">Tutup</button>' +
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
          runOwnerAction({ action: 'approve', id: id }, 'Komentar ditayangkan!');
        } else if (action === 'confirm-delete') {
          state.confirmDeleteId = null;
          runOwnerAction({ action: 'delete', id: id }, 'Komentar dihapus.');
        } else if (action === 'send-reply') {
          var ta = document.getElementById('reply-text-' + id);
          var text = ta ? ta.value.trim() : '';
          if (!text) {
            showMsg('Tulis isi balasan terlebih dahulu.', 'err');
            return;
          }
          runOwnerAction({ action: 'reply', id: id, reply_content: text }, 'Balasan terkirim dan komentar ditayangkan!');
        }
      }

      function runOwnerAction(payload, okText) {
        showMsg('');
        fetch('/api/owner/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              showMsg((res.data && res.data.error) || 'Aksi gagal.', 'err');
              return;
            }
            showMsg(okText, 'ok');
            loadComments();
          })
          .catch(function () { showMsg('Koneksi bermasalah.', 'err'); });
      }

      var tabButtons = document.querySelectorAll('.tab');
      for (var t = 0; t < tabButtons.length; t++) {
        tabButtons[t].addEventListener('click', function () {
          state.filter = this.dataset.filter;
          for (var j = 0; j < tabButtons.length; j++) tabButtons[j].classList.remove('active');
          this.classList.add('active');
          renderComments();
        });
      }

      refreshBtn.addEventListener('click', loadComments);

      // Web Push (subdomain-wide optional notifications)
      function initPushUI() {
        if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
          pushDesc.textContent = 'Browser ini belum mendukung Web Push notification.';
          pushToggleBtn.disabled = true;
          pushToggleBtn.textContent = 'Tidak Didukung';
          return;
        }
        fetch('/api/owner/push/config')
          .then(function (r) { return r.json(); })
          .then(function (cfg) {
            state.pushEnabled = !!cfg.enabled;
            state.vapidPublicKey = cfg.publicKey || '';
            if (!state.pushEnabled) {
              pushDesc.textContent = 'Fitur Web Push opsional belum diaktifkan oleh pengelola server (VAPID key belum diisi).';
              pushToggleBtn.disabled = true;
              pushToggleBtn.textContent = 'Belum Aktif';
              pushTestBtn.classList.add('hidden');
              return;
            }
            pushToggleBtn.disabled = false;
            return navigator.serviceWorker.register('/sw.js', { scope: '/' })
              .then(function (reg) { return reg.pushManager.getSubscription(); })
              .then(function (sub) {
                if (sub) {
                  state.pushSubscribed = true;
                  state.pushEndpoint = sub.endpoint;
                  pushDesc.textContent = 'Aktif untuk seluruh halaman di ' + state.domain + '. Browser ini akan memberi tahu saat ada komentar baru.';
                  pushToggleBtn.textContent = 'Matikan';
                  pushToggleBtn.className = 'btn btn-sm';
                  pushTestBtn.classList.remove('hidden');
                } else {
                  state.pushSubscribed = false;
                  state.pushEndpoint = '';
                  pushDesc.textContent = 'Terima pemberitahuan otomatis di browser ini untuk seluruh halaman di ' + state.domain + ' (opsional, tanpa Telegram/email).';
                  pushToggleBtn.textContent = 'Aktifkan';
                  pushToggleBtn.className = 'btn btn-primary btn-sm';
                  pushTestBtn.classList.add('hidden');
                }
              });
          })
          .catch(function () {
            pushDesc.textContent = 'Status notifikasi tidak dapat dimuat.';
          });
      }

      pushToggleBtn.addEventListener('click', function () {
        if (!state.pushEnabled) return;
        pushToggleBtn.disabled = true;
        if (state.pushSubscribed) {
          navigator.serviceWorker.ready
            .then(function (reg) { return reg.pushManager.getSubscription(); })
            .then(function (sub) {
              var ep = sub ? sub.endpoint : state.pushEndpoint;
              return fetch('/api/owner/push/unsubscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ endpoint: ep })
              }).then(function () { return sub ? sub.unsubscribe() : true; });
            })
            .then(function () {
              showMsg('Notifikasi browser dimatikan untuk perangkat ini.', 'ok');
              initPushUI();
            })
            .catch(function () { showMsg('Gagal mematikan notifikasi.', 'err'); })
            .finally(function () { pushToggleBtn.disabled = false; });
          return;
        }

        Notification.requestPermission()
          .then(function (perm) {
            if (perm !== 'granted') {
              throw new Error('Izin notifikasi ditolak di browser.');
            }
            return navigator.serviceWorker.register('/sw.js', { scope: '/' });
          })
          .then(function (reg) {
            return reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: b64uToUint8Array(state.vapidPublicKey)
            });
          })
          .then(function (sub) {
            var json = sub.toJSON();
            return fetch('/api/owner/push/subscribe', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                endpoint: json.endpoint,
                p256dh: json.keys && json.keys.p256dh,
                auth: json.keys && json.keys.auth
              })
            }).then(function (r) {
              if (!r.ok) throw new Error('Gagal menyimpan langganan notifikasi.');
            });
          })
          .then(function () {
            showMsg('Notifikasi browser aktif untuk seluruh halaman ' + state.domain + '!', 'ok');
            initPushUI();
          })
          .catch(function (err) {
            showMsg((err && err.message) || 'Gagal mengaktifkan notifikasi browser.', 'err');
          })
          .finally(function () { pushToggleBtn.disabled = false; });
      });

      pushTestBtn.addEventListener('click', function () {
        pushTestBtn.disabled = true;
        fetch('/api/owner/push/test', { method: 'POST' })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              showMsg((res.data && res.data.error) || 'Gagal mengirim tes notifikasi.', 'err');
              return;
            }
            showMsg('Tes notifikasi terkirim (' + (res.data.sent || 0) + ' perangkat).', 'ok');
          })
          .catch(function () { showMsg('Gagal mengirim tes notifikasi.', 'err'); })
          .finally(function () { pushTestBtn.disabled = false; });
      });

      // Boot: check existing 90-day session cookie first
      fetch('/api/owner/me')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (me) {
          if (me && me.domain && (!initialDomain || me.domain === initialDomain)) {
            enterManageMode(me.domain);
          } else {
            verifyView.classList.remove('hidden');
            if (initialDomain) loadChallenge(initialDomain);
          }
        })
        .catch(function () {
          verifyView.classList.remove('hidden');
          if (initialDomain) loadChallenge(initialDomain);
        });
    })();
  </script>
</body>
</html>`;
}
