import {
  ADSENSE_HEAD_TAGS,
  ADSENSE_PUBLISHER_ID,
  BRAND_FONT_LINK,
  BRAND_LOCKUP_CSS,
  FAVICON_HEAD_TAGS,
  SITE_LANG_TOGGLE_CSS,
  STANDARD_HEADER_SUBBAR_CSS,
  buildStandardSeoMetaAndJsonLd,
  getSiteI18nScript,
  getSiteLangToggleHTML,
  renderStandardHeaderHTML,
  renderStandardSubbarHTML,
} from './brandAssets.ts';
import { SHARED_FOOTER_CSS, renderSharedFooterHTML } from './footerAssets.ts';
import { CREATIVE_IDEAS_CSS, renderCreativeIdeasBodyId, renderCreativeIdeasBodyEn } from './ideasPage.ts';
import { getSubdirSitemapPaths } from './articleSubdirs.ts';
import { getMicroForumSitemapPaths } from './microForumPage.ts';
import { getMenfessSitemapPaths } from './menfessPage.ts';
import { getCommunitySitemapPaths } from './communityHubPage.ts';

export type TrustPageSlug = 'tentang' | 'kontak' | 'privasi' | 'ketentuan' | 'disclaimer' | 'ide-kreatif';

interface TrustPageMeta {
  slug: TrustPageSlug;
  path: string;
  title: string;
  titleEn: string;
  description: string;
  h1: string;
  h1En: string;
  lead: string;
  leadEn: string;
}

const TRUST_PAGE_META: Record<TrustPageSlug, TrustPageMeta> = {
  tentang: {
    slug: 'tentang',
    path: '/tentang',
    title: 'Tentang komen.web.id – Widget Komentar Gratis & Ringan',
    titleEn: 'About komen.web.id – Free Lightweight Comment Widget',
    description:
      'Kenali misi komen.web.id membangun widget komentar gratis di bawah 4 KB gzip yang cepat, bebas iklan, ramah SEO, dan profil pendiri resminya.',
    h1: 'Tentang komen.web.id',
    h1En: 'About komen.web.id',
    lead: 'Infrastruktur komentar web berkinerja tinggi (< 4 KB gzip) yang dibangun dengan standar keandalan pengguna, privasi terisolasi, dan efisiensi modal jangka panjang.',
    leadEn: 'High-performance web commenting infrastructure (< 4 KB gzip) built for publisher reliability, isolated reader privacy, and long-term capital efficiency.',
  },
  kontak: {
    slug: 'kontak',
    path: '/kontak',
    title: 'Kontak & Dukungan Resmi Widget Komentar – komen.web.id',
    titleEn: 'Contact & Support for Comment Widget – komen.web.id',
    description:
      'Hubungi tim resmi komen.web.id untuk pertanyaan widget komentar gratis, laporan bug teknis, kerja sama media, atau bantuan moderasi domainmu.',
    h1: 'Hubungi Tim komen.web.id',
    h1En: 'Contact the komen.web.id Team',
    lead: 'Punya pertanyaan pemasangan widget, saran fitur, kerja sama, atau laporan konten? Kirim pesan langsung lewat formulir komentar resmi di halaman ini atau melalui email kami.',
    leadEn: 'Have widget setup questions, feature requests, partnership inquiries, or abuse reports? Send us a message directly via the official contact form below or by email.',
  },
  privasi: {
    slug: 'privasi',
    path: '/privasi',
    title: 'Kebijakan Privasi Widget Komentar Gratis – komen.web.id',
    titleEn: 'Privacy Policy – Free Comment Widget – komen.web.id',
    description:
      'Pelajari kebijakan privasi komen.web.id tentang pengelolaan data komentar, proteksi anti-spam, cookie sesi, serta transparansi iklan AdSense.',
    h1: 'Kebijakan Privasi',
    h1En: 'Privacy Policy',
    lead: 'Penjelasan transparan mengenai data apa yang diproses saat Anda membaca situs ini, mengirim komentar, atau mengelola situs di komen.web.id.',
    leadEn: 'A clear explanation of what data is processed when you read this site, post comments, or moderate a domain on komen.web.id.',
  },
  ketentuan: {
    slug: 'ketentuan',
    path: '/ketentuan',
    title: 'Syarat & Ketentuan Widget Komentar Gratis – komen.web.id',
    titleEn: 'Terms of Service – Free Comment Widget – komen.web.id',
    description:
      'Baca syarat dan ketentuan resmi pemakaian widget komentar gratis komen.web.id, direktori situs publik, moderasi konten, dan batas layanan ya.',
    h1: 'Syarat & Ketentuan Layanan',
    h1En: 'Terms of Service',
    lead: 'Aturan penggunaan layanan widget komentar gratis dan halaman direktori publik pada jaringan komen.web.id.',
    leadEn: 'Terms governing the use of our free comment widget service and public directory pages on the komen.web.id network.',
  },
  disclaimer: {
    slug: 'disclaimer',
    path: '/disclaimer',
    title: 'Disclaimer Layanan Widget Komentar Gratis – komen.web.id',
    titleEn: 'Disclaimer – Free Comment Widget Service – komen.web.id',
    description:
      'Penjelasan batas tanggung jawab konten komentar publik, moderasi pemilik website, serta ketersediaan layanan widget gratis komen.web.id kini.',
    h1: 'Disclaimer (Penafian)',
    h1En: 'Disclaimer',
    lead: 'Batasan tanggung jawab terkait komentar pengguna, tautan eksternal, serta informasi teknis yang ditampilkan di komen.web.id.',
    leadEn: 'Limits of liability regarding user-generated comments, external directory links, and technical guidance published on komen.web.id.',
  },
  'ide-kreatif': {
    slug: 'ide-kreatif',
    path: '/ide-kreatif',
    title: '10 Ide Kreatif dengan Form Komentar Gratis – komen.web.id',
    titleEn: '10 Creative Ideas with a Free Comment Form – komen.web.id',
    description:
      'Temukan 10 ide kreatif memakai form komentar gratis komen.web.id untuk forum mikro, dinding menfess, buku tamu digital, hingga katalog usaha.',
    h1: 'Ide-ide Kreatif dengan Form Komentar Gratis',
    h1En: 'Creative Ideas with a Free Comment Form',
    lead: 'Berbagai cara praktis memanfaatkan form komentar ringan (< 4 KB gzip) tanpa login pembaca untuk membuat website baru maupun menghidupkan website yang sudah ada.',
    leadEn: 'Practical ways to use a lightweight (< 4 KB gzip), login-free comment form to launch new websites or upgrade existing ones.',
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
      <h2 data-t-i18n="contactFormH2">Kirim Pesan Melalui Formulir Kontak KOMEN</h2>
      <p data-t-i18n="contactFormDesc">
        Formulir kontak di bawah ini menggunakan langsung widget komentar komen.web.id.
        Setiap pesan masuk akan diperiksa oleh pengelola sebelum ditayangkan atau ditindaklanjuti secara langsung.
      </p>
      <div class="widget-shell">
        <div id="komen-thread" data-domain="komen.web.id" data-slug="/kontak" data-lang="id"></div>
        <script src="${safeOrigin}/embed.js" async></script>
      </div>
    </section>
  `;
}

function renderAboutBodyEn(): string {
  return `
    <article class="doc-card">
      <h2>Product Mission &amp; Architectural Reliability</h2>
      <p>
        <strong>komen.web.id</strong> was built to solve two core challenges of the modern web: helping publishers
        foster healthy reader discussions without hurting page speed (<em>Core Web Vitals</em>), and delivering a
        resource-efficient <em>multi-tenant</em> communication layer ready to scale across thousands of domains.
      </p>
      <p>
        Unlike bloated legacy comment plugins that inject hundreds of kilobytes of tracking scripts and heavy database calls,
        <strong>komen.web.id</strong> runs via an isolated <em>iframe</em> loader under <strong>4 KB (gzip)</strong>.
        This protects reader privacy, preserves partner SEO scores, and gives site owners instant one-click moderation.
      </p>

      <div class="stat-strip" aria-label="Platform capability highlights">
        <div class="stat-pill">
          <strong>&lt; 4 KB</strong>
          <span>Isolated loader (gzip)</span>
        </div>
        <div class="stat-pill">
          <strong>15+ Years</strong>
          <span>Web engineering track record</span>
        </div>
        <div class="stat-pill">
          <strong>Edge-Native</strong>
          <span>Cross-domain scalability</span>
        </div>
        <div class="stat-pill">
          <strong>Zero Trackers</strong>
          <span>Partner privacy preserved</span>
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
          <div class="bio-links" aria-label="Professional profile links">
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
        <strong>komen.web.id</strong> is designed, engineered, and led end-to-end by <strong>Andreas Wikan</strong> —
        a senior web engineer with over <strong>15 years of experience building data-driven web systems</strong>,
        dataset governance, and cross-sector digital products for domestic audiences as well as international clients (including North America).
      </p>

      <div class="pillar-grid">
        <section class="pillar">
          <h3>Cross-Industry Execution</h3>
          <p>
            Since the early 2000s, architected and operated high-traffic production applications across e-commerce platforms,
            digital media publishing, demographic community databases, and cross-border remote web systems with strict data governance.
          </p>
        </section>

        <section class="pillar">
          <h3>Data Architecture, SQL &amp; UX Speed</h3>
          <p>
            Deep full-stack and database engineering expertise (HTML, JavaScript, PHP, SQL/MySQL, data modeling,
            classification, and performance tuning) keeping comment threads fast, structured, and free from heavy client dependencies.
          </p>
        </section>

        <section class="pillar">
          <h3>Accounting Roots &amp; Capital Efficiency</h3>
          <p>
            Backed by an Accounting degree alongside financial project management and operational auditing.
            Combining engineering rigor with financial discipline produces low-burn, capital-efficient unit economics at scale.
          </p>
        </section>

        <section class="pillar">
          <h3>Technical SEO &amp; Product-Led Growth</h3>
          <p>
            Proven organic growth driven by data segmentation, content taxonomy, and search engine optimization.
            Every widget installation generates organic network effects across the publisher directory and top-article rankings.
          </p>
        </section>
      </div>
    </article>

    <div class="trust-dual-grid">
      <article class="doc-card">
        <h2>User &amp; Publisher Trust Commitment</h2>
        <ul class="doc-list">
          <li><strong>Isolated Privacy:</strong> No cross-site ad trackers injected into publisher pages and no forced reader signups.</li>
          <li><strong>Data Integrity &amp; Auditability:</strong> Every new domain stays private by default and appears in the public directory only when verified owners opt in via <a href="/kelola">/kelola</a>.</li>
          <li><strong>Anti-Spam &amp; Security:</strong> Protected by <em>Turnstile</em> anti-bot verification, rate limiting, and instant moderation controls.</li>
          <li><strong>Real Human Accountability:</strong> Support requests, comment removals, and DMCA notices are handled directly via <a href="/kontak">/kontak</a> or <a href="mailto:admin@komen.web.id">admin@komen.web.id</a>.</li>
        </ul>
      </article>

      <article class="doc-card">
        <h2>Governance &amp; Investor-Grade Scale</h2>
        <ul class="doc-list">
          <li><strong>Healthy Unit Economics:</strong> Small-footprint edge infrastructure keeps hosting costs low as active tenant domains grow into the thousands.</li>
          <li><strong>High-Quality Structured Data:</strong> Consistent categorization, segmentation, and periodic dataset audits keep content ecosystems clean.</li>
          <li><strong>Zero-Friction PLG Adoption:</strong> Two lines of HTML enable effortless product-led growth across developers, bloggers, and small businesses.</li>
          <li><strong>Clear Legal Transparency:</strong> Operations are documented openly under our <a href="/privasi">Privacy Policy</a>, <a href="/ketentuan">Terms of Service</a>, and <a href="/disclaimer">Disclaimer</a>.</li>
        </ul>
      </article>
    </div>
  `;
}

function renderContactInfoEn(): string {
  return `
    <div class="contact-grid">
      <article class="doc-card">
        <h2>Official Contact Details</h2>
        <p>
          The <strong>komen.web.id</strong> team is ready to assist with widget installation questions, technical issues,
          publisher partnerships, and content or copyright reports.
        </p>
        <ul class="contact-meta-list">
          <li>
            <strong>Maintainer / Lead Architect</strong>
            <span>Andreas Wikan (komen.web.id)</span>
          </li>
          <li>
            <strong>Official Email</strong>
            <span><a href="mailto:admin@komen.web.id">admin@komen.web.id</a></span>
          </li>
          <li>
            <strong>Operating Base</strong>
            <span>Indonesia (Global Web Service)</span>
          </li>
          <li>
            <strong>Hours &amp; Response Time</strong>
            <span>Monday&ndash;Friday, 09:00&ndash;17:00 WIB (UTC+07:00 Jakarta &bull; typical reply in 1&ndash;2 business days)</span>
          </li>
          <li>
            <strong>Self-Service Domain Moderation</strong>
            <span>Use <a href="/kelola">Manage Comments</a> to approve comments or verify ownership of your site.</span>
          </li>
        </ul>
      </article>

      <article class="doc-card">
        <h2>Topics You Can Send Us</h2>
        <ul class="doc-list">
          <li>Help installing the widget snippet on Blogger, WordPress, static HTML, or modern JS frameworks.</li>
          <li>Comment removal requests, broken link reports, or copyright / DMCA takedown notices.</li>
          <li>Feature suggestions, bug reports, and accessibility improvements.</li>
          <li>Questions about our <a href="/privasi">Privacy Policy</a> and <a href="/ketentuan">Terms of Service</a>.</li>
        </ul>
        <p style="margin-bottom:0;color:var(--muted);font-size:16px;">
          Tip: If you want a private reply, include your active email address in the optional contact field below, or email <a href="mailto:admin@komen.web.id">admin@komen.web.id</a> directly.
        </p>
      </article>
    </div>
  `;
}

function renderPrivacyBody(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Terakhir diperbarui: 25 Desember 2026</p>
      <p>
        Kebijakan Privasi ini menjelaskan bagaimana <strong>komen.web.id</strong> (dikelola oleh Andreas Wikan)
        mengumpulkan, menggunakan, dan melindungi informasi ketika Anda mengunjungi situs utama kami atau berinteraksi
        dengan layanan komentar kami.
      </p>

      <h2>1. Informasi yang Kami Proses</h2>
      <ul class="doc-list">
        <li><strong>Data Komentar &amp; Pesan Kontak:</strong> Saat pembaca menulis komentar atau mengirim pesan melalui halaman <a href="/kontak">Kontak</a>, kami menyimpan nama tampilan, isi pesan, serta informasi kontak opsional (seperti email, WhatsApp, atau akun media sosial) bila pengirim bersedia mencantumkannya.</li>
        <li><strong>Telemetri Teknis Pseudonim (UU PDP No. 27/2022):</strong> Untuk statistik perangkat agregat, pencegahan spam, dan keandalan layanan, kami memproses data pseudonim yang telah diminimalkan: (a) <strong>ringkasan jaringan satu-arah</strong> (<code>network_hash</code>, 8 byte hasil <em>HMAC-SHA256</em> dengan <em>salt</em> rahasia server atas awalan alamat IP <code>/24</code> IPv4 atau <code>/64</code> IPv6 untuk semua negara — alamat IP mentah <strong>tidak pernah disimpan</strong> di basis data), (b) <strong>kota &amp; kode negara</strong> dari tepi jaringan Cloudflare, (c) <strong>indikator jaringan seluler</strong> (flag biner tanpa menyimpan nomor ASN mentah), serta (d) <strong>lebar layar perangkat</strong> (<code>screen_w</code>) yang dikirim browser atau dikelompokkan ke rentang ukuran layar.</li>
        <li><strong>Statistik Pengambilan Kode (Agregat Harian):</strong> Saat pemilik situs membuka halaman panduan/demo kode, menekan tombol salin/unduh snippet, atau menyetujui komentar di <a href="/kelola">/kelola</a>, sistem mencatat penghitung agregat harian tanpa menyimpan string <em>User-Agent</em> lengkap maupun cookie pelacak lintas situs.</li>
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

function renderPrivacyBodyEn(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Last updated: December 25, 2026</p>
      <p>
        This Privacy Policy explains how <strong>komen.web.id</strong> (operated by Andreas Wikan)
        collects, processes, and safeguards information when you visit our main website or interact with our commenting service.
      </p>

      <h2>1. Information We Process</h2>
      <ul class="doc-list">
        <li><strong>Comment &amp; Contact Submissions:</strong> When readers post a comment or message via our <a href="/kontak">Contact</a> page, we store the display name, message content, and optional private contact details (such as email, WhatsApp, or social handle) if provided.</li>
        <li><strong>Pseudonymous Technical Telemetry (Indonesia PDP Law No. 27/2022):</strong> For aggregate device insights, anti-spam defense, and reliability, we process minimized pseudonymous data: (a) a <strong>one-way network digest</strong> (<code>network_hash</code>, truncated 8-byte <em>HMAC-SHA256</em> with a server-side secret salt over the <code>/24</code> IPv4 or <code>/64</code> IPv6 prefix across all countries — raw IP addresses are <strong>never stored</strong> in the database), (b) <strong>city &amp; country code</strong> from Cloudflare&apos;s edge, (c) a <strong>mobile-carrier flag</strong> (boolean without storing raw ASN numbers), and (d) <strong>screen width</strong> (<code>screen_w</code>) or bucketed screen-size range.</li>
        <li><strong>Daily Aggregate Widget Counters:</strong> Opening the widget demo/code generator, copying/downloading a snippet, or approving comments in <a href="/kelola">/kelola</a> increments daily aggregate counters without storing full <em>User-Agent</em> strings or cross-site tracking cookies.</li>
        <li><strong>Like (Heart) Votes:</strong> To prevent duplicate votes without login accounts, the system creates a one-way cryptographic hash without exposing raw IP addresses publicly.</li>
      </ul>

      <h2>2. Cookies &amp; Third-Party Advertising (Google AdSense)</h2>
      <p>
        To keep <strong>komen.web.id</strong> free for site owners and readers, public pages on our main domain
        may display ads via <strong>Google AdSense</strong> (<code class="inline">${ADSENSE_PUBLISHER_ID}</code>):
      </p>
      <ul class="doc-list">
        <li><strong>Essential Session Cookies:</strong> We set essential <em>HttpOnly</em> session cookies only when a site owner signs in to moderate comments (<a href="/kelola">/kelola</a> or admin panels).</li>
        <li><strong>Google &amp; Third-Party Ad Cookies:</strong> Third-party vendors, including <strong>Google</strong>, use cookies (including Google/DART ad cookies) to serve ads based on a user&apos;s prior visits to this site or other websites.</li>
        <li><strong>Ad Personalization Opt-Out:</strong> Users may opt out of personalized advertising anytime via <a href="https://adssettings.google.com" target="_blank" rel="nofollow noopener noreferrer">Google Ads Settings (adssettings.google.com)</a> or opt out of third-party vendor cookies at <a href="https://www.aboutads.info/choices/" target="_blank" rel="nofollow noopener noreferrer">www.aboutads.info</a>.</li>
      </ul>

      <h2>3. Anti-Bot Protection (Cloudflare Turnstile)</h2>
      <p>
        To block automated comment spam, the comment form on <strong>komen.web.id</strong> may use
        <em>Cloudflare Turnstile</em> verification inside the isolated comment <em>iframe</em> without injecting ad trackers into publisher sites.
      </p>

      <h2>4. Data Storage on Publisher Websites</h2>
      <p>
        Site owners who embed our widget are responsible for moderating comments on their domains via <a href="/kelola">/kelola</a>.
        New domains stay private by default and are not listed in the <a href="/pengguna">/pengguna</a> directory without approval.
      </p>

      <h2>5. User Rights &amp; Data Removal</h2>
      <p>
        You may request correction or deletion of any comment or contact details you submitted.
        Please reach out via our <a href="/kontak">Contact page</a> or email <a href="mailto:admin@komen.web.id">admin@komen.web.id</a>
        with the page URL and sender name.
      </p>
    </article>
  `;
}

function renderTermsBodyEn(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Last updated: December 22, 2026</p>
      <p>
        By accessing <strong>komen.web.id</strong> or embedding our comment widget snippet on your website,
        you acknowledge that you have read and agreed to the following Terms of Service.
      </p>

      <h2>1. Scope of Service</h2>
      <p>
        <strong>komen.web.id</strong> provides a lightweight HTML/JavaScript commenting widget and domain moderation dashboard.
        Core features are offered free of charge without mandatory subscriptions or reader accounts.
      </p>

      <h2>2. Acceptable Use &amp; Content Rules</h2>
      <p>Both site owners and commenters are strictly prohibited from using this service to:</p>
      <ul class="doc-list">
        <li>Send automated spam, unauthorized bulk promotions, phishing links, or malware.</li>
        <li>Publish or promote hate speech, harassment, violent threats, explicit content, illegal gambling, or fraud.</li>
        <li>Infringe copyrights, trademarks, personal privacy (<em>doxxing</em>), or applicable laws.</li>
        <li>Attempt unauthorized access, abuse API endpoints, or spoof domain ownership.</li>
      </ul>

      <h2>3. Publisher Responsibility</h2>
      <p>
        Every website owner embedding the <strong>komen.web.id</strong> snippet is solely responsible for moderating comments on their own pages
        and ensuring their site complies with applicable laws.
      </p>

      <h2>4. Site Directory &amp; Top 100 Lists</h2>
      <p>
        Inclusion on <a href="/pengguna">/pengguna</a>, <a href="/trending-topics-100-indonesia">Trending 100 Indonesia</a>,
        and <a href="/trending-topics-100-english">Trending 100 English</a> is curated automatically based on public listing approval.
        We reserve the right to delist or disable any domain violating these terms without prior notice.
      </p>

      <h2>5. Availability &amp; Limitation of Liability</h2>
      <p>
        The service is provided <em>&quot;as-is&quot;</em> and <em>&quot;as-available&quot;</em>.
        While we strive for high availability, operators are not liable for direct or indirect damages arising from third-party network outages,
        unexpected data loss, or user-submitted comments.
      </p>

      <h2>6. Updates to These Terms</h2>
      <p>
        We may update these Terms of Service from time to time as the platform evolves.
        The latest revision date is displayed at the top of this page. Questions can be sent via our <a href="/kontak">Contact page</a>.
      </p>
    </article>
  `;
}

function renderDisclaimerBodyEn(): string {
  return `
    <article class="doc-card">
      <p class="updated-badge">Last updated: December 22, 2026</p>

      <h2>1. User-Generated Content (UGC) Disclaimer</h2>
      <p>
        All reader comments submitted through the widget and comment excerpts displayed on
        <a href="/trending-topics-100-indonesia">Top 100 Indonesia</a> and
        <a href="/trending-topics-100-english">Top 100 English</a> represent the opinions and responsibility of each respective author and host site.
        They do not represent the official views or endorsement of <strong>komen.web.id</strong> or its maintainers.
      </p>

      <h2>2. External Links &amp; Site Directory</h2>
      <p>
        This website links to third-party domains in our directory (<a href="/pengguna">/pengguna</a>)
        and trending article lists with <code class="inline">rel=&quot;nofollow ugc noreferrer&quot;</code> attributes.
        We have no control over the content, security, accuracy, or privacy practices of external sites.
      </p>

      <h2>3. Technical Guides &amp; Integration Docs</h2>
      <p>
        Installation snippets, CMS integration notes, and performance benchmarks shown on <strong>komen.web.id</strong>
        are provided for general reference. Publishers should test compatibility in their own environment before production rollout.
      </p>

      <h2>4. Abuse Reports &amp; Takedown Requests (DMCA)</h2>
      <p>
        We respect intellectual property rights and individual privacy.
        If you spot a link, comment excerpt, or material on the <strong>komen.web.id</strong> network that infringes copyright or applicable law,
        please report it via our <a href="/kontak">Contact page</a> or email <a href="mailto:admin@komen.web.id">admin@komen.web.id</a> for prompt review.
      </p>
    </article>
  `;
}

export function getTrustPageHTML(slug: TrustPageSlug, origin: string): string {
  const meta = TRUST_PAGE_META[slug];
  const safeOrigin = sanitizeOrigin(origin);
  const canonical = `${safeOrigin}${meta.path}`;

  let bodyHtml = '';
  if (slug === 'tentang') {
    bodyHtml = `<div data-lang-view="id">${renderAboutBody()}</div><div data-lang-view="en" hidden>${renderAboutBodyEn()}</div>`;
  } else if (slug === 'kontak') {
    const idHtml = renderContactBody(safeOrigin);
    const idSplitIdx = idHtml.indexOf('<section class="doc-card" id="formulir-kontak"');
    const idTopOnly = idSplitIdx >= 0 ? idHtml.slice(0, idSplitIdx) : idHtml;
    const sharedForm = idSplitIdx >= 0 ? idHtml.slice(idSplitIdx) : '';
    bodyHtml = `<div data-lang-view="id">${idTopOnly}</div><div data-lang-view="en" hidden>${renderContactInfoEn()}</div>${sharedForm}`;
  } else if (slug === 'privasi') {
    bodyHtml = `<div data-lang-view="id">${renderPrivacyBody()}</div><div data-lang-view="en" hidden>${renderPrivacyBodyEn()}</div>`;
  } else if (slug === 'ketentuan') {
    bodyHtml = `<div data-lang-view="id">${renderTermsBody()}</div><div data-lang-view="en" hidden>${renderTermsBodyEn()}</div>`;
  } else if (slug === 'ide-kreatif') {
    bodyHtml = `<div data-lang-view="id">${renderCreativeIdeasBodyId(safeOrigin)}</div><div data-lang-view="en" hidden>${renderCreativeIdeasBodyEn(safeOrigin)}</div>`;
  } else {
    bodyHtml = `<div data-lang-view="id">${renderDisclaimerBody()}</div><div data-lang-view="en" hidden>${renderDisclaimerBodyEn()}</div>`;
  }

  const trustSeoHead = buildStandardSeoMetaAndJsonLd({
    lang: 'id',
    title: meta.title,
    description: meta.description,
    canonicalUrl: canonical,
    idUrl: canonical,
    xDefaultUrl: canonical,
    breadcrumbs: [
      { name: 'Beranda', url: `${safeOrigin}/` },
      { name: meta.h1, url: canonical },
    ],
    faqs: [
      {
        question: 'Apakah widget komentar komen.web.id benar-benar gratis?',
        answer: 'Ya, widget komentar komen.web.id gratis selamanya tanpa iklan di dalam utas komentar dan tanpa kewajiban login pembaca.',
      },
      {
        question: 'Bagaimana cara menghubungi pengelola atau melaporkan pelanggaran?',
        answer: `Gunakan halaman kontak resmi di ${safeOrigin}/kontak untuk laporan teknis, moderasi domain, atau permintaan penghapusan konten.`,
      },
    ],
  });

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${meta.title}</title>
  <meta name="description" content="${meta.description}" />
${FAVICON_HEAD_TAGS}
  ${trustSeoHead}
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
    ${slug === 'ide-kreatif' ? CREATIVE_IDEAS_CSS : ''}
    ${SITE_LANG_TOGGLE_CSS}
    ${SHARED_FOOTER_CSS}
    @media (max-width: 960px) {
      .stat-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .pillar-grid, .trust-dual-grid, .contact-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 720px) {
      .wrap { width: min(1320px, calc(100% - 24px)); }
      .nav {
        flex-wrap: nowrap;
        min-height: 50px;
        padding: 7px 0;
        gap: 8px;
      }
      .top-nav {
        flex-wrap: nowrap;
        gap: 6px;
        min-width: 0;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;
      }
      .top-nav::-webkit-scrollbar { display: none; }
      .top-link {
        font-size: 13px;
        padding: 5px 7px;
        white-space: nowrap;
        flex-shrink: 0;
      }
      body { font-size: 17px; }
      main { padding: 26px 0 48px; }
      .doc-card { padding: 22px 18px; border-radius: 14px; }
      .stat-strip { grid-template-columns: 1fr; }
    }
    ${STANDARD_HEADER_SUBBAR_CSS}
  </style>
</head>
<body>
  ${renderStandardHeaderHTML({
    lang: 'id',
    manageI18nAttr: 'data-t-i18n="navManage"',
    langToggleHtml: getSiteLangToggleHTML(),
  })}
  ${renderStandardSubbarHTML(
    [
      { label: 'Beranda', href: '/' },
      { label: 'Trending 100', href: '/trending-topics-100-indonesia', i18nAttr: 'data-t-i18n="navTrending"' },
      { label: 'Direktori', href: '/pengguna', i18nAttr: 'data-t-i18n="navDir"' },
      { label: 'Forum Aspirasi', href: '/forum-mikro/' },
      { label: 'Ambil Kode', href: '/ambil-kode-widget.html' },
    ],
    'Navigasi informasi situs',
  )}

  <main class="wrap">
    <section class="page-head">
      <h1 data-t-i18n="h1">${meta.h1}</h1>
      <p class="lead" data-t-i18n="lead">${meta.lead}</p>
    </section>

    ${bodyHtml}
  </main>

  ${renderSharedFooterHTML(safeOrigin, 'id')}

  ${getSiteI18nScript()}
  <script>
    (function () {
      var TRUST_I18N = {
        id: ${JSON.stringify({
          docTitle: meta.title,
          h1: meta.h1,
          lead: meta.lead,
          navTrending: 'Trending 100',
          navDir: 'Direktori',
          navManage: 'Kelola Komentar',
          contactFormH2: 'Kirim Pesan Melalui Formulir Kontak KOMEN',
          contactFormDesc: 'Formulir kontak di bawah ini menggunakan langsung widget komentar komen.web.id. Setiap pesan masuk akan diperiksa oleh pengelola sebelum ditayangkan atau ditindaklanjuti secara langsung.',
        })},
        en: ${JSON.stringify({
          docTitle: meta.titleEn,
          h1: meta.h1En,
          lead: meta.leadEn,
          navTrending: 'Trending 100',
          navDir: 'Directory',
          navManage: 'Manage Comments',
          contactFormH2: 'Send a Message via KOMEN Contact Form',
          contactFormDesc: 'The contact box below runs directly on the komen.web.id comment widget. Every incoming message is reviewed by our team before publishing or replying.',
        })}
      };

      window.__komenApplyPageLang = function (lang) {
        var next = lang === 'en' ? 'en' : 'id';
        var dict = TRUST_I18N[next];
        document.title = dict.docTitle;
        var nodes = document.querySelectorAll('[data-t-i18n]');
        for (var i = 0; i < nodes.length; i++) {
          var k = nodes[i].getAttribute('data-t-i18n');
          if (k && Object.prototype.hasOwnProperty.call(dict, k)) {
            nodes[i].textContent = dict[k];
          }
        }
        var threadEl = document.getElementById('komen-thread');
        if (threadEl) {
          threadEl.setAttribute('data-lang', next);
          var iframe = document.querySelector('#formulir-kontak iframe');
          if (iframe && iframe.src) {
            try {
              var u = new URL(iframe.src);
              if (u.searchParams.get('lang') !== next) {
                u.searchParams.set('lang', next);
                iframe.src = u.toString();
              }
            } catch (e) {}
          }
        }
      };
      window.__komenApplyPageLang(window.__komenGetSiteLang ? window.__komenGetSiteLang() : 'id');
    })();
  </script>
</body>
</html>`;
}

export function getRobotsTxt(origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  return `User-agent: *
Allow: /
Allow: /favicon.ico
Allow: /favicon-48x48.png
Allow: /favicon-96x96.png
Allow: /apple-touch-icon.png
Disallow: /kelola
Disallow: /api/

Sitemap: ${safeOrigin}/sitemap.xml
`;
}

export function getSitemapXml(origin: string): string {
  const safeOrigin = sanitizeOrigin(origin);
  const paths = [
    '/',
    '/ambil-kode-widget.html',
    '/demo-widget.html',
    '/trending-topics-100-indonesia',
    '/trending-topics-100-english',
    '/pengguna',
    '/tentang',
    '/kontak',
    '/privasi',
    '/ketentuan',
    '/disclaimer',
    '/ide-kreatif',
    '/ide-kreatif/diary-kalender',
    '/creative-ideas/calendar-diary',
    ...getSubdirSitemapPaths(),
    ...getMicroForumSitemapPaths(),
    ...getMenfessSitemapPaths(),
    ...getCommunitySitemapPaths(),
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
