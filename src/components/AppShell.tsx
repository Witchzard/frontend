"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileCheck2, Mail, Scale, Landmark } from "lucide-react";

const NAV = [
  { href: "/", label: "Reconciliation Queue", icon: FileCheck2 },
  { href: "/comms", label: "Comms Hub", icon: Mail },
  { href: "/policies", label: "NL Policy Studio", icon: Scale },
  { href: "/cashflow", label: "Cash-Flow & ERP GL", icon: Landmark },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-slate-950 text-white border-b border-slate-800 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-sm">
              3W
            </div>
            <div>
              <span className="font-bold tracking-tight text-base">ReconAI</span>
              <span className="hidden sm:inline text-xs text-slate-400 ml-2">
                Autonomous 3-Way AP Bot
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname.startsWith("/cases")
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {children}
      </main>
    </div>
  );
}
