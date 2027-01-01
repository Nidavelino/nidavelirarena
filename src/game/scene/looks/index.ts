import type { LookDef } from "../rig";
import { claireLook } from "./claire";
import { claireChapeuzinhoLook } from "./claireChapeuzinho";
import { clairePesteLook } from "./draellaSkins";
import { gutsLook } from "./guts";
import { gutsStrifeLook } from "./gutsStrife";
import { gutsZabuzaLook } from "./gutsZabuza";
import { severinoLook } from "./severino";
import { severinoInvocadorLook } from "./severinoInvocador";
import { severinoCangaceiroLook } from "./severinoCangaceiro";
import { severinoCultistaLook } from "./severinoCultista";
import { wanheadaLook } from "./wanheada";
import { wanheadaPirateLook } from "./wanheadaPirate";
import { wanheadaFeriasLook } from "./wanheadaFerias";
import { wanheadaExeLook } from "./wanheadaExe";
import { bocasLook, formigaLook, houndLook, naveLook, totodileLook } from "./minions";
import { brunjLook, luciferLook, mistyLook } from "./bosses";
import { krydeLook } from "./kryde";
import { zahirLook } from "./zahir";
import { zahirTropicalLook } from "./zahirTropical";
import { zahirMendigoLook } from "./zahirMendigo";
import { zahirFadaLook } from "./zahirFada";
import { darkkanoLook } from "./darkkano";
import { darkkanoVelhoMestreLook } from "./darkkanoVelhoMestre";
import { darkkanoCientistaLook } from "./darkkanoCientista";
import { johnLook } from "./john";
import { johnAvatarLook } from "./johnAvatar";
import { johnDetetiveLook } from "./johnDetetive";
import { lucyLook } from "./johnLucy";
import { emberLook } from "./ember";
import { emberTrunksLook } from "./emberTrunks";
import { emberGhostRiderLook as emberForjadorLook } from "./emberGhostRider";
import { bruceLook } from "./bruce";
import { bruceCavaleiroLook } from "./bruceCavaleiro";
import { bruceCacadorLook } from "./bruceCacador";
import { bruceAurinLook } from "./bruceAurin";
import { draellaLook } from "./draella";
import { draellaDruidaLook } from "./draellaDruida";
import { draellaBatedoraLook } from "./draellaAgente";
import { draellaAventureiraLook, draellaValenteLook } from "./draellaSkins";
import { yukioLook } from "./yukio";
import { valeforLook } from "./valefor";
import { inosukeLook } from "./inosuke";
import { glandoLook } from "./glando";
import { kahelLook, ursoPolarLook } from "./khael";
import { SURVIVAL_LOOKS } from "./survival";
import { trainingDummyLook } from "./trainingDummy";

/** One look per character id in sim/characters. */
export const LOOKS: Record<string, LookDef> = {
  claire: claireLook,
  guts: gutsLook,
  severino: severinoLook,
  hound: houndLook,
  bocas: bocasLook,
  "formiga-fogo": formigaLook,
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
  "training-dummy": trainingDummyLook,
  kahel: kahelLook,
  "urso-polar": ursoPolarLook,
  ...SURVIVAL_LOOKS,
};

export function getLook(id: string): LookDef {
  const look = LOOKS[id] ?? (id.startsWith("surv-chefe") ? LOOKS["surv-chefe"] : undefined);
  if (!look) throw new Error(`No look for character: ${id}`);
  return look;
}

/** Resolve a aparência específica de uma skin; skins sem modelo próprio usam a aparência-base. */
const SKIN_LOOKS: Record<string, Record<string, LookDef>> = {
  guts: {
    "skin:guts:ashen": gutsStrifeLook,
    "skin:guts:berserker": gutsZabuzaLook,
  },
  severino: {
    "skin:severino:invocador": severinoInvocadorLook,
    "skin:severino:cangaceiro": severinoCangaceiroLook,
    "skin:severino:cultista": severinoCultistaLook,
  },
  ember: {
    "skin:ember:trunks": emberTrunksLook,
    "skin:ember:forjador": emberForjadorLook,
  },
  wanheada: {
    "skin:wanheada:pirate": wanheadaPirateLook,
    "skin:wanheada:exe": wanheadaExeLook,
    "skin:wanheada:ferias": wanheadaFeriasLook,
  },
  bruce: {
    "skin:bruce:cavaleiro": bruceCavaleiroLook,
    "skin:bruce:monster-hunter": bruceCacadorLook,
    "skin:bruce:aurin": bruceAurinLook,
  },
  claire: {
    "skin:claire:chapeuzinho": claireChapeuzinhoLook,
    "skin:claire:peste": clairePesteLook,
  },
  draella: {
    "skin:draella:adventurer": draellaAventureiraLook,
    "skin:draella:druid": draellaDruidaLook,
    "skin:draella:valente": draellaBatedoraLook,
  },
  zahir: {
    "skin:zahir:reef": zahirTropicalLook,
    "skin:zahir:mendigo-dos-mares": zahirMendigoLook,
    "skin:zahir:fada-bailarina": zahirFadaLook,
  },
  darkkano: {
    "skin:darkkano:velho-mestre": darkkanoVelhoMestreLook,
    "skin:darkkano:cientista": darkkanoCientistaLook,
  },
  john: {
    "skin:john:avatar": johnAvatarLook,
    "skin:john:detetive": johnDetetiveLook,
    "skin:john:lucy": lucyLook,
  },
};

export function getSkinLook(characterId: string, skinId?: string): LookDef {
  const skinLook = skinId ? SKIN_LOOKS[characterId]?.[skinId] : undefined;
  return skinLook ?? getLook(characterId);
}
