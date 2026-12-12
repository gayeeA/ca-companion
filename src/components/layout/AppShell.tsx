import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { useData } from "@/context/DataContext";

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();
  const { error, clearError } = useData();

  useEffect(() => setDrawerOpen(false), [pathname]);
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-sidebar border-r border-outline-variant lg:block">
        <Sidebar />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            type="button"
            aria-label="Close navigation menu"
            className="absolute inset-0 bg-on-surface/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative h-full w-sidebar max-w-[85%] border-r border-outline-variant shadow-xl">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setDrawerOpen(false)}
              className="absolute right-2 top-4 rounded p-1.5 text-on-surface-variant hover:bg-surface-low"
            >
              <X size={18} aria-hidden />
            </button>
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="lg:pl-sidebar">
        <TopBar onMenu={() => setDrawerOpen(true)} />
        <main className="mx-auto max-w-content p-4 sm:p-6">
          {error && (
            <div role="alert" className="mb-4 flex items-start justify-between gap-3 rounded border border-outline-variant bg-error-container p-3 text-body-sm text-error-on-container">
              <p>Your last change may not have been saved: {error}</p>
              <button type="button" onClick={clearError} className="font-semibold underline">Dismiss</button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}
