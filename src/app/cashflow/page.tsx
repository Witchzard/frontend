"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Landmark, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";

export default function CashFlowPage() {
  const [entries, setEntries] = useState<
    Array<{
      id: number;
      case_id: number;
      case_number: string | null;
      vendor_name: string;
      journal_number: string;
      debit_account: string;
      credit_account: string;
      amount: string;
      discount_captured: string;
      payment_due_date: string | null;
      discount_deadline: string | null;
      annualized_yield_pct: string;
      status: string;
    }>
  >([]);
  const [vendors, setVendors] = useState<
    Array<{
      id: number;
      vendor_code: string;
      name: string;
      tier: string;
      bank_account_iban: string;
      historical_discrepancy_rate: string;
      risk_score: string;
      risk_level: string;
    }>
  >([]);

  useEffect(() => {
    api.getCashflow().then((r) => setEntries(r.gl_entries)).catch(() => {});
    api.getVendors().then((r) => setVendors(r.vendors)).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Landmark className="w-6 h-6 text-blue-600" />
          Early-Payment Discount Optimizer & Mock ERP General Ledger
        </h1>
        <p className="text-sm text-slate-500">
          Verified invoices ranked by annualized discount yield (e.g., 2/10 Net 30) alongside live Vendor Risk Scores.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm text-slate-900">
          Payment-Ready ERP GL Queue ({entries.length})
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Journal #</th>
                <th className="px-4 py-2.5">Vendor / Case</th>
                <th className="px-4 py-2.5">GL Accounts</th>
                <th className="px-4 py-2.5 text-right">Net Payable</th>
                <th className="px-4 py-2.5 text-right">Discount Saved</th>
                <th className="px-4 py-2.5 text-right">Ann. Yield</th>
                <th className="px-4 py-2.5">Deadline</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="px-4 py-3 font-mono font-semibold">{e.journal_number}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{e.vendor_name}</p>
                    <Link href={`/cases/${e.case_id}`} className="text-blue-600 hover:underline">
                      {e.case_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    DR {e.debit_account} / CR {e.credit_account}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold">${Number(e.amount).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                    ${Number(e.discount_captured).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-amber-600">
                    {e.annualized_yield_pct}%
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {e.discount_deadline || e.payment_due_date || "Net 30"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm text-slate-900 flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-600" />
          Vendor Master Record & Live Risk Scores
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Vendor</th>
                <th className="px-4 py-2.5">Tier</th>
                <th className="px-4 py-2.5">Master IBAN</th>
                <th className="px-4 py-2.5 text-right">Hist. Discrepancy</th>
                <th className="px-4 py-2.5 text-right">Live Risk Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendors.map((v) => (
                <tr key={v.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{v.name}</td>
                  <td className="px-4 py-3">{v.tier}</td>
                  <td className="px-4 py-3 font-mono text-slate-600">{v.bank_account_iban}</td>
                  <td className="px-4 py-3 text-right">
                    {(Number(v.historical_discrepancy_rate) * 100).toFixed(1)}%
                  </td>
                  <td className="px-4 py-3 text-right font-bold">
                    <span
                      className={`px-2 py-0.5 rounded ${
                        v.risk_level === "HIGH"
                          ? "bg-rose-100 text-rose-700"
                          : v.risk_level === "MED"
                          ? "bg-amber-100 text-amber-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {v.risk_level} ({v.risk_score})
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
