import { useCallback, useEffect, useMemo, useState } from "react";
import { useData } from "@/context/DataContext";
import type { DataStore } from "@/lib/data/store";
import type { NewRow, Repo } from "@/lib/data/repo";

/**
 * Loads a repository and exposes add / patch / remove. Failures are reported through
 * the app-wide error banner and the call resolves to undefined / false.
 * `pick` must be a stable function, e.g. `(s) => s.notes` defined at module level.
 */
export function useCollection<T extends { id: string }>(pick: (s: DataStore) => Repo<T>) {
  const { store, reportError } = useData();
  const repo = useMemo(() => pick(store), [store, pick]);
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    try { setItems(await repo.list()); } catch (e) { reportError(e); }
  }, [repo, reportError]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setItems([]);
    repo.list().then((r) => !cancelled && setItems(r)).catch(reportError).finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [repo, reportError]);

  const add = useCallback(async (row: NewRow<T>): Promise<T | undefined> => {
    try {
      const created = await repo.insert(row);
      setItems((p) => [created, ...p]);
      return created;
    } catch (e) { reportError(e); return undefined; }
  }, [repo, reportError]);

  const patch = useCallback(async (id: string, p: Partial<NewRow<T>>): Promise<T | undefined> => {
    try {
      const u = await repo.update(id, p);
      setItems((prev) => prev.map((x) => (x.id === id ? u : x)));
      return u;
    } catch (e) { reportError(e); return undefined; }
  }, [repo, reportError]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    try {
      await repo.remove(id);
      setItems((prev) => prev.filter((x) => x.id !== id));
      return true;
    } catch (e) { reportError(e); return false; }
  }, [repo, reportError]);

  return { items, loading, add, patch, remove, reload };
}
