import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let cachedMinifiedTemplate: string | null = null;

function getRawEmbedScriptTemplate(): string {
  return `(function () {
  if (typeof window.__komenCleanup === 'function') {
    try { window.__komenCleanup(); } catch (e) {}
  }

  var d = document;
  var enc = encodeURIComponent;
  var gid = function (id) { return d.getElementById(id); };
  var ce = function (tag) { return d.createElement(tag); };
  var container = gid('komen-thread');
  if (!container) return;

  var ds = container.dataset;
  var API_BASE = '__KOMEN_API_BASE__';
  var domain = (ds.domain || location.hostname || 'localhost').trim().toLowerCase();
  var slug = (ds.slug || location.pathname || '/').trim();
  var rawLang = (ds.lang || d.documentElement.lang || 'id').toLowerCase();
  var lang = rawLang.indexOf('en') === 0 ? 'en' : 'id';
  var theme = (ds.theme || 'light').toLowerCase();
  var forceTurnstile = ds.turnstile === 'force';
  var enableJsonLd = ds.jsonld !== 'off';
  var schemaMode = (ds.schema || 'comment').toLowerCase();
  var rawPerPage = parseInt(ds.perPage || '10', 10);
  var perPage = isNaN(rawPerPage) ? 10 : Math.min(50, Math.max(1, rawPerPage));

  var initialPage = 1;
  try {
    var qp = parseInt(new URLSearchParams(location.search || '').get('komen_page') || '1', 10);
    if (!isNaN(qp) && qp > 0) initialPage = qp;
  } catch (e) {}

  var JSONLD_ID = 'komen-jsonld';
  var LINK_PREV_ID = 'komen-link-prev';
  var LINK_NEXT_ID = 'komen-link-next';
  var NAV_ID = 'komen-pagination-nav';
  var CREDIT_ID = 'komen-pagination-credit';
  var BASE_STYLE_ID = 'komen-base-style';
  var STYLE_ID = 'komen-pagination-style';

  var params = [
    'domain=' + enc(domain),
    'slug=' + enc(slug),
    'lang=' + enc(lang),
    'theme=' + enc(theme),
    'page=' + enc(initialPage),
    'limit=' + enc(perPage)
  ];
  if (forceTurnstile) params.push('turnstile=force');
  if (ds.tipUrl && /^https?:\\/\\//i.test(ds.tipUrl.trim())) {
    params.push('tipUrl=' + enc(ds.tipUrl.trim()));
    if (ds.tipLabel) params.push('tipLabel=' + enc(ds.tipLabel.trim().slice(0, 40)));
  }

  ['bg', 'surface', 'text', 'body', 'muted', 'border', 'accent', 'accentHover'].forEach(function (k) {
    if (ds[k]) params.push(k + '=' + enc(ds[k]));
  });

  if (!gid(BASE_STYLE_ID)) {
    var baseStyle = ce('style');
    baseStyle.id = BASE_STYLE_ID;
    baseStyle.textContent =
      '#komen-thread{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;align-self:stretch;}' +
      '#komen-thread>iframe{display:block;width:100%;max-width:100%;min-width:0;border:0;box-sizing:border-box;min-height:220px;background:transparent;overflow:hidden;}';
    d.head.appendChild(baseStyle);
  }

  var hasCommentHash = /^#komen-[a-zA-Z0-9_]+/.test(location.hash || '');
  var iframe = ce('iframe');
  iframe.src = API_BASE + '/embed?' + params.join('&');
  iframe.title = lang === 'en' ? 'Comments' : 'Komentar';
  iframe.setAttribute('scrolling', 'no');
  iframe.setAttribute('allowtransparency', 'true');
  iframe.setAttribute('loading', hasCommentHash ? 'eager' : 'lazy');
  iframe.style.display = 'block';
  iframe.style.width = '100%';
  iframe.style.maxWidth = '100%';
  iframe.style.minWidth = '0';
  iframe.style.border = '0';
  iframe.style.height = '260px';

  container.innerHTML = '';
  container.appendChild(iframe);

  var expectedOrigin = API_BASE;
  try { expectedOrigin = new URL(API_BASE).origin; } catch (e) {}

  function postHost(msg) {
    if (!iframe || !iframe.contentWindow) return;
    try {
      msg.source = 'komen-host';
      iframe.contentWindow.postMessage(msg, expectedOrigin);
    } catch (e) {}
  }

  var iframeLoaded = false;
  var pendingPrefillTag = '';

  function sendPrefillTag(tag) {
    var clean = String(tag || '').trim();
    if (!clean) return;
    if (iframeLoaded) {
      postHost({ type: 'prefill-tag', tag: clean });
    } else {
      pendingPrefillTag = clean;
    }
  }

  function sendHostContext(shouldScroll) {
    postHost({
      type: 'host-context',
      baseUrl: location.origin + location.pathname,
      pageTitle: d.title || '',
      hash: location.hash || '',
      scroll: !!shouldScroll
    });
    if (pendingPrefillTag) {
      postHost({ type: 'prefill-tag', tag: pendingPrefillTag });
      pendingPrefillTag = '';
    }
  }

  window.__komenPrefill = sendPrefillTag;

  iframe.addEventListener('load', function () {
    iframeLoaded = true;
    sendHostContext(hasCommentHash);
  });

  function toIsoDate(raw) {
    if (!raw) return '';
    var s = String(raw);
    return /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
  }

  function isDarkActive() {
    return theme === 'dark' || (theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }

  function ensurePaginationStyle() {
    if (gid(STYLE_ID)) return;
    var dark = isDarkActive();
    var col = function (k, a, b) { return ds[k] || (dark ? a : b); };
    var accent = col('accent', '#3b82f6', '#2563eb'),
      border = col('border', '#334155', '#e2e8f0'),
      text = col('text', '#f1f5f9', '#0f172a'),
      muted = col('muted', '#94a3b8', '#64748b'),
      bg = col('bg', '#0f172a', '#ffffff');

    var n = '#' + NAV_ID, c = '#' + CREDIT_ID, ff = 'font-family:system-ui,sans-serif;';
    var style = ce('style');
    style.id = STYLE_ID;
    style.textContent =
      n + '{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin-top:14px;padding-top:12px;border-top:1px solid ' + border + ';' + ff + 'font-size:13px;}' +
      n + ' a,' + n + ' span.km-pg-cur,' + n + ' span.km-pg-gap{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:32px;padding:0 10px;border-radius:7px;text-decoration:none;font-weight:500;box-sizing:border-box;line-height:1;}' +
      n + ' a{color:' + text + ';background:' + bg + ';border:1px solid ' + border + ';transition:border-color .15s,color .15s;}' +
      n + ' a:hover{border-color:' + accent + ';color:' + accent + ';}' +
      n + ' span.km-pg-cur{background:' + accent + ';color:#fff;border:1px solid ' + accent + ';font-weight:700;}' +
      n + ' span.km-pg-gap{color:' + muted + ';border:1px solid transparent;min-width:20px;padding:0 4px;}' +
      c + '{text-align:center;margin-top:8px;' + ff + 'font-size:12px;color:' + muted + ';}' +
      c + ' a{color:' + muted + ';text-decoration:none;font-weight:500;}' +
      c + ' a:hover{color:' + accent + ';text-decoration:underline;}';
    d.head.appendChild(style);
  }

  function buildPageHref(pageNum, includeHash) {
    var u = new URL(location.href);
    if (pageNum <= 1) u.searchParams.delete('komen_page');
    else u.searchParams.set('komen_page', String(pageNum));
    u.hash = includeHash ? 'komen-thread' : '';
    return u.toString();
  }

  function removeElById(id) {
    var el = gid(id);
    if (el) el.remove();
  }

  function setHeadLink(id, rel, href) {
    if (!href) { removeElById(id); return; }
    var el = gid(id);
    if (!el) {
      el = ce('link');
      el.id = id;
      el.rel = rel;
      d.head.appendChild(el);
    }
    el.href = href;
  }

  function updateHeadPaginationLinks(p) {
    if (!p || p.totalPages <= 1) {
      removeElById(LINK_PREV_ID);
      removeElById(LINK_NEXT_ID);
      return;
    }
    setHeadLink(LINK_PREV_ID, 'prev', p.hasPrev ? buildPageHref(Math.min(p.page - 1, p.totalPages), false) : '');
    setHeadLink(LINK_NEXT_ID, 'next', p.hasNext ? buildPageHref(p.page + 1, false) : '');
  }

  function navigateToPage(targetPage) {
    if (!targetPage || targetPage < 1) return;
    try { history.replaceState(null, '', buildPageHref(targetPage, true)); } catch (e) {}
    postHost({ type: 'set-page', page: targetPage });
    try {
      if (container.getBoundingClientRect().top < 0 && container.scrollIntoView) {
        container.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch (e) {}
  }

  function buildPageNumbers(current, total) {
    var pages = [];
    if (total <= 7) {
      for (var i = 1; i <= total; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    var start = Math.max(2, current - 1);
    var end = Math.min(total - 1, current + 1);
    if (start > 2) pages.push('...');
    for (var j = start; j <= end; j++) pages.push(j);
    if (end < total - 1) pages.push('...');
    pages.push(total);
    return pages;
  }

  function renderPaginationCredit(pagination) {
    var credit = gid(CREDIT_ID);
    if (!(pagination && pagination.totalPages > 2 && pagination.page >= 1 && (pagination.page % 2 === 1))) {
      if (credit) credit.remove();
      return;
    }
    if (!credit) {
      credit = ce('div');
      credit.id = CREDIT_ID;
      credit.innerHTML = (lang === 'en' ? 'Powered by ' : 'Komentar oleh ') + '<a href="https://komen.web.id" target="_blank">komen.web.id</a>';
      container.appendChild(credit);
    } else if (credit.parentNode !== container) {
      container.appendChild(credit);
    }
  }

  function renderPaginationNav(pagination) {
    var nav = gid(NAV_ID);
    if (!pagination || pagination.totalPages <= 1) {
      if (nav) nav.remove();
      renderPaginationCredit(null);
      return;
    }

    ensurePaginationStyle();
    if (!nav) {
      nav = ce('nav');
      nav.id = NAV_ID;
      nav.setAttribute('aria-label', lang === 'en' ? 'Comment pagination' : 'Paginasi komentar');
      container.appendChild(nav);
    } else if (nav.parentNode !== container) {
      container.appendChild(nav);
    }
    nav.innerHTML = '';

    var makeLink = function (pageNum, label, rel) {
      var a = ce('a');
      a.href = buildPageHref(pageNum, true);
      a.textContent = label;
      if (rel) a.rel = rel;
      a.addEventListener('click', function (e) {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
          e.preventDefault();
          navigateToPage(pageNum);
        }
      });
      return a;
    };

    if (pagination.hasPrev) {
      nav.appendChild(makeLink(Math.min(pagination.page - 1, pagination.totalPages), lang === 'en' ? '\u2190 Prev' : '\u2190 Sebelumnya', 'prev'));
    }

    var mkSpan = function (cls, txt, attr, val) {
      var s = ce('span');
      s.className = cls;
      s.textContent = txt;
      s.setAttribute(attr, val);
      return s;
    };

    var seq = buildPageNumbers(pagination.page, pagination.totalPages);
    for (var i = 0; i < seq.length; i++) {
      var item = seq[i];
      if (item === '...') {
        nav.appendChild(mkSpan('km-pg-gap', '\u2026', 'aria-hidden', 'true'));
      } else if (item === pagination.page) {
        nav.appendChild(mkSpan('km-pg-cur', String(item), 'aria-current', 'page'));
      } else {
        nav.appendChild(makeLink(item, String(item), item === pagination.page - 1 ? 'prev' : (item === pagination.page + 1 ? 'next' : '')));
      }
    }

    if (pagination.hasNext) {
      nav.appendChild(makeLink(pagination.page + 1, lang === 'en' ? 'Next \u2192' : 'Berikutnya \u2192', 'next'));
    }

    renderPaginationCredit(pagination);
  }

  function updateJsonLd(comments, pagination) {
    if (!enableJsonLd) return;
    if (!Array.isArray(comments) || !comments.length) {
      removeElById(JSONLD_ID);
      return;
    }

    var basePageUrl = (location.href || '').split('#')[0].split('?')[0];
    var pPage = (pagination && pagination.page) || 1;
    var collectionUrl = pPage > 1 ? basePageUrl + '?komen_page=' + pPage : basePageUrl;
    var parents = comments.filter(function (c) { return !c.parent_id; });
    var children = comments.filter(function (c) { return !!c.parent_id; });
    var totalRoots = (pagination && typeof pagination.totalRoots === 'number') ? pagination.totalRoots : parents.length;

    var toComment = function (c) {
      var u = basePageUrl + '#komen-' + c.id;
      return {
        '@type': 'Comment',
        '@id': u,
        'url': u,
        'text': String(c.content || ''),
        'datePublished': toIsoDate(c.created_at),
        'author': { '@type': 'Person', 'name': String(c.author_name || (c.is_admin ? 'Admin' : 'Guest')) }
      };
    };

    var graph;
    if (schemaMode === 'qa') {
      graph = [{
        '@type': 'QAPage',
        '@id': collectionUrl + '#komen-qa',
        'url': collectionUrl,
        'mainEntity': {
          '@type': 'Question',
          'name': d.title || domain,
          'text': parents[0] ? String(parents[0].content || '') : (d.title || slug),
          'answerCount': children.length || parents.length,
          'dateCreated': toIsoDate((parents[0] || comments[0]).created_at),
          'author': { '@type': 'Person', 'name': String((parents[0] || comments[0]).author_name || 'Guest') },
          'suggestedAnswer': (children.length ? children : parents).slice(0, 8).map(function (c) {
            return {
              '@type': 'Answer',
              'text': String(c.content || ''),
              'dateCreated': toIsoDate(c.created_at),
              'url': basePageUrl + '#komen-' + c.id,
              'upvoteCount': Math.max(0, Number(c.likes_count) || 0),
              'author': { '@type': 'Person', 'name': String(c.author_name || (c.is_admin ? 'Admin' : 'Guest')) }
            };
          })
        }
      }];
    } else {
      graph = [{
        '@type': 'CollectionPage',
        '@id': collectionUrl + '#komen-page',
        'url': collectionUrl,
        'numberOfItems': totalRoots,
        'mainEntityOfPage': basePageUrl
      }];

      for (var i = 0; i < parents.length; i++) {
        var p = parents[i];
        var node = toComment(p);
        node.about = { '@type': 'WebPage', '@id': basePageUrl };
        var replies = children.filter(function (r) { return String(r.parent_id) === String(p.id); });
        if (replies.length) node.comment = replies.map(toComment);
        graph.push(node);
      }
    }

    var el = gid(JSONLD_ID);
    if (!el) {
      el = ce('script');
      el.id = JSONLD_ID;
      el.type = 'application/ld+json';
      d.head.appendChild(el);
    }
    el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\\\u003c');
  }

  function emit(name, detail) {
    try { window.dispatchEvent(new CustomEvent(name, { detail: detail })); } catch (e) {}
  }

  function onMessage(event) {
    if (!event || !event.data || event.data.source !== 'komen-embed') return;
    if (event.origin !== expectedOrigin) return;
    if (event.source !== iframe.contentWindow) return;

    var data = event.data;
    if (data.type === 'resize' && typeof data.height === 'number' && data.height > 0) {
      iframe.style.height = Math.max(180, Math.ceil(data.height)) + 'px';
    } else if (data.type === 'scroll-to-comment' && typeof data.top === 'number') {
      try {
        var rect = iframe.getBoundingClientRect();
        scrollTo({ top: Math.max(0, Math.round((scrollY || 0) + rect.top + data.top - (innerHeight / 2) + ((data.height || 80) / 2))), behavior: 'smooth' });
      } catch (e) {}
    } else if (data.type === 'loaded') {
      sendHostContext(hasCommentHash);
      hasCommentHash = false;
      if (Array.isArray(data.comments)) {
        updateJsonLd(data.comments, data.pagination);
      }
      updateHeadPaginationLinks(data.pagination);
      renderPaginationNav(data.pagination);
      emit('komen:loaded', {
        cacheStatus: data.cacheStatus,
        domain: data.domain,
        slug: data.slug,
        pagination: data.pagination
      });
    } else if (data.type === 'submitted') {
      emit('komen:submitted', { domain: data.domain, slug: data.slug });
    }
  }

  function onHashChange() {
    if (/^#komen-[a-zA-Z0-9_]+/.test(window.location.hash || '')) {
      sendHostContext(true);
    }
  }

  var evs = [['message', onMessage], ['hashchange', onHashChange]];
  evs.forEach(function (e) { window.addEventListener(e[0], e[1]); });

  var mountObserver = null;
  function cleanup() {
    evs.forEach(function (e) { window.removeEventListener(e[0], e[1]); });
    if (mountObserver) {
      try { mountObserver.disconnect(); } catch (e) {}
      mountObserver = null;
    }
    if (window.__komenPrefill === sendPrefillTag) {
      try { delete window.__komenPrefill; } catch (e) { window.__komenPrefill = undefined; }
    }
    [JSONLD_ID, LINK_PREV_ID, LINK_NEXT_ID, NAV_ID, CREDIT_ID, BASE_STYLE_ID, STYLE_ID].forEach(removeElById);
  }
  window.__komenCleanup = cleanup;

  if (typeof MutationObserver === 'function' && container.parentNode) {
    mountObserver = new MutationObserver(function () {
      if (!d.body.contains(container)) cleanup();
    });
    mountObserver.observe(d.body, { childList: true, subtree: true });
  }
})();
`;
}

function getMinifiedEmbedScriptTemplate(): string {
  if (cachedMinifiedTemplate !== null) return cachedMinifiedTemplate;
  const raw = getRawEmbedScriptTemplate();
  try {
    const esbuild = require('esbuild') as {
      transformSync: (code: string, options: Record<string, unknown>) => { code: string };
    };
    const result = esbuild.transformSync(raw, {
      minify: true,
      target: 'es2015',
      loader: 'js',
      legalComments: 'none',
    });
    cachedMinifiedTemplate = result.code.trim();
  } catch {
    cachedMinifiedTemplate = raw;
  }
  return cachedMinifiedTemplate;
}

export function getEmbedScript(apiBase: string): string {
  const safeBase = String(apiBase || '')
    .replace(/\/+$/, '')
    .replace(/['"\\<>\n\r]/g, '');
  return getMinifiedEmbedScriptTemplate().replace('__KOMEN_API_BASE__', safeBase);
}

let cachedMinifiedRecentTemplate: string | null = null;

function getRawRecentWidgetTemplate(): string {
  return `(function () {
  var d = document;
  var el = d.getElementById('komen-recent');
  if (!el) return;
  var ds = el.dataset;
  var API_BASE = '__KOMEN_API_BASE__';
  var domain = (ds.domain || location.hostname || '').trim().toLowerCase();
  if (!domain || domain.length > 253 || !/^[a-z0-9.-]+$/.test(domain)) return;
  var limit = Math.min(10, Math.max(1, parseInt(ds.limit || '5', 10) || 5));
  var rawLang = (ds.lang || d.documentElement.lang || 'id').toLowerCase();
  var lang = rawLang.indexOf('en') === 0 ? 'en' : 'id';
  var theme = (ds.theme || 'light').toLowerCase();
  var dark = theme === 'dark' || (theme === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);

  var sid = 'komen-recent-style';
  if (!d.getElementById(sid)) {
    var st = d.createElement('style');
    st.id = sid;
    var bg = dark ? '#0f172a' : '#ffffff';
    var bd = dark ? '#334155' : '#e2e8f0';
    var tx = dark ? '#f1f5f9' : '#0f172a';
    var mu = dark ? '#94a3b8' : '#64748b';
    var ac = dark ? '#3b82f6' : '#2563eb';
    st.textContent =
      '#komen-recent{font-family:system-ui,sans-serif;color:' + tx + ';background:' + bg + ';border:1px solid ' + bd + ';border-radius:10px;padding:14px;box-sizing:border-box;}' +
      '#komen-recent .kmr-h{font-size:13px;font-weight:700;margin:0 0 10px;color:' + tx + ';}' +
      '#komen-recent .kmr-ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;}' +
      '#komen-recent .kmr-li{border-top:1px solid ' + bd + ';padding-top:9px;font-size:13px;line-height:1.45;}' +
      '#komen-recent .kmr-li:first-child{border-top:0;padding-top:0;}' +
      '#komen-recent .kmr-a{display:block;color:' + tx + ';text-decoration:none;}' +
      '#komen-recent .kmr-a:hover .kmr-slug{color:' + ac + ';text-decoration:underline;}' +
      '#komen-recent .kmr-meta{font-size:12px;color:' + mu + ';margin-bottom:2px;}' +
      '#komen-recent .kmr-meta strong{color:' + tx + ';}' +
      '#komen-recent .kmr-txt{margin:0;color:' + tx + ';opacity:.9;}' +
      '#komen-recent .kmr-slug{font-size:11.5px;color:' + mu + ';margin-top:2px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}' +
      '#komen-recent .kmr-f{margin-top:10px;padding-top:8px;border-top:1px solid ' + bd + ';font-size:11px;color:' + mu + ';text-align:right;}' +
      '#komen-recent .kmr-f a{color:' + mu + ';text-decoration:none;}' +
      '#komen-recent .kmr-f a:hover{color:' + ac + ';text-decoration:underline;}';
    d.head.appendChild(st);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
    });
  }

  fetch(API_BASE + '/api/recent?domain=' + encodeURIComponent(domain) + '&limit=' + limit)
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var items = (data && data.comments) || [];
      var title = lang === 'en' ? 'Recent Comments' : 'Komentar Terbaru';
      if (!items.length) {
        el.innerHTML = '<p class="kmr-h">' + title + '</p><p class="kmr-meta">' + (lang === 'en' ? 'No comments yet.' : 'Belum ada komentar.') + '</p>';
        return;
      }
      var list = items.map(function (it) {
        var rawSlug = String(it.page_slug || '/').replace(/[\\r\\n\\t]+/g, '').trim() || '/';
        var slug = '/' + rawSlug.replace(/^\\/+/, '');
        var href = (location.hostname === domain ? '' : 'https://' + domain) + slug + '#komen-' + it.id;
        var txt = String(it.content || '').replace(/\\s+/g, ' ').trim();
        if (txt.length > 95) txt = txt.slice(0, 92) + '...';
        return '<li class="kmr-li"><a class="kmr-a" href="' + esc(href) + '">' +
          '<div class="kmr-meta"><strong>' + esc(it.author_name || 'Guest') + '</strong></div>' +
          '<p class="kmr-txt">' + esc(txt) + '</p>' +
          '<span class="kmr-slug">' + esc(slug) + '</span>' +
        '</a></li>';
      }).join('');
      el.innerHTML = '<p class="kmr-h">' + title + '</p><ul class="kmr-ul">' + list + '</ul>' +
        '<div class="kmr-f"><a href="https://komen.web.id" target="_blank" rel="noopener">komen.web.id</a></div>';
    })
    .catch(function () {});
})();`;
}

export function getRecentWidgetScript(apiBase: string): string {
  if (cachedMinifiedRecentTemplate === null) {
    const raw = getRawRecentWidgetTemplate();
    try {
      const esbuild = require('esbuild') as {
        transformSync: (code: string, options: Record<string, unknown>) => { code: string };
      };
      cachedMinifiedRecentTemplate = esbuild.transformSync(raw, {
        minify: true,
        target: 'es2015',
        loader: 'js',
        legalComments: 'none',
      }).code.trim();
    } catch {
      cachedMinifiedRecentTemplate = raw;
    }
  }
  const safeBase = String(apiBase || '')
    .replace(/\/+$/, '')
    .replace(/['"\\<>\n\r]/g, '');
  return cachedMinifiedRecentTemplate.replace('__KOMEN_API_BASE__', safeBase);
}
