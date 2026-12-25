import { useCallback, useEffect, useState } from 'react';
import { Activity, BookOpen, FileUp, Globe, Home, LayoutTemplate, MessageSquare, Shield, Sparkles } from 'lucide-react';
import { WidgetPreview } from './components/WidgetPreview';
import { ModerationPanel } from './components/ModerationPanel';
import { TelemetryPanel } from './components/TelemetryPanel';
import { CommentSeederPanel } from './components/CommentSeederPanel';
import { XmlImporterPanel } from './components/XmlImporterPanel';
import { DomainsPanel } from './components/DomainsPanel';
import { SetupGuidePanel } from './components/SetupGuidePanel';
import { FooterConfigPanel } from './components/FooterConfigPanel';
import { SiteFooter } from './components/SiteFooter';
import type {
  AdminCounts,
  AdminStats,
  CommentRecord,
  DomainRecord,
  FooterConfig,
  NotificationLog,
  PaginationMeta,
  PublicConfig,
  TabKey,
} from './types';

const INITIAL_STATS: AdminStats = {
  total: 0,
  pending: 0,
  approved: 0,
  domains: 0,
  cacheEntries: 0,
};

const INITIAL_COUNTS: AdminCounts = { pending: 0, approved: 0, all: 0 };

function createInitialPagination(limit = 20): PaginationMeta {
  return { page: 1, limit, total: 0, totalPages: 1, hasPrev: false, hasNext: false };
}

const ADMIN_LIMITS = [5, 10, 20, 30, 50, 100, 200, 500];
function readSavedAdminLimit(key: string): number {
  try {
    const v = parseInt(localStorage.getItem(key) || '', 10);
    if (ADMIN_LIMITS.includes(v)) return v;
  } catch {
    // ignore
  }
  return 20;
}

function getInitialTab(): TabKey {
  const path = window.location.pathname;
  if (path.startsWith('/adminkomen/telemetry')) return 'telemetry';
  if (path.startsWith('/adminkomen')) return 'admin';
  if (path.startsWith('/seeder')) return 'seeder';
  if (path.startsWith('/importer')) return 'importer';
  if (path.startsWith('/domains')) return 'domains';
  if (path.startsWith('/setup')) return 'setup';
  if (path.startsWith('/footer')) return 'footer';
  if (path.startsWith('/preview') || path.startsWith('/simulator')) return 'preview';
  return 'preview';
}

function readInitialUiLang(): 'id' | 'en' {
  try {
    const q = new URLSearchParams(window.location.search || '').get('lang');
    if (q === 'en' || q === 'id') return q;
  } catch {
    // ignore
  }
  try {
    const saved = localStorage.getItem('komen_ui_lang');
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // ignore
  }
  return 'id';
}

export default function App() {
  const [tab, setTab] = useState<TabKey>(getInitialTab);
  const [siteLang, setSiteLang] = useState<'id' | 'en'>(readInitialUiLang);
  const [config, setConfig] = useState<PublicConfig>({
    apiBase: window.location.origin,
    authRequired: false,
    enforceWhitelist: false,
    cacheEntries: 0,
    integrations: { turnstile: false, telegram: false, resend: false },
    schemaReady: true,
  });
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem('komen_admin_token') || '');
  const [authError, setAuthError] = useState(false);
  const [comments, setComments] = useState<CommentRecord[]>([]);
  const [commentDomains, setCommentDomains] = useState<string[]>([]);
  const [stats, setStats] = useState<AdminStats>(INITIAL_STATS);
  const [modCounts, setModCounts] = useState<AdminCounts>(INITIAL_COUNTS);
  const [modStatusFilter, setModStatusFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [modDomainFilter, setModDomainFilter] = useState('all');
  const [modPage, setModPage] = useState(1);
  const [modLimit, setModLimit] = useState(() => readSavedAdminLimit('komen_admin_mod_per_page'));
  const [modPagination, setModPagination] = useState<PaginationMeta>(() =>
    createInitialPagination(readSavedAdminLimit('komen_admin_mod_per_page')),
  );
  const [domains, setDomains] = useState<DomainRecord[]>([]);
  const [domSearch, setDomSearch] = useState('');
  const [domPage, setDomPage] = useState(1);
  const [domLimit, setDomLimit] = useState(() => readSavedAdminLimit('komen_admin_dom_per_page'));
  const [domPagination, setDomPagination] = useState<PaginationMeta>(() =>
    createInitialPagination(readSavedAdminLimit('komen_admin_dom_per_page')),
  );
  const [notifications, setNotifications] = useState<NotificationLog[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewTarget, setPreviewTarget] = useState<{ domain: string; slug: string; lang?: 'id' | 'en'; tick: number } | null>(null);
  const [footerConfig, setFooterConfig] = useState<FooterConfig>({
    customText: '',
    customLinks: [],
  });
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(null);

  const authHeaders = useCallback((): Record<string, string> => {
    return adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
  }, [adminToken]);

  const loadFooterConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/public-footer');
      if (res.ok) {
        const data = (await res.json()) as FooterConfig;
        setFooterConfig(data);
      }
    } catch {
      // ignore
    }
  }, []);

  const notify = useCallback((msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 2600);
  }, []);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch('/api/public-config');
      if (res.ok) {
        const data = (await res.json()) as PublicConfig;
        setConfig(data);
      }
    } catch {
      // ignore initial config error
    }
  }, []);

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = authHeaders();
      const modParams = new URLSearchParams({
        status: modStatusFilter,
        domain: modDomainFilter,
        page: String(modPage),
        limit: String(modLimit),
      });
      const domParams = new URLSearchParams({
        q: domSearch.trim(),
        page: String(domPage),
        limit: String(domLimit),
      });
      const [listRes, domRes, actRes] = await Promise.all([
        fetch(`/api/admin/list?${modParams.toString()}`, { headers }),
        fetch(`/api/admin/domains?${domParams.toString()}`, { headers }),
        fetch('/api/admin/activity', { headers }),
      ]);

      if (listRes.status === 401 || domRes.status === 401) {
        setAuthError(true);
        return;
      }
      setAuthError(false);

      if (listRes.ok) {
        const listData = (await listRes.json()) as {
          comments: CommentRecord[];
          commentDomains?: string[];
          stats: AdminStats;
          counts?: AdminCounts;
          pagination?: PaginationMeta;
          enforceWhitelist: boolean;
        };
        setComments(listData.comments);
        setCommentDomains(listData.commentDomains || []);
        setStats(listData.stats);
        if (listData.counts) {
          setModCounts(listData.counts);
        } else {
          setModCounts({
            pending: listData.stats.pending,
            approved: listData.stats.approved,
            all: listData.stats.total,
          });
        }
        if (listData.pagination) {
          setModPagination(listData.pagination);
        }
        setConfig((prev) => ({ ...prev, enforceWhitelist: listData.enforceWhitelist }));
      }
      if (domRes.ok) {
        const domData = (await domRes.json()) as {
          domains: DomainRecord[];
          pagination?: PaginationMeta;
          enforceWhitelist: boolean;
        };
        setDomains(domData.domains);
        if (domData.pagination) {
          setDomPagination(domData.pagination);
        }
        setConfig((prev) => ({ ...prev, enforceWhitelist: domData.enforceWhitelist }));
      }
      if (actRes.ok) {
        const actData = (await actRes.json()) as { notifications: NotificationLog[] };
        setNotifications(actData.notifications);
      }
    } finally {
      setLoading(false);
    }
  }, [authHeaders, modStatusFilter, modDomainFilter, modPage, modLimit, domSearch, domPage, domLimit]);

  useEffect(() => {
    void loadConfig();
    void loadFooterConfig();
  }, [loadConfig, loadFooterConfig]);

  useEffect(() => {
    void loadAdminData();
    void loadFooterConfig();
  }, [loadAdminData, loadFooterConfig]);

  useEffect(() => {
    const onSubmitted = () => {
      void loadAdminData();
    };
    window.addEventListener('komen:submitted', onSubmitted);
    return () => window.removeEventListener('komen:submitted', onSubmitted);
  }, [loadAdminData]);

  useEffect(() => {
    const onPopState = () => {
      setTab(getInitialTab());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = siteLang;
  }, [siteLang]);

  const handleSetSiteLang = (next: 'id' | 'en') => {
    setSiteLang(next);
    try {
      localStorage.setItem('komen_ui_lang', next);
    } catch {
      // ignore
    }
  };

  const switchTab = (next: TabKey) => {
    setTab(next);
    const urlMap: Record<TabKey, string> = {
      preview: '/preview',
      admin: '/adminkomen',
      telemetry: '/adminkomen/telemetry',
      seeder: '/seeder',
      importer: '/importer',
      domains: '/domains',
      setup: '/setup',
      footer: '/footer',
    };
    const nextUrl = urlMap[next];
    window.history.pushState({}, '', nextUrl);
    if (typeof window.gtag === 'function') {
      window.gtag('config', 'G-RMB3VPZPFW', { page_path: nextUrl });
    }
    if (next === 'admin' || next === 'domains' || next === 'seeder' || next === 'importer') {
      void loadAdminData();
    }
  };

  const handleSaveToken = (token: string) => {
    setAdminToken(token);
    localStorage.setItem('komen_admin_token', token);
    setAuthError(false);
  };

  const handleClearToken = () => {
    setAdminToken('');
    localStorage.removeItem('komen_admin_token');
    setAuthError(false);
  };

  const handleModerationAction = async (
    action: 'approve' | 'delete' | 'reply',
    id: number,
    extra?: { domain?: string; slug?: string; reply_content?: string },
  ) => {
    const res = await fetch('/api/admin/action', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ action, id, ...extra }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      notify(err.error || 'Action failed.', 'err');
      return;
    }
    notify(action === 'approve' ? 'Comment approved & cache purged.' : action === 'delete' ? 'Comment deleted.' : 'Admin reply posted.');
    await loadAdminData();
  };

  const handlePurgeCache = async () => {
    const res = await fetch('/api/admin/cache/purge', {
      method: 'POST',
      headers: authHeaders(),
    });
    if (res.ok) {
      const data = (await res.json()) as { purged: number };
      notify(`Purged ${data.purged} cached thread(s).`);
      await loadAdminData();
    }
  };

  const handleAddDomain = async (domain: string, label: string, defaultLang: 'auto' | 'id' | 'en') => {
    const res = await fetch('/api/admin/domains', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ domain, label, default_lang: defaultLang }),
    });
    if (!res.ok) {
      const err = (await res.json().catch(() => ({}))) as { error?: string };
      notify(err.error || 'Failed to add domain.', 'err');
      return;
    }
    notify(`Registered ${domain}.`);
    await loadAdminData();
  };

  const handleToggleDomain = async (domain: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/domains/${encodeURIComponent(domain)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ is_active: isActive }),
    });
    if (res.ok) {
      notify(`${domain} ${isActive ? 'activated' : 'paused'}.`);
      await loadAdminData();
    }
  };

  const handleDeleteDomain = async (domain: string) => {
    const res = await fetch(`/api/admin/domains/${encodeURIComponent(domain)}`, {
      method: 'DELETE',
      headers: authHeaders(),
    });
    if (res.ok) {
      notify(`Removed ${domain}.`);
      await loadAdminData();
    }
  };

  const handleToggleWhitelistMode = async (enforce: boolean) => {
    const res = await fetch('/api/admin/settings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify({ enforceWhitelist: enforce }),
    });
    if (res.ok) {
      notify(enforce ? 'Domain whitelist enabled.' : 'Open multi-tenant mode enabled.');
      await loadAdminData();
    }
  };

  const isEn = siteLang === 'en';
  const navItems: Array<{ key: TabKey; label: string; icon: typeof MessageSquare; badge?: number }> = [
    { key: 'preview', label: isEn ? 'Widget Preview' : 'Pratinjau Widget', icon: MessageSquare },
    { key: 'admin', label: isEn ? 'Moderation' : 'Moderasi', icon: Shield, badge: stats.pending || undefined },
    { key: 'telemetry', label: isEn ? 'Telemetry' : 'Telemetri', icon: Activity },
    { key: 'seeder', label: 'Seed Traction', icon: Sparkles },
    { key: 'importer', label: isEn ? 'XML Import' : 'Impor XML', icon: FileUp },
    { key: 'domains', label: isEn ? 'Domains' : 'Domain', icon: Globe },
    { key: 'footer', label: isEn ? 'Footer Manager' : 'Kelola Footer', icon: LayoutTemplate },
    { key: 'setup', label: isEn ? 'Setup Guide' : 'Panduan Setup', icon: BookOpen },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Main Header — identical structure, sizing, and behavior to frontpage */}
      <header
        role="banner"
        className="sticky top-0 z-30 border-b border-slate-200 bg-white/96 backdrop-blur-sm"
      >
        <div className="mx-auto flex min-h-[50px] w-[min(1320px,calc(100%-24px))] flex-nowrap items-center justify-between gap-2 py-[7px] md:min-h-[82px] md:w-[min(1320px,calc(100%-clamp(52px,14vw,220px)))] md:gap-5 md:py-3">
          <a
            href="/"
            aria-label="KOMEN — komen.web.id"
            className="inline-flex shrink-0 flex-col items-start gap-[1px] leading-none no-underline md:gap-1"
            style={{ fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
          >
            <span className="relative inline-flex items-baseline pb-[2px] text-[19px] font-extrabold tracking-[0.05em] leading-none md:pb-[5px] md:text-[27px] md:tracking-[0.09em]">
              <span className="text-slate-900">KO</span>
              <span className="text-blue-600">MEN</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2px] rounded-full md:h-[3px]"
                style={{
                  background: 'linear-gradient(90deg, #0f172a 0%, #0f172a 39%, #2563eb 39%, #2563eb 100%)',
                }}
              />
            </span>
            <span className="text-[10px] font-bold tracking-[0.03em] text-slate-600 leading-[1.1] md:text-[13.5px] md:tracking-[0.05em]">
              komen.web.id
            </span>
          </a>

          <div className="flex shrink-0 flex-nowrap items-center gap-1.5 md:gap-2.5">
            <a
              href="/kelola"
              className="inline-flex min-h-[32px] items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-2.5 py-[5px] text-[12.5px] font-semibold text-slate-900 no-underline transition hover:border-slate-400 hover:bg-slate-100 md:min-h-[46px] md:rounded-[11px] md:px-[18px] md:py-2.5 md:text-[16.5px]"
            >
              {isEn ? 'Manage Comments' : 'Kelola Komentar'}
            </a>

            <div
              className="inline-flex shrink-0 items-center gap-[2px] rounded-lg border border-slate-300 bg-white p-[2px] md:gap-[3px] md:rounded-[10px] md:p-[3px]"
              role="group"
              aria-label={isEn ? 'Choose language' : 'Pilih bahasa'}
            >
              <button
                type="button"
                onClick={() => handleSetSiteLang('id')}
                aria-label="Bahasa Indonesia"
                aria-pressed={!isEn}
                title="Bahasa Indonesia"
                className={`inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded-[6px] px-1 py-[2px] transition md:min-h-[36px] md:min-w-[38px] md:rounded-[7px] md:px-[7px] md:py-1 ${
                  !isEn
                    ? 'bg-blue-50 opacity-100 shadow-[inset_0_0_0_1px_#93c5fd]'
                    : 'bg-transparent opacity-55 hover:bg-slate-100 hover:opacity-95'
                }`}
              >
                <svg className="block h-[11.5px] w-[17px] rounded-[2px] md:h-[15px] md:w-[22px]" viewBox="0 0 22 15" aria-hidden="true">
                  <rect width="22" height="7.5" fill="#dc2626" />
                  <rect y="7.5" width="22" height="7.5" fill="#ffffff" />
                  <rect x="0.35" y="0.35" width="21.3" height="14.3" rx="1.6" fill="none" stroke="rgba(15,23,42,0.18)" strokeWidth="0.7" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => handleSetSiteLang('en')}
                aria-label="English"
                aria-pressed={isEn}
                title="English"
                className={`inline-flex min-h-[28px] min-w-[28px] items-center justify-center rounded-[6px] px-1 py-[2px] transition md:min-h-[36px] md:min-w-[38px] md:rounded-[7px] md:px-[7px] md:py-1 ${
                  isEn
                    ? 'bg-blue-50 opacity-100 shadow-[inset_0_0_0_1px_#93c5fd]'
                    : 'bg-transparent opacity-55 hover:bg-slate-100 hover:opacity-95'
                }`}
              >
                <svg className="block h-[11.5px] w-[17px] rounded-[2px] md:h-[15px] md:w-[22px]" viewBox="0 0 22 15" aria-hidden="true">
                  <rect width="22" height="15" fill="#1d4ed8" />
                  <path d="M0 0L22 15M22 0L0 15" stroke="#ffffff" strokeWidth="2.7" />
                  <path d="M0 0L22 15M22 0L0 15" stroke="#dc2626" strokeWidth="1.35" />
                  <path d="M11 0V15M0 7.5H22" stroke="#ffffff" strokeWidth="4.4" />
                  <path d="M11 0V15M0 7.5H22" stroke="#dc2626" strokeWidth="2.5" />
                  <rect x="0.35" y="0.35" width="21.3" height="14.3" rx="1.6" fill="none" stroke="rgba(15,23,42,0.18)" strokeWidth="0.7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Responsive Second-Level Header (internal page navigation) */}
      <div
        role="region"
        aria-label={isEn ? 'Console & Setup Navigation' : 'Navigasi Konsol & Setup'}
        className="border-b border-slate-200 bg-slate-100"
      >
        <div className="mx-auto flex min-h-0 w-[min(1320px,calc(100%-24px))] flex-wrap items-center justify-between gap-x-3.5 gap-y-1.5 py-[7px] md:min-h-[46px] md:w-[min(1320px,calc(100%-clamp(52px,14vw,220px)))] md:py-1.5">
          <nav
            aria-label={isEn ? 'Console & Setup Navigation' : 'Navigasi Konsol & Setup'}
            className="flex w-full min-w-0 flex-wrap items-center gap-[5px] md:w-auto md:gap-x-1.5 md:gap-y-1"
          >
            <a
              href="/"
              className="inline-flex min-h-[32px] flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white/80 px-2.5 py-1 text-[12.5px] font-semibold text-slate-700 no-underline transition hover:border-slate-200 hover:bg-white hover:text-blue-700 md:min-h-[34px] md:flex-none md:border-transparent md:bg-transparent md:px-3 md:py-[5px] md:text-[14px]"
            >
              <Home className="h-3.5 w-3.5 shrink-0" />
              {isEn ? 'Frontpage' : 'Beranda'}
            </a>
            {navItems.map(({ key, label, icon: Icon, badge }) => {
              const isActive = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchTab(key)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`inline-flex min-h-[32px] flex-auto items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[12.5px] font-semibold transition md:min-h-[34px] md:flex-none md:px-3 md:py-[5px] md:text-[14px] ${
                    isActive
                      ? 'border-blue-300 bg-blue-50 text-blue-700 md:border-blue-200 md:bg-white'
                      : 'border-slate-200 bg-white/80 text-slate-700 hover:border-slate-200 hover:bg-white hover:text-blue-700 md:border-transparent md:bg-transparent'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{label}</span>
                  {badge ? (
                    <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="mx-auto w-[min(1320px,calc(100%-24px))] flex-1 py-6 md:w-[min(1320px,calc(100%-clamp(52px,14vw,220px)))]">
        {tab === 'preview' && (
          <WidgetPreview
            apiBase={config.apiBase}
            domains={domains}
            previewTarget={previewTarget}
            onGoToModeration={() => switchTab('admin')}
            onNotify={notify}
          />
        )}

        {tab === 'admin' && (
          <ModerationPanel
            authRequired={config.authRequired}
            adminToken={adminToken}
            onSaveToken={handleSaveToken}
            onClearToken={handleClearToken}
            comments={comments}
            commentDomains={commentDomains}
            stats={stats}
            counts={modCounts}
            pagination={modPagination}
            statusFilter={modStatusFilter}
            domainFilter={modDomainFilter}
            isEn={isEn}
            notifications={notifications}
            authError={authError}
            loading={loading}
            onStatusFilterChange={(nextStatus) => {
              setModStatusFilter(nextStatus);
              setModPage(1);
            }}
            onDomainFilterChange={(nextDom) => {
              setModDomainFilter(nextDom);
              setModPage(1);
            }}
            onPageChange={(nextPage) => setModPage(nextPage)}
            onLimitChange={(nextLim) => {
              const safe = ADMIN_LIMITS.includes(nextLim) ? nextLim : 20;
              setModLimit(safe);
              setModPage(1);
              try {
                localStorage.setItem('komen_admin_mod_per_page', String(safe));
              } catch {
                // ignore
              }
            }}
            onRefresh={() => void loadAdminData()}
            onAction={handleModerationAction}
            onPurgeCache={handlePurgeCache}
          />
        )}

        {tab === 'telemetry' && (
          <TelemetryPanel
            authRequired={config.authRequired}
            adminToken={adminToken}
            authError={authError}
            onSaveToken={handleSaveToken}
            lang={siteLang}
          />
        )}

        {tab === 'seeder' && (
          <CommentSeederPanel
            authRequired={config.authRequired}
            adminToken={adminToken}
            authError={authError}
            hasGeminiKey={Boolean(config.hasGeminiKey)}
            onSaveToken={handleSaveToken}
            onImported={loadAdminData}
            onPreviewThread={(domain, slug, targetLang) => {
              setPreviewTarget({ domain, slug, lang: targetLang, tick: Date.now() });
              switchTab('preview');
            }}
            onGoToModeration={() => switchTab('admin')}
            onNotify={notify}
          />
        )}

        {tab === 'importer' && (
          <XmlImporterPanel
            authRequired={config.authRequired}
            adminToken={adminToken}
            authError={authError}
            domains={domains}
            onSaveToken={handleSaveToken}
            onImported={loadAdminData}
            onNotify={notify}
          />
        )}

        {tab === 'domains' && (
          <DomainsPanel
            apiBase={config.apiBase}
            domains={domains}
            pagination={domPagination}
            searchQuery={domSearch}
            enforceWhitelist={config.enforceWhitelist}
            isEn={isEn}
            loading={loading}
            onSearchChange={(q) => {
              setDomSearch(q);
              setDomPage(1);
            }}
            onPageChange={(nextPage) => setDomPage(nextPage)}
            onLimitChange={(nextLim) => {
              const safe = ADMIN_LIMITS.includes(nextLim) ? nextLim : 20;
              setDomLimit(safe);
              setDomPage(1);
              try {
                localStorage.setItem('komen_admin_dom_per_page', String(safe));
              } catch {
                // ignore
              }
            }}
            onRefresh={() => void loadAdminData()}
            onAddDomain={handleAddDomain}
            onToggleDomain={handleToggleDomain}
            onDeleteDomain={handleDeleteDomain}
            onToggleWhitelistMode={handleToggleWhitelistMode}
            onNotify={notify}
          />
        )}

        {tab === 'footer' && (
          <FooterConfigPanel
            authRequired={config.authRequired}
            adminToken={adminToken}
            authError={authError}
            footerConfig={footerConfig}
            onUpdateFooter={setFooterConfig}
            onNotify={notify}
          />
        )}

        {tab === 'setup' && <SetupGuidePanel onNotify={notify} />}
      </main>

      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-lg border px-4 py-2.5 text-xs font-semibold shadow-lg ${
            toast.tone === 'err'
              ? 'border-red-200 bg-red-600 text-white'
              : 'border-slate-800 bg-slate-900 text-white'
          }`}
        >
          {toast.msg}
        </div>
      )}

      <SiteFooter footerConfig={footerConfig} lang={siteLang} />
    </div>
  );
}
