import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Direction } from "radix-ui";
import { useTranslation } from "react-i18next";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router";
import { AppLayout } from "@/components/AppLayout";
import { ConfigError } from "@/components/ConfigError";
import { NotFound } from "@/components/NotFound";
import { RequireAuth } from "@/components/RequireAuth";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SignInPage } from "@/features/auth/SignInPage";
import { CasesPage } from "@/features/cases/CasesPage";
import { FilesTab } from "@/features/files/FilesTab";
import { CaseWorkspace } from "@/features/workspace/CaseWorkspace";
import { ComingSoonTab } from "@/features/workspace/ComingSoonTab";
import { supabaseConfigured } from "@/lib/supabase";
import { AuthProvider } from "@/providers/AuthProvider";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: true },
  },
});

const router = createBrowserRouter([
  { path: "/signin", element: <SignInPage /> },
  {
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Navigate to="/cases" replace /> },
      { path: "cases", element: <CasesPage /> },
      {
        path: "cases/:caseId",
        element: <CaseWorkspace />,
        children: [
          { index: true, element: <Navigate to="files" replace /> },
          { path: "files", element: <FilesTab /> },
          { path: ":tab", element: <ComingSoonTab /> },
        ],
      },
    ],
  },
  { path: "*", element: <NotFound /> },
]);

export default function App() {
  const { i18n } = useTranslation();
  const dir = i18n.language === "ar" ? "rtl" : "ltr";

  if (!supabaseConfigured) return <ConfigError />;

  return (
    <Direction.DirectionProvider dir={dir}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider delayDuration={300}>
          <AuthProvider>
            <RouterProvider router={router} />
            <Toaster position={dir === "rtl" ? "bottom-left" : "bottom-right"} richColors closeButton />
          </AuthProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </Direction.DirectionProvider>
  );
}
