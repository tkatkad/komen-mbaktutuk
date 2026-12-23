import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Globe, LayoutTemplate, MessageSquare, Shield, Sparkles } from 'lucide-react';
import { WidgetPreview } from './components/WidgetPreview';
import { ModerationPanel } from './components/ModerationPanel';
import { CommentSeederPanel } from './components/CommentSeederPanel';
import { DomainsPanel } from './components/DomainsPanel';
import { SetupGuidePanel } from './components/SetupGuidePanel';
import { FooterConfigPanel } from './components/FooterConfigPanel';
import { SiteFooter } from './components/SiteFooter';
import type { AdminStats, CommentRecord, DomainRecord, FooterConfig, NotificationLog, PublicConfig, TabKey } from './types';

const INITIAL_STATS: AdminStats = {
  total: 0,
  pending: 0,
  approved: 0,
  domains: 0,
  cacheEntries: 0,
};

function getInitialTab(): TabKey {
  const path = window.location.pathname;
  if (path.startsWith('/adminkomen')) return 'admin';
  if (path.startsWith('/seeder')) return 'seeder';
  if (path.startsWith('/domains')) return 'domains';
  if (path.startsWith('/setup')) return 'setup';
  if (path.startsWith('/footer')) return 'footer';
  if (path.startsWith('/preview') || path.startsWith('/simulator')) return 'preview';
  return 'preview';
}

export default function App() {
  const [tab, setTab] = useState<TabKey>(getInitialTab);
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
  const [stats, setStats] = useState<AdminStats>(INITIAL_STATS);
  const [domains, setDomains] = useState<DomainRecord[]>([]);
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
      const [listRes, domRes, actRes] = await Promise.all([
        fetch('/api/admin/list', { headers }),
        fetch('/api/admin/domains', { headers }),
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
          stats: AdminStats;
          enforceWhitelist: boolean;
        };
        setComments(listData.comments);
        setStats(listData.stats);
        setConfig((prev) => ({ ...prev, enforceWhitelist: listData.enforceWhitelist }));
      }
      if (domRes.ok) {
        const domData = (await domRes.json()) as { domains: DomainRecord[]; enforceWhitelist: boolean };
        setDomains(domData.domains);
        setConfig((prev) => ({ ...prev, enforceWhitelist: domData.enforceWhitelist }));
      }
      if (actRes.ok) {
        const actData = (await actRes.json()) as { notifications: NotificationLog[] };
        setNotifications(actData.notifications);
      }
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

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

  const switchTab = (next: TabKey) => {
    setTab(next);
    const urlMap: Record<TabKey, string> = {
      preview: '/preview',
      admin: '/adminkomen',
      seeder: '/seeder',
      domains: '/domains',
      setup: '/setup',
      footer: '/footer',
    };
    const nextUrl = urlMap[next];
    window.history.pushState({}, '', nextUrl);
    if (typeof window.gtag === 'function') {
      window.gtag('config', 'G-RMB3VPZPFW', { page_path: nextUrl });
    }
    if (next === 'admin' || next === 'domains' || next === 'seeder') {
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

  const navItems: Array<{ key: TabKey; label: string; icon: typeof MessageSquare; badge?: number }> = [
    { key: 'preview', label: 'Widget Preview', icon: MessageSquare },
    { key: 'admin', label: 'Moderation', icon: Shield, badge: stats.pending || undefined },
    { key: 'seeder', label: 'Seed Traction', icon: Sparkles },
    { key: 'domains', label: 'Domains', icon: Globe },
    { key: 'footer', label: 'Footer Manager', icon: LayoutTemplate },
    { key: 'setup', label: 'Setup Guide', icon: BookOpen },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <div className="flex flex-col items-start gap-0.5">
            <div className="relative inline-flex items-baseline pb-1 text-xl font-extrabold tracking-[0.09em] leading-none">
              <span className="text-slate-900">KO</span>
              <span className="text-blue-600">MEN</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #0f172a 0%, #0f172a 39%, #2563eb 39%, #2563eb 100%)',
                }}
              />
            </div>
            <p className="text-xs font-bold tracking-[0.05em] text-slate-600">komen.web.id</p>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 shadow-2xs mr-1"
            >
              🌐 Frontpage (/)
            </a>
            {navItems.map(({ key, label, icon: Icon, badge }) => (
              <button
                key={key}
                type="button"
                onClick={() => switchTab(key)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  tab === key
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                {badge ? (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                    {badge}
                  </span>
                ) : null}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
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
            stats={stats}
            notifications={notifications}
            authError={authError}
            loading={loading}
            onRefresh={() => void loadAdminData()}
            onAction={handleModerationAction}
            onPurgeCache={handlePurgeCache}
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

        {tab === 'domains' && (
          <DomainsPanel
            apiBase={config.apiBase}
            domains={domains}
            enforceWhitelist={config.enforceWhitelist}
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

      <SiteFooter footerConfig={footerConfig} />
    </div>
  );
}
