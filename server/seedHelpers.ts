import { GoogleGenAI } from '@google/genai';

export type SeedStructure = 'mixed' | 'plain' | 'nested';
export type SeedTone = 'natural' | 'curious' | 'expert' | 'supportive';

export interface SeedReplyInput {
  author_name: string;
  content: string;
  is_admin?: boolean;
  likes_count?: number;
  hours_ago?: number;
}

export interface SeedThreadInput {
  author_name: string;
  content: string;
  is_admin?: boolean;
  likes_count?: number;
  hours_ago?: number;
  replies?: SeedReplyInput[];
}

export interface PageContextInfo {
  fetched: boolean;
  url: string;
  title: string;
  description: string;
  excerpt: string;
  error?: string;
}

let cachedAiClient: { key: string; client: GoogleGenAI } | null = null;

function getGeminiClient(apiKey: string): GoogleGenAI {
  const cleanKey = apiKey.trim();
  if (!cachedAiClient || cachedAiClient.key !== cleanKey) {
    cachedAiClient = {
      key: cleanKey,
      client: new GoogleGenAI({
        apiKey: cleanKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      }),
    };
  }
  return cachedAiClient.client;
}

function decodeBasicHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchPageContextSafe(
  domain: string,
  slug: string,
  isBlockedHost: (host: string) => boolean,
): Promise<PageContextInfo> {
  const cleanSlug = slug.startsWith('/') ? slug : `/${slug}`;
  const targetUrl = `https://${domain}${cleanSlug}`;
  if (!domain || isBlockedHost(domain)) {
    return {
      fetched: false,
      url: targetUrl,
      title: '',
      description: '',
      excerpt: '',
      error: 'Host lokal/privat tidak diambil otomatis.',
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3800);
  try {
    let currentUrl = targetUrl;
    let res: Response | null = null;
    for (let hop = 0; hop < 3; hop++) {
      const parsed = new URL(currentUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        return { fetched: false, url: targetUrl, title: '', description: '', excerpt: '' };
      }
      const hopHost = parsed.hostname.toLowerCase();
      if (isBlockedHost(hopHost) || hopHost !== domain.toLowerCase()) {
        return { fetched: false, url: targetUrl, title: '', description: '', excerpt: '' };
      }
      res = await fetch(parsed.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: { 'User-Agent': 'komen.web.id-context/1.0' },
      });
      if (res.status >= 300 && res.status < 400) {
        const loc = res.headers.get('location');
        if (!loc) break;
        currentUrl = new URL(loc, parsed.toString()).toString();
        continue;
      }
      break;
    }

    if (!res || !res.ok) {
      return {
        fetched: false,
        url: targetUrl,
        title: '',
        description: '',
        excerpt: '',
        error: res ? `HTTP ${res.status}` : 'No response',
      };
    }

    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct && !ct.includes('text/html') && !ct.includes('application/xhtml')) {
      return { fetched: false, url: targetUrl, title: '', description: '', excerpt: '' };
    }

    const html = (await res.text()).slice(0, 130000);
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const descMatch =
      html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i) ||
      html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["'][^>]*>/i) ||
      html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i);
    const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);

    const strippedBody = decodeBasicHtmlEntities(
      html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
        .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
        .replace(/<[^>]+>/g, ' '),
    ).slice(0, 750);

    const title = decodeBasicHtmlEntities((titleMatch?.[1] || h1Match?.[1] || '').replace(/<[^>]+>/g, ' ')).slice(0, 180);
    const description = decodeBasicHtmlEntities(descMatch?.[1] || '').slice(0, 320);

    return {
      fetched: Boolean(title || description || strippedBody),
      url: targetUrl,
      title,
      description,
      excerpt: strippedBody,
    };
  } catch (err) {
    return {
      fetched: false,
      url: targetUrl,
      title: '',
      description: '',
      excerpt: '',
      error: err instanceof Error ? err.message : 'Unreachable',
    };
  } finally {
    clearTimeout(timer);
  }
}

function clampHoursAgo(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(2160, Math.max(0.05, Math.round(n * 100) / 100));
}

function clampLikes(raw: unknown): number {
  const n = Number.parseInt(String(raw ?? '0'), 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(999, n);
}

function cleanAuthor(raw: unknown, isAdmin = false): string {
  const s = String(raw ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
  if (s) return s;
  return isAdmin ? 'Admin' : 'Pembaca';
}

function cleanContent(raw: unknown): string {
  return String(raw ?? '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, 2000);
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
    const start =
      firstObj === -1 ? firstArr : firstArr === -1 ? firstObj : Math.min(firstObj, firstArr);
    const lastObj = trimmed.lastIndexOf('}');
    const lastArr = trimmed.lastIndexOf(']');
    const end = Math.max(lastObj, lastArr);
    if (start !== -1 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1));
    }
    throw new Error('Format JSON tidak valid. Pastikan output AI berupa objek/array JSON.');
  }
}

export function normalizeSeedPayload(rawPayload: unknown): SeedThreadInput[] {
  const parsed = typeof rawPayload === 'string' ? extractJsonFromText(rawPayload) : rawPayload;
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
    throw new Error('Tidak ada daftar komentar (threads / comments) ditemukan pada JSON.');
  }

  // Support both nested structure (threads with replies) and flat parent_id/id arrays
  const looksFlat = items.some(
    (it) => it && typeof it === 'object' && ('parent_id' in it || 'reply_to' in it) && !('replies' in it),
  );

  let threads: SeedThreadInput[] = [];

  if (looksFlat) {
    const byId = new Map<string, SeedThreadInput>();
    const roots: SeedThreadInput[] = [];
    const childQueue: Array<{ parentKey: string; item: Record<string, unknown> }> = [];

    items.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const r = rawItem as Record<string, unknown>;
      const parentRef = r.parent_id ?? r.reply_to;
      const isReply = parentRef !== null && parentRef !== undefined && String(parentRef).trim() !== '';
      if (isReply) {
        childQueue.push({ parentKey: String(parentRef), item: r });
        return;
      }
      const isAdmin = Boolean(r.is_admin ?? r.isAdmin);
      const content = cleanContent(r.content ?? r.comment ?? r.text ?? r.body);
      if (!content) return;
      const node: SeedThreadInput = {
        author_name: cleanAuthor(r.author_name ?? r.name ?? r.author, isAdmin),
        content,
        is_admin: isAdmin,
        likes_count: clampLikes(r.likes_count ?? r.likes),
        hours_ago: clampHoursAgo(r.hours_ago ?? r.hoursAgo, Math.max(1, (items.length - idx) * 6)),
        replies: [],
      };
      const key = String(r.id ?? r.temp_id ?? idx + 1);
      byId.set(key, node);
      roots.push(node);
    });

    childQueue.forEach(({ parentKey, item }) => {
      const parent = byId.get(parentKey) || roots[0];
      if (!parent) return;
      const isAdmin = Boolean(item.is_admin ?? item.isAdmin);
      const content = cleanContent(item.content ?? item.comment ?? item.text ?? item.body);
      if (!content) return;
      const parentHours = parent.hours_ago ?? 12;
      const fallbackReplyHours = Math.max(0.1, Math.round((parentHours * 0.65) * 100) / 100);
      const requested = clampHoursAgo(item.hours_ago ?? item.hoursAgo, fallbackReplyHours);
      const safeHours = requested >= parentHours ? fallbackReplyHours : requested;
      parent.replies = parent.replies || [];
      parent.replies.push({
        author_name: cleanAuthor(item.author_name ?? item.name ?? item.author, isAdmin),
        content,
        is_admin: isAdmin,
        likes_count: clampLikes(item.likes_count ?? item.likes),
        hours_ago: safeHours,
      });
    });

    threads = roots;
  } else {
    const collectFlatReplies = (rawReplies: unknown, parentHours: number): SeedReplyInput[] => {
      if (!Array.isArray(rawReplies)) return [];
      const out: SeedReplyInput[] = [];
      const walk = (arr: unknown[]) => {
        for (const sub of arr) {
          if (!sub || typeof sub !== 'object') continue;
          const r = sub as Record<string, unknown>;
          const isAdmin = Boolean(r.is_admin ?? r.isAdmin);
          const content = cleanContent(r.content ?? r.comment ?? r.text ?? r.body);
          if (content) {
            const fallbackReplyHours = Math.max(0.1, Math.round((parentHours * 0.65) * 100) / 100);
            const requested = clampHoursAgo(r.hours_ago ?? r.hoursAgo, fallbackReplyHours);
            const safeHours = requested >= parentHours ? fallbackReplyHours : requested;
            out.push({
              author_name: cleanAuthor(r.author_name ?? r.name ?? r.author, isAdmin),
              content,
              is_admin: isAdmin,
              likes_count: clampLikes(r.likes_count ?? r.likes),
              hours_ago: safeHours,
            });
          }
          // Enforce max 1 nesting level: flatten any accidental deeper replies into parent's replies
          if (Array.isArray(r.replies)) walk(r.replies);
        }
      };
      walk(rawReplies);
      return out.slice(0, 12);
    };

    items.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const r = rawItem as Record<string, unknown>;
      const isAdmin = Boolean(r.is_admin ?? r.isAdmin);
      const content = cleanContent(r.content ?? r.comment ?? r.text ?? r.body);
      if (!content) return;
      const hoursAgo = clampHoursAgo(r.hours_ago ?? r.hoursAgo, Math.max(2, (items.length - idx) * 7));
      const replies = collectFlatReplies(r.replies ?? r.children, hoursAgo);
      threads.push({
        author_name: cleanAuthor(r.author_name ?? r.name ?? r.author, isAdmin),
        content,
        is_admin: isAdmin,
        likes_count: clampLikes(r.likes_count ?? r.likes),
        hours_ago: hoursAgo,
        replies,
      });
    });
  }

  const trimmed = threads.slice(0, 40);
  if (!trimmed.length) {
    throw new Error('Tidak ada komentar valid yang dapat diimpor.');
  }
  return trimmed;
}

export async function generateSeedThreadsWithGemini(opts: {
  apiKey: string;
  domain: string;
  slug: string;
  count: number;
  structure: SeedStructure;
  lang: 'id' | 'en';
  tone: SeedTone;
  includeAdminReplies: boolean;
  customBrief?: string;
  pageContext?: PageContextInfo;
}): Promise<SeedThreadInput[]> {
  const ai = getGeminiClient(opts.apiKey);
  const safeCount = Math.min(25, Math.max(1, Math.round(opts.count || 6)));
  const cleanSlug = opts.slug.startsWith('/') ? opts.slug : `/${opts.slug}`;
  const targetUrl = `https://${opts.domain}${cleanSlug}`;

  const structureRule =
    opts.structure === 'plain'
      ? `Buat tepat ${safeCount} komentar utama (plain). Semua item memiliki array "replies": [] (kosong).`
      : opts.structure === 'nested'
        ? `Buat diskusi bertingkat (1-level nested) dengan total sekitar ${safeCount} komentar keseluruhan (kombinasi komentar utama + 1–2 balasan pada tiap komentar utama, maksimal 1 level kedalaman).`
        : `Buat campuran natural (plain + 1-level nested) dengan total sekitar ${safeCount} komentar keseluruhan: sebagian komentar berdiri sendiri (replies: []), sebagian lainnya memicu 1–2 balasan relevan (maksimal 1 level kedalaman).`;

  const toneMap: Record<SeedTone, string> = {
    natural: 'campuran pertanyaan praktis, tanggapan singkat, dan pengalaman pribadi pembaca sehari-hari',
    curious: 'pembaca yang penasaran dan mengajukan pertanyaan spesifik lanjutan terkait isi halaman',
    expert: 'diskusi teknis/analitis yang berbobot namun tetap ramah dan ringkas',
    supportive: 'komentar apresiatif, relatable, dan memancing pembaca lain ikut nimbrung',
  };

  const langLabel = opts.lang === 'en' ? 'English (natural conversational)' : 'Bahasa Indonesia (natural seperti pembaca blog/komunitas asli, tidak kaku)';

  const contextParts: string[] = [`Target URL: ${targetUrl}`];
  if (opts.pageContext?.title) contextParts.push(`Judul Halaman: ${opts.pageContext.title}`);
  if (opts.pageContext?.description) contextParts.push(`Deskripsi: ${opts.pageContext.description}`);
  if (opts.pageContext?.excerpt) contextParts.push(`Cuplikan Konten: ${opts.pageContext.excerpt}`);
  if (opts.customBrief?.trim()) contextParts.push(`Konteks Tambahan Admin: ${opts.customBrief.trim()}`);

  const prompt = [
    `Buat daftar komentar pembaca yang realistis untuk membangun diskusi awal (kickstart traction) pada artikel berikut:`,
    contextParts.join('\n'),
    '',
    `Aturan wajib:`,
    `1. Bahasa komentar: ${langLabel}.`,
    `2. Struktur: ${structureRule}`,
    `3. Gaya diskusi: ${toneMap[opts.tone]}.`,
    `4. Hindari klise AI seperti "Artikel yang sangat informatif sekali!", "Terima kasih telah berbagi", atau pujian generik berlebihan. Buat spesifik ke topik URL/judul/slug.`,
    `5. Panjang bervariasi secara alami (1–3 kalimat singkat per komentar), nama penulis beragam & realistis.`,
    opts.includeAdminReplies && opts.structure !== 'plain'
      ? `6. Sertakan 1–2 balasan dari pemilik situs dengan "author_name": "Admin" dan "is_admin": true pada balasan yang relevan.`
      : `6. Semua komentar berasal dari pembaca ("is_admin": false).`,
    `7. Atur "hours_ago" bervariasi mundur antara 2 sampai 168 jam lalu, dan pastikan balasan ("replies") selalu memiliki "hours_ago" lebih kecil (lebih baru) daripada komentar induknya.`,
    `8. Isi "likes_count" secara wajar (0 sampai 6) agar interaksi terlihat hidup secara organik.`,
  ].join('\n');

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    store: false,
    system_instruction:
      'You generate realistic, human-sounding reader comments and 1-level replies in strict JSON format for blog and website comment threads.',
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          threads: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                author_name: { type: 'string' },
                content: { type: 'string' },
                is_admin: { type: 'boolean' },
                likes_count: { type: 'integer' },
                hours_ago: { type: 'number' },
                replies: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      author_name: { type: 'string' },
                      content: { type: 'string' },
                      is_admin: { type: 'boolean' },
                      likes_count: { type: 'integer' },
                      hours_ago: { type: 'number' },
                    },
                    required: ['author_name', 'content', 'hours_ago'],
                  },
                },
              },
              required: ['author_name', 'content', 'hours_ago', 'replies'],
            },
          },
        },
        required: ['threads'],
      },
    },
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Gemini mengembalikan respons kosong.');
  }
  return normalizeSeedPayload(rawText);
}
