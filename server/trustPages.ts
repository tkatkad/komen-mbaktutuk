import { ADSENSE_HEAD_TAGS, ADSENSE_PUBLISHER_ID, BRAND_FONT_LINK, BRAND_LOCKUP_CSS, getBrandLockupHTML } from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';

export type TrustPageSlug = 'tentang' | 'kontak' | 'privasi' | 'ketentuan' | 'disclaimer';

interface TrustPageMeta {
  slug: TrustPageSlug;
  path: string;
  title: string;
  description: string;
  h1: string;
  lead: string;
}

const TRUST_PAGE_META: Record<TrustPageSlug, TrustPageMeta> = {
  tentang: {
    slug: 'tentang',
    path: '/tentang',
    title: 'Tentang Kami & Profil Pendiri — KOMEN (komen.web.id)',
    description:
      'Arsitektur infrastruktur komentar web ringan (< 4 KB gzip), tata kelola data teraudit, dan profil Andreas Wikan sebagai Founder & Lead Architect komen.web.id.',
    h1: 'Tentang komen.web.id',
    lead: 'Infrastruktur komentar web berkinerja tinggi (< 4 KB gzip) yang dibangun dengan standar keandalan pengguna, privasi terisolasi, dan efisiensi modal jangka panjang.',
  },
  kontak: {
    slug: 'kontak',
    path: '/kontak',
    title: 'Hubungi Kami — KOMEN (komen.web.id)',
    description:
      'Saluran komunikasi resmi komen.web.id untuk bantuan pemasangan, masukan produk, kerja sama, dan pelaporan konten atau pelanggaran.',
    h1: 'Hubungi Kami',
    lead: 'Punya pertanyaan pemasangan widget, saran fitur, kerja sama, atau laporan konten? Kirim pesan langsung lewat formulir komentar resmi di halaman ini atau melalui email kami.',
  },
  privasi: {
    slug: 'privasi',
    path: '/privasi',
    title: 'Kebijakan Privasi — KOMEN (komen.web.id)',
    description:
      'Kebijakan privasi komen.web.id mengenai pengelolaan data komentar, keamanan anti-spam, cookie sesi, serta transparansi iklan pihak ketiga Google AdSense.',
    h1: 'Kebijakan Privasi',
    lead: 'Penjelasan transparan mengenai data apa yang diproses saat Anda membaca situs ini, mengirim komentar, atau mengelola situs di komen.web.id.',
  },
  ketentuan: {
    slug: 'ketentuan',
    path: '/ketentuan',
    title: 'Syarat & Ketentuan — KOMEN (komen.web.id)',
    description:
      'Syarat dan ketentuan penggunaan widget komentar komen.web.id, direktori situs pengguna, moderasi konten, dan batasan tanggung jawab layanan.',
    h1: 'Syarat & Ketentuan Layanan',
    lead: 'Aturan penggunaan layanan widget komentar gratis dan halaman direktori publik pada jaringan komen.web.id.',
  },
  disclaimer: {
    slug: 'disclaimer',
    path: '/disclaimer',
    title: 'Disclaimer (Penafian) — KOMEN (komen.web.id)',
    description:
      'Penafian resmi komen.web.id terkait konten buatan pengguna (UGC), tautan eksternal pada direktori/trending, akurasi materi, dan prosedur pelaporan hak cipta.',
    h1: 'Disclaimer (Penafian)',
    lead: 'Batasan tanggung jawab terkait komentar pengguna, tautan eksternal, serta informasi teknis yang ditampilkan di komen.web.id.',
  },
};

function sanitizeOrigin(origin: string): string {
  return String(origin || 'https://komen.web.id')
    .trim()
    .replace(/\/+$/, '')
    .replace(/[<>"'&]/g, '');
}

function renderAboutBody(): string {
  return `
    <article class="doc-card">
      <h2>Misi Produk &amp; Keandalan Arsitektur</h2>
      <p>
        <strong>komen.web.id</strong> dibangun untuk menjawab dua tantangan utama ekosistem web modern: membantu pemilik situs
        membangun diskusi pembaca yang sehat tanpa mengorbankan kecepatan halaman (<em>Core Web Vitals</em>), serta menghadirkan
        infrastruktur komunikasi <em>multi-tenant</em> yang hemat sumber daya dan siap bertumbuh pada skala ribuan domain.
      </p>
      <p>
        Berbeda dari plugin komentar konvensional yang membebani halaman dengan ratusan kilobyte skrip pelacak dan permintaan basis data berat,
        <strong>komen.web.id</strong> beroperasi melalui <em>loader</em> di bawah <strong>4 KB (gzip)</strong> dalam <em>iframe</em> terisolasi.
        Pendekatan ini melindungi privasi pembaca, mempertahankan skor SEO situs mitra, dan memberikan kendali moderasi penuh satu klik kepada pemilik domain.
      </p>

      <div class="stat-strip" aria-label="Ringkasan kapabilitas platform">
        <div class="stat-pill">
          <strong>&lt; 4 KB</strong>
          <span>Loader terisolasi (gzip)</span>
        </div>
        <div class="stat-pill">
          <strong>15+ Tahun</strong>
          <span>Rekam jejak rekayasa web</span>
        </div>
        <div class="stat-pill">
          <strong>Edge-Native</strong>
          <span>Skalabilitas lintas domain</span>
        </div>
        <div class="stat-pill">
          <strong>Zero Tracker</strong>
          <span>Privasi situs mitra terjaga</span>
        </div>
      </div>
    </article>

    <article class="doc-card bio-card">
      <div class="bio-head">
        <div class="bio-avatar" aria-hidden="true">AW</div>
        <div class="bio-meta">
          <span class="bio-kicker">Founder &amp; Lead Architect</span>
          <h2 style="margin:6px 0 4px;">Andreas Wikan</h2>
          <p class="bio-role">Senior Web Developer &amp; Data Systems Architect &bull; Indonesia (Global Remote)</p>
          <div class="bio-links" aria-label="Tautan profil profesional">
            <a class="bio-icon-link bio-icon-linkedin" href="https://linkedin.com/in/andreas-wikan-3659a0305" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
            </a>
            <a class="bio-icon-link bio-icon-github" href="https://github.com/roywikan" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <p>
        <strong>komen.web.id</strong> dirancang, dibangun, dan dipimpin secara penuh oleh <strong>Andreas Wikan</strong> —
        praktisi rekayasa web senior dengan lebih dari <strong>15 tahun pengalaman membangun sistem web berbasis data</strong>,
        tata kelola integritas dataset, serta produk digital lintas sektor untuk audiens domestik maupun klien internasional (termasuk Amerika Utara).
      </p>

      <div class="pillar-grid">
        <section class="pillar">
          <h3>Rekam Jejak Eksekusi Lintas Sektor</h3>
          <p>
            Sejak awal dekade 2000-an telah merancang dan mengelola arsitektur aplikasi produksi bertrafik tinggi di berbagai vertikal —
            mulai dari platform <em>e-commerce</em>, sistem penerbitan konten dan media digital, basis data komunitas berskala demografis luas,
            hingga proyek web jarak jauh lintas negara dengan standar tata kelola data yang ketat.
          </p>
        </section>

        <section class="pillar">
          <h3>Arsitektur Data, SQL &amp; Performa UX</h3>
          <p>
            Menguasai pengembangan <em>full-stack</em> dan manajemen basis data (HTML, JavaScript, PHP, SQL/MySQL, pemodelan data,
            klasifikasi dataset, serta <em>performance tuning</em>) untuk memastikan sistem komentar berjalan responsif, terstruktur rapi,
            dan aman dari ketergantungan infrastruktur berat di sisi pengguna.
          </p>
        </section>

        <section class="pillar">
          <h3>Fondasi Akuntansi &amp; Efisiensi Modal</h3>
          <p>
            Memiliki latar belakang pendidikan sarjana Akuntansi serta manajemen proyek keuangan dan audit operasional.
            Kombinasi keahlian teknik dan disiplin finansial ini menghasilkan arsitektur bisnis yang sangat efisien secara modal
            (<em>capital-efficient</em>), dengan <em>burn rate</em> rendah dan skalabilitas biaya per domain yang terukur bagi pemangku kepentingan maupun investor.
          </p>
        </section>

        <section class="pillar">
          <h3>Technical SEO &amp; Product-Led Growth</h3>
          <p>
            Terbukti mendorong pertumbuhan organik berbasis segmentasi data, kategorisasi konten, dan optimasi mesin pencari.
            Setiap pemasangan widget di ekosistem <strong>komen.web.id</strong> membentuk efek jaringan (<em>network effect</em>) organik
            melalui direktori penerbit dan kurasi artikel terpopuler tanpa ketergantungan pada belanja akuisisi berbayar.
          </p>
        </section>
      </div>
    </article>

    <div class="trust-dual-grid">
      <article class="doc-card">
        <h2>Komitmen Kepercayaan Pengguna &amp; Penerbit</h2>
        <ul class="doc-list">
          <li><strong>Privasi Terisolasi:</strong> Widget tidak menyisipkan pelacak iklan lintas situs ke halaman penerbit dan tidak memaksa pembaca membuat akun.</li>
          <li><strong>Integritas &amp; Audit Data:</strong> Setiap domain baru bersifat privat secara default dan hanya tampil di direktori publik atas persetujuan pemilik terverifikasi melalui <a href="/kelola">/kelola</a>.</li>
          <li><strong>Perlindungan Anti-Spam &amp; Keamanan:</strong> Dilengkapi verifikasi anti-bot <em>Turnstile</em>, pembatasan laju permintaan (<em>rate limiting</em>), serta kontrol moderasi instan.</li>
          <li><strong>Akuntabilitas Manusia Nyata:</strong> Permintaan bantuan teknis, penghapusan komentar, dan pelaporan hak cipta (DMCA) ditangani langsung melalui <a href="/kontak">/kontak</a> atau <a href="mailto:admin@komen.web.id">admin@komen.web.id</a>.</li>
        </ul>
      </article>

      <article class="doc-card">
        <h2>Tata Kelola &amp; Kesiapan Skala Investor</h2>
        <ul class="doc-list">
          <li><strong>Ekonomi Unit yang Sehat:</strong> Arsitektur <em>edge</em> berjejak memori kecil menjaga biaya operasional tetap rendah seiring bertambahnya ribuan tenant aktif.</li>
          <li><strong>Kualitas &amp; Struktur Data Tinggi:</strong> Penerapan kategorisasi, segmentasi, dan audit data berkala menjaga kebersihan ekosistem konten serta meminimalkan risiko kepatuhan.</li>
          <li><strong>Distribusi Organik Terukur:</strong> Siklus adopsi dua baris HTML menciptakan akuisisi berbasis produk (<em>PLG</em>) dengan friksi integrasi hampir nol bagi pengembang maupun UMKM.</li>
          <li><strong>Transparansi Hukum &amp; Kebijakan:</strong> Seluruh operasional dipayungi dokumen <a href="/privasi">Kebijakan Privasi</a>, <a href="/ketentuan">Syarat &amp; Ketentuan</a>, serta <a href="/disclaimer">Disclaimer</a> yang jelas.</li>
        </ul>
      </article>
    </div>
  `;
}

function renderContactBody(safeOrigin: string): string {
  return `
    <div class="contact-grid">
      <article class="doc-card">
        <h2>Informasi Kontak Resmi</h2>
        <p>
          Tim pengelola <strong>komen.web.id</strong> siap membantu pertanyaan terkait pemasangan widget, kendala teknis,
          kerja sama penerbit, serta pelaporan pelanggaran konten atau hak cipta.
        </p>
        <ul class="contact-meta-list">
          <li>
            <strong>Pengelola / Lead Architect</strong>
            <span>Andreas Wikan (komen.web.id)</span>
          </li>
          <li>
            <strong>Email Resmi</strong>
            <span><a href="mailto:admin@komen.web.id">admin@komen.web.id</a></span>
          </li>
          <li>
            <strong>Lokasi Operasional</strong>
            <span>Indonesia (Layanan Web Global)</span>
          </li>
          <li>
            <strong>Jam Operasional &amp; Respons</strong>
            <span>Senin&ndash;Jumat, 09.00&ndash;17.00 WIB (UTC+07:00 Jakarta &bull; estimasi balasan 1&ndash;2 hari kerja)</span>
          </li>
          <li>
            <strong>Pengelola Domain / Moderasi Mandiri</strong>
            <span>Gunakan halaman <a href="/kelola">Kelola Komentar</a> untuk menyetujui komentar atau memverifikasi situs Anda.</span>
          </li>
        </ul>
      </article>

      <article class="doc-card">
        <h2>Topik yang Dapat Anda Kirimkan</h2>
        <ul class="doc-list">
          <li>Bantuan pemasangan kode widget di Blogger, WordPress, HTML statis, atau framework modern.</li>
          <li>Permintaan penghapusan komentar, tautan, atau pelaporan pelanggaran hak cipta (DMCA).</li>
          <li>Masukan fitur, laporan bug, dan saran peningkatan aksesibilitas.</li>
          <li>Pertanyaan seputar <a href="/privasi">Kebijakan Privasi</a> dan <a href="/ketentuan">Syarat &amp; Ketentuan</a>.</li>
        </ul>
        <p style="margin-bottom:0;color:var(--muted);font-size:16px;">
          Tips: Jika ingin dibalas secara privat, sertakan alamat email aktif Anda pada kolom kontak opsional di formulir di bawah, atau kirim langsung ke <a href="mailto:admin@komen.web.id">admin@komen.web.id</a>.
        </p>
      </article>
    </div>

    <section class="doc-card" id="formulir-kontak" style="margin-top:24px;">
      <h2>Kirim Pesan Melalui Formulir Kontak KOMEN</h2>
      <p>
        Formulir kontak di bawah ini menggunakan langsung widget komentar <strong>komen.web.id</strong>.
        Setiap pesan masuk akan diperiksa oleh pengelola sebelum ditayangkan atau ditindaklanjuti secara langsung.
      </p>
      <div class="widget-shell">
        <div id="komen-thread" data-domain="komen.web.id" data-slug="/kontak" data-lang="id"></div>
        <script src="${safeOrigin}/embed.js" async></script>
      </div>
    </section>
  `;
}

function renderPrivacyBody(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Terakhir diperbarui: 22 Desember 2026</p>
      <p>
        Kebijakan Privasi ini menjelaskan bagaimana <strong>komen.web.id</strong> (dikelola oleh Andreas Wikan)
        mengumpulkan, menggunakan, dan melindungi informasi ketika Anda mengunjungi situs utama kami atau berinteraksi
        dengan layanan komentar kami.
      </p>

      <h2>1. Informasi yang Kami Proses</h2>
      <ul class="doc-list">
        <li><strong>Data Komentar &amp; Pesan Kontak:</strong> Saat pembaca menulis komentar atau mengirim pesan melalui halaman <a href="/kontak">Kontak</a>, kami menyimpan nama tampilan, isi pesan, serta informasi kontak opsional (seperti email, WhatsApp, atau akun media sosial) bila pengirim bersedia mencantumkannya.</li>
        <li><strong>Data Teknis &amp; Keamanan:</strong> Server edge kami memproses metadata teknis standar (seperti tipe browser, waktu akses, dan alamat domain tempat widget dipasang) untuk menjaga keandalan layanan, mencegah spam, dan membatasi permintaan berlebih (<em>rate limiting</em>).</li>
        <li><strong>Interaksi Tombol Suka (Love):</strong> Untuk mencegah vote ganda tanpa perlu login, sistem menghasilkan tanda pengenal acak satu-arah (<em>cryptographic hash</em>) yang tidak menyimpan alamat IP mentah Anda secara permanen pada data publik.</li>
      </ul>

      <h2>2. Penggunaan Cookie &amp; Iklan Pihak Ketiga (Google AdSense)</h2>
      <p>
        Untuk menjaga layanan inti <strong>komen.web.id</strong> tetap gratis bagi pengguna, halaman publik pada situs utama
        dapat menayangkan iklan melalui mitra periklanan <strong>Google AdSense</strong> (<code class="inline">${ADSENSE_PUBLISHER_ID}</code>):
      </p>
      <ul class="doc-list">
        <li><strong>Cookie Sesi Fungsional:</strong> Kami menggunakan cookie esensial <em>HttpOnly</em> hanya ketika pemilik situs masuk ke dashboard moderasi (<a href="/kelola">/kelola</a> atau panel admin) agar akses tetap aman.</li>
        <li><strong>Cookie Periklanan Google &amp; Pihak Ketiga:</strong> Vendor pihak ketiga, termasuk <strong>Google</strong>, menggunakan cookie (termasuk cookie periklanan Google / DART) untuk menayangkan iklan berdasarkan kunjungan pengguna sebelumnya ke situs ini maupun situs lain di internet.</li>
        <li><strong>Pengaturan &amp; Penonaktifan (Opt-Out):</strong> Pengguna dapat memilih keluar dari penayangan iklan yang dipersonalisasi kapan saja dengan mengunjungi halaman <a href="https://adssettings.google.com" target="_blank" rel="nofollow noopener noreferrer">Setelan Iklan Google (adssettings.google.com)</a>, atau menonaktifkan penggunaan cookie vendor pihak ketiga melalui <a href="https://www.aboutads.info/choices/" target="_blank" rel="nofollow noopener noreferrer">www.aboutads.info</a>.</li>
      </ul>

      <h2>3. Keamanan Anti-Bot (Cloudflare Turnstile)</h2>
      <p>
        Untuk melindungi kolom komentar dari bot spam otomatis, formulir komentar di domain <strong>komen.web.id</strong> dapat
        memanfaatkan verifikasi <em>Cloudflare Turnstile</em> yang berjalan hanya di dalam <em>iframe</em> komentar tanpa menaruh pelacak iklan pada situs pengguna widget.
      </p>

      <h2>4. Penyimpanan Data di Situs Pengguna Widget</h2>
      <p>
        Pemilik situs yang memasang kode widget komentar bertanggung jawab memoderasi komentar di situs masing-masing melalui <a href="/kelola">/kelola</a>.
        Domain baru tersimpan secara privat secara default dan tidak dipublikasikan di direktori <a href="/pengguna">/pengguna</a> tanpa persetujuan.
      </p>

      <h2>5. Hak Pengguna &amp; Penghapusan Data</h2>
      <p>
        Anda berhak meminta koreksi atau penghapusan komentar maupun informasi kontak yang pernah Anda kirimkan.
        Silakan hubungi kami melalui <a href="/kontak">halaman Kontak</a> atau kirim email ke <a href="mailto:admin@komen.web.id">admin@komen.web.id</a>
        dengan menyertakan URL halaman serta nama pengirim terkait.
      </p>
    </article>
  `;
}

function renderTermsBody(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Terakhir diperbarui: 22 Desember 2026</p>
      <p>
        Dengan mengakses situs web <strong>komen.web.id</strong> atau memasang cuplikan kode widget komentar kami,
        Anda menyatakan telah membaca, memahami, dan menyetujui Syarat &amp; Ketentuan berikut.
      </p>

      <h2>1. Ruang Lingkup Layanan</h2>
      <p>
        <strong>komen.web.id</strong> menyediakan layanan sistem komentar web ringan berbasis HTML/JavaScript serta
        fitur moderasi untuk pemilik situs. Layanan utama tersedia secara gratis tanpa kewajiban berlangganan atau pembuatan akun.
      </p>

      <h2>2. Aturan Konten &amp; Larangan Penyalahgunaan</h2>
      <p>Baik pemilik situs maupun pengunjung pembaca dilarang menggunakan layanan ini untuk:</p>
      <ul class="doc-list">
        <li>Mengirim spam otomatis, promosi massal tanpa izin, tautan <em>phishing</em>, atau penyebaran kode berbahaya (<em>malware</em>).</li>
        <li>Menayangkan atau mendorong konten ujaran kebencian, diskriminasi SARA, pelecehan, ancaman kekerasan, pornografi, perjudian ilegal, atau penipuan.</li>
        <li>Melanggar hak cipta, merek dagang, privasi pribadi (<em>doxxing</em>), maupun hukum yang berlaku di Indonesia dan yurisdiksi terkait.</li>
        <li>Melakukan upaya peretasan, penyalahgunaan API secara berlebihan, atau pemalsuan kepemilikan domain.</li>
      </ul>

      <h2>3. Tanggung Jawab Pemilik Situs</h2>
      <p>
        Setiap pemilik website yang menempelkan snippet <strong>komen.web.id</strong> bertanggung jawab penuh atas
        moderasi komentar di halamannya sendiri serta wajib memastikan situsnya mematuhi peraturan perundang-undangan yang berlaku.
      </p>

      <h2>4. Direktori Situs &amp; Daftar Top 100 Artikel</h2>
      <p>
        Kemunculan domain di halaman <a href="/pengguna">/pengguna</a>, <a href="/trending-topics-100-indonesia">Trending 100 Indonesia</a>,
        dan <a href="/trending-topics-100-english">Trending 100 English</a> bersifat kurasi otomatis berdasarkan persetujuan tampil publik.
        Pengelola berhak menghapus atau menonaktifkan domain mana pun yang melanggar ketentuan tanpa pemberitahuan sebelumnya.
      </p>

      <h2>5. Ketersediaan Layanan &amp; Batasan Tanggung Jawab</h2>
      <p>
        Layanan disediakan sebagaimana adanya (<em>"as-is"</em>) dan berdasar ketersediaan (<em>"as-available"</em>).
        Meskipun kami berupaya menjaga uptime infrastruktur secara optimal, pengelola tidak bertanggung jawab atas kerugian langsung maupun tidak langsung
        akibat gangguan teknis jaringan pihak ketiga, kehilangan data tak terduga, atau isi komentar pengguna lain.
      </p>

      <h2>6. Perubahan Ketentuan</h2>
      <p>
        Kami dapat memperbarui Syarat &amp; Ketentuan ini sewaktu-waktu sesuai perkembangan layanan dan regulasi.
        Tanggal pembaruan terbaru selalu dicantumkan di bagian atas halaman ini. Pertanyaan terkait ketentuan ini dapat dikirim melalui <a href="/kontak">halaman Kontak</a>.
      </p>
    </article>
  `;
}

function renderDisclaimerBody(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Terakhir diperbarui: 22 Desember 2026</p>

      <h2>1. Penafian Konten Buatan Pengguna (User-Generated Content)</h2>
      <p>
        Seluruh komentar yang ditulis melalui widget komentar maupun kutipan komentar yang tampil di halaman
        <a href="/trending-topics-100-indonesia">Top 100 Artikel Indonesia</a> dan
        <a href="/trending-topics-100-english">Top 100 Artikel English</a> merupakan pandangan, opini, dan tanggung jawab
        masing-masing penulis komentar serta pemilik situs penerbitnya. Konten tersebut tidak mewakili sikap, endorsement,
        atau pernyataan resmi <strong>komen.web.id</strong> maupun pengelolanya.
      </p>

      <h2>2. Tautan Eksternal &amp; Direktori Situs</h2>
      <p>
        Situs ini menampilkan tautan ke berbagai website pihak ketiga di halaman direktori (<a href="/pengguna">/pengguna</a>)
        dan daftar artikel populer dengan atribut <code class="inline">rel="nofollow ugc noreferrer"</code>.
        Kami tidak memiliki kendali atas isi, keamanan, akurasi, ataupun kebijakan privasi situs eksternal tersebut.
        Keberadaan suatu domain dalam direktori tidak berarti rekomendasi mutlak dari <strong>komen.web.id</strong>.
      </p>

      <h2>3. Informasi Teknis &amp; Panduan Integrasi</h2>
      <p>
        Panduan pemasangan kode, contoh integrasi CMS, serta informasi performa yang disediakan di <strong>komen.web.id</strong>
        ditujukan sebagai referensi umum. Pengguna disarankan untuk tetap menguji kecocokan pada lingkungan situs masing-masing
        sebelum menerapkannya di sistem produksi penting.
      </p>

      <h2>4. Pelaporan Pelanggaran &amp; Permintaan Penghapusan (DMCA)</h2>
      <p>
        Kami menghormati hak kekayaan intelektual dan privasi setiap individu maupun badan usaha.
        Apabila Anda menemukan tautan, kutipan komentar, atau materi di jaringan <strong>komen.web.id</strong> yang melanggar hak cipta
        atau merugikan secara hukum, silakan laporkan melalui <a href="/kontak">halaman Kontak</a> atau email ke
        <a href="mailto:admin@komen.web.id">admin@komen.web.id</a> agar segera kami tinjau dan tindak lanjuti.
      </p>
    </article>
  `;
}

export function getTrustPageHTML(slug: TrustPageSlug, origin: string): string {
  const meta = TRUST_PAGE_META[slug];
  const safeOrigin = sanitizeOrigin(origin);
  const canonical = `${safeOrigin}${meta.path}`;

  let bodyHtml = '';
  if (slug === 'tentang') bodyHtml = renderAboutBody();
  else if (slug === 'kontak') bodyHtml = renderContactBody(safeOrigin);
  else if (slug === 'privasi') bodyHtml = renderPrivacyBody();
  else if (slug === 'ketentuan') bodyHtml = renderTermsBody();
  else bodyHtml = renderDisclaimerBody();

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${meta.title}</title>
  <meta name="description" content="${meta.description}" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="canonical" href="${canonical}" />
  ${ADSENSE_HEAD_TAGS}
  ${BRAND_FONT_LINK}
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --body: #334155;
      --muted: #475569;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
      --accent-soft: #eff6ff;
      --accent-border: #bfdbfe;
    }
    * { box-sizing: border-box; }
    html { font-size: 16px; }
    body {
      margin: 0;
      font-family: "Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 18px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    header {
      background: rgba(255, 255, 255, 0.97);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 20;
    }
    .wrap {
      width: min(1320px, calc(100% - clamp(40px, 10vw, 180px)));
      margin: 0 auto;
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      min-height: 78px;
      padding: 10px 0;
      gap: 12px 18px;
    }
    ${BRAND_LOCKUP_CSS}
    .top-nav {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px 16px;
    }
    .top-link {
      font-size: 16.5px;
      font-weight: 600;
      color: var(--body);
      padding: 8px 8px;
      border-radius: 8px;
    }
    .top-link:hover { color: var(--accent); text-decoration: underline; }
    .top-link.active { color: var(--accent); background: var(--accent-soft); }
    main { padding: 40px 0 68px; }
    .page-head {
      margin-bottom: 28px;
      max-width: 960px;
    }
    h1 {
      margin: 0 0 12px;
      font-size: clamp(30px, 3.4vw, 44px);
      line-height: 1.2;
      letter-spacing: -0.025em;
      color: var(--text);
    }
    .lead {
      margin: 0;
      font-size: clamp(18px, 1.5vw, 20.5px);
      line-height: 1.65;
      color: var(--body);
    }
    .doc-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 30px 34px;
      margin-bottom: 22px;
    }
    .doc-card h2 {
      margin: 24px 0 10px;
      font-size: 22px;
      line-height: 1.35;
      color: var(--text);
    }
    .doc-card h2:first-child { margin-top: 0; }
    .doc-card p {
      margin: 0 0 16px;
      color: var(--body);
      font-size: 18px;
      line-height: 1.72;
    }
    .doc-card p:last-child { margin-bottom: 0; }
    .doc-list {
      margin: 0 0 18px;
      padding-left: 22px;
      color: var(--body);
    }
    .doc-list li {
      margin-bottom: 10px;
      line-height: 1.68;
    }
    .updated-badge {
      display: inline-block;
      font-size: 15px !important;
      font-weight: 700;
      color: var(--accent-hover) !important;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      border-radius: 8px;
      padding: 4px 12px;
      margin-bottom: 18px !important;
    }
    code.inline {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15.5px;
      background: #f1f5f9;
      border: 1px solid var(--border);
      padding: 2px 7px;
      border-radius: 6px;
      color: var(--text);
    }
    /* About / Founder Bio */
    .stat-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-top: 20px;
    }
    .stat-pill {
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 14px 16px;
    }
    .stat-pill strong {
      display: block;
      font-size: 20px;
      color: var(--text);
      line-height: 1.25;
      margin-bottom: 2px;
    }
    .stat-pill span {
      font-size: 15px;
      color: var(--muted);
    }
    .bio-head {
      display: flex;
      align-items: center;
      gap: 18px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }
    .bio-avatar {
      width: 68px;
      height: 68px;
      border-radius: 16px;
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      color: #fff;
      font-size: 24px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      letter-spacing: -0.02em;
      flex-shrink: 0;
    }
    .bio-kicker {
      display: inline-block;
      font-size: 14.5px;
      font-weight: 700;
      color: var(--accent-hover);
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      border-radius: 7px;
      padding: 2px 10px;
    }
    .bio-role {
      margin: 0 !important;
      font-size: 16.5px !important;
      font-weight: 600;
      color: var(--muted) !important;
    }
    .bio-links {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 10px;
    }
    .bio-icon-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      transition: transform 0.15s ease, opacity 0.15s ease;
    }
    .bio-icon-link:hover {
      transform: translateY(-1px);
      opacity: 0.88;
      text-decoration: none;
    }
    .bio-icon-linkedin {
      background: #0a66c2;
      color: #ffffff;
    }
    .bio-icon-github {
      background: #111827;
      color: #ffffff;
    }
    .pillar-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      margin-top: 18px;
    }
    .pillar {
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
    }
    .pillar h3 {
      margin: 0 0 8px;
      font-size: 18.5px;
      line-height: 1.35;
      color: var(--text);
    }
    .pillar p {
      margin: 0;
      font-size: 16.5px;
      line-height: 1.6;
      color: var(--body);
    }
    .trust-dual-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      margin-bottom: 22px;
    }
    .trust-dual-grid .doc-card { margin-bottom: 0; }
    /* Contact Grid */
    .contact-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
    }
    .contact-grid .doc-card { margin-bottom: 0; }
    .contact-meta-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .contact-meta-list li {
      padding-top: 10px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .contact-meta-list li:first-child { border-top: none; padding-top: 0; }
    .contact-meta-list strong { font-size: 15.5px; color: var(--muted); font-weight: 600; }
    .contact-meta-list span { font-size: 17.5px; color: var(--text); font-weight: 600; }
    .widget-shell {
      margin-top: 18px;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
      background: #fcfcfd;
    }
    ${SHARED_FOOTER_CSS}
    @media (max-width: 960px) {
      .stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .pillar-grid, .trust-dual-grid, .contact-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 720px) {
      .wrap { width: min(1320px, calc(100% - 32px)); }
      body { font-size: 17px; }
      main { padding: 26px 0 48px; }
      .doc-card { padding: 22px 18px; border-radius: 14px; }
      .stat-strip { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      ${getBrandLockupHTML('/')}
      <nav class="top-nav" aria-label="Navigasi utama">
        <a class="top-link" href="/trending-topics-100-indonesia">Trending 100</a>
        <a class="top-link" href="/pengguna">Direktori</a>
        <a class="top-link" href="/kelola">Kelola Komentar</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <section class="page-head">
      <h1>${meta.h1}</h1>
      <p class="lead">${meta.lead}</p>
    </section>

    ${bodyHtml}
  </main>

  ${renderSharedFooterHTML(safeOrigin, 'id')}
</body>
</html>`;
}

export function getRobotsTxt(origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  return `User-agent: *
Allow: /
Disallow: /kelola
Disallow: /api/
Disallow: /demo-widget.html
Disallow: /demo-widget

Sitemap: ${safeOrigin}/sitemap.xml
`;
}

export function getSitemapXml(origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  const paths = [
    '/',
    '/trending-topics-100-indonesia',
    '/trending-topics-100-english',
    '/pengguna',
    '/tentang',
    '/kontak',
    '/privasi',
    '/ketentuan',
    '/disclaimer',
  ];
  const urls = paths
    .map((p) => `  <url><loc>${safeOrigin}${p}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
