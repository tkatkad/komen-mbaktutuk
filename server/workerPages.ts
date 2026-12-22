export interface TopCommentPreview {
  id?: number;
  author_name: string;
  content: string;
  likes_count?: number;
  is_admin?: number;
  created_at?: string;
}

export interface TopUrlItem {
  domain: string;
  page_slug: string;
  comment_count: number;
  top_comments?: TopCommentPreview[];
}

export interface TopDomainItem {
  domain: string;
  label?: string;
  comment_count: number;
  page_count?: number;
}

export interface LandingLeaderboardData {
  topUrls: TopUrlItem[];
  topDomains: TopDomainItem[];
  page?: number;
  perPage?: number;
  totalUrls?: number;
  maxCount?: number;
}

export function getWorkerLandingTemplate(origin: string): string {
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
      --muted: #475569;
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
    html { font-size: 16px; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 18px;
      line-height: 1.7;
      -webkit-font-smoothing: antialiased;
    }
    header {
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 10;
    }
    .wrap {
      width: 100%;
      max-width: 100%;
      margin: 0 auto;
      padding: 0 clamp(24px, 5vw, 96px);
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      min-height: 76px;
      padding: 12px 0;
      gap: 12px 20px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--text);
      font-weight: 800;
      font-size: 22px;
      letter-spacing: -0.015em;
    }
    .logo {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: var(--accent);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 20px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      min-height: 48px;
      padding: 12px 22px;
      border-radius: 11px;
      font-size: 17px;
      font-weight: 600;
      font-family: inherit;
      text-decoration: none;
      border: 1px solid #cbd5e1;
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
      min-height: 46px;
      padding: 10px 18px;
      font-size: 16.5px;
      background: var(--surface);
    }
    main { padding: 48px 0 72px; }

    /* Hero */
    .hero {
      text-align: left;
      margin-bottom: 48px;
    }
    h1 {
      font-size: clamp(30px, 3.6vw, 46px);
      line-height: 1.18;
      margin: 0 0 18px;
      letter-spacing: -0.025em;
      color: var(--text);
      max-width: 1120px;
    }
    .lead {
      font-size: clamp(18.5px, 1.5vw, 22px);
      line-height: 1.65;
      color: var(--body);
      margin: 0 0 30px;
      max-width: 1080px;
    }
    .hero-benefits {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px 24px;
      margin-top: 32px;
      padding-top: 28px;
      border-top: 1px solid var(--border);
    }
    .benefit {
      display: flex;
      align-items: flex-start;
      gap: 12px;
    }
    .check-dot {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      background: var(--ok-bg);
      border: 1px solid var(--ok-border);
      color: var(--ok-text);
      font-size: 15px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 3px;
    }
    .benefit strong {
      display: block;
      font-size: 19px;
      line-height: 1.35;
      color: var(--text);
      margin-bottom: 4px;
    }
    .benefit span {
      display: block;
      font-size: 16.5px;
      color: var(--muted);
      line-height: 1.55;
    }

    /* Live Leaderboard: TOP URL & TOP DOMAIN */
    .board-section {
      margin-bottom: 44px;
    }
    .board-head {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 12px 20px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }
    .board-head h2 {
      margin: 0;
      font-size: clamp(24px, 2.3vw, 31px);
      line-height: 1.25;
      letter-spacing: -0.02em;
      color: var(--text);
    }
    .board-head p {
      margin: 5px 0 0;
      font-size: 17.5px;
      color: var(--muted);
      line-height: 1.55;
    }
    .board-link {
      font-size: 17px;
      font-weight: 600;
      color: var(--accent);
      text-decoration: none;
      white-space: nowrap;
    }
    .board-link:hover { text-decoration: underline; }
    .url-board {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      margin-bottom: 28px;
    }
    .url-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .url-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 18px 22px;
      border-bottom: 1px solid #f1f5f9;
      text-decoration: none;
      color: inherit;
      transition: background 0.14s ease;
    }
    .url-row:last-child { border-bottom: none; }
    .url-row:hover { background: #f8fafc; }
    .rank-num {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: #f1f5f9;
      color: #334155;
      font-size: 16.5px;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .rank-num.top1 {
      background: #eff6ff;
      color: #1d4ed8;
      border: 1px solid #93c5fd;
    }
    .rank-num.top2 {
      background: #f1f5f9;
      color: #0f172a;
      border: 1px solid #cbd5e1;
    }
    .rank-num.top3 {
      background: #f8fafc;
      color: #334155;
      border: 1px solid #cbd5e1;
    }
    .url-info {
      flex: 1;
      min-width: 0;
    }
    .url-domain {
      font-size: 15.5px;
      font-weight: 600;
      color: var(--muted);
      line-height: 1.35;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .url-path {
      font-size: 19px;
      font-weight: 700;
      color: var(--text);
      line-height: 1.35;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-top: 2px;
    }
    .url-row:hover .url-path { color: var(--accent); }
    .url-bar-track {
      margin-top: 8px;
      height: 6px;
      border-radius: 999px;
      background: #e2e8f0;
      overflow: hidden;
    }
    .url-bar-fill {
      height: 100%;
      border-radius: 999px;
      background: var(--accent);
      opacity: 0.9;
    }
    .url-stat {
      text-align: right;
      flex-shrink: 0;
      min-width: 88px;
    }
    .url-count {
      font-size: 24px;
      font-weight: 800;
      line-height: 1.15;
      color: var(--text);
      font-variant-numeric: tabular-nums;
    }
    .url-count-label {
      font-size: 15px;
      color: var(--muted);
      margin-top: 2px;
    }
    .dom-grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 16px;
    }
    .dom-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px 22px;
      text-decoration: none;
      color: inherit;
      display: flex;
      flex-direction: column;
      gap: 10px;
      height: 100%;
      transition: border-color 0.14s ease, transform 0.14s ease;
    }
    .dom-card:hover {
      border-color: #93c5fd;
      transform: translateY(-1px);
    }
    .dom-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .dom-total {
      font-size: 18px;
      font-weight: 800;
      color: var(--text);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .dom-total span {
      font-size: 15px;
      font-weight: 500;
      color: var(--muted);
    }
    .dom-name {
      font-size: 20px;
      font-weight: 700;
      color: var(--accent);
      line-height: 1.3;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .dom-label {
      font-size: 16px;
      color: var(--muted);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      min-height: 48px;
    }
    .url-cards {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      align-items: start;
    }
    .url-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      transition: border-color 0.14s ease;
    }
    .url-card:hover { border-color: #93c5fd; }
    .url-snippets {
      background: #f8fafc;
      border-top: 1px solid var(--border);
      padding: 16px 20px 18px;
    }
    .snip-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px 10px;
      font-size: 14.5px;
      font-weight: 700;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      color: var(--muted);
      margin-bottom: 12px;
    }
    .snip-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .snip-item {
      background: var(--surface);
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 12px 16px;
      font-size: 16.5px;
      line-height: 1.6;
      color: var(--body);
    }
    .snip-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 6px 10px;
      margin-bottom: 5px;
      font-size: 15px;
    }
    .snip-author-wrap {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      flex-wrap: wrap;
    }
    .snip-author {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
    }
    .snip-admin {
      font-size: 13.5px;
      font-weight: 700;
      padding: 2px 9px;
      border-radius: 999px;
      background: #dbeafe;
      color: #1e40af;
    }
    .snip-love {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 14.5px;
      font-weight: 700;
      color: #be123c;
      background: #fff1f2;
      border: 1px solid #fda4af;
      border-radius: 999px;
      padding: 2px 10px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .snip-date {
      font-size: 14.5px;
      color: var(--muted);
      white-space: nowrap;
      flex-shrink: 0;
    }
    .snip-text {
      color: var(--body);
      word-break: break-word;
    }
    .top-pager {
      margin: 22px 0 36px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }
    .pager-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    .pager-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 46px;
      height: 46px;
      padding: 0 15px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: var(--surface);
      color: var(--text);
      font-size: 17px;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      text-decoration: none;
      cursor: pointer;
      transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
    }
    .pager-btn:hover { background: #f1f5f9; color: var(--text); border-color: #94a3b8; }
    .pager-btn.active {
      background: var(--accent);
      border-color: var(--accent);
      color: #fff;
    }
    .pager-btn.disabled {
      opacity: 0.45;
      pointer-events: none;
    }
    .pager-meta {
      font-size: 15.5px;
      color: var(--muted);
      font-variant-numeric: tabular-nums;
      text-align: center;
    }
    .dom-meta {
      margin-top: auto;
      padding-top: 6px;
      font-size: 15.5px;
      color: var(--body);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-variant-numeric: tabular-nums;
    }
    .board-empty {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 14px;
      padding: 32px 24px;
      text-align: center;
      font-size: 17.5px;
      color: var(--muted);
    }
    .board-note {
      margin: 14px 0 0;
      font-size: 15.5px;
      color: var(--muted);
      line-height: 1.55;
    }

    /* Cards & Steps */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 36px;
      margin-bottom: 32px;
    }
    .card-title {
      font-size: clamp(24px, 2.3vw, 31px);
      line-height: 1.25;
      letter-spacing: -0.02em;
      margin: 0 0 10px;
    }
    .card-sub {
      font-size: 18px;
      color: var(--muted);
      margin: 0 0 30px;
      line-height: 1.6;
    }
    .step {
      display: flex;
      gap: 20px;
      padding: 24px 0;
      border-top: 1px solid #e2e8f0;
    }
    .step:first-of-type {
      border-top: none;
      padding-top: 4px;
    }
    .step:last-of-type {
      padding-bottom: 0;
    }
    .step-num {
      width: 42px;
      height: 42px;
      border-radius: 999px;
      background: var(--accent-soft);
      border: 1px solid var(--accent-border);
      color: var(--accent);
      font-size: 19px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      margin-top: 2px;
    }
    .step-body { flex: 1; min-width: 0; }
    .step-body h3 {
      font-size: 22px;
      line-height: 1.3;
      margin: 0 0 8px;
      color: var(--text);
    }
    .step-body p {
      font-size: 17.5px;
      color: var(--body);
      margin: 0 0 14px;
      line-height: 1.65;
    }
    .input-row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .input-domain {
      flex: 1;
      min-width: 220px;
      min-height: 50px;
      padding: 12px 16px;
      border: 1px solid #94a3b8;
      border-radius: 11px;
      font-size: 18px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    .input-domain:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.16);
    }
    pre {
      margin: 0;
      background: var(--code-bg);
      color: var(--code-text);
      padding: 18px 20px;
      border-radius: 12px;
      overflow-x: auto;
      font-size: 16px;
      line-height: 1.65;
    }
    .copy-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      flex-wrap: wrap;
      margin-top: 14px;
    }
    .gen-note {
      font-size: 16px;
      color: var(--muted);
      margin: 0;
      flex: 1;
      min-width: 220px;
      line-height: 1.55;
    }
    .gen-note.ready { color: var(--ok-text); font-weight: 600; }
    .gen-note.error { color: #b91c1c; font-weight: 600; }

    /* Help Accordion ("Untuk apa kode ini?") */
    .help-details {
      margin-top: 14px;
      font-size: 16px;
      color: var(--muted);
    }
    .help-details summary {
      cursor: pointer;
      color: var(--accent);
      font-weight: 600;
      list-style: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .help-details summary::-webkit-details-marker { display: none; }
    .help-details summary:hover { text-decoration: underline; }
    .help-details p {
      margin: 10px 0 0;
      padding: 14px 18px;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 10px;
      font-size: 16px;
      color: var(--body);
      line-height: 1.65;
    }

    /* Step 3 Install Method Tabs (Manual / AI Prompt / Popular CMS / Custom CMS) */
    .install-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin: 14px 0 16px;
    }
    .install-tab {
      min-height: 46px;
      padding: 10px 18px;
      border-radius: 999px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--body);
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
      transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
    }
    .install-tab:hover {
      background: #f1f5f9;
      color: var(--text);
    }
    .install-tab.active {
      background: var(--text);
      border-color: var(--text);
      color: #fff;
    }
    .install-panel {
      display: none;
      background: #f8fafc;
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
    }
    .install-panel.active {
      display: block;
    }
    .install-panel p {
      font-size: 17px;
      color: var(--body);
      margin: 0 0 12px;
      line-height: 1.65;
    }
    .install-panel p:last-child {
      margin-bottom: 0;
    }
    .field-label {
      display: block;
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin: 0 0 8px;
    }
    .select-field {
      width: 100%;
      max-width: 460px;
      min-height: 48px;
      padding: 10px 14px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      font-size: 17px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
      margin-bottom: 14px;
    }
    .prompt-pre {
      margin: 0;
      background: var(--code-bg);
      color: var(--code-text);
      padding: 16px 18px;
      border-radius: 12px;
      overflow-x: auto;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15.5px;
      line-height: 1.65;
    }
    .cms-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin: 6px 0 14px;
    }
    .cms-pill {
      min-height: 42px;
      padding: 8px 16px;
      border-radius: 9px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: var(--body);
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      cursor: pointer;
    }
    .cms-pill:hover { background: #f1f5f9; }
    .cms-pill.active {
      background: var(--accent-soft);
      border-color: var(--accent-border);
      color: var(--accent);
    }
    .cms-guide {
      display: none;
      background: #fff;
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 18px 20px;
    }
    .cms-guide.active { display: block; }
    .cms-guide ol {
      margin: 8px 0 0;
      padding-left: 22px;
      font-size: 17px;
      color: var(--body);
      line-height: 1.7;
    }
    .cms-guide li { margin-bottom: 6px; }
    .mini-note {
      font-size: 15.5px !important;
      color: var(--muted) !important;
      margin-top: 12px !important;
    }

    /* Owner Approval Card */
    .approve-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 36px;
      margin-bottom: 32px;
    }
    .approve-card p {
      font-size: 18px;
      color: var(--body);
      margin: 0 0 24px;
      max-width: 1080px;
      line-height: 1.65;
    }
    .approve-note {
      font-size: 16px !important;
      color: var(--muted) !important;
      margin: 16px 0 0 !important;
    }

    /* Advanced Developer Accordion (Closed by default) */
    .adv-details {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      margin-bottom: 20px;
      overflow: hidden;
    }
    .adv-details summary {
      padding: 20px 26px;
      font-size: 18px;
      font-weight: 700;
      color: var(--text);
      cursor: pointer;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .adv-details summary::-webkit-details-marker { display: none; }
    .adv-details summary:hover { background: #f8fafc; color: var(--text); }
    .adv-chevron {
      font-size: 15px;
      color: var(--muted);
      transition: transform 0.15s ease;
    }
    .adv-details[open] .adv-chevron { transform: rotate(180deg); }
    .adv-body {
      padding: 22px 26px 26px;
      border-top: 1px solid var(--border);
    }
    .adv-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 18px 20px;
      margin-bottom: 20px;
    }
    .adv-field label {
      display: block;
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 6px;
    }
    .adv-field .adv-hint {
      font-size: 14.5px;
      color: var(--muted);
      margin-top: 6px;
      line-height: 1.5;
    }
    .adv-input, .adv-select {
      width: 100%;
      min-height: 48px;
      padding: 10px 14px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      font-size: 17px;
      font-family: inherit;
      color: var(--text);
      background: #fff;
    }
    .adv-input:focus, .adv-select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }
    .adv-checks {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 12px 16px;
      margin-bottom: 20px;
    }
    .adv-check {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      background: #f8fafc;
      font-size: 16px;
      color: var(--body);
      cursor: pointer;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .adv-check:hover { border-color: #94a3b8; background: #f1f5f9; }
    .adv-check input {
      width: 20px;
      height: 20px;
      margin-top: 3px;
      accent-color: var(--accent);
      flex-shrink: 0;
    }
    .adv-check strong {
      display: block;
      font-size: 16.5px;
      color: var(--text);
      line-height: 1.35;
    }
    .adv-check span {
      display: block;
      font-size: 14.5px;
      color: var(--muted);
      margin-top: 4px;
      line-height: 1.45;
    }
    .adv-colors {
      display: none;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 14px;
      margin: -4px 0 20px;
      padding: 16px 18px;
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
    }
    .adv-colors.open { display: grid; }
    .adv-color-item label {
      display: block;
      font-size: 15.5px;
      font-weight: 700;
      color: var(--text);
      margin-bottom: 8px;
    }
    .adv-color-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .adv-color-row input[type="color"] {
      width: 44px;
      height: 38px;
      padding: 0;
      border: 1px solid #94a3b8;
      border-radius: 8px;
      background: #fff;
      cursor: pointer;
      flex-shrink: 0;
    }
    .adv-color-hex {
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15.5px;
      color: var(--body);
    }
    .adv-out-label {
      font-size: 16.5px;
      font-weight: 700;
      color: var(--text);
      margin: 0 0 8px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .adv-meta-box {
      display: none;
      margin-top: 12px;
      padding: 14px 16px;
      border-radius: 10px;
      border: 1px solid var(--accent-border);
      background: var(--accent-soft);
      font-size: 15.5px;
      color: #1e3a8a;
      line-height: 1.55;
    }
    .adv-meta-box.open { display: block; }
    .adv-meta-box code {
      display: block;
      margin-top: 8px;
      background: #fff;
      border: 1px solid #bfdbfe;
      padding: 10px 12px;
      border-radius: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 15px;
      color: #0f172a;
      overflow-x: auto;
      white-space: pre;
    }
    .adv-btn-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 14px;
    }
    code.inline {
      background: #e2e8f0;
      padding: 2px 6px;
      border-radius: 5px;
      font-size: 15px;
      color: #0f172a;
    }

    footer {
      border-top: 1px solid var(--border);
      padding: 32px 0 44px;
      color: var(--muted);
      font-size: 16px;
    }
    .foot-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px 20px;
    }
    footer a {
      color: var(--body);
      text-decoration: none;
      font-weight: 500;
    }
    footer a:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .foot-op {
      font-size: 14.5px;
      color: var(--muted);
    }
    .foot-op a { color: var(--body); }

    /* Tablet breakpoint */
    @media (max-width: 1180px) {
      .hero-benefits { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .url-cards { grid-template-columns: 1fr; }
      .adv-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    /* Mobile & small tablet breakpoint */
    @media (max-width: 720px) {
      body { font-size: 17px; }
      main { padding: 28px 0 52px; }
      .hero { margin-bottom: 36px; }
      .hero-benefits { grid-template-columns: 1fr; gap: 16px; }
      .dom-grid { grid-template-columns: 1fr; }
      .adv-grid, .adv-checks, .adv-colors { grid-template-columns: 1fr; }
      .card, .approve-card { padding: 22px 18px; border-radius: 14px; }
      .adv-details summary { padding: 16px 18px; font-size: 17px; }
      .adv-body { padding: 16px 18px 20px; }
      .step { flex-direction: column; gap: 12px; }
      .url-row { padding: 14px 16px; gap: 12px; }
      .url-path { font-size: 17.5px; white-space: normal; word-break: break-word; }
      .url-snippets { padding: 14px 14px 16px; }
      .url-stat { min-width: 68px; }
      .url-count { font-size: 20px; }
      .pager-btn { min-width: 44px; height: 44px; padding: 0 12px; font-size: 16px; }
      .input-row { flex-direction: column; }
      .input-row .btn, .input-row .input-domain { width: 100%; }
      pre, .prompt-pre { font-size: 14.5px; padding: 14px; }
      .nav { justify-content: space-between; }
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

    <!-- 2. Live Leaderboard: TOP URL & TOP DOMAIN -->
    __KOMEN_LEADERBOARD__

    <!-- 3. Progressive 3-Step Installation -->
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
          <p style="margin-bottom:4px;">Pilih cara yang paling nyaman sesuai cara Anda mengelola website:</p>

          <div class="install-tabs" role="tablist" aria-label="Pilih metode pemasangan">
            <button type="button" class="install-tab active" data-install-tab="manual" role="tab" aria-selected="true">Manual / HTML</button>
            <button type="button" class="install-tab" data-install-tab="ai" role="tab" aria-selected="false">Pakai Prompt AI</button>
            <button type="button" class="install-tab" data-install-tab="cms" role="tab" aria-selected="false">CMS Populer</button>
            <button type="button" class="install-tab" data-install-tab="custom" role="tab" aria-selected="false">CMS Custom</button>
          </div>

          <div class="install-panel active" id="panel-manual">
            <p>
              Buka editor halaman atau template artikel Anda, lalu tempel 2 baris kode di Langkah 2 tepat di bawah tulisan. Simpan, dan kolom komentar langsung siap dipakai.
            </p>
          </div>

          <div class="install-panel" id="panel-ai">
            <p>
              Tidak mengedit kode sendiri? Salin prompt siap pakai di bawah lalu tempel ke AI pembuat website Anda (ChatGPT, Claude, Gemini, Cursor, Bolt, Lovable, v0, dan lainnya).
            </p>
            <label class="field-label" for="ai-stack">Website Anda dibuat dengan apa?</label>
            <select id="ai-stack" class="select-field">
              <option value="auto">Otomatis / Tidak tahu</option>
              <option value="html">HTML biasa / Template statis</option>
              <option value="react">React / Next.js / Astro / Vite</option>
              <option value="php">PHP / Laravel / CodeIgniter</option>
              <option value="cms">WordPress / Blogger / Ghost / Webflow</option>
            </select>
            <pre class="prompt-pre"><code id="ai-prompt-code"></code></pre>
            <div class="copy-bar">
              <button type="button" class="btn btn-primary" id="copy-ai-btn">Salin Prompt AI</button>
              <p class="gen-note" id="ai-note">Kode website dari Langkah 2 otomatis dimasukkan ke dalam prompt ini.</p>
            </div>
          </div>

          <div class="install-panel" id="panel-cms">
            <p style="margin-bottom:8px;">Pilih platform CMS yang Anda pakai:</p>
            <div class="cms-pills" role="tablist" aria-label="Pilih platform CMS">
              <button type="button" class="cms-pill active" data-cms="wordpress">WordPress</button>
              <button type="button" class="cms-pill" data-cms="blogger">Blogger</button>
              <button type="button" class="cms-pill" data-cms="ghost">Ghost</button>
              <button type="button" class="cms-pill" data-cms="webflow">Webflow</button>
              <button type="button" class="cms-pill" data-cms="other">Shopify / Wix / Squarespace</button>
            </div>

            <div class="cms-guide active" id="cms-wordpress">
              <strong>WordPress</strong>
              <ol>
                <li>Buka editor halaman/artikel (atau template <em>single.php</em> bila ingin tampil otomatis di semua artikel).</li>
                <li>Tambahkan blok <strong>Custom HTML</strong> tepat di bawah isi tulisan (atau pakai plugin seperti <strong>WPCode</strong> di lokasi <em>After Content</em>).</li>
                <li>Tempel 2 baris kode dari Langkah 2, lalu simpan/terbitkan.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-blogger">
              <strong>Blogger (Blogspot)</strong>
              <ol>
                <li>Buka menu <strong>Tema</strong> &rarr; klik panah di samping Sesuaikan &rarr; <strong>Edit HTML</strong>.</li>
                <li>Cari baris <code class="inline">&lt;data:post.body/&gt;</code> di bagian template postingan artikel.</li>
                <li>Tempel 2 baris kode dari Langkah 2 tepat di bawahnya, lalu klik <strong>Simpan</strong>.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-ghost">
              <strong>Ghost</strong>
              <ol>
                <li>Unduh tema Anda dari menu <strong>Settings &rarr; Design &rarr; Change theme</strong>, lalu buka file <code class="inline">post.hbs</code>.</li>
                <li>Tempel 2 baris kode dari Langkah 2 tepat di bawah <code class="inline">{{content}}</code>.</li>
                <li>Unggah kembali tema tersebut dan aktifkan.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-webflow">
              <strong>Webflow</strong>
              <ol>
                <li>Buka halaman template <strong>CMS Collection Page</strong> artikel Anda di Designer.</li>
                <li>Tambahkan komponen <strong>Embed</strong> (Custom Code) di bawah blok isi artikel.</li>
                <li>Tempel 2 baris kode dari Langkah 2, simpan, lalu <strong>Publish</strong>.</li>
              </ol>
            </div>

            <div class="cms-guide" id="cms-other">
              <strong>Shopify / Wix / Squarespace</strong>
              <ol>
                <li>Buka halaman template artikel/blog di editor platform Anda.</li>
                <li>Tambahkan blok <strong>Custom Liquid</strong> (Shopify), <strong>Embed HTML</strong> (Wix), atau <strong>Code Block</strong> (Squarespace) di bawah konten.</li>
                <li>Tempel 2 baris kode dari Langkah 2, lalu simpan dan publikasikan.</li>
              </ol>
            </div>
          </div>

          <div class="install-panel" id="panel-custom">
            <p>
              Untuk CMS buatan sendiri (Laravel, Django, Rails, Express, Go, PHP native, atau headless CMS), cukup tempel 2 baris kode di template detail artikel Anda. Widget otomatis memisahkan komentar per URL halaman.
            </p>
            <p class="mini-note" style="margin-top:0 !important;margin-bottom:10px !important;">
              Jika URL artikel bisa berubah atau memakai ID tertentu, tambahkan <code class="inline">data-slug="/artikel-anda"</code> pada elemen <code class="inline">&lt;div&gt;</code> agar komentar tetap menempel pada artikel yang sama.
            </p>
            <pre class="prompt-pre"><code id="custom-ai-prompt-code"></code></pre>
            <div class="copy-bar">
              <button type="button" class="btn btn-primary" id="copy-custom-ai-btn">Salin Prompt untuk CMS Custom</button>
              <p class="gen-note">Bisa langsung diberikan ke developer atau AI coding Anda.</p>
            </div>
          </div>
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

    <!-- 4. Advanced Developer Code Builder (Closed by Default) -->
    <details class="adv-details" id="pengaturan-lanjutan">
      <summary>
        <span>Pengaturan Lanjutan &amp; Pembuat Kode Widget (Developer)</span>
        <span class="adv-chevron" aria-hidden="true">&#9660;</span>
      </summary>
      <div class="adv-body">
        <p style="font-size:16.5px;color:var(--muted);margin:0 0 18px;line-height:1.6;">
          Pilih hanya opsi yang Anda butuhkan — kode widget di bawah (dan di Langkah 2 serta tab Prompt AI) langsung ikut berubah otomatis. Opsi default tidak ditambahkan agar kode tetap bersih.
        </p>

        <div class="adv-field" style="margin-bottom:14px;">
          <label for="adv-domain">Alamat Website Anda (<code class="inline">data-domain</code> &amp; kode verifikasi)</label>
          <div class="input-row">
            <input id="adv-domain" class="adv-input" style="flex:1;min-width:210px;" type="text" placeholder="Contoh: blogku.com" autocomplete="off" />
            <button type="button" class="btn btn-primary" id="adv-gen-btn">Buat Kode</button>
          </div>
          <div class="adv-hint" id="adv-gen-note">Tersinkron dengan Langkah 1. Klik Buat Kode agar kode unik kepemilikan ikut dibuat otomatis.</div>
        </div>

        <div class="adv-grid">
          <div class="adv-field">
            <label for="adv-slug">ID Halaman Kustom (<code class="inline">data-slug</code>)</label>
            <input id="adv-slug" class="adv-input" type="text" placeholder="Kosong = otomatis pakai URL halaman" autocomplete="off" />
            <div class="adv-hint">Berguna untuk CMS custom/SPA atau URL artikel yang bisa berubah.</div>
          </div>

          <div class="adv-field">
            <label for="adv-per-page">Komentar per halaman (<code class="inline">data-per-page</code>)</label>
            <input id="adv-per-page" class="adv-input" type="number" min="1" max="50" value="10" />
            <div class="adv-hint">Rentang 1–50 komentar utama (balasan tetap bersama induknya).</div>
          </div>

          <div class="adv-field">
            <label for="adv-lang">Bahasa Widget (<code class="inline">data-lang</code>)</label>
            <select id="adv-lang" class="adv-select">
              <option value="auto">Otomatis (ikuti &lt;html lang&gt;)</option>
              <option value="id">Paksa Indonesia (id)</option>
              <option value="en">Paksa English (en)</option>
            </select>
          </div>

          <div class="adv-field">
            <label for="adv-theme">Tema Tampilan (<code class="inline">data-theme</code>)</label>
            <select id="adv-theme" class="adv-select">
              <option value="light">Terang (light — default)</option>
              <option value="dark">Gelap (dark)</option>
              <option value="auto">Ikuti perangkat (auto)</option>
            </select>
          </div>
        </div>

        <div class="adv-checks">
          <label class="adv-check" for="adv-jsonld">
            <input type="checkbox" id="adv-jsonld" checked />
            <div>
              <strong>SEO Schema.org JSON-LD (<code class="inline">data-jsonld</code>)</strong>
              <span>Aktif otomatis untuk Google. Hapus centang bila ingin mematikan.</span>
            </div>
          </label>

          <label class="adv-check" for="adv-custom-color">
            <input type="checkbox" id="adv-custom-color" />
            <div>
              <strong>Kustom warna widget</strong>
              <span>Atur warna tombol (<code class="inline">data-accent</code>), latar, dan teks.</span>
            </div>
          </label>

          <label class="adv-check" for="adv-meta-verify">
            <input type="checkbox" id="adv-meta-verify" />
            <div>
              <strong>Verifikasi lewat <code class="inline">&lt;meta&gt;</code> di <code class="inline">&lt;head&gt;</code></strong>
              <span>Pindahkan <code class="inline">data-verify</code> keluar dari <code class="inline">&lt;div&gt;</code> agar markup lebih bersih.</span>
            </div>
          </label>
        </div>

        <div class="adv-colors" id="adv-colors-box">
          <div class="adv-color-item">
            <label for="adv-accent">Aksen (<code class="inline">data-accent</code>)</label>
            <div class="adv-color-row">
              <input type="color" id="adv-accent" value="#2563eb" />
              <span class="adv-color-hex" id="adv-accent-hex">#2563eb</span>
            </div>
          </div>
          <div class="adv-color-item">
            <label for="adv-bg">Latar (<code class="inline">data-bg</code>)</label>
            <div class="adv-color-row">
              <input type="color" id="adv-bg" value="#ffffff" />
              <span class="adv-color-hex" id="adv-bg-hex">#ffffff</span>
            </div>
          </div>
          <div class="adv-color-item">
            <label for="adv-text">Teks (<code class="inline">data-text</code>)</label>
            <div class="adv-color-row">
              <input type="color" id="adv-text" value="#0f172a" />
              <span class="adv-color-hex" id="adv-text-hex">#0f172a</span>
            </div>
          </div>
        </div>

        <div class="adv-out-label">
          <span>Hasil Kode Widget</span>
          <span style="font-size:15px;font-weight:500;color:var(--muted);" id="adv-sync-note">Tersinkron otomatis dengan Langkah 2</span>
        </div>
        <pre><code id="adv-preview-code">&lt;div id="komen-thread"&gt;&lt;/div&gt;
&lt;script src="${safeOrigin}/embed.js" async&gt;&lt;/script&gt;</code></pre>

        <div class="adv-meta-box" id="adv-meta-box">
          Tempel tag berikut di dalam <code style="display:inline;padding:1px 5px;border:none;">&lt;head&gt;</code> halaman website Anda:
          <code id="adv-meta-code"></code>
        </div>

        <div class="adv-btn-row">
          <button type="button" class="btn btn-primary" id="copy-adv-btn">Salin Kode Widget</button>
          <button type="button" class="btn" id="reset-adv-btn">Reset ke Default</button>
        </div>
      </div>
    </details>
  </main>

  <footer>
    <div class="wrap foot-row">
      <span>komen.web.id &bull; <a href="/kelola">Kelola Komentar</a> &bull; <a href="/pengguna">Situs Pengguna</a></span>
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
    var aiStack = document.getElementById('ai-stack');
    var aiPromptCode = document.getElementById('ai-prompt-code');
    var copyAiBtn = document.getElementById('copy-ai-btn');
    var aiNote = document.getElementById('ai-note');
    var customAiPromptCode = document.getElementById('custom-ai-prompt-code');
    var copyCustomAiBtn = document.getElementById('copy-custom-ai-btn');

    var advDomain = document.getElementById('adv-domain');
    var advGenBtn = document.getElementById('adv-gen-btn');
    var advGenNote = document.getElementById('adv-gen-note');
    var advSlug = document.getElementById('adv-slug');
    var advPerPage = document.getElementById('adv-per-page');
    var advLang = document.getElementById('adv-lang');
    var advTheme = document.getElementById('adv-theme');
    var advJsonld = document.getElementById('adv-jsonld');
    var advCustomColor = document.getElementById('adv-custom-color');
    var advColorsBox = document.getElementById('adv-colors-box');
    var advAccent = document.getElementById('adv-accent');
    var advBg = document.getElementById('adv-bg');
    var advText = document.getElementById('adv-text');
    var advAccentHex = document.getElementById('adv-accent-hex');
    var advBgHex = document.getElementById('adv-bg-hex');
    var advTextHex = document.getElementById('adv-text-hex');
    var advMetaVerify = document.getElementById('adv-meta-verify');
    var advMetaBox = document.getElementById('adv-meta-box');
    var advMetaCode = document.getElementById('adv-meta-code');
    var advPreviewCode = document.getElementById('adv-preview-code');
    var copyAdvBtn = document.getElementById('copy-adv-btn');
    var resetAdvBtn = document.getElementById('reset-adv-btn');
    var advSyncNote = document.getElementById('adv-sync-note');

    var currentDomain = '';
    var currentVerify = '';

    function sanitizeAttr(val) {
      return String(val || '').replace(/["'<>\\r\\n]+/g, '').trim();
    }

    function buildWidgetSnippet() {
      var attrs = [];
      if (currentDomain) attrs.push('data-domain="' + sanitizeAttr(currentDomain) + '"');
      var useMeta = !!(advMetaVerify && advMetaVerify.checked);
      if (currentVerify && !useMeta) {
        attrs.push('data-verify="' + sanitizeAttr(currentVerify) + '"');
      }
      var slugVal = advSlug ? sanitizeAttr(advSlug.value) : '';
      if (slugVal) attrs.push('data-slug="' + slugVal + '"');
      var langVal = advLang ? advLang.value : 'auto';
      if (langVal === 'id' || langVal === 'en') attrs.push('data-lang="' + langVal + '"');
      var themeVal = advTheme ? advTheme.value : 'light';
      if (themeVal === 'dark' || themeVal === 'auto') attrs.push('data-theme="' + themeVal + '"');
      var ppRaw = advPerPage ? parseInt(advPerPage.value, 10) : 10;
      if (!isNaN(ppRaw)) {
        var pp = Math.min(50, Math.max(1, ppRaw));
        if (pp !== 10) attrs.push('data-per-page="' + pp + '"');
      }
      if (advJsonld && !advJsonld.checked) attrs.push('data-jsonld="off"');
      if (advCustomColor && advCustomColor.checked) {
        var acc = advAccent ? sanitizeAttr(advAccent.value) : '';
        var bg = advBg ? sanitizeAttr(advBg.value) : '';
        var txt = advText ? sanitizeAttr(advText.value) : '';
        if (acc) attrs.push('data-accent="' + acc + '"');
        if (bg) attrs.push('data-bg="' + bg + '"');
        if (txt) attrs.push('data-text="' + txt + '"');
      }
      var attrStr = attrs.length ? ' ' + attrs.join(' ') : '';
      return '<div id="komen-thread"' + attrStr + '></div>\\n<script src="${safeOrigin}/embed.js" async><\\/script>';
    }

    function syncWidgetSnippet() {
      if (advColorsBox && advCustomColor) {
        advColorsBox.classList.toggle('open', !!advCustomColor.checked);
      }
      if (advAccentHex && advAccent) advAccentHex.textContent = advAccent.value;
      if (advBgHex && advBg) advBgHex.textContent = advBg.value;
      if (advTextHex && advText) advTextHex.textContent = advText.value;

      var snippet = buildWidgetSnippet();
      if (code) code.textContent = snippet;
      if (advPreviewCode) advPreviewCode.textContent = snippet;

      var useMeta = !!(advMetaVerify && advMetaVerify.checked);
      if (advMetaBox && advMetaCode) {
        if (useMeta) {
          var metaVal = currentVerify ? sanitizeAttr(currentVerify) : 'ISI_KODE_VERIFIKASI_DARI_LANGKAH_1';
          advMetaCode.textContent = '<meta name="komen-verify" content="' + metaVal + '">';
          advMetaBox.classList.add('open');
        } else {
          advMetaBox.classList.remove('open');
        }
      }
      if (advSyncNote) {
        var hasCustom = snippet.indexOf('data-slug=') !== -1 ||
          snippet.indexOf('data-lang=') !== -1 ||
          snippet.indexOf('data-theme=') !== -1 ||
          snippet.indexOf('data-per-page=') !== -1 ||
          snippet.indexOf('data-jsonld=') !== -1 ||
          snippet.indexOf('data-accent=') !== -1 ||
          useMeta;
        advSyncNote.textContent = hasCustom
          ? 'Opsi kustom aktif — tersinkron ke Langkah 2'
          : 'Tersinkron otomatis dengan Langkah 2';
      }
      updateAiPrompts();
    }

    function getCurrentSnippet() {
      return (code && code.textContent ? code.textContent.trim() : '') ||
        '<div id="komen-thread"></div>\\n<script src="${safeOrigin}/embed.js" async><\\/script>';
    }

    function updateAiPrompts() {
      var snippet = getCurrentSnippet();
      var stack = aiStack ? aiStack.value : 'auto';
      var stackHint = '';
      if (stack === 'html') {
        stackHint = 'Taruh langsung di file HTML halaman/template artikel (bukan disuntikkan belakangan lewat JavaScript).';
      } else if (stack === 'react') {
        stackHint = 'Letakkan elemen <div id="komen-thread" ...> dan tag script langsung pada template SSR/layout halaman artikel agar terbaca di HTML awal dan tidak memicu error hidrasi.';
      } else if (stack === 'php') {
        stackHint = 'Masukkan langsung ke file template view artikel (Blade/PHP/Twig) tepat di bawah isi konten artikel.';
      } else if (stack === 'cms') {
        stackHint = 'Pasang melalui blok Custom HTML atau template artikel CMS tepat di bawah isi tulisan (jangan diubah menjadi shortcode atau iframe lain).';
      } else {
        stackHint = 'Sesuaikan dengan struktur proyek website saya dan taruh langsung di HTML awal halaman/template artikel (jangan disuntikkan lewat fungsi JS terpisah bila tidak perlu).';
      }

      var domainLine = currentDomain
        ? 'Domain website saya adalah ' + currentDomain + '. '
        : '';

      var aiPrompt =
        'Tolong pasangkan kolom komentar komen.web.id di bagian bawah setiap halaman artikel/tulisan pada website saya.\\n\\n' +
        domainLine + 'Gunakan persis 2 baris kode berikut tanpa menghapus atau mengubah atributnya:\\n\\n' +
        snippet + '\\n\\n' +
        'Catatan penting:\\n' +
        '- ' + stackHint + '\\n' +
        '- Pertahankan atribut data-domain dan data-verify apa adanya agar saya bisa mengelola komentar di ${safeOrigin}/kelola.\\n' +
        '- Jangan membungkusnya dengan overflow:hidden atau tinggi tetap karena tinggi kolom komentar menyesuaikan otomatis.\\n' +
        '- Jika sudah selesai, beri tahu saya file mana yang diubah dan satu contoh URL artikel tempat widget tampil.';

      if (aiPromptCode) aiPromptCode.textContent = aiPrompt;

      var customPrompt =
        'Tolong integrasikan kolom komentar komen.web.id ke CMS buatan sendiri (custom) pada proyek ini.\\n\\n' +
        domainLine + 'Tempel persis kode berikut di template detail artikel (output HTML server/SSR) tepat di bawah isi artikel:\\n\\n' +
        snippet + '\\n\\n' +
        'Kebutuhan integrasi:\\n' +
        '- Pertahankan data-domain dan data-verify persis seperti di atas agar verifikasi kepemilikan di ${safeOrigin}/kelola langsung lolos.\\n' +
        '- Jika URL artikel bisa berubah, tambahkan atribut data-slug dinamis (misal path permanen atau slug unik artikel) agar riwayat komentar tetap menempel pada artikel yang sama.\\n' +
        '- Opsional: gunakan data-lang="id" atau data-lang="en", data-theme="light|dark|auto", dan data-per-page="10" bila diperlukan.\\n' +
        '- Pastikan tinggi container fleksibel dan tidak memotong iframe komentar.\\n' +
        '- Setelah selesai, tunjukkan file template yang diubah dan cara menguji 1 URL artikel.';

      if (customAiPromptCode) customAiPromptCode.textContent = customPrompt;

      if (aiNote) {
        if (currentDomain && currentVerify) {
          aiNote.className = 'gen-note ready';
          aiNote.textContent = 'Prompt sudah menyertakan kode khusus untuk ' + currentDomain + '.';
        } else {
          aiNote.className = 'gen-note';
          aiNote.textContent = 'Tips: isi alamat website di Langkah 1 dulu supaya kode khusus website Anda ikut masuk ke prompt.';
        }
      }
    }

    function bindCopy(targetBtn, getText, defaultLabel, doneLabel) {
      if (!targetBtn) return;
      targetBtn.addEventListener('click', function () {
        var text = getText();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            targetBtn.textContent = doneLabel;
            setTimeout(function () { targetBtn.textContent = defaultLabel; }, 1800);
          });
        }
      });
    }

    bindCopy(btn, function () { return code ? (code.textContent || '') : ''; }, 'Salin Kode', 'Kode Tersalin!');
    bindCopy(copyAdvBtn, function () { return advPreviewCode ? (advPreviewCode.textContent || '') : ''; }, 'Salin Kode Widget', 'Kode Tersalin!');
    bindCopy(copyAiBtn, function () { return aiPromptCode ? (aiPromptCode.textContent || '') : ''; }, 'Salin Prompt AI', 'Prompt Tersalin!');
    bindCopy(copyCustomAiBtn, function () { return customAiPromptCode ? (customAiPromptCode.textContent || '') : ''; }, 'Salin Prompt untuk CMS Custom', 'Prompt Tersalin!');

    [advSlug, advPerPage, advLang, advTheme, advJsonld, advCustomColor, advAccent, advBg, advText, advMetaVerify].forEach(function (el) {
      if (!el) return;
      el.addEventListener('input', syncWidgetSnippet);
      el.addEventListener('change', syncWidgetSnippet);
    });

    if (resetAdvBtn) {
      resetAdvBtn.addEventListener('click', function () {
        if (advSlug) advSlug.value = '';
        if (advPerPage) advPerPage.value = '10';
        if (advLang) advLang.value = 'auto';
        if (advTheme) advTheme.value = 'light';
        if (advJsonld) advJsonld.checked = true;
        if (advCustomColor) advCustomColor.checked = false;
        if (advAccent) advAccent.value = '#2563eb';
        if (advBg) advBg.value = '#ffffff';
        if (advText) advText.value = '#0f172a';
        if (advMetaVerify) advMetaVerify.checked = false;
        syncWidgetSnippet();
      });
    }

    if (aiStack) aiStack.addEventListener('change', updateAiPrompts);

    var installTabs = document.querySelectorAll('.install-tab');
    var installPanels = document.querySelectorAll('.install-panel');
    for (var i = 0; i < installTabs.length; i++) {
      installTabs[i].addEventListener('click', function () {
        var target = this.getAttribute('data-install-tab');
        for (var j = 0; j < installTabs.length; j++) {
          var isActive = installTabs[j] === this;
          installTabs[j].classList.toggle('active', isActive);
          installTabs[j].setAttribute('aria-selected', isActive ? 'true' : 'false');
        }
        for (var k = 0; k < installPanels.length; k++) {
          installPanels[k].classList.toggle('active', installPanels[k].id === 'panel-' + target);
        }
      });
    }

    var cmsPills = document.querySelectorAll('.cms-pill');
    var cmsGuides = document.querySelectorAll('.cms-guide');
    for (var m = 0; m < cmsPills.length; m++) {
      cmsPills[m].addEventListener('click', function () {
        var targetCms = this.getAttribute('data-cms');
        for (var n = 0; n < cmsPills.length; n++) {
          cmsPills[n].classList.toggle('active', cmsPills[n] === this);
        }
        for (var p = 0; p < cmsGuides.length; p++) {
          cmsGuides[p].classList.toggle('active', cmsGuides[p].id === 'cms-' + targetCms);
        }
      });
    }

    updateAiPrompts();

    function setGenNote(cls, text) {
      if (genNote) { genNote.className = 'gen-note' + (cls ? ' ' + cls : ''); genNote.textContent = text; }
      if (advGenNote) {
        advGenNote.className = 'adv-hint';
        advGenNote.style.color = cls === 'ready' ? 'var(--ok-text)' : cls === 'error' ? '#b91c1c' : 'var(--muted)';
        advGenNote.textContent = text;
      }
    }

    function setGenBusy(busy) {
      [genBtn, advGenBtn].forEach(function (b) {
        if (!b) return;
        b.disabled = busy;
        b.textContent = busy ? 'Membuat...' : 'Buat Kode';
      });
    }

    function generateForDomain(sourceInput) {
      var rawVal = sourceInput ? sourceInput.value : (genDomain ? genDomain.value : '');
      var raw = String(rawVal || '').trim().toLowerCase().replace(/^https?:\\/\\//, '').replace(/\\/.*$/, '').replace(/:\\d+$/, '');
      if (!raw || raw.indexOf('.') === -1) {
        setGenNote('error', 'Masukkan alamat website yang benar (contoh: blogku.com).');
        return;
      }
      if (genDomain && genDomain.value !== rawVal) genDomain.value = rawVal;
      if (advDomain && advDomain.value !== rawVal) advDomain.value = rawVal;
      setGenBusy(true);
      fetch('/api/owner/challenge?domain=' + encodeURIComponent(raw))
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (!res.ok) {
            setGenNote('error', (res.data && res.data.error) || 'Gagal membuat kode. Coba lagi.');
            return;
          }
          currentDomain = res.data.domain || '';
          currentVerify = res.data.verifyCode || '';
          if (genDomain) genDomain.value = currentDomain;
          if (advDomain) advDomain.value = currentDomain;
          syncWidgetSnippet();
          setGenNote('ready', 'Kode khusus untuk ' + res.data.domain + ' sudah siap! Tekan Salin Kode atau buka tab Pakai Prompt AI di Langkah 3.');
        })
        .catch(function () {
          setGenNote('error', 'Koneksi bermasalah. Silakan coba lagi.');
        })
        .finally(function () { setGenBusy(false); });
    }

    if (genDomain) {
      genDomain.addEventListener('input', function () {
        if (advDomain) advDomain.value = genDomain.value;
      });
      genDomain.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); generateForDomain(genDomain); }
      });
    }
    if (advDomain) {
      advDomain.addEventListener('input', function () {
        if (genDomain) genDomain.value = advDomain.value;
      });
      advDomain.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); generateForDomain(advDomain); }
      });
    }
    if (genBtn) genBtn.addEventListener('click', function () { generateForDomain(genDomain); });
    if (advGenBtn) advGenBtn.addEventListener('click', function () { generateForDomain(advDomain); });
  </script>
</body>
</html>`;
}

function sanitizeSafeSlug(rawSlug: string): string {
  const cleaned = String(rawSlug || '/').replace(/[\r\n\t]+/g, '').trim();
  if (!cleaned) return '/';
  const withSlash = cleaned.startsWith('/') ? cleaned : '/' + cleaned;
  return withSlash.replace(/^\/{2,}/, '/').slice(0, 300);
}

function formatPreviewShortDate(raw?: string): string {
  if (!raw) return '';
  try {
    const s = String(raw);
    const iso = /Z$|[+-]\d{2}:\d{2}$/.test(s) ? s : s.replace(' ', 'T') + 'Z';
    const dt = new Date(iso);
    if (isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  } catch (_e) {
    return '';
  }
}

export function renderLandingLeaderboardHTML(data?: LandingLeaderboardData): string {
  const perPage = Math.max(1, Math.min(20, Number(data?.perPage) || 10));
  const rawTotal = Math.min(100, Number(data?.totalUrls ?? data?.topUrls?.length ?? 0) || 0);
  const totalPages = Math.max(1, Math.ceil(rawTotal / perPage));
  const page = Math.max(1, Math.min(totalPages, Number(data?.page) || 1));
  const startRank = (page - 1) * perPage;

  const topUrls = (data?.topUrls || []).filter((u) => isSafePublicDomain(u.domain) && Number(u.comment_count) > 0).slice(0, perPage);
  const topDomains = (data?.topDomains || []).filter((d) => isSafePublicDomain(d.domain) && Number(d.comment_count) > 0).slice(0, 6);

  const maxUrlCount = Math.max(1, Number(data?.maxCount) || topUrls.reduce((m, u) => Math.max(m, Number(u.comment_count) || 0), 1));
  const maxDomCount = topDomains.reduce((m, d) => Math.max(m, Number(d.comment_count) || 0), 1);

  const pagerHtml = totalPages > 1
    ? `<nav class="top-pager" id="top-url-pagination" aria-label="Paginasi TOP URL">` +
        `<div class="pager-row">` +
          `<a class="pager-btn${page <= 1 ? ' disabled' : ''}" href="/?top_page=${Math.max(1, page - 1)}#top-url">&larr; Sebelumnya</a>` +
          Array.from({ length: totalPages }, (_, i) => i + 1).map((p) =>
            `<a class="pager-btn${p === page ? ' active' : ''}" href="/?top_page=${p}#top-url"${p === page ? ' aria-current="page"' : ''}>${p}</a>`
          ).join('') +
          `<a class="pager-btn${page >= totalPages ? ' disabled' : ''}" href="/?top_page=${Math.min(totalPages, page + 1)}#top-url">Berikutnya &rarr;</a>` +
        `</div>` +
        `<div class="pager-meta">Halaman ${page} dari ${totalPages} &bull; Menampilkan ${startRank + 1}&ndash;${Math.min(rawTotal, startRank + topUrls.length)} dari ${rawTotal} URL teratas (maks. 100)</div>` +
      `</nav>`
    : rawTotal > 0
      ? `<div class="pager-meta" style="margin:12px 0 26px;">Menampilkan ${topUrls.length} dari ${rawTotal} URL teratas (maks. 100)</div>`
      : '';

  const urlBlock = topUrls.length
    ? `<ul class="url-cards">${topUrls.map((u, idx) => {
        const rank = startRank + idx + 1;
        const dom = escapePublicHtml(String(u.domain).trim().toLowerCase());
        const slug = sanitizeSafeSlug(u.page_slug);
        const safeSlug = escapePublicHtml(slug);
        const count = Number(u.comment_count) || 0;
        const pct = Math.max(6, Math.round((count / maxUrlCount) * 100));
        const rankCls = rank === 1 ? 'top1' : rank === 2 ? 'top2' : rank === 3 ? 'top3' : '';

        const comments = (u.top_comments || []).slice(0, 5);
        const hasLoved = comments.some((c) => (Number(c.likes_count) || 0) > 0);
        const snipTitle = hasLoved ? '5 Komentar Terbaik' : '5 Komentar Terkini';
        const snipSub = hasLoved ? 'Diurutkan dari love terbanyak' : 'Terbaru disetujui';

        const snipsHtml = comments.length
          ? `<div class="url-snippets">` +
              `<div class="snip-head"><span>${snipTitle}</span><span style="font-weight:500;text-transform:none;letter-spacing:0;">${snipSub}</span></div>` +
              `<ul class="snip-list">${comments.map((c) => {
                const author = escapePublicHtml(String(c.author_name || 'Tamu').trim() || 'Tamu');
                const rawTxt = String(c.content || '').replace(/\s+/g, ' ').trim();
                const shortTxt = rawTxt.length > 180 ? rawTxt.slice(0, 180) + '…' : rawTxt;
                const safeTxt = escapePublicHtml(shortTxt);
                const likes = Math.max(0, Number(c.likes_count) || 0);
                const rightBadge = likes > 0
                  ? `<span class="snip-love" title="${likes} love">&hearts; ${likes.toLocaleString('id-ID')}</span>`
                  : `<span class="snip-date">${escapePublicHtml(formatPreviewShortDate(c.created_at))}</span>`;
                return `<li class="snip-item">` +
                  `<div class="snip-meta">` +
                    `<span class="snip-author-wrap"><span class="snip-author">${author}</span>${c.is_admin ? '<span class="snip-admin">Admin</span>' : ''}</span>` +
                    rightBadge +
                  `</div>` +
                  `<div class="snip-text">${safeTxt}</div>` +
                `</li>`;
              }).join('')}</ul>` +
            `</div>`
          : '';

        return `<li class="url-card">` +
          `<a class="url-row" href="https://${dom}${safeSlug}" target="_blank" rel="nofollow noreferrer">` +
            `<span class="rank-num ${rankCls}">${rank}</span>` +
            `<div class="url-info">` +
              `<div class="url-domain">${dom}</div>` +
              `<div class="url-path" title="${dom}${safeSlug}">${safeSlug}</div>` +
              `<div class="url-bar-track"><div class="url-bar-fill" style="width:${pct}%"></div></div>` +
            `</div>` +
            `<div class="url-stat"><div class="url-count">${count.toLocaleString('id-ID')}</div><div class="url-count-label">komentar</div></div>` +
          `</a>` +
          snipsHtml +
        `</li>`;
      }).join('')}</ul>${pagerHtml}`
    : `<div class="board-empty" style="margin-bottom:24px;">Belum ada artikel publik yang memiliki komentar disetujui. Pasang widget di bawah untuk mulai masuk peringkat.</div>`;

  const domainBlock = topDomains.length
    ? `<ul class="dom-grid">${topDomains.map((d, idx) => {
        const dom = escapePublicHtml(String(d.domain).trim().toLowerCase());
        const lbl = d.label ? escapePublicHtml(String(d.label).trim()) : 'Situs pengguna aktif komen.web.id';
        const count = Number(d.comment_count) || 0;
        const pages = Number(d.page_count) || 0;
        const pct = Math.max(10, Math.round((count / maxDomCount) * 100));
        const rankCls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : '';
        const pageMeta = pages > 0 ? `${pages.toLocaleString('id-ID')} halaman aktif` : 'Aktif';
        return `<li><a class="dom-card" href="https://${dom}" target="_blank" rel="nofollow noreferrer">` +
          `<div class="dom-top">` +
            `<span class="rank-num ${rankCls}">${idx + 1}</span>` +
            `<div class="dom-total">${count.toLocaleString('id-ID')} <span>komentar</span></div>` +
          `</div>` +
          `<div class="dom-name" title="${dom}">${dom}</div>` +
          `<div class="dom-label">${lbl}</div>` +
          `<div class="url-bar-track" style="margin-top:2px;"><div class="url-bar-fill" style="width:${pct}%"></div></div>` +
          `<div class="dom-meta"><span>${pageMeta}</span><span>Kunjungi &rarr;</span></div>` +
        `</a></li>`;
      }).join('')}</ul>`
    : `<div class="board-empty">Belum ada domain publik pada agregat komentar saat ini.</div>`;

  return `<section class="board-section" id="top-url" style="scroll-margin-top:82px;" aria-label="Peringkat Diskusi Teramai">
      <div class="board-head">
        <div>
          <h2>TOP 100 URL Paling Ramai Dikomentari</h2>
          <p>Halaman artikel dengan komentar disetujui terbanyak beserta 5 komentar terbaik (love terbanyak) atau 5 terkini.</p>
        </div>
        <a class="board-link" href="/pengguna">Semua situs pengguna &rarr;</a>
      </div>
      ${urlBlock}
      <div class="board-head" style="margin-top:6px;">
        <div>
          <h2>TOP Domain</h2>
          <p>Akumulasi komentar disetujui terbesar dari seluruh halaman di masing-masing domain.</p>
        </div>
      </div>
      ${domainBlock}
      <p class="board-note">Hanya menampilkan domain aktif yang disetujui tampil publik oleh admin.</p>
    </section>`;
}

export function getWorkerLandingHTML(origin: string, leaderboard?: LandingLeaderboardData): string {
  return getWorkerLandingTemplate(origin).replace('__KOMEN_LEADERBOARD__', renderLandingLeaderboardHTML(leaderboard));
}

function escapePublicHtml(str: string): string {
  return String(str == null ? '' : str).replace(/[&<>"']/g, (m) => {
    const map: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return map[m] || m;
  });
}

function isSafePublicDomain(domain: string): boolean {
  const d = String(domain || '').trim().toLowerCase();
  if (!d || d.length > 253 || !d.includes('.') || d.startsWith('.') || d.endsWith('.') || d.includes('..')) {
    return false;
  }
  return /^[a-z0-9.-]+$/.test(d);
}

export function getPublicUsersTemplate(): string {
  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Situs Pengguna — komen.web.id</title>
  <meta name="description" content="Daftar situs yang menggunakan widget komentar komen.web.id dan memilih tampil di direktori publik." />
  <style>
    :root {
      color-scheme: light;
      --bg: #f8fafc;
      --surface: #ffffff;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #475569;
      --accent: #2563eb;
      --accent-hover: #1d4ed8;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--text);
      font-size: 18px;
      line-height: 1.7;
    }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap {
      width: 100%;
      max-width: 100%;
      margin: 0 auto;
      padding: 0 clamp(24px, 5vw, 96px);
    }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      min-height: 76px;
      padding: 14px 0;
      flex-wrap: wrap;
    }
    .brand {
      font-weight: 800;
      font-size: 22px;
      color: var(--text);
      text-decoration: none;
    }
    .brand span { color: var(--accent); }
    .nav-links {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 14px 24px;
      font-size: 17px;
      font-weight: 600;
    }
    main { padding: 44px 0 64px; }
    h1 {
      margin: 0 0 12px;
      font-size: clamp(30px, 3.6vw, 44px);
      line-height: 1.2;
      letter-spacing: -0.02em;
    }
    .lead {
      margin: 0 0 32px;
      color: var(--muted);
      font-size: clamp(18px, 1.5vw, 21px);
      line-height: 1.65;
      max-width: 1080px;
    }
    .site-grid {
      list-style: none;
      margin: 0;
      padding: 0;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 18px;
    }
    .site-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 22px 24px;
      display: flex;
      flex-direction: column;
      gap: 6px;
      transition: border-color 0.15s ease;
    }
    .site-card:hover { border-color: #93c5fd; }
    .site-link {
      font-weight: 700;
      font-size: 20px;
      color: var(--accent);
      word-break: break-word;
    }
    .site-label {
      font-size: 16.5px;
      color: var(--muted);
      line-height: 1.55;
      word-break: break-word;
    }
    .empty-state {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 14px;
      padding: 40px 24px;
      text-align: center;
      color: var(--muted);
      font-size: 18px;
    }
    .note {
      margin-top: 28px;
      font-size: 16px;
      color: var(--muted);
    }
    footer {
      border-top: 1px solid var(--border);
      padding: 26px 0 38px;
      font-size: 16px;
      color: var(--muted);
    }
    .foot-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 14px;
      flex-wrap: wrap;
    }
    @media (max-width: 640px) {
      body { font-size: 17px; }
      main { padding: 28px 0 48px; }
      .site-grid { grid-template-columns: 1fr; }
      .site-card { padding: 18px 20px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap nav">
      <a class="brand" href="/">komen<span>.web.id</span></a>
      <nav class="nav-links">
        <a href="/">Beranda</a>
        <a href="/kelola">Kelola Komentar</a>
      </nav>
    </div>
  </header>

  <main class="wrap">
    <h1>Situs Pengguna</h1>
    <p class="lead">
      Daftar situs yang memakai widget komentar komen.web.id dan disetujui tampil di direktori publik.
      Semua situs baru tersimpan privat secara default sampai admin mengaktifkannya.
    </p>
    __KOMEN_SITE_LIST__
  </main>

  <footer>
    <div class="wrap foot-row">
      <span>komen.web.id &bull; <a href="/">Pasang Widget</a> &bull; <a href="/kelola">Kelola Komentar</a></span>
      <span><a href="/admin">Dashboard Admin</a></span>
    </div>
  </footer>
</body>
</html>`;
}

export function getPublicUsersHTML(_origin: string, sites: Array<{ domain: string; label?: string }>): string {
  const safeSites = (sites || []).filter((s) => isSafePublicDomain(s.domain));
  const body = safeSites.length
    ? `<ul class="site-grid">${safeSites.map((s) => {
        const dom = escapePublicHtml(String(s.domain).trim().toLowerCase());
        const lbl = s.label ? `<span class="site-label">${escapePublicHtml(String(s.label).trim())}</span>` : '';
        return `<li class="site-card"><a class="site-link" href="https://${dom}" target="_blank" rel="nofollow noreferrer">${dom}</a>${lbl}</li>`;
      }).join('')}</ul>`
    : `<div class="empty-state">Belum ada situs yang ditampilkan di direktori publik saat ini.</div>`;
  return getPublicUsersTemplate().replace('__KOMEN_SITE_LIST__', body);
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
      --muted: #475569;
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
      font-size: 17px;
      line-height: 1.65;
    }
    .hidden { display: none !important; }
    header {
      background: var(--surface);
      border-bottom: 1px solid var(--border);
    }
    .wrap {
      width: 100%;
      max-width: 100%;
      margin: 0 auto;
      padding: 0 clamp(24px, 5vw, 96px);
    }
    .nav {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px 18px;
      min-height: 74px;
      padding: 12px 0;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      text-decoration: none;
      color: var(--text);
      font-weight: 800;
      font-size: 20px;
    }
    .logo {
      width: 38px;
      height: 38px;
      border-radius: 9px;
      background: var(--accent);
      color: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 18px;
    }
    .tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      min-height: 44px;
      border: 1px solid #cbd5e1;
      background: var(--surface);
      color: var(--text);
      padding: 10px 18px;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      font-family: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .btn:hover { background: #f1f5f9; }
    .btn:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .btn-primary:hover { background: var(--accent-hover); }
    .btn-green { background: var(--green); border-color: var(--green); color: #fff; }
    .btn-green:hover { background: #047857; }
    .btn-red { background: #fef2f2; border-color: #fca5a5; color: var(--red); }
    .btn-red:hover { background: #fee2e2; }
    .tab-active { background: #eff6ff; border-color: #93c5fd; color: #1d4ed8; }
    main { padding: 32px 0 68px; }
    .login-card {
      max-width: 520px;
      margin: 48px auto;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 32px;
    }
    .login-card h1 { font-size: 26px; margin: 0 0 8px; }
    .login-card p { font-size: 17px; color: var(--muted); margin: 0 0 20px; }
    input, select {
      font: inherit;
      font-size: 17px;
      min-height: 46px;
      border: 1px solid #94a3b8;
      border-radius: 10px;
      padding: 10px 14px;
      background: #fff;
      color: var(--text);
    }
    input:focus, select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 14px;
      margin-bottom: 24px;
    }
    .stat {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 18px 20px;
    }
    .stat .label { font-size: 15.5px; color: var(--muted); font-weight: 600; }
    .stat .val { font-size: 32px; font-weight: 800; margin-top: 4px; }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px 18px;
      margin-bottom: 20px;
    }
    .toolbar-group { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
    .comment-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 14px;
    }
    .comment-card.pending { border-color: #fbbf24; }
    .comment-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      flex-wrap: wrap;
    }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 15px; color: #334155; word-break: break-word; }
    .author-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 6px; font-size: 16.5px; }
    .badge {
      font-size: 14px;
      font-weight: 700;
      padding: 3px 11px;
      border-radius: 999px;
      text-transform: capitalize;
    }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .badge-approved { background: #d1fae5; color: #065f46; }
    .badge-admin { background: #dbeafe; color: #1e40af; }
    .body {
      margin: 12px 0 16px;
      font-size: 17.5px;
      line-height: 1.65;
      white-space: pre-wrap;
      word-break: break-word;
      color: #0f172a;
    }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .reply-box {
      display: flex;
      gap: 10px;
      margin-top: 12px;
      padding: 14px;
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-radius: 10px;
      flex-wrap: wrap;
    }
    .reply-box input { flex: 1; min-width: 220px; }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 20px 22px;
      margin-bottom: 18px;
    }
    .dom-form {
      display: grid;
      grid-template-columns: 1.4fr 1.2fr 0.7fr auto;
      gap: 10px;
      margin-top: 12px;
    }
    @media (max-width: 820px) { .dom-form { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 560px) { .dom-form { grid-template-columns: 1fr; } }
    table { width: 100%; border-collapse: collapse; font-size: 16px; }
    th, td { text-align: left; padding: 14px 16px; border-bottom: 1px solid var(--border); vertical-align: middle; }
    th { font-size: 15px; font-weight: 700; color: var(--muted); background: #f8fafc; white-space: nowrap; }
    tr:last-child td { border-bottom: none; }
    .err {
      margin-top: 12px;
      font-size: 15.5px;
      color: var(--red);
      background: #fef2f2;
      border: 1px solid #fca5a5;
      padding: 10px 14px;
      border-radius: 10px;
    }
    .empty {
      background: var(--surface);
      border: 1px dashed #cbd5e1;
      border-radius: 14px;
      padding: 40px 24px;
      text-align: center;
      color: var(--muted);
      font-size: 17.5px;
    }
    .toast {
      position: fixed;
      right: 20px;
      bottom: 20px;
      background: #0f172a;
      color: #fff;
      padding: 14px 18px;
      border-radius: 10px;
      font-size: 16px;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.25);
      z-index: 50;
    }
    .toast.err { background: var(--red); color: #fff; border: none; margin: 0; }
    @media (max-width: 640px) {
      .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .toolbar-group, .toolbar-group input, .toolbar-group select { width: 100%; }
      .comment-card, .card { padding: 16px; }
      .stat .val { font-size: 26px; }
    }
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
        <div class="stat"><div class="label">Whitelist</div><div class="val" id="st-whitelist" style="font-size:24px;padding-top:6px;">OFF</div></div>
      </div>

      <div id="view-comments">
        <div class="card" style="background:#eff6ff;border-color:#bfdbfe;color:#1e3a8a;font-size:16px;padding:16px 20px;margin-bottom:18px;">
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
            <strong style="font-size:18px;">Enforce Domain Whitelist</strong>
            <div style="font-size:15.5px;color:var(--muted);" id="wl-desc">Mode terbuka: semua domain bisa memasang widget otomatis.</div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <a class="btn" href="/pengguna" target="_blank" rel="noopener noreferrer">Direktori Publik (/pengguna)</a>
            <button type="button" class="btn" id="toggle-wl-btn">Aktifkan Whitelist</button>
          </div>
        </div>

        <div class="card">
          <strong style="font-size:18px;">Daftarkan Domain</strong>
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
                <th>Terakhir Aktif</th>
                <th>Status</th>
                <th>Direktori</th>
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
                  '<span style="color:var(--muted);font-size:15px;">' + esc(c.author_email || 'no-contact') + ' &bull; #' + esc(c.id) + '</span>' +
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

      function formatShortDate(val) {
        if (!val) return '';
        var raw = String(val);
        var iso = raw.indexOf('T') === -1 && raw.indexOf(' ') !== -1 ? raw.replace(' ', 'T') + 'Z' : raw;
        var dt = new Date(iso);
        if (isNaN(dt.getTime())) return raw;
        try {
          return dt.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
        } catch (_e) {
          return raw.slice(0, 16);
        }
      }

      function renderDomains() {
        var tbody = document.getElementById('domains-body');
        if (!domains.length) {
          tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:24px;">Belum ada domain terdaftar.</td></tr>';
          return;
        }
        tbody.innerHTML = domains.map(function (d) {
          var active = Number(d.is_active) === 1 || d.is_active === true;
          var isPublic = Number(d.show_public) === 1 || d.show_public === true;
          var isVerified = Number(d.is_verified) === 1 || d.is_verified === true;
          var hits = Number(d.hit_count) || 0;
          var seenText = d.last_seen_at ? formatShortDate(d.last_seen_at) : 'Belum terdeteksi';
          var slugRaw = String(d.last_slug || '');
          var slugDisp = slugRaw.length > 34 ? slugRaw.slice(0, 34) + '…' : slugRaw;
          return '<tr>' +
            '<td>' +
              '<div class="mono" style="font-weight:600;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
                esc(d.domain) +
                (isVerified ? '<span class="badge badge-approved">Terverifikasi</span>' : '') +
              '</div>' +
              (d.label ? '<div style="font-size:15px;color:var(--muted);">' + esc(d.label) + '</div>' : '') +
            '</td>' +
            '<td><span class="badge" style="background:#f1f5f9;color:#334155;">' + esc(d.default_lang || 'auto') + '</span></td>' +
            '<td style="min-width:170px;">' +
              '<div style="font-size:15.5px;">' + esc(seenText) + '</div>' +
              (slugDisp ? '<div class="mono" style="font-size:14px;color:var(--muted);" title="' + esc(slugRaw) + '">' + esc(slugDisp) + '</div>' : '') +
              (hits > 0 ? '<div style="font-size:14px;color:var(--muted);">' + esc(hits) + '× muat</div>' : '') +
            '</td>' +
            '<td><button type="button" class="btn ' + (active ? 'btn-green' : '') + '" data-dom-act="toggle" data-domain="' + esc(d.domain) + '" data-active="' + (active ? '1' : '0') + '">' + (active ? 'Aktif' : 'Pause') + '</button></td>' +
            '<td><button type="button" class="btn ' + (isPublic ? 'btn-green' : '') + '" data-dom-act="toggle-public" data-domain="' + esc(d.domain) + '" data-public="' + (isPublic ? '1' : '0') + '">' + (isPublic ? 'Publik' : 'Privat') + '</button></td>' +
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
        if (act === 'toggle-public') {
          var nextPublic = btn.dataset.public !== '1';
          api('/api/admin/domains/' + encodeURIComponent(dom), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ show_public: nextPublic })
          }).then(function (res) {
            if (!res.ok) throw new Error();
            toast(dom + (nextPublic ? ' ditampilkan di /pengguna.' : ' disembunyikan dari /pengguna.'));
            loadAll();
          }).catch(function () { toast('Gagal mengubah visibilitas direktori.', true); });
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
