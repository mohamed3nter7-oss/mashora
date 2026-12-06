import {
  BookPlus,
  FolderOpen,
  Inbox,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  UserRoundPen,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate } from "react-router";
import { BrandMark } from "@/components/BrandMark";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { BackToTop, useScrolled } from "@/components/motion";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { useCases } from "@/features/cases/useCases";
import { useAdminLibraryRequests, useMe } from "@/features/library/useLibraryRequests";
import { formatLongDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "");
}

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  count?: number;
}

/**
 * Signed-in shell: a navy sidebar on wide screens (a drawer below `lg`), a slim top bar
 * with appearance, language and account, and the page underneath.
 */
export function AppLayout() {
  const { t, i18n } = useTranslation();
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const email = session?.user.email ?? "";
  const name = profile?.full_name || email;
  const isAdmin = useMe().data?.is_admin === true;
  const cases = useCases();
  const adminRequests = useAdminLibraryRequests(isAdmin);
  const scrolled = useScrolled();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  // One transition per page; a case's tabs animate inside the workspace instead.
  const pageKey = pathname.split("/").slice(0, 3).join("/");

  const openCases = (cases.data ?? []).filter((c) => c.status !== "archived").length;
  const pendingRequests = (adminRequests.data ?? []).filter((r) => r.status === "pending").length;

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: t("nav.workspace"),
      items: [
        { to: "/dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
        { to: "/cases", label: t("nav.cases"), icon: FolderOpen, count: openCases || undefined },
        { to: "/library-requests", label: t("nav.library"), icon: BookPlus },
      ],
    },
    ...(isAdmin
      ? [
          {
            label: t("nav.adminGroup"),
            items: [
              { to: "/admin/library", label: t("nav.adminLibrary"), icon: Library },
              { to: "/admin/library-requests", label: t("nav.adminRequests"), icon: Inbox, count: pendingRequests || undefined },
            ],
          },
        ]
      : []),
  ];

  async function handleSignOut() {
    await signOut();
    navigate("/signin", { replace: true });
  }

  const sidebar = (
    <SidebarContent
      groups={groups}
      name={name}
      email={email}
      onNavigate={() => setDrawerOpen(false)}
      onSignOut={handleSignOut}
    />
  );

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-svh border-e border-white/5 bg-navy text-navy-foreground lg:block dark:border-white/10 dark:bg-[oklch(0.2_0.045_264)]">{sidebar}</aside>

      <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
        <SheetContent
          side={i18n.language === "ar" ? "right" : "left"}
          className="w-72 border-0 bg-navy p-0 text-navy-foreground sm:max-w-72"
        >
          <SheetTitle className="sr-only">{t("nav.main")}</SheetTitle>
          <SheetDescription className="sr-only">{t("app.tagline")}</SheetDescription>
          {sidebar}
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-col">
        <header
          className={cn(
            "sticky top-0 z-30 border-b bg-background/85 backdrop-blur transition-shadow duration-300 supports-[backdrop-filter]:bg-background/70",
            scrolled && "shadow-md shadow-black/5 dark:shadow-black/30",
          )}
        >
          <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label={t("nav.openMenu")}
            >
              <Menu className="size-5" aria-hidden />
            </Button>
            <Link
              to="/dashboard"
              className="hidden rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:inline-flex lg:hidden"
            >
              <BrandMark />
            </Link>
            {/* The dashboard's hero already shows the date. */}
            {!pathname.endsWith("/dashboard") && (
              <p className="hidden text-sm text-muted-foreground lg:block">{formatLongDate(new Date())}</p>
            )}

            <div className="ms-auto flex items-center gap-1 sm:gap-2">
              <ThemeToggle />
              <LanguageSwitch />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-10 gap-2 px-2" aria-label={t("nav.account")}>
                    <Avatar className="size-8">
                      <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                        {initials(name).toUpperCase() || "؟"}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden max-w-40 truncate text-sm font-medium md:inline">{name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64">
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="truncate font-semibold">{profile?.full_name || t("nav.account")}</span>
                    <span className="truncate text-xs font-normal text-muted-foreground" dir="ltr">
                      {email}
                    </span>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => navigate("/profile")}>
                    <UserRoundPen className="size-4" aria-hidden />
                    {t("nav.profile")}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleSignOut}>
                    <LogOut className="size-4 rtl:rotate-180" aria-hidden />
                    {t("common.signOut")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div key={pageKey} className="animate-in fade-in slide-in-from-bottom-3 duration-500 motion-reduce:animate-none">
            <Outlet />
          </div>
        </main>
      </div>
      <BackToTop />
      <ScrollRestoration />
    </div>
  );
}

function SidebarContent({
  groups,
  name,
  email,
  onNavigate,
  onSignOut,
}: {
  groups: { label: string; items: NavItem[] }[];
  name: string;
  email: string;
  onNavigate: () => void;
  onSignOut: () => void;
}) {
  const { t } = useTranslation();
  return (
    <div className="relative flex h-full flex-col overflow-hidden">
      {/* A faint brass glow and dot grid keep the navy from reading flat. */}
      <div aria-hidden className="pointer-events-none absolute -top-32 -start-24 size-72 rounded-full bg-brass/15 blur-3xl" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:16px_16px]"
      />

      <div className="relative flex h-16 shrink-0 items-center px-5">
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="rounded-lg focus-visible:ring-2 focus-visible:ring-brass focus-visible:outline-none"
        >
          <BrandMark inverted />
        </Link>
      </div>

      <nav aria-label={t("nav.main")} className="relative flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="mb-2 px-3 text-[11px] font-semibold tracking-wider text-navy-foreground/45 uppercase">{g.label}</p>
            <ul className="space-y-0.5">
              {g.items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brass",
                        "before:absolute before:inset-y-2 before:start-0 before:w-[3px] before:rounded-full before:bg-brass before:transition-opacity",
                        isActive
                          ? "bg-white/10 text-white before:opacity-100"
                          : "text-navy-foreground/70 before:opacity-0 hover:bg-white/5 hover:text-white",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon className={cn("size-4.5 shrink-0", isActive && "text-brass")} aria-hidden />
                        <span className="flex-1 truncate">{item.label}</span>
                        {item.count !== undefined && (
                          <span
                            className={cn(
                              "min-w-6 rounded-full px-1.5 text-center text-xs tabular-nums",
                              isActive ? "bg-brass text-navy" : "bg-white/10 text-navy-foreground/80",
                            )}
                          >
                            {formatNumber(item.count)}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-white/10 p-3">
        <Link
          to="/profile"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-white/5"
        >
          <Avatar className="size-9">
            <AvatarFallback className="bg-brass text-xs font-bold text-navy">{initials(name).toUpperCase() || "؟"}</AvatarFallback>
          </Avatar>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{name}</span>
            <span className="block truncate text-xs text-navy-foreground/55" dir="ltr">
              {email}
            </span>
          </span>
        </Link>
        <button
          type="button"
          onClick={onSignOut}
          className="mt-1 flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm text-navy-foreground/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="size-4 rtl:rotate-180" aria-hidden />
          {t("common.signOut")}
        </button>
      </div>
    </div>
  );
}
