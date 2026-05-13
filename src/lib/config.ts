export const config = {
  siteUrl: process.env.SITE_URL || "https://konsolen-reparatur.de",
  pagespeedApiKey: process.env.PAGESPEED_API_KEY || "",
  crawl: {
    maxPages: Number(process.env.CRAWL_MAX_PAGES || 200),
    concurrency: Number(process.env.CRAWL_CONCURRENCY || 4),
    userAgent:
      process.env.CRAWL_USER_AGENT ||
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Safari/537.36 KonsolenReparaturSEOBot/1.0",
    timeoutMs: 15000,
  },
  dbPath: process.env.DATABASE_PATH || "./data/seo.db",
} as const;
