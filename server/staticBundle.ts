import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { renderSubdirArticleHTML, renderSubdirHubHTML, SUBDIR_ARTICLES } from './articleSubdirs.ts';
import { renderCommunityHubHTML } from './communityHubPage.ts';
import { renderMenfessHTML } from './menfessPage.ts';
import { renderMicroForumHTML } from './microForumPage.ts';
import { getTrustPageHTML, type TrustPageSlug } from './trustPages.ts';

export interface StaticBundleFile {
  path: string;
  content: string;
}

const CANONICAL_ORIGIN = 'https://komen.web.id';
const STATIC_ORIGIN = 'https://static.komen.web.id';

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC32_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

export function getStaticBundleFiles(): StaticBundleFile[] {
  const files: StaticBundleFile[] = [
    {
      path: 'CNAME',
      content: 'static.komen.web.id\n',
    },
    {
      path: 'robots.txt',
      content: 'User-agent: *\nDisallow: /\n',
    },
    {
      path: 'index.html',
      content:
        '<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Static Assets — komen.web.id</title></head><body style="font-family:system-ui,sans-serif;padding:24px;color:#334155">Static HTML host for <a href="https://komen.web.id/">komen.web.id</a>.</body></html>\n',
    },
    {
      path: 'form-komentar/index.html',
      content: renderSubdirHubHTML('id', CANONICAL_ORIGIN),
    },
    {
      path: 'comment-form/index.html',
      content: renderSubdirHubHTML('en', CANONICAL_ORIGIN),
    },
    {
      path: 'form-komentar/404.html',
      content: renderSubdirArticleHTML('id', '__missing__', CANONICAL_ORIGIN).html,
    },
    {
      path: 'comment-form/404.html',
      content: renderSubdirArticleHTML('en', '__missing__', CANONICAL_ORIGIN).html,
    },
  ];

  for (const article of SUBDIR_ARTICLES) {
    files.push({
      path: `form-komentar/${article.idSlug}.html`,
      content: renderSubdirArticleHTML('id', article.idSlug, CANONICAL_ORIGIN).html,
    });
    files.push({
      path: `comment-form/${article.enSlug}.html`,
      content: renderSubdirArticleHTML('en', article.enSlug, CANONICAL_ORIGIN).html,
    });
  }

  const trustSlugs: TrustPageSlug[] = [
    'tentang',
    'kontak',
    'privasi',
    'ketentuan',
    'disclaimer',
    'ide-kreatif',
  ];
  for (const slug of trustSlugs) {
    files.push({
      path: `${slug}.html`,
      content: getTrustPageHTML(slug, CANONICAL_ORIGIN),
    });
  }

  files.push(
    { path: 'forum-mikro/index.html', content: renderMicroForumHTML('id', CANONICAL_ORIGIN) },
    { path: 'micro-forum/index.html', content: renderMicroForumHTML('en', CANONICAL_ORIGIN) },
    { path: 'menfess/index.html', content: renderMenfessHTML('id', CANONICAL_ORIGIN) },
    { path: 'confession/index.html', content: renderMenfessHTML('en', CANONICAL_ORIGIN) },
    { path: 'komunitas/index.html', content: renderCommunityHubHTML('id', CANONICAL_ORIGIN) },
    { path: 'community/index.html', content: renderCommunityHubHTML('en', CANONICAL_ORIGIN) },
    {
      path: 'demo-widget.html',
      content: fs.readFileSync(path.resolve(process.cwd(), 'public/demo-widget.html'), 'utf8'),
    },
    {
      path: 'ambil-kode-widget.html',
      content: fs.readFileSync(path.resolve(process.cwd(), 'public/ambil-kode-widget.html'), 'utf8'),
    },
    {
      path: 'ide-kreatif/diary-kalender/index.html',
      content: fs.readFileSync(path.resolve(process.cwd(), 'public/contoh-diary-kalender.html'), 'utf8'),
    },
    {
      path: 'creative-ideas/calendar-diary/index.html',
      content: fs.readFileSync(path.resolve(process.cwd(), 'public/creative-ideas-calendar-diary.html'), 'utf8'),
    },
  );

  return files;
}

export function buildStaticBundleZip(): { buffer: Buffer; fileCount: number; rawBytes: number } {
  const files = getStaticBundleFiles();
  const localChunks: Buffer[] = [];
  const centralChunks: Buffer[] = [];
  let offset = 0;
  let rawBytes = 0;

  // Fixed DOS time/date (2024-12-24 12:00:00)
  const dosTime = 0x6000;
  const dosDate = 0x5998;

  for (const file of files) {
    const nameBuf = Buffer.from(file.path, 'utf8');
    const rawBuf = Buffer.from(file.content, 'utf8');
    rawBytes += rawBuf.length;
    const compressedBuf = zlib.deflateRawSync(rawBuf, { level: 6 });
    const checksum = crc32(rawBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // Local file header signature
    localHeader.writeUInt16LE(20, 4); // Version needed to extract (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // Bit 11: UTF-8 filename
    localHeader.writeUInt16LE(8, 8); // Compression method: Deflate
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressedBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // Extra field length

    localChunks.push(localHeader, nameBuf, compressedBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // Central file header signature
    centralHeader.writeUInt16LE(20, 4); // Version made by
    centralHeader.writeUInt16LE(20, 6); // Version needed
    centralHeader.writeUInt16LE(0x0800, 8); // Bit 11: UTF-8 filename
    centralHeader.writeUInt16LE(8, 10); // Compression method: Deflate
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressedBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // Extra length
    centralHeader.writeUInt16LE(0, 32); // Comment length
    centralHeader.writeUInt16LE(0, 34); // Disk number start
    centralHeader.writeUInt16LE(0, 36); // Internal file attributes
    centralHeader.writeUInt32LE(0, 38); // External file attributes
    centralHeader.writeUInt32LE(offset, 42); // Relative offset of local header

    centralChunks.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressedBuf.length;
  }

  const centralDirBuf = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0); // End of central dir signature
  eocd.writeUInt16LE(0, 4); // Number of this disk
  eocd.writeUInt16LE(0, 6); // Disk where central dir starts
  eocd.writeUInt16LE(files.length, 8); // Entries on this disk
  eocd.writeUInt16LE(files.length, 10); // Total entries
  eocd.writeUInt32LE(centralDirBuf.length, 12); // Size of central dir
  eocd.writeUInt32LE(offset, 16); // Offset of start of central dir
  eocd.writeUInt16LE(0, 20); // ZIP comment length

  return {
    buffer: Buffer.concat([...localChunks, centralDirBuf, eocd]),
    fileCount: files.length,
    rawBytes,
  };
}

export const STATIC_PAGES_ORIGIN = STATIC_ORIGIN;
