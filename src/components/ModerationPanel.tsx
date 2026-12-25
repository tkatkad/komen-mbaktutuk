import { useState } from 'react';
import { Check, Lock, LogOut, MessageSquareReply, RefreshCw, Send, Trash2, Eraser } from 'lucide-react';
import { ADMIN_PAGE_LIMITS, PaginationBar } from './PaginationBar';
import type { AdminCounts, AdminStats, CommentRecord, NotificationLog, PaginationMeta } from '../types';

interface ModerationPanelProps {
  authRequired: boolean;
  adminToken: string;
  onSaveToken: (token: string) => void;
  onClearToken: () => void;
  comments: CommentRecord[];
  commentDomains: string[];
  stats: AdminStats;
  counts: AdminCounts;
  pagination: PaginationMeta;
  statusFilter: 'all' | 'pending' | 'approved';
  domainFilter: string;
  isEn?: boolean;
  notifications: NotificationLog[];
  authError: boolean;
  loading: boolean;
  onStatusFilterChange: (status: 'all' | 'pending' | 'approved') => void;
  onDomainFilterChange: (domain: string) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onRefresh: () => void;
  onAction: (action: 'approve' | 'delete' | 'reply', id: number, extra?: { domain?: string; slug?: string; reply_content?: string }) => Promise<void>;
  onPurgeCache: () => Promise<void>;
}

export function ModerationPanel({
  authRequired,
  adminToken,
  onSaveToken,
  onClearToken,
  comments,
  commentDomains,
  stats,
  counts,
  pagination,
  statusFilter,
  domainFilter,
  isEn = false,
  notifications,
  authError,
  loading,
  onStatusFilterChange,
  onDomainFilterChange,
  onPageChange,
  onLimitChange,
  onRefresh,
  onAction,
  onPurgeCache,
}: ModerationPanelProps) {
  const [tokenInput, setTokenInput] = useState(adminToken);
  const [replyTargetId, setReplyTargetId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const uniqueDomains = commentDomains.length
    ? commentDomains
    : Array.from(new Set(comments.map((c) => c.domain))).sort();

  if (authRequired && (!adminToken || authError)) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-slate-900">
          <Lock className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold">Admin Authentication</h2>
        </div>
        <p className="mt-1.5 text-sm text-slate-600">
          Enter your <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">ADMIN_SECRET</code> to manage multi-domain comments and whitelist settings.
        </p>
        {authError && (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            Invalid token. Please check ADMIN_SECRET and try again.
          </p>
        )}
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

  const submitReply = async (c: CommentRecord) => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await onAction('reply', c.id, {
        domain: c.domain,
        slug: c.page_slug,
        reply_content: replyText.trim(),
      });
      setReplyTargetId(null);
      setReplyText('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Pending Review</div>
          <div className="mt-1 text-2xl font-bold text-amber-600">{stats.pending}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Approved</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.approved}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Domains</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">{stats.domains}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs font-medium text-slate-500">Cached Threads</div>
          <div className="mt-1 text-2xl font-bold text-blue-600">{stats.cacheEntries}</div>
        </div>
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs text-blue-900">
        <strong>Catatan Moderasi:</strong> Komentar baru berstatus <em>pending</em> dan baru tayang setelah disetujui.
        Anda bisa menyetujui dari <strong>halaman ini</strong> (klik <em>Approve</em> atau <em>Reply as Admin</em>) maupun dari tombol <strong>Approve di Telegram</strong> — keduanya langsung menerbitkan komentar dan membersihkan cache.
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                {([
                  ['pending', isEn ? 'Pending' : 'Menunggu', counts.pending],
                  ['approved', isEn ? 'Approved' : 'Tayang', counts.approved],
                  ['all', isEn ? 'All' : 'Semua', counts.all],
                ] as const).map(([key, label, cnt]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onStatusFilterChange(key)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                      statusFilter === key
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {label} ({cnt})
                  </button>
                ))}
              </div>
              <select
                value={domainFilter}
                onChange={(e) => onDomainFilterChange(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="all">{isEn ? 'All domains' : 'Semua domain'}</option>
                {uniqueDomains.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span>{isEn ? 'Per page:' : 'Per halaman:'}</span>
                <select
                  aria-label="Komentar per halaman"
                  value={pagination.limit}
                  onChange={(e) => onLimitChange(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800 focus:border-blue-600 focus:outline-none"
                >
                  {ADMIN_PAGE_LIMITS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onPurgeCache}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Eraser className="h-3.5 w-3.5" />
                Purge Cache
              </button>
              <button
                type="button"
                onClick={onRefresh}
                disabled={loading}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              {authRequired && (
                <button
                  type="button"
                  onClick={onClearToken}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign out
                </button>
              )}
            </div>
          </div>

          <PaginationBar
            pagination={pagination}
            rowCount={comments.length}
            noun={isEn ? 'comments' : 'komentar'}
            isEn={isEn}
            onPageChange={onPageChange}
          />

          <div className="space-y-3">
            {comments.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                No comments match this filter.
              </div>
            ) : (
              comments.map((c) => (
                <div
                  key={c.id}
                  className={`rounded-xl border bg-white p-4 shadow-xs ${
                    c.status === 'pending' ? 'border-amber-200' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-700">
                          {c.domain}
                          {c.page_slug}
                        </span>
                        {c.parent_id && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                            Reply to #{c.parent_id}
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{c.author_name}</span>
                        {c.is_admin === 1 && (
                          <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[11px] font-semibold text-blue-800">
                            Admin
                          </span>
                        )}
                        <span className="text-xs text-slate-500">
                          {c.author_email || 'no-contact'} &bull; #{c.id}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize ${
                        c.status === 'pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <p className="mt-2.5 whitespace-pre-wrap break-words text-sm text-slate-700">{c.content}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {c.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => void onAction('approve', c.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setReplyTargetId(replyTargetId === c.id ? null : c.id);
                        setReplyText('');
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <MessageSquareReply className="h-3.5 w-3.5" />
                      Reply as Admin
                    </button>
                    <button
                      type="button"
                      onClick={() => void onAction('delete', c.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>

                  {replyTargetId === c.id && (
                    <div className="mt-3 flex flex-col gap-2 rounded-lg border border-blue-100 bg-blue-50/50 p-3 sm:flex-row">
                      <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write admin reply (auto-approves parent)..."
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-blue-600 focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={submitting || !replyText.trim()}
                        onClick={() => void submitReply(c)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Post Reply
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <PaginationBar
            pagination={pagination}
            rowCount={comments.length}
            noun={isEn ? 'comments' : 'komentar'}
            isEn={isEn}
            onPageChange={onPageChange}
          />
        </div>

        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <h3 className="text-sm font-semibold text-slate-900">Telegram & Email Dispatch</h3>
            <p className="mt-1 text-xs text-slate-500">
              Preview incoming moderation alerts. When Telegram Bot secrets are unset, alerts appear here so you can test 1-click moderation.
            </p>
            <div className="mt-4 space-y-3">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500">No moderation notifications yet.</p>
              ) : (
                notifications.slice(0, 8).map((n) => (
                  <div key={n.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold uppercase text-slate-700">
                        {n.channel} [{n.lang}]
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-medium ${
                          n.delivery === 'sent'
                            ? 'bg-emerald-100 text-emerald-700'
                            : n.delivery === 'failed'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {n.delivery}
                      </span>
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap break-words font-sans text-xs text-slate-700">
                      {n.preview}
                    </pre>
                    {n.channel === 'telegram' && !n.resolved && comments.some((c) => c.id === n.comment_id && c.status === 'pending') && (
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => void onAction('approve', n.comment_id)}
                          className="rounded-md bg-white border border-slate-300 px-2 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50"
                        >
                          ✅ Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void onAction('delete', n.comment_id)}
                          className="rounded-md bg-white border border-slate-300 px-2 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          🗑️ Hapus
                        </button>
                      </div>
                    )}
                    {n.resolved && (
                      <div className="mt-2 text-[11px] font-medium text-slate-500">
                        Resolved: {n.resolved}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
