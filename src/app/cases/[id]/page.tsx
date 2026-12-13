"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ShieldAlert } from "lucide-react";
import { api, CaseDetail, Discrepancy } from "@/lib/api";
import { SplitScreenInspector } from "@/components/SplitScreenInspector";
import { HitlActionBar } from "@/components/HitlActionBar";
import { AgentTraceTimeline } from "@/components/AgentTraceTimeline";

export default function CaseDetailPage() {
  const params = useParams<{ id: string }>();
  const [detail, setDetail] = useState<CaseDetail | null>(null);
  const [selectedDiscrepancy, setSelectedDiscrepancy] = useState<Discrepancy | null>(null);

  const load = useCallback(() => {
    if (!params?.id) return;
    api.getCaseDetail(params.id).then((d) => {
      setDetail(d);
      setSelectedDiscrepancy(d.fraud_alerts?.[0] || d.discrepancies?.[0] || null);
    });
  }, [params?.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (!detail) {
    return <div className="text-sm text-slate-500 py-10">Loading reconciliation case...</div>;
  }

  const allFlags = [...(detail.fraud_alerts || []), ...(detail.discrepancies || [])];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Queue
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">
            {detail.case_number} — {detail.vendor?.name || "Unknown Vendor"}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            State: <strong className="text-slate-900">{detail.state}</strong> • Routing:{" "}
            <strong>{detail.routing_tier}</strong> • Net Payable:{" "}
            <strong className="text-emerald-700">${detail.net_payable_amount}</strong>
            {detail.override_reason && ` • Note: ${detail.override_reason}`}
          </p>
        </div>
      </div>

      <HitlActionBar detail={detail} onUpdated={load} />

      {/* Clickable Discrepancy & Fraud Alerts */}
      {allFlags.length > 0 && (
        <div className="bg-white rounded-xl border border-rose-200 p-4 shadow-xs space-y-2">
          <h2 className="text-sm font-bold text-rose-700 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            Detected Discrepancies & Fraud Alerts (Click any item to highlight bounding boxes)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {allFlags.map((flag, idx) => {
              const active = selectedDiscrepancy === flag;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedDiscrepancy(flag)}
                  className={`text-left p-3 rounded-lg border transition cursor-pointer ${
                    active
                      ? "bg-rose-50 border-rose-500 ring-2 ring-rose-200"
                      : "bg-slate-50 border-slate-200 hover:bg-rose-50/40"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="inline-flex items-center gap-1 text-rose-700">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {flag.type}
                    </span>
                    <span className="text-slate-700">${flag.variance_amount}</span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{flag.message}</p>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3-Pane Split-Screen Visual Evidence Inspector */}
      <SplitScreenInspector detail={detail} activeDiscrepancy={selectedDiscrepancy} />

      {/* N-to-M PO Running Ledger & Semantic Alignment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            PO Line-Item Running Ledger (N-to-M Tracking)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 uppercase">
                <tr>
                  <th className="px-2 py-2">SKU</th>
                  <th className="px-2 py-2 text-right">Ordered</th>
                  <th className="px-2 py-2 text-right">Accepted</th>
                  <th className="px-2 py-2 text-right">Rejected</th>
                  <th className="px-2 py-2 text-right">Billed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {detail.po_line_ledger.map((row, idx) => (
                  <tr key={idx}>
                    <td className="px-2 py-2 font-semibold">{row.sku || "-"}</td>
                    <td className="px-2 py-2 text-right">{Number(row.ordered_qty)}</td>
                    <td className="px-2 py-2 text-right text-emerald-700 font-semibold">
                      {Number(row.cumulative_accepted_qty)}
                    </td>
                    <td className="px-2 py-2 text-right text-rose-600 font-semibold">
                      {Number(row.cumulative_rejected_qty)}
                    </td>
                    <td className="px-2 py-2 text-right font-semibold">
                      {Number(row.cumulative_billed_qty)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <AgentTraceTimeline detail={detail} />
      </div>
    </div>
  );
}
