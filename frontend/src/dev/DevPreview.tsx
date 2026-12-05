// Development-only screen (/__dev/preview): renders the W2 screens with fixture data so
// they can be checked without signing in. Excluded from production builds (see App.tsx).
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import type { CaseEvent, ReviewStatus, SummaryClaim } from "@/lib/types";
import { cn } from "@/lib/utils";
import { documentsKey } from "@/features/files/useCaseDocuments";
import { groupCitations } from "@/features/review/citations";
import { ChecklistDialogView, isSelectable } from "@/features/runs/FileChecklist";
import { RunStatusCard } from "@/features/runs/RunStatusCard";
import { TaskEmptyState, TaskHeader } from "@/features/runs/TaskHeader";
import { runsKey } from "@/features/runs/useCaseRuns";
import { SummaryView } from "@/features/summary/SummaryView";
import { TimelineView } from "@/features/timeline/TimelineView";
import { SourceViewer } from "@/features/viewer/SourceViewer";
import {
  DEV_CASE_ID,
  DEV_SAMPLE_PDF_URL,
  devCase,
  devDocuments,
  devEvents,
  devRunCards,
  devRuns,
  devSummary,
  devSummaryCitations,
  devSummaryDocuments,
  devTimelineCitations,
} from "./fixtures";

const SECTIONS = ["summary", "timeline", "checklist", "runs", "empty"] as const;
type Section = (typeof SECTIONS)[number];

function seed(qc: QueryClient) {
  for (const prefix of ["runs", "case-documents", "run-documents", "source-file", "citation", "document-page"]) {
    qc.setQueryDefaults([prefix], { staleTime: Infinity, refetchInterval: false, retry: false });
  }
  qc.setQueryData(runsKey(DEV_CASE_ID), devRuns);
  qc.setQueryData(documentsKey(DEV_CASE_ID), devDocuments);
  for (const c of [...devSummaryCitations, ...devTimelineCitations]) qc.setQueryData(["citation", c.id], c);
  for (const d of devDocuments) {
    for (let page = 1; page <= 3; page++) {
      const quality = page === 2 && d.status === "needs_review" ? "low_confidence" : page === 2 ? "handwritten" : "ok";
      qc.setQueryData(["document-page", d.id, page], {
        page_number: page,
        quality,
        ocr_confidence: quality === "ok" ? 0.97 : 0.61,
        text: "نص تجريبي مستخرج من الصفحة لأغراض العرض فقط.\nإنه في يوم ١٢ / ٣ / ٢٠٢٦ الساعة ١١ مساءً، وأثناء تواجدنا بكمين طريق النصر…",
      });
    }
  }
}

export default function DevPreview() {
  const qc = useQueryClient();
  const [ready] = useState(() => {
    seed(qc);
    return true;
  });
  const [params, setParams] = useSearchParams();
  const section = (params.get("section") as Section) ?? "summary";
  const [sampleReady, setSampleReady] = useState(false);

  // The sample PDF stands in for every file's original.
  useEffect(() => {
    void fetch(DEV_SAMPLE_PDF_URL)
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status)))))
      .then((blob) => {
        for (const d of devDocuments) qc.setQueryData(["source-file", d.id], blob);
        setSampleReady(true);
      })
      .catch(() => console.warn("[dev] sample PDF missing at", DEV_SAMPLE_PDF_URL));
  }, [qc]);

  if (!ready) return null;

  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3">
          <BrandMark />
          <span className="rounded bg-status-review/20 px-2 py-0.5 text-xs font-semibold">DEV PREVIEW</span>
          <nav className="flex flex-wrap gap-1">
            {SECTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setParams({ section: s })}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm",
                  s === section ? "bg-primary text-primary-foreground" : "hover:bg-secondary",
                )}
              >
                {s}
              </button>
            ))}
          </nav>
          <LanguageSwitch className="ms-auto" />
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        {section === "summary" && <SummarySection />}
        {section === "timeline" && <TimelineSection />}
        {section === "checklist" && <ChecklistSection />}
        {section === "runs" && (
          <div className="space-y-4">
            {devRunCards.map((r) => (
              <RunStatusCard key={r.id} run={r} />
            ))}
          </div>
        )}
        {section === "empty" && (
          <div className="space-y-6">
            <TaskEmptyState caseRow={devCase} task="summary" onStart={() => undefined} />
            <TaskEmptyState caseRow={devCase} task="timeline" onStart={() => undefined} />
          </div>
        )}
      </main>
      {sampleReady && <SourceViewer caseId={DEV_CASE_ID} />}
    </div>
  );
}

function SummarySection() {
  const [overview, setOverview] = useState<string | null>(null);
  const [claims, setClaims] = useState<SummaryClaim[]>(devSummary.claims);
  const [open, setOpen] = useState(false);
  return (
    <>
      <TaskHeader caseRow={devCase} task="summary" hasResult checklistOpen={open} onChecklistOpenChange={setOpen} />
      <SummaryView
        overview={devSummary.overview}
        editedOverview={overview}
        claims={claims}
        citations={groupCitations(devSummaryCitations)}
        documents={devSummaryDocuments}
        readOnly={false}
        onSaveOverview={async (text) => setOverview(text)}
        onSaveClaim={async (id, text) => setClaims((cs) => cs.map((c) => (c.id === id ? { ...c, edited_text: text } : c)))}
      />
    </>
  );
}

function TimelineSection() {
  const [events, setEvents] = useState<CaseEvent[]>(devEvents);
  const [open, setOpen] = useState(false);
  return (
    <>
      <TaskHeader caseRow={devCase} task="timeline" hasResult checklistOpen={open} onChecklistOpenChange={setOpen} />
      <TimelineView
        events={events}
        citations={groupCitations(devTimelineCitations)}
        readOnly={false}
        onSetStatus={(e, status: ReviewStatus) =>
          setEvents((list) => list.map((x) => (x.id === e.id ? { ...x, review_status: status } : x)))
        }
      />
    </>
  );
}

function ChecklistSection() {
  const lastRunAt = devRuns[0].created_at;
  const newIds = new Set(devDocuments.filter((d) => d.uploaded_at > lastRunAt).map((d) => d.id));
  const [selected, setSelected] = useState(
    () => new Set(devDocuments.filter((d) => isSelectable(d) && !newIds.has(d.id)).map((d) => d.id)),
  );
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" className="rounded-md border px-3 py-1.5" onClick={() => setOpen(true)}>
        open checklist
      </button>
      <ChecklistDialogView
        task="timeline"
        open={open}
        onOpenChange={setOpen}
        caseId={DEV_CASE_ID}
        docs={devDocuments}
        loading={false}
        selected={selected}
        onSelectedChange={setSelected}
        newIds={newIds}
        prefilled
        busy={false}
        onStart={() => setOpen(false)}
      />
    </>
  );
}
