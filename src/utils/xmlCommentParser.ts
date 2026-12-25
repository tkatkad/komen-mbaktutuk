export type XmlImportFormat = 'auto' | 'disqus' | 'wordpress' | 'blogger';

export interface ParsedXmlCommentItem {
  ext_id: string;
  parent_ext_id: string | null;
  slug: string;
  author_name: string;
  author_email: string;
  content: string;
  ts: number;
  status: 'approved' | 'pending';
}

export interface XmlParseResult {
  format: 'disqus' | 'wordpress' | 'blogger';
  items: ParsedXmlCommentItem[];
  detectedHosts: string[];
  skippedSpam: number;
  skippedEmpty: number;
}

function cleanXmlText(raw: string): string {
  return String(raw || '')
    .replace(/^\uFEFF/, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
}

function htmlToPlainText(rawHtml: string): string {
  const s = String(rawHtml || '').trim();
  if (!s) return '';
  if (!s.includes('<') && !s.includes('&')) return s;
  try {
    const tpl = document.createElement('template');
    tpl.innerHTML = s
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|li|blockquote|h[1-6]|pre)>/gi, '\n\n');
    tpl.content.querySelectorAll('a[href]').forEach((a) => {
      const href = (a.getAttribute('href') || '').trim();
      const txt = (a.textContent || '').trim();
      if (href && /^https?:\/\//i.test(href) && txt && !txt.includes(href)) {
        a.textContent = `${txt} (${href})`;
      }
    });
    const text = (tpl.content.textContent || '').replace(/\r\n?/g, '\n');
    return text.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  } catch {
    return s.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  }
}

function extractUrlParts(rawUrl: string): { host: string; path: string } {
  const s = String(rawUrl || '').trim();
  if (!s) return { host: '', path: '/' };
  try {
    const u = new URL(s, 'https://example.invalid');
    const host = u.hostname && u.hostname !== 'example.invalid' ? u.hostname.toLowerCase().replace(/^www\./, '') : '';
    let p = u.pathname || '/';
    if (!p.startsWith('/')) p = `/${p}`;
    return { host, path: p };
  } catch {
    const pathOnly = s.split('?')[0].split('#')[0].trim();
    if (!pathOnly) return { host: '', path: '/' };
    return { host: '', path: pathOnly.startsWith('/') ? pathOnly : `/${pathOnly}` };
  }
}

function normalizeSlug(rawPath: string, stripTrailingSlash: boolean): string {
  let p = String(rawPath || '/').trim() || '/';
  if (!p.startsWith('/')) p = `/${p}`;
  if (stripTrailingSlash && p.length > 1) {
    p = p.replace(/\/+$/, '') || '/';
  }
  return p.slice(0, 200);
}

function parseTs(rawDate: string): number {
  const s = String(rawDate || '').trim();
  if (!s) return Math.floor(Date.now() / 1000);
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s) ? `${s.replace(' ', 'T')}Z` : s;
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms) || ms <= 0) return Math.floor(Date.now() / 1000);
  return Math.floor(ms / 1000);
}

function getFirstChildByLocal(parent: Element | null, localName: string): Element | null {
  if (!parent || !parent.children) return null;
  for (let i = 0; i < parent.children.length; i++) {
    const ch = parent.children[i];
    if ((ch.localName || ch.nodeName || '').split(':').pop() === localName) return ch;
  }
  return null;
}

function getChildrenByLocal(parent: Element | null, localName: string): Element[] {
  const out: Element[] = [];
  if (!parent || !parent.children) return out;
  for (let i = 0; i < parent.children.length; i++) {
    const ch = parent.children[i];
    if ((ch.localName || ch.nodeName || '').split(':').pop() === localName) out.push(ch);
  }
  return out;
}

function getChildText(parent: Element | null, localName: string): string {
  const ch = getFirstChildByLocal(parent, localName);
  return ch ? String(ch.textContent || '').trim() : '';
}

function getAttrAny(el: Element | null, names: string[]): string {
  if (!el) return '';
  for (const n of names) {
    const v = el.getAttribute(n);
    if (v != null && String(v).trim() !== '') return String(v).trim();
  }
  return '';
}

function flattenParentThreads(items: ParsedXmlCommentItem[]): ParsedXmlCommentItem[] {
  const byId = new Map<string, ParsedXmlCommentItem>();
  for (const it of items) {
    if (it.ext_id) byId.set(it.ext_id, it);
  }

  for (const it of items) {
    if (!it.parent_ext_id) continue;
    if (!byId.has(it.parent_ext_id)) {
      it.parent_ext_id = null;
      continue;
    }
    let cur: string | null = it.parent_ext_id;
    let hops = 0;
    const seen = new Set<string>([it.ext_id]);
    const immediateName = byId.get(cur)?.author_name || '';
    while (cur && byId.get(cur)?.parent_ext_id && hops < 16) {
      if (seen.has(cur)) break;
      seen.add(cur);
      const next: string | null = byId.get(cur)?.parent_ext_id || null;
      if (!next || !byId.has(next)) break;
      cur = next;
      hops++;
    }
    it.parent_ext_id = cur;
    if (hops > 0 && immediateName && !it.content.startsWith(`@${immediateName}`)) {
      it.content = `@${immediateName} ${it.content}`.slice(0, 4000);
    }
  }

  const ordered: ParsedXmlCommentItem[] = [];
  const added = new Set<string>();
  const byChrono = [...items].sort((a, b) => a.ts - b.ts);
  const roots: ParsedXmlCommentItem[] = [];
  const childrenByRoot = new Map<string, ParsedXmlCommentItem[]>();

  for (const row of byChrono) {
    if (!row.parent_ext_id) {
      roots.push(row);
    } else {
      const arr = childrenByRoot.get(row.parent_ext_id) || [];
      arr.push(row);
      childrenByRoot.set(row.parent_ext_id, arr);
    }
  }

  for (const rt of roots) {
    ordered.push(rt);
    if (rt.ext_id) added.add(rt.ext_id);
    for (const kid of childrenByRoot.get(rt.ext_id) || []) {
      ordered.push(kid);
      if (kid.ext_id) added.add(kid.ext_id);
    }
  }

  for (const cand of byChrono) {
    if (!cand.ext_id || !added.has(cand.ext_id)) {
      cand.parent_ext_id = null;
      ordered.push(cand);
    }
  }
  return ordered;
}

export function parseCommentXml(
  xmlText: string,
  options: { format?: XmlImportFormat; stripTrailingSlash?: boolean; includeEmail?: boolean; skipPending?: boolean } = {},
): XmlParseResult {
  const opts = {
    format: options.format || 'auto',
    stripTrailingSlash: Boolean(options.stripTrailingSlash),
    includeEmail: options.includeEmail !== false,
    skipPending: Boolean(options.skipPending),
  };

  const cleaned = cleanXmlText(xmlText);
  if (!cleaned) throw new Error('File XML kosong.');

  const parser = new DOMParser();
  const doc = parser.parseFromString(cleaned, 'text/xml');
  const parseErr = doc.querySelector('parsererror');
  if (parseErr) {
    throw new Error(`Format XML tidak valid: ${String(parseErr.textContent || 'gagal membaca XML').slice(0, 140)}`);
  }

  const rootName = (doc.documentElement?.localName || doc.documentElement?.nodeName || '').split(':').pop()?.toLowerCase() || '';
  let fmt = opts.format;
  if (fmt === 'auto') {
    if (rootName === 'disqus') fmt = 'disqus';
    else if (rootName === 'feed') fmt = 'blogger';
    else if (rootName === 'rss') fmt = 'wordpress';
    else {
      throw new Error(`Format XML tidak dikenali (${rootName || 'unknown'}). Pilih Disqus XML, WordPress WXR, atau Blogger Atom XML.`);
    }
  }

  const detectedHosts = new Set<string>();
  let skippedSpam = 0;
  let skippedEmpty = 0;
  const items: ParsedXmlCommentItem[] = [];

  if (fmt === 'disqus') {
    const root = doc.documentElement;
    const threadMap = new Map<string, string>();
    for (const th of getChildrenByLocal(root, 'thread')) {
      const tid = getAttrAny(th, ['dsq:id', 'id']);
      const link = getChildText(th, 'link') || getChildText(th, 'id');
      const parts = extractUrlParts(link);
      if (parts.host) detectedHosts.add(parts.host);
      if (tid) threadMap.set(tid, normalizeSlug(parts.path, opts.stripTrailingSlash));
    }

    const posts = getChildrenByLocal(root, 'post');
    posts.forEach((post, idx) => {
      const isDel = getChildText(post, 'isDeleted').toLowerCase() === 'true';
      const isSpam = getChildText(post, 'isSpam').toLowerCase() === 'true';
      if (isDel || isSpam) {
        skippedSpam++;
        return;
      }
      const extId = getAttrAny(post, ['dsq:id', 'id']) || `dsq_${idx + 1}`;
      const thId = getAttrAny(getFirstChildByLocal(post, 'thread'), ['dsq:id', 'id']);
      const slug = (thId && threadMap.get(thId)) || '/';
      const parentExtId = getAttrAny(getFirstChildByLocal(post, 'parent'), ['dsq:id', 'id']) || null;
      const authorEl = getFirstChildByLocal(post, 'author');
      const authorName = (getChildText(authorEl, 'name') || getChildText(authorEl, 'username') || 'Tamu').slice(0, 60);
      const authorEmail = opts.includeEmail ? getChildText(authorEl, 'email').slice(0, 120) : '';
      const content = htmlToPlainText(getChildText(post, 'message')).slice(0, 4000);
      if (!content) {
        skippedEmpty++;
        return;
      }
      items.push({
        ext_id: `dsq:${extId}`,
        parent_ext_id: parentExtId ? `dsq:${parentExtId}` : null,
        slug,
        author_name: authorName,
        author_email: authorEmail,
        content,
        ts: parseTs(getChildText(post, 'createdAt')),
        status: 'approved',
      });
    });

    return { format: 'disqus', items: flattenParentThreads(items), detectedHosts: [...detectedHosts], skippedSpam, skippedEmpty };
  }

  if (fmt === 'wordpress') {
    const channel = getFirstChildByLocal(doc.documentElement, 'channel') || doc.documentElement;
    const chParts = extractUrlParts(getChildText(channel, 'link') || getChildText(channel, 'base_site_url'));
    if (chParts.host) detectedHosts.add(chParts.host);

    const rawItems = getChildrenByLocal(channel, 'item');
    rawItems.forEach((item, i) => {
      const itemLink = getChildText(item, 'link');
      const postName = getChildText(item, 'post_name');
      const lParts = extractUrlParts(itemLink);
      if (lParts.host) detectedHosts.add(lParts.host);
      const slug = itemLink
        ? normalizeSlug(lParts.path, opts.stripTrailingSlash)
        : postName
          ? normalizeSlug(`/${postName}`, opts.stripTrailingSlash)
          : '/';

      getChildrenByLocal(item, 'comment').forEach((c, j) => {
        const cType = getChildText(c, 'comment_type').toLowerCase();
        if (cType === 'pingback' || cType === 'trackback') {
          skippedSpam++;
          return;
        }
        const appVal = getChildText(c, 'comment_approved').toLowerCase();
        if (appVal === 'spam' || appVal === 'trash' || appVal === 'post-trashed') {
          skippedSpam++;
          return;
        }
        const status: 'approved' | 'pending' = appVal === '0' || appVal === 'pending' ? 'pending' : 'approved';
        if (opts.skipPending && status === 'pending') {
          skippedSpam++;
          return;
        }
        const extId = getChildText(c, 'comment_id') || `wp_${i}_${j}`;
        const pRaw = getChildText(c, 'comment_parent');
        const parentExtId = pRaw && pRaw !== '0' ? `wp:${pRaw}` : null;
        const authorName = (getChildText(c, 'comment_author') || 'Tamu').slice(0, 60);
        const authorEmail = opts.includeEmail ? getChildText(c, 'comment_author_email').slice(0, 120) : '';
        const content = htmlToPlainText(getChildText(c, 'comment_content')).slice(0, 4000);
        if (!content) {
          skippedEmpty++;
          return;
        }
        items.push({
          ext_id: `wp:${extId}`,
          parent_ext_id: parentExtId,
          slug,
          author_name: authorName,
          author_email: authorEmail,
          content,
          ts: parseTs(getChildText(c, 'comment_date_gmt') || getChildText(c, 'comment_date')),
          status,
        });
      });
    });

    return { format: 'wordpress', items: flattenParentThreads(items), detectedHosts: [...detectedHosts], skippedSpam, skippedEmpty };
  }

  if (fmt === 'blogger') {
    const entries = getChildrenByLocal(doc.documentElement, 'entry');
    const postSlugById = new Map<string, string>();
    const commentEntries: Element[] = [];

    const getAltLink = (en: Element) => {
      for (const l of getChildrenByLocal(en, 'link')) {
        if ((l.getAttribute('rel') || '').toLowerCase() === 'alternate') {
          return String(l.getAttribute('href') || '').trim();
        }
      }
      return '';
    };

    for (const en of entries) {
      const terms = getChildrenByLocal(en, 'category').map((c) => String(c.getAttribute('term') || ''));
      const isComment = terms.some((t) => t.includes('#comment')) || Boolean(getFirstChildByLocal(en, 'in-reply-to'));
      const isPost = !isComment && terms.some((t) => t.includes('#post') || t.includes('#page'));
      if (isPost) {
        const eid = getChildText(en, 'id');
        const parts = extractUrlParts(getAltLink(en));
        if (parts.host) detectedHosts.add(parts.host);
        if (eid) postSlugById.set(eid, normalizeSlug(parts.path, opts.stripTrailingSlash));
      } else if (isComment) {
        commentEntries.push(en);
      }
    }

    const refById = new Map<string, string>();
    const hrefById = new Map<string, string>();
    commentEntries.forEach((ce, idx) => {
      const cid = getChildText(ce, 'id') || `blg_${idx + 1}`;
      const rep = getFirstChildByLocal(ce, 'in-reply-to');
      if (rep) {
        refById.set(cid, String(rep.getAttribute('ref') || '').trim());
        hrefById.set(cid, String(rep.getAttribute('href') || '').trim());
      } else {
        hrefById.set(cid, getAltLink(ce));
      }
    });

    const resolveSlug = (cid: string) => {
      let cur: string | undefined = cid;
      let hops = 0;
      const seen = new Set<string>();
      while (cur && hops < 12) {
        if (seen.has(cur)) break;
        seen.add(cur);
        const ref: string = refById.get(cur) || '';
        const postSlug = postSlugById.get(ref);
        if (postSlug) return postSlug;
        const href = hrefById.get(cur) || '';
        if (href && (!ref || !refById.has(ref))) {
          const hp = extractUrlParts(href);
          if (hp.host) detectedHosts.add(hp.host);
          return normalizeSlug(hp.path, opts.stripTrailingSlash);
        }
        cur = ref;
        hops++;
      }
      return '/';
    };

    commentEntries.forEach((ce, idx) => {
      const cid = getChildText(ce, 'id') || `blg_${idx + 1}`;
      const ref = refById.get(cid) || '';
      const slug = resolveSlug(cid);
      const parentExtId = ref && !postSlugById.has(ref) && refById.has(ref) ? `blg:${ref}` : null;
      const authorEl = getFirstChildByLocal(ce, 'author');
      const authorName = (getChildText(authorEl, 'name') || 'Anonim').slice(0, 60);
      let rawEmail = getChildText(authorEl, 'email');
      if (rawEmail.toLowerCase() === 'noreply@blogger.com') rawEmail = '';
      const authorEmail = opts.includeEmail ? rawEmail.slice(0, 120) : '';
      const content = htmlToPlainText(getChildText(ce, 'content') || getChildText(ce, 'summary')).slice(0, 4000);
      if (!content) {
        skippedEmpty++;
        return;
      }
      items.push({
        ext_id: `blg:${cid}`,
        parent_ext_id: parentExtId,
        slug,
        author_name: authorName,
        author_email: authorEmail,
        content,
        ts: parseTs(getChildText(ce, 'published') || getChildText(ce, 'updated')),
        status: 'approved',
      });
    });

    return { format: 'blogger', items: flattenParentThreads(items), detectedHosts: [...detectedHosts], skippedSpam, skippedEmpty };
  }

  throw new Error(`Format tidak didukung: ${fmt}`);
}
