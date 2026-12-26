-- Cloudflare D1 Normalized Schema for komen.web.id (v2 / Worker 2026.12.24-v11)
-- Run this in Cloudflare Dashboard > D1 > komen-db > Console,
-- or let the Worker auto-bootstrap / auto-migrate on first request.
-- Note: For an existing D1 database with legacy comments rows, run migrate-telemetry.sql
-- (or let the Worker's ensureSchema() auto-migration run safely on first request).

-- 1. Dimension table: Cities (country_code stored once per city, no duplication on comments/events)
CREATE TABLE IF NOT EXISTS cities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT '',
    country_code TEXT NOT NULL DEFAULT '',
    UNIQUE(name, country_code)
);

-- 2. Dimension table: Pages (eliminates redundant domain + page_slug TEXT in comments)
CREATE TABLE IF NOT EXISTS pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    slug TEXT NOT NULL,
    UNIQUE(domain, slug)
);

-- 3. Core fact table: Normalized Comments (ultra-minimalist storage, zero raw IP/UA/ASN)
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT DEFAULT '',
    content TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    likes_count INTEGER DEFAULT 0,
    reactions_json TEXT NOT NULL DEFAULT '',
    status_code INTEGER NOT NULL DEFAULT 0, -- 0=pending, 1=approved
    ts INTEGER NOT NULL,                    -- unix epoch seconds (replaces TEXT created_at)
    city_id INTEGER DEFAULT NULL,           -- FK -> cities.id (includes country_code)
    network_hash BLOB DEFAULT NULL,         -- 8-byte raw HMAC-SHA256(NETWORK_SALT, prefix)
    flags INTEGER NOT NULL DEFAULT 0,       -- bit0=is_mobile(ASN), bit1=screen_from_client, bit2=notify_reply
    screen_w INTEGER DEFAULT NULL,          -- exact screen.width (CSS px), nullable
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE,
    FOREIGN KEY (page_id) REFERENCES pages(id),
    FOREIGN KEY (city_id) REFERENCES cities(id)
);

CREATE INDEX IF NOT EXISTS idx_comments_page_status ON comments(page_id, status_code, ts);
CREATE INDEX IF NOT EXISTS idx_comments_net ON comments(network_hash) WHERE network_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_comments_ts ON comments(ts);

-- 4. Aggregated daily webmaster events (replaces raw visitor_events; no page_slug, no NULL in PK)
-- context: 0=widget_open (/ambil-kode-widget.html & /demo-widget.html), 1=widget_generate, 2=approve (/kelola)
-- screen_bucket: -1=unknown, 0=<360, 1=360-479, 2=480-767, 3=768-1023, 4=1024-1439, 5=>=1440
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

-- 5. Comment Likes (legacy love dedup) & Multi-Reaction Counts (7 1-click reactions)
CREATE TABLE IF NOT EXISTS comment_likes (
    comment_id INTEGER NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id, voter_hash),
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS comment_reactions (
    comment_id INTEGER NOT NULL,
    reaction TEXT NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id, reaction, voter_hash),
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

-- 6. Domains (keeps all 4 live tracking/directory columns intact)
CREATE TABLE IF NOT EXISTS domains (
    domain TEXT PRIMARY KEY,
    label TEXT DEFAULT '',
    default_lang TEXT DEFAULT 'auto', -- 'auto', 'id', or 'en'
    is_active INTEGER DEFAULT 1,
    verify_code TEXT DEFAULT '',
    is_verified INTEGER DEFAULT 0,
    verify_rotated INTEGER DEFAULT 0,
    pin_hash TEXT DEFAULT '',
    verified_at DATETIME DEFAULT NULL,
    last_seen_at DATETIME DEFAULT NULL,
    last_slug TEXT DEFAULT '',
    show_public INTEGER DEFAULT 0,
    hit_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 7. Owner sessions (/kelola)
CREATE TABLE IF NOT EXISTS owner_sessions (
    token_hash TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_owner_sessions_domain
  ON owner_sessions(domain);

CREATE TABLE IF NOT EXISTS owner_rate_limits (
    k TEXT PRIMARY KEY,
    fails INTEGER NOT NULL DEFAULT 0,
    reset_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS owner_magic_links (
    token_hash TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    recipient TEXT NOT NULL,
    expires_at INTEGER NOT NULL
);

-- 8. Web Push subscriptions
CREATE TABLE IF NOT EXISTS push_subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    endpoint TEXT NOT NULL UNIQUE,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_push_subs_domain
  ON push_subscriptions(domain);

-- 9. Key-value settings
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES ('enforce_whitelist', '0');

-- Drop obsolete empty raw table if created previously
DROP TABLE IF EXISTS visitor_events;

-- 10. Read-friendly view for D1 Console & analytics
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
    c.reactions_json,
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
    ((c.flags >> 2) & 1) AS notify_reply,
    c.screen_w
FROM comments c
INNER JOIN pages p ON p.id = c.page_id
LEFT JOIN cities ci ON ci.id = c.city_id;
