// Client-side XML comment parser (Disqus XML, WordPress WXR, Blogger Atom)
// Runs 100% in the browser via DOMParser so Cloudflare Worker CPU stays near zero.

export function getClientXmlImporterScript(): string {
  return `<script>
(function () {
  if (window.__komenParseCommentXml) return;

  function cleanXmlText(raw) {
    return String(raw || '')
      .replace(/^\\uFEFF/, '')
      .replace(/[\\x00-\\x08\\x0B\\x0C\\x0E-\\x1F]/g, '');
  }

  function decodeHtmlEntities(str) {
    var ta = document.createElement('textarea');
    ta.innerHTML = String(str || '');
    return ta.value;
  }

  function htmlToPlainText(rawHtml) {
    var s = String(rawHtml || '').trim();
    if (!s) return '';
    if (s.indexOf('<') === -1 && s.indexOf('&') === -1) return s;
    try {
      var tpl = document.createElement('template');
      tpl.innerHTML = s
        .replace(/<br\\s*\\/?>/gi, '\\n')
        .replace(/<\\/(p|div|li|blockquote|h[1-6]|pre)>/gi, '\\n\\n');
      var links = tpl.content.querySelectorAll('a[href]');
      for (var i = 0; i < links.length; i++) {
        var a = links[i];
        var href = (a.getAttribute('href') || '').trim();
        var txt = (a.textContent || '').trim();
        if (href && /^https?:\\/\\//i.test(href) && txt && txt.indexOf(href) === -1) {
          a.textContent = txt + ' (' + href + ')';
        }
      }
      var text = (tpl.content.textContent || '').replace(/\\r\\n?/g, '\\n');
      return text.replace(/[ \\t]+\\n/g, '\\n').replace(/\\n{3,}/g, '\\n\\n').trim();
    } catch (_e) {
      return decodeHtmlEntities(s.replace(/<br\\s*\\/?>/gi, '\\n').replace(/<[^>]+>/g, ' '))
        .replace(/\\n{3,}/g, '\\n\\n')
        .trim();
    }
  }

  function extractUrlParts(rawUrl) {
    var s = String(rawUrl || '').trim();
    if (!s) return { host: '', path: '/' };
    try {
      var u = new URL(s, 'https://example.invalid');
      var host = u.hostname && u.hostname !== 'example.invalid' ? u.hostname.toLowerCase().replace(/^www\\./, '') : '';
      var p = u.pathname || '/';
      if (!p.startsWith('/')) p = '/' + p;
      return { host: host, path: p };
    } catch (_e) {
      var pathOnly = s.split('?')[0].split('#')[0].trim();
      if (!pathOnly) return { host: '', path: '/' };
      return { host: '', path: pathOnly.startsWith('/') ? pathOnly : '/' + pathOnly };
    }
  }

  function normalizeSlug(rawPath, stripTrailingSlash) {
    var p = String(rawPath || '/').trim() || '/';
    if (!p.startsWith('/')) p = '/' + p;
    if (stripTrailingSlash && p.length > 1) {
      p = p.replace(/\\/+$/, '') || '/';
    }
    return p.slice(0, 200);
  }

  function parseTs(rawDate) {
    var s = String(rawDate || '').trim();
    if (!s) return Math.floor(Date.now() / 1000);
    var iso = s;
    if (/^\\d{4}-\\d{2}-\\d{2} \\d{2}:\\d{2}:\\d{2}$/.test(s)) {
      iso = s.replace(' ', 'T') + 'Z';
    }
    var ms = Date.parse(iso);
    if (!Number.isFinite(ms) || ms <= 0) return Math.floor(Date.now() / 1000);
    return Math.floor(ms / 1000);
  }

  function getFirstChildByLocal(parent, localName) {
    if (!parent || !parent.children) return null;
    for (var i = 0; i < parent.children.length; i++) {
      var ch = parent.children[i];
      if ((ch.localName || ch.nodeName || '').split(':').pop() === localName) return ch;
    }
    return null;
  }

  function getChildrenByLocal(parent, localName) {
    var out = [];
    if (!parent || !parent.children) return out;
    for (var i = 0; i < parent.children.length; i++) {
      var ch = parent.children[i];
      if ((ch.localName || ch.nodeName || '').split(':').pop() === localName) out.push(ch);
    }
    return out;
  }

  function getChildText(parent, localName) {
    var ch = getFirstChildByLocal(parent, localName);
    return ch ? String(ch.textContent || '').trim() : '';
  }

  function getAttrAny(el, names) {
    if (!el) return '';
    for (var i = 0; i < names.length; i++) {
      var v = el.getAttribute(names[i]);
      if (v != null && String(v).trim() !== '') return String(v).trim();
    }
    return '';
  }

  function flattenParentThreads(items) {
    var byId = {};
    for (var i = 0; i < items.length; i++) {
      if (items[i].ext_id) byId[items[i].ext_id] = items[i];
    }
    var nameMap = {};
    for (var j = 0; j < items.length; j++) {
      if (items[j].ext_id) nameMap[items[j].ext_id] = items[j].author_name;
    }
    for (var k = 0; k < items.length; k++) {
      var it = items[k];
      if (!it.parent_ext_id) continue;
      if (!byId[it.parent_ext_id]) {
        it.parent_ext_id = null;
        continue;
      }
      var cur = it.parent_ext_id;
      var hops = 0;
      var seen = {};
      seen[it.ext_id] = true;
      var immediateParentName = nameMap[cur] || '';
      while (cur && byId[cur] && byId[cur].parent_ext_id && hops < 16) {
        if (seen[cur]) break;
        seen[cur] = true;
        var next = byId[cur].parent_ext_id;
        if (!byId[next]) break;
        cur = next;
        hops++;
      }
      it.parent_ext_id = cur || null;
      if (hops > 0 && immediateParentName && it.content.indexOf('@' + immediateParentName) !== 0) {
        it.content = ('@' + immediateParentName + ' ' + it.content).slice(0, 4000);
      }
    }

    // Topological + chronological order (parents always precede children)
    var ordered = [];
    var added = {};
    var byChrono = items.slice().sort(function (a, b) { return a.ts - b.ts; });
    var roots = [];
    var childrenByRoot = {};
    for (var r = 0; r < byChrono.length; r++) {
      var row = byChrono[r];
      if (!row.parent_ext_id) {
        roots.push(row);
      } else {
        if (!childrenByRoot[row.parent_ext_id]) childrenByRoot[row.parent_ext_id] = [];
        childrenByRoot[row.parent_ext_id].push(row);
      }
    }
    for (var m = 0; m < roots.length; m++) {
      var rt = roots[m];
      ordered.push(rt);
      if (rt.ext_id) added[rt.ext_id] = true;
      var kids = rt.ext_id && childrenByRoot[rt.ext_id] ? childrenByRoot[rt.ext_id] : [];
      for (var c = 0; c < kids.length; c++) {
        ordered.push(kids[c]);
        if (kids[c].ext_id) added[kids[c].ext_id] = true;
      }
    }
    for (var rem = 0; rem < byChrono.length; rem++) {
      var cand = byChrono[rem];
      if (!cand.ext_id || !added[cand.ext_id]) {
        cand.parent_ext_id = null;
        ordered.push(cand);
      }
    }
    return ordered;
  }

  function parseDisqus(doc, opts) {
    var root = doc.documentElement;
    var threads = getChildrenByLocal(root, 'thread');
    var threadMap = {};
    var detectedHosts = {};
    for (var i = 0; i < threads.length; i++) {
      var th = threads[i];
      var tid = getAttrAny(th, ['dsq:id', 'id']);
      var link = getChildText(th, 'link') || getChildText(th, 'id');
      var parts = extractUrlParts(link);
      if (parts.host) detectedHosts[parts.host] = (detectedHosts[parts.host] || 0) + 1;
      if (tid) {
        threadMap[tid] = normalizeSlug(parts.path, opts.stripTrailingSlash);
      }
    }

    var posts = getChildrenByLocal(root, 'post');
    var items = [];
    var skippedSpam = 0;
    var skippedEmpty = 0;

    for (var p = 0; p < posts.length; p++) {
      var post = posts[p];
      var isDel = getChildText(post, 'isDeleted').toLowerCase() === 'true';
      var isSpam = getChildText(post, 'isSpam').toLowerCase() === 'true';
      if (isDel || isSpam) {
        skippedSpam++;
        continue;
      }
      var extId = getAttrAny(post, ['dsq:id', 'id']) || ('dsq_' + (p + 1));
      var threadEl = getFirstChildByLocal(post, 'thread');
      var thId = getAttrAny(threadEl, ['dsq:id', 'id']);
      var slug = (thId && threadMap[thId]) ? threadMap[thId] : '/';
      var parentEl = getFirstChildByLocal(post, 'parent');
      var parentExtId = getAttrAny(parentEl, ['dsq:id', 'id']) || null;
      var authorEl = getFirstChildByLocal(post, 'author');
      var authorName = (getChildText(authorEl, 'name') || getChildText(authorEl, 'username') || 'Tamu').slice(0, 60);
      var authorEmail = opts.includeEmail ? getChildText(authorEl, 'email').slice(0, 120) : '';
      var content = htmlToPlainText(getChildText(post, 'message')).slice(0, 4000);
      if (!content) {
        skippedEmpty++;
        continue;
      }
      var ts = parseTs(getChildText(post, 'createdAt'));
      items.push({
        ext_id: 'dsq:' + extId,
        parent_ext_id: parentExtId ? ('dsq:' + parentExtId) : null,
        slug: slug,
        author_name: authorName,
        author_email: authorEmail,
        content: content,
        ts: ts,
        status: 'approved'
      });
    }

    return {
      format: 'disqus',
      items: flattenParentThreads(items),
      detectedHosts: Object.keys(detectedHosts),
      skippedSpam: skippedSpam,
      skippedEmpty: skippedEmpty
    };
  }

  function parseWordPress(doc, opts) {
    var channel = getFirstChildByLocal(doc.documentElement, 'channel') || doc.documentElement;
    var channelLink = getChildText(channel, 'link') || getChildText(channel, 'base_site_url');
    var chParts = extractUrlParts(channelLink);
    var detectedHosts = {};
    if (chParts.host) detectedHosts[chParts.host] = 1;

    var rawItems = getChildrenByLocal(channel, 'item');
    var parsed = [];
    var skippedSpam = 0;
    var skippedEmpty = 0;

    for (var i = 0; i < rawItems.length; i++) {
      var item = rawItems[i];
      var itemLink = getChildText(item, 'link');
      var postName = getChildText(item, 'post_name');
      var lParts = extractUrlParts(itemLink);
      if (lParts.host) detectedHosts[lParts.host] = (detectedHosts[lParts.host] || 0) + 1;
      var slug = itemLink
        ? normalizeSlug(lParts.path, opts.stripTrailingSlash)
        : (postName ? normalizeSlug('/' + postName, opts.stripTrailingSlash) : '/');

      var wpComments = getChildrenByLocal(item, 'comment');
      for (var j = 0; j < wpComments.length; j++) {
        var c = wpComments[j];
        var cType = getChildText(c, 'comment_type').toLowerCase();
        if (cType === 'pingback' || cType === 'trackback') {
          skippedSpam++;
          continue;
        }
        var appVal = getChildText(c, 'comment_approved').toLowerCase();
        if (appVal === 'spam' || appVal === 'trash' || appVal === 'post-trashed') {
          skippedSpam++;
          continue;
        }
        var status = (appVal === '0' || appVal === 'pending') ? 'pending' : 'approved';
        if (opts.skipPending && status === 'pending') {
          skippedSpam++;
          continue;
        }
        var extId = getChildText(c, 'comment_id') || ('wp_' + i + '_' + j);
        var pRaw = getChildText(c, 'comment_parent');
        var parentExtId = (pRaw && pRaw !== '0') ? ('wp:' + pRaw) : null;
        var authorName = (getChildText(c, 'comment_author') || 'Tamu').slice(0, 60);
        var authorEmail = opts.includeEmail ? getChildText(c, 'comment_author_email').slice(0, 120) : '';
        var content = htmlToPlainText(getChildText(c, 'comment_content')).slice(0, 4000);
        if (!content) {
          skippedEmpty++;
          continue;
        }
        var dateStr = getChildText(c, 'comment_date_gmt') || getChildText(c, 'comment_date');
        var ts = parseTs(dateStr);
        parsed.push({
          ext_id: 'wp:' + extId,
          parent_ext_id: parentExtId,
          slug: slug,
          author_name: authorName,
          author_email: authorEmail,
          content: content,
          ts: ts,
          status: status
        });
      }
    }

    return {
      format: 'wordpress',
      items: flattenParentThreads(parsed),
      detectedHosts: Object.keys(detectedHosts),
      skippedSpam: skippedSpam,
      skippedEmpty: skippedEmpty
    };
  }

  function parseBlogger(doc, opts) {
    var feed = doc.documentElement;
    var entries = getChildrenByLocal(feed, 'entry');
    var detectedHosts = {};
    var postSlugById = {};
    var commentEntries = [];

    function entryKind(entry) {
      var cats = getChildrenByLocal(entry, 'category');
      for (var i = 0; i < cats.length; i++) {
        var term = String(cats[i].getAttribute('term') || '');
        if (term.indexOf('#comment') !== -1) return 'comment';
        if (term.indexOf('#post') !== -1 || term.indexOf('#page') !== -1) return 'post';
      }
      if (getFirstChildByLocal(entry, 'in-reply-to')) return 'comment';
      return 'other';
    }

    function getEntryAltLink(entry) {
      var links = getChildrenByLocal(entry, 'link');
      for (var i = 0; i < links.length; i++) {
        if ((links[i].getAttribute('rel') || '').toLowerCase() === 'alternate') {
          return String(links[i].getAttribute('href') || '').trim();
        }
      }
      return '';
    }

    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      var kind = entryKind(en);
      if (kind === 'post') {
        var eid = getChildText(en, 'id');
        var alt = getEntryAltLink(en);
        var parts = extractUrlParts(alt);
        if (parts.host) detectedHosts[parts.host] = (detectedHosts[parts.host] || 0) + 1;
        if (eid) postSlugById[eid] = normalizeSlug(parts.path, opts.stripTrailingSlash);
      } else if (kind === 'comment') {
        commentEntries.push(en);
      }
    }

    var commentRefById = {};
    var commentHrefById = {};
    for (var p = 0; p < commentEntries.length; p++) {
      var pc = commentEntries[p];
      var pcid = getChildText(pc, 'id') || ('blg_' + (p + 1));
      var pRep = getFirstChildByLocal(pc, 'in-reply-to');
      if (pRep) {
        commentRefById[pcid] = String(pRep.getAttribute('ref') || '').trim();
        commentHrefById[pcid] = String(pRep.getAttribute('href') || '').trim();
      }
      if (!commentHrefById[pcid]) {
        commentHrefById[pcid] = getEntryAltLink(pc);
      }
    }

    function resolveBloggerSlug(cid) {
      var cur = cid;
      var hops = 0;
      var seen = {};
      while (cur && hops < 12) {
        if (seen[cur]) break;
        seen[cur] = true;
        var ref = commentRefById[cur];
        if (ref && postSlugById[ref]) return postSlugById[ref];
        var href = commentHrefById[cur];
        if (href && (!ref || !commentRefById[ref])) {
          var hp = extractUrlParts(href);
          if (hp.host) detectedHosts[hp.host] = (detectedHosts[hp.host] || 0) + 1;
          return normalizeSlug(hp.path, opts.stripTrailingSlash);
        }
        cur = ref;
        hops++;
      }
      return '/';
    }

    var parsed = [];
    var skippedEmpty = 0;

    for (var j = 0; j < commentEntries.length; j++) {
      var ce = commentEntries[j];
      var cid = getChildText(ce, 'id') || ('blg_' + (j + 1));
      var ref = commentRefById[cid] || '';
      var slug = resolveBloggerSlug(cid);
      var parentExtId = (ref && !postSlugById[ref] && commentRefById[ref] !== undefined) ? ('blg:' + ref) : null;

      var authorEl = getFirstChildByLocal(ce, 'author');
      var authorName = (getChildText(authorEl, 'name') || 'Anonim').slice(0, 60);
      var rawEmail = getChildText(authorEl, 'email');
      if (rawEmail.toLowerCase() === 'noreply@blogger.com') rawEmail = '';
      var authorEmail = opts.includeEmail ? rawEmail.slice(0, 120) : '';
      var rawMsg = getChildText(ce, 'content') || getChildText(ce, 'summary');
      var content = htmlToPlainText(rawMsg).slice(0, 4000);
      if (!content) {
        skippedEmpty++;
        continue;
      }
      var ts = parseTs(getChildText(ce, 'published') || getChildText(ce, 'updated'));
      parsed.push({
        ext_id: 'blg:' + cid,
        parent_ext_id: parentExtId,
        slug: slug,
        author_name: authorName,
        author_email: authorEmail,
        content: content,
        ts: ts,
        status: 'approved'
      });
    }

    return {
      format: 'blogger',
      items: flattenParentThreads(parsed),
      detectedHosts: Object.keys(detectedHosts),
      skippedSpam: 0,
      skippedEmpty: skippedEmpty
    };
  }

  window.__komenParseCommentXml = function (xmlText, options) {
    var opts = Object.assign({
      format: 'auto',
      stripTrailingSlash: false,
      includeEmail: true,
      skipPending: false
    }, options || {});

    var cleaned = cleanXmlText(xmlText);
    if (!cleaned) {
      throw new Error('File XML kosong.');
    }
    var parser = new DOMParser();
    var doc = parser.parseFromString(cleaned, 'text/xml');
    var parseErr = doc.querySelector('parsererror');
    if (parseErr) {
      throw new Error('Format XML tidak valid: ' + String(parseErr.textContent || 'gagal membaca XML').slice(0, 140));
    }

    var rootName = (doc.documentElement && (doc.documentElement.localName || doc.documentElement.nodeName || '').split(':').pop().toLowerCase()) || '';
    var fmt = opts.format || 'auto';
    if (fmt === 'auto') {
      if (rootName === 'disqus') fmt = 'disqus';
      else if (rootName === 'feed') fmt = 'blogger';
      else if (rootName === 'rss') fmt = 'wordpress';
      else {
        throw new Error('Format XML tidak dikenali (' + (rootName || 'unknown') + '). Pilih Disqus XML, WordPress WXR, atau Blogger Atom XML.');
      }
    }

    if (fmt === 'disqus') return parseDisqus(doc, opts);
    if (fmt === 'wordpress') return parseWordPress(doc, opts);
    if (fmt === 'blogger') return parseBlogger(doc, opts);
    throw new Error('Format tidak didukung: ' + fmt);
  };
})();
</script>`;
}
