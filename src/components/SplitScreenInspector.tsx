"use client";

import { useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { BoundingBox, CaseDetail, Discrepancy } from "@/lib/api";
import { DocumentBBoxViewer } from "./DocumentBBoxViewer";

interface Props {
  detail: CaseDetail;
  activeDiscrepancy: Discrepancy | null;
}

export function SplitScreenInspector({ detail, activeDiscrepancy }: Props) {
  const [zoom, setZoom] = useState(1);

  const poBox: BoundingBox | null =
    activeDiscrepancy?.po_bbox ||
    (activeDiscrepancy?.bbox_doc === "PO" ? activeDiscrepancy.bbox : null) ||
    detail.po?.line_items?.[0]?.bbox ||
    null;

  const grnDoc = detail.grns?.[0] || null;
  const grnBox: BoundingBox | null =
    activeDiscrepancy?.grn_bbox ||
    (activeDiscrepancy?.bbox_doc === "GRN" ? activeDiscrepancy.bbox : null) ||
    grnDoc?.line_items?.[0]?.bbox ||
    null;

  const invBox: BoundingBox | null =
    activeDiscrepancy?.invoice_bbox ||
    (activeDiscrepancy?.bbox_doc === "INVOICE" ? activeDiscrepancy.bbox : null) ||
    detail.invoice?.line_items?.[0]?.bbox ||
    null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-blue-600 inline-block" /> PO Source
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-emerald-600 inline-block" /> GRN Accepted
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-rose-600 inline-block" /> Invoice / Conflict
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.max(0.75, +(z - 0.25).toFixed(2)))}
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
            title="Zoom out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2, +(z + 0.25).toFixed(2)))}
            className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 cursor-pointer"
            title="Zoom in"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DocumentBBoxViewer
          title="Purchase Order (PO)"
          doc={detail.po}
          accentColor="blue"
          highlightBBox={poBox}
          zoom={zoom}
        />
        <DocumentBBoxViewer
          title="Goods Receipt Note (GRN)"
          doc={grnDoc}
          accentColor="green"
          highlightBBox={grnBox}
          zoom={zoom}
        />
        <DocumentBBoxViewer
          title="Vendor Invoice"
          doc={detail.invoice}
          accentColor="red"
          highlightBBox={invBox}
          zoom={zoom}
        />
      </div>
    </div>
  );
}
