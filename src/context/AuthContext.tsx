import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

interface Ctx {
  /** "local" = no Supabase configured; data stays in this browser. */
  mode: "cloud" | "local";
  loading: boolean;
  userId: string | null;
  email: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  /** Resolves true when a session started immediately, false when email confirmation is needed. */
  signUp: (name: string, email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const value = useMemo<Ctx>(() => {
    if (!supabase) {
      return { mode: "local", loading: false, userId: "local", email: null,
        signIn: async () => {}, signUp: async () => true, signOut: async () => {} };
    }
    const db = supabase;
    return {
      mode: "cloud",
      loading,
      userId: session?.user.id ?? null,
      email: session?.user.email ?? null,
      async signIn(email, password) {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
      },
      async signUp(name, email, password) {
        const { data, error } = await db.auth.signUp({ email, password, options: { data: { full_name: name } } });
        if (error) throw new Error(error.message);
        return data.session !== null;
      },
      async signOut() {
        const { error } = await db.auth.signOut();
        if (error) throw new Error(error.message);
      },
    };
  }, [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Ctx {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
