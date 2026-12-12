import {
  LayoutDashboard, BookOpen, CalendarDays, RefreshCcw, PenLine, StickyNote,
  AlertCircle, ClipboardCheck, TrendingUp, Sparkles, Library, Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  path: string;
  icon: LucideIcon;
  /** Milestone in which the screen becomes fully functional. */
  milestone: number;
  description: string;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard, milestone: 1, description: "Your day at a glance." },
  { label: "My Subjects", path: "/subjects", icon: BookOpen, milestone: 2, description: "The four CA Foundation papers, chapter by chapter." },
  { label: "Study Planner", path: "/planner", icon: CalendarDays, milestone: 3, description: "Plan coaching classes and self-study sessions." },
  { label: "Revision Centre", path: "/revision", icon: RefreshCcw, milestone: 4, description: "Flashcards and spaced revision." },
  { label: "Practice Zone", path: "/practice", icon: PenLine, milestone: 5, description: "Solve MCQs and descriptive questions." },
  { label: "My Notes", path: "/notes", icon: StickyNote, milestone: 4, description: "Your own notes, linked to chapters." },
  { label: "Mistake Notebook", path: "/mistakes", icon: AlertCircle, milestone: 5, description: "Questions you got wrong, ready to retry." },
  { label: "Mock Exams", path: "/mocks", icon: ClipboardCheck, milestone: 5, description: "Timed papers with negative marking." },
  { label: "My Progress", path: "/progress", icon: TrendingUp, milestone: 3, description: "Scores, accuracy and weak chapters." },
  { label: "AI Study Tutor", path: "/ai-tutor", icon: Sparkles, milestone: 6, description: "Optional help in English and Telugu." },
  { label: "Study Library", path: "/library", icon: Library, milestone: 4, description: "Saved videos, links and PDFs." },
  { label: "Settings", path: "/settings", icon: Settings, milestone: 3, description: "Profile, language and reminders." },
];
