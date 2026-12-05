import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, FileStack, Info, Loader2, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, errorText } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { CaseDocument, TaskType } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DocStatusBadge } from "@/features/files/DocStatusBadge";
import { FileTypeIcon } from "@/features/files/FileTypeIcon";
import { documentsQuery } from "@/features/files/useCaseDocuments";
import { useStartRun, useTaskRuns } from "./useCaseRuns";

export type ChecklistTask = Extract<TaskType, "summary" | "timeline">;

const SELECTABLE = new Set<CaseDocument["status"]>(["ready", "needs_review"]);
export const isSelectable = (d: CaseDocument) => SELECTABLE.has(d.status);

/**
 * S-05 File checklist (UF-04). Opens before every run; the lawyer decides exactly which
 * files the AI may read. Only Ready / Needs review files can be ticked (FR-C1), files
 * uploaded since the last run of the same kind are labelled New and never pre-ticked
 * (FR-C3), and the rest of that run's selection is pre-filled (P2).
 */
export function FileChecklist({
  caseId,
  task,
  open,
  onOpenChange,
  onStarted,
}: {
  caseId: string;
  task: ChecklistTask;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStarted?: (runId: string) => void;
}) {
  const { t } = useTranslation();
  const { latest } = useTaskRuns(caseId, task);
  const startRun = useStartRun();

  const docsQuery = useQuery({
    ...documentsQuery(caseId),
    enabled: open,
    refetchInterval: (q) =>
      open && (q.state.data ?? []).some((d) => d.status === "pending" || d.status === "processing") ? 5_000 : false,
  });

  const previousQuery = useQuery({
    queryKey: ["run-documents", latest?.id],
    enabled: open && !!latest,
    staleTime: Infinity,
    queryFn: async () => {
      const { data, error } = await supabase.from("run_documents").select("document_id").eq("run_id", latest!.id);
      if (error) throw error;
      return data.map((r) => r.document_id as string);
    },
  });

  // A new key every time the dialog opens: a double click or a network retry reuses it,
  // so the server returns the same run instead of starting a second one.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [initialised, setInitialised] = useState(false);

  useEffect(() => {
    if (open) {
      setIdempotencyKey(crypto.randomUUID());
      setInitialised(false);
    }
  }, [open]);

  const docs = docsQuery.data;
  const previousIds = latest ? previousQuery.data : [];
  const previousAt = latest?.created_at ?? null;

  const newIds = useMemo(() => {
    if (!docs || !previousAt) return new Set<string>();
    const since = new Date(previousAt).getTime();
    return new Set(docs.filter((d) => new Date(d.uploaded_at).getTime() > since).map((d) => d.id));
  }, [docs, previousAt]);

  useEffect(() => {
    if (!open || initialised || !docs || previousIds === undefined) return;
    const prev = new Set(previousIds);
    setSelected(new Set(docs.filter((d) => isSelectable(d) && prev.has(d.id) && !newIds.has(d.id)).map((d) => d.id)));
    setInitialised(true);
  }, [open, initialised, docs, previousIds, newIds]);

  // A file that stopped being selectable (deleted, re-processing) drops out of the selection.
  useEffect(() => {
    if (!docs) return;
    setSelected((cur) => {
      const ok = new Set(docs.filter(isSelectable).map((d) => d.id));
      const next = new Set([...cur].filter((id) => ok.has(id)));
      return next.size === cur.size ? cur : next;
    });
  }, [docs]);

  function start() {
    startRun.mutate(
      { case_id: caseId, task_type: task, document_ids: [...selected], idempotency_key: idempotencyKey },
      {
        onSuccess: (res) => {
          if (res.status === "failed") toast.warning(t("runs.startedFailedToast"));
          else toast.success(t("runs.startedToast"));
          onOpenChange(false);
          onStarted?.(res.run_id);
        },
        onError: (err) => {
          toast.error(errorText(t, err));
          if (err instanceof ApiError && err.code === "invalid_selection") void docsQuery.refetch();
          // The request failed before a run existed; a fresh key lets the lawyer try again.
          if (err instanceof ApiError && err.status >= 400 && err.status < 500) setIdempotencyKey(crypto.randomUUID());
        },
      },
    );
  }

  return (
    <ChecklistDialogView
      task={task}
      open={open}
      onOpenChange={onOpenChange}
      caseId={caseId}
      docs={docs}
      loading={docsQuery.isLoading || (!!latest && previousQuery.isLoading)}
      selected={selected}
      onSelectedChange={setSelected}
      newIds={newIds}
      prefilled={!!latest && (previousIds?.length ?? 0) > 0}
      busy={startRun.isPending}
      onStart={start}
    />
  );
}

/** Presentational part of S-05, also used by the development preview. */
export function ChecklistDialogView({
  task,
  open,
  onOpenChange,
  caseId,
  docs,
  loading,
  selected,
  onSelectedChange,
  newIds,
  prefilled,
  busy,
  onStart,
}: {
  task: ChecklistTask;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  caseId: string;
  docs: CaseDocument[] | undefined;
  loading: boolean;
  selected: Set<string>;
  onSelectedChange: (next: Set<string>) => void;
  newIds: Set<string>;
  prefilled: boolean;
  busy: boolean;
  onStart: () => void;
}) {
  const { t } = useTranslation();
  const list = docs ?? [];
  const selectable = list.filter(isSelectable);
  const allTicked = selectable.length > 0 && selectable.every((d) => selected.has(d.id));
  const someTicked = selectable.some((d) => selected.has(d.id));

  // Ready files first (newest first), then the ones that cannot be used yet.
  const ordered = [...list].sort((a, b) => Number(isSelectable(b)) - Number(isSelectable(a)));

  function toggle(id: string, on: boolean) {
    const next = new Set(selected);
    if (on) next.add(id);
    else next.delete(id);
    onSelectedChange(next);
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !busy && onOpenChange(o)}>
      <DialogContent className="flex max-h-[min(44rem,calc(100dvh-2rem))] flex-col gap-0 p-0 sm:max-w-2xl">
        <DialogHeader className="space-y-2 border-b p-5 text-start sm:p-6">
          <DialogTitle className="text-xl">{t(`checklist.title.${task}`)}</DialogTitle>
          <DialogDescription>{t("checklist.description")}</DialogDescription>
        </DialogHeader>

        {loading ? (
          <div className="space-y-3 p-5 sm:p-6">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyChecklist caseId={caseId} text={t("checklist.empty")} onNavigate={() => onOpenChange(false)} />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b bg-secondary/40 px-5 py-3 sm:px-6">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-medium">
                <Checkbox
                  checked={allTicked ? true : someTicked ? "indeterminate" : false}
                  onCheckedChange={(v) => onSelectedChange(v === true ? new Set(selectable.map((d) => d.id)) : new Set())}
                  disabled={selectable.length === 0}
                  aria-label={t("common.selectAll")}
                />
                {t("common.selectAll")}
              </label>
              <Button
                variant="link"
                size="sm"
                className="h-auto px-0"
                onClick={() => onSelectedChange(new Set())}
                disabled={!someTicked}
              >
                {t("common.clearAll")}
              </Button>
              <span className="ms-auto text-sm font-medium tabular-nums" aria-live="polite">
                {t("checklist.selected", {
                  n: formatNumber(selected.size),
                  total: formatNumber(selectable.length),
                })}
              </span>
            </div>

            <p className="flex items-start gap-2 px-5 pt-4 text-sm text-muted-foreground sm:px-6">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              {selectable.length === 0
                ? t("checklist.noneReady")
                : prefilled
                  ? t("checklist.prefilled")
                  : t("checklist.firstRun")}
            </p>

            <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto p-5 sm:p-6">
              {ordered.map((doc) => (
                <ChecklistRow
                  key={doc.id}
                  doc={doc}
                  checked={selected.has(doc.id)}
                  isNew={newIds.has(doc.id)}
                  onToggle={(on) => toggle(doc.id, on)}
                />
              ))}
            </ul>
          </>
        )}

        <DialogFooter className="flex-row items-center gap-3 border-t p-4 sm:justify-between sm:px-6">
          <p className="hidden text-xs text-muted-foreground sm:block">
            {selected.size === 0 && list.length > 0 ? t("checklist.zeroHint") : null}
          </p>
          <div className="flex flex-1 justify-end gap-2 sm:flex-none">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
              {t("common.cancel")}
            </Button>
            <Button onClick={onStart} disabled={selected.size === 0 || busy} className="min-w-36">
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
              {busy ? t("checklist.starting") : t(`checklist.start.${task}`)}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ChecklistRow({
  doc,
  checked,
  isNew,
  onToggle,
}: {
  doc: CaseDocument;
  checked: boolean;
  isNew: boolean;
  onToggle: (on: boolean) => void;
}) {
  const { t } = useTranslation();
  const usable = isSelectable(doc);
  const id = `check-${doc.id}`;
  const meta = [
    doc.page_count ? t("checklist.pages", { count: doc.page_count, n: formatNumber(doc.page_count) }) : null,
    !usable ? t(`checklist.unavailable.${doc.status}`, { defaultValue: "" }) || null : null,
  ].filter(Boolean);

  return (
    <li>
      <label
        htmlFor={id}
        className={cn(
          "flex items-center gap-3 rounded-xl border p-3 transition-colors",
          usable ? "cursor-pointer hover:bg-secondary/50" : "cursor-not-allowed bg-muted/40 opacity-70",
          checked && "border-primary/40 bg-primary/[0.04]",
        )}
      >
        <Checkbox id={id} checked={checked} disabled={!usable} onCheckedChange={(v) => onToggle(v === true)} />
        <FileTypeIcon mime={doc.mime_type} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-medium" title={doc.file_name}>
              {doc.file_name}
            </span>
            {isNew && (
              <span
                className="shrink-0 rounded-full bg-brass/25 px-2 py-px text-[11px] font-semibold text-[oklch(0.45_0.09_75)]"
                title={t("checklist.newHint")}
              >
                {t("common.new")}
              </span>
            )}
          </span>
          <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            {meta.join(" · ")}
            {doc.pages_flagged > 0 && (
              <span className="inline-flex items-center gap-1 text-[oklch(0.5_0.12_70)]">
                <AlertTriangle className="size-3" aria-hidden />
                {t("checklist.flagged", { n: formatNumber(doc.pages_flagged) })}
              </span>
            )}
          </span>
        </span>
        <DocStatusBadge status={doc.status} />
      </label>
    </li>
  );
}

function EmptyChecklist({ caseId, text, onNavigate }: { caseId: string; text: string; onNavigate: () => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-4 p-10 text-center">
      <FileStack className="size-10 text-muted-foreground" aria-hidden />
      <p className="max-w-sm text-muted-foreground">{text}</p>
      <Button asChild variant="outline" onClick={onNavigate}>
        <Link to={`/cases/${caseId}/files`}>{t("checklist.goToFiles")}</Link>
      </Button>
    </div>
  );
}
