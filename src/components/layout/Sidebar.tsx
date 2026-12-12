import { NavLink } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { NAV_ITEMS } from "@/config/navigation";
import { STUDENT } from "@/config/app";
import { useData } from "@/context/DataContext";
import { cn } from "@/lib/utils";

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { profile } = useData();
  const name = profile.fullName || "Student";
  return (
    <div className="flex h-full flex-col bg-surface-lowest">
      <div className="flex h-16 items-center gap-3 px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded bg-primary-container text-primary-on">
          <GraduationCap size={20} aria-hidden />
        </span>
        <div className="leading-tight">
          <p className="font-heading text-title-md">CA Companion</p>
          <p className="text-label-sm text-on-surface-variant">CA Foundation</p>
        </div>
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => (
            <li key={path}>
              <NavLink
                to={path}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded px-3 py-2 text-body-md font-medium transition-colors duration-120",
                    isActive
                      ? "bg-secondary-container text-secondary-on-container"
                      : "text-on-surface-variant hover:bg-surface-low",
                  )
                }
              >
                <Icon size={18} aria-hidden />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-3 border-t border-outline-variant px-5 py-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary-container text-label-md font-semibold text-secondary-on-container">
          {name.charAt(0).toUpperCase()}
        </span>
        <div className="leading-tight">
          <p className="text-body-md font-semibold">{name}</p>
          <p className="text-label-sm text-on-surface-variant">{STUDENT.attemptLabel}</p>
        </div>
      </div>
    </div>
  );
}
