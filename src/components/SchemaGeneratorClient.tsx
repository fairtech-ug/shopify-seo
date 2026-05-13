"use client";
import { useState } from "react";
import { Copy, Check } from "lucide-react";

type Mode = "localbusiness" | "faq" | "service" | "breadcrumb";

const tabs: { id: Mode; label: string }[] = [
  { id: "localbusiness", label: "LocalBusiness" },
  { id: "faq", label: "FAQ" },
  { id: "service", label: "Reparatur-Service" },
  { id: "breadcrumb", label: "Breadcrumb" },
];

export default function SchemaGeneratorClient() {
  const [mode, setMode] = useState<Mode>("localbusiness");
  const [snippet, setSnippet] = useState<string>("");
  const [copied, setCopied] = useState(false);

  async function generate(formData: FormData) {
    const payload = Object.fromEntries(formData.entries());
    const res = await fetch("/api/schema", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode, payload }),
    });
    const data = await res.json();
    setSnippet(data.snippet || "");
    setCopied(false);
  }

  function copy() {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div>
      <div className="flex gap-2 mb-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => { setMode(t.id); setSnippet(""); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
              mode === t.id ? "bg-brand-600 text-white border-brand-600" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <form action={generate} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        {mode === "localbusiness" && <LocalBusinessForm />}
        {mode === "faq" && <FaqForm />}
        {mode === "service" && <ServiceForm />}
        {mode === "breadcrumb" && <BreadcrumbForm />}
        <button type="submit" className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2 rounded-lg font-medium">
          Snippet generieren
        </button>
      </form>

      {snippet && (
        <div className="mt-6 bg-slate-900 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 bg-slate-800 border-b border-slate-700">
            <span className="text-xs text-slate-300">JSON-LD · in theme.liquid einfügen</span>
            <button onClick={copy} className="inline-flex items-center gap-1 text-xs text-slate-200 hover:text-white">
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Kopiert" : "Kopieren"}
            </button>
          </div>
          <pre className="text-xs text-slate-100 p-4 overflow-x-auto"><code>{snippet}</code></pre>
        </div>
      )}
    </div>
  );
}

function Field({ label, name, defaultValue, type = "text", placeholder }: { label: string; name: string; defaultValue?: string; type?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-slate-600">{label}</span>
      <input name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
    </label>
  );
}

function LocalBusinessForm() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Name" name="name" defaultValue="Konsolen-Reparatur" />
      <Field label="URL" name="url" defaultValue="https://konsolen-reparatur.de" />
      <Field label="Telefon" name="telephone" placeholder="+49 ..." />
      <Field label="E-Mail" name="email" placeholder="info@konsolen-reparatur.de" />
      <Field label="Straße + Nr" name="street" />
      <Field label="PLZ" name="postalCode" />
      <Field label="Stadt" name="city" />
      <Field label="Land (ISO)" name="country" defaultValue="DE" />
      <Field label="Preisklasse" name="priceRange" defaultValue="€€" />
      <Field label="Logo-URL" name="logo" />
      <Field label="Bewertung (z. B. 4.9)" name="ratingValue" defaultValue="4.9" />
      <Field label="Anzahl Bewertungen" name="ratingCount" defaultValue="350" />
    </div>
  );
}

function FaqForm() {
  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-500">5 Standard-FAQ-Paare für eine Konsolen-Reparatur-Werkstatt sind bereits vorbelegt. Du kannst sie überschreiben.</p>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="grid grid-cols-2 gap-3">
          <Field label={`Frage ${i + 1}`} name={`q${i}`} />
          <Field label={`Antwort ${i + 1}`} name={`a${i}`} />
        </div>
      ))}
      <label className="flex items-center gap-2 text-xs text-slate-600">
        <input type="checkbox" name="usePresets" defaultChecked />
        Standard-FAQs (Dauer, Garantie, Preise, Versand, Spielstände) als Basis verwenden
      </label>
    </div>
  );
}

function ServiceForm() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <Field label="Service-Name" name="name" defaultValue="PS5 HDMI-Port Reparatur" />
      <Field label="Beschreibung" name="description" defaultValue="Professionelle Reparatur des HDMI-Ports bei der PlayStation 5." />
      <Field label="Anbieter" name="providerName" defaultValue="Konsolen-Reparatur" />
      <Field label="URL" name="url" defaultValue="https://konsolen-reparatur.de" />
      <Field label="Service-Bereich" name="areaServed" defaultValue="DE" />
      <Field label="Service-Typ" name="serviceType" defaultValue="Konsolen-Reparatur" />
      <Field label="Preis ab" name="priceFrom" defaultValue="89" />
      <Field label="Währung" name="currency" defaultValue="EUR" />
      <Field label="Rating" name="ratingValue" defaultValue="4.9" />
      <Field label="Anzahl Bewertungen" name="ratingCount" defaultValue="120" />
    </div>
  );
}

function BreadcrumbForm() {
  return (
    <div className="space-y-3">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="grid grid-cols-2 gap-3">
          <Field label={`Name ${i + 1}`} name={`name${i}`} placeholder={i === 0 ? "Home" : i === 1 ? "PS5" : "PS5 HDMI Reparatur"} />
          <Field label={`URL ${i + 1}`} name={`url${i}`} placeholder="https://konsolen-reparatur.de/..." />
        </div>
      ))}
    </div>
  );
}
