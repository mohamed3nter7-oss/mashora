import {
  ArrowLeft,
  ArrowDown,
  BookOpenCheck,
  CalendarClock,
  Check,
  FileQuestion,
  FileSearch,
  FileStack,
  FileUp,
  FolderLock,
  Gavel,
  Languages,
  ListChecks,
  MessageSquareText,
  NotebookPen,
  Quote,
  Scale,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  UserCheck,
  type LucideIcon,
} from "lucide-react";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { BackToTop, Reveal, trackSpotlight, useInView, WordReveal } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import { BrowserFrame, DemoVideo, PauseButton, usePausable } from "./DemoVideo";
import { LANDING_SECTIONS, LandingNav } from "./LandingNav";
import { ProductTour } from "./ProductTour";

/** Photos are stored in public/landing so the page works offline. Credits appear in the footer. */
const PHOTOS = {
  hero: "/landing/hero-law-books.jpg",
  lawyer: "/landing/lawyer-writing.jpg",
  library: "/landing/library.jpg",
};
const CREDITS = [
  { name: "Abhishek Tiwari", url: "https://unsplash.com/@abhi_2410" },
  { name: "Leon Seibert", url: "https://unsplash.com/@yapics" },
  { name: "Ilya Semenov", url: "https://unsplash.com/@si1og" },
];

/** Soft brass and ink light on the dark stage. */
const STAGE_GLOW =
  "bg-[radial-gradient(60%_55%_at_50%_0%,var(--glow-blue),transparent_70%),radial-gradient(40%_40%_at_85%_30%,var(--glow-brass),transparent_70%)]";

/** Faint grid lines on dark bands, fading out towards the edges. */
const GRID =
  "bg-[linear-gradient(to_right,oklch(1_0_0/.05)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/.05)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black_20%,transparent_75%)]";

const BRASS_BUTTON =
  "btn-shine group h-12 rounded-xl bg-brass px-6 text-base font-semibold text-navy shadow-lg shadow-brass/25 hover:-translate-y-0.5 hover:bg-brass hover:shadow-xl hover:shadow-brass/30";
const GLASS_BUTTON =
  "h-12 rounded-xl border-white/20 bg-white/5 px-6 text-base text-white backdrop-blur hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/10 hover:text-white dark:border-white/20 dark:bg-white/5";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

function IconTile({ icon: Icon, dark = false, className }: { icon: LucideIcon; dark?: boolean; className?: string }) {
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-500 ease-[var(--ease-spring)]",
        dark ? "bg-white/10 ring-1 ring-white/15" : "bg-navy shadow-md shadow-navy/20 ring-1 ring-navy/10 dark:ring-white/10",
        className,
      )}
    >
      <Icon className="size-5 text-brass" aria-hidden />
    </span>
  );
}

function Eyebrow({ children, dark = false, center = false }: { children: ReactNode; dark?: boolean; center?: boolean }) {
  return (
    <p
      className={cn(
        "flex items-center gap-2 text-sm font-semibold tracking-wide",
        dark ? "text-brass" : "text-brass-ink",
        center && "justify-center",
      )}
    >
      <span className="h-px w-6 bg-current" aria-hidden />
      {children}
      {center && <span className="h-px w-6 bg-current" aria-hidden />}
    </p>
  );
}

/** Section heading: the eyebrow, then the title wiping up into view, then the lead. */
function SectionHeading({
  eyebrow,
  title,
  lead,
  dark = false,
  center = false,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <div className={cn(center && "mx-auto max-w-3xl text-center")}>
      <Reveal variant="blur">
        <Eyebrow dark={dark} center={center}>
          {eyebrow}
        </Eyebrow>
      </Reveal>
      <Reveal as="h2" variant="mask" delay={120} className="mt-4 text-title text-balance">
        {title}
      </Reveal>
      {lead && (
        <Reveal
          as="p"
          delay={260}
          className={cn("mt-5 text-lg leading-relaxed", dark ? "text-white/70" : "text-muted-foreground", center && "mx-auto max-w-2xl")}
        >
          {lead}
        </Reveal>
      )}
    </div>
  );
}

function Section({ id, className, children }: { id?: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={cn("relative scroll-mt-16 py-24 sm:py-32", className)}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}

function PrimaryCtas({ withTour = false }: { withTour?: boolean }) {
  const { t } = useTranslation();
  const { session } = useAuth();
  const arrow = (
    <ArrowLeft
      className="size-4 transition-transform duration-300 ltr:rotate-180 ltr:group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
      aria-hidden
    />
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {session ? (
        <Button asChild size="lg" className={BRASS_BUTTON}>
          <Link to="/dashboard">
            {t("landing.cta.openCases")}
            {arrow}
          </Link>
        </Button>
      ) : (
        <>
          <Button asChild size="lg" className={BRASS_BUTTON}>
            <Link to="/signin?mode=signup">
              {t("landing.cta.getStarted")}
              {arrow}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className={GLASS_BUTTON}>
            <Link to="/signin">{t("landing.cta.signIn")}</Link>
          </Button>
        </>
      )}
      {withTour && (
        <a
          href="#product"
          className="group inline-flex h-12 items-center gap-2 rounded-xl px-4 text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:outline-none"
        >
          {t("landing.hero.tour")}
          <ArrowDown className="size-4 transition-transform duration-300 group-hover:translate-y-0.5" aria-hidden />
        </a>
      )}
    </div>
  );
}

/* ---- Hero: a composed stage, the promise word by word, then the product itself ----- */

function FloatingChip({
  icon: Icon,
  children,
  className,
  enter,
  float,
}: {
  icon: LucideIcon;
  children: ReactNode;
  className?: string;
  enter: number;
  float: number;
}) {
  return (
    <div className={cn("intro-pop absolute z-10 hidden xl:block", className)} style={delay(enter)} aria-hidden>
      <div
        className="float-y flex items-center gap-2.5 rounded-xl border border-white/15 bg-stage-raised/80 px-3.5 py-2.5 text-sm font-medium text-white shadow-2xl shadow-black/40 backdrop-blur-md"
        style={{ "--float-delay": `${float}s` } as CSSProperties}
      >
        <span className="flex size-7 items-center justify-center rounded-lg bg-brass/15 ring-1 ring-brass/30">
          <Icon className="size-3.5 text-brass" />
        </span>
        {children}
      </div>
    </div>
  );
}

function Hero() {
  const { t } = useTranslation();
  const { paused, toggle } = usePausable();
  const titleStart = t("landing.hero.titleStart");
  const startWords = titleStart.split(/\s+/).length;

  return (
    <section className="relative isolate overflow-x-clip pt-32 sm:pt-40">
      {/* The dark stage stops partway down the product frame, so the frame bridges into the page. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[calc(100%-clamp(7rem,22vw,17rem))] overflow-hidden bg-stage">
        <img
          src={PHOTOS.hero}
          alt=""
          className="parallax-slow absolute inset-0 size-full object-cover opacity-[0.12] mix-blend-luminosity"
          fetchPriority="high"
        />
        <div className={cn("glow-drift absolute -inset-[10%]", STAGE_GLOW)} />
        <div className={cn("absolute inset-0", GRID)} />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-stage" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-brass/40 to-transparent" />
      </div>

      <div className="mx-auto max-w-4xl px-4 text-center text-white sm:px-6">
        <span
          className="intro-pop inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium text-white/85 ring-1 ring-white/15 backdrop-blur"
          style={delay(100)}
        >
          <span className="relative flex size-2">
            <span className="ping-soft absolute inset-0 rounded-full bg-brass" />
            <span className="relative size-2 rounded-full bg-brass" />
          </span>
          {t("landing.hero.eyebrow")}
        </span>

        <h1 className="mt-7 text-display text-balance">
          <WordReveal text={titleStart} base={250} />{" "}
          <WordReveal
            text={t("landing.hero.titleAccent")}
            base={250 + startWords * 70}
            className="text-transparent [&_.intro-word]:bg-gradient-to-b [&_.intro-word]:from-[oklch(0.9_0.07_85)] [&_.intro-word]:to-brass [&_.intro-word]:bg-clip-text [&_.intro-word]:pb-[0.08em]"
          />
        </h1>

        <p className="intro-rise mx-auto mt-7 max-w-2xl text-base leading-relaxed text-white/70 sm:text-lg" style={delay(900)}>
          {t("landing.hero.lead")}
        </p>
        <div className="intro-pop mt-10" style={delay(1150)}>
          <PrimaryCtas withTour />
        </div>
        <p className="intro-rise mt-6 text-xs text-white/45" style={delay(1350)}>
          {t("auth.panelFootnote")}
        </p>
      </div>

      {/* The product reveal */}
      <div className="relative mx-auto mt-16 max-w-5xl px-4 sm:mt-20 sm:px-6">
        <div
          aria-hidden
          className="glow-drift pointer-events-none absolute inset-x-[5%] -top-16 -z-10 h-3/4 bg-[radial-gradient(50%_50%_at_50%_50%,var(--glow-brass),transparent_70%)]"
        />
        <FloatingChip icon={Quote} className="-start-6 top-[18%]" enter={2000} float={0}>
          {t("landing.facts.citations")}
        </FloatingChip>
        <FloatingChip icon={Gavel} className="-end-8 top-[42%]" enter={2250} float={1.4}>
          {t("landing.facts.law")}
        </FloatingChip>
        <FloatingChip icon={FolderLock} className="-start-2 bottom-[14%]" enter={2500} float={2.6}>
          {t("landing.facts.private")}
        </FloatingChip>

        <div className="stage-tilt origin-top">
          <div className="intro-stage" style={delay(1300)}>
            <BrowserFrame
              className="sweep-once"
              toolbar={<PauseButton paused={paused} onToggle={toggle} />}
            >
              <DemoVideo clip="dashboard" paused={paused} />
            </BrowserFrame>
          </div>
        </div>
        <p className="intro-rise mt-4 text-center text-xs text-muted-foreground" style={delay(1900)}>
          {t("landing.demo.sample")}
        </p>
      </div>
    </section>
  );
}

/** Plain facts about the product, no invented numbers. */
function FactStrip() {
  const { t } = useTranslation();
  const facts: { key: string; icon: LucideIcon }[] = [
    { key: "citations", icon: Quote },
    { key: "law", icon: Gavel },
    { key: "private", icon: FolderLock },
    { key: "arabic", icon: Languages },
  ];
  return (
    <div className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
      <ul className="grid grid-cols-2 gap-x-6 gap-y-5 border-y py-7 lg:grid-cols-4">
        {facts.map(({ key, icon: Icon }, i) => (
          <Reveal as="li" key={key} delay={i * 90} variant="blur" className="group flex items-center justify-center gap-3 text-center lg:text-start">
            <Icon
              className="size-5 shrink-0 text-brass-ink transition-transform duration-500 ease-[var(--ease-spring)] group-hover:scale-125 group-hover:-rotate-6"
              aria-hidden
            />
            <span className="text-sm leading-snug font-medium">{t(`landing.facts.${key}`)}</span>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

/* ---- Problem: scattered pages that fall into order ---------------------------------- */

/** Scattered, then stacked: where each page sits before and after it scrolls into view. */
const PAGES = [
  { from: "translate(-58%, -30%) rotate(-16deg)", to: "translate(-8%, -6%) rotate(-4deg)" },
  { from: "translate(52%, -38%) rotate(14deg)", to: "translate(-4%, -3%) rotate(-2deg)" },
  { from: "translate(-48%, 34%) rotate(10deg)", to: "translate(0%, 0%) rotate(0deg)" },
  { from: "translate(60%, 28%) rotate(-12deg)", to: "translate(4%, 3%) rotate(2deg)" },
  { from: "translate(4%, -4%) rotate(5deg)", to: "translate(8%, 6%) rotate(4deg)" },
];

function PagesIllustration() {
  const { t } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  const ordered = useInView(ref, { threshold: 0.45 });

  return (
    <div ref={ref} className="relative mx-auto aspect-[5/4] w-full max-w-md" aria-hidden>
      <div className="absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,var(--glow-brass),transparent)] opacity-50" />
      {PAGES.map((p, i) => {
        const top = i === PAGES.length - 1;
        return (
          <div
            key={i}
            className="absolute top-[14%] left-[27%] w-[46%] transition-transform duration-[1300ms] ease-[var(--ease-out)] motion-reduce:transition-none"
            style={{ transform: ordered ? p.to : p.from, transitionDelay: `${i * 80}ms` }}
          >
            <div className="aspect-[3/4] rounded-lg border bg-card p-[9%] shadow-lift">
              <div className="h-1.5 w-1/2 rounded-full bg-foreground/15" />
              <div className="mt-[12%] space-y-[7%]">
                {[92, 80, 88, 64, 84, 72, 90, 55].map((w, j) => (
                  <div
                    key={j}
                    className={cn(
                      "h-1 rounded-full transition-colors duration-700",
                      top && j === 3 && ordered ? "bg-brass" : "bg-foreground/10",
                    )}
                    style={{ width: `${w}%`, transitionDelay: top && j === 3 ? "1300ms" : undefined }}
                  />
                ))}
              </div>
              {!ordered && i % 2 === 0 && (
                <FileQuestion className="absolute end-[10%] bottom-[8%] size-5 text-muted-foreground/40" />
              )}
            </div>
          </div>
        );
      })}
      {/* Once in order, the important line is marked and its citation appears. */}
      <div
        className={cn(
          "absolute end-0 bottom-[8%] flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs font-semibold shadow-lift transition-all duration-700 ease-[var(--ease-spring)] motion-reduce:transition-none",
          ordered ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-90 opacity-0",
        )}
        style={{ transitionDelay: ordered ? "1500ms" : "0ms" }}
      >
        <span className="flex size-6 items-center justify-center rounded-md bg-navy">
          <Quote className="size-3 text-brass" />
        </span>
        {t("landing.facts.citations")}
      </div>
    </div>
  );
}

function Problem() {
  const { t } = useTranslation();
  const items: { key: string; icon: LucideIcon }[] = [
    { key: "scattered", icon: FileStack },
    { key: "noSource", icon: FileQuestion },
    { key: "generic", icon: Sparkles },
  ];
  return (
    <Section className="overflow-x-clip">
      <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <SectionHeading eyebrow={t("landing.problem.eyebrow")} title={t("landing.problem.title")} />
          <ol className="mt-10 space-y-3">
            {items.map(({ key, icon: Icon }, i) => (
              <Reveal
                as="li"
                key={key}
                variant="start"
                delay={i * 120}
                className="group flex gap-4 rounded-2xl border border-transparent p-4 hover:border-border hover:bg-card hover:shadow-soft"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-muted-foreground transition-colors duration-300 group-hover:bg-navy group-hover:text-brass">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{t(`landing.problem.${key}.title`)}</h3>
                  <p className="mt-1 leading-relaxed text-muted-foreground">{t(`landing.problem.${key}.body`)}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <PagesIllustration />
      </div>
    </Section>
  );
}

/* ---- Features: a bento grid with a pointer-following light ------------------------- */

function Features() {
  const { t } = useTranslation();
  const items: { key: string; icon: LucideIcon; wide?: boolean }[] = [
    { key: "summary", icon: FileSearch, wide: true },
    { key: "timeline", icon: CalendarClock },
    { key: "legal", icon: Gavel },
    { key: "analysis", icon: SearchCheck, wide: true },
    { key: "ask", icon: MessageSquareText },
    { key: "notes", icon: NotebookPen },
  ];
  return (
    <Section id="features" className="bg-secondary/50">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <SectionHeading eyebrow={t("landing.features.eyebrow")} title={t("landing.features.title")} />
        </div>
        <Reveal as="p" delay={300} className="max-w-sm text-muted-foreground">
          {t("landing.features.lead")}
        </Reveal>
      </div>
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ key, icon, wide }, i) => (
          <Reveal
            as="article"
            key={key}
            variant="scale"
            delay={(i % 4) * 90}
            onPointerMove={trackSpotlight}
            className={cn(
              "spotlight group relative overflow-hidden rounded-2xl border bg-card p-6 shadow-soft hover:-translate-y-1 hover:border-brass/40 hover:shadow-lift",
              wide && "lg:col-span-2",
            )}
          >
            <IconTile icon={icon} className="group-hover:scale-110 group-hover:-rotate-6" />
            <h3 className="mt-5 text-lg font-semibold">{t(`landing.features.${key}.title`)}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{t(`landing.features.${key}.body`)}</p>
            {wide && (
              <p className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-brass/15 px-2.5 py-1 text-xs font-semibold text-brass-ink">
                <Quote className="size-3" aria-hidden />
                {t("landing.features.cited")}
              </p>
            )}
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ---- How it works: a line that draws through three steps ---------------------------- */

function HowItWorks() {
  const { t } = useTranslation();
  const ref = useRef<HTMLOListElement>(null);
  const drawn = useInView(ref, { threshold: 0.35 });
  const steps: { key: string; icon: LucideIcon }[] = [
    { key: "upload", icon: FileUp },
    { key: "choose", icon: ListChecks },
    { key: "review", icon: UserCheck },
  ];
  return (
    <Section id="how">
      <SectionHeading center eyebrow={t("landing.how.eyebrow")} title={t("landing.how.title")} />
      <ol ref={ref} className="relative mt-20 grid gap-12 md:grid-cols-3 md:gap-8">
        {/* Desktop: across. Mobile: down the start edge. */}
        <div aria-hidden className="absolute inset-x-[16.6%] top-8 hidden h-px bg-border md:block">
          <div
            className={cn(
              "h-full origin-left bg-gradient-to-r from-brass/40 via-brass to-brass/40 transition-transform duration-[1600ms] ease-[var(--ease-in-out)] motion-reduce:transition-none rtl:origin-right",
              drawn ? "scale-x-100" : "scale-x-0",
            )}
          />
        </div>
        <div aria-hidden className="absolute start-8 top-8 bottom-8 w-px bg-border md:hidden">
          <div
            className={cn(
              "h-full w-full origin-top bg-brass transition-transform duration-[1600ms] ease-[var(--ease-in-out)] motion-reduce:transition-none",
              drawn ? "scale-y-100" : "scale-y-0",
            )}
          />
        </div>
        {steps.map(({ key, icon: Icon }, i) => (
          <li key={key} className="group relative flex gap-5 md:block md:text-center">
            <span
              className={cn(
                "relative flex size-16 shrink-0 items-center justify-center rounded-2xl bg-navy text-white shadow-xl shadow-navy/25 ring-[6px] ring-background transition-all duration-700 ease-[var(--ease-spring)] group-hover:-translate-y-1 group-hover:rotate-3 motion-reduce:transition-none md:mx-auto",
                drawn ? "scale-100 opacity-100" : "scale-75 opacity-0",
              )}
              style={{ transitionDelay: drawn ? `${200 + i * 550}ms` : "0ms" }}
            >
              <Icon className="size-6 text-brass" aria-hidden />
              <span className="absolute -end-2 -top-2 flex size-6 items-center justify-center rounded-full bg-brass text-xs font-bold text-navy">
                {(i + 1).toLocaleString(t("landing.numberLocale"))}
              </span>
            </span>
            <div
              className={cn(
                "transition-all duration-700 ease-[var(--ease-out)] motion-reduce:transition-none",
                drawn ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
              )}
              style={{ transitionDelay: drawn ? `${350 + i * 550}ms` : "0ms" }}
            >
              <h3 className="text-lg font-semibold md:mt-6">{t(`landing.how.${key}.title`)}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground md:mx-auto md:max-w-xs">{t(`landing.how.${key}.body`)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/* ---- Trust: the dark band, the photo wiping in, then the reasons -------------------- */

function Trust() {
  const { t } = useTranslation();
  const items: { key: string; icon: LucideIcon }[] = [
    { key: "citations", icon: FileSearch },
    { key: "control", icon: ListChecks },
    { key: "library", icon: BookOpenCheck },
    { key: "workspace", icon: FolderLock },
  ];
  const principles = ["decides", "noInvent", "relevance", "reproducible"] as const;

  return (
    <section id="trust" className="relative isolate scroll-mt-16 overflow-hidden bg-stage py-24 text-white sm:py-32">
      <div aria-hidden className={cn("absolute inset-0 -z-10", STAGE_GLOW)} />
      <div aria-hidden className={cn("absolute inset-0 -z-10 opacity-60", GRID)} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="relative">
            <Reveal variant="mask" className="overflow-hidden rounded-3xl ring-1 ring-white/10">
              <img
                src={PHOTOS.lawyer}
                alt={t("landing.trust.photoAlt")}
                loading="lazy"
                className="parallax-view aspect-[4/5] w-full object-cover object-[30%_center] sm:aspect-[4/3] lg:aspect-[4/5]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-stage/85 via-stage/10 to-transparent" />
            </Reveal>
            <Reveal
              variant="up"
              delay={600}
              className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/10 bg-card/95 p-4 text-foreground shadow-2xl backdrop-blur sm:inset-x-6 sm:bottom-6 sm:p-5"
            >
              <p className="flex items-center gap-2 text-sm font-semibold">
                <ShieldCheck className="size-4 text-brass-ink" aria-hidden />
                {t("landing.principles.decides.title")}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{t("landing.trust.photoCaption")}</p>
            </Reveal>
          </div>

          <div>
            <SectionHeading dark eyebrow={t("landing.trust.eyebrow")} title={t("landing.trust.title")} lead={t("landing.trust.lead")} />
            <ul className="mt-10 space-y-2">
              {items.map(({ key, icon }, i) => (
                <Reveal
                  as="li"
                  key={key}
                  variant="end"
                  delay={200 + i * 110}
                  className="group flex gap-4 rounded-2xl p-3 hover:bg-white/[0.04]"
                >
                  <IconTile icon={icon} dark className="group-hover:scale-110" />
                  <div>
                    <h3 className="font-semibold">{t(`landing.trust.${key}.title`)}</h3>
                    <p className="mt-1 leading-relaxed text-white/65">{t(`landing.trust.${key}.body`)}</p>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        <Reveal variant="scale" className="beam-border mt-20 rounded-2xl bg-white/[0.03] p-6 sm:p-8">
          <p className="flex items-center gap-2 font-semibold text-brass">
            <Scale className="size-5" aria-hidden />
            {t("landing.principles.title")}
          </p>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p, i) => (
              <Reveal as="li" key={p} delay={300 + i * 120} className="flex gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brass/15 ring-1 ring-brass/30">
                  <Check className="size-3 text-brass" aria-hidden />
                </span>
                <div>
                  <p className="font-semibold">{t(`landing.principles.${p}.title`)}</p>
                  <p className="mt-1 text-sm leading-relaxed text-white/60">{t(`landing.principles.${p}.body`)}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

/* ---- Final call ------------------------------------------------------------------- */

function FinalCta() {
  const { t } = useTranslation();
  return (
    <Section>
      <Reveal
        variant="scale"
        className="sweep-loop relative isolate overflow-hidden rounded-[2rem] bg-stage px-6 py-20 text-center text-white shadow-stage sm:px-12 sm:py-24"
      >
        <img
          src={PHOTOS.library}
          alt=""
          aria-hidden
          loading="lazy"
          className="absolute inset-0 -z-20 size-full object-cover opacity-20 mix-blend-luminosity"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-stage via-stage/85 to-stage/60" />
        <div aria-hidden className={cn("glow-drift absolute -inset-[20%] -z-10", STAGE_GLOW)} />
        <div className="mx-auto max-w-2xl">
          <span className="mx-auto mb-7 flex size-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
            <Scale className="size-7 text-brass" aria-hidden />
          </span>
          <Reveal as="h2" variant="mask" delay={200} className="text-title text-balance">
            {t("landing.final.title")}
          </Reveal>
          <Reveal as="p" delay={350} className="mt-5 text-lg text-white/70">
            {t("landing.final.lead")}
          </Reveal>
          <Reveal delay={500} className="mt-10">
            <PrimaryCtas />
          </Reveal>
        </div>
      </Reveal>
    </Section>
  );
}

function LandingFooter() {
  const { t } = useTranslation();
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4">
            <BrandMark />
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">{t("landing.footer.disclaimer")}</p>
          </div>
          <nav aria-label={t("landing.nav.label")} className="flex flex-wrap content-start gap-x-6 gap-y-3 md:justify-end">
            {LANDING_SECTIONS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                {t(`landing.nav.${id}`)}
              </a>
            ))}
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-3 border-t pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear().toLocaleString(t("landing.numberLocale"), { useGrouping: false })} {t("app.name")}
          </p>
          <p>
            {t("landing.footer.photos")}{" "}
            {CREDITS.map((c, i) => (
              <span key={c.url}>
                {i > 0 && t("landing.footer.sep")}
                <a href={c.url} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline" dir="ltr">
                  {c.name}
                </a>
              </span>
            ))}{" "}
            ·{" "}
            <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
              Unsplash
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();
  return (
    <div className="min-h-svh overflow-x-clip bg-background">
      <LandingNav />
      <main>
        <Hero />
        <FactStrip />
        <Problem />
        <ProductTour
          header={<SectionHeading center eyebrow={t("landing.demo.eyebrow")} title={t("landing.demo.title")} lead={t("landing.demo.lead")} />}
        />
        <Features />
        <HowItWorks />
        <Trust />
        <FinalCta />
      </main>
      <LandingFooter />
      <BackToTop />
    </div>
  );
}
