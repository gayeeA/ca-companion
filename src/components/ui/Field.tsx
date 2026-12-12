import type { ReactNode } from "react";

export const inputClass = "mt-1 h-10 w-full rounded border border-outline-variant bg-surface-lowest px-3 text-body-md";
export const textareaClass = "mt-1 w-full rounded border border-outline-variant bg-surface-lowest px-3 py-2 text-body-md";

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block text-label-md text-on-surface-variant">{label}{children}</label>;
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="rounded bg-surface-low p-6 text-center text-body-md text-on-surface-variant">{children}</p>;
}
