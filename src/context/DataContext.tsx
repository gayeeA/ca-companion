import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { supabase } from "@/lib/supabase";
import { createCloudStore } from "@/lib/data/cloudStore";
import { localStore } from "@/lib/data/localStore";
import type { DataStore } from "@/lib/data/store";
import type { Profile } from "@/types/planner";

interface Ctx {
  store: DataStore;
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  /** Latest save/load failure, shown once in the app shell. */
  error: string | null;
  reportError: (e: unknown) => void;
  clearError: () => void;
}

const DataContext = createContext<Ctx | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { mode, userId } = useAuth();
  const [profile, setProfile] = useState<Profile>({ fullName: "", languagePref: "en" });
  const [error, setError] = useState<string | null>(null);

  const store = useMemo<DataStore>(
    () => (mode === "cloud" && supabase && userId ? createCloudStore(supabase, userId) : localStore),
    [mode, userId],
  );

  const reportError = useCallback((e: unknown) => setError(e instanceof Error ? e.message : "Something went wrong."), []);

  useEffect(() => {
    let cancelled = false;
    store.loadProfile().then((p) => !cancelled && setProfile(p)).catch(reportError);
    return () => { cancelled = true; };
  }, [store, reportError]);

  const updateProfile = useCallback(async (patch: Partial<Profile>) => {
    await store.saveProfile(patch);
    setProfile((p) => ({ ...p, ...patch }));
  }, [store]);

  const value = useMemo(
    () => ({ store, profile, updateProfile, error, reportError, clearError: () => setError(null) }),
    [store, profile, updateProfile, error, reportError],
  );
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): Ctx {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData must be used inside DataProvider");
  return ctx;
}
