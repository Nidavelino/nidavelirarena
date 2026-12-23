import type { Fighter, World } from "./types";
import { canCast, defenseOf, hasStatus, isStunned, nearestEnemy } from "./world";

export type Difficulty = "facil" | "normal" | "dificil";

export interface Tuning {
  /** Seconds between decisions. */
  react: number;
  /** Chance to use a ready ability at each decision. */
  skill: number;
  /** Chance to attack at each decision while in range. */
  attack: number;
  /** Chance to back off for a moment when hurt. */
  retreat: number;
}

export const AI_TUNING: Record<Difficulty, Tuning> = {
  facil: { react: 0.55, skill: 0.25, attack: 0.5, retreat: 0.05 },
  normal: { react: 0.3, skill: 0.55, attack: 0.8, retreat: 0.12 },
  dificil: { react: 0.16, skill: 0.85, attack: 0.97, retreat: 0.2 },
};

function pickAbility(world: World, f: Fighter, dist: number): number {
  const order = [4, 0, 1, 2, 3].sort(() => world.rng() - 0.5);
  // The ultimate goes first when it is ready.
  order.sort((a, b) => (a === 4 ? -1 : b === 4 ? 1 : 0));
  for (const i of order) {
    if (!canCast(world, f, i)) continue;
    const a = f.def.abilities[i];
    if (!a) continue;
    const h = a.ai;
    if (h.type === "melee" && dist <= h.range) return i;
    if ((h.type === "ranged" || h.type === "dash") && dist <= h.range && dist >= (h.minRange ?? 0)) return i;
    if (h.type === "zone" && dist <= h.range) return i;
    if (h.type === "buff" && dist <= h.range && f.hp / f.maxHp <= (h.hpBelow ?? 1)) return i;
  }
  return -1;
}

/** Writes each bot's intent for this step. Call before `step`. */
export function thinkBots(world: World, dt: number, difficulty: Difficulty | Tuning): void {
  const tune = typeof difficulty === "string" ? AI_TUNING[difficulty] : difficulty;
  for (const f of world.fighters) {
    if (!f.isBot) continue;
    const it = f.intent;
    it.ability = -1;
    it.jump = false;
    f.ai.guardT -= dt;
    it.defend = f.ai.guardT > 0;
    const target = nearestEnemy(world, f);
    if (!target || f.dead || world.phase !== "fight" || isStunned(f)) {
      it.mx = 0;
      it.mz = 0;
      it.attack = false;
      continue;
    }
    const dx = target.x - f.x;
    const dz = target.z - f.z;
    const dist = Math.hypot(dx, dz) || 0.001;
    const nx = dx / dist;
    const nz = dz / dist;
    const ai = f.ai;
    const hit = f.def.basic.range * 0.85;
    // A ranged bot holds its distance; the others close to melee.
    const reach = f.def.keepRange ?? hit;

    ai.thinkT -= dt;
    ai.modeT -= dt;
    if (ai.thinkT <= 0) {
      ai.thinkT = tune.react * (0.7 + world.rng() * 0.6);
      ai.attack = false;
      if (world.rng() < tune.skill) it.ability = pickAbility(world, f, dist);
      if (it.ability < 0 && f.def.basic.damage > 0 && dist <= hit + 0.4 && world.rng() < tune.attack) ai.attack = true;

      if (ai.modeT <= 0) {
        const hurt = f.hp / f.maxHp < 0.35 && !hasStatus(f, "wolf");
        if (hurt && world.rng() < tune.retreat * 3) {
          ai.mode = "retreat";
          ai.modeT = 0.8 + world.rng() * 0.8;
        } else if (dist <= reach * 1.3 && world.rng() < 0.35) {
          ai.mode = "circle";
          ai.modeT = 0.5 + world.rng() * 0.7;
          ai.strafe = world.rng() < 0.5 ? 1 : -1;
        } else {
          ai.mode = "approach";
          ai.modeT = 0.4;
        }
      }
      // Under threat (a shot nearby, a swing in reach): defend, or hop over it.
      const shot = world.projectiles.some((p) => p.team !== f.team && Math.hypot(p.x - f.x, p.z - f.z) < 6);
      const swing = target.busy > 0 && !target.summon && dist < target.def.basic.range + 1.5;
      if ((shot || swing) && world.rng() < tune.skill * 0.5) {
        const d = defenseOf(f);
        if (d && world.rng() < 0.7) {
          // A dodge needs one press; a block is held for a moment.
          ai.guardT = d.kind === "block" ? 0.35 + world.rng() * 0.4 : 0.05;
          it.defend = true;
        } else if (shot) it.jump = true;
      }
    }

    it.attack = ai.attack;
    const sx = nz * ai.strafe;
    const sz = -nx * ai.strafe;
    if (ai.mode === "retreat") {
      it.mx = -nx * 0.8 + sx * 0.6;
      it.mz = -nz * 0.8 + sz * 0.6;
    } else if (ai.mode === "circle") {
      const pull = dist > reach ? 0.5 : -0.1;
      it.mx = sx + nx * pull;
      it.mz = sz + nz * pull;
    } else if (dist > reach * 0.8) {
      it.mx = nx + sx * 0.15;
      it.mz = nz + sz * 0.15;
    } else if (f.def.keepRange !== undefined && dist < reach * 0.5) {
      it.mx = -nx * 0.9 + sx * 0.5;
      it.mz = -nz * 0.9 + sz * 0.5;
    } else {
      it.mx = 0;
      it.mz = 0;
    }
  }
}
