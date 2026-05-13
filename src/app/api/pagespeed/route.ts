import { NextResponse } from "next/server";
import { runPageSpeed } from "@/lib/pagespeed";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

export async function POST(req: Request) {
  try {
    const { url, strategy } = (await req.json()) as { url: string; strategy?: "mobile" | "desktop" };
    if (!url) return NextResponse.json({ error: "url required" }, { status: 400 });
    const r = await runPageSpeed(url, strategy ?? "mobile");
    return NextResponse.json({ ok: true, result: r });
  } catch (e) {
    return NextResponse.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
