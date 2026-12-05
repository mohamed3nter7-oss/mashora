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
