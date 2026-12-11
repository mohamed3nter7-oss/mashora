import { Menu } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ScrollProgress, useScrolled } from "@/components/motion";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

export const LANDING_SECTIONS = ["product", "features", "how", "trust"] as const;

/** The landing section currently in the middle of the screen. */
function useActiveSection(): string | null {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    const nodes = LANDING_SECTIONS.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (nodes.length === 0 || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    const clear = () => window.scrollY < 300 && setActive(null);
    window.addEventListener("scroll", clear, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", clear);
    };
  }, []);
  return active;
}

/** Position of a pill that slides under the active link. */
function useIndicator(active: string | null, language: string) {
  const navRef = useRef<HTMLElement>(null);
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const el = active ? navRef.current?.querySelector<HTMLElement>(`[data-section="${active}"]`) : null;
      setBox(el ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, language]);
  return { navRef, box };
}

export function LandingNav() {
  const { t, i18n } = useTranslation();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const scrolled = useScrolled(24);
  const active = useActiveSection();
  const { navRef, box } = useIndicator(active, i18n.language);
  const side = i18n.language === "ar" ? "left" : "right";
  // Over the dark hero the bar is see-through with light text; once scrolled it becomes glass.
  const onStage = !scrolled;

  const links = LANDING_SECTIONS.map((id) => ({ id, label: t(`landing.nav.${id}`) }));

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-4">
      <div
        className={cn(
          "relative mx-auto flex h-14 max-w-6xl items-center gap-4 rounded-2xl border px-3 transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[var(--ease-out)] sm:px-4",
          onStage
            ? "border-transparent bg-transparent"
            : "border-border/70 bg-card/75 shadow-lift backdrop-blur-xl supports-[backdrop-filter]:bg-card/65",
        )}
      >
        {!onStage && <ScrollProgress className="inset-x-4 rounded-full" />}
        <Link to="/" className="rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <BrandMark inverted={onStage} />
        </Link>

        <nav ref={navRef} className="relative ms-4 hidden items-center lg:flex" aria-label={t("landing.nav.label")}>
          <span
            aria-hidden
            className={cn(
              "absolute top-1/2 left-0 h-8 rounded-lg transition-all duration-500 ease-[var(--ease-out)] motion-reduce:transition-none",
              onStage ? "bg-white/10" : "bg-secondary",
              box ? "opacity-100" : "opacity-0",
            )}
            style={box ? { width: box.w, transform: `translate(${box.x}px, -50%)` } : undefined}
          />
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              data-section={l.id}
              aria-current={active === l.id ? "location" : undefined}
              className={cn(
                "relative rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                onStage
                  ? active === l.id
                    ? "text-white"
                    : "text-white/70 hover:text-white"
                  : active === l.id
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle inverted={onStage} />
          <LanguageSwitch inverted={onStage} className="hidden sm:inline-flex" />
          {session ? (
            <Button asChild size="sm" className="hidden bg-brass font-semibold text-navy hover:bg-brass/90 sm:inline-flex">
              <Link to="/dashboard">{t("landing.cta.openCases")}</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className={cn("hidden sm:inline-flex", onStage && "text-white hover:bg-white/10 hover:text-white")}
              >
                <Link to="/signin">{t("landing.cta.signIn")}</Link>
              </Button>
              <Button asChild size="sm" className="btn-shine hidden bg-brass font-semibold text-navy hover:bg-brass/90 sm:inline-flex">
                <Link to="/signin?mode=signup">{t("landing.cta.getStarted")}</Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className={cn("lg:hidden", onStage && "text-white hover:bg-white/10 hover:text-white")}
                aria-label={t("landing.nav.menu")}
              >
                <Menu className="size-5" aria-hidden />
              </Button>
            </SheetTrigger>
            <SheetContent side={side} className="p-6">
              <SheetHeader className="p-0">
                <SheetTitle>
                  <BrandMark />
                </SheetTitle>
              </SheetHeader>
              <nav className="mt-4 flex flex-col gap-1" aria-label={t("landing.nav.label")}>
                {links.map((l, i) => (
                  <a
                    key={l.id}
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    style={{ animationDelay: `${120 + i * 60}ms` }}
                    className="animate-in fade-in slide-in-from-bottom-2 fill-mode-both rounded-lg px-3 py-2.5 text-base font-medium duration-500 hover:bg-secondary motion-reduce:animate-none"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2">
                <LanguageSwitch className="justify-start sm:hidden" />
                {session ? (
                  <Button asChild size="lg">
                    <Link to="/dashboard">{t("landing.cta.openCases")}</Link>
                  </Button>
                ) : (
                  <>
                    <Button asChild size="lg">
                      <Link to="/signin?mode=signup">{t("landing.cta.getStarted")}</Link>
                    </Button>
                    <Button asChild size="lg" variant="outline">
                      <Link to="/signin">{t("landing.cta.signIn")}</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
