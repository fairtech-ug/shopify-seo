import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Konsolen-Reparatur SEO",
  description: "SEO- & Conversion-Optimierung für konsolen-reparatur.de",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="flex-1 p-8 overflow-x-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
