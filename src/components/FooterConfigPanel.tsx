import { useEffect, useState } from 'react';
import { LayoutTemplate, Plus, Trash2, Save, ExternalLink } from 'lucide-react';
import type { FooterConfig, FooterCustomLink } from '../types';

interface FooterConfigPanelProps {
  authRequired: boolean;
  adminToken: string;
  authError: boolean;
  footerConfig: FooterConfig;
  onUpdateFooter: (config: FooterConfig) => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function FooterConfigPanel({
  authRequired,
  adminToken,
  authError,
  footerConfig,
  onUpdateFooter,
  onNotify,
}: FooterConfigPanelProps) {
  const [customText, setCustomText] = useState(footerConfig.customText || '');
  const [links, setLinks] = useState<FooterCustomLink[]>(footerConfig.customLinks || []);
  const [newLabel, setNewLabel] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCol, setNewCol] = useState<1 | 2 | 3>(2);
  const [newNoindex, setNewNoindex] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCustomText(footerConfig.customText || '');
    setLinks(footerConfig.customLinks || []);
  }, [footerConfig]);

  const handleAddLink = () => {
    if (!newLabel.trim() || !newUrl.trim()) {
      onNotify('Label dan URL tautan harus diisi.', 'err');
      return;
    }
    const item: FooterCustomLink = {
      id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: newLabel.trim(),
      url: newUrl.trim(),
      column: newCol,
      isExternal: /^https?:\/\//i.test(newUrl),
      isNoindex: newNoindex,
    };
    const updated = [...links, item];
    setLinks(updated);
    setNewLabel('');
    setNewUrl('');
    setNewNoindex(false);
  };

  const handleDeleteLink = (id: string) => {
    setLinks(links.filter((l) => l.id !== id));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/footer', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
        },
        body: JSON.stringify({
          customText,
          customLinks: links,
        }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { footer: FooterConfig };
      onUpdateFooter(data.footer);
      onNotify('Pengaturan footer berhasil disimpan & diterapkan di seluruh halaman.');
    } catch {
      onNotify('Gagal menyimpan pengaturan footer.', 'err');
    } finally {
      setSaving(false);
    }
  };

  if (authRequired && authError && !adminToken) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <h2 className="text-lg font-bold">Autentikasi Diperlukan</h2>
        <p className="mt-1 text-sm">Masukkan token ADMIN_SECRET di tab Moderasi terlebih dahulu untuk mengelola Footer.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <LayoutTemplate className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Pengaturan Footer Global (3 Kolom)</h2>
            <p className="text-sm text-slate-500">
              Sesuaikan teks pengumuman bawah dan tambahkan tautan kustom baru ke kolom footer manapun di seluruh halaman publik komen.web.id.
            </p>
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-800">
              Teks Pengumuman / Catatan Kaki (Custom Notice Box)
            </label>
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="Cth: Form Komentar gratis yang ringan, cepat, dan terbuka."
              className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-hidden"
            />
            <p className="mt-1 text-xs text-slate-500">
              Kosongkan jika hanya ingin menampilkan 3 kolom standar.
            </p>
          </div>

          <div className="border-t border-slate-200 pt-5">
            <h3 className="text-sm font-bold text-slate-900">Tambah Tautan Kustom ke Footer</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tentukan label, URL tujuan, dan kolom penempatan (Kolom 1, 2, atau 3).
            </p>

            <div className="mt-3 grid gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Label Tautan (Cth: Komunitas Telegram)"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-hidden"
                />
              </div>
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="URL / Path (Cth: https://t.me/...)"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-hidden"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  value={newCol}
                  onChange={(e) => setNewCol(Number(e.target.value) as 1 | 2 | 3)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-hidden bg-white"
                >
                  <option value={1}>Kolom 1 (Brand)</option>
                  <option value={2}>Kolom 2 (Fitur)</option>
                  <option value={3}>Kolom 3 (Legal)</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <button
                  type="button"
                  onClick={handleAddLink}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900"
                >
                  <Plus className="h-4 w-4" />
                  Tambah
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newNoindex}
                  onChange={(e) => setNewNoindex(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Beri atribut noindex / nofollow (rel=&quot;noindex nofollow&quot;)</span>
              </label>
            </div>

            {links.length > 0 ? (
              <div className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200 bg-slate-50">
                {links.map((link) => (
                  <div key={link.id} className="flex items-center justify-between px-4 py-3 text-sm">
                    <div className="flex items-center gap-3">
                      <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800">
                        Kolom {link.column}
                      </span>
                      <div>
                        <span className="font-semibold text-slate-900">{link.label}</span>
                        {link.isNoindex && (
                          <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            noindex
                          </span>
                        )}
                        <a
                          href={link.url}
                          target="_blank"
                          rel="noreferrer"
                          className="ml-2 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                        >
                          {link.url}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(link.id)}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
                Belum ada tautan kustom tambahan.
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-200">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? 'Menyimpan...' : 'Simpan & Terapkan Footer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
