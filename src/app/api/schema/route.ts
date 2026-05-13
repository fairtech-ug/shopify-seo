import { NextResponse } from "next/server";
import {
  breadcrumbSchema,
  faqSchema,
  localBusinessSchema,
  repairFaqPresets,
  serviceSchema,
} from "@/lib/schema-generator";

export const dynamic = "force-dynamic";

interface Body {
  mode: "localbusiness" | "faq" | "service" | "breadcrumb";
  payload: Record<string, string>;
}

export async function POST(req: Request) {
  const { mode, payload } = (await req.json()) as Body;
  try {
    let snippet = "";
    if (mode === "localbusiness") {
      snippet = localBusinessSchema({
        name: payload.name,
        url: payload.url,
        logo: payload.logo || undefined,
        telephone: payload.telephone,
        email: payload.email || undefined,
        street: payload.street,
        postalCode: payload.postalCode,
        city: payload.city,
        country: payload.country || "DE",
        priceRange: payload.priceRange || "€€",
        rating:
          payload.ratingValue && payload.ratingCount
            ? { value: Number(payload.ratingValue), count: Number(payload.ratingCount) }
            : undefined,
      });
    } else if (mode === "faq") {
      const items = [];
      const usePresets = payload.usePresets === "on";
      for (let i = 0; i < 5; i++) {
        const q = payload[`q${i}`];
        const a = payload[`a${i}`];
        if (q && a) items.push({ question: q, answer: a });
        else if (usePresets && repairFaqPresets[i]) items.push(repairFaqPresets[i]);
      }
      snippet = faqSchema(items);
    } else if (mode === "service") {
      snippet = serviceSchema({
        name: payload.name,
        description: payload.description,
        providerName: payload.providerName,
        url: payload.url,
        areaServed: payload.areaServed,
        serviceType: payload.serviceType,
        priceFrom: payload.priceFrom ? Number(payload.priceFrom) : undefined,
        currency: payload.currency || "EUR",
        rating:
          payload.ratingValue && payload.ratingCount
            ? { value: Number(payload.ratingValue), count: Number(payload.ratingCount) }
            : undefined,
      });
    } else if (mode === "breadcrumb") {
      const items: { name: string; url: string }[] = [];
      for (let i = 0; i < 4; i++) {
        const n = payload[`name${i}`];
        const u = payload[`url${i}`];
        if (n && u) items.push({ name: n, url: u });
      }
      snippet = breadcrumbSchema(items);
    }
    return NextResponse.json({ snippet });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
