// Row shapes the browser reads under RLS (Schema v1.2). Keep select() column lists in sync.

export type DocStatus = "pending" | "processing" | "ready" | "needs_review" | "failed";
export type CaseStatus = "active" | "archived";
export type Language = "ar" | "en";

export interface CaseRow {
  id: string;
  title: string;
  case_number: string | null;
  court: string | null;
  description: string | null;
  status: CaseStatus;
  created_at: string;
  updated_at: string;
  archived_at: string | null;
}

export interface CaseListRow extends CaseRow {
  case_documents: { count: number }[];
}

export const CASE_COLUMNS = "id, title, case_number, court, description, status, created_at, updated_at, archived_at";

export interface CaseDocument {
  id: string;
  case_id: string;
  file_name: string;
  mime_type: "application/pdf" | "image/jpeg" | "image/png";
  size_bytes: number;
  sha256: string | null;
  status: DocStatus;
  status_message: string | null;
  error_kind: "temporary" | "permanent" | null;
  attempt: number;
  page_count: number | null;
  pages_done: number;
  pages_flagged: number;
  uploaded_at: string;
  processed_at: string | null;
}

export const DOCUMENT_COLUMNS =
  "id, case_id, file_name, mime_type, size_bytes, sha256, status, status_message, error_kind, attempt, page_count, pages_done, pages_flagged, uploaded_at, processed_at";

export interface Profile {
  id: string;
  full_name: string | null;
  preferred_language: Language;
}

// ---- Runs (W2) -------------------------------------------------------------

export type TaskType = "summary" | "timeline" | "retrieval" | "analysis" | "ask";
export type RunStatus = "queued" | "running" | "succeeded" | "failed" | "canceled";

export interface RunRow {
  id: string;
  case_id: string;
  task_type: TaskType;
  status: RunStatus;
  progress: number | null;
  attempt: number;
  error_code: string | null;
  error_message: string | null;
  error_kind: "temporary" | "permanent" | null;
  params: Record<string, unknown>;
  parent_run_id: string | null;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
  duration_ms: number | null;
}

export const RUN_COLUMNS =
  "id, case_id, task_type, status, progress, attempt, error_code, error_message, error_kind, params, parent_run_id, created_at, started_at, finished_at, duration_ms";

export const ACTIVE_RUN_STATUSES: RunStatus[] = ["queued", "running"];

// ---- Review and citations ---------------------------------------------------

export type ReviewStatus = "ai_extracted" | "needs_review" | "confirmed" | "rejected";
export type ReviewFlag =
  | "no_citation"
  | "invalid_citation"
  | "conflicting_date"
  | "low_ocr_quality"
  | "handwritten_source"
  | "ambiguous_date";

export interface Citation {
  id: string;
  run_id: string;
  kind: "document" | "legal_source" | "note";
  event_id: string | null;
  summary_claim_id: string | null;
  document_id: string | null;
  page_number: number | null;
  file_name: string | null;
  legal_source_id: string | null;
  note_id: string | null;
  quoted_excerpt: string | null;
}

export const CITATION_COLUMNS =
  "id, run_id, kind, event_id, summary_claim_id, document_id, page_number, file_name, legal_source_id, note_id, quoted_excerpt";

// ---- Summary (S-06) -----------------------------------------------------------

export type SummarySection = "overview" | "facts" | "parties" | "charges" | "dates" | "places" | "amounts" | "other";
export type PartyRole = "accused" | "victim" | "witness" | "arresting_officer" | "prosecutor" | "other";

export interface CaseSummary {
  id: string;
  run_id: string;
  version: number;
  overview: string | null;
  edited_overview: string | null;
  created_at: string;
}

export const SUMMARY_COLUMNS = "id, run_id, version, overview, edited_overview, created_at";

export interface SummaryClaim {
  id: string;
  summary_id: string;
  section: SummarySection;
  ordinal: number;
  claim_text: string;
  data: Record<string, unknown>;
  edited_text: string | null;
  review_status: ReviewStatus;
  review_flags: ReviewFlag[];
}

export const CLAIM_COLUMNS =
  "id, summary_id, section, ordinal, claim_text, data, edited_text, review_status, review_flags";

// ---- Timeline (S-07) ------------------------------------------------------------

export type EventType =
  | "incident"
  | "arrest"
  | "search"
  | "police_report"
  | "prosecution_interrogation"
  | "detention_order"
  | "detention_renewal"
  | "referral"
  | "hearing"
  | "forensic_report"
  | "other";
export type DatePrecision = "exact" | "month" | "year" | "approximate" | "unknown";

export interface CaseEvent {
  id: string;
  run_id: string;
  parent_event_id: string | null;
  event_type: EventType;
  title: string;
  description: string | null;
  date_start: string | null;
  date_end: string | null;
  date_precision: DatePrecision;
  date_text: string | null;
  detention_days: number | null;
  conflict_group: string | null;
  review_status: ReviewStatus;
  review_flags: ReviewFlag[];
}

export const EVENT_COLUMNS =
  "id, run_id, parent_event_id, event_type, title, description, date_start, date_end, date_precision, date_text, detention_days, conflict_group, review_status, review_flags";

// ---- Viewer (S-08) ----------------------------------------------------------------

export type PageQuality = "ok" | "low_confidence" | "handwritten" | "unreadable";

export interface RunDocumentRef {
  document_id: string;
  file_name: string;
}
