import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useInView, useReducedMotion } from "@/components/motion";
import { cn } from "@/lib/utils";

/**
 * Clips recorded from the app by demo-recorder (light theme, fictional sample case),
 * re-encoded small for the web. Each has a poster frame of the same name.
 */
export type DemoClip = "dashboard" | "files" | "summary" | "timeline" | "legal" | "analysis" | "ask";
const clipSrc = (clip: DemoClip) => `/landing/demo/${clip}.mp4`;
const posterSrc = (clip: DemoClip) => `/landing/demo/${clip}.jpg`;

/** A browser window around a product screen. */
export function BrowserFrame({
  className,
  children,
  toolbar,
}: {
  className?: string;
  children: ReactNode;
  toolbar?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-black/5 bg-card shadow-stage ring-1 ring-white/10 sm:rounded-2xl dark:border-white/10",
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b bg-secondary/80 px-3 py-2 backdrop-blur sm:px-4 sm:py-2.5" dir="ltr">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-[#ff5f57]" />
          <span className="size-2.5 rounded-full bg-[#febc2e]" />
          <span className="size-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto hidden min-w-0 items-center gap-1.5 rounded-md bg-background/80 px-3 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-border sm:flex">
          <span className="size-1.5 rounded-full bg-status-ready" aria-hidden />
          {t("landing.demo.frame")}
        </span>
        <span className="ms-auto flex items-center sm:ms-0">{toolbar}</span>
      </div>
      {children}
    </div>
  );
}

/**
 * One recorded clip. It plays only while it is the active clip, on screen and not
 * paused; otherwise its poster shows.
 * Nothing downloads until it first plays.
 */
export function DemoVideo({
  clip,
  active = true,
  paused = false,
  className,
  onProgress,
}: {
  clip: DemoClip;
  active?: boolean;
  paused?: boolean;
  className?: string;
  /** 0..1 through the clip, for progress bars. */
  onProgress?: (ratio: number) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { once: false, rootMargin: "0px", threshold: 0.25 });
  const shouldPlay = active && inView && !paused;

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (shouldPlay) {
      void v.play().catch(() => {
        /* autoplay refused: the poster stays */
      });
    } else {
      v.pause();
    }
  }, [shouldPlay]);

  // A clip that becomes active starts from its beginning.
  useEffect(() => {
    const v = ref.current;
    if (v && active && v.currentTime > 0) v.currentTime = 0;
  }, [active]);

  return (
    <video
      ref={ref}
      src={clipSrc(clip)}
      poster={posterSrc(clip)}
      muted
      loop
      playsInline
      preload="none"
      disablePictureInPicture
      aria-hidden
      tabIndex={-1}
      onTimeUpdate={onProgress ? (e) => onProgress(e.currentTarget.currentTime / (e.currentTarget.duration || 1)) : undefined}
      className={cn("block aspect-video w-full bg-background object-cover", className)}
    />
  );
}

/**
 * Pause / play for every clip in a frame (moving content must be stoppable). With
 * reduced motion the clips start paused, and the visitor can still choose to play them.
 */
export function usePausable() {
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const paused = choice ?? reduced;
  return { paused, toggle: () => setChoice(!paused) };
}

export function PauseButton({ paused, onToggle, className }: { paused: boolean; onToggle: () => void; className?: string }) {
  const { t } = useTranslation();
  const Icon = paused ? Play : Pause;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={paused}
      aria-label={paused ? t("landing.demo.play") : t("landing.demo.pause")}
      title={paused ? t("landing.demo.play") : t("landing.demo.pause")}
      className={cn(
        "flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors duration-200 hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
    </button>
  );
}
