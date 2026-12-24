import { useSyncExternalStore } from "react";

/** Device preferences, kept in this browser only. */
export interface Settings {
  sound: boolean;
  music: boolean;
  musicVolume: number;
  customMusicUrl: string;
  quality: "alta" | "economica";
  outlines: boolean;
  shake: boolean;
}

const KEY = "aurin-settings";
const DEFAULTS: Settings = {
  sound: true,
  music: true,
  musicVolume: 0.35,
  customMusicUrl: "",
  quality: "alta",
  outlines: true,
  shake: true,
};
let current: Settings | null = null;
const listeners = new Set<() => void>();

export function getSettings(): Settings {
  if (!current) {
    current = DEFAULTS;
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw) as Partial<Settings>;
        const vol = typeof v.musicVolume === "number" ? Math.min(1, Math.max(0, v.musicVolume)) : 0.35;
        current = {
          sound: v.sound !== false,
          music: v.music !== false,
          musicVolume: vol,
          customMusicUrl: typeof v.customMusicUrl === "string" ? v.customMusicUrl : "",
          quality: v.quality === "economica" ? "economica" : "alta",
          outlines: v.outlines !== false,
          shake: v.shake !== false,
        };
      }
    } catch {
      current = DEFAULTS;
    }
  }
  return current;
}

export function setSettings(patch: Partial<Settings>): void {
  current = { ...getSettings(), ...patch };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
  for (const l of listeners) l();
}

function subscribe(l: () => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSettings, getSettings);
}

/** Pixel ratio cap and render scale for a quality level. */
export function renderBudget(s: Settings): { maxDpr: number; scale: number } {
  return s.quality === "alta" ? { maxDpr: 1.5, scale: 1 } : { maxDpr: 1, scale: 0.75 };
}
