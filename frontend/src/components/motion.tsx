import { ArrowUp } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  type TransitionEvent,
} from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

// Small motion helpers shared by the landing page and the app. The look of each effect
// lives in index.css (Motion section), and every effect settles to its final state for
// people who ask their system for reduced motion.

/** True while the media query matches. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window === "undefined" || !window.matchMedia ? false : window.matchMedia(query).matches,
  );
  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia(query);
    const update = () => setMatches(mql.matches);
    update();
    mql.addEventListener("change", update);
    return () => mql.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/**
 * True once (or, with `once: false`, while) the element is in view. One shared
 * IntersectionObserver per element; no scroll listeners.
 */
export function useInView<T extends Element>(
  ref: RefObject<T | null>,
  { once = true, rootMargin = "0px 0px -10% 0px", threshold = 0.12 }: IntersectionObserverInit & { once?: boolean } = {},
): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) io.disconnect();
        } else if (!once) {
          setInView(false);
        }
      },
      { rootMargin, threshold },
    );
    io.observe(node);
    return () => io.disconnect();
  }, [ref, once, rootMargin, threshold]);
  return inView;
}

export type RevealVariant = "up" | "start" | "end" | "scale" | "blur" | "mask";

/** Brings its content in the first time it scrolls into view. */
export function Reveal({
  as: Tag = "div",
  variant = "up",
  delay = 0,
  threshold,
  className,
  style,
  children,
  ...rest
}: {
  as?: ElementType;
  variant?: RevealVariant;
  /** Milliseconds, for staggering items in a list. */
  delay?: number;
  threshold?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  id?: string;
  onPointerMove?: (e: PointerEvent<HTMLElement>) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, threshold === undefined ? undefined : { threshold });
  // The stagger delay is for the entrance only; once it has played, hover effects
  // on the same element respond at once.
  const [settled, setSettled] = useState(false);

  return (
    <Tag
      ref={ref}
      data-visible={visible || undefined}
      data-reveal={variant}
      className={cn("reveal", className)}
      style={{ ...style, transitionDelay: delay && !settled ? `${delay}ms` : undefined }}
      onTransitionEnd={(e: TransitionEvent) => {
        if (visible && e.target === e.currentTarget && e.propertyName === "opacity") setSettled(true);
      }}
      {...rest}
    >
      {variant === "mask" ? <span className="reveal-mask">{children}</span> : children}
    </Tag>
  );
}

/**
 * A line of text whose words rise in one after another on load. Words, not letters,
 * so Arabic letters stay joined. Screen readers get the sentence in one piece.
 */
export function WordReveal({ text, base = 0, className }: { text: string; base?: number; className?: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span key={`${w}-${i}`}>
            <span className="intro-word" style={{ "--i": i, "--base": `${base}ms` } as CSSProperties}>
              {w}
            </span>
            {i < words.length - 1 && " "}
          </span>
        ))}
      </span>
    </span>
  );
}

/** Moves a card's `.spotlight` highlight to follow the pointer. */
export function trackSpotlight(e: PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** True once the page has scrolled past `offset` pixels. */
export function useScrolled(offset = 8): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > offset);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [offset]);
  return scrolled;
}

/** A thin bar along the bottom edge of its parent showing how far the page is read. */
export function ScrollProgress({ className }: { className?: string }) {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
        if (bar.current) bar.current.style.transform = `scaleX(${ratio})`;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div
      ref={bar}
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-brass via-brass to-primary rtl:origin-right",
        className,
      )}
    />
  );
}

/** A round button that appears after scrolling down and glides back to the top. */
export function BackToTop() {
  const { t } = useTranslation();
  const shown = useScrolled(700);
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={t("common.backToTop")}
      tabIndex={shown ? 0 : -1}
      className={cn(
        "fixed end-5 bottom-5 z-40 flex size-11 items-center justify-center rounded-full border bg-card/90 text-foreground shadow-lg backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <ArrowUp className="size-5" aria-hidden />
    </button>
  );
}
