import type { CharacterDef } from "../types";
import { claire } from "./claire";

/** Dummy hidden from the roster: a durable, passive target for the training mode. */
export const trainingDummy: CharacterDef = {
  ...claire,
  id: "training-dummy",
  name: "Boneco de Teste",
  title: "Alvo de Treinamento",
  color: 0xc49a63,
  maxHp: 650,
  speed: 0,
  onLastHit(_world, fighter) {
    // Keep the target available for long practice sessions instead of knocking it out.
    fighter.hp = fighter.maxHp;
    fighter.dead = false;
    return true;
  },
};
