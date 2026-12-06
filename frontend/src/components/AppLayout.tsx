import { BookPlus, FolderOpen, LogOut, ShieldCheck, UserRoundPen, type LucideIcon } from "lucide-react";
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
import { useMe } from "@/features/library/useLibraryRequests";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return (parts[0]?.[0] ?? "") + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "");
}

export function AppLayout() {
  const { t } = useTranslation();
  const { session, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const email = session?.user.email ?? "";
  const name = profile?.full_name || email;
  const isAdmin = useMe().data?.is_admin === true;
  const scrolled = useScrolled();
  const { pathname } = useLocation();
  // One transition per page; a case's tabs animate inside the workspace instead.
  const pageKey = pathname.split("/").slice(0, 3).join("/");
  const links: { to: string; label: string; icon: LucideIcon }[] = [
    { to: "/cases", label: t("nav.cases"), icon: FolderOpen },
    { to: "/library-requests", label: t("nav.library"), icon: BookPlus },
    ...(isAdmin ? [{ to: "/admin/library-requests", label: t("nav.admin"), icon: ShieldCheck }] : []),
  ];

  return (
    <div className="min-h-svh">
      <header
        className={cn(
          "sticky top-0 z-30 border-b bg-card/90 backdrop-blur transition-shadow duration-300 supports-[backdrop-filter]:bg-card/75",
          scrolled && "shadow-md shadow-black/5 dark:shadow-black/30",
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link to="/cases" className="rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            <BrandMark />
          </Link>

          <nav className="ms-2 hidden items-center gap-1 md:flex" aria-label={t("nav.main")}>
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                className={({ isActive }) =>
                  cn(
                    "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    isActive ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground",
                  )
                }
              >
                <l.icon className="size-4" aria-hidden />
                {l.label}
              </NavLink>
            ))}
          </nav>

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
                {/* The header nav is hidden on small screens; the same links live here. */}
                {links.map((l) => (
                  <DropdownMenuItem key={l.to} className="md:hidden" onSelect={() => navigate(l.to)}>
                    <l.icon className="size-4" aria-hidden />
                    {l.label}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator className="md:hidden" />
                <DropdownMenuItem onSelect={() => navigate("/profile")}>
                  <UserRoundPen className="size-4" aria-hidden />
                  {t("nav.profile")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={async () => {
                    await signOut();
                    navigate("/signin", { replace: true });
                  }}
                >
                  <LogOut className="size-4 rtl:rotate-180" aria-hidden />
                  {t("common.signOut")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div key={pageKey} className="animate-in fade-in slide-in-from-bottom-3 duration-500 motion-reduce:animate-none">
          <Outlet />
        </div>
      </main>
      <BackToTop />
      <ScrollRestoration />
    </div>
  );
}
