import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let cachedMinifiedTemplate: string | null = null;

function getRawEmbedScriptTemplate(): string {
  return `(function () {
  if (typeof window.__komenCleanup === 'function') {
    try { window.__komenCleanup(); } catch (e) {}
  }

  var container = document.getElementById('komen-thread');
  if (!container) return;

  var API_BASE = '__KOMEN_API_BASE__';
  var domain = (container.dataset.domain || window.location.hostname || 'localhost').trim().toLowerCase();
  var slug = (container.dataset.slug || window.location.pathname || '/').trim();
  var rawLang = (container.dataset.lang || document.documentElement.lang || 'id').toLowerCase();
  var lang = rawLang.indexOf('en') === 0 ? 'en' : 'id';
  var theme = (container.dataset.theme || 'light').toLowerCase();
  var forceTurnstile = container.dataset.turnstile === 'force';
  var enableJsonLd = container.dataset.jsonld !== 'off';
  var rawPerPage = parseInt(container.dataset.perPage || '10', 10);
  var perPage = isNaN(rawPerPage) ? 10 : Math.min(50, Math.max(1, rawPerPage));

  var initialPage = 1;
  try {
    var hostParams = new URLSearchParams(window.location.search || '');
    var qp = parseInt(hostParams.get('komen_page') || '1', 10);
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
    'domain=' + encodeURIComponent(domain),
    'slug=' + encodeURIComponent(slug),
    'lang=' + encodeURIComponent(lang),
    'theme=' + encodeURIComponent(theme),
    'page=' + encodeURIComponent(initialPage),
    'limit=' + encodeURIComponent(perPage)
  ];
  if (forceTurnstile) params.push('turnstile=force');

  var colorMap = [
    ['bg', container.dataset.bg],
    ['surface', container.dataset.surface],
    ['text', container.dataset.text],
    ['body', container.dataset.body],
    ['muted', container.dataset.muted],
    ['border', container.dataset.border],
    ['accent', container.dataset.accent],
    ['accentHover', container.dataset.accentHover]
  ];
  for (var i = 0; i < colorMap.length; i++) {
    if (colorMap[i][1]) {
      params.push(colorMap[i][0] + '=' + encodeURIComponent(colorMap[i][1]));
    }
  }

  if (!document.getElementById(BASE_STYLE_ID)) {
    var baseStyle = document.createElement('style');
    baseStyle.id = BASE_STYLE_ID;
    baseStyle.textContent =
      '#komen-thread{display:block;width:100%;max-width:100%;min-width:0;box-sizing:border-box;align-self:stretch;}' +
      '#komen-thread>iframe{display:block;width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box;}';
    document.head.appendChild(baseStyle);
  }
  if (!container.style.display) container.style.display = 'block';
  if (!container.style.width) container.style.width = '100%';
  if (!container.style.maxWidth) container.style.maxWidth = '100%';
  container.style.minWidth = '0';
  container.style.boxSizing = 'border-box';
  if (!container.style.alignSelf) container.style.alignSelf = 'stretch';

  var hasCommentHash = /^#komen-[a-zA-Z0-9_]+/.test(window.location.hash || '');
  var iframe = document.createElement('iframe');
  iframe.src = API_BASE + '/embed?' + params.join('&');
  iframe.title = lang === 'en' ? 'Comments' : 'Komentar';
  iframe.setAttribute('width', '100%');
  iframe.setAttribute('scrolling', 'no');
  iframe.setAttribute('allowtransparency', 'true');
  iframe.setAttribute('loading', hasCommentHash ? 'eager' : 'lazy');
  iframe.style.width = '100%';
  iframe.style.minWidth = '0';
  iframe.style.maxWidth = '100%';
  iframe.style.boxSizing = 'border-box';
  iframe.style.border = '0';
  iframe.style.display = 'block';
  iframe.style.minHeight = '220px';
  iframe.style.height = '260px';
  iframe.style.background = 'transparent';
  iframe.style.overflow = 'hidden';

  container.innerHTML = '';
  container.appendChild(iframe);

  var expectedOrigin = API_BASE;
  try { expectedOrigin = new URL(API_BASE).origin; } catch (e) {}

  function sendHostContext(shouldScroll) {
    if (!iframe || !iframe.contentWindow) return;
    try {
      var fw = Math.round((iframe.getBoundingClientRect && iframe.getBoundingClientRect().width) || container.clientWidth || 0);
      iframe.contentWindow.postMessage({
        source: 'komen-host',
        type: 'host-context',
        baseUrl: window.location.origin + window.location.pathname,
        pageTitle: document.title || '',
        hash: window.location.hash || '',
        scroll: !!shouldScroll,
        frameWidth: fw
      }, expectedOrigin);
    } catch (e) {}
  }

  iframe.addEventListener('load', function () {
    sendHostContext(hasCommentHash);
  });

  function toIsoDate(raw) {
    if (!raw) return '';
    var s = String(raw);
    return /Z$|[+-]\\d{2}:\\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
  }

  function isDarkActive() {
    if (theme === 'dark') return true;
    if (theme === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    return false;
  }

  function ensurePaginationStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var dark = isDarkActive();
    var accent = container.dataset.accent || (dark ? '#3b82f6' : '#2563eb');
    var border = container.dataset.border || (dark ? '#334155' : '#e2e8f0');
    var text = container.dataset.text || (dark ? '#f1f5f9' : '#0f172a');
    var muted = container.dataset.muted || (dark ? '#94a3b8' : '#64748b');
    var bg = container.dataset.bg || (dark ? '#0f172a' : '#ffffff');

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '#' + NAV_ID + '{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin-top:14px;padding-top:12px;border-top:1px solid ' + border + ';font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:13px;}' +
      '#' + NAV_ID + ' a,#' + NAV_ID + ' span.km-pg-cur,#' + NAV_ID + ' span.km-pg-gap{display:inline-flex;align-items:center;justify-content:center;min-width:32px;height:32px;padding:0 10px;border-radius:7px;text-decoration:none;font-weight:500;box-sizing:border-box;line-height:1;}' +
      '#' + NAV_ID + ' a{color:' + text + ';background:' + bg + ';border:1px solid ' + border + ';transition:border-color .15s,color .15s;}' +
      '#' + NAV_ID + ' a:hover{border-color:' + accent + ';color:' + accent + ';}' +
      '#' + NAV_ID + ' span.km-pg-cur{background:' + accent + ';color:#fff;border:1px solid ' + accent + ';font-weight:700;}' +
      '#' + NAV_ID + ' span.km-pg-gap{color:' + muted + ';border:1px solid transparent;min-width:20px;padding:0 4px;}' +
      '#' + CREDIT_ID + '{text-align:center;margin-top:8px;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;font-size:12px;color:' + muted + ';}' +
      '#' + CREDIT_ID + ' a{color:' + muted + ';text-decoration:none;font-weight:500;}' +
      '#' + CREDIT_ID + ' a:hover{color:' + accent + ';text-decoration:underline;}';
    document.head.appendChild(style);
  }

  function buildPageHref(pageNum, includeHash) {
    try {
      var u = new URL(window.location.href);
      if (pageNum <= 1) {
        u.searchParams.delete('komen_page');
      } else {
        u.searchParams.set('komen_page', String(pageNum));
      }
      u.hash = includeHash ? 'komen-thread' : '';
      return u.toString();
    } catch (e) {
      var base = (window.location.pathname || '/');
      var q = pageNum > 1 ? '?komen_page=' + pageNum : '';
      return base + q + (includeHash ? '#komen-thread' : '');
    }
  }

  function removeElById(id) {
    var el = document.getElementById(id);
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function removeJsonLd() {
    removeElById(JSONLD_ID);
  }

  function setHeadLink(id, rel, href) {
    if (!href) {
      removeElById(id);
      return;
    }
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('link');
      el.id = id;
      el.rel = rel;
      document.head.appendChild(el);
    }
    el.href = href;
  }

  function updateHeadPaginationLinks(pagination) {
    if (!pagination || pagination.totalPages <= 1) {
      removeElById(LINK_PREV_ID);
      removeElById(LINK_NEXT_ID);
      return;
    }
    var prevHref = pagination.hasPrev
      ? buildPageHref(Math.min(pagination.page - 1, pagination.totalPages), false)
      : '';
    var nextHref = pagination.hasNext
      ? buildPageHref(pagination.page + 1, false)
      : '';
    setHeadLink(LINK_PREV_ID, 'prev', prevHref);
    setHeadLink(LINK_NEXT_ID, 'next', nextHref);
  }

  function navigateToPage(targetPage) {
    if (!targetPage || targetPage < 1) return;
    try {
      var nextUrl = buildPageHref(targetPage, true);
      window.history.replaceState(null, '', nextUrl);
    } catch (e) {}

    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage({
        source: 'komen-host',
        type: 'set-page',
        page: targetPage
      }, expectedOrigin);
    }

    try {
      var rect = container.getBoundingClientRect();
      if (rect.top < 0 && typeof container.scrollIntoView === 'function') {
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
    var existingCredit = document.getElementById(CREDIT_ID);
    var shouldShow = !!(pagination && pagination.totalPages > 2 && pagination.page >= 1 && (pagination.page % 2 === 1));
    if (!shouldShow) {
      if (existingCredit && existingCredit.parentNode) existingCredit.parentNode.removeChild(existingCredit);
      return;
    }
    var credit = existingCredit;
    if (!credit) {
      credit = document.createElement('div');
      credit.id = CREDIT_ID;
      var prefix = document.createTextNode(lang === 'en' ? 'Powered by ' : 'Komentar oleh ');
      var link = document.createElement('a');
      link.href = 'https://komen.web.id';
      link.target = '_blank';
      link.textContent = 'komen.web.id';
      credit.appendChild(prefix);
      credit.appendChild(link);
      container.appendChild(credit);
    } else if (credit.parentNode !== container) {
      container.appendChild(credit);
    }
  }

  function renderPaginationNav(pagination) {
    var existing = document.getElementById(NAV_ID);
    if (!pagination || pagination.totalPages <= 1) {
      if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
      renderPaginationCredit(null);
      return;
    }

    ensurePaginationStyle();
    var nav = existing;
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = NAV_ID;
      nav.setAttribute('aria-label', lang === 'en' ? 'Comment pagination' : 'Paginasi komentar');
      container.appendChild(nav);
    } else if (nav.parentNode !== container) {
      container.appendChild(nav);
    }
    nav.innerHTML = '';

    var makeLink = function (pageNum, label, rel) {
      var a = document.createElement('a');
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
      var prevPage = Math.min(pagination.page - 1, pagination.totalPages);
      nav.appendChild(makeLink(prevPage, lang === 'en' ? '\u2190 Prev' : '\u2190 Sebelumnya', 'prev'));
    }

    var seq = buildPageNumbers(pagination.page, pagination.totalPages);
    for (var i = 0; i < seq.length; i++) {
      var item = seq[i];
      if (item === '...') {
        var gap = document.createElement('span');
        gap.className = 'km-pg-gap';
        gap.textContent = '\u2026';
        gap.setAttribute('aria-hidden', 'true');
        nav.appendChild(gap);
      } else if (item === pagination.page) {
        var cur = document.createElement('span');
        cur.className = 'km-pg-cur';
        cur.textContent = String(item);
        cur.setAttribute('aria-current', 'page');
        nav.appendChild(cur);
      } else {
        var relAttr = item === pagination.page - 1 ? 'prev' : (item === pagination.page + 1 ? 'next' : '');
        nav.appendChild(makeLink(item, String(item), relAttr));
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
      removeJsonLd();
      return;
    }

    var basePageUrl = (window.location.href || '').split('#')[0].split('?')[0];
    var pPage = (pagination && pagination.page) || 1;
    var collectionUrl = pPage > 1 ? basePageUrl + '?komen_page=' + pPage : basePageUrl;
    var totalRoots = (pagination && typeof pagination.totalRoots === 'number')
      ? pagination.totalRoots
      : comments.filter(function (c) { return !c.parent_id; }).length;

    var parents = comments.filter(function (c) { return !c.parent_id; });
    var children = comments.filter(function (c) { return !!c.parent_id; });

    var graph = [
      {
        '@type': 'CollectionPage',
        '@id': collectionUrl + '#komen-page',
        'url': collectionUrl,
        'numberOfItems': totalRoots,
        'mainEntityOfPage': basePageUrl
      }
    ];

    for (var i = 0; i < parents.length; i++) {
      var p = parents[i];
      var node = {
        '@type': 'Comment',
        '@id': basePageUrl + '#komen-' + p.id,
        'url': basePageUrl + '#komen-' + p.id,
        'text': String(p.content || ''),
        'datePublished': toIsoDate(p.created_at),
        'author': {
          '@type': 'Person',
          'name': String(p.author_name || 'Guest')
        },
        'about': {
          '@type': 'WebPage',
          '@id': basePageUrl
        }
      };

      var replies = children.filter(function (r) { return String(r.parent_id) === String(p.id); });
      if (replies.length) {
        node.comment = replies.map(function (r) {
          return {
            '@type': 'Comment',
            '@id': basePageUrl + '#komen-' + r.id,
            'url': basePageUrl + '#komen-' + r.id,
            'text': String(r.content || ''),
            'datePublished': toIsoDate(r.created_at),
            'author': {
              '@type': 'Person',
              'name': String(r.author_name || (r.is_admin ? 'Admin' : 'Guest'))
            }
          };
        });
      }
      graph.push(node);
    }

    var payload = {
      '@context': 'https://schema.org',
      '@graph': graph
    };

    var el = document.getElementById(JSONLD_ID);
    if (!el) {
      el = document.createElement('script');
      el.id = JSONLD_ID;
      el.type = 'application/ld+json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(payload).replace(/</g, '\\\\u003c');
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
        var targetY = (window.scrollY || window.pageYOffset || 0) + rect.top + data.top - (window.innerHeight / 2) + ((data.height || 80) / 2);
        window.scrollTo({ top: Math.max(0, Math.round(targetY)), behavior: 'smooth' });
      } catch (e) {}
    } else if (data.type === 'loaded') {
      sendHostContext(hasCommentHash);
      hasCommentHash = false;
      if (Array.isArray(data.comments)) {
        updateJsonLd(data.comments, data.pagination);
      }
      updateHeadPaginationLinks(data.pagination);
      renderPaginationNav(data.pagination);
      try {
        window.dispatchEvent(new CustomEvent('komen:loaded', {
          detail: {
            cacheStatus: data.cacheStatus,
            domain: data.domain,
            slug: data.slug,
            pagination: data.pagination
          }
        }));
      } catch (e) {}
    } else if (data.type === 'submitted') {
      try {
        window.dispatchEvent(new CustomEvent('komen:submitted', {
          detail: { domain: data.domain, slug: data.slug }
        }));
      } catch (e) {}
    }
  }

  function onHashChange() {
    if (/^#komen-[a-zA-Z0-9_]+/.test(window.location.hash || '')) {
      sendHostContext(true);
    }
  }

  var resizeTimer = 0;
  function onHostResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      sendHostContext(false);
    }, 80);
  }

  window.addEventListener('message', onMessage);
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('resize', onHostResize);

  var mountObserver = null;
  function cleanup() {
    clearTimeout(resizeTimer);
    window.removeEventListener('message', onMessage);
    window.removeEventListener('hashchange', onHashChange);
    window.removeEventListener('resize', onHostResize);
    removeJsonLd();
    removeElById(LINK_PREV_ID);
    removeElById(LINK_NEXT_ID);
    removeElById(NAV_ID);
    removeElById(CREDIT_ID);
    removeElById(BASE_STYLE_ID);
    removeElById(STYLE_ID);
    if (mountObserver) {
      try { mountObserver.disconnect(); } catch (e) {}
      mountObserver = null;
    }
  }
  window.__komenCleanup = cleanup;

  if (typeof MutationObserver === 'function' && container.parentNode) {
    mountObserver = new MutationObserver(function () {
      if (!document.body.contains(container)) {
        cleanup();
      }
    });
    mountObserver.observe(document.body, { childList: true, subtree: true });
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
