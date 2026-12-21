-- Cloudflare D1 Schema for komen.web.id
-- Run this in Cloudflare Dashboard > D1 > komen-db > Console,
-- or let the Worker auto-bootstrap on first request.

CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    page_slug TEXT NOT NULL,
    parent_id INTEGER DEFAULT NULL,
    author_name TEXT NOT NULL,
    author_email TEXT DEFAULT '',
    content TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0,
    status TEXT DEFAULT 'pending', -- 'pending' or 'approved'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_domain_slug_status
  ON comments(domain, page_slug, status);

CREATE TABLE IF NOT EXISTS domains (
    domain TEXT PRIMARY KEY,
    label TEXT DEFAULT '',
    default_lang TEXT DEFAULT 'auto', -- 'auto', 'id', or 'en'
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

INSERT OR IGNORE INTO settings (key, value) VALUES ('enforce_whitelist', '0');
