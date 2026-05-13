import type { Issue, IssueSeverity, PageMetrics } from "../types";

type RuleFn = (m: PageMetrics, all: PageMetrics[]) => Issue | Issue[] | null;

const sev = (s: IssueSeverity, base = 0) => ({
  critical: 100 + base,
  high: 70 + base,
  medium: 40 + base,
  low: 20 + base,
  info: 5 + base,
}[s]);

const rules: Array<{ id: string; fn: RuleFn }> = [
  // META BASICS
  {
    id: "meta.title.missing",
    fn: (m) =>
      m.status === 200 && !m.title
        ? {
            ruleId: "meta.title.missing",
            title: "Title-Tag fehlt",
            description:
              "Diese Seite hat keinen <title>. Der Title-Tag ist das wichtigste On-Page-SEO-Signal und das, was in Google-Ergebnissen blau angezeigt wird.",
            severity: "critical",
            category: "meta",
            url: m.url,
            fixHint: "Im Shopify-Admin: Produkt/Seite öffnen → 'Search engine listing preview' → Titel pflegen.",
            impactScore: sev("critical"),
          }
        : null,
  },
  {
    id: "meta.title.length",
    fn: (m) => {
      if (m.status !== 200 || !m.title) return null;
      if (m.titleLength < 30)
        return {
          ruleId: "meta.title.length",
          title: `Title zu kurz (${m.titleLength} Zeichen)`,
          description:
            "Titel sollten 50–60 Zeichen lang sein. Zu kurze Titel verschenken Keyword-Platz und CTR.",
          severity: "medium",
          category: "meta",
          url: m.url,
          evidence: m.title ?? undefined,
          fixHint: "Marke + Hauptkeyword + USP einbauen, z. B. 'PS5 HDMI Reparatur ab 89€ · 24h Service | Konsolen-Reparatur'.",
          impactScore: sev("medium"),
        };
      if (m.titleLength > 65)
        return {
          ruleId: "meta.title.length",
          title: `Title zu lang (${m.titleLength} Zeichen)`,
          description:
            "Google schneidet Titel über ~60 Zeichen ab. Wichtige Keywords drohen abgeschnitten zu werden.",
          severity: "medium",
          category: "meta",
          url: m.url,
          evidence: m.title ?? undefined,
          fixHint: "Auf 50–60 Zeichen kürzen. Marke ans Ende, Keyword nach vorn.",
          impactScore: sev("medium"),
        };
      return null;
    },
  },
  {
    id: "meta.description.missing",
    fn: (m) =>
      m.status === 200 && !m.metaDescription
        ? {
            ruleId: "meta.description.missing",
            title: "Meta-Description fehlt",
            description:
              "Ohne Meta-Description generiert Google das Snippet automatisch — meist schlecht für die Klickrate.",
            severity: "high",
            category: "meta",
            url: m.url,
            fixHint:
              "150–160 Zeichen, mit klarem Nutzen + CTA. Beispiel: 'Schnelle, faire Konsolen-Reparatur in Deutschland. PS5, Switch, Xbox – ab 89€, 24h Express möglich. Jetzt online beauftragen.'",
            impactScore: sev("high"),
          }
        : null,
  },
  {
    id: "meta.description.length",
    fn: (m) => {
      if (m.status !== 200 || !m.metaDescription) return null;
      if (m.metaDescriptionLength < 70)
        return {
          ruleId: "meta.description.length",
          title: `Meta-Description sehr kurz (${m.metaDescriptionLength} Zeichen)`,
          description: "Kurze Beschreibungen verschenken Snippet-Platz und CTR.",
          severity: "low",
          category: "meta",
          url: m.url,
          evidence: m.metaDescription ?? undefined,
          fixHint: "Auf 140–160 Zeichen ausbauen, Nutzen + CTA einbauen.",
          impactScore: sev("low"),
        };
      if (m.metaDescriptionLength > 165)
        return {
          ruleId: "meta.description.length",
          title: `Meta-Description zu lang (${m.metaDescriptionLength} Zeichen)`,
          description: "Über 160 Zeichen schneidet Google das Snippet ab.",
          severity: "low",
          category: "meta",
          url: m.url,
          evidence: m.metaDescription ?? undefined,
          fixHint: "Auf 140–160 Zeichen kürzen.",
          impactScore: sev("low"),
        };
      return null;
    },
  },

  // HEADINGS
  {
    id: "content.h1.missing",
    fn: (m) =>
      m.status === 200 && m.h1.length === 0
        ? {
            ruleId: "content.h1.missing",
            title: "H1-Überschrift fehlt",
            description: "Jede Seite braucht genau eine H1, die das Hauptkeyword enthält.",
            severity: "high",
            category: "content",
            url: m.url,
            fixHint: "Im Shopify-Theme prüfen, ob {{ product.title }} bzw. {{ page.title }} als <h1> ausgegeben wird.",
            impactScore: sev("high"),
          }
        : null,
  },
  {
    id: "content.h1.multiple",
    fn: (m) =>
      m.status === 200 && m.h1.length > 1
        ? {
            ruleId: "content.h1.multiple",
            title: `Mehrere H1 (${m.h1.length})`,
            description: "Mehrere H1 verwässern das Keyword-Signal. Genau eine H1 pro Seite.",
            severity: "medium",
            category: "content",
            url: m.url,
            evidence: m.h1.slice(0, 3).join(" | "),
            fixHint: "Untergeordnete H1 zu H2/H3 ändern.",
            impactScore: sev("medium"),
          }
        : null,
  },
  {
    id: "content.thin",
    fn: (m) => {
      if (m.status !== 200) return null;
      if (m.kind === "policy") return null;
      const min = m.kind === "product" ? 200 : m.kind === "collection" ? 150 : 250;
      if (m.wordCount < min)
        return {
          ruleId: "content.thin",
          title: `Dünner Content (${m.wordCount} Wörter)`,
          description:
            "Seiten unter ~250 Wörtern ranken selten. Bei Reparatur-Seiten: Vorgehen, Preise, Garantie, FAQ, Zeitrahmen erklären.",
          severity: m.kind === "product" || m.kind === "collection" ? "high" : "medium",
          category: "content",
          url: m.url,
          fixHint:
            "Pflichtblöcke: 'Was wird gemacht?', 'Preis & Dauer', 'Garantie', '3 FAQs', '1 Kundenstimme'. Mindestens 400 Wörter pro Reparatur-Service-Seite.",
          impactScore: sev(m.kind === "product" ? "high" : "medium"),
        };
      return null;
    },
  },

  // IMAGES
  {
    id: "content.images.missingAlt",
    fn: (m) => {
      if (m.imagesMissingAlt === 0) return null;
      const ratio = m.imageCount > 0 ? m.imagesMissingAlt / m.imageCount : 0;
      return {
        ruleId: "content.images.missingAlt",
        title: `${m.imagesMissingAlt} Bilder ohne Alt-Text`,
        description:
          "Alt-Texte sind Pflicht für Bilder-SEO und Barrierefreiheit. Google nutzt sie zur Bilderkennung.",
        severity: ratio > 0.5 ? "high" : "medium",
        category: "content",
        url: m.url,
        fixHint:
          "Beschreibend formulieren mit Keyword, z. B. 'PlayStation 5 mit geöffnetem HDMI-Port während der Reparatur'.",
        impactScore: sev(ratio > 0.5 ? "high" : "medium"),
      };
    },
  },

  // TECHNICAL
  {
    id: "technical.canonical.missing",
    fn: (m) =>
      m.status === 200 && !m.canonical
        ? {
            ruleId: "technical.canonical.missing",
            title: "Canonical-Tag fehlt",
            description:
              "Ohne Canonical drohen Duplicate-Content-Probleme (z. B. durch UTM-Parameter oder Varianten).",
            severity: "medium",
            category: "technical",
            url: m.url,
            fixHint: "Shopify setzt Canonicals standardmäßig — prüfe, ob ein Theme/App den Tag entfernt.",
            impactScore: sev("medium"),
          }
        : null,
  },
  {
    id: "technical.viewport.missing",
    fn: (m) =>
      m.status === 200 && !m.viewport
        ? {
            ruleId: "technical.viewport.missing",
            title: "Viewport-Meta fehlt",
            description: "Mobile-First-Index: ohne Viewport droht Mobile-Penalty.",
            severity: "high",
            category: "technical",
            url: m.url,
            fixHint: '<meta name="viewport" content="width=device-width, initial-scale=1"> ins <head>.',
            impactScore: sev("high"),
          }
        : null,
  },
  {
    id: "technical.lang.missing",
    fn: (m) =>
      m.status === 200 && (!m.lang || !m.lang.toLowerCase().startsWith("de"))
        ? {
            ruleId: "technical.lang.missing",
            title: "HTML lang fehlt oder nicht 'de'",
            description: "Für eine .de-Seite muss <html lang='de'> gesetzt sein.",
            severity: "medium",
            category: "technical",
            url: m.url,
            evidence: m.lang ?? "(leer)",
            impactScore: sev("medium"),
          }
        : null,
  },
  {
    id: "technical.https",
    fn: (m) =>
      !m.hasHttps && m.status === 200
        ? {
            ruleId: "technical.https",
            title: "Seite nicht über HTTPS",
            description: "HTTP ist ein hartes Ranking-Negativsignal.",
            severity: "critical",
            category: "technical",
            url: m.url,
            impactScore: sev("critical"),
          }
        : null,
  },
  {
    id: "technical.status",
    fn: (m) =>
      m.status !== 200 && m.status !== 0
        ? {
            ruleId: "technical.status",
            title: `HTTP ${m.status}`,
            description: "Nicht-200-Antworten verschwenden Crawl-Budget und blockieren Indexierung.",
            severity: m.status >= 500 ? "critical" : "high",
            category: "technical",
            url: m.url,
            impactScore: sev(m.status >= 500 ? "critical" : "high"),
          }
        : null,
  },

  // OPEN GRAPH (Social CTR + Conversion)
  {
    id: "meta.og.missing",
    fn: (m) => {
      if (m.status !== 200) return null;
      const missing: string[] = [];
      if (!m.ogTitle) missing.push("og:title");
      if (!m.ogDescription) missing.push("og:description");
      if (!m.ogImage) missing.push("og:image");
      if (missing.length === 0) return null;
      return {
        ruleId: "meta.og.missing",
        title: `Open-Graph-Tags fehlen: ${missing.join(", ")}`,
        description:
          "Ohne OG-Tags wird die Seite in WhatsApp/Facebook/Instagram unattraktiv geteilt — direkter Conversion-Hebel.",
        severity: "medium",
        category: "meta",
        url: m.url,
        impactScore: sev("medium"),
      };
    },
  },

  // SCHEMA / RICH RESULTS
  {
    id: "schema.product.missing",
    fn: (m) =>
      m.kind === "product" && m.status === 200 && !m.hasProductSchema
        ? {
            ruleId: "schema.product.missing",
            title: "Product-Schema fehlt auf Produktseite",
            description:
              "Ohne Product-JSON-LD keine Rich Snippets (Preis, Verfügbarkeit, Sterne) in Google. Direkter CTR-Verlust.",
            severity: "high",
            category: "schema",
            url: m.url,
            fixHint:
              "Shopify-Themes haben das meist eingebaut. Prüfe theme.liquid → product-template.liquid auf 'application/ld+json' mit @type Product.",
            impactScore: sev("high"),
          }
        : null,
  },
  {
    id: "schema.review.missing",
    fn: (m) =>
      m.kind === "product" && m.status === 200 && !m.hasReviewSchema
        ? {
            ruleId: "schema.review.missing",
            title: "Bewertungs-Schema fehlt",
            description:
              "Sterne in den SERPs erhöhen die CTR um 20–35%. Bei einem Reparatur-Service ist Trust das #1-Conversion-Signal.",
            severity: "high",
            category: "schema",
            url: m.url,
            fixHint:
              "Bewertungs-App (Judge.me, Loox, Stamped) installieren und AggregateRating-Schema aktivieren.",
            impactScore: sev("high"),
          }
        : null,
  },
  {
    id: "schema.faq.missing",
    fn: (m) => {
      if (m.status !== 200) return null;
      if (m.kind !== "product" && m.kind !== "collection" && m.kind !== "page" && m.kind !== "article") return null;
      if (m.hasFaqSchema) return null;
      return {
        ruleId: "schema.faq.missing",
        title: "FAQ-Schema fehlt",
        description:
          "FAQ-Rich-Snippets vergrößern den SERP-Footprint massiv und beantworten typische Reparatur-Fragen direkt.",
        severity: "medium",
        category: "schema",
        url: m.url,
        fixHint:
          "Block mit 3–5 FAQs (Garantie, Dauer, Versand) anlegen und FAQPage-JSON-LD einbinden — Snippet im Tool unter 'Schema'.",
        impactScore: sev("medium"),
      };
    },
  },
  {
    id: "schema.localbusiness.missing",
    fn: (m, all) => {
      if (m.kind !== "home") return null;
      if (m.hasLocalBusinessSchema) return null;
      return {
        ruleId: "schema.localbusiness.missing",
        title: "LocalBusiness-Schema auf Startseite fehlt",
        description:
          "Für eine Reparatur-Werkstatt ist LocalBusiness-JSON-LD entscheidend für lokale Sichtbarkeit und Google-Maps-Pack.",
        severity: "high",
        category: "schema",
        url: m.url,
        fixHint:
          "JSON-LD mit @type 'ElectronicsStore' oder 'LocalBusiness' inkl. Adresse, Öffnungszeiten, Telefon — Snippet im Tool unter 'Schema'.",
        impactScore: sev("high"),
      };
    },
  },
  {
    id: "schema.breadcrumb.missing",
    fn: (m) => {
      if (m.status !== 200) return null;
      if (m.kind === "home") return null;
      if (m.hasBreadcrumbSchema) return null;
      return {
        ruleId: "schema.breadcrumb.missing",
        title: "Breadcrumb-Schema fehlt",
        description: "Breadcrumb-Snippets ersetzen die URL in den SERPs durch eine lesbare Navigation.",
        severity: "low",
        category: "schema",
        url: m.url,
        impactScore: sev("low"),
      };
    },
  },

  // PERFORMANCE PROXY
  {
    id: "performance.slow",
    fn: (m) =>
      m.loadTimeMs > 3500
        ? {
            ruleId: "performance.slow",
            title: `Langsame Antwort (${m.loadTimeMs} ms TTFB+HTML)`,
            description:
              "Über 3,5 s bis zum HTML — Core Web Vitals werden darunter leiden. Mobile Conversion sinkt um ~20% pro zusätzlicher Sekunde.",
            severity: m.loadTimeMs > 6000 ? "high" : "medium",
            category: "performance",
            url: m.url,
            fixHint:
              "Apps prüfen (jede Shopify-App = JS-Overhead), Bilder zu WebP/AVIF, Lazy-Loading aktivieren, ungenutzte Theme-Sections entfernen.",
            impactScore: sev(m.loadTimeMs > 6000 ? "high" : "medium"),
          }
        : null,
  },
  {
    id: "performance.heavy",
    fn: (m) =>
      m.contentLength > 800_000
        ? {
            ruleId: "performance.heavy",
            title: `Sehr großes HTML (${Math.round(m.contentLength / 1024)} KB)`,
            description: "HTML-Größe > 800 KB deutet auf Inline-Scripts/CSS, viele Apps oder XXL-Produktbeschreibungen hin.",
            severity: "medium",
            category: "performance",
            url: m.url,
            impactScore: sev("medium"),
          }
        : null,
  },

  // CONVERSION-SIGNALS (eigene Heuristiken für Reparatur-Shops)
  {
    id: "conversion.trust.missing",
    fn: (m) => {
      if (m.kind !== "home" && m.kind !== "product") return null;
      if (m.status !== 200) return null;
      const html = (m.title || "") + " " + (m.metaDescription || "") + " " + m.h1.join(" ") + " " + m.h2.join(" ");
      const lc = html.toLowerCase();
      const hasTrustSignal = /(garantie|gewährleistung|jahre erfahrung|trustpilot|trusted shops|tüv|zertif|bewertung|sterne|kundenbewertung)/i.test(lc);
      if (hasTrustSignal) return null;
      return {
        ruleId: "conversion.trust.missing",
        title: "Trust-Signal in Headlines/Meta nicht sichtbar",
        description:
          "Auf Reparatur-Seiten ist Vertrauen die #1-Conversion-Hürde. Garantie, Trusted-Shops-Siegel, Sternebewertung sollten in H1/H2 oder Meta auftauchen.",
        severity: "high",
        category: "conversion",
        url: m.url,
        fixHint:
          "USP-Block direkt unter H1: '✔ 24 Monate Garantie  ✔ TÜV-zertifiziert  ✔ 4.9★ bei Trusted Shops  ✔ Versand kostenlos'.",
        impactScore: sev("high"),
      };
    },
  },
  {
    id: "conversion.cta.weak",
    fn: (m) => {
      if (m.kind !== "product" && m.kind !== "home" && m.kind !== "collection") return null;
      if (m.status !== 200) return null;
      const headings = (m.h1.join(" ") + " " + m.h2.join(" ")).toLowerCase();
      const ctaWords = /(reparatur beauftragen|jetzt einsenden|reparatur starten|jetzt buchen|kostenvoranschlag|jetzt bestellen|in den warenkorb)/i;
      if (ctaWords.test(headings)) return null;
      return {
        ruleId: "conversion.cta.weak",
        title: "Kein klarer Conversion-CTA in den Headlines",
        description:
          "Headings führen den Nutzer. Ohne klaren Handlungs-CTA in H1/H2 (z. B. 'Reparatur jetzt beauftragen') sinkt die Klickrate auf den Bestell-Button.",
        severity: "medium",
        category: "conversion",
        url: m.url,
        fixHint:
          "H2 unter dem ersten Absatz: 'PS5 Reparatur jetzt online beauftragen — kostenloser Rückversand'.",
        impactScore: sev("medium"),
      };
    },
  },
  {
    id: "conversion.phone.missing",
    fn: (m) => {
      if (m.kind !== "home" && m.kind !== "page") return null;
      if (m.status !== 200) return null;
      const all = (m.h1.join(" ") + " " + m.h2.join(" ") + " " + (m.metaDescription || "")).toLowerCase();
      const hasPhone = /(\+49|0\d{2,4}[\s/-]\d|tel\.)/i.test(all);
      if (hasPhone) return null;
      return {
        ruleId: "conversion.phone.missing",
        title: "Telefonnummer nicht im sichtbaren Heading-Bereich",
        description:
          "Für Reparatur-Käufer ist eine sichtbare Telefonnummer (oder WhatsApp-Link) ein starkes Trust- und Conversion-Signal.",
        severity: "low",
        category: "conversion",
        url: m.url,
        impactScore: sev("low"),
      };
    },
  },

  // SITE-WIDE INTERNAL LINKING
  {
    id: "links.orphan",
    fn: (m, all) => {
      if (m.kind === "home" || m.status !== 200) return null;
      if (m.kind === "policy") return null;
      let inboundCount = 0;
      const target = m.url.replace(/\/$/, "");
      for (const p of all) {
        if (p.url === m.url) continue;
        if (p.internalLinks > 0 && p.url !== m.url) {
          // we don't have full link graph; use heuristic: pages with few internal links + non-home
          inboundCount += 0;
        }
      }
      if (m.internalLinks < 5) {
        return {
          ruleId: "links.orphan",
          title: `Wenig interne Links auf der Seite (${m.internalLinks})`,
          description:
            "Seiten mit wenig internen Links bekommen kaum Link-Equity und ranken schlechter. Verlinke verwandte Reparaturen untereinander.",
          severity: "low",
          category: "links",
          url: m.url,
          fixHint:
            "Block 'Weitere Reparaturen' / 'Ähnliche Services' am Seitenende mit 4–8 Links auf verwandte Konsolen-Reparaturen.",
          impactScore: sev("low"),
        };
      }
      return null;
    },
  },
];

export function runRules(metrics: PageMetrics[]): Issue[] {
  const issues: Issue[] = [];
  for (const m of metrics) {
    for (const r of rules) {
      try {
        const out = r.fn(m, metrics);
        if (!out) continue;
        if (Array.isArray(out)) issues.push(...out);
        else issues.push(out);
      } catch {}
    }
  }
  return issues;
}

export function computeScore(metrics: PageMetrics[], issues: Issue[]): { overall: number; breakdown: Record<string, number> } {
  const categories = ["meta", "content", "schema", "links", "performance", "conversion", "technical"] as const;
  const max = metrics.length || 1;
  const breakdown: Record<string, number> = {};
  for (const cat of categories) {
    const catIssues = issues.filter((i) => i.category === cat);
    const penalty = catIssues.reduce((acc, i) => {
      const w = i.severity === "critical" ? 10 : i.severity === "high" ? 6 : i.severity === "medium" ? 3 : i.severity === "low" ? 1 : 0;
      return acc + w;
    }, 0);
    const normalized = Math.max(0, 100 - Math.round((penalty / max) * 8));
    breakdown[cat] = Math.min(100, normalized);
  }
  const overall = Math.round(
    Object.values(breakdown).reduce((a, b) => a + b, 0) / Object.keys(breakdown).length
  );
  return { overall, breakdown };
}
