import { Link, useLocation } from "react-router-dom";
import { Menu, CalendarDays } from "lucide-react";
import { NAV_ITEMS } from "@/config/navigation";
import { EXAM_LABEL } from "@/config/app";
import { useData } from "@/context/DataContext";

export function TopBar({ onMenu }: { onMenu: () => void }) {
  const { pathname } = useLocation();
  const { profile } = useData();
  const current = NAV_ITEMS.find((n) => pathname.startsWith(n.path))?.label ?? "Dashboard";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-outline-variant bg-surface-lowest px-4 lg:px-6">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation menu"
        className="rounded p-2 text-on-surface-variant hover:bg-surface-low lg:hidden"
      >
        <Menu size={20} aria-hidden />
      </button>
      <p className="text-body-md text-on-surface-variant">
        CA Companion <span aria-hidden>/</span> <span className="font-semibold text-on-surface">{current}</span>
      </p>
      <div className="ml-auto flex items-center gap-3">
        <span className="hidden items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-label-md font-semibold text-secondary-on-container sm:inline-flex">
          <CalendarDays size={14} aria-hidden /> {EXAM_LABEL}
        </span>
        <Link
          to="/settings"
          aria-label="Open settings"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-label-md font-semibold text-primary-on"
        >
          {(profile.fullName || "S").charAt(0).toUpperCase()}
        </Link>
      </div>
    </header>
  );
}
