**Perubahan yang sudah diterapkan hanya dua: 5 kolom baru di `comments` dan satu tabel `visitor_events`. Proposal normalisasi (page_id, events_daily, BLOB) belum dijalankan sama sekali.**

## SEBELUM — 6 tabel, 3 index

```sql
CREATE TABLE comments (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  domain       TEXT NOT NULL,
  page_slug    TEXT NOT NULL,
  parent_id    INTEGER DEFAULT NULL,
  author_name  TEXT NOT NULL,
  author_email TEXT DEFAULT '',
  content      TEXT NOT NULL,
  is_admin     INTEGER DEFAULT 0,
  status       TEXT DEFAULT 'pending',
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
  likes_count  INTEGER DEFAULT 0
);

CREATE TABLE comment_likes (
  comment_id INTEGER NOT NULL,
  voter_hash TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (comment_id, voter_hash),
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE TABLE domains (
  domain TEXT PRIMARY KEY,
  label TEXT DEFAULT '',
  default_lang TEXT DEFAULT 'auto',
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  verify_code TEXT DEFAULT '',
  is_verified INTEGER DEFAULT 0,
  verified_at DATETIME DEFAULT NULL
);

CREATE TABLE owner_sessions (
  token_hash TEXT PRIMARY KEY,
  domain     TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL
);

CREATE TABLE push_subscriptions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  domain TEXT NOT NULL,
  endpoint TEXT NOT NULL UNIQUE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- index
CREATE INDEX idx_domain_slug_status   ON comments(domain, page_slug, status);
CREATE INDEX idx_owner_sessions_domain ON owner_sessions(domain);
CREATE INDEX idx_push_subs_domain      ON push_subscriptions(domain);
```

## SETELAH — 7 tabel, 5 index

```sql
-- comments: 11 kolom lama tidak berubah, ditambah 5 kolom telemetri
ALTER TABLE comments ADD COLUMN country_code TEXT;    -- 'ID'
ALTER TABLE comments ADD COLUMN city         TEXT;    -- 'Depok'
ALTER TABLE comments ADD COLUMN network_hash TEXT;    -- 16 hex HMAC
ALTER TABLE comments ADD COLUMN is_mobile    INTEGER; -- 1 = operator seluler
ALTER TABLE comments ADD COLUMN screen_w     INTEGER; -- screen.width

-- tabel baru untuk aktivitas webmaster
CREATE TABLE visitor_events (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  domain       TEXT,
  page_slug    TEXT,
  context      TEXT,        -- 'widget_install' | 'approve'
  country_code TEXT,
  city         TEXT,
  network_hash TEXT,
  is_mobile    INTEGER,
  screen_w     INTEGER,
  viewport_w   INTEGER,
  created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- index baru
CREATE INDEX idx_comments_net ON comments(network_hash);
CREATE INDEX idx_events_net   ON visitor_events(network_hash, context);
```

## Ringkasan diff

- `comments`: 11 → 16 kolom, semuanya `NULL`-able (komentar lama tidak terpengaruh)
- Tabel: 6 → 7 (`visitor_events` ditambahkan, isi 0 baris)
- Index: 3 → 5
- Tabel lain (`comment_likes`, `domains`, `owner_sessions`, `push_subscriptions`, `settings`) tidak tersentuh
- `_cf_KV` adalah tabel internal D1, bukan milik aplikasi

**Satu koreksi dari saya:** di proposal sebelumnya saya menyarankan membuat tabel `domains` baru — ternyata **sudah ada** dan sudah berfungsi sebagai tabel dimensi domain (`domain TEXT PRIMARY KEY`, plus `label`, `default_lang`, `is_active`, `verify_code`, `is_verified`). Jadi kalau normalisasi dijalankan nanti, `comments.domain` cukup jadi foreign key ke tabel itu, bukan tabel baru.

Saya sedang mempertimbangkan melanjutkan ke tahap berikutnya — hapus `page_slug` dari `visitor_events` yang masih kosong, lalu ubah `network_hash` jadi BLOB 8 byte?





data apa saja yang sudah disediakan cloudflare?

Data yang sudah disediakan Cloudflare per request

Kategori	Field	Contoh nyata dari log Anda
Lokasi	cf.country	ID
Lokasi	cf.city	Depok
Lokasi	cf.region / regionCode	West Java / JB
Lokasi	cf.postalCode	42271
Lokasi	cf.latitude / longitude	-6.344 / 106.0289
Lokasi	cf.timezone / continent	Asia/Jakarta / AS
Lokasi	cf.isEUCountry	false
Jaringan	cf-connecting-ip / x-real-ip	2400:9800:6036:13e7:14f:35fc:ef9e:516f
Jaringan	cf.asn	139994
Jaringan	cf.asOrganization	PT XLSMART Telecom Sejahtera Tbk
Jaringan	cf.colo	SIN
Jaringan	cf.clientTcpRtt / clientQuicRtt	19 / 0
Perangkat	user-agent	Chrome 156 · Android 10 · Mobile
Perangkat	sec-ch-ua-platform	"Android"
Perangkat	sec-ch-ua-mobile	?1
Perangkat	accept-language	en-US,en;q=0.9,id;q=0.8
Perilaku	path / url / method	/api/comments · POST
Perilaku	referer	komen.web.id/embed?domain=…&slug=/kontak
Perilaku	response.status	201
Perilaku	wallTimeMs / cpuTimeMs	18 / 18
Teknis	cf-ray / requestId / traceId	a6f3f4d45b91ad69
Teknis	cf.tlsVersion / tlsCipher	TLSv1.3 / AEAD-AES128-GCM-SHA256
Teknis	cf.tlsClientExtensionsSha1	fingerprint TLS (pengganti cookie)
Teknis	cf.verifiedBotCategory	(kosong = bukan bot terverifikasi)


Yang tidak disediakan Cloudflare (harus dari kode Anda sendiri):

Lebar layar — tidak ada di request.cf, tidak ada di header. Client Hints Sec-CH-Viewport-Width sudah dihapus Chrome. Wajib dari JS (screen.width).
Merek/tipe gadget — sec-ch-ua-model hanya dikirim kalau situs meminta lewat header Accept-CH, dan Chrome mereduksi UA jadi Android 10; K. Yang pasti hanya OS + browser + flag mobile.
Identitas orang — nama, email, sesi, login. Hanya ada jika form/aplikasi Anda yang mencatat.
Perilaku di dalam halaman — klik, scroll, durasi baca. Butuh instrumentasi sendiri.
Beberapa field bersifat kondisional, tidak selalu muncul: metroCode hanya untuk IP Amerika, cookie hanya jika situs Anda men-set cookie, botManagement (skor bot, JA3/JA4) hanya jika fitur Bot Management aktif di akun — di log Anda field itu tidak ada, hanya verifiedBotCategory yang kosong.

Implikasi untuk rencana Anda: dari 5 data yang Anda anggap penting, 4 sudah gratis dari Cloudflare — kota (cf.city), kode negara (cf.country), sidik jaringan (turunan cf-connecting-ip, tinggal di-hash), dan flag seluler (turunan cf.asn). Hanya lebar layar yang benar-benar butuh JS tambahan. Artinya patch Worker Anda cukup: baca request.cf, hash IP, ambil body.screen_w — tidak perlu menambah request atau library.

Perlu diingat log Observability hanya disimpan beberapa hari, jadi kolom di D1 yang baru saya buat itu memang jalur yang benar untuk data permanen.

## Spesifikasi teknis — Telemetri Pengunjung `komen.web.id`

**1. Tujuan**

Merekam atribut kontekstual setiap komentar guest dan setiap aktivitas webmaster, agar pemilik situs dapat menganalisis pola spasial (kota/negara) dan pola jaringan (apakah satu jaringan dipakai lebih dari satu guest), tanpa menyimpan pengenal langsung.

**2. Non-goals (dinyatakan eksplisit)**

- Tidak menyimpan IP mentah, dalam bentuk apa pun, termasuk di log aplikasi.
- Tidak menyimpan string `User-Agent` lengkap maupun terparse.
- Tidak menyimpan ASN sebagai nilai tersimpan (hanya flag turunannya).
- Tidak melakukan identifikasi orang (nama/email sudah ada di form, bukan bagian telemetri).
- Tidak melakukan cross-site tracking atau penetapan cookie telemetri.

**3. Model data (sudah diterapkan di `komen-db`)**

```sql
-- comments: atribut telemetri per komentar
country_code TEXT      -- ISO 3166-1 alpha-2, dari cf.country
city         TEXT      -- dari cf.city
network_hash TEXT      -- pseudonim jaringan, 16 hex
is_mobile    INTEGER   -- 1 = operator seluler (CGNAT), 0 = fixed
screen_w     INTEGER   -- screen.width (CSS px), dari klien

-- visitor_events: aktivitas webmaster, bukan komentar
id, domain, page_slug, context, country_code, city,
network_hash, is_mobile, screen_w, viewport_w, created_at
```

`context` ∈ {`widget_install`, `approve`}. Index: `idx_comments_net(network_hash)`, `idx_events_net(network_hash, context)`.

**4. Titik penangkapan (3 konteks terpisah)**

| Konteks | Trigger | Tujuan tabel |
|---|---|---|
| `comment` | `POST /api/comments` sukses (201) | `comments` |
| `widget_install` | halaman pemasangan widget dimuat | `visitor_events` |
| `approve` | `/kelola` dimuat | `visitor_events` |

Pemisahan ini wajib agar lebar layar webmaster tidak mencemari distribusi lebar layar guest.

**5. Aturan derivasi**

```js
// network_hash: HMAC-SHA256(salt, prefix), 8 byte pertama → 16 hex
// IPv6 → /64 (4 grup pertama)   |   IPv4 → /24 (3 oktet pertama)
// salt: secret Worker NETWORK_SALT, tidak pernah keluar dari Worker

// is_mobile: keanggotaan ASN pada daftar operator seluler ID
// {139994, 23693, 4761, 4764, 24203, 17974} → 1, selain itu 0
```

Sifat wajib: **one-way** (tidak dapat direkonstruksi menjadi IP), **deterministik** (prefix sama → hash sama, agar dapat di-`GROUP BY`), **salted** (mencegah rainbow table atas ruang IPv4 /24).

**6. Kontrak klien → server**

Body `POST` komentar dan beacon `visitor_events` wajib menyertakan:

```json
{ "screen_w": 412, "viewport_w": 393 }
```

`screen_w` = `screen.width`, `viewport_w` = `window.innerWidth`. Keduanya integer, nullable — server tidak boleh menolak request bila kosong (adblock/privacy mode).

**7. Kebutuhan analitik**

- **A1 — Ko-okupansi jaringan:** `GROUP BY network_hash HAVING COUNT(DISTINCT author_email) > 1`, difilter `is_mobile = 0`. Ini metrik utama; filter seluler wajib karena CGNAT membuat hasil tanpa filter tidak bermakna.
- **A2 — Distribusi kota/negara:** `GROUP BY country_code, city`.
- **A3 — Kelas perangkat:** bucket `screen_w` (mis. <480, 480–767, 768–1023, ≥1024) per konteks.
- **A4 — Perbandingan webmaster vs guest:** `screen_w` di `visitor_events` (context `approve`/`widget_install`) dibanding `comments`.

**8. Privasi & retensi**

`network_hash` + `city` = data pribadi pseudonim (UU PDP 27/2022 Pasal 16; GDPR Recital 26 untuk pengunjung EU — tersedia flag `cf.isEUCountry`). Kewajiban: dicantumkan di kebijakan privasi widget, retensi D1 permanen sampai dihapus manual, salt dirotasi hanya dengan konsekuensi hash lama tidak dapat dibandingkan.

**9. Kriteria penerimaan**

1. Tidak ada kolom/tabel yang menyimpan IP, UA, atau ASN.
2. Komentar baru terisi 5 kolom telemetri; komentar lama boleh `NULL`.
3. Dua komentar dari jaringan fixed yang sama menghasilkan `network_hash` identik; dari jaringan berbeda menghasilkan hash berbeda.
4. `screen_w` guest dan webmaster tidak pernah tercampur dalam satu agregat.
5. A1 mengembalikan 0 baris untuk data historis (belum ada telemetri) dan tidak error.

**10. Gap yang masih terbuka**

- Patch Worker belum ada — butuh source `komen-engine`.
- Secret `NETWORK_SALT` belum dibuat.
- `viewport_w` belum ada di tabel `comments` (hanya di `visitor_events`) — perlu keputusan apakah guest juga perlu.

Mau saya lanjut ke implementasi: buat `NETWORK_SALT`, lalu tulis patch Worker lengkap begitu source-nya tersedia?


apakah ada ijin explisit yang dibutuhkan oleh worker / browser untuk meminta data saat user sedang berinteraksi dengan form komentar?

**Tidak ada izin (permission prompt) yang dibutuhkan.** `screen.width`, `window.innerWidth`, `navigator.userAgent`, dan `navigator.language` bukan API yang dijaga izin — browser tidak akan menampilkan dialog apa pun, dan tidak ada entri di Permissions API untuk itu. Semuanya bisa dibaca langsung dari JS tanpa interaksi tambahan.

Yang **tetap** diperlukan, tapi sifatnya teknis (bukan izin pengguna):

- **Secure context (HTTPS)** — wajib untuk Client Hints. `komen.web.id` sudah HTTPS, jadi aman.
- **Opt-in server untuk Client Hints** — `Sec-CH-UA-Model`, `Sec-CH-UA-Platform-Version`, `Sec-CH-Viewport-Width` hanya dikirim browser jika server menyatakan `Accept-CH` (atau `Delegate-CH` bila widget di-embed di domain lain). Ini deklarasi header, bukan dialog. Cloudflare Images memakai pola yang sama: `critical-ch: sec-ch-viewport-width, sec-ch-dpr` + `permissions-policy`.
- **CORS** — karena widget berjalan di domain pihak ketiga (`figxo.com`) lalu POST ke `komen.web.id`, endpoint harus mengembalikan `Access-Control-Allow-Origin` yang sesuai. Tanpa itu browser memblokir, dan itu bukan izin pengguna.
- **`Permissions-Policy`** — kalau header ini dipasang terlalu ketat, ia bisa *memblokir* fitur. Untuk `screen.width` tidak relevan, tapi hati-hati bila nanti memakai `ch-viewport-width`.

Yang **akan** memunculkan prompt — dan Anda tidak butuh satu pun: geolocation presisi, kamera, mikrofon, notifikasi, clipboard, dan Storage Access API. Menariknya, kota dan kode negara **tidak** butuh izin karena Cloudflare sudah menentukannya di edge dari IP, bukan dari `navigator.geolocation`.

Dua catatan praktis:

1. **Kualitas data, bukan izin.** Safari (ITP), Firefox (resistFingerprinting), dan Brave bisa membulatkan atau memalsukan `screen.width`; adblocker bisa memblokir beacon. Karena itu `screen_w` harus nullable dan jangan dipakai sebagai satu-satunya dasar kesimpulan.
2. **Persetujuan hukum ≠ izin browser.** Mengirim `screen.width` tidak menyimpan apa pun di perangkat pengunjung, jadi tidak memicu kewajiban cookie consent. Tapi mengumpulkannya tetap perlu dasar lawful + disclosure di kebijakan privasi (UU PDP 27/2022). Kalau nanti Anda menambah cookie atau `localStorage` untuk telemetri, barulah consent banner relevan.

Kesimpulan untuk desain Anda: cukup kirim `screen_w` dan `viewport_w` di body POST yang sudah ada — nol prompt, nol request tambahan, nol header baru.










buatlah proposal agar D1 nya menjadi sangat efisien, sangat minimalis storagenya namun dapat memberikan data data yang saya inginkan, 



Perbandingan encoding: sekarang vs usulan

Field	Sekarang	Byte	Usulan	Byte
created_at	DATETIME TEXT '2026-12-23 14:42:55'	19	INTEGER unix epoch	5
network_hash	TEXT 16 hex	16	BLOB 8 byte	8
city	TEXT 'Depok'	5	city_id INTEGER → tabel cities	1
domain	TEXT 'figxo.com'	9	domain_id INTEGER	1
page_slug	TEXT '/domain-blueprint'	17	page_id INTEGER	1
status	TEXT 'approved'	8	INTEGER 0/1/2	1
context	TEXT 'widget_install'	14	INTEGER 0/1/2	1
is_mobile	INTEGER kolom sendiri	1	bit di kolom flags	0
country_code	TEXT 'ID'	2	TEXT 'ID' (tetap)	2
screen_w	INTEGER	2	INTEGER (tetap)	2
TOTAL telemetri	—	≈93	—	

## 2. Tabel dimensi (dictionary) — `WITHOUT ROWID`

```sql
CREATE TABLE cities (
  id INTEGER PRIMARY KEY,          -- 1..N, urut abjad
  name TEXT NOT NULL,
  country_code TEXT NOT NULL
) WITHOUT ROWID;

CREATE TABLE pages (
  id INTEGER PRIMARY KEY,
  domain_id INTEGER NOT NULL,
  slug TEXT NOT NULL
) WITHOUT ROWID;
CREATE UNIQUE INDEX ux_pages ON pages(domain_id, slug);

CREATE TABLE domains (id INTEGER PRIMARY KEY, name TEXT NOT NULL) WITHOUT ROWID;
```

`WITHOUT ROWID` menghapus duplikasi rowid + index PK — hemat ~30% pada tabel kecil yang selalu diakses lewat PK. Lookup saat insert pakai `INSERT OR IGNORE` lalu `SELECT id`, atau cache di KV agar tidak query tiap request.

## 3. `visitor_events` diganti agregasi harian

Ini penghematan terbesar: **jangan pernah simpan satu baris per page view.**

```sql
CREATE TABLE events_daily (
  day          INTEGER NOT NULL,   -- YYYYMMDD, 4 byte
  context      INTEGER NOT NULL,   -- 0=widget_install, 1=approve
  page_id      INTEGER NOT NULL,
  city_id      INTEGER NOT NULL,
  network_hash BLOB,
  screen_bucket INTEGER,           -- 0..5, 1 byte
  hits         INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, context, page_id, network_hash, screen_bucket)
) WITHOUT ROWID;
```

Tulis dengan satu upsert:

```sql
INSERT INTO events_daily (day, context, page_id, city_id, network_hash, screen_bucket)
VALUES (?,?,?,?,?,?)
ON CONFLICT(day, context, page_id, network_hash, screen_bucket)
DO UPDATE SET hits = hits + 1;
```

`screen_bucket`: 0 `<360`, 1 `360–479`, 2 `480–767`, 3 `768–1023`, 4 `1024–1439`, 5 `≥1440`. Untuk komentar guest, `screen_w` tetap disimpan **eksak** (2 byte) karena volumenya kecil dan Anda butuh presisi; untuk webmaster cukup bucket.

## 4. Skema `comments` final

```sql
-- kolom yang sudah ada tetap; ganti 5 kolom telemetri menjadi:
ALTER TABLE comments ADD COLUMN city_id INTEGER;
ALTER TABLE comments ADD COLUMN network_hash BLOB;
ALTER TABLE comments ADD COLUMN flags INTEGER;      -- bit0=is_mobile, bit1=screen_dari_klien
ALTER TABLE comments ADD COLUMN screen_w INTEGER;
ALTER TABLE comments ADD COLUMN ts INTEGER;         -- unix epoch, menggantikan created_at
```

`country_code` tidak perlu kolom sendiri — ambil dari `cities.country_code` lewat `city_id`. Hemat 2 byte dan menghilangkan risiko inkonsistensi.

## 5. Index: hanya yang dipakai

Index = storage + biaya tulis. Cukup dua:

```sql
CREATE INDEX idx_comments_net ON comments(network_hash) WHERE network_hash IS NOT NULL;
CREATE INDEX idx_comments_ts  ON comments(ts);
```

Hapus `idx_events_net` — PK `events_daily` sudah mencakup `network_hash` di posisi ke-4, dan query per-network tetap bisa full scan karena tabelnya kecil (ribuan baris).

## 6. View agar query tetap nyaman

```sql
CREATE VIEW v_comments AS
SELECT c.id, d.name AS domain, p.slug, c.author_name, c.content,
       c.ts, datetime(c.ts,'unixepoch') AS waktu,
       ci.name AS city, ci.country_code,
       hex(c.network_hash) AS net,
       (c.flags & 1) AS is_mobile, c.screen_w
FROM comments c
LEFT JOIN cities ci ON ci.id = c.city_id
LEFT JOIN pages  p  ON p.id  = c.page_id
LEFT JOIN domains d ON d.id  = p.domain_id;
```

Query ko-okupansi jaringan tetap satu baris:

```sql
SELECT hex(network_hash) AS net, COUNT(DISTINCT author_email) AS guests
FROM comments WHERE (flags & 1) = 0 AND network_hash IS NOT NULL
GROUP BY network_hash HAVING guests > 1;
```

## 7. Proyeksi ukuran

- **Komentar:** 10.000 baris × ~200 byte (konten + identitas + telemetri 22 B) ≈ **2 MB**
- **`events_daily`:** 365 hari × ~50 kombinasi unik × 40 byte ≈ **730 KB/tahun**
- **Dimensi:** < 10 KB

Total di bawah **3 MB untuk 10.000 komentar + 1 tahun aktivitas**. Tanpa agregasi, 1 tahun page view webmaster (misal 200/hari) = 73.000 baris × ~120 B ≈ 8,8 MB — jadi agregasi memangkas sekitar **90%**.

## 8. Yang sengaja tidak saya usulkan

- **BLOB terpacking** (semua telemetri jadi 12 byte di satu kolom) — paling hemat, tapi `GROUP BY` jaringan jadi mustahil tanpa decode di aplikasi. Mengorbankan justru kemampuan yang Anda butuhkan.
- **Kompresi konten komentar** — 663 byte untuk 6 komentar; teks komentar adalah data inti dan harus tetap bisa dicari (`LIKE`). Tidak sepadan.
- **Partisi per tahun** — D1 belum mendukung; dan pada skala ini tidak relevan.

## 9. Konsekuensi yang harus diterima

Migrasi ini mengubah tipe `created_at` → `ts` dan memindahkan `city`/`domain`/`slug` ke ID. Artinya **kode Worker harus ikut berubah** (insert + semua query baca). Alternatif konservatif: pertahankan `created_at` dan `city` sebagai teks, hanya ubah `network_hash` → BLOB dan `visitor_events` → `events_daily`. Itu sudah memberi ~70% penghematan dengan perubahan kode minimal.

 



apakah dengan kamu bikin kolom page_slug itu tidak redundant , boros storage?





**Ya, benar — `page_slug` sebagai TEXT itu redundan, dan itu kesalahan desain saya di `visitor_events`.** String yang sama diulang di setiap baris, padahal `page_slug` hanya punya sedikit nilai unik.

**Di mana persisnya:**

- `comments.page_slug` — '/domain-blueprint' = 17 byte, diulang untuk setiap komentar di halaman itu
- `visitor_events.page_slug` — tabel yang saya buat tadi, isinya **0 baris**, jadi aman dibuang sekarang
- Ditambah `comments.domain` = 'figxo.com' (9 byte) — pasangan domain+slug ini sebenarnya satu kunci yang sama, disimpan dua kali sebagai teks

**Hitungannya:**

- Sekarang: `domain` 9 B + `page_slug` 17 B = **26 byte/baris**
- Ternormalisasi: `domain_id` 1 B + `page_id` 1 B = **2 byte/baris**
- Hemat 24 byte/baris → 10.000 komentar = **240 KB**; di `events_daily` (18.250 baris/tahun) hemat **≈290 KB**

Total sekitar **500 KB**. Jujur: pada skala Anda itu kecil — bukan alasan utama. Alasan yang lebih kuat adalah **kebenaran data**: kalau suatu saat slug halaman berubah (mis. `/kontak` → `/hubungi`), baris lama tetap menyimpan slug usang dan laporan per-halaman jadi terpecah. Dengan `page_id`, histori tetap konsisten.

**Yang saya usulkan** (sudah ada di proposal sebelumnya): `page_slug` dan `domain` hilang dari tabel fakta, diganti `page_id` yang menunjuk ke `pages(id, domain_id, slug)`. Anda tetap bisa membaca slug lewat view `v_comments`, jadi tidak ada kehilangan kemampuan query.

**Peringkat redundansi nyata di `comments` Anda**, dari terbesar:

1. `content` — tidak bisa dihindari, ini data inti
2. `author_email` — perlu untuk dedup guest, jangan disentuh
3. `author_name` — 5–20 byte, bisa dinormalisasi ke tabel `authors` kalau guest sering berkomentar ulang
4. `page_slug` + `domain` — **26 byte, paling layak dinormalisasi**
5. `status` TEXT 'approved' — 8 byte → INTEGER 1 byte
6. `created_at` TEXT — 19 byte → INTEGER 5 byte

Jadi kalau urutannya berdasarkan "hemat per usaha", `page_slug` memang target pertama yang benar.

 




