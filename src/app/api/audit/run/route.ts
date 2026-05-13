import { NextResponse } from "next/server";
import { runAudit } from "@/lib/audit";
import { config } from "@/lib/config";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function POST() {
  try {
    const r = await runAudit(config.siteUrl);
    return NextResponse.json({
      ok: true,
      pagesAudited: r.pagesAudited,
      overallScore: r.overallScore,
      issuesCount: r.issues.length,
    });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
