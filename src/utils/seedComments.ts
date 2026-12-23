import type { SeedStructure, SeedThreadInput, SeedTone } from '../types';

function clampHours(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(2160, Math.max(0.05, Math.round(n * 100) / 100));
}

function clampLikes(raw: unknown): number {
  const n = Number.parseInt(String(raw ?? '0'), 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(999, n);
}

export function extractJsonFromText(rawText: string): unknown {
  const trimmed = String(rawText || '').trim();
  if (!trimmed) throw new Error('JSON kosong.');
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced && fenced[1]) {
      return JSON.parse(fenced[1].trim());
    }
    const firstObj = trimmed.indexOf('{');
    const firstArr = trimmed.indexOf('[');
    const start = firstObj === -1 ? firstArr : firstArr === -1 ? firstObj : Math.min(firstObj, firstArr);
    const lastObj = trimmed.lastIndexOf('}');
    const lastArr = trimmed.lastIndexOf(']');
    const end = Math.max(lastObj, lastArr);
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Format JSON belum valid. Pastikan berisi array/objek JSON.');
  }
}

export function parseSeedJsonInput(rawText: string): SeedThreadInput[] {
  const parsed = extractJsonFromText(rawText);
  let items: unknown[] = [];

  if (Array.isArray(parsed)) {
    items = parsed;
  } else if (parsed && typeof parsed === 'object') {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.threads)) items = obj.threads;
    else if (Array.isArray(obj.comments)) items = obj.comments;
    else if (Array.isArray(obj.data)) items = obj.data;
  }

  if (!items.length) {
    throw new Error('Tidak menemukan array "threads" atau "comments" di dalam JSON.');
  }

  const looksFlat = items.some(
    (it) => it && typeof it === 'object' && ('parent_id' in it || 'reply_to' in it) && !('replies' in it),
  );

  const threads: SeedThreadInput[] = [];

  if (looksFlat) {
    const byId = new Map<string, SeedThreadInput>();
    const childQueue: Array<{ parentKey: string; item: Record<string, unknown> }> = [];

    items.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const r = rawItem as Record<string, unknown>;
      const parentRef = r.parent_id ?? r.reply_to;
      if (parentRef !== null && parentRef !== undefined && String(parentRef).trim() !== '') {
        childQueue.push({ parentKey: String(parentRef), item: r });
        return;
      }
      const isAdmin = Boolean(r.is_admin ?? r.isAdmin);
      const content = String(r.content ?? r.comment ?? r.text ?? r.body ?? '').trim().slice(0, 2000);
      if (!content) return;
      const authorName = String(r.author_name ?? r.name ?? r.author ?? (isAdmin ? 'Admin' : 'Pembaca')).trim().slice(0, 60) || 'Pembaca';
      const node: SeedThreadInput = {
        author_name: authorName,
        content,
        is_admin: isAdmin,
        likes_count: clampLikes(r.likes_count ?? r.likes),
        hours_ago: clampHours(r.hours_ago ?? r.hoursAgo, Math.max(2, (items.length - idx) * 6)),
        replies: [],
      };
      byId.set(String(r.id ?? r.temp_id ?? idx + 1), node);
      threads.push(node);
    });

    childQueue.forEach(({ parentKey, item }) => {
      const parent = byId.get(parentKey) || threads[0];
      if (!parent) return;
      const isAdmin = Boolean(item.is_admin ?? item.isAdmin);
      const content = String(item.content ?? item.comment ?? item.text ?? item.body ?? '').trim().slice(0, 2000);
      if (!content) return;
      const authorName = String(item.author_name ?? item.name ?? item.author ?? (isAdmin ? 'Admin' : 'Pembaca')).trim().slice(0, 60) || 'Pembaca';
      const pHours = parent.hours_ago ?? 12;
      const fallback = Math.max(0.1, Math.round(pHours * 0.65 * 100) / 100);
      const requested = clampHours(item.hours_ago ?? item.hoursAgo, fallback);
      parent.replies = parent.replies || [];
      parent.replies.push({
        author_name: authorName,
        content,
        is_admin: isAdmin,
        likes_count: clampLikes(item.likes_count ?? item.likes),
        hours_ago: requested >= pHours ? fallback : requested,
      });
    });
  } else {
    items.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const r = rawItem as Record<string, unknown>;
      const isAdmin = Boolean(r.is_admin ?? r.isAdmin);
      const content = String(r.content ?? r.comment ?? r.text ?? r.body ?? '').trim().slice(0, 2000);
      if (!content) return;
      const authorName = String(r.author_name ?? r.name ?? r.author ?? (isAdmin ? 'Admin' : 'Pembaca')).trim().slice(0, 60) || 'Pembaca';
      const hoursAgo = clampHours(r.hours_ago ?? r.hoursAgo, Math.max(2, (items.length - idx) * 7));
      const replies: NonNullable<SeedThreadInput['replies']> = [];

      const collect = (arr: unknown) => {
        if (!Array.isArray(arr)) return;
        for (const sub of arr) {
          if (!sub || typeof sub !== 'object') continue;
          const sr = sub as Record<string, unknown>;
          const sAdmin = Boolean(sr.is_admin ?? sr.isAdmin);
          const sContent = String(sr.content ?? sr.comment ?? sr.text ?? sr.body ?? '').trim().slice(0, 2000);
          if (sContent) {
            const sAuthor = String(sr.author_name ?? sr.name ?? sr.author ?? (sAdmin ? 'Admin' : 'Pembaca')).trim().slice(0, 60) || 'Pembaca';
            const fallback = Math.max(0.1, Math.round(hoursAgo * 0.65 * 100) / 100);
            const reqH = clampHours(sr.hours_ago ?? sr.hoursAgo, fallback);
            replies.push({
              author_name: sAuthor,
              content: sContent,
              is_admin: sAdmin,
              likes_count: clampLikes(sr.likes_count ?? sr.likes),
              hours_ago: reqH >= hoursAgo ? fallback : reqH,
            });
          }
          if (Array.isArray(sr.replies)) collect(sr.replies);
        }
      };
      collect(r.replies ?? r.children);

      threads.push({
        author_name: authorName,
        content,
        is_admin: isAdmin,
        likes_count: clampLikes(r.likes_count ?? r.likes),
        hours_ago: hoursAgo,
        replies: replies.slice(0, 12),
      });
    });
  }

  if (!threads.length) {
    throw new Error('Tidak ada komentar valid di dalam JSON.');
  }
  return threads.slice(0, 40);
}

export function buildAiSeederPrompt(opts: {
  domain: string;
  slug: string;
  count: number;
  structure: SeedStructure;
  lang: 'id' | 'en';
  tone: SeedTone;
  includeAdminReplies: boolean;
  pageTitle?: string;
  customBrief?: string;
}): string {
  const cleanSlug = opts.slug.startsWith('/') ? opts.slug : `/${opts.slug}`;
  const targetUrl = `https://${opts.domain}${cleanSlug}`;
  const safeCount = Math.min(25, Math.max(1, Math.round(opts.count || 6)));

  const structureText =
    opts.structure === 'plain'
      ? `Tepat ${safeCount} komentar utama (plain). Semua "replies" harus array kosong [].`
      : opts.structure === 'nested'
        ? `Total sekitar ${safeCount} komentar berformat 1-level nested (komentar utama beserta 1-2 balasan relevan di dalam "replies", maksimal 1 level).`
        : `Total sekitar ${safeCount} komentar campuran: sebagian berdiri sendiri ("replies": []), sebagian punya 1-2 balasan 1-level.`;

  const toneText: Record<SeedTone, string> = {
    natural: 'pertanyaan praktis, insight singkat, dan pengalaman pembaca sehari-hari',
    curious: 'pertanyaan spesifik lanjutan yang memancing diskusi pembaca lain',
    expert: 'diskusi teknis/analitis yang relevan dan padat',
    supportive: 'komentar apresiatif namun tetap spesifik ke topik halaman',
  };

  const lines = [
    `Buatkan ${safeCount} komentar dummy realistis untuk halaman: ${targetUrl}`,
  ];
  if (opts.pageTitle?.trim()) lines.push(`Judul halaman: ${opts.pageTitle.trim()}`);
  if (opts.customBrief?.trim()) lines.push(`Konteks topik: ${opts.customBrief.trim()}`);

  lines.push(
    '',
    'Aturan:',
    `- Bahasa: ${opts.lang === 'en' ? 'English natural conversational' : 'Bahasa Indonesia natural seperti komentar pembaca asli, bukan bahasa AI kaku'}.`,
    `- Struktur: ${structureText}`,
    `- Gaya: ${toneText[opts.tone]}. Panjang 1-3 kalimat per komentar, nama realistis bervariasi.`,
    opts.includeAdminReplies && opts.structure !== 'plain'
      ? '- Sertakan 1-2 balasan pemilik situs dengan "author_name": "Admin" dan "is_admin": true.'
      : '- Semua komentar dari pembaca ("is_admin": false).',
    '- Pastikan "hours_ago" balasan lebih kecil daripada komentar induknya, dan "likes_count" antara 0-6.',
    '',
    'Balas HANYA dengan 1 blok JSON valid berformat tepat seperti ini (untuk diimpor ke komen-db):',
    '```json',
    JSON.stringify(
      {
        domain: opts.domain,
        slug: cleanSlug,
        threads: [
          {
            author_name: opts.lang === 'en' ? 'Daniel Reed' : 'Bagus Pratama',
            content:
              opts.lang === 'en'
                ? 'Helpful breakdown! Did you test this setup with multiple subdomains?'
                : 'Penjelasannya jelas banget. Apakah cara ini langsung jalan kalau dipakai di beberapa subhalaman sekaligus?',
            is_admin: false,
            likes_count: 2,
            hours_ago: 28,
            replies:
              opts.structure === 'plain'
                ? []
                : [
                    {
                      author_name: 'Admin',
                      content:
                        opts.lang === 'en'
                          ? 'Yes, one setup handles all paths automatically.'
                          : 'Betul Mas, otomatis terpisah per URL halaman.',
                      is_admin: opts.includeAdminReplies,
                      likes_count: 1,
                      hours_ago: 22,
                    },
                  ],
          },
        ],
      },
      null,
      2,
    ),
    '```',
  );

  return lines.join('\n');
}

export interface AiChatLauncher {
  id: string;
  label: string;
  hint: string;
  url: string;
  autoPrefill: boolean;
}

export function buildAiChatLaunchers(prompt: string): AiChatLauncher[] {
  const encoded = encodeURIComponent(prompt);
  return [
    {
      id: 'chatgpt',
      label: 'ChatGPT',
      hint: 'Prompt terketik otomatis + disalin',
      url: `https://chatgpt.com/?q=${encoded}`,
      autoPrefill: true,
    },
    {
      id: 'claude',
      label: 'Claude',
      hint: 'Prompt terketik otomatis + disalin',
      url: `https://claude.ai/new?q=${encoded}`,
      autoPrefill: true,
    },
    {
      id: 'perplexity',
      label: 'Perplexity',
      hint: 'Bisa baca URL live + prompt terketik',
      url: `https://www.perplexity.ai/search?q=${encoded}`,
      autoPrefill: true,
    },
    {
      id: 'grok',
      label: 'Grok',
      hint: 'Prompt terketik otomatis + disalin',
      url: `https://grok.com/?q=${encoded}`,
      autoPrefill: true,
    },
    {
      id: 'gemini',
      label: 'Gemini Web',
      hint: 'Prompt disalin ke clipboard (tinggal Ctrl+V)',
      url: 'https://gemini.google.com/app',
      autoPrefill: false,
    },
  ];
}

function sqlString(val: string): string {
  return `'${String(val || '').replace(/'/g, "''")}'`;
}

function toSqlUtcDateTime(hoursAgo: number): string {
  const ms = Date.now() - Math.max(0.05, hoursAgo) * 3600 * 1000;
  return new Date(ms).toISOString().slice(0, 19).replace('T', ' ');
}

export function buildD1SeedSql(
  domain: string,
  slug: string,
  threads: SeedThreadInput[],
  status: 'approved' | 'pending',
): string {
  const cleanDomain = domain.trim().toLowerCase();
  const cleanSlug = slug.startsWith('/') ? slug.trim() : `/${slug.trim()}`;
  const statements: string[] = [
    `-- Import dummy comments for https://${cleanDomain}${cleanSlug} into D1 (komen-db)`,
  ];

  threads.forEach((t) => {
    const parentTs = toSqlUtcDateTime(t.hours_ago ?? 12);
    const parentLikes = Math.max(0, Math.round(t.likes_count || 0));
    const parentAdmin = t.is_admin ? 1 : 0;
    statements.push(
      `INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, is_admin, likes_count, status, created_at) VALUES (${sqlString(cleanDomain)}, ${sqlString(cleanSlug)}, NULL, ${sqlString(t.author_name)}, '', ${sqlString(t.content)}, ${parentAdmin}, ${parentLikes}, ${sqlString(status)}, ${sqlString(parentTs)});`,
    );

    if (t.replies && t.replies.length) {
      for (const r of t.replies) {
        const replyHours = Math.min(t.hours_ago ?? 12, r.hours_ago ?? 6);
        const replyTs = toSqlUtcDateTime(Math.max(0.05, replyHours === (t.hours_ago ?? 12) ? replyHours * 0.65 : replyHours));
        const replyLikes = Math.max(0, Math.round(r.likes_count || 0));
        const replyAdmin = r.is_admin ? 1 : 0;
        statements.push(
          `INSERT INTO comments (domain, page_slug, parent_id, author_name, author_email, content, is_admin, likes_count, status, created_at) VALUES (${sqlString(cleanDomain)}, ${sqlString(cleanSlug)}, (SELECT id FROM comments WHERE domain = ${sqlString(cleanDomain)} AND page_slug = ${sqlString(cleanSlug)} AND parent_id IS NULL ORDER BY id DESC LIMIT 1), ${sqlString(r.author_name)}, '', ${sqlString(r.content)}, ${replyAdmin}, ${replyLikes}, ${sqlString(status)}, ${sqlString(replyTs)});`,
        );
      }
    }
  });

  return statements.join('\n');
}
