import { AlertCircle, FolderPlus, Plus, Search, SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { errorText } from "@/lib/api";
import { formatNumber } from "@/lib/format";
import type { CaseListRow, CaseStatus } from "@/lib/types";
import { cn } from "@/lib/utils";
import { ArchiveCaseDialog } from "./ArchiveCaseDialog";
import { CaseCard } from "./CaseCard";
import { CaseFormDialog } from "./CaseFormDialog";
import { useCases, useCreateCase, useDeleteCase, useUpdateCase, type CaseInput } from "./useCases";

export function CasesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useCases();
  const createCase = useCreateCase();
  const updateCase = useUpdateCase();
  const deleteCase = useDeleteCase();
  const [deleting, setDeleting] = useState<CaseListRow | null>(null);

  const [filter, setFilter] = useState<CaseStatus>("active");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CaseListRow | null>(null);
  const [archiving, setArchiving] = useState<CaseListRow | null>(null);

  const counts = useMemo(
    () => ({
      active: data?.filter((c) => c.status === "active").length ?? 0,
      archived: data?.filter((c) => c.status === "archived").length ?? 0,
    }),
    [data],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data ?? [])
      .filter((c) => c.status === filter)
      .filter(
        (c) =>
          !q ||
          [c.title, c.case_number, c.court, c.description].some((v) => v?.toLowerCase().includes(q)),
      );
  }, [data, filter, query]);

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function handleSubmit(input: CaseInput) {
    if (editing) {
      updateCase.mutate(
        { id: editing.id, patch: input },
        {
          onSuccess: () => {
            toast.success(t("cases.savedToast"));
            setFormOpen(false);
          },
          onError: (err) => toast.error(errorText(t, err)),
        },
      );
    } else {
      createCase.mutate(input, {
        onSuccess: (row) => {
          toast.success(t("cases.createdToast"));
          setFormOpen(false);
          navigate(`/cases/${row.id}/files`);
        },
        onError: (err) => toast.error(errorText(t, err)),
      });
    }
  }

  function setArchived(row: CaseListRow, archived: boolean) {
    updateCase.mutate(
      { id: row.id, patch: { status: archived ? "archived" : "active" } },
      {
        onSuccess: () => {
          toast.success(archived ? t("cases.archivedToast") : t("cases.unarchivedToast"));
          setArchiving(null);
        },
        onError: (err) => toast.error(errorText(t, err)),
      },
    );
  }

  function confirmDelete() {
    if (!deleting) return;
    deleteCase.mutate(deleting.id, {
      onSuccess: () => {
        toast.success(t("cases.deletedToast"));
        setDeleting(null);
      },
      onError: (err) => toast.error(errorText(t, err)),
    });
  }

  const hasNoCases = !isLoading && !isError && (data?.length ?? 0) === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">{t("cases.title")}</h1>
          <p className="mt-1 text-muted-foreground">{t("cases.subtitle")}</p>
        </div>
        {!hasNoCases && (
          <Button size="lg" onClick={openCreate}>
            <Plus className="size-4" aria-hidden />
            {t("cases.new")}
          </Button>
        )}
      </div>

      {hasNoCases ? (
        <EmptyCases onCreate={openCreate} />
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("cases.searchPlaceholder")}
                aria-label={t("common.search")}
                className="h-11 bg-card ps-9"
              />
            </div>
            <div role="tablist" className="inline-flex h-11 shrink-0 rounded-xl border bg-card p-1">
              {(["active", "archived"] as const).map((key) => (
                <button
                  key={key}
                  role="tab"
                  aria-selected={filter === key}
                  onClick={() => setFilter(key)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors",
                    filter === key ? "bg-primary text-primary-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t(`cases.${key}`)}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-xs tabular-nums",
                      filter === key ? "bg-primary-foreground/15" : "bg-secondary",
                    )}
                  >
                    {formatNumber(counts[key])}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-40 rounded-2xl" />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 text-center">
              <AlertCircle className="size-8 text-destructive" aria-hidden />
              <p>{t("cases.loadError")}</p>
              <Button variant="outline" onClick={() => refetch()}>
                {t("common.tryAgain")}
              </Button>
            </div>
          ) : visible.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
              <SearchX className="size-8" aria-hidden />
              <p>{query.trim() ? t("cases.noResults", { query: query.trim() }) : t("cases.noArchived")}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((row, i) => (
                <CaseCard
                  key={row.id}
                  row={row}
                  index={i}
                  onDelete={setDeleting}
                  onEdit={(r) => {
                    setEditing(r);
                    setFormOpen(true);
                  }}
                  onToggleArchive={(r) => (r.status === "archived" ? setArchived(r, false) : setArchiving(r))}
                />
              ))}
            </div>
          )}
        </>
      )}

      <CaseFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        initial={editing}
        busy={createCase.isPending || updateCase.isPending}
        onSubmit={handleSubmit}
      />
      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        busy={deleteCase.isPending}
        onOpenChange={(open) => !open && setDeleting(null)}
        onConfirm={confirmDelete}
        title={t("cases.deleteTitle", { title: deleting?.title ?? "" })}
        body={
          <>
            <p>{t("cases.deleteBody")}</p>
            <p className="font-medium text-foreground">{t("common.cannotUndo")}</p>
          </>
        }
        confirmLabel={t("cases.delete")}
      />
      <ArchiveCaseDialog
        open={Boolean(archiving)}
        busy={updateCase.isPending}
        onOpenChange={(open) => !open && setArchiving(null)}
        onConfirm={() => archiving && setArchived(archiving, true)}
      />
    </div>
  );
}

function EmptyCases({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();
  const steps = [
    { title: t("cases.step1Title"), body: t("cases.step1Body") },
    { title: t("cases.step2Title"), body: t("cases.step2Body") },
    { title: t("cases.step3Title"), body: t("cases.step3Body") },
  ];
  return (
    <section className="rounded-3xl border bg-card px-6 py-12 text-center shadow-xs sm:px-12">
      <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-accent">
        <FolderPlus className="size-7 text-primary" aria-hidden />
      </span>
      <h2 className="text-xl font-bold">{t("cases.emptyTitle")}</h2>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">{t("cases.emptyBody")}</p>
      <ol className="mx-auto mt-8 grid max-w-3xl gap-4 text-start sm:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="rounded-2xl bg-secondary/70 p-4">
            <span className="mb-2 flex size-7 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
              {formatNumber(i + 1)}
            </span>
            <p className="font-semibold">{s.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
      <Button size="lg" className="mt-8" onClick={onCreate}>
        <Plus className="size-4" aria-hidden />
        {t("cases.new")}
      </Button>
    </section>
  );
}
