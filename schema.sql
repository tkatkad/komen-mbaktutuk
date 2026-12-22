-- Cloudflare D1 Schema for komen.web.id
-- Run this in Cloudflare Dashboard > D1 > komen-db > Console,
-- or let the Worker auto-bootstrap / auto-migrate on first request.

CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    page_slug TEXT NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT DEFAULT '',
    content TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    likes_count INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending', -- 'pending' or 'approved'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_domain_slug_status
  ON comments(domain, page_slug, status);

CREATE TABLE IF NOT EXISTS comment_likes (
    comment_id INTEGER NOT NULL,
    voter_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id, voter_hash),
    FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS domains (
    domain TEXT PRIMARY KEY,
    label TEXT DEFAULT '',
    default_lang TEXT DEFAULT 'auto', -- 'auto', 'id', or 'en'
    is_active INTEGER DEFAULT 1,
    verify_code TEXT DEFAULT '',
    is_verified INTEGER DEFAULT 0,
    verified_at DATETIME DEFAULT NULL,
    last_seen_at DATETIME DEFAULT NULL,
    last_slug TEXT DEFAULT '',
    show_public INTEGER DEFAULT 0,
    hit_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS owner_sessions (
    token_hash TEXT PRIMARY KEY,
    domain TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_owner_sessions_domain
  ON owner_sessions(domain);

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

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES ('enforce_whitelist', '0');
