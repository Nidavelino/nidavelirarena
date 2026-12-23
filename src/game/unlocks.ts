import { useSyncExternalStore } from "react";

/** Characters won in the towers, kept in this browser only. */
const KEY = "aurin-unlocks";
let current: string[] | null = null;
const listeners = new Set<() => void>();

export function getUnlocks(): string[] {
  if (!current) {
    current = [];
    try {
      const raw = JSON.parse(window.localStorage.getItem(KEY) ?? "[]") as unknown;
      if (Array.isArray(raw)) current = raw.filter((v): v is string => typeof v === "string");
    } catch {
      current = [];
    }
  }
  return current;
}

export function unlock(id: string): void {
  if (getUnlocks().includes(id)) return;
  current = [...getUnlocks(), id];
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Private mode: the unlock lasts for this visit only.
  }
  for (const l of listeners) l();
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useUnlocks(): string[] {
  return useSyncExternalStore(subscribe, getUnlocks, getUnlocks);
}
