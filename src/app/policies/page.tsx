"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Scale, Sparkles } from "lucide-react";
import { api } from "@/lib/api";

export default function PolicyStudioPage() {
  const [name, setName] = useState("Tier-1 Express Freight Rule");
  const [ruleText, setRuleText] = useState(
    "Auto-approve freight surcharges under $50 for Tier-1 vendors"
  );
  const [policies, setPolicies] = useState<
    Array<{
      id: number;
      name: string;
      natural_language_rule: string;
      compiled_rule_json: Record<string, unknown>;
      is_active: boolean;
    }>
  >([]);
  const [status, setStatus] = useState<string | null>(null);

  const load = () => {
    api.getPolicies().then((r) => setPolicies(r.policies)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCompile = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("Compiling natural-language rule into deterministic JSON...");
    await api.compilePolicy(name, ruleText);
    setStatus("Policy compiled and activated! Click 'Re-Evaluate Held Invoices' to apply.");
    load();
  };

  const handleReEvaluate = async () => {
    setStatus("Re-evaluating quarantined & investigating invoices...");
    const res = await api.reEvaluatePolicies();
    if (res.flipped.length > 0) {
      setStatus(
        `Flipped ${res.flipped.length} case(s): ` +
          res.flipped.map((f) => `${f.case_number} (${f.from_state} -> ${f.to_state})`).join(", ")
      );
    } else {
      setStatus(`Evaluated ${res.evaluated_count} held case(s); no state changes.`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Scale className="w-6 h-6 text-blue-600" />
            Natural-Language Policy Studio
          </h1>
          <p className="text-sm text-slate-500">
            Write finance rules in plain English, inspect the compiled JSON schema, and re-evaluate held invoices live.
          </p>
        </div>

        <button
          onClick={handleReEvaluate}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Re-Evaluate Held Invoices
        </button>
      </div>

      <form
        onSubmit={handleCompile}
        className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Policy Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Plain-English Rule
            </label>
            <input
              value={ruleText}
              onChange={(e) => setRuleText(e.target.value)}
              className="w-full text-sm border border-slate-300 rounded-lg px-3 py-2"
              required
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Compile & Activate Policy
          </button>
          {status && <p className="text-xs font-semibold text-blue-700">{status}</p>}
        </div>
      </form>

      <div className="space-y-3">
        {policies.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">{p.name}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    p.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {p.is_active ? "ACTIVE" : "DISABLED"}
                </span>
              </div>
              <p className="text-xs text-slate-600">&ldquo;{p.natural_language_rule}&rdquo;</p>
              <pre className="text-[11px] bg-slate-900 text-emerald-300 p-2.5 rounded-lg overflow-x-auto mt-1">
                {JSON.stringify(p.compiled_rule_json, null, 2)}
              </pre>
            </div>

            <button
              onClick={() => api.togglePolicy(p.id).then(load)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-300 hover:bg-slate-100 shrink-0 cursor-pointer"
            >
              {p.is_active ? "Disable" : "Enable"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
