"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Mail, Send } from "lucide-react";
import { api } from "@/lib/api";

export default function CommsHubPage() {
  const [messages, setMessages] = useState<
    Array<{
      id: number;
      case_id: number;
      case_number: string | null;
      case_state: string | null;
      direction: string;
      channel: string;
      recipient_role: string;
      recipient_address: string;
      subject: string;
      body: string;
      cited_line_items: number[];
    }>
  >([]);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = () => {
    api.getComms().then((r) => setMessages(r.messages)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleSimulateReply = async (caseId: number) => {
    setBusyId(caseId);
    try {
      await api.simulateVendorReply(caseId);
      load();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Mail className="w-6 h-6 text-blue-600" />
          Mock Communications Hub (Email & Slack Simulator)
        </h1>
        <p className="text-sm text-slate-500">
          Autonomous outbound vendor/warehouse messages with closed-loop Credit Note simulation.
        </p>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          No communications yet. Run the 5-Scenario Demo Batch to trigger autonomous vendor dispute messages.
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      m.direction === "OUTBOUND"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {m.direction} • {m.channel}
                  </span>
                  <span className="text-xs font-semibold text-slate-700">
                    To: {m.recipient_address} ({m.recipient_role})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/cases/${m.case_id}`}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    {m.case_number} ({m.case_state})
                  </Link>
                  {m.direction === "OUTBOUND" &&
                    m.recipient_role === "VENDOR" &&
                    (m.case_state === "QUARANTINED" || m.case_state === "DISPUTED") && (
                      <button
                        onClick={() => handleSimulateReply(m.case_id)}
                        disabled={busyId === m.case_id}
                        className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        Simulate Vendor Reply (Send Credit Note PDF)
                      </button>
                    )}
                </div>
              </div>

              <p className="text-sm font-bold text-slate-900">{m.subject}</p>
              <pre className="text-xs text-slate-700 whitespace-pre-wrap font-sans mt-1.5 bg-slate-50 p-3 rounded-lg border border-slate-100">
                {m.body}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
