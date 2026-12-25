export type TabKey = 'preview' | 'admin' | 'telemetry' | 'seeder' | 'importer' | 'domains' | 'setup' | 'footer';

export interface FooterCustomLink {
  id: string;
  label: string;
  url: string;
  column: 1 | 2 | 3;
  isExternal?: boolean;
  isNoindex?: boolean;
}

export interface FooterConfig {
  customText?: string;
  customLinks?: FooterCustomLink[];
}
export type SeedStructure = 'mixed' | 'plain' | 'nested';
export type SeedTone = 'natural' | 'curious' | 'expert' | 'supportive';

export interface SeedReplyInput {
  author_name: string;
  content: string;
  is_admin?: boolean;
  likes_count?: number;
  hours_ago?: number;
}

export interface SeedThreadInput {
  author_name: string;
  content: string;
  is_admin?: boolean;
  likes_count?: number;
  hours_ago?: number;
  replies?: SeedReplyInput[];
}

export interface SeedTargetUrl {
  domain: string;
  slug: string;
  url: string;
  label: string;
  defaultLang: 'auto' | 'id' | 'en';
  approvedCount: number;
  pendingCount: number;
  totalCount: number;
  hitCount: number;
  lastActivityAt: string;
}

export interface CommentRecord {
  id: number;
  domain: string;
  page_slug: string;
  parent_id: number | null;
  author_name: string;
  author_email: string;
  content: string;
  is_admin: number;
  likes_count?: number;
  status: 'pending' | 'approved';
  created_at: string;
}

export interface DomainRecord {
  domain: string;
  label: string;
  default_lang: 'auto' | 'id' | 'en';
  is_active: boolean;
  show_public?: boolean;
  verify_code?: string;
  is_verified?: boolean;
  last_slug?: string | null;
  last_seen_at?: string | null;
  hit_count?: number;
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
  hasGeminiKey?: boolean;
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

export interface AdminCounts {
  pending: number;
  approved: number;
  all: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
}

export interface TelemetryCooccupancyRow {
  net: string;
  guests: number;
  comments: number;
  cities: string | null;
}

export interface TelemetryCityRow {
  country_code: string;
  city: string;
  count: number;
}

export interface TelemetryBucketRow {
  bucket: number;
  label: string;
  hits: number;
}

export interface TelemetryReport {
  schemaVersion: number;
  saltConfigured: boolean;
  summary: {
    totalComments: number;
    withNetwork: number;
    withCity: number;
    withScreen: number;
    mobileComments: number;
    widgetOpens: number;
    widgetGenerates: number;
    approves: number;
  };
  cooccupancy: TelemetryCooccupancyRow[];
  cities: TelemetryCityRow[];
  screenBuckets: {
    guest: TelemetryBucketRow[];
    webmaster: TelemetryBucketRow[];
  };
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}
