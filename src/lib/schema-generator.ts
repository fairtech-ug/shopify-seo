export interface LocalBusinessInput {
  name: string;
  url: string;
  logo?: string;
  telephone: string;
  email?: string;
  street: string;
  postalCode: string;
  city: string;
  country?: string;
  openingHours?: string[];
  priceRange?: string;
  rating?: { value: number; count: number };
  geo?: { lat: number; lng: number };
}

export function localBusinessSchema(i: LocalBusinessInput): string {
  const obj: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ElectronicsStore",
    name: i.name,
    url: i.url,
    telephone: i.telephone,
    priceRange: i.priceRange || "€€",
    address: {
      "@type": "PostalAddress",
      streetAddress: i.street,
      postalCode: i.postalCode,
      addressLocality: i.city,
      addressCountry: i.country || "DE",
    },
  };
  if (i.logo) obj.logo = i.logo;
  if (i.email) obj.email = i.email;
  if (i.openingHours && i.openingHours.length) obj.openingHoursSpecification = i.openingHours;
  if (i.rating) {
    obj.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: i.rating.value,
      reviewCount: i.rating.count,
    };
  }
  if (i.geo) {
    obj.geo = { "@type": "GeoCoordinates", latitude: i.geo.lat, longitude: i.geo.lng };
  }
  return wrap(obj);
}

export interface FaqItem {
  question: string;
  answer: string;
}

export function faqSchema(items: FaqItem[]): string {
  const obj = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.question,
      acceptedAnswer: { "@type": "Answer", text: it.answer },
    })),
  };
  return wrap(obj);
}

export interface ServiceInput {
  name: string;
  description: string;
  providerName: string;
  url: string;
  areaServed?: string;
  priceFrom?: number;
  currency?: string;
  serviceType?: string;
  rating?: { value: number; count: number };
}

export function serviceSchema(s: ServiceInput): string {
  const obj: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.name,
    description: s.description,
    serviceType: s.serviceType || "Konsolen-Reparatur",
    provider: {
      "@type": "LocalBusiness",
      name: s.providerName,
      url: s.url,
    },
    areaServed: s.areaServed || "DE",
  };
  if (s.priceFrom != null) {
    obj.offers = {
      "@type": "Offer",
      price: s.priceFrom,
      priceCurrency: s.currency || "EUR",
      availability: "https://schema.org/InStock",
    };
  }
  if (s.rating) {
    obj.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: s.rating.value,
      reviewCount: s.rating.count,
    };
  }
  return wrap(obj);
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}
export function breadcrumbSchema(items: BreadcrumbItem[]): string {
  const obj = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: it.name,
      item: it.url,
    })),
  };
  return wrap(obj);
}

function wrap(obj: unknown): string {
  return `<script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n</script>`;
}

// Konsolen-Reparatur-spezifische Presets
export const repairFaqPresets: FaqItem[] = [
  {
    question: "Wie lange dauert eine Konsolen-Reparatur?",
    answer:
      "Die meisten Reparaturen dauern 3–5 Werktage ab Wareneingang. Mit unserem Express-Service ist auch eine 24h-Reparatur möglich.",
  },
  {
    question: "Welche Garantie bekomme ich auf die Reparatur?",
    answer:
      "Auf alle Reparaturen gewähren wir 24 Monate Garantie auf die ausgetauschten Bauteile und unsere Arbeit.",
  },
  {
    question: "Was kostet eine PS5 HDMI-Reparatur?",
    answer:
      "Eine PS5 HDMI-Port-Reparatur kostet bei uns pauschal 89 € inkl. Rückversand. Der Preis ist fix – keine versteckten Kosten.",
  },
  {
    question: "Wie schicke ich meine Konsole ein?",
    answer:
      "Du erstellst online einen Auftrag, druckst das kostenlose DHL-Versandlabel aus und schickst die Konsole an uns. Nach erfolgreicher Reparatur senden wir sie zurück.",
  },
  {
    question: "Was passiert mit meinen Spielständen?",
    answer:
      "Spielstände bleiben auf der internen Festplatte erhalten. Bei Mainboard-Tausch (sehr selten) informieren wir vorab.",
  },
];
