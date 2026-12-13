"use client";

import { useEffect, useState } from "react";
import { ShieldAlert, Sparkles, TrendingUp, CheckCircle2 } from "lucide-react";
import { api, RoiMetrics } from "@/lib/api";

export function RoiBanner({ refreshKey = 0 }: { refreshKey?: number }) {
  const [roi, setRoi] = useState<RoiMetrics | null>(null);

  useEffect(() => {
    api.getRoi().then(setRoi).catch(() => {});
  }, [refreshKey]);

  const touchless = roi ? `${roi.touchless_automation_rate_pct}%` : "0.0%";
  const prevented = roi ? `$${Number(roi.overbilling_and_fraud_prevented).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "$0.00";
  const discounts = roi ? `$${Number(roi.early_payment_discounts_captured).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "$0.00";

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
      <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Touchless Automation</p>
          <p className="text-2xl font-bold mt-1 text-emerald-400">{touchless}</p>
        </div>
        <CheckCircle2 className="w-8 h-8 text-emerald-400/80" />
      </div>

      <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Overbilling & Fraud Prevented</p>
          <p className="text-2xl font-bold mt-1 text-rose-400">{prevented}</p>
        </div>
        <ShieldAlert className="w-8 h-8 text-rose-400/80" />
      </div>

      <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Discounts Captured</p>
          <p className="text-2xl font-bold mt-1 text-amber-400">{discounts}</p>
        </div>
        <TrendingUp className="w-8 h-8 text-amber-400/80" />
      </div>

      <div className="bg-slate-900 text-white rounded-xl p-4 border border-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Tier Routing (G / Y / R)</p>
          <p className="text-xl font-bold mt-1 text-sky-300">
            {roi ? `${roi.counts_by_tier.GREEN} / ${roi.counts_by_tier.YELLOW} / ${roi.counts_by_tier.RED}` : "0 / 0 / 0"}
          </p>
        </div>
        <Sparkles className="w-8 h-8 text-sky-400/80" />
      </div>
    </div>
  );
}
