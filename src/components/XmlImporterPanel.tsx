import { useMemo, useRef, useState } from 'react';
import { FileCode2, KeyRound, RotateCcw, Upload } from 'lucide-react';
import type { DomainRecord } from '../types';
import { parseCommentXml, type XmlImportFormat, type XmlParseResult } from '../utils/xmlCommentParser';

interface XmlImporterPanelProps {
  authRequired: boolean;
  adminToken: string;
  authError: boolean;
  domains: DomainRecord[];
  onSaveToken: (token: string) => void;
  onImported: () => Promise<void>;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function XmlImporterPanel({
  authRequired,
  adminToken,
  authError,
  domains,
  onSaveToken,
  onImported,
  onNotify,
}: XmlImporterPanelProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [tokenInput, setTokenInput] = useState(adminToken);
  const [targetDomain, setTargetDomain] = useState('');
  const [format, setFormat] = useState<XmlImportFormat>('auto');
  const [statusMode, setStatusMode] = useState<'source' | 'approved' | 'pending'>('source');
  const [stripSlash, setStripSlash] = useState(false);
  const [skipDuplicates, setSkipDuplicates] = useState(true);
  const [includeEmail, setIncludeEmail] = useState(true);
  const [rawXml, setRawXml] = useState('');
  const [parseError, setParseError] = useState('');
  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number; label: string } | null>(null);

  const parsed: XmlParseResult | null = useMemo(() => {
    if (!rawXml) return null;
    try {
      setParseError('');
      return parseCommentXml(rawXml, { format, stripTrailingSlash: stripSlash, includeEmail });
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Gagal membaca file XML.');
      return null;
    }
  }, [rawXml, format, stripSlash, includeEmail]);

  const uniqueSlugCount = useMemo(() => {
    if (!parsed) return 0;
    return new Set(parsed.items.map((it) => it.slug)).size;
  }, [parsed]);

  const handleFileChange = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setRawXml(text);
      setProgress(null);
      try {
        const res = parseCommentXml(text, { format, stripTrailingSlash: stripSlash, includeEmail });
        if (!targetDomain && res.detectedHosts[0]) {
          setTargetDomain(res.detectedHosts[0]);
        }
      } catch {
        // Handled by parsed memo
      }
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleReset = () => {
    setRawXml('');
    setParseError('');
    setProgress(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleImport = async () => {
    const dom = targetDomain.trim().toLowerCase();
    if (!dom || !dom.includes('.')) {
      onNotify('Masukkan domain target yang valid terlebih dahulu.', 'err');
      return;
    }
    if (!parsed || !parsed.items.length) return;

    setImporting(true);
    const chunkSize = 40;
    const total = parsed.items.length;
    const totalBatches = Math.ceil(total / chunkSize);
    const extMap: Record<string, number> = {};
    let totalInserted = 0;
    let totalSkipped = 0;

    try {
      for (let b = 0; b < totalBatches; b++) {
        const slice = parsed.items.slice(b * chunkSize, (b + 1) * chunkSize);
        const neededExt: Record<string, number> = {};
        for (const item of slice) {
          if (item.parent_ext_id && extMap[item.parent_ext_id]) {
            neededExt[item.parent_ext_id] = extMap[item.parent_ext_id];
          }
        }
        setProgress({
          done: b * chunkSize,
          total,
          label: `Mengimpor batch ${b + 1}/${totalBatches} (${b * chunkSize}/${total} komentar)...`,
        });

        const res = await fetch('/api/admin/import-comments', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
          },
          body: JSON.stringify({
            domain: dom,
            status_mode: statusMode,
            skip_duplicates: skipDuplicates,
            ext_map: neededExt,
            items: slice,
          }),
        });
        const data = (await res.json()) as {
          error?: string;
          inserted?: number;
          skipped?: number;
          id_map?: Record<string, number>;
        };
        if (!res.ok) throw new Error(data.error || 'Gagal mengimpor batch.');
        totalInserted += Number(data.inserted || 0);
        totalSkipped += Number(data.skipped || 0);
        if (data.id_map) Object.assign(extMap, data.id_map);
      }

      const summary = `Impor selesai ke ${dom}! Masuk: ${totalInserted}, dilewati/duplikat: ${totalSkipped}.`;
      setProgress({ done: total, total, label: summary });
      onNotify(summary);
      await onImported();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Gagal mengimpor XML.', 'err');
    } finally {
      setImporting(false);
    }
  };

  if (authRequired && authError) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-slate-900">
          <KeyRound className="h-5 w-5 text-blue-600" />
          <h2 className="text-base font-semibold">Admin Secret Required</h2>
        </div>
        <p className="mt-1.5 text-sm text-slate-600">Masukkan ADMIN_SECRET untuk mengakses Impor XML.</p>
        <div className="mt-4 flex gap-2">
          <input
            type="password"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Bearer ADMIN_SECRET"
            className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => onSaveToken(tokenInput)}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Unlock
          </button>
        </div>
      </div>
    );
  }

  const pct = progress && progress.total > 0 ? Math.min(100, Math.round((progress.done / progress.total) * 100)) : 0;

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-950">
        <strong>Impor Komentar Client-Side (Zero Worker CPU):</strong> File ekspor <strong>Disqus XML</strong>,{' '}
        <strong>WordPress WXR</strong>, dan <strong>Blogger Atom XML</strong> dibaca langsung di browser (
        <code>DOMParser</code>), dibersihkan tag HTML-nya, lalu dikirim ke database dalam batch kecil 40 komentar dengan
        relasi balasan &amp; URL slug asli tetap terjaga.
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        <h3 className="flex items-center gap-2 text-base font-semibold text-slate-900">
          <FileCode2 className="h-4 w-4 text-blue-600" />
          1. Domain Tujuan &amp; File Ekspor XML
        </h3>

        <div className="grid gap-3 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Pilih Domain Terdaftar (opsional)</label>
            <select
              value={domains.some((d) => d.domain === targetDomain) ? targetDomain : ''}
              onChange={(e) => {
                if (e.target.value) setTargetDomain(e.target.value);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">-- Ketik manual atau pilih domain --</option>
              {domains.map((d) => (
                <option key={d.domain} value={d.domain}>
                  {d.domain}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Domain Target (wajib)</label>
            <input
              type="text"
              value={targetDomain}
              onChange={(e) => setTargetDomain(e.target.value)}
              placeholder="contoh: blog.com"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">File Ekspor (.xml)</label>
            <input
              ref={fileRef}
              type="file"
              accept=".xml,text/xml,application/xml"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm file:mr-3 file:rounded file:border-0 file:bg-slate-100 file:px-2.5 file:py-1 file:text-xs file:font-semibold"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Format Sumber</label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as XmlImportFormat)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="auto">Deteksi Otomatis</option>
              <option value="disqus">Disqus XML</option>
              <option value="wordpress">WordPress WXR (.xml)</option>
              <option value="blogger">Blogger Atom (.xml)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600">Status Komentar Impor</label>
            <select
              value={statusMode}
              onChange={(e) => setStatusMode(e.target.value as 'source' | 'approved' | 'pending')}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="source">Ikuti Status Asli XML</option>
              <option value="approved">Semua Langsung Tayang</option>
              <option value="pending">Semua Pending (Review Moderasi)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-700">
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" checked={stripSlash} onChange={(e) => setStripSlash(e.target.checked)} />
            Hapus trailing slash URL (/artikel/ &rarr; /artikel)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" checked={skipDuplicates} onChange={(e) => setSkipDuplicates(e.target.checked)} />
            Lewati komentar duplikat otomatis
          </label>
          <label className="inline-flex cursor-pointer items-center gap-1.5">
            <input type="checkbox" checked={includeEmail} onChange={(e) => setIncludeEmail(e.target.checked)} />
            Sertakan email pengirim (privat)
          </label>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h3 className="text-base font-semibold text-slate-900">2. Pratinjau Hasil Parse Browser &amp; Eksekusi Impor</h3>

        {!rawXml && (
          <p className="text-sm text-slate-500">
            Pilih file <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">.xml</code> di atas untuk melihat
            pratinjau komentar sebelum dimasukkan ke database.
          </p>
        )}

        {parseError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700">
            {parseError}
          </div>
        )}

        {parsed && (
          <div className="space-y-3">
            <div className="text-sm font-semibold text-slate-900">
              Terdeteksi {parsed.format.toUpperCase()}: {parsed.items.length} komentar valid di {uniqueSlugCount} URL
              halaman.
            </div>
            {(parsed.skippedSpam > 0 || parsed.skippedEmpty > 0) && (
              <div className="text-xs text-slate-500">
                Dilewati (spam/hapus/kosong): {parsed.skippedSpam + parsed.skippedEmpty} item.
              </div>
            )}

            {parsed.items.length > 0 && (
              <div className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-1">
                {parsed.items.slice(0, 5).map((it) => (
                  <div key={it.ext_id} className="py-2.5 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <strong className="text-slate-900">{it.author_name}</strong>
                      <span className="font-mono text-blue-700">{it.slug}</span>
                      {it.parent_ext_id && <span className="italic text-slate-500">reply</span>}
                      <span className="text-slate-500">{it.status}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-slate-600">{it.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {progress && (
          <div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-slate-600">{progress.label}</p>
          </div>
        )}

        {rawXml && (
          <div className="flex flex-wrap gap-2 pt-1">
            {parsed && parsed.items.length > 0 && (
              <button
                type="button"
                disabled={importing}
                onClick={() => void handleImport()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Upload className="h-4 w-4" />
                {importing ? 'Mengimpor...' : 'Mulai Impor ke DB'}
              </button>
            )}
            <button
              type="button"
              disabled={importing}
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RotateCcw className="h-4 w-4" />
              Reset File
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
