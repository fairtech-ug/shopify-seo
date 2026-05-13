import { runAudit } from "../src/lib/audit";
import { config } from "../src/lib/config";

async function main() {
  const url = process.argv[2] || config.siteUrl;
  console.log(`Crawl & Audit für ${url} ...`);
  const r = await runAudit(url, (msg, d, t) => {
    process.stdout.write(`\r${msg}: ${d}/${t}        `);
  });
  console.log("\n");
  console.log(`Seiten: ${r.pagesAudited}`);
  console.log(`Score: ${r.overallScore}/100`);
  console.log(`Probleme: ${r.issues.length} (Kritisch+Hoch: ${r.issues.filter((i) => i.severity === "critical" || i.severity === "high").length})`);
  console.log("\nTop 10 Probleme:");
  for (const i of r.issues.slice(0, 10)) {
    console.log(`  [${i.severity.toUpperCase()}] ${i.title}  →  ${i.url}`);
  }
  console.log("\nDashboard öffnen: npm run dev → http://localhost:3000");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
