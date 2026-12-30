import type { Fighter, World } from "./types";
import { canCast, defenseOf, hasStatus, isStunned, nearestEnemy } from "./world";
import { ARENA_COVERS, hasLineOfSight, type ArenaCover } from "./arenaCovers";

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

function distanceToCover(x: number, z: number, cover: ArenaCover): number {
  const dx = Math.max(cover.minX - x, 0, x - cover.maxX);
  const dz = Math.max(cover.minZ - z, 0, z - cover.maxZ);
  return Math.hypot(dx, dz);
}

function coverWaypoint(f: Fighter, target: Fighter, covers: readonly ArenaCover[]): { x: number; z: number } | null {
  const blocking = covers.find((cover) => !hasLineOfSight(f.x, f.z, target.x, target.z, [cover]));
  if (!blocking) return null;
  const margin = 1.35;
  const corners = [
    { x: blocking.minX - margin, z: blocking.minZ - margin },
    { x: blocking.minX - margin, z: blocking.maxZ + margin },
    { x: blocking.maxX + margin, z: blocking.minZ - margin },
    { x: blocking.maxX + margin, z: blocking.maxZ + margin },
  ];
  let best: { x: number; z: number } | null = null;
  let bestScore = Infinity;
  for (const point of corners) {
    const firstClear = hasLineOfSight(f.x, f.z, point.x, point.z, covers);
    const secondClear = hasLineOfSight(point.x, point.z, target.x, target.z, covers);
    const score = Math.hypot(point.x - f.x, point.z - f.z) + Math.hypot(target.x - point.x, target.z - point.z);
    const penalty = firstClear && secondClear ? 0 : 1000;
    if (score + penalty < bestScore) {
      bestScore = score + penalty;
      best = point;
    }
  }
  return best;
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
    const covers = world.survival ? ARENA_COVERS[world.survival.storyId] : undefined;
    const blocked = !!covers && !hasLineOfSight(f.x, f.z, target.x, target.z, covers);
    const waypoint = blocked && covers ? coverWaypoint(f, target, covers) : null;
    const coverHopCd = Math.max(0, (f.vars["coverHopCd"] ?? 0) - dt);
    f.vars["coverHopCd"] = coverHopCd;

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

    if (blocked && covers) {
      // Do not fire through cargo: step sideways around it to regain line of sight.
      it.attack = false;
      it.ability = -1;
      const obstruction = covers.find((cover) => !hasLineOfSight(f.x, f.z, target.x, target.z, [cover]));
      const rangedMilitia = ["surv-caveirinha-atiradora", "surv-stalker", "surv-cabeca-de-chumbo"].includes(f.def.id);
      const canHop = !rangedMilitia && f.def.keepRange === undefined && obstruction &&
        distanceToCover(f.x, f.z, obstruction) < 2.8 && f.grounded && coverHopCd <= 0;
      if (canHop) {
        it.jump = true;
        f.vars["coverHop"] = 1;
        f.vars["coverHopCd"] = 2.4;
        it.mx = nx;
        it.mz = nz;
      } else if (waypoint) {
        const wx = waypoint.x - f.x;
        const wz = waypoint.z - f.z;
        const wd = Math.hypot(wx, wz) || 1;
        it.mx = wx / wd;
        it.mz = wz / wd;
      } else {
        const sx = nz * ai.strafe;
        const sz = -nx * ai.strafe;
        it.mx = sx;
        it.mz = sz;
      }
      continue;
    }

    // A Carniceira permanece no alto e faz círculos largos; só desce durante os mergulhos.
    if (world.survival?.storyId === "campanario-das-corujas" && f.def.id === "surv-coruja-carniceira") {
      const orbit = dist > 9 ? 0.22 : dist < 5.5 ? -0.42 : 0;
      const side = ai.strafe || (f.id % 2 ? 1 : -1);
      it.attack = false;
      it.mx = nz * side * 0.78 + nx * orbit;
      it.mz = -nx * side * 0.78 + nz * orbit;
      continue;
    }
    // A Suindara caça como assassina: circula no ar e mergulha em janelas curtas.
    if (world.survival?.storyId === "campanario-das-corujas" && f.def.id === "surv-suindara") {
      const side = ai.strafe || (f.id % 2 ? 1 : -1);
      const radial = dist > 10 ? 0.48 : dist < 4.5 ? -0.35 : 0.05;
      it.attack = false;
      it.mx = nz * side * 0.9 + nx * radial;
      it.mz = -nx * side * 0.9 + nz * radial;
      continue;
    }
    // A Harpia é uma torre sônica: não persegue nem circula, mantém posição e dispara.
    if (world.survival?.storyId === "campanario-das-corujas" && f.def.id === "surv-harpia") {
      it.attack = false;
      it.mx = 0;
      it.mz = 0;
      continue;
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
