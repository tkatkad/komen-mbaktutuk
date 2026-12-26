export const CREATIVE_IDEAS_CSS = `
    .ideas-toc {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 18px;
      margin: 0 0 28px;
      padding: 14px 20px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      font-size: 15.5px;
    }
    .ideas-toc-label {
      font-weight: 700;
      color: var(--muted);
      margin-right: 4px;
    }
    .ideas-toc a {
      font-weight: 600;
      color: var(--accent);
    }
    .ideas-featured {
      background: #f8fbff;
      border: 1px solid var(--accent-border);
      border-radius: 18px;
      padding: 32px 34px;
      margin-bottom: 30px;
    }
    .ideas-kicker {
      font-size: 13.5px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--accent-hover);
      margin: 0 0 8px;
    }
    .ideas-featured h2 {
      margin: 0 0 12px;
      font-size: clamp(24px, 2.4vw, 30px);
      line-height: 1.25;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .ideas-featured > p {
      margin: 0 0 20px;
      color: var(--body);
      font-size: 17.5px;
      line-height: 1.72;
      max-width: 820px;
    }
    .ideas-flow-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 22px;
    }
    .ideas-flow-step {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
    }
    .ideas-step-num {
      display: block;
      font-size: 13.5px;
      font-weight: 800;
      color: var(--accent);
      margin-bottom: 6px;
      letter-spacing: 0.03em;
    }
    .ideas-flow-step h3 {
      margin: 0 0 6px;
      font-size: 17px;
      line-height: 1.35;
      color: var(--text);
    }
    .ideas-flow-step p {
      margin: 0;
      font-size: 15.5px;
      line-height: 1.6;
      color: var(--body);
    }
    .ideas-code-box {
      background: #0f172a;
      color: #e2e8f0;
      border-radius: 12px;
      padding: 16px 20px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 14px;
      line-height: 1.6;
      overflow-x: auto;
      margin: 0;
    }
    .ideas-code-note {
      margin: 10px 0 0 !important;
      font-size: 15px !important;
      color: var(--muted) !important;
    }
    .ideas-section {
      margin-bottom: 34px;
    }
    .ideas-section-head {
      margin-bottom: 18px;
    }
    .ideas-section-head h2 {
      margin: 0 0 6px;
      font-size: clamp(23px, 2.2vw, 28px);
      line-height: 1.25;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .ideas-section-head p {
      margin: 0;
      font-size: 17px;
      color: var(--muted);
    }
    .ideas-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
    }
    .idea-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 24px 26px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: border-color 0.16s ease, box-shadow 0.16s ease;
    }
    .idea-card:hover {
      border-color: #cbd5e1;
      box-shadow: 0 8px 24px -14px rgba(15, 23, 42, 0.18);
    }
    .idea-meta {
      font-size: 13.5px;
      font-weight: 700;
      color: var(--accent);
      letter-spacing: 0.02em;
    }
    .idea-card h3 {
      margin: 0;
      font-size: 19.5px;
      line-height: 1.35;
      color: var(--text);
    }
    .idea-card p {
      margin: 0;
      font-size: 16.5px;
      line-height: 1.65;
      color: var(--body);
    }
    .idea-how {
      margin-top: auto;
      padding-top: 12px;
      border-top: 1px solid #f1f5f9;
      font-size: 15px;
      line-height: 1.58;
      color: var(--muted);
    }
    .idea-how strong {
      color: var(--text);
      font-weight: 700;
    }
    .ideas-matrix {
      width: 100%;
      border-collapse: collapse;
      margin-top: 14px;
      font-size: 15.5px;
    }
    .ideas-matrix th,
    .ideas-matrix td {
      text-align: left;
      padding: 13px 14px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    .ideas-matrix th {
      font-weight: 700;
      color: var(--text);
      background: #f8fafc;
    }
    .ideas-matrix td {
      color: var(--body);
    }
    .ideas-cta {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 30px 34px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 18px 28px;
    }
    .ideas-cta h2 {
      margin: 0 0 6px;
      font-size: 24px;
      line-height: 1.3;
      color: var(--text);
    }
    .ideas-cta p {
      margin: 0;
      font-size: 16.5px;
      color: var(--body);
      max-width: 640px;
    }
    .ideas-cta-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }
    .ideas-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 46px;
      padding: 10px 20px;
      border-radius: 11px;
      font-size: 15.5px;
      font-weight: 700;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.12s ease;
    }
    .ideas-btn:hover {
      text-decoration: none;
      background: #f8fafc;
      border-color: #cbd5e1;
      transform: translateY(-1px);
    }
    .ideas-btn-primary {
      background: var(--accent);
      border-color: var(--accent);
      color: #ffffff;
    }
    .ideas-btn-primary:hover {
      background: var(--accent-hover);
      border-color: var(--accent-hover);
      color: #ffffff;
    }
    @media (max-width: 960px) {
      .ideas-flow-grid,
      .ideas-grid {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 720px) {
      .ideas-featured,
      .idea-card,
      .ideas-cta {
        padding: 22px 18px;
      }
      .ideas-matrix,
      .ideas-matrix thead,
      .ideas-matrix tbody,
      .ideas-matrix th,
      .ideas-matrix td,
      .ideas-matrix tr {
        display: block;
      }
      .ideas-matrix thead {
        display: none;
      }
      .ideas-matrix tr {
        border-bottom: 1px solid var(--border);
        padding: 10px 0;
      }
      .ideas-matrix td {
        border-bottom: none;
        padding: 4px 0;
      }
    }
`.trim();

export function renderCreativeIdeasBodyId(origin: string): string {
  return `
    <nav class="ideas-toc" aria-label="Daftar bagian halaman">
      <span class="ideas-toc-label">Loncat ke:</span>
      <a href="#forum-mikro-id">Studi Kasus Forum Mikro</a>
      <a href="#diary-kalender-id">Contoh Interaktif: Diary Kalender 31 Hari</a>
      <a href="#website-baru-id">Ide Website Baru (01&ndash;05)</a>
      <a href="#website-existing-id">Ide Website yang Sudah Ada (06&ndash;10)</a>
      <a href="#pola-teknis-id">Cara Kerja Teknis</a>
    </nav>

    <section class="ideas-featured" id="forum-mikro-id">
      <p class="ideas-kicker">Studi Kasus Utama &middot; Arsitektur Tanpa Backend</p>
      <h2>Membangun Website Forum Mikro dari Form Komentar Gratis</h2>
      <p>
        Anda tidak perlu menyewa server forum berat, membuat tabel pengguna, atau memaksa anggota mendaftar akun hanya untuk berdiskusi.
        Cukup publikasikan halaman topik statis (atau artikel CMS biasa) dan pasang widget komentar <strong>komen.web.id</strong> di bawahnya.
        Setiap URL topik otomatis menjadi ruang percakapan mandiri yang secara teknis hanya membutuhkan persetujuan admin atau pemilik website sebelum komentar tayang.
      </p>

      <div class="ideas-flow-grid">
        <div class="ideas-flow-step">
          <span class="ideas-step-num">Langkah 01</span>
          <h3>Buat Halaman Topik Statis</h3>
          <p>Setiap utas forum cukup berupa satu halaman HTML/Markdown ringan dengan <code class="inline">data-slug</code> unik per topik diskusi.</p>
        </div>
        <div class="ideas-flow-step">
          <span class="ideas-step-num">Langkah 02</span>
          <h3>Diskusi Tanpa Daftar Akun</h3>
          <p>Anggota komunitas langsung menulis tanggapan, membalas komentar lain (1 tingkat), dan memberi apresiasi lewat tombol suka (&hearts;).</p>
        </div>
        <div class="ideas-flow-step">
          <span class="ideas-step-num">Langkah 03</span>
          <h3>Kendali Penuh via Approval Admin</h3>
          <p>Semua kiriman masuk antrean moderasi di <a href="/kelola">/kelola</a> (verifikasi domain 1x + PIN Pemilik opsional) atau bot Telegram. Jawaban pengelola otomatis memakai lencana Admin.</p>
        </div>
      </div>

      <pre class="ideas-code-box">&lt;!-- Contoh halaman topik forum mikro: /forum/tips-hosting-hemat --&gt;
&lt;div id="komen-thread" data-slug="/forum/tips-hosting-hemat"&gt;&lt;/div&gt;
&lt;script async src="${origin}/embed.js"&gt;&lt;/script&gt;</pre>
      <p class="ideas-code-note">
        Untuk developer tema atau CMS multi-domain, atribut <code class="inline">data-domain</code> bahkan tidak perlu ditulis karena widget otomatis membaca <code class="inline">location.hostname</code> tempat situs berjalan.
      </p>
    </section>

    <section class="ideas-featured" id="diary-kalender-id" style="background:#f0fdf4;border-color:#a7f3d0;">
      <p class="ideas-kicker" style="color:#047857;">Contoh Interaktif Langsung &middot; Kalender 31 Hari</p>
      <h2>Diary Harian, Belanja, Uang Masuk, Menstrual, Pekerjaan &amp; Konsumsi</h2>
      <p>
        Lihat bagaimana satu widget komentar gratis disulap menjadi <strong>jurnal 30 hari</strong> dalam tampilan kalender 31 hari yang bisa diklik per tanggal. Setiap catatan memuat timestamp <strong>tanggal, jam, dan menit</strong> asli, filter 7 kategori (<em>Makan, Minum, Belanja, Uang Masuk, Menstrual, Pekerjaan, Diary</em>), ringkasan pengeluaran &amp; pemasukan, serta tombol <strong>bagikan ke WhatsApp, X, Telegram, Threads, dan Facebook</strong>.
      </p>
      <div class="ideas-cta-actions">
        <a class="ideas-btn ideas-btn-primary" style="background:#059669;border-color:#059669;" href="/ide-kreatif/diary-kalender">Buka Demo Kalender 31 Hari &rarr;</a>
        <a class="ideas-btn" href="/ide-kreatif/diary-kalender#kode-implementasi">Lihat &amp; Unduh Kode HTML</a>
      </div>
    </section>

    <section class="ideas-section" id="website-baru-id">
      <div class="ideas-section-head">
        <h2>Ide Membuat Website Baru dari Nol</h2>
        <p>Konsep website lengkap yang bisa diluncurkan dalam hitungan jam memakai HTML statis + 2 baris widget komentar gratis.</p>
      </div>

      <div class="ideas-grid">
        <article class="idea-card">
          <span class="idea-meta">01 &middot; Website Baru &middot; Komunitas Niche</span>
          <h3>Website Forum Mikro (Sekolah, Komplek, atau Hobi)</h3>
          <p>
            Cocok untuk forum alumni, komunitas sepeda, paguyuban warga, atau klub pembaca. Pengelola membuat halaman daftar topik dan halaman isi diskusi; seluruh tanya jawab anggota berlangsung di dalam form komentar yang dikurasi langsung oleh admin.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Pisahkan topik dengan <code class="inline">data-slug="/forum/nama-topik"</code> dan aktifkan notifikasi persetujuan di <a href="/kelola">/kelola</a> agar forum tetap bersih dari spam.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">02 &middot; Website Baru &middot; Produk &amp; SaaS</span>
          <h3>Papan Aspirasi, Roadmap &amp; Voting Fitur Publik</h3>
          <p>
            Pengguna aplikasi mengirimkan usulan fitur atau laporan kendala langsung tanpa membuat akun baru. Pengunjung lain cukup menekan ikon suka (&hearts;) sebagai suara dukungan terbanyak untuk menentukan prioritas pengembangan berikutnya.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Gunakan halaman khusus <code class="inline">/roadmap</code> lalu balas komentar terpilih memakai status Admin untuk mengumumkan jadwal rilisnya.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">03 &middot; Website Baru &middot; Layanan Informasi</span>
          <h3>Portal Tanya Jawab (AMA) &amp; Meja Konsultasi</h3>
          <p>
            Dokter, perencana keuangan, mentor karier, atau kreator dapat membuka halaman tanya jawab publik. Pengunjung mengirim pertanyaan, admin memilih pertanyaan paling relevan untuk disetujui dan dijawab secara terbuka dengan lencana Admin.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Manfaatkan kolom kontak opsional (email/WhatsApp/IG) saat penanya ingin dihubungi secara pribadi tanpa dipajang ke publik.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">04 &middot; Website Baru &middot; Komunitas &amp; Nostalgia</span>
          <h3>Buku Tamu Digital, Dinding Menfess &amp; Papan Buletin</h3>
          <p>
            Bangun papan pesan santai untuk kampus, acara reuni, atau situs personal bertema web klasik. Karena seluruh kiriman baru ditahan sebelum tayang, pemilik situs tetap tenang dari tautan judi online maupun kata-kata kasar.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Cukup satu halaman indeks tunggal dengan <code class="inline">data-per-page="20"</code> agar riwayat pesan tersusun rapi.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">05 &middot; Website Baru &middot; Acara &amp; Undangan</span>
          <h3>Halaman Undangan Pernikahan, Webinar &amp; Dinding Doa</h3>
          <p>
            Website undangan statis sering menempelkan form pihak ketiga yang tampilannya tidak serasi. Dengan palet warna kustom <code class="inline">data-*</code>, tamu dapat meninggalkan ucapan doa dan konfirmasi kehadiran yang langsung menyatu dengan desain undangan.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Pilih preset warna selaras di <a href="/ambil-kode-widget.html#customized">Demo Kustomisasi Tema</a> lalu tempel 2 baris snippet ke halaman undangan.
          </div>
        </article>
      </div>
    </section>

    <section class="ideas-section" id="website-existing-id">
      <div class="ideas-section-head">
        <h2>Ide Memperkuat Website yang Sudah Ada</h2>
        <p>Tambahkan interaksi pembaca, prospek usaha, dan kepercayaan sosial ke website atau blog lama tanpa membebani kecepatan halaman.</p>
      </div>

      <div class="ideas-grid">
        <article class="idea-card">
          <span class="idea-meta">06 &middot; Website Existing &middot; Edukasi &amp; Dokumentasi</span>
          <h3>Diskusi Per Pelajaran di Situs Kursus &amp; Panduan</h3>
          <p>
            Situs dokumentasi teknis, modul kuliah, atau panduan belajar berbasis HTML statis (Astro, Hugo, GitHub Pages) dapat menyediakan ruang tanya jawab terpisah di setiap bab agar siswa bertanya sesuai konteks materi yang sedang dibuka.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Kosongkan <code class="inline">data-slug</code> agar otomatis mengikuti URL pelajaran (<code class="inline">location.pathname</code>).
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">07 &middot; Website Existing &middot; UMKM &amp; Katalog</span>
          <h3>Kolom Tanya Stok &amp; Minat Pre-Order di Katalog Produk</h3>
          <p>
            Landing page usaha atau katalog produk sederhana tanpa fitur keranjang belanja bisa langsung menampung pertanyaan harga grosir, warna tersedia, atau permohonan pre-order lewat form komentar yang ringan dan cepat di ponsel.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Kolom kontak opsional tersimpan privat untuk pemilik domain di <a href="/kelola">/kelola</a> agar prospek bisa dihubungi lewat WhatsApp.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">08 &middot; Website Existing &middot; Portofolio &amp; Jasa</span>
          <h3>Dinding Testimoni &amp; Ulasan Klien Terverifikasi</h3>
          <p>
            Alih-alih mengetik testimoni manual yang sering diragukan keasliannya, arahkan klien ke halaman <code class="inline">/ulasan</code> untuk mengisi komentar singkat dalam 15 detik tanpa login. Pemilik website hanya menyetujui ulasan dari klien asli.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Ulasan yang disetujui otomatis ikut memancarkan markup terstruktur Schema.org (<code class="inline">data-jsonld</code> aktif bawaan).
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">09 &middot; Website Existing &middot; Blog &amp; Media</span>
          <h3>Kanal Koreksi Data &amp; Request Topik Artikel Pembaca</h3>
          <p>
            Di bagian bawah artikel riset, resep, atau tutorial lama, beri ajakan agar pembaca melaporkan tautan rusak atau angka yang perlu diperbarui. Masukan pribadi cukup dibaca di antrean moderasi tanpa wajib dipublikasikan semuanya.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Moderasi pra-tayang menjaga halaman artikel tetap bersih sementara editor menerima masukan berharga secara langsung.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">10 &middot; Website Existing &middot; Performa &amp; CMS</span>
          <h3>Pengganti Plugin Komentar Berat di Blog &amp; Template CMS</h3>
          <p>
            Banyak blog WordPress, Blogger, maupun template CMS multi-domain melambat karena memuat ratusan kilobyte skrip komentar beriklan. Menggantinya dengan loader &lt; 4 KB gzip menjaga skor Core Web Vitals sekaligus bebas iklan pihak ketiga.
          </p>
          <div class="idea-how">
            <strong>Teknis kunci:</strong> Gunakan snippet tanpa atribut <code class="inline">data-domain</code> agar satu template CMS dapat dipakai ulang di ratusan domain berbeda.
          </div>
        </article>
      </div>
    </section>

    <article class="doc-card" id="pola-teknis-id">
      <h2>Ringkasan Pemanfaatan Fitur KOMEN</h2>
      <p>
        Semua skenario di atas memakai mesin yang sama tanpa perlu konfigurasi database tambahan di website Anda:
      </p>
      <table class="ideas-matrix">
        <thead>
          <tr>
            <th>Kebutuhan Website</th>
            <th>Fitur KOMEN yang Dipakai</th>
            <th>Manfaat Langsung</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Forum Mikro &amp; Komunitas</strong></td>
            <td><code class="inline">data-slug</code> per topik + moderasi pra-tayang</td>
            <td>Setiap halaman menjadi utas forum terkurasi tanpa sistem login anggota</td>
          </tr>
          <tr>
            <td><strong>Voting Ide &amp; Roadmap</strong></td>
            <td>Tombol suka (&hearts;) + lencana <strong>Admin</strong></td>
            <td>Pembaca memberi suara cepat dan melihat jawaban resmi pengelola</td>
          </tr>
          <tr>
            <td><strong>Prospek UMKM &amp; Konsultasi</strong></td>
            <td>Kolom kontak opsional (privat untuk owner)</td>
            <td>Nomor WhatsApp atau email penanya tidak bocor ke publik</td>
          </tr>
          <tr>
            <td><strong>Keserasian Tampilan</strong></td>
            <td><code class="inline">data-theme</code> + 8 token warna kustom</td>
            <td>Menyatu dengan tema terang, gelap, maupun warna merek undangan/katalog</td>
          </tr>
          <tr>
            <td><strong>Diary &amp; Tracker 31 Hari</strong></td>
            <td>Timestamp <code>created_at</code> (jam &amp; menit) + API komentar JSON</td>
            <td>Otomatis mengelompokkan catatan makan, belanja, uang masuk, menstrual &amp; pekerjaan per tanggal</td>
          </tr>
        </tbody>
      </table>
    </article>

    <section class="ideas-cta" aria-label="Ajakan mulai memasang widget">
      <div>
        <h2>Siap mencoba salah satu ide di atas hari ini?</h2>
        <p>Ambil 2 baris kode gratis di beranda atau racik palet warna sesuai website Anda lewat demo interaktif.</p>
      </div>
      <div class="ideas-cta-actions">
        <a class="ideas-btn ideas-btn-primary" href="/#cara-pasang">Pasang Widget Gratis</a>
        <a class="ideas-btn" href="/ambil-kode-widget.html">Coba Demo Widget</a>
        <a class="ideas-btn" href="/kelola">Buka Moderasi</a>
      </div>
    </section>
  `;
}

export function renderCreativeIdeasBodyEn(origin: string): string {
  return `
    <nav class="ideas-toc" aria-label="Page sections">
      <span class="ideas-toc-label">Jump to:</span>
      <a href="#micro-forum-en">Micro-Forum Blueprint</a>
      <a href="#calendar-diary-en">Live Example: 31-Day Calendar Diary</a>
      <a href="#new-websites-en">New Websites (01&ndash;05)</a>
      <a href="#existing-websites-en">Existing Websites (06&ndash;10)</a>
      <a href="#technical-fit-en">Feature Mapping</a>
    </nav>

    <section class="ideas-featured" id="micro-forum-en">
      <p class="ideas-kicker">Featured Blueprint &middot; Zero-Backend Architecture</p>
      <h2>Build a Micro-Forum Website Using Only This Free Comment Form</h2>
      <p>
        You do not need heavy forum software, a user authentication database, or mandatory reader signups to host focused community conversations.
        Publish lightweight static topic pages (or regular CMS posts) and drop the <strong>komen.web.id</strong> widget underneath.
        Every topic URL becomes an independent discussion thread that technically requires only owner/admin approval before replies appear publicly.
      </p>

      <div class="ideas-flow-grid">
        <div class="ideas-flow-step">
          <span class="ideas-step-num">Step 01</span>
          <h3>Publish Static Topic Pages</h3>
          <p>Each forum thread is simply a lightweight page with a unique <code class="inline">data-slug</code> isolating its conversation.</p>
        </div>
        <div class="ideas-flow-step">
          <span class="ideas-step-num">Step 02</span>
          <h3>Login-Free Community Threads</h3>
          <p>Members post comments, reply in 1-level threads, and upvote helpful answers with the heart (&hearts;) button right away.</p>
        </div>
        <div class="ideas-flow-step">
          <span class="ideas-step-num">Step 03</span>
          <h3>Admin Approval Controls Everything</h3>
          <p>Every submission waits in the moderation queue at <a href="/kelola">/kelola</a> (1x domain verification + optional Owner PIN) or Telegram 1-click moderation. Owner replies display the Admin badge.</p>
        </div>
      </div>

      <pre class="ideas-code-box">&lt;!-- Example micro-forum topic page: /forum/static-site-tips --&gt;
&lt;div id="komen-thread" data-slug="/forum/static-site-tips"&gt;&lt;/div&gt;
&lt;script async src="${origin}/embed.js"&gt;&lt;/script&gt;</pre>
      <p class="ideas-code-note">
        Theme and CMS developers can also omit <code class="inline">data-domain</code> completely—<code class="inline">embed.js</code> automatically reads <code class="inline">location.hostname</code> where the template runs.
      </p>
    </section>

    <section class="ideas-featured" id="calendar-diary-en" style="background:#f0fdf4;border-color:#a7f3d0;">
      <p class="ideas-kicker" style="color:#047857;">Live Interactive Example &middot; 31-Day Calendar</p>
      <h2>30-Day Diary, Meals, Spending, Income, Menstrual &amp; Work Tracker</h2>
      <p>
        See how the same lightweight comment widget turns into a <strong>clickable 31-day calendar journal</strong> powered by exact <strong>date, hour, and minute</strong> timestamps. Filter across 7 categories (<em>Meals, Drinks, Spending, Income, Menstrual, Work, Diary</em>), track monthly cashflow, and <strong>share any individual note</strong> directly to WhatsApp, X, Telegram, Threads, or Facebook.
      </p>
      <div class="ideas-cta-actions">
        <a class="ideas-btn ideas-btn-primary" style="background:#059669;border-color:#059669;" href="/creative-ideas/calendar-diary">Open 31-Day Calendar Diary &rarr;</a>
        <a class="ideas-btn" href="/creative-ideas/calendar-diary#implementation-code">Copy Standalone HTML</a>
      </div>
    </section>

    <section class="ideas-section" id="new-websites-en">
      <div class="ideas-section-head">
        <h2>Creative Ideas for Launching New Websites</h2>
        <p>Complete site concepts you can ship in hours using clean static pages plus a 2-line ad-free comment widget.</p>
      </div>

      <div class="ideas-grid">
        <article class="idea-card">
          <span class="idea-meta">01 &middot; New Website &middot; Niche Community</span>
          <h3>Micro-Forum for Hobbyists, Alumni &amp; Local Groups</h3>
          <p>
            Ideal for school alumni clubs, neighborhood hubs, developer communities, or book clubs. Site owners publish topic starters while all member discussion runs cleanly inside the moderated comment widget—technically needing only admin approval.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Assign a dedicated <code class="inline">data-slug="/forum/topic-name"</code> per thread and review incoming posts inside <a href="/kelola">/kelola</a>.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">02 &middot; New Website &middot; SaaS &amp; Indie Tools</span>
          <h3>Public Feature Voting, Wishlist &amp; Feedback Board</h3>
          <p>
            Let visitors suggest ideas or report friction without creating yet another account. Other users upvote existing suggestions using the heart (&hearts;) button while your team posts official updates with the Admin badge.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Embed on a dedicated <code class="inline">/roadmap</code> page and use replies to mark shipped or planned items.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">03 &middot; New Website &middot; Advisory &amp; Q&amp;A</span>
          <h3>Ask-Me-Anything (AMA) &amp; Expert Q&amp;A Desk</h3>
          <p>
            Independent advisors, mentors, educators, and creators can run a curated Q&amp;A hub. Visitors submit questions with an optional private contact field, and only approved questions + answers go live publicly.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Readers who prefer private follow-up can leave an email or social handle visible solely to the site owner.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">04 &middot; New Website &middot; Community Wall</span>
          <h3>Modern Digital Guestbook, Campus Wall &amp; Bulletin Board</h3>
          <p>
            Create a nostalgic indie guestbook, community shoutout wall, or campus bulletin board without drowning in automated spam links. Pre-publish moderation holds every entry until you approve it.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Set <code class="inline">data-per-page="20"</code> on a single index page so older messages stay neatly paginated.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">05 &middot; New Website &middot; Events &amp; Invitations</span>
          <h3>Event Page, Webinar Q&amp;A &amp; Wedding Wishes Wall</h3>
          <p>
            Static wedding invitations or event landing pages often embed mismatched external forms. Customize all 8 color tokens with <code class="inline">data-*</code> attributes so guest wishes and RSVP notes match your palette naturally.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Pick a matching palette in the <a href="/demo-widget.html#customized">Custom Theme Demo</a> and copy the generated snippet.
          </div>
        </article>
      </div>
    </section>

    <section class="ideas-section" id="existing-websites-en">
      <div class="ideas-section-head">
        <h2>Creative Ways to Upgrade Existing Websites</h2>
        <p>Add interaction, buyer inquiries, and verified social proof to your current website without slowing down page loads.</p>
      </div>

      <div class="ideas-grid">
        <article class="idea-card">
          <span class="idea-meta">06 &middot; Existing Site &middot; Docs &amp; Courses</span>
          <h3>Per-Lesson Q&amp;A Under Documentation &amp; Tutorials</h3>
          <p>
            Static docs, online courses, and tutorial blogs (Astro, Hugo, GitHub Pages, Notion exports) gain contextual Q&amp;A beneath every lesson so learners ask questions right where confusion happens.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Omit <code class="inline">data-slug</code> so each lesson URL automatically gets its own isolated thread.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">07 &middot; Existing Site &middot; Small Business Catalog</span>
          <h3>Stock Questions &amp; Pre-Order Desk on Static Product Pages</h3>
          <p>
            Brochure sites and small-business catalogs without full shopping carts can collect sizing questions, bulk quotes, or pre-order requests directly below each product listing on mobile and desktop.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Optional contact details remain private to the owner inside <a href="/kelola">/kelola</a> for quick WhatsApp or email follow-ups.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">08 &middot; Existing Site &middot; Agency &amp; Portfolio</span>
          <h3>Verified Client Testimonial &amp; Review Wall</h3>
          <p>
            Send clients to a dedicated <code class="inline">/reviews</code> page where they leave authentic feedback in 15 seconds without creating accounts. Only reviews verified by you get approved onto the public page.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Published comments include clean Schema.org Comment JSON-LD metadata by default.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">09 &middot; Existing Site &middot; Editorial &amp; Blogs</span>
          <h3>Reader Corrections, Broken-Link Tips &amp; Topic Requests</h3>
          <p>
            Invite readers at the end of guides or research posts to flag outdated pricing, typos, or suggest follow-up articles. Internal corrections can be read by editors in the moderation queue without needing public display.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Pre-publish moderation doubles as a clean editorial inbox without adding another contact form plugin.
          </div>
        </article>

        <article class="idea-card">
          <span class="idea-meta">10 &middot; Existing Site &middot; Performance &amp; CMS</span>
          <h3>Ad-Free Replacement for Bloated Comment Plugins</h3>
          <p>
            Swap out heavy third-party comment embeds or database-taxing CMS plugins for a &lt; 4 KB gzip asynchronous loader that protects Core Web Vitals and never shows distracting ads to your readers.
          </p>
          <div class="idea-how">
            <strong>Key setup:</strong> Omit <code class="inline">data-domain</code> inside shared CMS themes so one template works across any domain automatically.
          </div>
        </article>
      </div>
    </section>

    <article class="doc-card" id="technical-fit-en">
      <h2>Feature Mapping Across Use Cases</h2>
      <p>
        Every scenario above runs on the exact same lightweight embed without requiring custom backend code on your site:
      </p>
      <table class="ideas-matrix">
        <thead>
          <tr>
            <th>Site Goal</th>
            <th>KOMEN Capability Used</th>
            <th>Practical Benefit</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Micro-Forums &amp; Clubs</strong></td>
            <td>Per-topic <code class="inline">data-slug</code> + pre-publish queue</td>
            <td>Turns any topic page into a curated thread with zero member signup tables</td>
          </tr>
          <tr>
            <td><strong>Feedback &amp; Voting Boards</strong></td>
            <td>Heart (&hearts;) button + <strong>Admin</strong> badge</td>
            <td>Organic community prioritization paired with official owner responses</td>
          </tr>
          <tr>
            <td><strong>Inquiries &amp; Consultations</strong></td>
            <td>Optional private contact field</td>
            <td>Keeps customer WhatsApp numbers or emails visible only to the site owner</td>
          </tr>
          <tr>
            <td><strong>Design Integration</strong></td>
            <td><code class="inline">data-theme</code> + 8 custom color tokens</td>
            <td>Matches dark/light editorial themes, catalogs, or event pages naturally</td>
          </tr>
          <tr>
            <td><strong>31-Day Diary &amp; Tracker</strong></td>
            <td>Server <code>created_at</code> (HH:mm) + JSON comments API</td>
            <td>Groups daily logs for meals, spending, income, menstrual cycle, and work notes</td>
          </tr>
        </tbody>
      </table>
    </article>

    <section class="ideas-cta" aria-label="Get started call to action">
      <div>
        <h2>Ready to try one of these ideas on your site?</h2>
        <p>Grab the free 2-line embed snippet or customize colors to match your layout in the interactive demo.</p>
      </div>
      <div class="ideas-cta-actions">
        <a class="ideas-btn ideas-btn-primary" href="/#cara-pasang">Install Free Widget</a>
        <a class="ideas-btn" href="/demo-widget.html">Open Live Demo</a>
        <a class="ideas-btn" href="/kelola">Manage Comments</a>
      </div>
    </section>
  `;
}
