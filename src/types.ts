export type TabKey = 'preview' | 'admin' | 'domains' | 'setup';

export interface CommentRecord {
  id: number;
  domain: string;
  page_slug: string;
  parent_id: number | null;
  author_name: string;
  author_email: string;
  content: string;
  is_admin: number;
  status: 'pending' | 'approved';
  created_at: string;
}

export interface DomainRecord {
  domain: string;
  label: string;
  default_lang: 'auto' | 'id' | 'en';
  is_active: boolean;
  created_at: string;
  commentCount?: number;
  pendingCount?: number;
}

export interface NotificationLog {
  id: string;
  comment_id: number;
  channel: 'telegram' | 'resend';
  delivery: 'sent' | 'simulated' | 'failed';
  domain: string;
  slug: string;
  lang: 'ID' | 'EN';
  preview: string;
  created_at: string;
  resolved?: 'approved' | 'deleted';
}

export interface PublicConfig {
  apiBase: string;
  authRequired: boolean;
  enforceWhitelist: boolean;
  cacheEntries: number;
  integrations: {
    turnstile: boolean;
    telegram: boolean;
    resend: boolean;
  };
  schemaReady: boolean;
}

export interface AdminStats {
  total: number;
  pending: number;
  approved: number;
  domains: number;
  cacheEntries: number;
}
