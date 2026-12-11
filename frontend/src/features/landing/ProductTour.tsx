import {
  CalendarClock,
  FileSearch,
  FileUp,
  Gavel,
  MessageSquareText,
  SearchCheck,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Reveal, useMediaQuery, useReducedMotion } from "@/components/motion";
import { cn } from "@/lib/utils";
import { BrowserFrame, DemoVideo, PauseButton, usePausable, type DemoClip } from "./DemoVideo";

/** The tour follows one sample case through the workspace, in the order a lawyer works. */
const STEPS: { clip: DemoClip; icon: LucideIcon; copy: string }[] = [
  { clip: "files", icon: FileUp, copy: "landing.how.upload" },
  { clip: "summary", icon: FileSearch, copy: "landing.features.summary" },
  { clip: "timeline", icon: CalendarClock, copy: "landing.features.timeline" },
  { clip: "legal", icon: Gavel, copy: "landing.features.legal" },
  { clip: "analysis", icon: SearchCheck, copy: "landing.features.analysis" },
  { clip: "ask", icon: MessageSquareText, copy: "landing.features.ask" },
];

function StepNumber({ n, active }: { n: number; active: boolean }) {
  const { t } = useTranslation();
  return (
    <span
      className={cn(
        "text-sm font-semibold tabular-nums transition-colors duration-500",
        active ? "text-brass-ink" : "text-muted-foreground",
      )}
    >
      {n.toLocaleString(t("landing.numberLocale"), { minimumIntegerDigits: 2 })}
    </span>
  );
}

function StepIcon({ icon: Icon, active }: { icon: LucideIcon; active: boolean }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl transition-all duration-500 ease-[var(--ease-spring)]",
        active ? "scale-100 bg-navy shadow-lg shadow-navy/25" : "scale-90 bg-secondary",
      )}
    >
      <Icon className={cn("size-5 transition-colors duration-500", active ? "text-brass" : "text-muted-foreground")} aria-hidden />
    </span>
  );
}

export function ProductTour({ header }: { header: ReactNode }) {
  const { t } = useTranslation();
  const wide = useMediaQuery("(min-width: 1024px)");
  const reduced = useReducedMotion();
  const { paused, toggle } = usePausable();
  const [active, setActive] = useState(0);
  const [furthest, setFurthest] = useState(0);
  const [progress, setProgress] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  // On wide screens the step in the middle of the screen drives the sticky frame.
  useEffect(() => {
    if (!wide || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = stepRefs.current.indexOf(e.target as HTMLLIElement);
          if (i >= 0) setActive(i);
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    stepRefs.current.forEach((n) => n && io.observe(n));
    return () => io.disconnect();
  }, [wide]);

  useEffect(() => {
    setProgress(0);
    setFurthest((f) => Math.max(f, active));
  }, [active]);

  const goTo = (i: number) =>
    stepRefs.current[i]?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });

  return (
    <section id="product" className="relative scroll-mt-16 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {header}

        <div className="mt-14 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.45fr)] lg:gap-14">
          <ol className="space-y-14 lg:space-y-0">
            {STEPS.map(({ clip, icon, copy }, i) => {
              const isActive = !wide || active === i;
              return (
                <li
                  key={clip}
                  ref={(n) => {
                    stepRefs.current[i] = n;
                  }}
                  className="lg:flex lg:min-h-[68vh] lg:items-center"
                >
                  <Reveal variant={wide ? "start" : "up"} className="w-full">
                    <div className={cn("transition-opacity duration-500", wide && !isActive && "opacity-35")}>
                    <div className="flex items-center gap-3">
                      <StepIcon icon={icon} active={isActive} />
                      <StepNumber n={i + 1} active={isActive} />
                    </div>
                    <h3 className="mt-5 text-xl font-semibold sm:text-2xl">{t(`${copy}.title`)}</h3>
                    <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{t(`${copy}.body`)}</p>
                    {wide && (
                      <div className="mt-6 h-0.5 w-40 overflow-hidden rounded-full bg-border" aria-hidden>
                        <div
                          className="h-full origin-left bg-brass transition-transform duration-300 ease-linear rtl:origin-right"
                          style={{ transform: `scaleX(${isActive ? progress : 0})` }}
                        />
                      </div>
                    )}
                    {!wide && (
                      <BrowserFrame
                        className="mt-6"
                        toolbar={<PauseButton paused={paused} onToggle={toggle} />}
                      >
                        <DemoVideo clip={clip} paused={paused} />
                      </BrowserFrame>
                    )}
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>

          {wide && (
            <div className="relative">
              <div className="sticky top-[max(6rem,calc(50vh-17rem))]">
                <div
                  aria-hidden
                  className="glow-drift pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(50%_50%_at_30%_40%,var(--glow-brass),transparent_70%),radial-gradient(45%_45%_at_75%_65%,var(--glow-blue),transparent_70%)] opacity-60"
                />
                <Reveal variant="scale">
                  <BrowserFrame toolbar={<PauseButton paused={paused} onToggle={toggle} />}>
                    <div className="relative aspect-video overflow-hidden bg-background">
                      {STEPS.map(({ clip }, i) =>
                        i <= furthest + 1 ? (
                          <div
                            key={clip}
                            className={cn(
                              "absolute inset-0 transition-[opacity,transform,filter] duration-700 ease-[var(--ease-out)] motion-reduce:transition-none",
                              active === i ? "scale-100 opacity-100 blur-0" : "pointer-events-none scale-[1.04] opacity-0 blur-sm",
                            )}
                          >
                            <DemoVideo
                              clip={clip}
                              active={active === i}
                              paused={paused}
                              onProgress={active === i ? setProgress : undefined}
                            />
                          </div>
                        ) : null,
                      )}
                    </div>
                  </BrowserFrame>
                </Reveal>

                {/* Step tabs under the frame jump straight to a step. */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5" role="group" aria-label={t("landing.demo.eyebrow")}>
                  {STEPS.map(({ clip, icon: Icon, copy }, i) => (
                    <button
                      key={clip}
                      type="button"
                      onClick={() => goTo(i)}
                      title={t(`${copy}.title`)}
                      aria-current={active === i ? "step" : undefined}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active === i
                          ? "bg-navy text-white shadow-md shadow-navy/20"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      <Icon className={cn("size-3.5", active === i && "text-brass")} aria-hidden />
                      <span className="hidden xl:inline">{t(`${copy}.title`)}</span>
                      <span className="sr-only xl:hidden">{t(`${copy}.title`)}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-center text-xs text-muted-foreground">{t("landing.demo.sample")}</p>
              </div>
            </div>
          )}
        </div>
        {!wide && <p className="mt-8 text-center text-xs text-muted-foreground">{t("landing.demo.sample")}</p>}
      </div>
    </section>
  );
}
