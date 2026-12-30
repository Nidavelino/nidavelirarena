import type { LookDef } from "../../rig";
import { carrasco } from "./carrasco";
import { chefe } from "./chefe";
import { coruja } from "./coruja";
import { cultista } from "./cultista";
import { pregador } from "./pregador";
import { vigia } from "./vigia";

export const CAMPANARIO_LOOKS: Record<string, LookDef> = {
  "surv-cultista-suindara": cultista,
  "surv-coruja-carniceira": coruja,
  "surv-suindara": carrasco,
  "surv-harpia": pregador,
  "surv-horuspex": vigia,
  "surv-chefe-campanario-das-corujas": chefe,
};
