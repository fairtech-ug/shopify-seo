export type PageKind =
  | "home"
  | "product"
  | "collection"
  | "page"
  | "blog"
  | "article"
  | "policy"
  | "other";

export interface CrawledPage {
  url: string;
  status: number;
  kind: PageKind;
  html: string;
  loadTimeMs: number;
  contentLength: number;
  fetchedAt: string;
}

export interface PageMetrics {
  url: string;
  kind: PageKind;
  status: number;
  title: string | null;
  titleLength: number;
  metaDescription: string | null;
  metaDescriptionLength: number;
  canonical: string | null;
  robots: string | null;
  lang: string | null;
  viewport: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  twitterCard: string | null;
  h1: string[];
  h2: string[];
  wordCount: number;
  imageCount: number;
  imagesMissingAlt: number;
  internalLinks: number;
  externalLinks: number;
  jsonLdTypes: string[];
  hasFaqSchema: boolean;
  hasProductSchema: boolean;
  hasLocalBusinessSchema: boolean;
  hasBreadcrumbSchema: boolean;
  hasOrganizationSchema: boolean;
  hasReviewSchema: boolean;
  hasHttps: boolean;
  loadTimeMs: number;
  contentLength: number;
}

export type IssueSeverity = "critical" | "high" | "medium" | "low" | "info";

export interface Issue {
  ruleId: string;
  title: string;
  description: string;
  severity: IssueSeverity;
  category: "meta" | "content" | "schema" | "links" | "performance" | "conversion" | "technical";
  url: string;
  evidence?: string;
  fixSnippet?: string;
  fixHint?: string;
  impactScore: number;
}

export interface AuditResult {
  siteUrl: string;
  startedAt: string;
  finishedAt: string;
  pagesAudited: number;
  overallScore: number;
  scoreBreakdown: Record<string, number>;
  issues: Issue[];
  pages: PageMetrics[];
}
