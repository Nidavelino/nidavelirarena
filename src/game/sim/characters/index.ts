import type { CharacterDef } from "../types";
import { bruce } from "./bruce";
import { claire } from "./claire";
import { darkkano } from "./darkkano";
import { draella } from "./draella";
import { ember } from "./ember";
import { guts } from "./guts";
import { john } from "./john";
import { severino } from "./severino";
import { wanheada } from "./wanheada";
import { zahir } from "./zahir";

/**
 * Playable characters. To add one: write its rules in this folder, its look in
 * scene/looks, and list both in their index files. Nothing else changes.
 */
export const CHARACTERS: Record<string, CharacterDef> = {
  claire,
  severino,
  guts,
  wanheada,
  zahir,
  darkkano,
  john,
  ember,
  bruce,
  draella,
};

export function getCharacter(id: string): CharacterDef {
  const def = CHARACTERS[id];
  if (!def) throw new Error(`Unknown character: ${id}`);
  return def;
}
