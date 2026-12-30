import type { MatchConfig } from "./session";
import { AI_TUNING, type Tuning } from "./sim/ai";
import { CHARACTERS } from "./sim/characters";
import { BOSS_ENTRIES } from "./roster";

/** Random fighters faced before the bosses. */
export const FLOORS = 6;
/** The four final opponents of Arcanium, in the order they are fought. */
export const BOSS_ORDER = ["glando", "brunj", "misty", "lucifer"];
/** One new fighter may be chosen after each completed tower. */
export const TOWER_REWARDS = [...BOSS_ENTRIES.map((entry) => entry.id), "kahel", "kryde"];

export function availableTowerRewards(unlocked: readonly string[]): string[] {
  return TOWER_REWARDS.filter((id) => !unlocked.includes(id));
}
const BOSS_ROUND = 150;

export interface Tower {
  id: string;
  name: string;
  about: string;
  open: boolean;
}

export const TOWERS: Tower[] = [
  { id: "arcanium", name: "Arcanium", about: "Seis lutadores aleatórios, depois Glando, Brunj, Misty e Lucifer.", open: true },
  { id: "correntes-negras", name: "Correntes Negras", about: "Selada. Em breve.", open: false },
  { id: "nidavelir", name: "Nidavelir", about: "A torre dos quatro elementos. Selada. Em breve.", open: false },
];

export interface ArcadeRun {
  player: string;
  /** Opponent of each floor, bottom to top. */
  ladder: string[];
  /** Floor being fought, from 0. */
  stage: number;
}

/** A new climb: six different random fighters, then Glando and the three Arcanium bosses. */
export function createRun(player: string, rng: () => number = Math.random): ArcadeRun {
  const pool = Object.keys(CHARACTERS).filter((id) => id !== player && !TOWER_REWARDS.includes(id));
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = pool[i];
    const b = pool[j];
    if (a !== undefined && b !== undefined) {
      pool[i] = b;
      pool[j] = a;
    }
  }
  return { player, ladder: [...pool.slice(0, FLOORS), ...BOSS_ORDER], stage: 0 };
}

export function isBossFloor(stage: number): boolean {
  return stage >= FLOORS;
}

const BOSS_TUNING: Tuning = { react: 0.15, skill: 0.8, attack: 0.95, retreat: 0.1 };

/** Bot skill on a floor: easy at the bottom, hard on the seventh, boss tuning above. */
export function floorTuning(stage: number): Tuning {
  if (isBossFloor(stage)) return BOSS_TUNING;
  const k = stage / (FLOORS - 1);
  const a = AI_TUNING.facil;
  const b = AI_TUNING.dificil;
  const mix = (x: number, y: number) => x + (y - x) * k;
  return { react: mix(a.react, b.react), skill: mix(a.skill, b.skill), attack: mix(a.attack, b.attack), retreat: mix(a.retreat, b.retreat) };
}

/** The fight of the run's current floor: one round, life full again each time. */
export function floorMatch(run: ArcadeRun): MatchConfig {
  const enemy = run.ladder[run.stage];
  if (!enemy) throw new Error("No such floor");
  const last = run.stage === run.ladder.length - 1;
  return {
    player: run.player,
    enemy,
    difficulty: "normal",
    tuning: floorTuning(run.stage),
    winsNeeded: 1,
    // Each boss is fought in an arena of his own.
    ...(isBossFloor(run.stage) ? { roundTime: BOSS_ROUND, arena: enemy } : {}),
    arcade: { label: `Arcanium · Andar ${run.stage + 1} de ${run.ladder.length}`, short: `Andar ${run.stage + 1}/${run.ladder.length}`, kind: last ? "final" : "floor" },
  };
}

