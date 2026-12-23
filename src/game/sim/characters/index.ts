import type { CharacterDef } from "../types";
import { claire } from "./claire";
import { guts } from "./guts";

/**
 * Playable characters. To add one: write its rules in this folder, its look in
 * scene/looks, and list both in their index files. Nothing else changes.
 */
export const CHARACTERS: Record<string, CharacterDef> = {
  claire,
  guts,
};

export function getCharacter(id: string): CharacterDef {
  const def = CHARACTERS[id];
  if (!def) throw new Error(`Unknown character: ${id}`);
  return def;
}
