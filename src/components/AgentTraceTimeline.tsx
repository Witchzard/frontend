"use client";

import { Download, Clock } from "lucide-react";
import { API_BASE, CaseDetail } from "@/lib/api";

export function AgentTraceTimeline({ detail }: { detail: CaseDetail }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-600" />
          Live Agent Reasoning Trace & Immutable Audit Log
        </h3>

        <div className="flex items-center gap-2">
          <a
            href={`${API_BASE}/api/cases/${detail.id}/audit-pack?format=json`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800"
          >
            <Download className="w-3.5 h-3.5" /> Audit JSON
          </a>
          <a
            href={`${API_BASE}/api/cases/${detail.id}/audit-pack?format=pdf`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 hover:bg-blue-100 text-blue-700"
          >
            <Download className="w-3.5 h-3.5" /> Audit PDF
          </a>
        </div>
      </div>

      <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
        {detail.audit_timeline.map((ev) => (
          <div
            key={ev.id}
            className="flex items-start gap-3 text-xs border-l-2 border-blue-500 pl-3 py-1"
          >
            <span className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700 shrink-0">
              {ev.duration_ms}ms
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-slate-800">
                {ev.step_name}{" "}
                {ev.to_state && (
                  <span className="text-blue-600 font-normal">
                    ({ev.from_state || "START"} → {ev.to_state})
                  </span>
                )}
              </p>
              <p className="text-slate-500 truncate font-mono text-[11px]">
                {JSON.stringify(ev.payload)}
              </p>
              {ev.doc_sha256 && (
                <p className="text-[10px] text-slate-400 font-mono">
                  SHA-256: {ev.doc_sha256.slice(0, 24)}...
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
