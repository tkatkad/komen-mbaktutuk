import { useEffect, useRef, useState } from 'react';
import { Check, Copy, RefreshCw, Globe, FileText, Languages, ArrowRight } from 'lucide-react';
import type { DomainRecord } from '../types';

interface WidgetPreviewProps {
  apiBase: string;
  domains: DomainRecord[];
  onGoToModeration: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function WidgetPreview({ apiBase, domains, onGoToModeration, onNotify }: WidgetPreviewProps) {
  const [selectedDomain, setSelectedDomain] = useState('blog.example.com');
  const [slug, setSlug] = useState('/panduan-cloudflare-d1');
  const [lang, setLang] = useState<'auto' | 'id' | 'en'>('id');
  const [perPage, setPerPage] = useState<number>(2);
  const [reloadTick, setReloadTick] = useState(0);
  const [cacheStatus, setCacheStatus] = useState<string>('—');
  const [submittedAlert, setSubmittedAlert] = useState(false);
  const [copied, setCopied] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clean = selectedDomain.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').replace(/:\d+$/, '');
    if (!clean || !clean.includes('.') || clean === 'localhost' || clean.endsWith('.local')) {
      setVerifyCode('');
      return;
    }
    let active = true;
    fetch(`/api/owner/challenge?domain=${encodeURIComponent(clean)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { verifyCode?: string } | null) => {
        if (active && data?.verifyCode) setVerifyCode(data.verifyCode);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [selectedDomain]);

  const clearKomenPageParam = () => {
    try {
      const u = new URL(window.location.href);
      if (u.searchParams.has('komen_page')) {
        u.searchParams.delete('komen_page');
        window.history.replaceState(null, '', u.toString());
      }
    } catch {
      // Ignore history errors in restricted frames
    }
  };

  useEffect(() => {
    const onLoaded = (e: Event) => {
      const detail = (e as CustomEvent<{ cacheStatus?: string }>).detail;
      if (detail?.cacheStatus) {
        setCacheStatus(detail.cacheStatus);
      }
    };
    const onSubmitted = () => {
      setSubmittedAlert(true);
    };
    window.addEventListener('komen:loaded', onLoaded);
    window.addEventListener('komen:submitted', onSubmitted);
    return () => {
      window.removeEventListener('komen:loaded', onLoaded);
      window.removeEventListener('komen:submitted', onSubmitted);
    };
  }, []);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    host.innerHTML = '';
    setCacheStatus('...');

    const thread = document.createElement('div');
    thread.id = 'komen-thread';
    thread.dataset.domain = selectedDomain;
    thread.dataset.slug = slug;
    if (lang !== 'auto') {
      thread.dataset.lang = lang;
    }
    thread.dataset.perPage = String(Math.min(50, Math.max(1, perPage || 10)));
    host.appendChild(thread);

    const script = document.createElement('script');
    script.src = `/embed.js?t=${Date.now()}`;
    script.async = true;
    host.appendChild(script);

    return () => {
      host.innerHTML = '';
    };
  }, [selectedDomain, slug, lang, perPage, reloadTick]);

  const langAttr = lang === 'auto' ? '' : ` data-lang="${lang}"`;
  const perPageAttr = perPage !== 10 ? ` data-per-page="${perPage}"` : '';
  const verifyAttr = verifyCode ? ` data-verify="${verifyCode}"` : '';
  const snippet = `<div id="komen-thread" data-domain="${selectedDomain}" data-slug="${slug}"${langAttr}${perPageAttr}${verifyAttr}></div>\n<script src="${apiBase}/embed.js" async></script>`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      onNotify('Embed snippet copied.');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify('Copy failed — select text manually.', 'err');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">Widget Simulator</h2>
          <p className="mt-1 text-xs text-slate-500">
            Test the live <code className="rounded bg-slate-100 px-1 py-0.5">/embed.js</code> script across domains, slugs, and languages.
          </p>

          <div className="mt-4 space-y-3.5">
            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Globe className="h-3.5 w-3.5 text-slate-400" />
                Domain
              </label>
              <input
                type="text"
                value={selectedDomain}
                onChange={(e) => {
                  clearKomenPageParam();
                  setSelectedDomain(e.target.value);
                }}
                list="registered-domains"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="blog.example.com"
              />
              <datalist id="registered-domains">
                {domains.map((d) => (
                  <option key={d.domain} value={d.domain} />
                ))}
              </datalist>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {domains.slice(0, 4).map((d) => (
                  <button
                    key={d.domain}
                    type="button"
                    onClick={() => {
                      clearKomenPageParam();
                      setSelectedDomain(d.domain);
                      if (d.domain === 'notes.example.org') {
                        setSlug('/hello-world');
                        setLang('en');
                      } else if (d.domain === 'blog.example.com') {
                        setSlug('/panduan-cloudflare-d1');
                        setLang('id');
                      }
                    }}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${
                      selectedDomain === d.domain
                        ? 'border-blue-200 bg-blue-50 text-blue-700'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {d.domain}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <FileText className="h-3.5 w-3.5 text-slate-400" />
                Page Slug
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  clearKomenPageParam();
                  setSlug(e.target.value);
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                placeholder="/artikel-pertama"
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Languages className="h-3.5 w-3.5 text-slate-400" />
                Language (<code className="text-[11px]">data-lang</code>)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['id', 'en', 'auto'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setLang(option)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium uppercase transition ${
                      lang === option
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 flex items-center justify-between text-xs font-medium text-slate-700">
                <span>
                  Comments Per Page (<code className="text-[11px]">data-per-page</code>)
                </span>
                <span className="text-[11px] font-normal text-slate-400">default: 10</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={perPage}
                  onChange={(e) => {
                    clearKomenPageParam();
                    const v = parseInt(e.target.value, 10);
                    setPerPage(Number.isFinite(v) ? Math.min(50, Math.max(1, v)) : 10);
                  }}
                  className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
                <div className="flex flex-1 gap-1.5">
                  {[2, 5, 10].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        clearKomenPageParam();
                        setPerPage(preset);
                      }}
                      className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                        perPage === preset
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Counts top-level comments only so replies always stay grouped with their parent.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((t) => t + 1)}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Reload Thread (Test Cache)
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Embed Snippet</h3>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-100">
            <code>{snippet}</code>
          </pre>
          <p className="mt-2.5 text-xs text-slate-500">
            On your own sites, you can omit <code className="rounded bg-slate-100 px-1">data-domain</code> and{' '}
            <code className="rounded bg-slate-100 px-1">data-slug</code> to detect them automatically from{' '}
            <code className="rounded bg-slate-100 px-1">window.location</code>. Keeping{' '}
            <code className="rounded bg-slate-100 px-1">data-verify</code> lets you claim &amp; approve comments in{' '}
            <code className="rounded bg-slate-100 px-1">/kelola</code> with no extra edit.
          </p>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="truncate font-mono text-slate-700">
                  {selectedDomain}
                  {slug}
                </span>
              </div>
              <h2 className="mt-0.5 text-base font-semibold text-slate-900">Live Embedded Thread</h2>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  cacheStatus === 'HIT'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : cacheStatus === 'MISS'
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                Cache: {cacheStatus}
              </span>
            </div>
          </div>

          {submittedAlert && (
            <div className="mx-5 mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs text-blue-800">
              <span>New comment queued as pending. Approve it in Moderation to purge the cache and publish it here.</span>
              <button
                type="button"
                onClick={() => {
                  setSubmittedAlert(false);
                  onGoToModeration();
                }}
                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
              >
                Open Moderation
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="p-5 sm:p-6">
            <div className="mb-6 border-b border-slate-100 pb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {lang === 'en' ? 'Sample Article Page' : 'Contoh Halaman Artikel'}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {lang === 'en'
                  ? 'Below is the actual /embed.js comment widget rendered directly into #komen-thread. Replies are capped at 1 nesting level, and new submissions go to moderation.'
                  : 'Di bawah ini adalah widget komentar /embed.js asli yang dirender langsung ke #komen-thread. Balasan dibatasi maksimal 1 level, dan komentar baru masuk ke antrean moderasi.'}
              </p>
            </div>
            <div ref={mountRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
