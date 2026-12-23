import type { LookDef } from "../rig";
import { claireLook } from "./claire";
import { gutsLook } from "./guts";

/** One look per character id in sim/characters. */
export const LOOKS: Record<string, LookDef> = {
  claire: claireLook,
  guts: gutsLook,
};

export function getLook(id: string): LookDef {
  const look = LOOKS[id];
  if (!look) throw new Error(`No look for character: ${id}`);
  return look;
}
