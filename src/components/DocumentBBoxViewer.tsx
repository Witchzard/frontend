"use client";

import { useEffect, useRef, useState } from "react";
import { API_BASE, BoundingBox, DocPayload } from "@/lib/api";

interface Props {
  title: string;
  doc: DocPayload | null;
  accentColor: "blue" | "green" | "red";
  highlightBBox?: BoundingBox | null;
  zoom?: number;
}

const COLOR_MAP = {
  blue: {
    border: "border-blue-500",
    headerBg: "bg-blue-600",
    stroke: "#2563EB",
    fill: "rgba(37, 99, 235, 0.20)",
  },
  green: {
    border: "border-emerald-500",
    headerBg: "bg-emerald-600",
    stroke: "#059669",
    fill: "rgba(5, 150, 105, 0.20)",
  },
  red: {
    border: "border-rose-500",
    headerBg: "bg-rose-600",
    stroke: "#DC2626",
    fill: "rgba(220, 38, 38, 0.22)",
  },
};

export function DocumentBBoxViewer({
  title,
  doc,
  accentColor,
  highlightBBox,
  zoom = 1,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const theme = COLOR_MAP[accentColor];

  const isPdf = doc?.mime_type?.includes("pdf");

  useEffect(() => {
    if (!doc || !isPdf) return;
    let cancelled = false;
    setPdfError(null);

    (async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist");
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjsLib.getDocument({ url: `${API_BASE}${doc.file_url}` });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        const page = await pdf.getPage(highlightBBox?.page_number || 1);
        const viewport = page.getViewport({ scale: 1.35 * zoom });

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      } catch (err) {
        if (!cancelled) {
          setPdfError(err instanceof Error ? err.message : "PDF render failed");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [doc, isPdf, highlightBBox?.page_number, zoom]);

  useEffect(() => {
    if (!highlightBBox || !containerRef.current) return;
    const el = containerRef.current;
    const targetTop = (highlightBBox.ymin / 1000) * el.scrollHeight - 60;
    el.scrollTo({ top: Math.max(0, targetTop), behavior: "smooth" });
  }, [highlightBBox]);

  return (
    <div className={`bg-white rounded-xl border-2 ${theme.border} overflow-hidden flex flex-col shadow-xs`}>
      <div className={`${theme.headerBg} text-white px-3 py-2 flex items-center justify-between`}>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider">{title}</p>
          <p className="text-[11px] opacity-90">
            {doc ? `${doc.doc_number} • ${(doc.avg_confidence * 100).toFixed(0)}% conf` : "Not Linked"}
          </p>
        </div>
        {doc && (
          <span className="text-xs font-semibold bg-white/20 px-2 py-0.5 rounded">
            ${Number(doc.grand_total).toFixed(2)}
          </span>
        )}
      </div>

      <div ref={containerRef} className="relative bg-slate-100 h-[440px] overflow-auto p-2 flex justify-center">
        {!doc ? (
          <div className="flex items-center justify-center text-xs text-slate-500 h-full">
            No {title} document linked
          </div>
        ) : (
          <div className="relative inline-block shadow-sm bg-white">
            {isPdf ? (
              pdfError ? (
                <div className="p-4 text-xs text-rose-600">{pdfError}</div>
              ) : (
                <canvas ref={canvasRef} className="block max-w-full h-auto" />
              )
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`${API_BASE}${doc.file_url}`}
                alt={doc.doc_number}
                style={{ width: `${Math.round(380 * zoom)}px` }}
                className="block h-auto"
              />
            )}

            {/* SVG Normalized 0-1000 Bounding Box Overlay */}
            <svg
              viewBox="0 0 1000 1000"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {doc.line_items.map((li) =>
                li.bbox ? (
                  <rect
                    key={li.id}
                    x={li.bbox.xmin}
                    y={li.bbox.ymin}
                    width={Math.max(10, li.bbox.xmax - li.bbox.xmin)}
                    height={Math.max(10, li.bbox.ymax - li.bbox.ymin)}
                    fill="transparent"
                    stroke={theme.stroke}
                    strokeOpacity={0.35}
                    strokeWidth={3}
                  />
                ) : null
              )}

              {highlightBBox && (
                <rect
                  x={highlightBBox.xmin}
                  y={highlightBBox.ymin}
                  width={Math.max(15, highlightBBox.xmax - highlightBBox.xmin)}
                  height={Math.max(15, highlightBBox.ymax - highlightBBox.ymin)}
                  fill={theme.fill}
                  stroke={theme.stroke}
                  strokeWidth={6}
                  rx={6}
                />
              )}
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
