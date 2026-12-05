import { FileText, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";

/** A drawn (not screenshotted) preview of the case workspace: summary points with page citations. */
export function HeroMock() {
  const { t } = useTranslation();
  const tabs = ["files", "summary", "timeline", "legal"] as const;
  const points = [
    { text: t("landing.mock.point1"), cite: t("landing.mock.cite1") },
    { text: t("landing.mock.point2"), cite: t("landing.mock.cite2") },
    { text: t("landing.mock.point3"), cite: t("landing.mock.cite3"), flag: true },
  ];

  return (
    <div className="relative" aria-hidden>
      <div className="absolute -inset-6 rounded-[2rem] bg-brass/15 blur-3xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-card text-foreground shadow-2xl shadow-black/30">
        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b bg-secondary/60 px-4 py-3">
          <span className="size-2.5 rounded-full bg-status-failed/70" />
          <span className="size-2.5 rounded-full bg-status-review/70" />
          <span className="size-2.5 rounded-full bg-status-ready/70" />
          <span className="ms-3 truncate text-xs font-medium text-muted-foreground">{t("landing.mock.caseTitle")}</span>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 border-b px-3 pt-2 text-xs">
          {tabs.map((tab) => (
            <span
              key={tab}
              className={
                tab === "summary"
                  ? "rounded-t-md border-b-2 border-primary px-3 py-2 font-semibold"
                  : "px-3 py-2 text-muted-foreground"
              }
            >
              {t(`landing.mock.tab.${tab}`)}
            </span>
          ))}
        </div>

        <div className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sparkles className="size-4 text-brass" />
            {t("landing.mock.summaryTitle")}
          </div>
          <ul className="space-y-2.5">
            {points.map((p) => (
              <li key={p.text} className="rounded-xl border bg-background/60 p-3 text-sm leading-relaxed">
                <p>{p.text}</p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Badge variant="outline" className="gap-1 font-normal text-muted-foreground">
                    <FileText />
                    {p.cite}
                  </Badge>
                  {p.flag && (
                    <Badge className="bg-status-review/15 font-medium text-status-review">
                      {t("landing.mock.flag")}
                    </Badge>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
