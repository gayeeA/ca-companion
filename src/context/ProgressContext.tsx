import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { DEFAULT_PROGRESS, type ChapterProgress, type ProgressState } from "@/types/progress";
import { useData } from "./DataContext";

interface Ctx {
  loading: boolean;
  get: (chapterId: string) => ChapterProgress;
  update: (chapterId: string, patch: Partial<ChapterProgress>) => void;
  markOpened: (chapterId: string) => void;
  lastOpenedChapterId?: string;
}

const ProgressContext = createContext<Ctx | null>(null);
const EMPTY: ProgressState = { chapters: {} };

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { store, reportError } = useData();
  const [state, setState] = useState<ProgressState>(EMPTY);
  const [loading, setLoading] = useState(true);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setState(EMPTY);
    store.loadProgress()
      .then((s) => !cancelled && setState(s))
      .catch(reportError)
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [store, reportError]);

  const get = useCallback((id: string) => state.chapters[id] ?? DEFAULT_PROGRESS, [state.chapters]);

  const update = useCallback((id: string, patch: Partial<ChapterProgress>) => {
    const before = stateRef.current.chapters[id];
    const next: ChapterProgress = { ...(before ?? DEFAULT_PROGRESS), ...patch, updatedAt: new Date().toISOString() };
    setState((s) => ({ ...s, chapters: { ...s.chapters, [id]: next } }));
    store.saveChapterProgress(id, next).catch((e) => {
      // roll back the optimistic change so the screen matches what is saved
      setState((s) => {
        const chapters = { ...s.chapters };
        if (before) chapters[id] = before; else delete chapters[id];
        return { ...s, chapters };
      });
      reportError(e);
    });
  }, [store, reportError]);

  const markOpened = useCallback((id: string) => {
    if (stateRef.current.lastOpenedChapterId === id) return;
    setState((s) => ({ ...s, lastOpenedChapterId: id }));
    store.saveLastOpened(id).catch(reportError);
  }, [store, reportError]);

  const value = useMemo(
    () => ({ loading, get, update, markOpened, lastOpenedChapterId: state.lastOpenedChapterId }),
    [loading, get, update, markOpened, state.lastOpenedChapterId],
  );
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
