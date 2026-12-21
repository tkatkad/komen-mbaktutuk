export function getEmbedScript(apiBase: string, turnstileSiteKey: string): string {
  const safeBase = apiBase.replace(/\/+$/, '');
  const safeKey = turnstileSiteKey.replace(/['"\\]/g, '');

  return `(function () {
  var container = document.getElementById('komen-thread');
  if (!container) return;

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
      dateLocale: 'en-US'
    }
  }[lang];

  var siteKey = '${safeKey}';
  var tsToken = '';
  var replyToId = null;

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
      '#komen-thread { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 100%; color: #1e293b; line-height: 1.55; }',
      '#komen-thread .km-form { background: #f8fafc; padding: 16px; border-radius: 10px; border: 1px solid #e2e8f0; margin-bottom: 24px; }',
      '#komen-thread .km-row { display: flex; gap: 10px; margin-bottom: 10px; }',
      '#komen-thread .km-input, #komen-thread .km-textarea { width: 100%; padding: 9px 12px; border: 1px solid #cbd5e1; border-radius: 7px; font-size: 14px; box-sizing: border-box; background: #ffffff; color: #0f172a; font-family: inherit; }',
      '#komen-thread .km-input:focus, #komen-thread .km-textarea:focus { outline: none; border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.12); }',
      '#komen-thread .km-textarea { min-height: 88px; resize: vertical; margin-bottom: 10px; }',
      '#komen-thread .km-actions { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }',
      '#komen-thread .km-btn { background: #2563eb; color: #ffffff; border: none; padding: 8px 18px; border-radius: 7px; font-weight: 600; cursor: pointer; font-size: 14px; transition: background 0.15s ease; }',
      '#komen-thread .km-btn:hover { background: #1d4ed8; }',
      '#komen-thread .km-btn:disabled { opacity: 0.6; cursor: not-allowed; }',
      '#komen-thread .km-reply-banner { font-size: 13px; background: #eff6ff; color: #1d4ed8; padding: 7px 11px; border-radius: 6px; border: 1px solid #bfdbfe; margin-bottom: 10px; display: none; justify-content: space-between; align-items: center; }',
      '#komen-thread .km-cancel-btn { background: none; border: none; color: #1d4ed8; font-weight: 600; cursor: pointer; font-size: 12px; padding: 0; }',
      '#komen-thread .km-hp { position: absolute; left: -9999px; width: 1px; height: 1px; opacity: 0; pointer-events: none; }',
      '#komen-thread .km-item { border-bottom: 1px solid #f1f5f9; padding: 14px 0; }',
      '#komen-thread .km-item:last-child { border-bottom: none; }',
      '#komen-thread .km-child { margin-left: 26px; padding-left: 14px; border-left: 2px solid #e2e8f0; margin-top: 12px; }',
      '#komen-thread .km-meta { font-size: 13px; color: #64748b; margin-bottom: 4px; display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }',
      '#komen-thread .km-author { font-weight: 700; color: #0f172a; }',
      '#komen-thread .km-badge { background: #dbeafe; color: #1e40af; font-size: 11px; padding: 1px 7px; border-radius: 999px; font-weight: 600; }',
      '#komen-thread .km-body { font-size: 14px; color: #1e293b; white-space: pre-wrap; word-break: break-word; }',
      '#komen-thread .km-reply-link { font-size: 12px; color: #2563eb; background: none; border: none; padding: 0; cursor: pointer; margin-top: 6px; font-weight: 600; }',
      '#komen-thread .km-reply-link:hover { text-decoration: underline; }',
      '#komen-thread .km-msg { font-size: 13px; margin-top: 8px; }',
      '#komen-thread .km-msg-ok { color: #047857; }',
      '#komen-thread .km-msg-err { color: #dc2626; }',
      '#komen-thread .km-empty { font-size: 14px; color: #64748b; padding: 14px 0; }',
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
      '<div id="komen-ts-box"></div>' +
      '<div class="km-actions">' +
        '<button type="button" id="km-submit" class="km-btn">' + escapeHTML(i18n.submitBtn) + '</button>' +
        '<span id="km-count" style="font-size:12px;color:#64748b;"></span>' +
      '</div>' +
      '<div id="km-status" class="km-msg"></div>' +
    '</div>' +
    '<div id="km-list" class="km-empty">' + escapeHTML(i18n.loading) + '</div>';

  if (siteKey && !window.turnstile) {
    var s = document.createElement('script');
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    s.async = true;
    s.onload = function () {
      if (window.turnstile) {
        window.turnstile.render('#komen-ts-box', {
          sitekey: siteKey,
          size: 'flexible',
          appearance: 'interaction-only',
          callback: function (token) { tsToken = token; }
        });
      }
    };
    document.head.appendChild(s);
  } else if (siteKey && window.turnstile) {
    window.turnstile.render('#komen-ts-box', {
      sitekey: siteKey,
      size: 'flexible',
      appearance: 'interaction-only',
      callback: function (token) { tsToken = token; }
    });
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
        var listEl = document.getElementById('km-list');
        var countEl = document.getElementById('km-count');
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
              replyToId = btn.dataset.id;
              var targetEl = document.getElementById('km-reply-target');
              var bannerEl = document.getElementById('km-reply-indicator');
              var boxEl = document.getElementById('komen-form-box');
              if (targetEl) targetEl.textContent = btn.dataset.name || '';
              if (bannerEl) bannerEl.style.display = 'flex';
              if (boxEl && boxEl.scrollIntoView) boxEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            };
          })(buttons[i]);
        }
      })
      .catch(function () {
        var listEl = document.getElementById('km-list');
        if (listEl) listEl.innerHTML = '<div class="km-msg km-msg-err">' + escapeHTML(i18n.loadError) + '</div>';
      });
  }

  var cancelBtn = document.getElementById('km-cancel-reply');
  if (cancelBtn) {
    cancelBtn.onclick = function () {
      replyToId = null;
      var bannerEl = document.getElementById('km-reply-indicator');
      if (bannerEl) bannerEl.style.display = 'none';
    };
  }

  var submitBtn = document.getElementById('km-submit');
  if (submitBtn) {
    submitBtn.onclick = function () {
      var statusEl = document.getElementById('km-status');
      var nameEl = document.getElementById('km-name');
      var emailEl = document.getElementById('km-email');
      var contentEl = document.getElementById('km-content');
      var hpEl = document.getElementById('km-hp');

      var name = nameEl ? nameEl.value : '';
      var email = emailEl ? emailEl.value : '';
      var content = contentEl ? contentEl.value : '';
      var honeypot = hpEl ? hpEl.value : '';

      if (!name.trim() || !content.trim()) {
        if (statusEl) {
          statusEl.className = 'km-msg km-msg-err';
          statusEl.textContent = i18n.requiredError;
        }
        return;
      }

      submitBtn.disabled = true;
      if (statusEl) {
        statusEl.className = 'km-msg';
        statusEl.textContent = i18n.submitting;
      }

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
          if (result.ok) {
            if (statusEl) {
              statusEl.className = 'km-msg km-msg-ok';
              statusEl.textContent = result.data.message || 'Submitted.';
            }
            if (contentEl) contentEl.value = '';
            replyToId = null;
            var bannerEl = document.getElementById('km-reply-indicator');
            if (bannerEl) bannerEl.style.display = 'none';
            if (window.turnstile && window.turnstile.reset) window.turnstile.reset();
            try {
              window.dispatchEvent(new CustomEvent('komen:submitted', { detail: { domain: domain, slug: slug } }));
            } catch (e) {}
          } else {
            if (statusEl) {
              statusEl.className = 'km-msg km-msg-err';
              statusEl.textContent = (result.data && result.data.error) || i18n.networkError;
            }
          }
        })
        .catch(function () {
          if (statusEl) {
            statusEl.className = 'km-msg km-msg-err';
            statusEl.textContent = i18n.networkError;
          }
        })
        .finally(function () {
          submitBtn.disabled = false;
        });
    };
  }

  loadComments();
})();
`;
}
