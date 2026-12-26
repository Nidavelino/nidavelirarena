import type { LookDef } from "../rig";
import { claireLook } from "./claire";
import { gutsLook } from "./guts";
import { severinoLook } from "./severino";
import { wanheadaLook } from "./wanheada";
import { bocasLook, diaboLook, houndLook, naveLook, totodileLook } from "./minions";
import { brunjLook, luciferLook, mistyLook } from "./bosses";
import { krydeLook } from "./kryde";
import { zahirLook } from "./zahir";
import { darkkanoLook } from "./darkkano";
import { johnLook } from "./john";
import { emberLook } from "./ember";
import { bruceLook } from "./bruce";
import { draellaLook } from "./draella";
import { yukioLook } from "./yukio";
import { valeforLook } from "./valefor";
import { inosukeLook } from "./inosuke";
import { glandoLook } from "./glando";
import { kahelLook, ursoPolarLook } from "./khael";

/** One look per character id in sim/characters. */
export const LOOKS: Record<string, LookDef> = {
  claire: claireLook,
  guts: gutsLook,
  severino: severinoLook,
  hound: houndLook,
  bocas: bocasLook,
  diabo: diaboLook,
  totodile: totodileLook,
  wanheada: wanheadaLook,
  zahir: zahirLook,
  darkkano: darkkanoLook,
  john: johnLook,
  ember: emberLook,
  bruce: bruceLook,
  draella: draellaLook,
  yukio: yukioLook,
  valefor: valeforLook,
  inosuke: inosukeLook,
  kryde: krydeLook,
  brunj: brunjLook,
  misty: mistyLook,
  lucifer: luciferLook,
  nave: naveLook,
  glando: glandoLook,
  kahel: kahelLook,
  "urso-polar": ursoPolarLook,
};

export function getLook(id: string): LookDef {
  const look = LOOKS[id];
  if (!look) throw new Error(`No look for character: ${id}`);
  return look;
}
