import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertTriangle, CheckCircle2, Globe, Monitor, RefreshCw, Shield, Smartphone } from 'lucide-react';
import type { TelemetryReport } from '../types';

interface TelemetryPanelProps {
  authRequired: boolean;
  adminToken: string;
  authError: boolean;
  onSaveToken: (token: string) => void;
  lang: 'id' | 'en';
}

export function TelemetryPanel({ authRequired, adminToken, authError, onSaveToken, lang }: TelemetryPanelProps) {
  const [tokenInput, setTokenInput] = useState(adminToken);
  const [report, setReport] = useState<TelemetryReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEn = lang === 'en';

  const loadTelemetry = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const headers: Record<string, string> = adminToken ? { Authorization: `Bearer ${adminToken}` } : {};
      const res = await fetch('/api/admin/telemetry', { headers });
      if (res.status === 401) {
        setError(isEn ? 'Invalid or missing ADMIN_SECRET.' : 'ADMIN_SECRET salah atau belum diisi.');
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = (await res.json()) as TelemetryReport;
      setReport(data);
    } catch {
      setError(isEn ? 'Failed to load telemetry report.' : 'Gagal memuat laporan telemetri.');
    } finally {
      setLoading(false);
    }
  }, [adminToken, isEn]);

  useEffect(() => {
    void loadTelemetry();
  }, [loadTelemetry]);

  if (authRequired && authError) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-slate-900">
          <Shield className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold">{isEn ? 'Admin Authentication' : 'Autentikasi Admin'}</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          {isEn ? 'Enter ADMIN_SECRET to view telemetry metrics.' : 'Masukkan ADMIN_SECRET untuk melihat laporan telemetri.'}
        </p>
        <form
          className="mt-4 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            onSaveToken(tokenInput.trim());
          }}
        >
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="ADMIN_SECRET"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            {isEn ? 'Unlock Telemetry' : 'Buka Telemetri'}
          </button>
        </form>
      </div>
    );
  }

  const maxGuestHits = Math.max(1, ...(report?.screenBuckets.guest.map((b) => b.hits) || [0]));
  const maxWmHits = Math.max(1, ...(report?.screenBuckets.webmaster.map((b) => b.hits) || [0]));

  const summary = report?.summary;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Activity className="h-5 w-5 text-blue-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {isEn ? 'Pseudonymous Telemetry (D1 v2)' : 'Telemetri Pseudonim (D1 v2)'}
            </h2>
            <p className="text-xs text-slate-500">
              {isEn
                ? 'Aggregated without raw IP addresses, full User-Agent strings, or raw ASN values (UU PDP 27/2022).'
                : 'Diringkas tanpa menyimpan IP mentah, User-Agent lengkap, atau nomor ASN mentah (UU PDP 27/2022).'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadTelemetry()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          {isEn ? 'Refresh' : 'Muat Ulang'}
        </button>
      </div>

      {report && !report.saltConfigured && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <strong>{isEn ? 'NETWORK_SALT is not configured yet.' : 'NETWORK_SALT belum diatur.'}</strong>{' '}
            {isEn
              ? 'Generate a random hex key in /setup and add it as a Cloudflare Worker Secret so network_hash can be computed safely across all countries.'
              : 'Buat kunci hex acak di halaman /setup lalu tambahkan ke Cloudflare Worker Secrets agar network_hash dapat dihitung aman untuk semua negara.'}
          </div>
        </div>
      )}

      {report && report.saltConfigured && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          {isEn
            ? 'NETWORK_SALT active — HMAC-SHA256 (/24 IPv4, /64 IPv6, truncated 8 bytes) enabled globally.'
            : 'NETWORK_SALT aktif — HMAC-SHA256 (/24 IPv4, /64 IPv6, 8 byte) berjalan untuk semua negara.'}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {[
          { label: isEn ? 'Comments' : 'Komentar', value: summary?.totalComments ?? 0 },
          { label: 'network_hash', value: summary?.withNetwork ?? 0 },
          { label: isEn ? 'With City' : 'Ada Kota', value: summary?.withCity ?? 0 },
          { label: 'screen_w', value: summary?.withScreen ?? 0 },
          { label: isEn ? 'Mobile ASN' : 'Seluler (ID)', value: summary?.mobileComments ?? 0 },
          { label: 'widget_open', value: summary?.widgetOpens ?? 0 },
          { label: 'widget_gen', value: summary?.widgetGenerates ?? 0 },
          { label: 'approve', value: summary?.approves ?? 0 },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border border-slate-200 bg-white px-3.5 py-3 shadow-xs">
            <div className="truncate text-[11px] font-medium text-slate-500">{item.label}</div>
            <div className="mt-1 font-mono text-xl font-bold text-slate-900">{item.value.toLocaleString('id-ID')}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* A1: Co-occupancy */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="border-b border-slate-100 px-5 py-3.5">
            <h3 className="text-sm font-semibold text-slate-900">
              {isEn ? 'A1. Shared Fixed Networks (Co-occupancy)' : 'A1. Jaringan Non-Seluler Bersama'}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEn
                ? 'Non-mobile /24 or /64 hashes with >1 distinct contact email.'
                : 'Hash jaringan non-seluler (/24 atau /64) dengan lebih dari 1 kontak tamu unik.'}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">network_hash</th>
                  <th className="px-3 py-2.5 text-right font-semibold">{isEn ? 'Guests' : 'Tamu'}</th>
                  <th className="px-3 py-2.5 text-right font-semibold">{isEn ? 'Comments' : 'Komentar'}</th>
                  <th className="px-4 py-2.5 font-semibold">{isEn ? 'Cities' : 'Kota'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!report?.cooccupancy.length ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-slate-400">
                      {isEn ? 'No shared fixed-network clusters yet.' : 'Belum ada jaringan non-seluler dengan banyak kontak.'}
                    </td>
                  </tr>
                ) : (
                  report.cooccupancy.map((row) => (
                    <tr key={row.net}>
                      <td className="px-4 py-2 font-mono text-slate-700">{row.net}</td>
                      <td className="px-3 py-2 text-right font-semibold text-slate-900">{row.guests}</td>
                      <td className="px-3 py-2 text-right text-slate-600">{row.comments}</td>
                      <td className="px-4 py-2 text-slate-600">{row.cities || '—'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* A2: City/Country distribution */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-3.5">
            <Globe className="h-4 w-4 text-slate-500" />
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {isEn ? 'A2. City & Country Distribution' : 'A2. Sebaran Kota & Negara'}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {isEn ? 'Normalized via cities table from edge geo metadata.' : 'Dinormalisasi lewat tabel cities dari metadata edge.'}
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">{isEn ? 'Country' : 'Negara'}</th>
                  <th className="px-4 py-2.5 font-semibold">{isEn ? 'City' : 'Kota'}</th>
                  <th className="px-4 py-2.5 text-right font-semibold">{isEn ? 'Comments' : 'Komentar'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {!report?.cities.length ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-slate-400">
                      {isEn ? 'No geo metadata recorded yet.' : 'Belum ada data kota/negara yang tercatat.'}
                    </td>
                  </tr>
                ) : (
                  report.cities.map((row, idx) => (
                    <tr key={`${row.country_code}-${row.city}-${idx}`}>
                      <td className="px-4 py-2 font-mono font-semibold text-slate-700">{row.country_code || '—'}</td>
                      <td className="px-4 py-2 text-slate-700">{row.city || (isEn ? '(Unknown)' : '(Tidak diketahui)')}</td>
                      <td className="px-4 py-2 text-right font-semibold text-slate-900">{row.count}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* A3 & A4: Guest vs Webmaster screen_w buckets */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="text-sm font-semibold text-slate-900">
          {isEn ? 'A3 & A4. Screen Width Comparison (Guest vs Webmaster)' : 'A3 & A4. Perbandingan Lebar Layar (Tamu vs Webmaster)'}
        </h3>
        <p className="mt-0.5 text-xs text-slate-500">
          {isEn
            ? 'Guest comments store screen_w directly; webmaster events (widget_open, widget_generate, approve) aggregate daily by screen bucket.'
            : 'Komentar tamu menyimpan screen_w; aksi webmaster (widget_open, widget_generate, approve) diringkas harian per rentang layar.'}
        </p>

        <div className="mt-4 grid gap-6 md:grid-cols-2">
          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Smartphone className="h-3.5 w-3.5 text-blue-600" />
              {isEn ? 'Guests (comments.screen_w)' : 'Tamu (comments.screen_w)'}
            </div>
            <div className="space-y-2">
              {(report?.screenBuckets.guest || []).map((b) => (
                <div key={`g-${b.bucket}`} className="flex items-center gap-2.5 text-xs">
                  <span className="w-28 shrink-0 text-slate-600">{b.label}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{ width: `${b.hits > 0 ? Math.max(4, Math.round((b.hits / maxGuestHits) * 100)) : 0}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-mono font-semibold text-slate-800">{b.hits}</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Monitor className="h-3.5 w-3.5 text-emerald-600" />
              {isEn ? 'Webmasters (events_daily)' : 'Webmaster (events_daily)'}
            </div>
            <div className="space-y-2">
              {(report?.screenBuckets.webmaster || []).map((b) => (
                <div key={`w-${b.bucket}`} className="flex items-center gap-2.5 text-xs">
                  <span className="w-28 shrink-0 text-slate-600">{b.label}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600 transition-all"
                      style={{ width: `${b.hits > 0 ? Math.max(4, Math.round((b.hits / maxWmHits) * 100)) : 0}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right font-mono font-semibold text-slate-800">{b.hits}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
