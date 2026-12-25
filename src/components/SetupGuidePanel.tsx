import { useEffect, useState } from 'react';
import { Check, Copy, Download, KeyRound } from 'lucide-react';

interface SetupGuidePanelProps {
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

interface WorkerMeta {
  version?: string;
  heroImagesCount?: number;
  staticPagesOrigin?: string;
  staticPagesCount?: number;
  updatedAt: string;
  lines: number;
  bytes: number;
  schemaUpdatedAt: string;
  schemaHash: string;
  schemaChanged: boolean;
}

function formatDateTimeMinute(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Jakarta',
      timeZoneName: 'short',
    }).format(d);
  } catch {
    return iso;
  }
}

export function SetupGuidePanel({ onNotify }: SetupGuidePanelProps) {
  const [schemaSql, setSchemaSql] = useState('Loading schema.sql...');
  const [workerJs, setWorkerJs] = useState('Loading worker.js...');
  const [workerMeta, setWorkerMeta] = useState<WorkerMeta | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [vapidKeys, setVapidKeys] = useState<{ publicKey: string; privateKey: string } | null>(null);
  const [networkSalt, setNetworkSalt] = useState<string>('');
  const [downloadingZip, setDownloadingZip] = useState(false);

  const generateNetworkSalt = () => {
    try {
      const buf = new Uint8Array(32);
      window.crypto.getRandomValues(buf);
      const hex = Array.from(buf, (b) => b.toString(16).padStart(2, '0')).join('');
      setNetworkSalt(hex);
      onNotify('NETWORK_SALT (32-byte hex) generated locally.');
    } catch {
      onNotify('Failed to generate random salt in this browser.', 'err');
    }
  };

  const generateVapidKeys = async () => {
    try {
      const pair = await window.crypto.subtle.generateKey(
        { name: 'ECDSA', namedCurve: 'P-256' },
        true,
        ['sign', 'verify'],
      );
      const rawPub = new Uint8Array(await window.crypto.subtle.exportKey('raw', pair.publicKey));
      const jwkPriv = await window.crypto.subtle.exportKey('jwk', pair.privateKey);
      let bin = '';
      for (let i = 0; i < rawPub.length; i++) bin += String.fromCharCode(rawPub[i]);
      const pubB64u = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      if (!jwkPriv.d) throw new Error('Missing private key');
      setVapidKeys({ publicKey: pubB64u, privateKey: jwkPriv.d });
      onNotify('VAPID keys generated locally.');
    } catch {
      onNotify('Failed to generate VAPID keys in this browser.', 'err');
    }
  };

  useEffect(() => {
    fetch('/schema.sql')
      .then((r) => r.text())
      .then(setSchemaSql)
      .catch(() => setSchemaSql('-- Failed to load schema.sql'));
    fetch('/worker.js')
      .then((r) => r.text())
      .then(setWorkerJs)
      .catch(() => setWorkerJs('// Failed to load worker.js'));
    fetch('/api/worker-meta')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: WorkerMeta | null) => {
        if (data) setWorkerMeta(data);
      })
      .catch(() => undefined);
  }, []);

  const copyText = async (id: string, text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotify(`${label} copied.`);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      onNotify('Copy failed.', 'err');
    }
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const downloadStaticZip = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    try {
      const res = await fetch('/api/static-bundle.zip', { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const buf = await res.arrayBuffer();
      const view = new Uint8Array(buf);
      const isZipMagic = view.length >= 4 && view[0] === 0x50 && view[1] === 0x4b && view[2] === 0x03 && view[3] === 0x04;
      if (!isZipMagic) {
        throw new Error('Server did not return a valid ZIP archive');
      }
      const blob = new Blob([buf], { type: 'application/zip' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'komen-static-pages.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      onNotify(`komen-static-pages.zip (${Math.round(view.length / 1024)} KB) berhasil diunduh.`);
    } catch (err) {
      onNotify(`Gagal mengunduh ZIP: ${err instanceof Error ? err.message : 'Error'}`, 'err');
    } finally {
      setDownloadingZip(false);
    }
  };

  const webhookCmd =
    'https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://komen.web.id/api/telegram-webhook/<ADMIN_SECRET>';

  const secrets = [
    ['ADMIN_SECRET', 'Random strong secret for /adminkomen Bearer auth and Telegram webhook path'],
    ['TELEGRAM_BOT_TOKEN', 'Bot API token from @BotFather (optional if using Resend)'],
    ['TELEGRAM_CHAT_ID', 'Your Telegram numeric user ID from @userinfobot'],
    ['TURNSTILE_SITE_KEY', 'Public key from Cloudflare Turnstile (interaction-only)'],
    ['TURNSTILE_SECRET_KEY', 'Secret key from Cloudflare Turnstile'],
    ['RESEND_API_KEY', 'Optional Resend API key for owner email alerts and opt-in commenter reply notifications'],
    ['NOTIFY_EMAIL', 'Optional destination email address for owner Resend alerts'],
    ['WEBHOOK_URL', 'Optional Discord, Slack, n8n, Zapier, or Make webhook URL for instant new-comment alerts'],
    ['WEBHOOK_SECRET', 'Optional HMAC-SHA256 secret sent in X-Komen-Signature header for custom webhooks'],
    ['VAPID_PUBLIC_KEY', 'Optional Web Push public key (subdomain/domain-wide browser notifications on /kelola)'],
    ['VAPID_PRIVATE_KEY', 'Optional Web Push private key (generate 1-click below — no CLI needed)'],
    ['VAPID_SUBJECT', 'Optional mailto: contact for Web Push VAPID (default: mailto:admin@komen.web.id)'],
    ['NETWORK_SALT', 'Secret random hex for pseudonymous 8-byte HMAC-SHA256 network_hash (all countries; generate 1-click below)'],
    ['MOBILE_ASNS', 'Optional comma-separated extra mobile carrier ASNs added to the 6 default ID carrier ASNs'],
    ['GEMINI_API_KEY', 'Optional Gemini API key for automated AI dummy comment seeding in Admin'],
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900">Cloudflare Worker + D1 Deployment Guide</h2>
        <p className="mt-1 text-sm text-slate-600">
          This preview runs the full comment engine in memory on Node.js. When you are ready to deploy to{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">komen.web.id</code>, use the cleaned-up production{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">worker.js</code> and{' '}
          <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">schema.sql</code> below.
        </p>

        <ol className="mt-5 space-y-4 text-sm text-slate-700">
          <li>
            <span className="font-semibold text-slate-900">1. Create Cloudflare D1 Database:</span> Create a D1 database
            named <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">komen-db</code> and bind it to your Worker
            as <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">DB</code>. Worker v2 automatically migrates
            to the normalized schema (<code>cities</code>, <code>pages</code>, compact <code>comments</code>,{' '}
            <code>events_daily</code>, <code>v_comments</code>, and drops empty <code>visitor_events</code>) on first
            request — or run <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">migrate-telemetry.sql</code>{' '}
            manually in D1 Console.
          </li>
          <li>
            <span className="font-semibold text-slate-900">2. Configure Turnstile (Invisible / Managed):</span> Add a
            Turnstile widget for hidden spam verification (<code className="rounded bg-slate-100 px-1 py-0.5 text-xs">appearance: &apos;interaction-only&apos;</code>).
          </li>
          <li>
            <span className="font-semibold text-slate-900">3. Add Worker Secrets:</span>
            <div className="mt-2 overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full text-left text-xs">
                <tbody className="divide-y divide-slate-100">
                  {secrets.map(([name, desc]) => (
                    <tr key={name}>
                      <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-slate-800">{name}</td>
                      <td className="px-3 py-2 text-slate-600">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </li>
          <li>
            <span className="font-semibold text-slate-900">4. Register Telegram Webhook (once):</span>
            <div className="mt-2 flex items-center gap-2">
              <pre className="flex-1 overflow-x-auto rounded-lg bg-slate-900 px-3 py-2 text-xs text-slate-100">
                <code>{webhookCmd}</code>
              </pre>
              <button
                type="button"
                onClick={() => void copyText('webhook', webhookCmd, 'Webhook URL')}
                className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {copiedId === 'webhook' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </li>
          <li>
            <span className="font-semibold text-slate-900">5. Optional Web Push Keys (No CLI):</span> Generate a pair of
            VAPID keys right in your browser for domain/subdomain-wide push notifications on{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">/kelola</code>, then paste both into Cloudflare
            Worker Secrets.
            <div className="mt-2">
              <button
                type="button"
                onClick={() => void generateVapidKeys()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {vapidKeys ? 'Regenerate VAPID Keys' : 'Generate VAPID Keys'}
              </button>
              {vapidKeys && (
                <div className="mt-2.5 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-32 shrink-0 font-mono font-semibold text-slate-700">VAPID_PUBLIC_KEY</span>
                    <code className="flex-1 truncate rounded bg-white px-2 py-1 text-[11px] text-slate-800 border border-slate-200">
                      {vapidKeys.publicKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText('vapid-pub', vapidKeys.publicKey, 'VAPID_PUBLIC_KEY')}
                      className="rounded border border-slate-200 bg-white px-2 py-1 hover:bg-slate-100"
                    >
                      {copiedId === 'vapid-pub' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-32 shrink-0 font-mono font-semibold text-slate-700">VAPID_PRIVATE_KEY</span>
                    <code className="flex-1 truncate rounded bg-white px-2 py-1 text-[11px] text-slate-800 border border-slate-200">
                      {vapidKeys.privateKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => void copyText('vapid-priv', vapidKeys.privateKey, 'VAPID_PRIVATE_KEY')}
                      className="rounded border border-slate-200 bg-white px-2 py-1 hover:bg-slate-100"
                    >
                      {copiedId === 'vapid-priv' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </li>
          <li>
            <span className="font-semibold text-slate-900">6. Pseudonymous Telemetry Secret (No CLI):</span> Generate a
            32-byte hex <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">NETWORK_SALT</code> locally in your
            browser and paste it into Cloudflare Worker Secrets to enable global{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">network_hash</code> co-occupancy stats in{' '}
            <code className="rounded bg-slate-100 px-1 py-0.5 text-xs">/adminkomen</code>.
            <div className="mt-2">
              <button
                type="button"
                onClick={generateNetworkSalt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <KeyRound className="h-3.5 w-3.5" />
                {networkSalt ? 'Regenerate NETWORK_SALT' : 'Generate NETWORK_SALT'}
              </button>
              {networkSalt && (
                <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <span className="w-32 shrink-0 font-mono font-semibold text-slate-700">NETWORK_SALT</span>
                  <code className="flex-1 truncate rounded border border-slate-200 bg-white px-2 py-1 text-[11px] text-slate-800">
                    {networkSalt}
                  </code>
                  <button
                    type="button"
                    onClick={() => void copyText('network-salt', networkSalt, 'NETWORK_SALT')}
                    className="rounded border border-slate-200 bg-white px-2 py-1 hover:bg-slate-100"
                  >
                    {copiedId === 'network-salt' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </li>
        </ol>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">schema.sql (D1 Bootstrap)</h3>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => void copyText('schema', schemaSql, 'schema.sql')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {copiedId === 'schema' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
              <button
                type="button"
                onClick={() => downloadFile('schema.sql', schemaSql, 'text/plain')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
          <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-100">
            <code>{schemaSql}</code>
          </pre>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900">worker.js (Cloudflare Worker)</h3>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => void copyText('worker', workerJs, 'worker.js')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                {copiedId === 'worker' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                Copy
              </button>
              <button
                type="button"
                onClick={() => downloadFile('worker.js', workerJs, 'application/javascript')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
          <div className="mt-3 space-y-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Versi Worker:{' '}
                <strong className="rounded bg-blue-50 px-1.5 py-0.5 font-mono font-semibold text-blue-700 border border-blue-200">
                  {workerMeta?.version || '—'}
                </strong>
                {typeof workerMeta?.heroImagesCount === 'number' && (
                  <span className="ml-2 text-slate-500">({workerMeta.heroImagesCount} potret hero &rarr; img.komen.web.id)</span>
                )}
              </span>
              <a
                href="https://komen.web.id/api/worker-version"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-blue-700 hover:underline"
              >
                Cek versi live &nearr;
              </a>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span>
                Diperbarui:{' '}
                <strong className="font-semibold text-slate-900">
                  {workerMeta ? formatDateTimeMinute(workerMeta.updatedAt) : '—'}
                </strong>
              </span>
              <span>
                Ukuran / baris:{' '}
                <strong className="font-mono font-semibold text-slate-900">
                  {workerMeta
                    ? `${(workerMeta.bytes / 1024).toFixed(0)} KB · ${workerMeta.lines.toLocaleString('id-ID')} lines`
                    : workerJs.startsWith('Loading')
                      ? '—'
                      : `${workerJs.split('\n').length.toLocaleString('id-ID')} lines`}
                </strong>
              </span>
            </div>
            <div className="rounded-md border border-indigo-200 bg-indigo-50/70 px-3 py-2 text-[11.5px] text-indigo-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <strong className="font-semibold">Paket Halaman Statis (static.komen.web.id)</strong>
                  <p className="mt-0.5 text-indigo-900/80">
                    {typeof workerMeta?.staticPagesCount === 'number'
                      ? `${workerMeta.staticPagesCount} file`
                      : '61 file'}{' '}
                    (artikel <code className="rounded bg-indigo-100 px-1">/form-komentar</code> &amp;{' '}
                    <code className="rounded bg-indigo-100 px-1">/comment-form</code>, halaman trust, direktori,{' '}
                    <code className="rounded bg-indigo-100 px-1">robots.txt</code>, <code className="rounded bg-indigo-100 px-1">CNAME</code>).
                    Upload ke repo GitHub Pages <strong>sebelum</strong> deploy <code className="rounded bg-indigo-100 px-1">worker.js</code> ini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void downloadStaticZip()}
                  disabled={downloadingZip}
                  className="inline-flex items-center gap-1.5 rounded-md bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
                >
                  <Download className="h-3.5 w-3.5" />
                  {downloadingZip ? 'Menyiapkan ZIP...' : 'Download ZIP'}
                </button>
              </div>
            </div>
            {workerMeta && (
              <div
                className={`rounded-md border px-2.5 py-1.5 text-[11.5px] ${
                  workerMeta.schemaChanged
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                {workerMeta.schemaChanged ? (
                  <>
                    <strong>Skema SQL berubah</strong> dibanding <code className="rounded bg-amber-100 px-1">worker.js</code> sebelumnya — jalankan ulang <code className="rounded bg-amber-100 px-1">schema.sql</code> di D1 Console (hash: <code className="font-mono">{workerMeta.schemaHash}</code>).
                  </>
                ) : (
                  <>
                    <strong>Skema SQL tidak berubah</strong> dibanding <code className="rounded bg-emerald-100 px-1">worker.js</code> sebelumnya — tidak perlu migrasi D1 (hash: <code className="font-mono">{workerMeta.schemaHash}</code>).
                  </>
                )}
              </div>
            )}
          </div>
          <pre className="mt-3 max-h-80 overflow-auto rounded-lg bg-slate-900 p-3 text-xs leading-relaxed text-slate-100">
            <code>{workerJs}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
