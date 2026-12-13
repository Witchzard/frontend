"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Activity } from "lucide-react";
import { api, CaseSummary } from "@/lib/api";
import { useAgentStream } from "@/lib/sse";
import { RoiBanner } from "@/components/RoiBanner";
import { DemoBatchControls } from "@/components/DemoBatchControls";

const TIER_BADGE: Record<string, string> = {
  GREEN: "bg-emerald-100 text-emerald-800 border-emerald-200",
  YELLOW: "bg-amber-100 text-amber-800 border-amber-200",
  RED: "bg-rose-100 text-rose-800 border-rose-200",
};

const RISK_BADGE: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-700",
  MED: "bg-amber-100 text-amber-800",
  HIGH: "bg-rose-100 text-rose-800",
};

export default function ReconciliationQueuePage() {
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [tierFilter, setTierFilter] = useState<string>("");
  const [refreshKey, setRefreshKey] = useState(0);
  const { events, connected } = useAgentStream();

  const loadCases = useCallback(() => {
    api
      .getCases(tierFilter || undefined)
      .then((res) => setCases(res.cases))
      .catch(() => {});
  }, [tierFilter]);

  useEffect(() => {
    loadCases();
  }, [loadCases, refreshKey]);

  const handleRefresh = () => setRefreshKey((k) => k + 1);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Accounts Payable Reconciliation Queue
          </h1>
          <p className="text-sm text-slate-500">
            Hybrid AI extraction + deterministic Decimal verification across POs, GRNs & Invoices.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200">
          <Activity
            className={`w-3.5 h-3.5 ${connected ? "text-emerald-500" : "text-slate-400"}`}
          />
          <span className="font-medium text-slate-700">
            {connected ? "Live Agent Stream Connected" : "Stream Connecting..."}
          </span>
        </div>
      </div>

      <RoiBanner refreshKey={refreshKey} />
      <DemoBatchControls onComplete={handleRefresh} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Reconciliation Cases ({cases.length})
            </h2>
            <div className="flex items-center gap-1.5">
              {["", "GREEN", "YELLOW", "RED"].map((t) => (
                <button
                  key={t || "ALL"}
                  onClick={() => setTierFilter(t)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer ${
                    tierFilter === t
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {t || "All"}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Case / Invoice</th>
                  <th className="px-4 py-2.5">Vendor & Risk</th>
                  <th className="px-4 py-2.5">State</th>
                  <th className="px-4 py-2.5 text-right">Net Payable</th>
                  <th className="px-4 py-2.5 text-right">Variance</th>
                  <th className="px-4 py-2.5"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cases.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                      No cases yet. Click <strong>Load & Run 5-Scenario Demo Batch</strong> above to start!
                    </td>
                  </tr>
                ) : (
                  cases.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{c.invoice_number || c.case_number}</p>
                        <p className="text-[11px] text-slate-500">
                          PO: {c.po_number || "N/A"} ({c.po_link_method})
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-800">{c.vendor_name}</p>
                        <span
                          className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            RISK_BADGE[c.vendor_risk_level] || RISK_BADGE.LOW
                          }`}
                        >
                          Risk: {c.vendor_risk_level} ({c.vendor_risk_score})
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold border ${
                            TIER_BADGE[c.routing_tier]
                          }`}
                        >
                          {c.state}
                        </span>
                        {c.fraud_alert_count > 0 && (
                          <span className="ml-1 inline-block px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold">
                            FRAUD
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        ${Number(c.net_payable_amount).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold text-rose-600">
                        {Number(c.total_variance_amount) > 0
                          ? `$${Number(c.total_variance_amount).toFixed(2)}`
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          href={`/cases/${c.id}`}
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold"
                        >
                          Inspect <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live SSE Event Ticker */}
        <div className="bg-slate-900 text-slate-100 rounded-xl border border-slate-800 p-4 flex flex-col">
          <h2 className="text-sm font-bold mb-3 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            Real-Time Agent Trace Feed
          </h2>
          <div className="space-y-2 overflow-y-auto max-h-[420px] pr-1 text-xs">
            {events.length === 0 ? (
              <p className="text-slate-400">
                Waiting for pipeline events... Run a scenario or upload a document to watch live transitions.
              </p>
            ) : (
              events.map((ev, idx) => (
                <div
                  key={`${ev.event_id || idx}-${idx}`}
                  className="bg-slate-800/80 border border-slate-700 rounded-lg p-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sky-300">{ev.step_name}</span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {ev.duration_ms}ms
                    </span>
                  </div>
                  {ev.to_state && (
                    <p className="text-[11px] text-emerald-400 mt-0.5">
                      {ev.from_state || "START"} → {ev.to_state}
                    </p>
                  )}
                  <p className="text-[10px] text-slate-400 font-mono truncate mt-0.5">
                    {JSON.stringify(ev.payload)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
