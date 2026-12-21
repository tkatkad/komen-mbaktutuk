export function getEmbedScript(apiBase: string): string {
  const safeBase = apiBase.replace(/\/+$/, '');

  return `(function () {
  if (typeof window.__komenCleanup === 'function') {
    try { window.__komenCleanup(); } catch (e) {}
  }

  var container = document.getElementById('komen-thread');
  if (!container) return;

  var API_BASE = '${safeBase}';
  var domain = (container.dataset.domain || window.location.hostname || 'localhost').trim().toLowerCase();
  var slug = (container.dataset.slug || window.location.pathname || '/').trim();
  var rawLang = (container.dataset.lang || document.documentElement.lang || 'id').toLowerCase();
  var lang = rawLang.indexOf('en') === 0 ? 'en' : 'id';
  var theme = (container.dataset.theme || 'light').toLowerCase();
  var forceTurnstile = container.dataset.turnstile === 'force';

  var params = [
    'domain=' + encodeURIComponent(domain),
    'slug=' + encodeURIComponent(slug),
    'lang=' + encodeURIComponent(lang),
    'theme=' + encodeURIComponent(theme)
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

  var iframe = document.createElement('iframe');
  iframe.src = API_BASE + '/embed?' + params.join('&');
  iframe.title = lang === 'en' ? 'Comments' : 'Komentar';
  iframe.setAttribute('scrolling', 'no');
  iframe.setAttribute('allowtransparency', 'true');
  iframe.setAttribute('loading', 'lazy');
  iframe.style.width = '100%';
  iframe.style.border = '0';
  iframe.style.display = 'block';
  iframe.style.minHeight = '220px';
  iframe.style.height = '240px';
  iframe.style.background = 'transparent';
  iframe.style.overflow = 'hidden';

  container.innerHTML = '';
  container.appendChild(iframe);

  var expectedOrigin = API_BASE;
  try { expectedOrigin = new URL(API_BASE).origin; } catch (e) {}

  function onMessage(event) {
    if (!event || !event.data || event.data.source !== 'komen-embed') return;
    if (event.origin !== expectedOrigin) return;
    if (event.source !== iframe.contentWindow) return;

    var data = event.data;
    if (data.type === 'resize' && typeof data.height === 'number' && data.height > 0) {
      iframe.style.height = Math.max(180, Math.ceil(data.height)) + 'px';
    } else if (data.type === 'loaded') {
      try {
        window.dispatchEvent(new CustomEvent('komen:loaded', {
          detail: { cacheStatus: data.cacheStatus, domain: data.domain, slug: data.slug }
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

  window.addEventListener('message', onMessage);

  var mountObserver = null;
  function cleanup() {
    window.removeEventListener('message', onMessage);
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
