import { getDb } from "./db";

export interface Keyword {
  id: number;
  term: string;
  intent: "transactional" | "informational" | "local" | "navigational";
  priority: 1 | 2 | 3 | 4 | 5;
  targetUrl: string | null;
  notes: string | null;
}

// Hochpriorisierte Seed-Keywords für konsolen-reparatur.de
// Geclustert nach Intent + Konsolen-Modell + lokale Varianten
export const SEED_KEYWORDS: Omit<Keyword, "id">[] = [
  // PS5 — transaktional
  { term: "ps5 reparatur", intent: "transactional", priority: 5, targetUrl: "/collections/ps5", notes: "Top-Conversion-Keyword" },
  { term: "ps5 hdmi reparatur", intent: "transactional", priority: 5, targetUrl: "/products/ps5-hdmi-reparatur", notes: "Häufigster PS5-Defekt" },
  { term: "ps5 disc laufwerk reparatur", intent: "transactional", priority: 4, targetUrl: "/products/ps5-laufwerk-reparatur", notes: null },
  { term: "ps5 lüfter reparatur", intent: "transactional", priority: 3, targetUrl: "/products/ps5-luefter-reparatur", notes: null },
  { term: "ps5 startet nicht reparatur", intent: "transactional", priority: 4, targetUrl: "/collections/ps5", notes: null },
  { term: "ps5 controller reparatur", intent: "transactional", priority: 4, targetUrl: "/products/ps5-controller-reparatur", notes: null },
  { term: "ps5 drift fix", intent: "transactional", priority: 4, targetUrl: "/products/ps5-controller-reparatur", notes: "DualSense Drift" },

  // PS4
  { term: "ps4 reparatur", intent: "transactional", priority: 4, targetUrl: "/collections/ps4", notes: null },
  { term: "ps4 hdmi reparatur", intent: "transactional", priority: 4, targetUrl: "/products/ps4-hdmi-reparatur", notes: null },
  { term: "ps4 laufwerk reparatur", intent: "transactional", priority: 3, targetUrl: "/products/ps4-laufwerk-reparatur", notes: null },
  { term: "ps4 controller reparatur", intent: "transactional", priority: 3, targetUrl: "/products/ps4-controller-reparatur", notes: null },

  // Nintendo Switch
  { term: "nintendo switch reparatur", intent: "transactional", priority: 5, targetUrl: "/collections/switch", notes: "Drift = Massengeschäft" },
  { term: "joy con drift reparatur", intent: "transactional", priority: 5, targetUrl: "/products/joycon-drift-reparatur", notes: "Volumen-Keyword" },
  { term: "switch joy con reparatur", intent: "transactional", priority: 5, targetUrl: "/products/joycon-drift-reparatur", notes: null },
  { term: "switch display reparatur", intent: "transactional", priority: 4, targetUrl: "/products/switch-display-reparatur", notes: null },
  { term: "switch oled reparatur", intent: "transactional", priority: 3, targetUrl: "/collections/switch", notes: null },
  { term: "switch lite reparatur", intent: "transactional", priority: 3, targetUrl: "/collections/switch", notes: null },
  { term: "switch lädt nicht", intent: "transactional", priority: 4, targetUrl: "/collections/switch", notes: "Lade-Buchse Defekt" },

  // Xbox
  { term: "xbox series x reparatur", intent: "transactional", priority: 4, targetUrl: "/collections/xbox", notes: null },
  { term: "xbox one reparatur", intent: "transactional", priority: 3, targetUrl: "/collections/xbox", notes: null },
  { term: "xbox hdmi reparatur", intent: "transactional", priority: 4, targetUrl: "/products/xbox-hdmi-reparatur", notes: null },
  { term: "xbox controller reparatur", intent: "transactional", priority: 3, targetUrl: "/products/xbox-controller-reparatur", notes: null },

  // Generisch / Brand
  { term: "konsolen reparatur", intent: "transactional", priority: 5, targetUrl: "/", notes: "Brand-Hauptbegriff" },
  { term: "konsole reparieren lassen", intent: "transactional", priority: 4, targetUrl: "/", notes: null },
  { term: "spielkonsole reparatur", intent: "transactional", priority: 3, targetUrl: "/", notes: null },
  { term: "konsole einschicken reparatur", intent: "transactional", priority: 4, targetUrl: "/pages/so-funktionierts", notes: null },

  // Lokal (Top-Städte)
  { term: "ps5 reparatur berlin", intent: "local", priority: 3, targetUrl: "/", notes: null },
  { term: "ps5 reparatur münchen", intent: "local", priority: 3, targetUrl: "/", notes: null },
  { term: "ps5 reparatur hamburg", intent: "local", priority: 3, targetUrl: "/", notes: null },
  { term: "ps5 reparatur köln", intent: "local", priority: 3, targetUrl: "/", notes: null },
  { term: "konsolen reparatur in der nähe", intent: "local", priority: 4, targetUrl: "/", notes: "Geo-Intent" },

  // Informational (Top-of-Funnel, FAQ-Content)
  { term: "warum ist meine ps5 so laut", intent: "informational", priority: 2, targetUrl: "/blogs/news", notes: "Lüfter/Wärmeleitpaste" },
  { term: "ps5 hdmi port kaputt", intent: "informational", priority: 3, targetUrl: "/blogs/news", notes: null },
  { term: "joy con drift was tun", intent: "informational", priority: 3, targetUrl: "/blogs/news", notes: null },
  { term: "xbox controller stick driftet", intent: "informational", priority: 2, targetUrl: "/blogs/news", notes: null },
  { term: "ps4 lüfter laut", intent: "informational", priority: 2, targetUrl: "/blogs/news", notes: null },

  // Conversion-Modifier
  { term: "ps5 reparatur kosten", intent: "transactional", priority: 4, targetUrl: "/collections/ps5", notes: null },
  { term: "ps5 reparatur preis", intent: "transactional", priority: 3, targetUrl: "/collections/ps5", notes: null },
  { term: "konsole reparatur garantie", intent: "informational", priority: 2, targetUrl: "/pages/garantie", notes: null },
  { term: "ps5 reparatur express", intent: "transactional", priority: 3, targetUrl: "/collections/ps5", notes: null },
];

export function seedKeywords() {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT OR IGNORE INTO keywords (term, intent, priority, target_url, notes) VALUES (?, ?, ?, ?, ?)`
  );
  const tx = db.transaction(() => {
    for (const k of SEED_KEYWORDS) {
      stmt.run(k.term, k.intent, k.priority, k.targetUrl, k.notes);
    }
  });
  tx();
}

export function listKeywords(): Keyword[] {
  const db = getDb();
  return db.prepare(`SELECT * FROM keywords ORDER BY priority DESC, term ASC`).all() as any;
}

export function addKeyword(k: Omit<Keyword, "id">): void {
  getDb().prepare(
    `INSERT OR IGNORE INTO keywords (term, intent, priority, target_url, notes) VALUES (?, ?, ?, ?, ?)`
  ).run(k.term, k.intent, k.priority, k.targetUrl, k.notes);
}

export function deleteKeyword(id: number): void {
  getDb().prepare(`DELETE FROM keywords WHERE id = ?`).run(id);
}

// Lightweight "ranking check" — fetches DuckDuckGo HTML (no API, low quality but free)
// Result kann als Indikator dienen; für Produktion: SerpAPI/Sistrix/etc.
export async function checkRanking(term: string, domain: string): Promise<{ position: number | null; url: string | null }> {
  const q = encodeURIComponent(term + " site:" + domain.replace(/^https?:\/\//, "").replace(/\/$/, ""));
  try {
    const res = await fetch(`https://html.duckduckgo.com/html/?q=${q}`, {
      headers: { "User-Agent": "Mozilla/5.0 KonsolenReparaturSEOBot" },
    });
    if (!res.ok) return { position: null, url: null };
    const html = await res.text();
    const re = /<a[^>]+class="result__a"[^>]+href="([^"]+)"/g;
    let m: RegExpExecArray | null;
    let pos = 0;
    while ((m = re.exec(html)) !== null) {
      pos++;
      const u = decodeURIComponent(m[1]);
      if (u.includes(domain.replace(/^https?:\/\//, ""))) {
        return { position: pos, url: u };
      }
      if (pos >= 30) break;
    }
    return { position: null, url: null };
  } catch {
    return { position: null, url: null };
  }
}

export function saveRanking(keywordId: number, position: number | null, url: string | null) {
  getDb().prepare(
    `INSERT INTO keyword_rankings (keyword_id, position, url, checked_at) VALUES (?, ?, ?, ?)`
  ).run(keywordId, position, url, new Date().toISOString());
}

export function getLatestRankings(): Array<Keyword & { position: number | null; checkedAt: string | null; foundUrl: string | null }> {
  const db = getDb();
  return db.prepare(
    `SELECT k.*, r.position AS position, r.checked_at AS checkedAt, r.url AS foundUrl
     FROM keywords k
     LEFT JOIN keyword_rankings r ON r.id = (
       SELECT id FROM keyword_rankings WHERE keyword_id = k.id ORDER BY id DESC LIMIT 1
     )
     ORDER BY k.priority DESC, k.term ASC`
  ).all() as any;
}
