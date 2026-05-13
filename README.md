# Konsolen-Reparatur SEO

Schlankes, lokales SEO- & Conversion-Tool für den Shopify-Shop **[konsolen-reparatur.de](https://konsolen-reparatur.de)**.

## Was es macht

- **Crawl & Audit** — besucht alle URLs aus der Sitemap, prüft 20+ SEO- und Conversion-Regeln, speichert alles lokal in SQLite
- **Priorisierte Probleme** — sortiert nach Impact, mit Copy-Paste-Fix-Vorschlägen
- **Schema-Generator** — fertige JSON-LD-Snippets für `LocalBusiness`, `FAQ`, `Service`, `Breadcrumb` mit Reparatur-spezifischen Presets
- **Core Web Vitals** — Google PageSpeed Insights (mobile + desktop) für die wichtigsten Seiten
- **Keyword-Tracker** — 40+ vorpriorisierte Konsolen-Reparatur-Keywords (PS5, Switch, Xbox + lokal), Ranking-Indikator via DuckDuckGo

## Was es speziell für Konsolen-Reparatur macht

- Trust-Signal-Heuristik (Garantie, Trusted-Shops, Bewertungen) wird auf Startseite und Produktseiten geprüft
- CTA-Erkennung in Headlines („Reparatur jetzt beauftragen", „Kostenvoranschlag" usw.)
- LocalBusiness-Schema-Vorlage als `ElectronicsStore` mit Öffnungszeiten/Bewertung
- FAQ-Presets zu Dauer, Garantie, Preisen, Versand, Spielständen
- Seed-Keywords abgestimmt auf Massendefekte: PS5 HDMI, Joy-Con-Drift, Switch-Lade-Buchse, Xbox-Controller etc.

## Schnellstart

```bash
cp .env.example .env
# .env editieren — SITE_URL ist schon gesetzt
npm install
npm run dev
# → http://localhost:3000
```

Im Dashboard auf **„Audit jetzt starten"** klicken. Dauer: 30–90 Sekunden je nach Sitemap-Größe.

### CLI

```bash
npm run crawl                                   # Audit gegen SITE_URL
npm run crawl -- https://anderer-shop.de        # Audit gegen anderen Shop
npm run seed                                    # Keyword-Liste neu schreiben
```

## Konfiguration

In `.env`:

| Variable | Default | Zweck |
|---|---|---|
| `SITE_URL` | `https://konsolen-reparatur.de` | Ziel-Shop |
| `PAGESPEED_API_KEY` | _(leer)_ | Optional, höheres Tageskontingent |
| `CRAWL_MAX_PAGES` | `200` | Maximum pro Lauf |
| `CRAWL_CONCURRENCY` | `4` | Parallele Requests |
| `DATABASE_PATH` | `./data/seo.db` | Lokale SQLite-DB |

## Architektur

```
src/
  lib/
    crawler.ts          # sitemap.xml-Discovery + Page-Fetcher (cheerio)
    audit/
      rules.ts          # 20+ Regeln (Meta, Content, Schema, Conversion, etc.)
      index.ts          # Orchestrator + Score
    schema-generator.ts # JSON-LD-Builder + Repair-Presets
    keywords.ts         # Seed-Keywords + Ranking-Check (DuckDuckGo)
    pagespeed.ts        # Google PageSpeed Insights API
    db.ts               # better-sqlite3 + Migrationen
  app/
    page.tsx            # Dashboard
    audit/              # Seitenliste
    issues/             # Probleme + Filter
    keywords/           # Keyword-Tracker
    pagespeed/          # Core Web Vitals
    schema/             # Schema-Generator-UI
    api/                # Backend-Routen
```

## Wie geht's weiter? (Roadmap-Ideen)

- **Auto-Fix** via Shopify Admin API: 1-Klick-Patch für Title/Meta/Alt
- **Wettbewerbs-Tracking**: SERP-Vergleich gegen die Top-3 anderer Repair-Anbieter
- **AI-Content-Vorschläge**: Pflichtblöcke pro Produktseite automatisch generieren
- **Local-Pack-Monitor**: Google-Maps-Ranking pro Stadt + Service
- **A/B-Test-Hook**: Title/Meta-Varianten messen statt raten
