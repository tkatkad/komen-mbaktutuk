import { useState } from 'react';
import { Check, Copy, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { ADMIN_PAGE_LIMITS, PaginationBar } from './PaginationBar';
import type { DomainRecord, PaginationMeta } from '../types';

interface DomainsPanelProps {
  apiBase: string;
  domains: DomainRecord[];
  pagination: PaginationMeta;
  searchQuery: string;
  enforceWhitelist: boolean;
  isEn?: boolean;
  loading?: boolean;
  onSearchChange: (q: string) => void;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
  onRefresh: () => void;
  onAddDomain: (domain: string, label: string, defaultLang: 'auto' | 'id' | 'en') => Promise<void>;
  onToggleDomain: (domain: string, isActive: boolean) => Promise<void>;
  onDeleteDomain: (domain: string) => Promise<void>;
  onToggleWhitelistMode: (enforce: boolean) => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function DomainsPanel({
  apiBase,
  domains,
  pagination,
  searchQuery,
  enforceWhitelist,
  isEn = false,
  loading = false,
  onSearchChange,
  onPageChange,
  onLimitChange,
  onRefresh,
  onAddDomain,
  onToggleDomain,
  onDeleteDomain,
  onToggleWhitelistMode,
  onNotify,
}: DomainsPanelProps) {
  const [domainInput, setDomainInput] = useState('');
  const [labelInput, setLabelInput] = useState('');
  const [langInput, setLangInput] = useState<'auto' | 'id' | 'en'>('auto');
  const [copiedDomain, setCopiedDomain] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!domainInput.trim()) return;
    setSaving(true);
    try {
      await onAddDomain(domainInput.trim(), labelInput.trim(), langInput);
      setDomainInput('');
      setLabelInput('');
      setLangInput('auto');
    } finally {
      setSaving(false);
    }
  };

  const sanitizeAttr = (val: string) => val.replace(/["'<>\r\n]+/g, '').trim();

  const copySnippet = async (d: DomainRecord) => {
    const cleanBase = (apiBase || window.location.origin).replace(/\/+$/, '');
    const langAttr = d.default_lang === 'id' || d.default_lang === 'en' ? ` data-lang="${d.default_lang}"` : '';
    const verifyAttr = d.verify_code ? ` data-verify="${sanitizeAttr(d.verify_code)}"` : '';
    const code = `<div id="komen-thread" data-domain="${sanitizeAttr(d.domain)}"${langAttr}${verifyAttr}></div>\n<script src="${cleanBase}/embed.js" async></script>`;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedDomain(d.domain);
      onNotify(`Snippet for ${d.domain} copied.`);
      setTimeout(() => setCopiedDomain(null), 1600);
    } catch {
      onNotify('Copy failed.', 'err');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Domain Whitelist Enforcement</h2>
            <p className="mt-0.5 text-xs text-slate-600">
              {enforceWhitelist
                ? 'Strict mode active: only active domains registered below can load or submit comments.'
                : 'Open multi-tenant mode: any domain can embed the widget automatically without pre-registration.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void onToggleWhitelistMode(!enforceWhitelist)}
          className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
            enforceWhitelist
              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
              : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          {enforceWhitelist ? 'Whitelist Enforced (ON)' : 'Open Mode (Enable Whitelist)'}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <h3 className="text-sm font-semibold text-slate-900">Register Domain</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-12">
          <input
            type="text"
            value={domainInput}
            onChange={(e) => setDomainInput(e.target.value)}
            placeholder="example.com"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:col-span-4"
          />
          <input
            type="text"
            value={labelInput}
            onChange={(e) => setLabelInput(e.target.value)}
            placeholder="Site label (optional)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 sm:col-span-4"
          />
          <select
            value={langInput}
            onChange={(e) => setLangInput(e.target.value as 'auto' | 'id' | 'en')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none sm:col-span-2"
          >
            <option value="auto">Auto (HTML)</option>
            <option value="id">ID</option>
            <option value="en">EN</option>
          </select>
          <button
            type="submit"
            disabled={saving || !domainInput.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50 sm:col-span-2"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={isEn ? 'Search domain or label...' : 'Cari domain atau label...'}
            className="min-w-[220px] rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
          />
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <span>{isEn ? 'Per page:' : 'Per halaman:'}</span>
            <select
              aria-label="Domain per halaman"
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
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <PaginationBar
        pagination={pagination}
        rowCount={domains.length}
        noun="domain"
        isEn={isEn}
        onPageChange={onPageChange}
      />

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <tr>
              <th className="px-4 py-3">Domain</th>
              <th className="px-4 py-3">Language</th>
              <th className="px-4 py-3">Comments</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {domains.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-sm text-slate-500">
                  No domains registered yet.
                </td>
              </tr>
            ) : (
              domains.map((d) => (
                <tr key={d.domain} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="font-mono text-sm font-medium text-slate-900">{d.domain}</div>
                    {d.label && <div className="text-xs text-slate-500">{d.label}</div>}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium uppercase text-slate-700">
                      {d.default_lang}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {d.commentCount ?? 0} total
                    {(d.pendingCount ?? 0) > 0 && (
                      <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 font-medium text-amber-800">
                        {d.pendingCount} pending
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void onToggleDomain(d.domain, !d.is_active)}
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                        d.is_active
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                    >
                      {d.is_active ? 'Active' : 'Paused'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void copySnippet(d)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {copiedDomain === d.domain ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        Snippet
                      </button>
                      <button
                        type="button"
                        onClick={() => void onDeleteDomain(d.domain)}
                        className="inline-flex items-center rounded-md border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                        title="Remove domain"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        pagination={pagination}
        rowCount={domains.length}
        noun="domain"
        isEn={isEn}
        onPageChange={onPageChange}
      />
    </div>
  );
}
