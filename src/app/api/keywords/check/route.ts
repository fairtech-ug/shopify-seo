import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { checkRanking, listKeywords, saveRanking, seedKeywords } from "@/lib/keywords";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST() {
  seedKeywords();
  const kws = listKeywords();
  const domain = config.siteUrl;
  for (const k of kws) {
    const r = await checkRanking(k.term, domain);
    saveRanking(k.id, r.position, r.url);
    await new Promise((r) => setTimeout(r, 600));
  }
  return NextResponse.redirect(new URL("/keywords", config.siteUrl.startsWith("http") ? "http://localhost:3000" : "http://localhost:3000"));
}
