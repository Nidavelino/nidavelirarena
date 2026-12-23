import type { LookDef } from "../rig";
import { claireLook } from "./claire";
import { gutsLook } from "./guts";
import { severinoLook, impLook } from "./severino";
import { zahirLook } from "./zahir";
import { darkkanoLook } from "./darkkano";
import { johnLook } from "./john";
import { emberLook } from "./ember";
import { bruceLook } from "./bruce";
import { draellaLook } from "./draella";

/** One look per character id in sim/characters. */
export const LOOKS: Record<string, LookDef> = {
  claire: claireLook,
  guts: gutsLook,
  severino: severinoLook,
  imp: impLook,
  zahir: zahirLook,
  darkkano: darkkanoLook,
  john: johnLook,
  ember: emberLook,
  bruce: bruceLook,
  draella: draellaLook,
};

export function getLook(id: string): LookDef {
  const look = LOOKS[id];
  if (!look) throw new Error(`No look for character: ${id}`);
  return look;
}
