import type { SupabaseClient } from "@supabase/supabase-js";

export type NewRow<T> = Omit<T, "id" | "created_at" | "updated_at">;

export interface Repo<T extends { id: string }> {
  list(): Promise<T[]>;
  insert(row: NewRow<T>): Promise<T>;
  update(id: string, patch: Partial<NewRow<T>>): Promise<T>;
  remove(id: string): Promise<void>;
}

export function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    throw new Error("Could not save to this browser's storage. It may be full or blocked.");
  }
}

interface LocalOpts<T> { order: keyof T; ascending?: boolean; /** read-only rows bundled with the app */ builtIn?: T[] }

/** Browser-only repository (local mode). */
export function createLocalRepo<T extends { id: string }>(key: string, o: LocalOpts<T>): Repo<T> {
  const builtIn = o.builtIn ?? [];
  const stored = () => readJson<T[]>(key, []);
  const sort = (rows: T[]) =>
    [...rows].sort((a, b) => String(a[o.order]).localeCompare(String(b[o.order])) * (o.ascending ? 1 : -1));
  return {
    async list() { return sort([...builtIn, ...stored()]); },
    async insert(row) {
      const now = new Date().toISOString();
      const item = { ...row, id: crypto.randomUUID(), created_at: now, updated_at: now } as unknown as T;
      writeJson(key, [...stored(), item]);
      return item;
    },
    async update(id, patch) {
      let updated: T | undefined;
      const next = stored().map((r) => (r.id === id ? (updated = { ...r, ...patch, updated_at: new Date().toISOString() } as T) : r));
      if (!updated) throw new Error("That item can't be edited.");
      writeJson(key, next);
      return updated;
    },
    async remove(id) {
      if (builtIn.some((r) => r.id === id)) throw new Error("Built-in sample items can't be deleted.");
      writeJson(key, stored().filter((r) => r.id !== id));
    },
  };
}

interface CloudOpts { table: string; userId: string; orderBy: string; ascending?: boolean; ownerColumn?: string }

/** Supabase repository. Row Level Security limits rows to the signed-in student. */
export function createCloudRepo<T extends { id: string }>(db: SupabaseClient, o: CloudOpts): Repo<T> {
  const owner = o.ownerColumn ?? "user_id";
  return {
    async list() {
      return check(await db.from(o.table).select("*").order(o.orderBy, { ascending: o.ascending ?? false })) as T[];
    },
    async insert(row) {
      return check(await db.from(o.table).insert({ ...row, [owner]: o.userId }).select("*").single()) as T;
    },
    async update(id, patch) {
      return check(await db.from(o.table).update(patch as Record<string, unknown>).eq("id", id).select("*").single()) as T;
    },
    async remove(id) {
      check(await db.from(o.table).delete().eq("id", id));
    },
  };
}
