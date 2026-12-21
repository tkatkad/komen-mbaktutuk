export function getWorkerLandingHTML(origin: string): string {
  const safeOrigin = origin.replace(/\/+$/, '').replace(/[<>"'&]/g, '');
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>komen.web.id — Kolom Komentar Simpel untuk Website Anda</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --body: #334155;
      --muted: #64748b;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --accent-soft: #eff6ff;
      --accent-border: #bfdbfe;
      --ok-bg: #ecfdf5;
      --ok-text: #047857;
      --ok-border: #a7f3d0;
      --code-bg: #0f172a;
      --code-text: #f8fafc;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.65;
      -webkit-font-smoothing: antialiased;
    }
    header {
      background: rgba(255, 255, 255, 0.92);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .wrap {
      max-width: 780px;
      margin: 0 auto;
      padding: 0 22px;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 68px;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text);
      font-weight: 700;
      font-size: 17px;
      letter-spacing: -0.01em;
    }
    .logo {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      background: var(--accent);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 16px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 11px 20px;
      border-radius: 10px;
      font-size: 14.5px;
      font-weight: 600;
      text-decoration: none;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease;
    }
    .btn:hover { background: #f1f5f9; }
    .btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }
    .btn-primary:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
    }
    .btn-ghost {
      padding: 9px 15px;
      font-size: 13.5px;
      background: var(--surface);
    }
    main { padding: 56px 0 64px; }

    /* Hero */
    .hero {
      text-align: left;
      margin-bottom: 44px;
    }
    h1 {
      font-size: 40px;
      line-height: 1.15;
      margin: 0 0 16px;
      letter-spacing: -0.03em;
      color: var(--text);
      max-width: 620px;
    }
    .lead {
      font-size: 18px;
      line-height: 1.6;
      color: var(--body);
      margin: 0 0 28px;
      max-width: 600px;
    }
    .hero-benefits {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px 24px;
      margin-top: 28px;
      padding-top: 24px;
      border-top: 1px solid var(--border);
    }
    .benefit {
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .check-dot {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: var(--ok-bg);
      border: 1px solid var(--ok-border);
      color: var(--ok-text);
      font-size: 12px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .benefit strong {
      display: block;
      font-size: 15px;
      color: var(--text);
      margin-bottom: 2px;
    }
    .benefit span {
      display: block;
      font-size: 13.5px;
      color: var(--muted);
      line-height: 1.45;
    }

    /* Cards & Steps */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 28px;
    }
    .card-title {
      font-size: 24px;
      line-height: 1.25;
      letter-spacing: -0.02em;
      margin: 0 0 8px;
    }
    .card-sub {
      font-size: 15px;
      color: var(--muted);
      margin: 0 0 28px;
    }
    .step {
      display: flex;
      gap: 16px;
      padding: 20px 0;
      border-top: 1px solid #f1f5f9;
    }
    .step:first-of-type {
      border-top: none;
      padding-top: 4px;
    }
    .step:last-of-type {
      padding-bottom: 0;
    }
    .step-num {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent);
      font-size: 15px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .step-body { flex: 1; min-width: 0; }
    .step-body h3 {
      font-size: 17px;
      margin: 0 0 6px;
      color: var(--text);
    }
    .step-body p {
      font-size: 14.5px;
      color: var(--body);
      margin: 0 0 12px;
    }
    .input-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }
    .input-domain {
      flex: 1;
      min-width: 220px;
      padding: 12px 14px;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      font-size: 15px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    .input-domain:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }
    pre {
      margin: 0;
      background: var(--code-bg);
      color: var(--code-text);
      padding: 16px 18px;
      border-radius: 11px;
      overflow-x: auto;
      font-size: 13px;
      line-height: 1.6;
    }
    .copy-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      flex-wrap: wrap;
      margin-top: 12px;
    }
    .gen-note {
      font-size: 13.5px;
      color: var(--muted);
      margin: 0;
      flex: 1;
      min-width: 200px;
    }
    .gen-note.ready { color: var(--ok-text); font-weight: 500; }
    .gen-note.error { color: #b91c1c; font-weight: 500; }

    /* Help Accordion ("Untuk apa kode ini?") */
    .help-details {
      margin-top: 12px;
      font-size: 13.5px;
      color: var(--muted);
    }
    .help-details summary {
      cursor: pointer;
      color: var(--accent);
      font-weight: 600;
      list-style: none;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }
    .help-details summary::-webkit-details-marker { display: none; }
    .help-details summary:hover { text-decoration: underline; }
    .help-details p {
      margin: 8px 0 0;
      padding: 12px 14px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 9px;
      font-size: 13.5px;
      color: var(--body);
      line-height: 1.55;
    }

    /* Owner Approval Card */
    .approve-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 28px;
    }
    .approve-card p {
      font-size: 15.5px;
      color: var(--body);
      margin: 0 0 22px;
      max-width: 600px;
    }
    .approve-note {
      font-size: 13.5px !important;
      color: var(--muted) !important;
      margin: 14px 0 0 !important;
    }

    /* Advanced Developer Accordion (Closed by default) */
    .adv-details {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      margin-bottom: 16px;
      overflow: hidden;
    }
    .adv-details summary {
      padding: 16px 22px;
      font-size: 14.5px;
      font-weight: 600;
      color: var(--body);
      cursor: pointer;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .adv-details summary::-webkit-details-marker { display: none; }
    .adv-details summary:hover { background: #f8fafc; color: var(--text); }
    .adv-chevron {
      font-size: 12px;
      color: var(--muted);
      transition: transform 0.15s ease;
    }
    .adv-details[open] .adv-chevron { transform: rotate(180deg); }
    .adv-body {
      padding: 4px 22px 22px;
      border-top: 1px solid var(--border);
      overflow-x: auto;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      margin-top: 12px;
    }
    th, td {
      text-align: left;
      padding: 10px 8px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    th { color: var(--muted); font-weight: 600; font-size: 12px; }
    tr:last-child td { border-bottom: none; }
    code.inline {
      background: #f1f5f9;
      padding: 2px 5px;
      border-radius: 4px;
      font-size: 12px;
      color: #0f172a;
    }

    footer {
      border-top: 1px solid var(--border);
      padding: 28px 0 36px;
      color: var(--muted);
      font-size: 13px;
    }
    .foot-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px 18px;
    }
    footer a {
      color: var(--muted);
      text-decoration: none;
    }
    footer a:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .foot-op {
      font-size: 12px;
      color: #94a3b8;
    }
    .foot-op a { color: #64748b; }

    @media (max-width: 600px) {
      main { padding: 36px 0 48px; }
      h1 { font-size: 30px; }
      .lead { font-size: 16px; }
      .hero-benefits { grid-template-columns: 1fr; }
      .card, .approve-card { padding: 22px; }
      .step { gap: 12px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      <a class="brand" href="/">
        <span class="logo">K</span>
        <span>komen.web.id</span>
      </a>
      <a class="btn btn-ghost" href="/kelola">Kelola Komentar</a>
    </div>
  </header>

  <main class="wrap">
    <!-- 1. Hero (Human Language, No Jargon) -->
    <section class="hero">
      <h1>Kolom komentar simpel untuk website Anda.</h1>
      <p class="lead">
        Pasang di artikel atau halaman mana pun hanya dengan 2 baris kode. Tanpa bikin akun, tanpa atur database, dan langsung siap menerima komentar pembaca.
      </p>
      <a class="btn btn-primary" href="#cara-pasang">Pasang Sekarang</a>

      <div class="hero-benefits">
        <div class="benefit">
          <span class="check-dot" aria-hidden="true">&#10003;</span>
          <div>
            <strong>Anti-spam otomatis</strong>
            <span>Komentar baru ditahan dulu dan baru tayang setelah Anda setujui.</span>
          </div>
        </div>
        <div class="benefit">
          <span class="check-dot" aria-hidden="true">&#10003;</span>
          <div>
            <strong>Ringan &amp; cepat</strong>
            <span>Tidak membuat halaman artikel Anda terasa berat saat dibuka.</span>
          </div>
        </div>
        <div class="benefit">
          <span class="check-dot" aria-hidden="true">&#10003;</span>
          <div>
            <strong>Indonesia &amp; Inggris</strong>
            <span>Otomatis menyesuaikan bahasa pengunjung website Anda.</span>
          </div>
        </div>
        <div class="benefit">
          <span class="check-dot" aria-hidden="true">&#10003;</span>
          <div>
            <strong>Untuk banyak website sekaligus</strong>
            <span>Cocok untuk blog pribadi, halaman panduan, maupun website usaha.</span>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. Progressive 3-Step Installation -->
    <section class="card" id="cara-pasang" style="scroll-margin-top:88px;">
      <h2 class="card-title">Cara Pasang dalam 3 Langkah</h2>
      <p class="card-sub">Ikuti urutan di bawah ini — tidak perlu pengalaman coding.</p>

      <div class="step">
        <span class="step-num">1</span>
        <div class="step-body">
          <h3>Masukkan alamat website Anda</h3>
          <p>Supaya kode yang Anda salin langsung terhubung ke website Anda.</p>
          <div class="input-row">
            <input id="gen-domain" class="input-domain" type="text" placeholder="Contoh: blogku.com" autocomplete="off" />
            <button type="button" class="btn btn-primary" id="gen-btn">Buat Kode</button>
          </div>
        </div>
      </div>

      <div class="step">
        <span class="step-num">2</span>
        <div class="step-body">
          <h3>Salin 2 baris kode di bawah</h3>
          <pre><code id="snippet-code">&lt;div id="komen-thread"&gt;&lt;/div&gt;
&lt;script src="${safeOrigin}/embed.js" async&gt;&lt;/script&gt;</code></pre>
          <div class="copy-bar">
            <button type="button" class="btn btn-primary" id="copy-btn">Salin Kode</button>
            <p id="gen-note" class="gen-note">Isi alamat website di Langkah 1 agar kode khusus website Anda otomatis terpasang.</p>
          </div>
          <details class="help-details">
            <summary>Untuk apa kode ini?</summary>
            <p>
              Dua baris kode di atas menampilkan kolom komentar di halaman artikel Anda. Saat Anda mengisi alamat website di Langkah 1, sistem diam-diam menyelipkan kode pengenal unik (<code class="inline">data-verify</code>) agar nanti hanya Anda — sebagai pemilik website tersebut — yang bisa menyetujui, membalas, atau menghapus komentar di halaman <strong>Kelola Komentar</strong>, tanpa perlu membuat akun atau password.
            </p>
          </details>
        </div>
      </div>

      <div class="step">
        <span class="step-num">3</span>
        <div class="step-body">
          <h3>Tempel di bagian bawah artikel website Anda</h3>
          <p style="margin-bottom:0;">
            Buka editor halaman atau template artikel Anda, lalu tempel kode tadi tepat di bawah tulisan. Simpan, dan kolom komentar langsung siap dipakai.
          </p>
        </div>
      </div>
    </section>

    <!-- 3. Site Owner Comment Approval -->
    <section class="approve-card" id="cara-approve" style="scroll-margin-top:88px;">
      <h2 class="card-title">Cara Menyetujui Komentar</h2>
      <p>
        Komentar baru otomatis ditahan agar website Anda tetap bersih dan bebas spam. Anda bisa meninjau, menyetujui, membalas, atau menghapus komentar langsung lewat halaman <strong>Kelola Komentar</strong> — tanpa perlu bikin akun.
      </p>
      <a class="btn btn-primary" href="/kelola">Buka Kelola Komentar</a>
      <p class="approve-note">
        Di sana Anda juga bisa mengaktifkan notifikasi browser (opsional) supaya langsung tahu begitu ada komentar baru masuk.
      </p>
    </section>

    <!-- 4. Advanced Developer Options (Closed by Default) -->
    <details class="adv-details">
      <summary>
        <span>Pengaturan Lanjutan (Untuk Developer)</span>
        <span class="adv-chevron" aria-hidden="true">&#9660;</span>
      </summary>
      <div class="adv-body">
        <p style="font-size:13px;color:var(--muted);margin:14px 0 6px;">
          Semua atribut di bawah ini bersifat opsional. Tambahkan pada elemen <code class="inline">&lt;div id="komen-thread"&gt;</code> jika ingin menyesuaikan perilaku widget:
        </p>
        <table>
          <thead>
            <tr>
              <th>Atribut</th>
              <th>Default</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code class="inline">data-domain</code></td>
              <td><code class="inline">window.location.hostname</code></td>
              <td>Identitas domain untuk mengelompokkan komentar.</td>
            </tr>
            <tr>
              <td><code class="inline">data-slug</code></td>
              <td><code class="inline">window.location.pathname</code></td>
              <td>ID halaman/artikel agar komentar terpisah per URL.</td>
            </tr>
            <tr>
              <td><code class="inline">data-verify</code></td>
              <td>otomatis</td>
              <td>Kode unik kepemilikan domain untuk akses <code class="inline">/kelola</code> (atau pakai <code class="inline">&lt;meta name="komen-verify"&gt;</code> di <code class="inline">&lt;head&gt;</code>).</td>
            </tr>
            <tr>
              <td><code class="inline">data-lang</code></td>
              <td><code class="inline">&lt;html lang&gt;</code></td>
              <td>Gunakan <code class="inline">id</code> atau <code class="inline">en</code> untuk memaksa bahasa widget.</td>
            </tr>
            <tr>
              <td><code class="inline">data-theme</code></td>
              <td><code class="inline">light</code></td>
              <td>Pilihan <code class="inline">light</code>, <code class="inline">dark</code>, atau <code class="inline">auto</code> (bisa juga override warna via <code class="inline">data-accent</code>, <code class="inline">data-bg</code>, <code class="inline">data-text</code>).</td>
            </tr>
            <tr>
              <td><code class="inline">data-turnstile</code></td>
              <td>otomatis</td>
              <td>Otomatis dilewati di localhost/preview; isi <code class="inline">force</code> untuk memaksa.</td>
            </tr>
            <tr>
              <td><code class="inline">data-per-page</code></td>
              <td><code class="inline">10</code></td>
              <td>Jumlah komentar utama per halaman (<code class="inline">1–50</code>; balasan tetap bersama induknya). Menghasilkan tautan crawlable <code class="inline">?komen_page=N#komen-thread</code> dan <code class="inline">&lt;link rel="prev|next"&gt;</code>.</td>
            </tr>
            <tr>
              <td><code class="inline">data-jsonld</code></td>
              <td>aktif</td>
              <td>Menyisipkan Schema.org JSON-LD (<code class="inline">CollectionPage</code> + <code class="inline">Comment</code>) otomatis; isi <code class="inline">off</code> untuk menonaktifkan.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </main>

  <footer>
    <div class="wrap foot-row">
      <span>komen.web.id &bull; <a href="/kelola">Kelola Komentar</a></span>
      <span class="foot-op">
        Operator utama: <a href="/admin">Dashboard Admin (/admin)</a> &bull; Moderasi via bot Telegram (memakai ADMIN_SECRET)
      </span>
    </div>
  </footer>

  <script>
    var btn = document.getElementById('copy-btn');
    var code = document.getElementById('snippet-code');
    var genDomain = document.getElementById('gen-domain');
    var genBtn = document.getElementById('gen-btn');
    var genNote = document.getElementById('gen-note');
    if (btn && code) {
      btn.addEventListener('click', function () {
        var text = code.textContent || '';
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            btn.textContent = 'Kode Tersalin!';
            setTimeout(function () { btn.textContent = 'Salin Kode'; }, 1800);
          });
        }
      });
    }
    if (genBtn && genDomain && code) {
      var generate = function () {
        var raw = String(genDomain.value || '').trim().toLowerCase().replace(/^https?:\\/\\//, '').replace(/\\/.*$/, '').replace(/:\\d+$/, '');
        if (!raw || raw.indexOf('.') === -1) {
          if (genNote) {
            genNote.className = 'gen-note error';
            genNote.textContent = 'Masukkan alamat website yang benar (contoh: blogku.com).';
          }
          return;
        }
        genBtn.disabled = true;
        genBtn.textContent = 'Membuat...';
        fetch('/api/owner/challenge?domain=' + encodeURIComponent(raw))
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
          .then(function (res) {
            if (!res.ok) {
              if (genNote) {
                genNote.className = 'gen-note error';
                genNote.textContent = (res.data && res.data.error) || 'Gagal membuat kode. Coba lagi.';
              }
              return;
            }
            code.textContent = '<div id="komen-thread" data-domain="' + res.data.domain + '" data-verify="' + res.data.verifyCode + '"></div>\\n<script src="${safeOrigin}/embed.js" async><\\/script>';
            if (genNote) {
              genNote.className = 'gen-note ready';
              genNote.textContent = 'Kode khusus untuk ' + res.data.domain + ' sudah siap! Tekan Salin Kode lalu tempel di website Anda.';
            }
          })
          .catch(function () {
            if (genNote) {
              genNote.className = 'gen-note error';
              genNote.textContent = 'Koneksi bermasalah. Silakan coba lagi.';
            }
          })
          .finally(function () {
            genBtn.disabled = false;
            genBtn.textContent = 'Buat Kode';
          });
      };
      genBtn.addEventListener('click', generate);
      genDomain.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); generate(); }
      });
    }
  </script>
</body>
</html>`;
}

export function getWorkerAdminHTML(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin — komen.web.id</title>
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --green: #059669;
      --amber: #d97706;
      --red: #dc2626;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      line-height: 1.5;
    }
    .hidden { display: none !important; }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .wrap {
      max-width: 1040px;
      margin: 0 auto;
      padding: 0 20px;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      min-height: 62px;
      padding: 10px 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--text);
      font-weight: 700;
      font-size: 15px;
    }
    .logo {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      background: var(--accent);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 14px;
    }
    .tabs {
      display: flex;
      gap: 6px;
      align-items: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      padding: 7px 12px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn:hover { background: #f1f5f9; }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-green { background: var(--green); border-color: var(--green); color: #fff; }
    .btn-green:hover { background: #047857; }
    .btn-red { background: #fef2f2; border-color: #fecaca; color: var(--red); }
    .btn-red:hover { background: #fee2e2; }
    .tab-active { background: #eff6ff; border-color: #bfdbfe; color: #1d4ed8; }
    main { padding: 28px 0 60px; }
    .login-card {
      max-width: 400px;
      margin: 48px auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 24px;
    }
    .login-card h1 { font-size: 18px; margin: 0 0 6px; }
    .login-card p { font-size: 13px; color: var(--muted); margin: 0 0 16px; }
    input, select {
      font: inherit;
      font-size: 13px;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 8px 11px;
      background: #fff;
      color: var(--text);
    }
    input:focus, select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-bottom: 20px;
    }
    .stat {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 14px 16px;
    }
    .stat .label { font-size: 12px; color: var(--muted); }
    .stat .val { font-size: 24px; font-weight: 700; margin-top: 2px; }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 10px 14px;
      margin-bottom: 16px;
    }
    .toolbar-group { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
    .comment-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 12px;
    }
    .comment-card.pending { border-color: #fde68a; }
    .comment-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
      flex-wrap: wrap;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #334155; }
    .author-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 4px; font-size: 13px; }
    .badge {
      font-size: 11px;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 999px;
      text-transform: capitalize;
    }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .badge-approved { background: #d1fae5; color: #065f46; }
    .badge-admin { background: #dbeafe; color: #1e40af; }
    .body {
      margin: 10px 0 12px;
      font-size: 14px;
      white-space: pre-wrap;
      word-break: break-word;
      color: #1e293b;
    }
    .actions { display: flex; flex-wrap: wrap; gap: 8px; }
    .reply-box {
      display: flex;
      gap: 8px;
      margin-top: 10px;
      padding: 10px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 8px;
      flex-wrap: wrap;
    }
    .reply-box input { flex: 1; min-width: 200px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 16px;
      margin-bottom: 16px;
    }
    .dom-form {
      display: grid;
      grid-template-columns: 1.4fr 1.2fr 0.7fr auto;
      gap: 8px;
      margin-top: 10px;
    }
    @media (max-width: 640px) { .dom-form { grid-template-columns: 1fr; } }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border); }
    th { font-size: 12px; color: var(--muted); background: #f8fafc; }
    tr:last-child td { border-bottom: none; }
    .err {
      margin-top: 10px;
      font-size: 12px;
      color: var(--red);
      background: #fef2f2;
      border: 1px solid #fecaca;
      padding: 8px 10px;
      border-radius: 8px;
    }
    .empty {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 10px;
      padding: 36px;
      text-align: center;
      color: var(--muted);
      font-size: 14px;
    }
    .toast {
      position: fixed;
      right: 18px;
      bottom: 18px;
      background: #0f172a;
      color: #fff;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.2);
      z-index: 50;
    }
    .toast.err { background: var(--red); color: #fff; border: none; margin: 0; }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      <a class="brand" href="/">
        <span class="logo">K</span>
        <span>komen.web.id / admin</span>
      </a>
      <div class="tabs hidden" id="nav-controls">
        <button type="button" class="btn tab-active" id="tab-comments">Moderasi</button>
        <button type="button" class="btn" id="tab-domains">Domains</button>
        <button type="button" class="btn" id="logout-btn">Keluar</button>
      </div>
    </div>
  </header>

  <main class="wrap">
    <section id="login-view" class="login-card">
      <h1>Admin Login</h1>
      <p>Masukkan <strong>ADMIN_SECRET</strong> untuk mengelola komentar dan whitelist domain.</p>
      <form id="login-form" style="display:flex;flex-direction:column;gap:10px;">
        <input type="password" id="secret-input" placeholder="ADMIN_SECRET" autocomplete="current-password" required />
        <button type="submit" class="btn btn-primary" style="justify-content:center;padding:10px;">Masuk</button>
      </form>
      <div id="login-err" class="err hidden"></div>
    </section>

    <section id="app-view" class="hidden">
      <div class="stats">
        <div class="stat"><div class="label">Pending</div><div class="val" id="st-pending" style="color:var(--amber);">0</div></div>
        <div class="stat"><div class="label">Approved</div><div class="val" id="st-approved" style="color:var(--green);">0</div></div>
        <div class="stat"><div class="label">Domains</div><div class="val" id="st-domains">0</div></div>
        <div class="stat"><div class="label">Whitelist</div><div class="val" id="st-whitelist" style="font-size:18px;padding-top:6px;">OFF</div></div>
      </div>

      <div id="view-comments">
        <div class="card" style="background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a;font-size:12.5px;padding:12px 14px;margin-bottom:14px;">
          <strong>Catatan Moderasi:</strong> Komentar baru berstatus <em>pending</em> dan baru tayang setelah disetujui.
          Anda bisa menyetujui dari <strong>halaman /admin ini</strong> (klik <em>Approve</em> atau <em>Balas (Admin)</em>) maupun langsung dari tombol <strong>Approve di Telegram</strong> — keduanya langsung menerbitkan komentar dan membersihkan cache.
        </div>
        <div class="toolbar">
          <div class="toolbar-group">
            <select id="filter-status">
              <option value="all">Semua status</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
            </select>
            <select id="filter-domain">
              <option value="all">Semua domain</option>
            </select>
          </div>
          <button type="button" class="btn" id="refresh-btn">Refresh</button>
        </div>
        <div id="comments-list"></div>
      </div>

      <div id="view-domains" class="hidden">
        <div class="card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <strong style="font-size:14px;">Enforce Domain Whitelist</strong>
            <div style="font-size:12px;color:var(--muted);" id="wl-desc">Mode terbuka: semua domain bisa memasang widget otomatis.</div>
          </div>
          <button type="button" class="btn" id="toggle-wl-btn">Aktifkan Whitelist</button>
        </div>

        <div class="card">
          <strong style="font-size:14px;">Daftarkan Domain</strong>
          <form id="add-domain-form" class="dom-form">
            <input type="text" id="dom-name" placeholder="example.com" required />
            <input type="text" id="dom-label" placeholder="Label situs (opsional)" />
            <select id="dom-lang">
              <option value="auto">Auto</option>
              <option value="id">ID</option>
              <option value="en">EN</option>
            </select>
            <button type="submit" class="btn btn-primary" style="justify-content:center;">Tambah</button>
          </form>
        </div>

        <div class="card" style="padding:0;overflow-x:auto;">
          <table>
            <thead>
              <tr>
                <th>Domain</th>
                <th>Bahasa</th>
                <th>Status</th>
                <th style="text-align:right;">Aksi</th>
              </tr>
            </thead>
            <tbody id="domains-body"></tbody>
          </table>
        </div>
      </div>
    </section>
  </main>

  <div id="toast" class="toast hidden"></div>

  <script>
    (function () {
      var TOKEN_KEY = 'komen_admin_token';
      var token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
      var comments = [];
      var domains = [];
      var enforceWhitelist = false;
      var activeReplyId = null;
      var pendingDeleteId = null;
      var toastTimer = null;

      function esc(str) {
        return String(str == null ? '' : str).replace(/[&<>"']/g, function (m) {
          return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m];
        });
      }

      function toast(msg, isErr) {
        var el = document.getElementById('toast');
        el.textContent = msg;
        el.className = 'toast' + (isErr ? ' err' : '');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.add('hidden'); }, 2400);
      }

      function api(path, opts) {
        opts = opts || {};
        opts.headers = Object.assign({ 'Authorization': 'Bearer ' + token }, opts.headers || {});
        return fetch(path, opts);
      }

      function showLogin(errMsg) {
        document.getElementById('login-view').classList.remove('hidden');
        document.getElementById('app-view').classList.add('hidden');
        document.getElementById('nav-controls').classList.add('hidden');
        var errEl = document.getElementById('login-err');
        if (errMsg) {
          errEl.textContent = errMsg;
          errEl.classList.remove('hidden');
        } else {
          errEl.classList.add('hidden');
        }
      }

      function showApp() {
        document.getElementById('login-view').classList.add('hidden');
        document.getElementById('app-view').classList.remove('hidden');
        document.getElementById('nav-controls').classList.remove('hidden');
      }

      function switchTab(name) {
        var isComments = name === 'comments';
        document.getElementById('view-comments').classList.toggle('hidden', !isComments);
        document.getElementById('view-domains').classList.toggle('hidden', isComments);
        document.getElementById('tab-comments').classList.toggle('tab-active', isComments);
        document.getElementById('tab-domains').classList.toggle('tab-active', !isComments);
      }

      function renderStats() {
        var pending = comments.filter(function (c) { return c.status === 'pending'; }).length;
        var approved = comments.filter(function (c) { return c.status === 'approved'; }).length;
        document.getElementById('st-pending').textContent = String(pending);
        document.getElementById('st-approved').textContent = String(approved);
        document.getElementById('st-domains').textContent = String(domains.length);
        document.getElementById('st-whitelist').textContent = enforceWhitelist ? 'ON' : 'OFF';
        document.getElementById('wl-desc').textContent = enforceWhitelist
          ? 'Mode ketat aktif: hanya domain aktif di bawah yang diizinkan.'
          : 'Mode terbuka: semua domain bisa memasang widget otomatis.';
        var wlBtn = document.getElementById('toggle-wl-btn');
        wlBtn.textContent = enforceWhitelist ? 'Whitelist ON (Matikan)' : 'Aktifkan Whitelist';
        wlBtn.className = 'btn ' + (enforceWhitelist ? 'btn-green' : '');
      }

      function renderDomainFilter() {
        var sel = document.getElementById('filter-domain');
        var prev = sel.value || 'all';
        var set = {};
        comments.forEach(function (c) { set[c.domain] = true; });
        var list = Object.keys(set).sort();
        sel.innerHTML = '<option value="all">Semua domain</option>' + list.map(function (d) {
          return '<option value="' + esc(d) + '">' + esc(d) + '</option>';
        }).join('');
        sel.value = set[prev] ? prev : 'all';
      }

      function renderComments() {
        var statusF = document.getElementById('filter-status').value;
        var domF = document.getElementById('filter-domain').value;
        var list = comments.filter(function (c) {
          if (statusF !== 'all' && c.status !== statusF) return false;
          if (domF !== 'all' && c.domain !== domF) return false;
          return true;
        });

        var box = document.getElementById('comments-list');
        if (!list.length) {
          box.innerHTML = '<div class="empty">Tidak ada komentar untuk filter ini.</div>';
          return;
        }

        box.innerHTML = list.map(function (c) {
          var isPending = c.status === 'pending';
          var isReplying = activeReplyId === c.id;
          var isConfirmDel = pendingDeleteId === c.id;
          return '<div class="comment-card ' + (isPending ? 'pending' : '') + '">' +
            '<div class="comment-head">' +
              '<div>' +
                '<div class="mono">' + esc(c.domain) + esc(c.page_slug) + (c.parent_id ? ' &bull; Reply #' + esc(c.parent_id) : '') + '</div>' +
                '<div class="author-row">' +
                  '<strong>' + esc(c.author_name) + '</strong>' +
                  (c.is_admin ? '<span class="badge badge-admin">Admin</span>' : '') +
                  '<span style="color:var(--muted);font-size:12px;">' + esc(c.author_email || 'no-contact') + ' &bull; #' + esc(c.id) + '</span>' +
                '</div>' +
              '</div>' +
              '<span class="badge ' + (isPending ? 'badge-pending' : 'badge-approved') + '">' + esc(c.status) + '</span>' +
            '</div>' +
            '<div class="body">' + esc(c.content) + '</div>' +
            '<div class="actions">' +
              (isPending ? '<button type="button" class="btn btn-green" data-act="approve" data-id="' + esc(c.id) + '">Approve</button>' : '') +
              '<button type="button" class="btn" data-act="toggle-reply" data-id="' + esc(c.id) + '">Balas (Admin)</button>' +
              '<button type="button" class="btn btn-red" data-act="delete" data-id="' + esc(c.id) + '">' + (isConfirmDel ? 'Yakin Hapus?' : 'Hapus') + '</button>' +
              (isConfirmDel ? '<button type="button" class="btn" data-act="cancel-del" data-id="' + esc(c.id) + '">Batal</button>' : '') +
            '</div>' +
            (isReplying ? '<div class="reply-box"><input type="text" id="reply-input-' + esc(c.id) + '" placeholder="Tulis balasan admin..." /><button type="button" class="btn btn-primary" data-act="send-reply" data-id="' + esc(c.id) + '">Kirim</button></div>' : '') +
          '</div>';
        }).join('');
      }

      function renderDomains() {
        var tbody = document.getElementById('domains-body');
        if (!domains.length) {
          tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:24px;">Belum ada domain terdaftar.</td></tr>';
          return;
        }
        tbody.innerHTML = domains.map(function (d) {
          var active = Number(d.is_active) === 1 || d.is_active === true;
          return '<tr>' +
            '<td><div class="mono" style="font-weight:600;">' + esc(d.domain) + '</div>' + (d.label ? '<div style="font-size:12px;color:var(--muted);">' + esc(d.label) + '</div>' : '') + '</td>' +
            '<td><span class="badge" style="background:#f1f5f9;color:#334155;">' + esc(d.default_lang || 'auto') + '</span></td>' +
            '<td><button type="button" class="btn ' + (active ? 'btn-green' : '') + '" data-dom-act="toggle" data-domain="' + esc(d.domain) + '" data-active="' + (active ? '1' : '0') + '">' + (active ? 'Aktif' : 'Pause') + '</button></td>' +
            '<td style="text-align:right;white-space:nowrap;">' +
              '<button type="button" class="btn" data-dom-act="copy" data-domain="' + esc(d.domain) + '" data-lang="' + esc(d.default_lang || 'auto') + '" style="margin-right:6px;">Snippet</button>' +
              '<button type="button" class="btn btn-red" data-dom-act="delete" data-domain="' + esc(d.domain) + '">Hapus</button>' +
            '</td>' +
          '</tr>';
        }).join('');
      }

      function loadAll() {
        return Promise.all([
          api('/api/admin/list'),
          api('/api/admin/domains')
        ]).then(function (results) {
          if (results[0].status === 401 || results[1].status === 401) {
            token = '';
            sessionStorage.removeItem(TOKEN_KEY);
            localStorage.removeItem(TOKEN_KEY);
            showLogin('ADMIN_SECRET salah atau belum dikonfigurasi di Worker.');
            return false;
          }
          return Promise.all([results[0].json(), results[1].json()]).then(function (data) {
            comments = data[0].comments || [];
            domains = data[1].domains || [];
            enforceWhitelist = !!(data[1].enforceWhitelist);
            showApp();
            renderStats();
            renderDomainFilter();
            renderComments();
            renderDomains();
            return true;
          });
        }).catch(function () {
          toast('Gagal memuat data dari server.', true);
          return false;
        });
      }

      document.getElementById('login-form').addEventListener('submit', function (e) {
        e.preventDefault();
        token = document.getElementById('secret-input').value.trim();
        if (!token) return;
        sessionStorage.setItem(TOKEN_KEY, token);
        loadAll();
      });

      document.getElementById('logout-btn').addEventListener('click', function () {
        token = '';
        sessionStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(TOKEN_KEY);
        document.getElementById('secret-input').value = '';
        showLogin('');
      });

      document.getElementById('tab-comments').addEventListener('click', function () { switchTab('comments'); });
      document.getElementById('tab-domains').addEventListener('click', function () { switchTab('domains'); });
      document.getElementById('refresh-btn').addEventListener('click', function () { loadAll(); });
      document.getElementById('filter-status').addEventListener('change', renderComments);
      document.getElementById('filter-domain').addEventListener('change', renderComments);

      document.getElementById('comments-list').addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-act]');
        if (!btn) return;
        var act = btn.dataset.act;
        var id = Number(btn.dataset.id);
        var row = comments.find(function (c) { return c.id === id; });

        if (act === 'toggle-reply') {
          activeReplyId = activeReplyId === id ? null : id;
          renderComments();
          return;
        }
        if (act === 'cancel-del') {
          pendingDeleteId = null;
          renderComments();
          return;
        }
        if (act === 'delete' && pendingDeleteId !== id) {
          pendingDeleteId = id;
          renderComments();
          return;
        }

        var payload = { action: act, id: id };
        if (act === 'send-reply') {
          var inp = document.getElementById('reply-input-' + id);
          var text = inp ? inp.value.trim() : '';
          if (!text) return;
          payload = { action: 'reply', id: id, domain: row && row.domain, slug: row && row.page_slug, reply_content: text };
        }

        api('/api/admin/action', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        }).then(function (res) {
          if (!res.ok) throw new Error();
          activeReplyId = null;
          pendingDeleteId = null;
          toast(act === 'approve' ? 'Komentar disetujui & cache dibersihkan.' : act === 'delete' ? 'Komentar dihapus.' : 'Balasan admin terkirim.');
          loadAll();
        }).catch(function () {
          toast('Aksi gagal dijalankan.', true);
        });
      });

      document.getElementById('toggle-wl-btn').addEventListener('click', function () {
        api('/api/admin/settings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enforceWhitelist: !enforceWhitelist })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          toast(!enforceWhitelist ? 'Whitelist diaktifkan.' : 'Mode terbuka diaktifkan.');
          loadAll();
        }).catch(function () {
          toast('Gagal mengubah pengaturan.', true);
        });
      });

      document.getElementById('add-domain-form').addEventListener('submit', function (e) {
        e.preventDefault();
        var dom = document.getElementById('dom-name').value.trim();
        var label = document.getElementById('dom-label').value.trim();
        var lang = document.getElementById('dom-lang').value;
        api('/api/admin/domains', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: dom, label: label, default_lang: lang })
        }).then(function (res) {
          if (!res.ok) throw new Error();
          document.getElementById('dom-name').value = '';
          document.getElementById('dom-label').value = '';
          toast('Domain ditambahkan.');
          loadAll();
        }).catch(function () {
          toast('Gagal menambahkan domain.', true);
        });
      });

      document.getElementById('domains-body').addEventListener('click', function (e) {
        var btn = e.target.closest('button[data-dom-act]');
        if (!btn) return;
        var act = btn.dataset.domAct;
        var dom = btn.dataset.domain;

        if (act === 'copy') {
          var langAttr = btn.dataset.lang && btn.dataset.lang !== 'auto' ? ' data-lang="' + btn.dataset.lang + '"' : '';
          var snip = '<div id="komen-thread" data-domain="' + dom + '"' + langAttr + '></div>\\n<script src="' + window.location.origin + '/embed.js" async><\\/script>';
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(snip).then(function () { toast('Snippet ' + dom + ' disalin.'); });
          }
          return;
        }
        if (act === 'toggle') {
          var nextActive = btn.dataset.active !== '1';
          api('/api/admin/domains/' + encodeURIComponent(dom), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_active: nextActive })
          }).then(function (res) {
            if (!res.ok) throw new Error();
            toast(dom + (nextActive ? ' diaktifkan.' : ' di-pause.'));
            loadAll();
          }).catch(function () { toast('Gagal mengubah status domain.', true); });
          return;
        }
        if (act === 'delete') {
          api('/api/admin/domains/' + encodeURIComponent(dom), {
            method: 'DELETE'
          }).then(function (res) {
            if (!res.ok) throw new Error();
            toast(dom + ' dihapus.');
            loadAll();
          }).catch(function () { toast('Gagal menghapus domain.', true); });
        }
      });

      if (token) {
        loadAll();
      } else {
        showLogin('');
      }
    })();
  </script>
</body>
</html>`;
}
