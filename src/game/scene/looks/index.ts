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
import { wanheadaLook } from "./wanheada";
import { wanheadaPirateLook } from "./wanheadaPirate";
import { wanheadaFeriasLook } from "./wanheadaFerias";
import { bocasLook, formigaLook, houndLook, magentaLook, naveLook, totodileLook } from "./minions";
import { brunjLook, luciferLook, mistyLook } from "./bosses";
import { krydeLook } from "./kryde";
import { zahirLook } from "./zahir";
import { zahirMendigoLook } from "./zahirMendigo";
import { zahirFadaLook } from "./zahirFada";
import { darkkanoLook } from "./darkkano";
import { darkkanoVelhoMestreLook } from "./darkkanoVelhoMestre";
import { darkkanoBruxoLook } from "./darkkanoCientista";
import { johnLook } from "./john";
import { johnAvatarLook } from "./johnAvatar";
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
import { draellaBatedoraLook } from "./draellaBatedora";
import { draellaOpsLook } from "./draellaOps";
import { yukioLook } from "./yukio";
import { yukioHumanTorchLook } from "./yukioHumanTorch";
import { yukioDragonSlayerLook } from "./yukioDragonSlayer";
import { valeforLook } from "./valefor";
import { valeforVaderLook } from "./valeforVader";
import { valeforDoomLook } from "./valeforDoom";
import { inosukeLook } from "./inosuke";
import { inosukeZoroLook } from "./inosukeZoro";
import { inosukeUnmaskedLook } from "./inosukeUnmasked";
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
  magenta: magentaLook,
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
  },
  ember: {
    "skin:ember:trunks": emberTrunksLook,
    "skin:ember:forjador": emberForjadorLook,
  },
  wanheada: {
    "skin:wanheada:pirate": wanheadaPirateLook,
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
    "skin:draella:adventurer": draellaOpsLook,
    "skin:draella:druid": draellaDruidaLook,
    "skin:draella:valente": draellaBatedoraLook,
  },
  yukio: {
    "skin:yukio:human-torch": yukioHumanTorchLook,
    "skin:yukio:dragon-slayer": yukioDragonSlayerLook,
  },
  valefor: {
    "skin:valefor:darth-vader": valeforVaderLook,
    "skin:valefor:doctor-doom": valeforDoomLook,
  },
  inosuke: {
    "skin:inosuke:zoro": inosukeZoroLook,
    "skin:inosuke:unmasked": inosukeUnmaskedLook,
  },
  zahir: {
    "skin:zahir:mendigo-dos-mares": zahirMendigoLook,
    "skin:zahir:fada-bailarina": zahirFadaLook,
  },
  darkkano: {
    "skin:darkkano:velho-mestre": darkkanoVelhoMestreLook,
    "skin:darkkano:cientista": darkkanoBruxoLook,
  },
  john: {
    "skin:john:avatar": johnAvatarLook,
    "skin:john:lucy": lucyLook,
  },
};

export function getSkinLook(characterId: string, skinId?: string): LookDef {
  const skinLook = skinId ? SKIN_LOOKS[characterId]?.[skinId] : undefined;
  return skinLook ?? getLook(characterId);
}
