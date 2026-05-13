import SchemaGeneratorClient from "@/components/SchemaGeneratorClient";

export const dynamic = "force-dynamic";

export default function SchemaPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Schema-Generator</h1>
        <p className="text-slate-500 mt-1">
          Copy-Paste-fertige JSON-LD-Snippets für Shopify. Einfach in <code className="text-xs bg-slate-100 px-1 rounded">theme.liquid</code> kurz vor <code className="text-xs bg-slate-100 px-1 rounded">&lt;/head&gt;</code> einfügen.
        </p>
      </header>
      <SchemaGeneratorClient />
    </div>
  );
}
