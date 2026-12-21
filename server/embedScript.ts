export function getEmbedScript(apiBase: string, turnstileSiteKey: string): string {
  const safeBase = apiBase.replace(/\/+$/, '');
  const safeKey = turnstileSiteKey.replace(/['"\\]/g, '');

  return `(function () {
  if (typeof window.__komenCleanup === 'function') {
    try { window.__komenCleanup(); } catch (e) {}
  }

  var container = document.getElementById('komen-thread');
  if (!container) return;

  var disposed = false;
  var API_BASE = '${safeBase}';
  var domain = (container.dataset.domain || window.location.hostname || 'localhost').trim().toLowerCase();
  var slug = (container.dataset.slug || window.location.pathname || '/').trim();

  var rawLang = (container.dataset.lang || document.documentElement.lang || 'id').toLowerCase();
  var lang = rawLang.indexOf('en') === 0 ? 'en' : 'id';

  var i18n = {
    id: {
      heading: 'Komentar',
      replyingTo: 'Membalas',
      cancel: 'Batal',
      namePlaceholder: 'Nama Anda *',
      emailPlaceholder: 'Email (opsional)',
      commentPlaceholder: 'Tulis komentar Anda...',
      submitBtn: 'Kirim Komentar',
      submitting: 'Mengirim...',
      loading: 'Memuat komentar...',
      empty: 'Belum ada komentar. Jadilah yang pertama!',
      loadError: 'Gagal memuat komentar.',
      replyBtn: 'Balas',
      adminBadge: 'Admin',
      requiredError: 'Nama dan komentar wajib diisi.',
      networkError: 'Terjadi kesalahan jaringan.',
      tsError: 'Verifikasi keamanan gagal dimuat. Coba muat ulang halaman.',
      tsPending: 'Menyelesaikan verifikasi keamanan...',
      dateLocale: 'id-ID'
    },
    en: {
      heading: 'Comments',
      replyingTo: 'Replying to',
      cancel: 'Cancel',
      namePlaceholder: 'Your Name *',
      emailPlaceholder: 'Email (optional)',
      commentPlaceholder: 'Write your comment...',
      submitBtn: 'Post Comment',
      submitting: 'Submitting...',
      loading: 'Loading comments...',
      empty: 'No comments yet. Be the first to comment!',
      loadError: 'Failed to load comments.',
      replyBtn: 'Reply',
      adminBadge: 'Admin',
      requiredError: 'Name and comment are required.',
      networkError: 'Network error occurred.',
      tsError: 'Security check failed to load. Please refresh the page.',
      tsPending: 'Completing security check...',
      dateLocale: 'en-US'
    }
  }[lang];

  var siteKey = '${safeKey}';
  var forceTurnstile = container.dataset.turnstile === 'force';
  var tsToken = '';
  var tsWidgetId = null;
  var tsLoading = false;
  var tsRendered = false;
  var tsCallbacks = [];
  var replyToId = null;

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

  function removeTurnstileWidget() {
    if (tsWidgetId !== null && window.turnstile && typeof window.turnstile.remove === 'function') {
      try { window.turnstile.remove(tsWidgetId); } catch (e) {}
    }
    tsWidgetId = null;
    tsRendered = false;
    tsToken = '';
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;
    tsCallbacks = [];
    removeTurnstileWidget();
    if (mountObserver) {
      try { mountObserver.disconnect(); } catch (e) {}
      mountObserver = null;
    }
  }

  window.__komenCleanup = cleanup;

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

  var styleId = 'komen-widget-style';
  if (!document.getElementById(styleId)) {
    var st = document.createElement('style');
    st.id = styleId;
    st.textContent = [
      '#komen-thread { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 100%; color: var(--km-text, #1e293b); line-height: 1.55; }',
      '#komen-thread .km-form { background: var(--km-surface, #f8fafc); padding: 16px; border-radius: 10px; border: 1px solid var(--km-border, #e2e8f0); margin-bottom: 24px; }',
      '#komen-thread .km-row { display: flex; gap: 10px; margin-bottom: 10px; }',
      '#komen-thread .km-input, #komen-thread .km-textarea { width: 100%; padding: 9px 12px; border: 1px solid var(--km-input-border, #cbd5e1); border-radius: 7px; font-size: 14px; box-sizing: border-box; background: var(--km-bg, #ffffff); color: var(--km-text, #0f172a); font-family: inherit; }',
      '#komen-thread .km-input:focus, #komen-thread .km-textarea:focus { outline: none; border-color: var(--km-accent, #2563eb); box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }',
      '#komen-thread .km-textarea { min-height: 88px; resize: vertical; margin-bottom: 10px; }',
      '#komen-thread .km-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }',
      '#komen-thread .km-btn { background: var(--km-accent, #2563eb); color: #ffffff; border: none; padding: 8px 18px; border-radius: 7px; font-weight: 600; cursor: pointer; font-size: 14px; transition: background 0.15s ease; }',
      '#komen-thread .km-btn:hover { background: var(--km-accent-hover, #1d4ed8); }',
      '#komen-thread .km-btn:disabled { opacity: 0.6; cursor: not-allowed; }',
      '#komen-thread .km-reply-banner { font-size: 13px; background: var(--km-reply-bg, #eff6ff); color: var(--km-accent-hover, #1d4ed8); padding: 7px 11px; border-radius: 6px; border: 1px solid var(--km-reply-border, #bfdbfe); margin-bottom: 10px; display: none; justify-content: space-between; align-items: center; }',
      '#komen-thread .km-cancel-btn { background: none; border: none; color: var(--km-accent-hover, #1d4ed8); font-weight: 600; cursor: pointer; font-size: 12px; padding: 0; }',
      '#komen-thread .km-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; pointer-events: none; }',
      '#komen-thread .km-item { border-bottom: 1px solid var(--km-divider, #f1f5f9); padding: 14px 0; }',
      '#komen-thread .km-item:last-child { border-bottom: none; }',
      '#komen-thread .km-child { margin-left: 26px; padding-left: 14px; border-left: 2px solid var(--km-border, #e2e8f0); margin-top: 12px; }',
      '#komen-thread .km-meta { font-size: 13px; color: var(--km-muted, #64748b); margin-bottom: 4px; display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }',
      '#komen-thread .km-author { font-weight: 700; color: var(--km-text, #0f172a); }',
      '#komen-thread .km-badge { background: var(--km-badge-bg, #dbeafe); color: var(--km-badge-text, #1e40af); font-size: 11px; padding: 1px 7px; border-radius: 999px; font-weight: 600; }',
      '#komen-thread .km-body { font-size: 14px; color: var(--km-text, #1e293b); white-space: pre-wrap; word-break: break-word; }',
      '#komen-thread .km-reply-link { font-size: 12px; color: var(--km-accent, #2563eb); background: none; border: none; padding: 0; cursor: pointer; margin-top: 6px; font-weight: 600; }',
      '#komen-thread .km-reply-link:hover { text-decoration: underline; }',
      '#komen-thread .km-msg { font-size: 13px; margin-top: 8px; }',
      '#komen-thread .km-msg-ok { color: #047857; }',
      '#komen-thread .km-msg-err { color: #dc2626; }',
      '#komen-thread .km-empty { font-size: 14px; color: var(--km-muted, #64748b); padding: 14px 0; }',
      '#komen-thread .km-ts-box { margin-bottom: 10px; }',
      '@media (max-width: 600px) { #komen-thread .km-row { flex-direction: column; } }'
    ].join('\\n');
    document.head.appendChild(st);
  }

  container.innerHTML =
    '<div id="komen-form-box" class="km-form">' +
      '<div id="km-reply-indicator" class="km-reply-banner">' +
        '<span>' + escapeHTML(i18n.replyingTo) + ' <strong id="km-reply-target"></strong></span>' +
        '<button type="button" id="km-cancel-reply" class="km-cancel-btn">' + escapeHTML(i18n.cancel) + '</button>' +
      '</div>' +
      '<div class="km-row">' +
        '<input id="km-name" class="km-input" type="text" maxlength="60" placeholder="' + escapeHTML(i18n.namePlaceholder) + '" />' +
        '<input id="km-email" class="km-input" type="email" maxlength="120" placeholder="' + escapeHTML(i18n.emailPlaceholder) + '" />' +
      '</div>' +
      '<textarea id="km-content" class="km-textarea" maxlength="2000" placeholder="' + escapeHTML(i18n.commentPlaceholder) + '"></textarea>' +
      '<input id="km-hp" class="km-hp" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" />' +
      '<div id="komen-ts-box" class="km-ts-box"></div>' +
      '<div class="km-actions">' +
        '<button type="button" id="km-submit" class="km-btn">' + escapeHTML(i18n.submitBtn) + '</button>' +
        '<span id="km-count" style="font-size:12px;color:var(--km-muted,#64748b);"></span>' +
      '</div>' +
      '<div id="km-status" class="km-msg"></div>' +
    '</div>' +
    '<div id="km-list" class="km-empty">' + escapeHTML(i18n.loading) + '</div>';

  var formBoxEl = container.querySelector('#komen-form-box');
  var tsBoxEl = container.querySelector('#komen-ts-box');
  var statusEl = container.querySelector('#km-status');

  // Auto-cleanup if host SPA removes #komen-thread from DOM
  var mountObserver = null;
  if (typeof MutationObserver === 'function' && container.parentNode) {
    mountObserver = new MutationObserver(function () {
      if (!document.body.contains(container)) {
        cleanup();
      }
    });
    mountObserver.observe(document.body, { childList: true, subtree: true });
  }

  function showStatus(msg, kind) {
    if (!statusEl || disposed) return;
    statusEl.className = 'km-msg' + (kind === 'ok' ? ' km-msg-ok' : kind === 'err' ? ' km-msg-err' : '');
    statusEl.textContent = msg;
  }

  function renderTurnstileWidget(done) {
    if (disposed || !tsBoxEl || !window.turnstile || typeof window.turnstile.render !== 'function') {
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
        appearance: 'interaction-only',
        callback: function (token) {
          if (!disposed) tsToken = token || '';
        },
        'expired-callback': function () {
          if (!disposed) tsToken = '';
        },
        'error-callback': function () {
          if (!disposed) {
            tsToken = '';
            showStatus(i18n.tsError, 'err');
          }
          return true;
        }
      });
      tsRendered = true;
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
    var queue = tsCallbacks.slice();
    tsCallbacks = [];
    for (var i = 0; i < queue.length; i++) {
      try { queue[i](ok); } catch (e) {}
    }
  }

  function ensureTurnstileLoaded(cb) {
    if (!shouldUseTurnstile() || disposed) {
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

    var existing = document.querySelector('script[src*="challenges.cloudflare.com/turnstile/"]');
    var onReady = function () {
      if (disposed) {
        flushTsCallbacks(false);
        return;
      }
      renderTurnstileWidget(function (ok) {
        flushTsCallbacks(ok);
      });
    };
    var onFail = function () {
      showStatus(i18n.tsError, 'err');
      flushTsCallbacks(false);
    };

    if (existing) {
      existing.addEventListener('load', onReady, { once: true });
      existing.addEventListener('error', onFail, { once: true });
      return;
    }

    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    s.async = true;
    s.defer = true;
    s.crossOrigin = 'anonymous';
    s.addEventListener('load', onReady, { once: true });
    s.addEventListener('error', onFail, { once: true });
    document.head.appendChild(s);
  }

  // Lazy-load Turnstile only when the user starts interacting with the comment form
  if (formBoxEl) {
    formBoxEl.addEventListener('focusin', function () {
      if (shouldUseTurnstile() && !tsRendered) {
        ensureTurnstileLoaded();
      }
    }, { once: true });
  }

  function emitCacheEvent(status) {
    try {
      window.dispatchEvent(new CustomEvent('komen:loaded', { detail: { cacheStatus: status, domain: domain, slug: slug } }));
    } catch (e) {}
  }

  function loadComments() {
    var url = API_BASE + '/api/comments?domain=' + encodeURIComponent(domain) + '&slug=' + encodeURIComponent(slug);
    fetch(url)
      .then(function (res) {
        var cacheStatus = res.headers.get('X-Cache-Status') || 'NONE';
        return res.json().then(function (data) {
          return { ok: res.ok, data: data, cacheStatus: cacheStatus };
        });
      })
      .then(function (result) {
        if (disposed) return;
        var listEl = container.querySelector('#km-list');
        var countEl = container.querySelector('#km-count');
        if (!listEl) return;

        if (!result.ok) {
          listEl.innerHTML = '<div class="km-msg km-msg-err">' + escapeHTML((result.data && result.data.error) || i18n.loadError) + '</div>';
          return;
        }

        emitCacheEvent(result.cacheStatus);
        var all = (result.data && result.data.comments) || [];
        if (countEl) {
          countEl.textContent = all.length + ' ' + (lang === 'en' ? (all.length === 1 ? 'comment' : 'comments') : 'komentar');
        }
        if (!all.length) {
          listEl.innerHTML = '<div class="km-empty">' + escapeHTML(i18n.empty) + '</div>';
          return;
        }

        var parents = all.filter(function (c) { return !c.parent_id; });
        var children = all.filter(function (c) { return !!c.parent_id; });

        listEl.innerHTML = parents.map(function (p) {
          var replies = children.filter(function (c) { return String(c.parent_id) === String(p.id); });
          var repliesHtml = replies.map(function (r) {
            return '<div class="km-child">' +
              '<div class="km-meta">' +
                '<span class="km-author">' + escapeHTML(r.author_name) + '</span>' +
                (r.is_admin ? '<span class="km-badge">' + escapeHTML(i18n.adminBadge) + '</span>' : '') +
                '<span>&bull; ' + escapeHTML(formatDate(r.created_at)) + '</span>' +
              '</div>' +
              '<div class="km-body">' + escapeHTML(r.content) + '</div>' +
            '</div>';
          }).join('');

          return '<div class="km-item">' +
            '<div class="km-meta">' +
              '<span class="km-author">' + escapeHTML(p.author_name) + '</span>' +
              (p.is_admin ? '<span class="km-badge">' + escapeHTML(i18n.adminBadge) + '</span>' : '') +
              '<span>&bull; ' + escapeHTML(formatDate(p.created_at)) + '</span>' +
            '</div>' +
            '<div class="km-body">' + escapeHTML(p.content) + '</div>' +
            '<button type="button" class="km-reply-link" data-id="' + escapeHTML(p.id) + '" data-name="' + escapeHTML(p.author_name) + '">' + escapeHTML(i18n.replyBtn) + '</button>' +
            repliesHtml +
          '</div>';
        }).join('');

        var buttons = listEl.querySelectorAll('.km-reply-link');
        for (var i = 0; i < buttons.length; i++) {
          (function (btn) {
            btn.onclick = function () {
              if (disposed) return;
              replyToId = btn.dataset.id;
              var targetEl = container.querySelector('#km-reply-target');
              var bannerEl = container.querySelector('#km-reply-indicator');
              if (targetEl) targetEl.textContent = btn.dataset.name || '';
              if (bannerEl) bannerEl.style.display = 'flex';
              if (shouldUseTurnstile() && !tsRendered) {
                ensureTurnstileLoaded();
              }
              if (formBoxEl && formBoxEl.scrollIntoView) {
                formBoxEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
              }
            };
          })(buttons[i]);
        }
      })
      .catch(function () {
        if (disposed) return;
        var listEl = container.querySelector('#km-list');
        if (listEl) listEl.innerHTML = '<div class="km-msg km-msg-err">' + escapeHTML(i18n.loadError) + '</div>';
      });
  }

  var cancelBtn = container.querySelector('#km-cancel-reply');
  if (cancelBtn) {
    cancelBtn.onclick = function () {
      replyToId = null;
      var bannerEl = container.querySelector('#km-reply-indicator');
      if (bannerEl) bannerEl.style.display = 'none';
    };
  }

  var submitBtn = container.querySelector('#km-submit');
  if (submitBtn) {
    submitBtn.onclick = function () {
      if (disposed) return;
      var nameEl = container.querySelector('#km-name');
      var emailEl = container.querySelector('#km-email');
      var contentEl = container.querySelector('#km-content');
      var hpEl = container.querySelector('#km-hp');

      var name = nameEl ? nameEl.value : '';
      var email = emailEl ? emailEl.value : '';
      var content = contentEl ? contentEl.value : '';
      var honeypot = hpEl ? hpEl.value : '';

      if (!name.trim() || !content.trim()) {
        showStatus(i18n.requiredError, 'err');
        return;
      }

      var sendComment = function () {
        if (disposed) return;
        submitBtn.disabled = true;
        showStatus(i18n.submitting, '');

        fetch(API_BASE + '/api/comments', {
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
            if (disposed) return;
            if (result.ok) {
              showStatus(result.data.message || 'Submitted.', 'ok');
              if (contentEl) contentEl.value = '';
              replyToId = null;
              var bannerEl = container.querySelector('#km-reply-indicator');
              if (bannerEl) bannerEl.style.display = 'none';
              tsToken = '';
              if (tsWidgetId !== null && window.turnstile && typeof window.turnstile.reset === 'function') {
                try { window.turnstile.reset(tsWidgetId); } catch (e) {}
              }
              try {
                window.dispatchEvent(new CustomEvent('komen:submitted', { detail: { domain: domain, slug: slug } }));
              } catch (e) {}
            } else {
              showStatus((result.data && result.data.error) || i18n.networkError, 'err');
            }
          })
          .catch(function () {
            showStatus(i18n.networkError, 'err');
          })
          .finally(function () {
            if (!disposed) submitBtn.disabled = false;
          });
      };

      if (shouldUseTurnstile() && !tsRendered) {
        submitBtn.disabled = true;
        showStatus(i18n.tsPending, '');
        ensureTurnstileLoaded(function (ok) {
          if (disposed) return;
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
  }

  loadComments();
})();
`;
}
