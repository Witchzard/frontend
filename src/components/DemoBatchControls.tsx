"use client";

import { useRef, useState } from "react";
import { Play, RotateCcw, UploadCloud } from "lucide-react";
import { api } from "@/lib/api";

interface Props {
  onComplete: () => void;
}

export function DemoBatchControls({ onComplete }: Props) {
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleRunAll = async () => {
    setLoading(true);
    setStatusMsg("Generating synthetic PDFs/GRNs & running 5-scenario batch...");
    try {
      const res = await api.runDemoBatch();
      setStatusMsg(`Completed ${res.scenarios_run} scenarios!`);
      onComplete();
    } catch (e) {
      setStatusMsg(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleRunSingle = async (sid: number) => {
    setLoading(true);
    setStatusMsg(`Running Scenario ${sid}...`);
    try {
      await api.runDemoBatch([sid]);
      setStatusMsg(`Scenario ${sid} complete.`);
      onComplete();
    } catch (e) {
      setStatusMsg(`Error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      await api.resetDemo();
      setStatusMsg("Database reset cleanly.");
      onComplete();
    } finally {
      setLoading(false);
    }
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setLoading(true);
    setStatusMsg(`Uploading ${files.length} file(s)...`);
    try {
      const res = await api.uploadFiles(files);
      setStatusMsg(`Ingested ${res.document_ids.length} document(s), ${res.case_ids.length} case(s) created.`);
      onComplete();
    } catch (e) {
      setStatusMsg(`Upload error: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleRunAll}
            disabled={loading}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Load & Run 5-Scenario Demo Batch
          </button>

          {[1, 2, 3, 4, 5].map((sid) => (
            <button
              key={sid}
              onClick={() => handleRunSingle(sid)}
              disabled={loading}
              className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition cursor-pointer"
            >
              S{sid}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 cursor-pointer"
          >
            <UploadCloud className="w-4 h-4 text-blue-600" />
            Upload PDF / GRN
          </button>

          <button
            onClick={handleReset}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
      {statusMsg && (
        <p className="text-xs text-slate-600 mt-2 font-medium">{statusMsg}</p>
      )}
    </div>
  );
}
