import { Suspense } from "react";
import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "ReconAI | Autonomous 3-Way AP Reconciliation Bot",
  description: "Hybrid AI + Deterministic Three-Way Invoice, PO & GRN Reconciliation",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading ReconAI...</div>}>
          <AppShell>{children}</AppShell>
        </Suspense>
      </body>
    </html>
  );
}
