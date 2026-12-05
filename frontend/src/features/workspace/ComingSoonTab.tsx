import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link, Navigate, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { TABS, type TabKey } from "./tabs";

/** Honest placeholder for sections that arrive in later milestones (W2, W3). */
export function ComingSoonTab() {
  const { t } = useTranslation();
  const { tab } = useParams();
  const def = TABS.find((x) => x.key === tab && !x.live);
  if (!def) return <Navigate to="../files" replace />;
  const Icon = def.icon;
  const key = def.key as Exclude<TabKey, "files">;

  return (
    <section className="flex flex-col items-center rounded-3xl border bg-card px-6 py-14 text-center shadow-xs">
      <span className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-accent">
        <Icon className="size-7 text-primary" aria-hidden />
      </span>
      <h2 className="text-lg font-bold">{t(`workspace.tabs.${key}`)}</h2>
      <p className="mt-1 text-sm font-medium text-muted-foreground">{t("workspace.comingTitle")}</p>
      <p className="mt-4 max-w-lg leading-relaxed">{t(`workspace.comingBody.${key}`)}</p>
      <p className="mt-2 max-w-lg text-sm text-muted-foreground">{t("workspace.comingHint")}</p>
      <Button asChild variant="outline" className="mt-6">
        <Link to="../files">
          {t("workspace.tabs.files")}
          <ArrowLeft className="size-4 ltr:rotate-180" aria-hidden />
        </Link>
      </Button>
    </section>
  );
}
