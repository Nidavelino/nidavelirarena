import type { CharacterDef } from "../types";
import { bruce } from "./bruce";
import { claire } from "./claire";
import { darkkano } from "./darkkano";
import { draella } from "./draella";
import { ember } from "./ember";
import { guts } from "./guts";
import { glando } from "./glando";
import { inosuke } from "./inosuke";
import { john } from "./john";
import { kryde } from "./kryde";
import { kahel } from "./khael";
import { lucifer } from "./lucifer";
import { misty } from "./misty";
import { brunj } from "./brunj";
import { severino } from "./severino";
import { valefor } from "./valefor";
import { wanheada } from "./wanheada";
import { yukio } from "./yukio";
import { zahir } from "./zahir";
import { trainingDummy } from "./trainingDummy";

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
  yukio,
  valefor,
  inosuke,
  kryde,
  kahel,
  // Internal target used only by the training mode; it is not in the player roster.
  "training-dummy": trainingDummy,
};

/** Tower bosses: fought in Arcade, never playable. */
export const BOSSES: Record<string, CharacterDef> = { brunj, misty, lucifer, glando };

export function getCharacter(id: string): CharacterDef {
  const def = CHARACTERS[id] ?? BOSSES[id];
  if (!def) throw new Error(`Unknown character: ${id}`);
  return def;
}
