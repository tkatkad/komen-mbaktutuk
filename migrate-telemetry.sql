-- Manual migration script for existing komen-db (Cloudflare D1)
-- From legacy comments (+ optional 5 telemetry columns & empty visitor_events)
-- to normalized v2 schema (Worker 2026.12.24-v11).
-- NOTE: The Worker's ensureSchema() also executes this migration automatically on first request.
-- Run step-by-step in Cloudflare Dashboard > D1 > komen-db > Console if you prefer manual control.

-- 1. Create dimension & daily aggregation tables
CREATE TABLE IF NOT EXISTS cities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '',
    country_code TEXT NOT NULL DEFAULT '',
    UNIQUE(name, country_code)
);

CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    slug TEXT NOT NULL,
    UNIQUE(domain, slug)
);

CREATE TABLE IF NOT EXISTS events_daily (
    day INTEGER NOT NULL,
    context INTEGER NOT NULL,
    domain TEXT NOT NULL,
    city_id INTEGER NOT NULL DEFAULT 0,
    network_hash BLOB NOT NULL DEFAULT X'',
    screen_bucket INTEGER NOT NULL DEFAULT -1,
    hits INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (day, context, domain, city_id, network_hash, screen_bucket)
) WITHOUT ROWID;

-- 2. Backfill pages & cities from existing comments (safe if re-run)
INSERT OR IGNORE INTO pages (domain, slug)
SELECT DISTINCT lower(trim(domain)), trim(page_slug)
FROM comments
WHERE domain IS NOT NULL AND page_slug IS NOT NULL;

INSERT OR IGNORE INTO cities (name, country_code)
SELECT DISTINCT COALESCE(trim(city), ''), COALESCE(upper(trim(country_code)), '')
FROM comments
WHERE (city IS NOT NULL AND trim(city) != '')
   OR (country_code IS NOT NULL AND trim(country_code) != '');

-- 3. Backup comment_likes safely (prevents CASCADE issues during table swap)
CREATE TABLE IF NOT EXISTS comment_likes_bak AS
SELECT comment_id, voter_hash, created_at FROM comment_likes;

-- 4. Build normalized comments_v2 preserving IDs verbatim
CREATE TABLE IF NOT EXISTS comments_v2 (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT DEFAULT '',
    content TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    likes_count INTEGER DEFAULT 0,
    status_code INTEGER NOT NULL DEFAULT 0,
    ts INTEGER NOT NULL,
    city_id INTEGER DEFAULT NULL,
    network_hash BLOB DEFAULT NULL,
    flags INTEGER NOT NULL DEFAULT 0,
    screen_w INTEGER DEFAULT NULL,
    FOREIGN KEY (parent_id) REFERENCES comments_v2(id) ON DELETE CASCADE,
    FOREIGN KEY (page_id) REFERENCES pages(id),
    FOREIGN KEY (city_id) REFERENCES cities(id)
);

INSERT OR IGNORE INTO comments_v2 (
    id, page_id, parent_id, author_name, author_email, content,
    is_admin, likes_count, status_code, ts, city_id, network_hash, flags, screen_w
)
SELECT
    c.id,
    p.id AS page_id,
    c.parent_id,
    c.author_name,
    COALESCE(c.author_email, ''),
    c.content,
    COALESCE(c.is_admin, 0),
    COALESCE(c.likes_count, 0),
    CASE WHEN c.status = 'approved' THEN 1 ELSE 0 END AS status_code,
    COALESCE(CAST(strftime('%s', c.created_at) AS INTEGER), CAST(strftime('%s', 'now') AS INTEGER)) AS ts,
    ci.id AS city_id,
    CASE
      WHEN c.network_hash IS NOT NULL AND length(c.network_hash) = 16 THEN unhex(c.network_hash)
      ELSE NULL
    END AS network_hash,
    (CASE WHEN COALESCE(c.is_mobile, 0) = 1 THEN 1 ELSE 0 END)
      | (CASE WHEN c.screen_w IS NOT NULL AND c.screen_w > 0 THEN 2 ELSE 0 END) AS flags,
    c.screen_w
FROM comments c
INNER JOIN pages p ON p.domain = lower(trim(c.domain)) AND p.slug = trim(c.page_slug)
LEFT JOIN cities ci ON ci.name = COALESCE(trim(c.city), '') AND ci.country_code = COALESCE(upper(trim(c.country_code)), '')
ORDER BY c.id ASC;

-- 5. Swap tables & restore comment_likes
DROP TABLE comment_likes;
DROP TABLE comments;
ALTER TABLE comments_v2 RENAME TO comments;

CREATE TABLE comment_likes (
    comment_id INTEGER NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id, voter_hash),
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO comment_likes (comment_id, voter_hash, created_at)
SELECT comment_id, voter_hash, created_at FROM comment_likes_bak;
DROP TABLE comment_likes_bak;

-- 6. Rebuild lean indexes
DROP INDEX IF EXISTS idx_events_net;
DROP INDEX IF EXISTS idx_domain_slug_status;
DROP INDEX IF EXISTS idx_comments_net;
CREATE INDEX IF NOT EXISTS idx_comments_page_status ON comments(page_id, status_code, ts);
CREATE INDEX IF NOT EXISTS idx_comments_net ON comments(network_hash) WHERE network_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_comments_ts ON comments(ts);

-- 7. Remove empty obsolete visitor_events table
DROP TABLE IF EXISTS visitor_events;

-- 8. Create view v_comments
DROP VIEW IF EXISTS v_comments;
CREATE VIEW v_comments AS
SELECT
    c.id,
    p.domain,
    p.slug AS page_slug,
    c.page_id,
    c.parent_id,
    c.author_name,
    c.author_email,
    c.content,
    c.is_admin,
    c.likes_count,
    CASE WHEN c.status_code = 1 THEN 'approved' ELSE 'pending' END AS status,
    c.status_code,
    c.ts,
    datetime(c.ts, 'unixepoch') AS created_at,
    c.city_id,
    ci.name AS city,
    ci.country_code,
    CASE WHEN c.network_hash IS NOT NULL AND length(c.network_hash) > 0 THEN hex(c.network_hash) ELSE NULL END AS network_hash_hex,
    (c.flags & 1) AS is_mobile,
    ((c.flags >> 1) & 1) AS screen_from_client,
    c.screen_w
FROM comments c
INNER JOIN pages p ON p.id = c.page_id
LEFT JOIN cities ci ON ci.id = c.city_id;
