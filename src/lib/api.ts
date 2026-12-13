export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export interface BoundingBox {
  page_number: number;
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface LineItem {
  id: number;
  line_number: number;
  sku: string | null;
  description: string;
  quantity: string;
  accepted_quantity: string | null;
  rejected_quantity: string | null;
  rejection_reason: string | null;
  uom: string;
  pack_factor: string;
  normalized_qty: string;
  unit_price: string;
  line_total: string;
  is_surcharge: boolean;
  surcharge_type: string | null;
  confidence_score: number;
  bbox: BoundingBox | null;
}

export interface DocPayload {
  id: number;
  doc_type: "PO" | "GRN" | "INVOICE" | "CREDIT_NOTE";
  doc_number: string;
  po_number: string | null;
  sha256_hash: string;
  mime_type: string;
  issue_date: string | null;
  due_date: string | null;
  payment_terms: string | null;
  currency: string;
  subtotal: string;
  tax_amount: string;
  surcharges_total: string;
  grand_total: string;
  vendor_bank_account: string | null;
  avg_confidence: number;
  header_bboxes: Record<string, BoundingBox>;
  file_url: string;
  line_items: LineItem[];
}

export interface Discrepancy {
  type: string;
  severity: "RED" | "YELLOW" | "CRITICAL";
  line_number?: number;
  sku?: string;
  excess_qty?: string;
  message: string;
  variance_amount: string;
  po_bbox?: BoundingBox | null;
  grn_bbox?: BoundingBox | null;
  invoice_bbox?: BoundingBox | null;
  bbox?: BoundingBox | null;
  bbox_doc?: string;
}

export interface CaseSummary {
  id: number;
  case_number: string;
  state: string;
  routing_tier: "GREEN" | "YELLOW" | "RED";
  po_link_method: string;
  invoice_number: string | null;
  po_number: string | null;
  vendor_name: string;
  vendor_risk_level: string;
  vendor_risk_score: string;
  net_payable_amount: string;
  total_variance_amount: string;
  discrepancy_count: number;
  fraud_alert_count: number;
  created_at: string | null;
}

export interface CaseDetail {
  id: number;
  case_number: string;
  state: string;
  routing_tier: "GREEN" | "YELLOW" | "RED";
  po_link_method: string;
  net_payable_amount: string;
  total_variance_amount: string;
  discrepancies: Discrepancy[];
  alignment_map: Array<{
    invoice_line_id: number;
    po_line_id: number | null;
    grn_line_id: number | null;
    confidence: number;
    reasoning: string;
    uom_normalized_qty: string;
    grn_accepted_qty: string;
  }>;
  fraud_alerts: Discrepancy[];
  duplicate_fingerprint: string | null;
  discount_terms: Record<string, string | number | null> | null;
  override_reason: string | null;
  vendor: {
    id: number;
    name: string;
    tier: string;
    bank_account_iban: string;
    risk_score: string;
    risk_level: string;
    historical_discrepancy_rate: string;
  } | null;
  po: DocPayload | null;
  grns: DocPayload[];
  invoice: DocPayload | null;
  credit_notes: DocPayload[];
  po_line_ledger: Array<{
    sku: string | null;
    ordered_qty: string;
    cumulative_received_qty: string;
    cumulative_accepted_qty: string;
    cumulative_rejected_qty: string;
    cumulative_billed_qty: string;
    unit_price: string;
  }>;
  audit_timeline: Array<{
    id: number;
    step_name: string;
    from_state: string | null;
    to_state: string | null;
    duration_ms: number;
    doc_sha256: string | null;
    payload: Record<string, unknown>;
    timestamp: string | null;
  }>;
}

export interface RoiMetrics {
  total_processed: number;
  touchless_automation_rate_pct: number;
  overbilling_and_fraud_prevented: string;
  early_payment_discounts_captured: string;
  counts_by_tier: { GREEN: number; YELLOW: number; RED: number };
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getRoi: () => apiFetch<RoiMetrics>("/api/dashboard/roi"),
  getCases: (tier?: string) =>
    apiFetch<{ cases: CaseSummary[] }>(
      tier ? `/api/cases?routing_tier=${tier}` : "/api/cases"
    ),
  getCaseDetail: (id: string | number) =>
    apiFetch<CaseDetail>(`/api/cases/${id}`),
  runDemoBatch: (scenarioIds?: number[]) =>
    apiFetch<{ scenarios_run: number; results: Array<Record<string, unknown>> }>(
      "/api/demo/run-batch",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(scenarioIds ? { scenario_ids: scenarioIds } : {}),
      }
    ),
  resetDemo: () => apiFetch<{ status: string }>("/api/demo/reset", { method: "POST" }),
  uploadFiles: async (files: FileList | File[]) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append("files", f));
    return apiFetch<{ document_ids: number[]; case_ids: number[] }>(
      "/api/ingest/upload",
      { method: "POST", body: fd }
    );
  },
  overrideCase: (id: number, reason: string) =>
    apiFetch<{ status: string; state: string }>(`/api/cases/${id}/override`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, reviewer: "Finance Controller" }),
    }),
  requestCreditNote: (id: number) =>
    apiFetch<{ status: string; state: string }>(
      `/api/cases/${id}/request-credit-note`,
      { method: "POST" }
    ),
  rejectCase: (id: number, reason: string) =>
    apiFetch<{ status: string; state: string }>(`/api/cases/${id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason, reviewer: "Finance Controller" }),
    }),
  simulateVendorReply: (id: number) =>
    apiFetch<{
      case_id: number;
      state: string;
      net_payable_amount: string;
    }>(`/api/cases/${id}/simulate-vendor-reply`, { method: "POST" }),
  getPolicies: () =>
    apiFetch<{
      policies: Array<{
        id: number;
        name: string;
        natural_language_rule: string;
        compiled_rule_json: Record<string, unknown>;
        is_active: boolean;
      }>;
    }>("/api/policies"),
  compilePolicy: (name: string, natural_language_rule: string) =>
    apiFetch<{
      id: number;
      compiled_rule_json: Record<string, unknown>;
    }>("/api/policies/compile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, natural_language_rule, activate: true }),
    }),
  togglePolicy: (id: number) =>
    apiFetch<{ id: number; is_active: boolean }>(`/api/policies/${id}/toggle`, {
      method: "POST",
    }),
  reEvaluatePolicies: () =>
    apiFetch<{
      evaluated_count: number;
      flipped: Array<{
        case_id: number;
        case_number: string;
        from_state: string;
        to_state: string;
      }>;
    }>("/api/policies/re-evaluate", { method: "POST" }),
  getComms: () =>
    apiFetch<{
      messages: Array<{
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
        attachment_doc_id: number | null;
        created_at: string | null;
      }>;
    }>("/api/comms"),
  getCashflow: () =>
    apiFetch<{
      gl_entries: Array<{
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
      }>;
    }>("/api/dashboard/cashflow"),
  getVendors: () =>
    apiFetch<{
      vendors: Array<{
        id: number;
        vendor_code: string;
        name: string;
        tier: string;
        bank_account_iban: string;
        historical_discrepancy_rate: string;
        risk_score: string;
        risk_level: string;
      }>;
    }>("/api/vendors"),
};
