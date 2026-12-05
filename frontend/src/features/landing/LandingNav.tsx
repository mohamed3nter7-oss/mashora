import { Menu } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/providers/AuthProvider";

export const LANDING_SECTIONS = ["features", "how", "trust"] as const;

export function LandingNav() {
  const { t, i18n } = useTranslation();
  const { session } = useAuth();
  const [open, setOpen] = useState(false);
  const side = i18n.language === "ar" ? "left" : "right";

  const links = LANDING_SECTIONS.map((id) => ({ id, label: t(`landing.nav.${id}`) }));

  return (
    <header className="sticky top-0 z-30 border-b bg-card/90 backdrop-blur supports-[backdrop-filter]:bg-card/75">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <BrandMark />
        </Link>

        <nav className="ms-6 hidden items-center gap-1 md:flex" aria-label={t("landing.nav.label")}>
          {links.map((l) => (
            <a
              key={l.id}
              href={`#${l.id}`}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1 sm:gap-2">
          <ThemeToggle />
          <LanguageSwitch />
          {session ? (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link to="/cases">{t("landing.cta.openCases")}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/signin">{t("landing.cta.signIn")}</Link>
              </Button>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link to="/signin?mode=signup">{t("landing.cta.getStarted")}</Link>
              </Button>
            </>
          )}

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("landing.nav.menu")}>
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
                {links.map((l) => (
                  <a
                    key={l.id}
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-base font-medium hover:bg-secondary"
                  >
                    {l.label}
                  </a>
                ))}
              </nav>
              <div className="mt-auto flex flex-col gap-2">
                {session ? (
                  <Button asChild size="lg">
                    <Link to="/cases">{t("landing.cta.openCases")}</Link>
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
