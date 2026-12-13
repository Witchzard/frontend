"use client";

import { useState } from "react";
import { CheckCircle, MailPlus, Send, XCircle } from "lucide-react";
import { api, CaseDetail } from "@/lib/api";

interface Props {
  detail: CaseDetail;
  onUpdated: () => void;
}

export function HitlActionBar({ detail, onUpdated }: Props) {
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("Approved by Finance Controller after review");

  const runAction = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      onUpdated();
    } finally {
      setBusy(false);
    }
  };

  const canSimulateCreditNote =
    detail.state === "QUARANTINED" || detail.state === "DISPUTED";

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {canSimulateCreditNote && (
          <button
            onClick={() => runAction(() => api.simulateVendorReply(detail.id))}
            disabled={busy}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Simulate Vendor Reply (Send Credit Note PDF)
          </button>
        )}

        {detail.state === "QUARANTINED" && (
          <button
            onClick={() => runAction(() => api.requestCreditNote(detail.id))}
            disabled={busy}
            className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-600 text-white px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <MailPlus className="w-3.5 h-3.5" />
            Request Credit Note
          </button>
        )}
      </div>

      {detail.state !== "AUTO_APPROVED" && detail.state !== "REJECTED" && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Override / rejection reason..."
            className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 w-60"
          />
          <button
            onClick={() => runAction(() => api.overrideCase(detail.id, reason))}
            disabled={busy}
            className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <CheckCircle className="w-3.5 h-3.5" />
            Approve Override
          </button>
          <button
            onClick={() => runAction(() => api.rejectCase(detail.id, reason))}
            disabled={busy}
            className="inline-flex items-center gap-1 bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <XCircle className="w-3.5 h-3.5" />
            Reject Invoice
          </button>
        </div>
      )}
    </div>
  );
}
