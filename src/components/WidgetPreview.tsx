import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  FileText,
  Globe,
  Languages,
  Palette,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import type { DomainRecord } from '../types';

interface WidgetPreviewProps {
  apiBase: string;
  domains: DomainRecord[];
  previewTarget?: { domain: string; slug: string; lang?: 'id' | 'en'; tick: number } | null;
  onGoToModeration: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

function sanitizeAttr(val: string): string {
  return String(val || '').replace(/["'<>\r\n]+/g, '').trim();
}

function normalizeHostInput(raw: string): string {
  return sanitizeAttr(raw)
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '');
}

function isLikelyPublicDomain(host: string): boolean {
  if (!host || host === 'localhost' || host.endsWith('.local')) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':')) return false;
  return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host);
}

export function WidgetPreview({ apiBase, domains, previewTarget, onGoToModeration, onNotify }: WidgetPreviewProps) {
  const [selectedDomain, setSelectedDomain] = useState('blog.example.com');
  const [slug, setSlug] = useState('/panduan-cloudflare-d1');
  const [lang, setLang] = useState<'auto' | 'id' | 'en'>('id');
  const [theme, setTheme] = useState<'light' | 'dark' | 'auto'>('light');
  const [perPage, setPerPage] = useState<number>(2);
  const [jsonldEnabled, setJsonldEnabled] = useState(true);
  const [useCustomColors, setUseCustomColors] = useState(false);
  const [customAccent, setCustomAccent] = useState('#2563eb');
  const [customBg, setCustomBg] = useState('#ffffff');
  const [customText, setCustomText] = useState('#0f172a');
  const [autoDetectSnippet, setAutoDetectSnippet] = useState(false);
  const [includeVerify, setIncludeVerify] = useState(true);
  const [useMetaVerify, setUseMetaVerify] = useState(false);
  const [forceTurnstile, setForceTurnstile] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);
  const [cacheStatus, setCacheStatus] = useState<string>('—');
  const [submittedAlert, setSubmittedAlert] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedMeta, setCopiedMeta] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [prefersDark, setPrefersDark] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
  );
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!previewTarget) return;
    setSelectedDomain(previewTarget.domain);
    setSlug(previewTarget.slug);
    if (previewTarget.lang) setLang(previewTarget.lang);
    setReloadTick((t) => t + 1);
  }, [previewTarget]);

  useEffect(() => {
    const clean = normalizeHostInput(selectedDomain);
    const existingMatch = domains.find((d) => d.domain.toLowerCase() === clean);
    if (existingMatch?.verify_code) {
      setVerifyCode(existingMatch.verify_code);
      return;
    }
    if (!isLikelyPublicDomain(clean)) {
      setVerifyCode('');
      return;
    }

    let active = true;
    const timer = window.setTimeout(() => {
      fetch(`/api/owner/challenge?domain=${encodeURIComponent(clean)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { verifyCode?: string } | null) => {
          if (active) {
            setVerifyCode(data?.verifyCode || '');
          }
        })
        .catch(() => undefined);
    }, 450);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [selectedDomain, domains]);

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

  const normalizedDomain = normalizeHostInput(selectedDomain);
  const effectivePreviewDomain = normalizedDomain || 'blog.example.com';
  const sanitizedSlug = sanitizeAttr(slug);
  const effectivePreviewSlug = sanitizedSlug || '/';
  const clampedPerPage = Math.min(50, Math.max(1, Number.isFinite(perPage) ? perPage : 10));

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const win = window as unknown as { __komenCleanup?: () => void };
    if (typeof win.__komenCleanup === 'function') {
      try {
        win.__komenCleanup();
      } catch {
        // ignore cleanup error
      }
    }
    host.innerHTML = '';
    setCacheStatus('...');
    setSubmittedAlert(false);

    const thread = document.createElement('div');
    thread.id = 'komen-thread';
    thread.dataset.domain = effectivePreviewDomain;
    thread.dataset.slug = effectivePreviewSlug;
    if (lang !== 'auto') {
      thread.dataset.lang = lang;
    }
    if (theme !== 'light') {
      thread.dataset.theme = theme;
    }
    thread.dataset.perPage = String(clampedPerPage);
    if (!jsonldEnabled) {
      thread.dataset.jsonld = 'off';
    }
    if (forceTurnstile) {
      thread.dataset.turnstile = 'force';
    }
    if (useCustomColors) {
      if (customAccent) thread.dataset.accent = customAccent;
      if (customBg) thread.dataset.bg = customBg;
      if (customText) thread.dataset.text = customText;
    }
    host.appendChild(thread);

    const script = document.createElement('script');
    script.src = `/embed.js?t=${Date.now()}`;
    script.async = true;
    host.appendChild(script);

    return () => {
      if (typeof win.__komenCleanup === 'function') {
        try {
          win.__komenCleanup();
        } catch {
          // ignore cleanup error
        }
      }
      host.innerHTML = '';
    };
  }, [
    effectivePreviewDomain,
    effectivePreviewSlug,
    lang,
    theme,
    clampedPerPage,
    jsonldEnabled,
    forceTurnstile,
    useCustomColors,
    customAccent,
    customBg,
    customText,
    reloadTick,
  ]);

  const cleanApiBase = (apiBase || (typeof window !== 'undefined' ? window.location.origin : '')).replace(/\/+$/, '');
  const attrs: string[] = [];
  if (!autoDetectSnippet && normalizedDomain) {
    attrs.push(`data-domain="${normalizedDomain}"`);
  }
  if (!autoDetectSnippet && sanitizedSlug) {
    attrs.push(`data-slug="${sanitizedSlug}"`);
  }
  if (includeVerify && verifyCode && !useMetaVerify) {
    attrs.push(`data-verify="${sanitizeAttr(verifyCode)}"`);
  }
  if (lang === 'id' || lang === 'en') {
    attrs.push(`data-lang="${lang}"`);
  }
  if (theme === 'dark' || theme === 'auto') {
    attrs.push(`data-theme="${theme}"`);
  }
  if (clampedPerPage !== 10) {
    attrs.push(`data-per-page="${clampedPerPage}"`);
  }
  if (!jsonldEnabled) {
    attrs.push('data-jsonld="off"');
  }
  if (forceTurnstile) {
    attrs.push('data-turnstile="force"');
  }
  if (useCustomColors) {
    if (customAccent) attrs.push(`data-accent="${sanitizeAttr(customAccent)}"`);
    if (customBg) attrs.push(`data-bg="${sanitizeAttr(customBg)}"`);
    if (customText) attrs.push(`data-text="${sanitizeAttr(customText)}"`);
  }

  const attrStr = attrs.length ? ` ${attrs.join(' ')}` : '';
  const snippet = `<div id="komen-thread"${attrStr}></div>\n<script src="${cleanApiBase}/embed.js" async></script>`;
  const metaTag = `<meta name="komen-verify" content="${sanitizeAttr(verifyCode || 'ISI_KODE_VERIFIKASI')}">`;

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

  const handleCopyMeta = async () => {
    try {
      await navigator.clipboard.writeText(metaTag);
      setCopiedMeta(true);
      onNotify('Meta verification tag copied.');
      setTimeout(() => setCopiedMeta(false), 1800);
    } catch {
      onNotify('Copy failed — select text manually.', 'err');
    }
  };

  const isDarkCanvas = theme === 'dark' || (theme === 'auto' && prefersDark);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">Widget Simulator</h2>
          <p className="mt-1 text-xs text-slate-500">
            Test the live <code className="rounded bg-slate-100 px-1 py-0.5">/embed.js</code> widget across domains, slugs, themes, and custom options.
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
                      } else if (d.domain === 'komen.web.id') {
                        setSlug('/kontak');
                        setLang('id');
                      } else {
                        if (d.last_slug) setSlug(d.last_slug);
                        if (d.default_lang === 'id' || d.default_lang === 'en' || d.default_lang === 'auto') {
                          setLang(d.default_lang);
                        }
                      }
                    }}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition ${
                      normalizedDomain === d.domain.toLowerCase()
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
                placeholder="/artikel-pertama (kosong = otomatis)"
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
              <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700">
                <Palette className="h-3.5 w-3.5 text-slate-400" />
                Theme (<code className="text-[11px]">data-theme</code>)
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['light', 'dark', 'auto'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setTheme(option)}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium uppercase transition ${
                      theme === option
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
                  {[2, 5, 10, 20].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        clearKomenPageParam();
                        setPerPage(preset);
                      }}
                      className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition ${
                        clampedPerPage === preset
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
                Counts top-level comments only so replies stay grouped with their parent.
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between text-xs font-semibold text-slate-700"
              >
                <span className="inline-flex items-center gap-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                  Advanced Options (SEO, Colors, Verify)
                </span>
                <span className="text-[11px] text-slate-500">{showAdvanced ? 'Hide' : 'Show'}</span>
              </button>

              {showAdvanced && (
                <div className="mt-3 space-y-2.5 border-t border-slate-200 pt-3 text-xs">
                  <label className="flex items-start gap-2 text-slate-700">
                    <input
                      type="checkbox"
                      checked={jsonldEnabled}
                      onChange={(e) => setJsonldEnabled(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>
                      Schema.org JSON-LD (<code className="text-[11px]">data-jsonld</code>)
                    </span>
                  </label>

                  <label className="flex items-start gap-2 text-slate-700">
                    <input
                      type="checkbox"
                      checked={includeVerify}
                      onChange={(e) => setIncludeVerify(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>
                      Include verification code for <code className="text-[11px]">/kelola</code>
                    </span>
                  </label>

                  {includeVerify && (
                    <label className="ml-5 flex items-start gap-2 text-slate-600">
                      <input
                        type="checkbox"
                        checked={useMetaVerify}
                        onChange={(e) => setUseMetaVerify(e.target.checked)}
                        className="mt-0.5 rounded border-slate-300"
                      />
                      <span>
                        Output as <code className="text-[11px]">&lt;meta name=&quot;komen-verify&quot;&gt;</code>
                      </span>
                    </label>
                  )}

                  <label className="flex items-start gap-2 text-slate-700">
                    <input
                      type="checkbox"
                      checked={autoDetectSnippet}
                      onChange={(e) => setAutoDetectSnippet(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>Omit domain &amp; slug in snippet (auto-detect URL)</span>
                  </label>

                  <label className="flex items-start gap-2 text-slate-700">
                    <input
                      type="checkbox"
                      checked={forceTurnstile}
                      onChange={(e) => setForceTurnstile(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>
                      Force Turnstile (<code className="text-[11px]">data-turnstile=&quot;force&quot;</code>)
                    </span>
                  </label>

                  <label className="flex items-start gap-2 text-slate-700">
                    <input
                      type="checkbox"
                      checked={useCustomColors}
                      onChange={(e) => setUseCustomColors(e.target.checked)}
                      className="mt-0.5 rounded border-slate-300"
                    />
                    <span>Custom widget colors</span>
                  </label>

                  {useCustomColors && (
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                        Accent
                        <input
                          type="color"
                          value={customAccent}
                          onChange={(e) => setCustomAccent(e.target.value)}
                          className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                        Bg
                        <input
                          type="color"
                          value={customBg}
                          onChange={(e) => setCustomBg(e.target.value)}
                          className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-[11px] font-medium text-slate-600">
                        Text
                        <input
                          type="color"
                          value={customText}
                          onChange={(e) => setCustomText(e.target.value)}
                          className="h-8 w-full cursor-pointer rounded border border-slate-300 bg-white p-0.5"
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}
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

          {includeVerify && useMetaVerify && (
            <div className="mt-3 rounded-lg border border-blue-200 bg-blue-50 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-blue-900">
                  Place in <code className="rounded bg-blue-100 px-1">&lt;head&gt;</code>:
                </span>
                <button
                  type="button"
                  onClick={handleCopyMeta}
                  className="inline-flex items-center gap-1 rounded border border-blue-200 bg-white px-2 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100"
                >
                  {copiedMeta ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                  {copiedMeta ? 'Copied' : 'Copy Meta'}
                </button>
              </div>
              <pre className="mt-1.5 overflow-x-auto rounded bg-white p-2 text-[11px] text-slate-800 border border-blue-100">
                <code>{metaTag}</code>
              </pre>
            </div>
          )}

          <p className="mt-2.5 text-xs text-slate-500">
            Default attributes (<code className="rounded bg-slate-100 px-1">data-lang=&quot;auto&quot;</code>,{' '}
            <code className="rounded bg-slate-100 px-1">data-theme=&quot;light&quot;</code>,{' '}
            <code className="rounded bg-slate-100 px-1">data-per-page=&quot;10&quot;</code>) are omitted automatically. Keeping{' '}
            <code className="rounded bg-slate-100 px-1">data-verify</code> (or the{' '}
            <code className="rounded bg-slate-100 px-1">&lt;meta&gt;</code> tag) lets you approve comments in{' '}
            <code className="rounded bg-slate-100 px-1">/kelola</code>.
          </p>
        </div>
      </div>

      <div className="lg:col-span-8">
        <div
          className={`rounded-xl border shadow-xs transition-colors ${
            isDarkCanvas ? 'border-slate-800 bg-slate-900 text-slate-100' : 'border-slate-200 bg-white text-slate-900'
          }`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b px-5 py-3.5 ${
              isDarkCanvas ? 'border-slate-800' : 'border-slate-200'
            }`}
          >
            <div className="min-w-0">
              <div className={`flex items-center gap-2 text-xs ${isDarkCanvas ? 'text-slate-400' : 'text-slate-500'}`}>
                <span className={`truncate font-mono ${isDarkCanvas ? 'text-slate-200' : 'text-slate-700'}`}>
                  {effectivePreviewDomain}
                  {effectivePreviewSlug}
                </span>
              </div>
              <h2 className="mt-0.5 text-base font-semibold">Live Embedded Thread</h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium uppercase ${
                  isDarkCanvas
                    ? 'border-slate-700 bg-slate-800 text-slate-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                {theme}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                  cacheStatus === 'HIT'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : cacheStatus === 'MISS'
                      ? 'border-amber-200 bg-amber-50 text-amber-700'
                      : isDarkCanvas
                        ? 'border-slate-700 bg-slate-800 text-slate-300'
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
            <div className={`mb-6 border-b pb-5 ${isDarkCanvas ? 'border-slate-800' : 'border-slate-100'}`}>
              <h3 className={`text-lg font-bold ${isDarkCanvas ? 'text-slate-100' : 'text-slate-900'}`}>
                {lang === 'en' ? 'Sample Article Page' : 'Contoh Halaman Artikel'}
              </h3>
              <p className={`mt-1.5 text-sm leading-relaxed ${isDarkCanvas ? 'text-slate-300' : 'text-slate-600'}`}>
                {lang === 'en'
                  ? 'Below is the actual /embed.js comment widget rendered into #komen-thread with 1-level replies, Love reactions, SEO pagination, and moderation queue support.'
                  : 'Di bawah ini adalah widget komentar /embed.js asli yang dirender ke #komen-thread dengan balasan 1 level, tombol suka (Love), paginasi SEO, dan antrean moderasi.'}
              </p>
            </div>
            <div ref={mountRef} />
          </div>
        </div>
      </div>
    </div>
  );
}
