import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FileUp,
  Globe,
  Heart,
  Lock,
  MessageSquarePlus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { SeedStructure, SeedTargetUrl, SeedThreadInput, SeedTone } from '../types';
import {
  buildAiChatLaunchers,
  buildAiSeederPrompt,
  buildD1SeedSql,
  parseSeedJsonInput,
} from '../utils/seedComments';

interface CommentSeederPanelProps {
  authRequired: boolean;
  adminToken: string;
  authError: boolean;
  hasGeminiKey: boolean;
  onSaveToken: (token: string) => void;
  onImported: () => Promise<void>;
  onPreviewThread: (domain: string, slug: string, lang: 'id' | 'en') => void;
  onGoToModeration: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function CommentSeederPanel({
  authRequired,
  adminToken,
  authError,
  hasGeminiKey,
  onSaveToken,
  onImported,
  onPreviewThread,
  onGoToModeration,
  onNotify,
}: CommentSeederPanelProps) {
  const [tokenInput, setTokenInput] = useState(adminToken);
  const [targets, setTargets] = useState<SeedTargetUrl[]>([]);
  const [serverHasGemini, setServerHasGemini] = useState(hasGeminiKey);
  const [loadingTargets, setLoadingTargets] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [tractionFilter, setTractionFilter] = useState<'all' | 'low' | 'active'>('all');

  const [targetDomain, setTargetDomain] = useState('blog.example.com');
  const [targetSlug, setTargetSlug] = useState('/panduan-cloudflare-d1');
  const [pageTitle, setPageTitle] = useState('');
  const [customBrief, setCustomBrief] = useState('');
  const [fetchingCtx, setFetchingCtx] = useState(false);

  const [count, setCount] = useState<number>(6);
  const [structure, setStructure] = useState<SeedStructure>('mixed');
  const [lang, setLang] = useState<'id' | 'en'>('id');
  const [tone, setTone] = useState<SeedTone>('natural');
  const [includeAdminReplies, setIncludeAdminReplies] = useState(true);
  const [showExternalPrompts, setShowExternalPrompts] = useState(!hasGeminiKey);

  const [generating, setGenerating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState<'approved' | 'pending'>('approved');
  const [jsonText, setJsonText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [lastImported, setLastImported] = useState<{
    domain: string;
    slug: string;
    total: number;
    parents: number;
    replies: number;
  } | null>(null);

  const authHeaders = useCallback((): Record<string, string> => {
    return adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
  }, [adminToken]);

  const loadTargets = useCallback(async () => {
    setLoadingTargets(true);
    try {
      const res = await fetch('/api/admin/seed-targets', { headers: authHeaders() });
      if (!res.ok) return;
      const data = (await res.json()) as { targets?: SeedTargetUrl[]; hasGeminiKey?: boolean };
      if (Array.isArray(data.targets)) {
        setTargets(data.targets);
        if (data.targets.length > 0 && !data.targets.some((t) => t.domain === targetDomain && t.slug === targetSlug)) {
          const first = data.targets[0];
          setTargetDomain(first.domain);
          setTargetSlug(first.slug);
          if (first.defaultLang === 'en' || first.defaultLang === 'id') {
            setLang(first.defaultLang);
          }
        }
      }
      if (typeof data.hasGeminiKey === 'boolean') {
        setServerHasGemini(data.hasGeminiKey);
      }
    } catch {
      // ignore initial load error
    } finally {
      setLoadingTargets(false);
    }
  }, [authHeaders, targetDomain, targetSlug]);

  useEffect(() => {
    if (!authRequired || (adminToken && !authError)) {
      void loadTargets();
    }
  }, [authRequired, adminToken, authError, loadTargets]);

  useEffect(() => {
    setServerHasGemini(hasGeminiKey);
    if (!hasGeminiKey) setShowExternalPrompts(true);
  }, [hasGeminiKey]);

  const filteredTargets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return targets.filter((t) => {
      if (tractionFilter === 'low' && t.approvedCount > 2) return false;
      if (tractionFilter === 'active' && t.approvedCount === 0) return false;
      if (q && !t.url.toLowerCase().includes(q) && !t.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [targets, searchQuery, tractionFilter]);

  const generatedPrompt = useMemo(
    () =>
      buildAiSeederPrompt({
        domain: targetDomain.trim() || 'blog.example.com',
        slug: targetSlug.trim() || '/',
        count,
        structure,
        lang,
        tone,
        includeAdminReplies,
        pageTitle,
        customBrief,
      }),
    [targetDomain, targetSlug, count, structure, lang, tone, includeAdminReplies, pageTitle, customBrief],
  );

  const aiLaunchers = useMemo(() => buildAiChatLaunchers(generatedPrompt), [generatedPrompt]);

  const parsedResult = useMemo<{ threads: SeedThreadInput[]; error: string | null }>(() => {
    if (!jsonText.trim()) return { threads: [], error: null };
    try {
      return { threads: parseSeedJsonInput(jsonText), error: null };
    } catch (err) {
      return {
        threads: [],
        error: err instanceof Error ? err.message : 'Format JSON belum valid.',
      };
    }
  }, [jsonText]);

  const parsedTotals = useMemo(() => {
    const parents = parsedResult.threads.length;
    const replies = parsedResult.threads.reduce((acc, t) => acc + (t.replies?.length || 0), 0);
    return { parents, replies, total: parents + replies };
  }, [parsedResult.threads]);

  if (authRequired && (!adminToken || authError)) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-slate-900">
          <Lock className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold">Admin Authentication</h2>
        </div>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">ADMIN_SECRET</code> to use the Dummy Comment Seeder.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveToken(tokenInput.trim());
          }}
          className="mt-4 space-y-3"
        >
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="ADMIN_SECRET"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  const copyText = async (id: string, text: string, okMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(okMsg);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      onNotify('Gagal menyalin ke clipboard.', 'err');
    }
  };

  const handleFetchContext = async () => {
    if (!targetDomain.trim()) return;
    setFetchingCtx(true);
    try {
      const res = await fetch('/api/admin/seed-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ domain: targetDomain.trim(), slug: targetSlug.trim() || '/' }),
      });
      if (!res.ok) {
        onNotify('Gagal mengambil info halaman.', 'err');
        return;
      }
      const data = (await res.json()) as {
        fetched?: boolean;
        title?: string;
        description?: string;
        error?: string;
      };
      if (data.title) setPageTitle(data.title);
      if (data.description && !customBrief.trim()) setCustomBrief(data.description);
      if (data.fetched) {
        onNotify('Konteks halaman berhasil diambil untuk memperkaya prompt.');
      } else {
        onNotify(data.error ? `Halaman tidak dapat dibaca (${data.error}) — isi topik manual jika perlu.` : 'Judul halaman tidak terdeteksi.', 'err');
      }
    } finally {
      setFetchingCtx(false);
    }
  };

  const handleGeminiGenerate = async () => {
    if (!targetDomain.trim()) {
      onNotify('Pilih atau masukkan domain target terlebih dahulu.', 'err');
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch('/api/admin/seed-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          domain: targetDomain.trim(),
          slug: targetSlug.trim() || '/',
          count,
          structure,
          lang,
          tone,
          includeAdminReplies,
          customBrief: [pageTitle.trim(), customBrief.trim()].filter(Boolean).join(' — '),
          fetchPageContext: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        threads?: SeedThreadInput[];
        pageContext?: { title?: string; description?: string };
      };
      if (!res.ok || !data.threads) {
        onNotify(data.error || 'Gagal generate komentar via Gemini.', 'err');
        return;
      }
      if (data.pageContext?.title && !pageTitle) setPageTitle(data.pageContext.title);
      const formatted = JSON.stringify(
        {
          domain: targetDomain.trim().toLowerCase(),
          slug: targetSlug.startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim()}`,
          threads: data.threads,
        },
        null,
        2,
      );
      setJsonText(formatted);
      onNotify(`Draft ${data.threads.length} thread komentar dibuat oleh Gemini.`);
    } finally {
      setGenerating(false);
    }
  };

  const handleImportToDb = async () => {
    if (!parsedResult.threads.length) {
      onNotify('Isi atau tempel JSON komentar terlebih dahulu.', 'err');
      return;
    }
    setImporting(true);
    try {
      const cleanSlug = targetSlug.trim() ? (targetSlug.trim().startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim()}`) : '/';
      const res = await fetch('/api/admin/seed-import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          domain: targetDomain.trim(),
          slug: cleanSlug,
          status: importStatus,
          threads: parsedResult.threads,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        domain?: string;
        slug?: string;
        totalInserted?: number;
        insertedParents?: number;
        insertedReplies?: number;
      };
      if (!res.ok) {
        onNotify(data.error || 'Gagal mengimpor komentar ke DB.', 'err');
        return;
      }
      setLastImported({
        domain: data.domain || targetDomain.trim(),
        slug: data.slug || cleanSlug,
        total: data.totalInserted || parsedTotals.total,
        parents: data.insertedParents || parsedTotals.parents,
        replies: data.insertedReplies || parsedTotals.replies,
      });
      onNotify(`Berhasil mengimpor ${data.totalInserted ?? parsedTotals.total} komentar ke komen-db & membersihkan cache!`);
      await Promise.all([onImported(), loadTargets()]);
    } finally {
      setImporting(false);
    }
  };

  const handleRemoveThread = (threadIdx: number) => {
    const next = parsedResult.threads.filter((_, i) => i !== threadIdx);
    setJsonText(
      next.length
        ? JSON.stringify(
            {
              domain: targetDomain.trim().toLowerCase(),
              slug: targetSlug.startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim()}`,
              threads: next,
            },
            null,
            2,
          )
        : '',
    );
  };

  const handleRemoveReply = (threadIdx: number, replyIdx: number) => {
    const next = parsedResult.threads.map((t, i) =>
      i !== threadIdx ? t : { ...t, replies: (t.replies || []).filter((_, ri) => ri !== replyIdx) },
    );
    setJsonText(
      JSON.stringify(
        {
          domain: targetDomain.trim().toLowerCase(),
          slug: targetSlug.startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim()}`,
          threads: next,
        },
        null,
        2,
      ),
    );
  };

  const handleUploadJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      setJsonText(text);
      onNotify(`File ${file.name} dimuat.`);
    } catch {
      onNotify('Gagal membaca file JSON.', 'err');
    } finally {
      e.target.value = '';
    }
  };

  const loadSampleJson = () => {
    const cleanSlug = targetSlug.startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim() || ''}`;
    const sample = {
      domain: targetDomain.trim().toLowerCase() || 'blog.example.com',
      slug: cleanSlug,
      threads: [
        {
          author_name: lang === 'en' ? 'Hannah Brooks' : 'Dimas Aditya',
          content:
            lang === 'en'
              ? 'Tried this approach on a static site today and the setup took less than a minute.'
              : 'Baru coba pasang di blog pribadi barusan, ternyata langsung muncul tanpa perlu atur server lagi.',
          is_admin: false,
          likes_count: 3,
          hours_ago: 38,
          replies:
            structure === 'plain'
              ? []
              : [
                  {
                    author_name: 'Admin',
                    content:
                      lang === 'en'
                        ? 'Glad it worked smoothly! Feel free to ask if you customize the theme colors.'
                        : 'Mantap Mas Dimas! Kalau mau sesuaikan warna widget tinggal tambah data-accent.',
                    is_admin: includeAdminReplies,
                    likes_count: 1,
                    hours_ago: 31,
                  },
                ],
        },
        {
          author_name: lang === 'en' ? 'Kevin Tran' : 'Nadia Putri',
          content:
            lang === 'en'
              ? 'Does the comment count affect initial page speed on mobile?'
              : 'Apakah aman buat skor PageSpeed di HP kalau komentar di artikel sudah puluhan?',
          is_admin: false,
          likes_count: 2,
          hours_ago: 19,
          replies: [],
        },
      ],
    };
    setJsonText(JSON.stringify(sample, null, 2));
  };

  return (
    <div className="space-y-6">
      {lastImported && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
          <div>
            <strong>{lastImported.total} komentar berhasil diimpor</strong> ({lastImported.parents} utama +{' '}
            {lastImported.replies} balasan 1-level) ke{' '}
            <code className="rounded bg-emerald-100 px-1.5 py-0.5 font-mono">
              {lastImported.domain}
              {lastImported.slug}
            </code>
            .
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPreviewThread(lastImported.domain, lastImported.slug, lang)}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
            >
              Lihat di Widget Preview
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onGoToModeration}
              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white px-3 py-1.5 font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Buka Moderation
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Column 1: Existing URLs in DB & Prompt / Gemini Config */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">1. Pilih URL Existing di DB</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pilih URL yang sudah terdaftar/pernah memuat widget untuk diberi traction komentar awal.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void loadTargets()}
                disabled={loadingTargets}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingTargets ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[160px]">
                <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari domain atau slug..."
                  className="w-full rounded-lg border border-slate-300 py-1.5 pl-8 pr-3 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px]">
                {(
                  [
                    ['all', 'Semua'],
                    ['low', 'Butuh Kickstart'],
                    ['active', 'Ramai'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTractionFilter(key)}
                    className={`rounded-md px-2 py-1 font-medium transition ${
                      tractionFilter === key ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 max-h-52 space-y-1.5 overflow-y-auto pr-1">
              {filteredTargets.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                  Belum ada URL cocok. Anda tetap bisa isi domain &amp; slug secara manual di bawah.
                </div>
              ) : (
                filteredTargets.map((t) => {
                  const selected =
                    t.domain === targetDomain.trim().toLowerCase() &&
                    t.slug === (targetSlug.trim().startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim()}`);
                  return (
                    <button
                      key={`${t.domain}::${t.slug}`}
                      type="button"
                      onClick={() => {
                        setTargetDomain(t.domain);
                        setTargetSlug(t.slug);
                        if (t.defaultLang === 'en' || t.defaultLang === 'id') {
                          setLang(t.defaultLang);
                        }
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition ${
                        selected
                          ? 'border-blue-300 bg-blue-50/80 ring-1 ring-blue-200'
                          : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/80'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono text-xs font-semibold text-slate-900">
                          {t.domain}
                          {t.slug}
                        </div>
                        {t.label && <div className="truncate text-[11px] text-slate-500">{t.label}</div>}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5 text-[11px]">
                        <span
                          className={`rounded px-1.5 py-0.5 font-semibold ${
                            t.approvedCount === 0
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {t.approvedCount} tayang
                        </span>
                        {t.pendingCount > 0 && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 font-medium text-slate-700">
                            {t.pendingCount} pending
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="mt-4 grid gap-2.5 border-t border-slate-100 pt-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">Domain Target</label>
                <input
                  type="text"
                  value={targetDomain}
                  onChange={(e) => setTargetDomain(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none"
                  placeholder="blog.example.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">Slug Halaman</label>
                <input
                  type="text"
                  value={targetSlug}
                  onChange={(e) => setTargetSlug(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-mono focus:border-blue-600 focus:outline-none"
                  placeholder="/artikel-pertama"
                />
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between gap-2">
              <span className="truncate text-[11px] text-slate-500">
                URL:{' '}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-slate-700">
                  https://{targetDomain || 'domain'}{targetSlug.startsWith('/') ? targetSlug : `/${targetSlug}`}
                </code>
              </span>
              <button
                type="button"
                onClick={() => void handleFetchContext()}
                disabled={fetchingCtx || !targetDomain.trim()}
                className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <Globe className="h-3 w-3" />
                {fetchingCtx ? 'Membaca...' : 'Ambil Judul URL'}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900">2. Teknik &amp; Gaya Komentar</h2>
              <span
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                  serverHasGemini ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-800'
                }`}
              >
                {serverHasGemini ? 'Gemini API Siap' : 'Mode Prompt Chat AI'}
              </span>
            </div>

            <div className="mt-3.5 space-y-3">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">Target Jumlah</label>
                  <div className="flex gap-1">
                    {[3, 6, 10, 15].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setCount(n)}
                        className={`flex-1 rounded-lg border py-1.5 text-xs font-semibold transition ${
                          count === n
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">Bahasa</label>
                  <div className="grid grid-cols-2 gap-1">
                    {(['id', 'en'] as const).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setLang(l)}
                        className={`rounded-lg border py-1.5 text-xs font-semibold uppercase transition ${
                          lang === l
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Struktur Komentar (Maks. 1 Level)
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['mixed', 'Campuran'],
                      ['plain', 'Plain Saja'],
                      ['nested', '1-Level Nested'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStructure(val)}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                        structure === val
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">Gaya Diskusi</label>
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value as SeedTone)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                  >
                    <option value="natural">Natural &amp; Sehari-hari</option>
                    <option value="curious">Penasaran &amp; Bertanya</option>
                    <option value="expert">Teknis &amp; Analitis</option>
                    <option value="supportive">Suportif &amp; Ramah</option>
                  </select>
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 text-xs text-slate-700">
                    <input
                      type="checkbox"
                      checked={includeAdminReplies}
                      disabled={structure === 'plain'}
                      onChange={(e) => setIncludeAdminReplies(e.target.checked)}
                      className="rounded border-slate-300"
                    />
                    <span>Sertakan balasan Admin</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                  Judul / Konteks Artikel (Opsional)
                </label>
                <input
                  type="text"
                  value={pageTitle}
                  onChange={(e) => setPageTitle(e.target.value)}
                  placeholder="Misal: Cara Optimasi Kecepatan Blog Static"
                  className="mb-2 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
                <textarea
                  value={customBrief}
                  onChange={(e) => setCustomBrief(e.target.value)}
                  rows={2}
                  placeholder="Tambahkan poin penting artikel agar komentar dummy terasa sangat relevan..."
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
                />
              </div>

              {serverHasGemini && (
                <button
                  type="button"
                  onClick={() => void handleGeminiGenerate()}
                  disabled={generating || !targetDomain.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  {generating ? 'Sedang Membuat Komentar via Gemini...' : 'Generate Otomatis via Gemini AI'}
                </button>
              )}

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800">
                    {serverHasGemini ? 'Atau Buka Prompt di Chat AI Lain (1-Klik)' : 'Prompt Otomatis 1-Klik ke Chat AI'}
                  </span>
                  {serverHasGemini && (
                    <button
                      type="button"
                      onClick={() => setShowExternalPrompts((v) => !v)}
                      className="text-[11px] font-semibold text-blue-600 hover:underline"
                    >
                      {showExternalPrompts ? 'Tutup' : 'Tampilkan'}
                    </button>
                  )}
                </div>

                {(showExternalPrompts || !serverHasGemini) && (
                  <div className="mt-2.5 space-y-2.5">
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      Klik salah satu AI di bawah — prompt langsung tersalin ke clipboard dan otomatis terketik di kotak chat untuk URL{' '}
                      <code className="rounded bg-white px-1 font-mono text-slate-800">{targetSlug || '/'}</code>. Setelah AI membalas JSON, tempel hasilnya di panel sebelah kanan.
                    </p>

                    <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
                      {aiLaunchers.map((ai) => (
                        <a
                          key={ai.id}
                          href={ai.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={ai.hint}
                          onClick={() =>
                            void copyText(
                              `ai-${ai.id}`,
                              generatedPrompt,
                              ai.autoPrefill
                                ? `Prompt terisi & disalin untuk ${ai.label}.`
                                : `Prompt disalin — tekan Ctrl+V di ${ai.label}.`,
                            )
                          }
                          className="inline-flex items-center justify-between gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <span>{ai.label}</span>
                          <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                        </a>
                      ))}
                    </div>

                    <div className="relative">
                      <pre className="max-h-40 overflow-auto rounded-lg bg-slate-900 p-2.5 text-[11px] leading-relaxed text-slate-100">
                        <code>{generatedPrompt}</code>
                      </pre>
                      <button
                        type="button"
                        onClick={() => void copyText('prompt', generatedPrompt, 'Prompt Chat AI disalin.')}
                        className="mt-2 inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        {copiedId === 'prompt' ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                        {copiedId === 'prompt' ? 'Prompt Disalin' : 'Salin Prompt Saja'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: JSON Editor, Visual Thread Preview & Direct DB Import */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">3. Data JSON &amp; Pratinjau Thread</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Hasil Gemini atau tempelan JSON dari Chat AI otomatis divalidasi (maksimal 1 level balasan) sebelum masuk ke{' '}
                  <code className="rounded bg-slate-100 px-1">komen-db</code>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={loadSampleJson}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Contoh JSON
                </button>
                <label className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100">
                  <FileUp className="h-3 w-3" />
                  Upload .json
                  <input type="file" accept=".json,.txt,application/json" onChange={handleUploadJsonFile} className="hidden" />
                </label>
              </div>
            </div>

            <textarea
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              rows={9}
              placeholder='Tempel hasil JSON dari Gemini / ChatGPT / Claude / Perplexity di sini (boleh langsung blok ```json ... ```)...'
              className="mt-3 w-full rounded-lg border border-slate-300 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />

            {parsedResult.error && (
              <div className="mt-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {parsedResult.error}
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-slate-700">Status Impor:</span>
                <select
                  value={importStatus}
                  onChange={(e) => setImportStatus(e.target.value === 'pending' ? 'pending' : 'approved')}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                >
                  <option value="approved">Approved (Langsung Tayang &amp; Purge Cache)</option>
                  <option value="pending">Pending (Masuk Moderasi)</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!parsedResult.threads.length}
                  onClick={() =>
                    void copyText(
                      'json',
                      JSON.stringify(
                        {
                          domain: targetDomain.trim().toLowerCase(),
                          slug: targetSlug.startsWith('/') ? targetSlug.trim() : `/${targetSlug.trim()}`,
                          threads: parsedResult.threads,
                        },
                        null,
                        2,
                      ),
                      'JSON tervalidasi disalin.',
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  {copiedId === 'json' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  Salin JSON
                </button>
                <button
                  type="button"
                  disabled={!parsedResult.threads.length}
                  onClick={() =>
                    void copyText(
                      'sql',
                      buildD1SeedSql(targetDomain, targetSlug || '/', parsedResult.threads, importStatus),
                      'SQL INSERT untuk D1 komen-db disalin.',
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                >
                  {copiedId === 'sql' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Code2 className="h-3.5 w-3.5" />}
                  Salin SQL D1
                </button>
                <button
                  type="button"
                  disabled={importing || !parsedResult.threads.length || !targetDomain.trim()}
                  onClick={() => void handleImportToDb()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-40"
                >
                  <Database className="h-3.5 w-3.5" />
                  {importing
                    ? 'Mengimpor...'
                    : `Impor ke DB (${parsedTotals.total})`}
                </button>
              </div>
            </div>

            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">
                  Pratinjau Struktur ({parsedTotals.parents} komentar utama + {parsedTotals.replies} balasan 1-level)
                </span>
                {parsedTotals.total > 0 && (
                  <button
                    type="button"
                    onClick={() => setJsonText('')}
                    className="text-[11px] font-medium text-slate-500 hover:text-red-600"
                  >
                    Bersihkan
                  </button>
                )}
              </div>

              {parsedResult.threads.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-8 text-center text-xs text-slate-500">
                  <MessageSquarePlus className="mx-auto mb-2 h-6 w-6 text-slate-400" />
                  Belum ada draft komentar. Generate via Gemini atau tempel JSON dari Chat AI untuk melihat pratinjau sebelum impor.
                </div>
              ) : (
                <div className="max-h-[420px] space-y-3 overflow-y-auto pr-1">
                  {parsedResult.threads.map((t, idx) => (
                    <div key={`${t.author_name}-${idx}`} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-bold text-slate-900">{t.author_name}</span>
                          {t.is_admin && (
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                              Admin
                            </span>
                          )}
                          <span className="text-[11px] text-slate-500">{t.hours_ago ?? 12} jam lalu</span>
                          {(t.likes_count || 0) > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-rose-600">
                              <Heart className="h-3 w-3 fill-current" />
                              {t.likes_count}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveThread(idx)}
                          title="Hapus thread ini"
                          className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-1.5 whitespace-pre-wrap text-xs leading-relaxed text-slate-800">{t.content}</p>

                      {t.replies && t.replies.length > 0 && (
                        <div className="mt-2.5 space-y-2 border-l-2 border-blue-200 pl-3">
                          {t.replies.map((r, rIdx) => (
                            <div key={`${r.author_name}-${rIdx}`} className="rounded-md border border-slate-200 bg-white p-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-semibold text-slate-900">{r.author_name}</span>
                                  {r.is_admin && (
                                    <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-800">
                                      Admin
                                    </span>
                                  )}
                                  <span className="text-[11px] text-slate-500">{r.hours_ago ?? 6} jam lalu</span>
                                  {(r.likes_count || 0) > 0 && (
                                    <span className="inline-flex items-center gap-1 text-[11px] text-rose-600">
                                      <Heart className="h-3 w-3 fill-current" />
                                      {r.likes_count}
                                    </span>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveReply(idx, rIdx)}
                                  title="Hapus balasan ini"
                                  className="rounded p-0.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                              <p className="mt-1 whitespace-pre-wrap text-xs text-slate-700">{r.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
