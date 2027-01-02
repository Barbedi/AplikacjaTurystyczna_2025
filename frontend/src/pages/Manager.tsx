import { Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import AppSidebar from "@/components/panel/AppSidebar";
import NotificationBell from "@/components/panel/NotificationBell";
import PanelBreadcrumb from "@/components/panel/PanelBreadcrumb";
import ThemeToggle from "@/components/panel/ThemeToggle";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";

/** Układ panelu: menu z boku, pasek z położeniem i treść. */
const Manager = () => {
  // Ekran z mapą zajmuje całe miejsce, żeby była jak największa.
  const isPlanner = /\/((plan|edit)-route|groups\/\d)/.test(
    useLocation().pathname,
  );

  return (
    <TooltipProvider>
      <SidebarProvider
        defaultOpen={!document.cookie.includes("sidebar_state=false")}
      >
        <AppSidebar />
        <SidebarInset className="min-w-0">
          <div className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background px-4">
            <SidebarTrigger className="-ml-1" />
            <PanelBreadcrumb />
            <div className="ml-auto flex">
              <NotificationBell />
              <ThemeToggle />
            </div>
          </div>
          <div
            className={
              isPlanner
                ? "flex-1"
                : "mx-auto w-full max-w-6xl flex-1 p-4 md:p-6"
            }
          >
            <Suspense
              fallback={
                <div role="status" aria-label="Ładowanie" className="space-y-4">
                  <Skeleton className="h-10 w-64" />
                  <Skeleton className="h-40 rounded-xl" />
                </div>
              }
            >
              <Outlet />
            </Suspense>
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
};

export default Manager;
