import { useCallback, useEffect, useState } from "react";
import { useData } from "@/context/DataContext";
import type { NewTask, Task } from "@/types/planner";

/** Tasks between two dates (inclusive), with add / toggle / remove that persist. */
export function useTasks(fromDate: string, toDate: string) {
  const { store, reportError } = useData();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setTasks([]);
    store.listTasks(fromDate, toDate)
      .then((t) => !cancelled && setTasks(t))
      .catch(reportError)
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [store, fromDate, toDate, reportError]);

  const add = useCallback(async (t: NewTask) => {
    const created = await store.addTask(t);
    if (created.taskDate >= fromDate && created.taskDate <= toDate)
      setTasks((prev) => [...prev, created].sort((a, b) => (a.taskDate + (a.startTime ?? "99:99")).localeCompare(b.taskDate + (b.startTime ?? "99:99"))));
  }, [store, fromDate, toDate]);

  const toggle = useCallback((id: string) => {
    const current = tasks.find((t) => t.id === id);
    if (!current) return;
    const done = !current.done;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done } : t)));
    store.setTaskDone(id, done).catch((e) => {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: current.done } : t)));
      reportError(e);
    });
  }, [tasks, store, reportError]);

  const remove = useCallback((id: string) => {
    const snapshot = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));
    store.deleteTask(id).catch((e) => { setTasks(snapshot); reportError(e); });
  }, [tasks, store, reportError]);

  return { tasks, loading, add, toggle, remove };
}
