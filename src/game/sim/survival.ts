import { buildWaves, ROLE_STYLE, STORIES, type EnemyRole, type SurvivalEnemy } from "../../data/survivalStories";
import type { Tuning } from "./ai";
import type { AbilityDef, CharacterDef, Fighter, World } from "./types";
import { after, emit, endRound, explode, face, heal, setAnim, spawnFighter, spawnProjectile, startDash } from "./world";

// Survival feel.
/** Enemies alive at once; the rest of the wave waits its turn (phones). */
export const MAX_ALIVE = 4;
/** Seconds between two enemies entering. */
export const SPAWN_GAP = 0.7;
/** Seconds of rest between waves. */
export const WAVE_REST = 3;
/** Share of the player's life given back after each wave. */
export const WAVE_HEAL = 0.25;
/** Where enemies enter: north, east, south, west. */
const GATES: readonly (readonly [number, number])[] = [
  [0, 17],
  [17, 0],
  [0, -17],
  [-17, 0],
];

/** How the enemies of this mode think: slower and less sharp than a duel rival. */
export const SURVIVAL_TUNING: Tuning = { react: 0.45, skill: 0.5, attack: 0.65, retreat: 0 };

/** Speed, basic attack and range of each role. Life, size and color come from ROLE_STYLE. */
const ROLE_STATS: Record<
  EnemyRole,
  { speed: number; damage: number; range: number; cooldown: number; kb: number; keep?: number }
> = {
  basico: { speed: 6, damage: 4, range: 2.3, cooldown: 1.1, kb: 2 },
  atirador: { speed: 5.5, damage: 3, range: 2.2, cooldown: 1.3, kb: 2, keep: 11 },
  suporte: { speed: 5.5, damage: 3, range: 2.2, cooldown: 1.3, kb: 2, keep: 8 },
  assassino: { speed: 9, damage: 5, range: 2.2, cooldown: 0.75, kb: 1 },
  tanque: { speed: 4.5, damage: 9, range: 2.9, cooldown: 1.5, kb: 7 },
  chefe: { speed: 6, damage: 11, range: 3.4, cooldown: 1.2, kb: 6 },
};

/** The shot each region's enemies fire (a view in scene/fx.ts). */
const SHOT: Record<string, string> = { norte: "icespike", sul: "fireball", oeste: "shadoworb", leste: "arrow" };

const none: AbilityDef = {
  id: "none",
  name: "",
  description: "",
  icon: "none",
  cooldown: 999,
  ai: { type: "melee", range: 0 },
  cast() {},
};

function shot(kind: string, dmg: number, color: number, count: number): AbilityDef {
  return {
    id: "surv-shot",
    name: count > 1 ? "Rajada" : "Disparo",
    description: "Atira no alvo.",
    icon: "crosshair",
    cooldown: count > 1 ? 5 : 2.8,
    ai: { type: "ranged", range: 20, minRange: 3 },
    cast(world, f) {
      face(world, f, 30);
      setAnim(f, "shoot", 0.5);
      f.busy = 0.5;
      after(world, f, 0.3, () => {
        for (let i = 0; i < count; i++)
          spawnProjectile(world, f, {
            kind,
            angle: (i - (count - 1) / 2) * 0.22,
            speed: 20,
            radius: 0.45,
            damage: dmg,
            kb: 2,
            life: 1.6,
            color,
          });
      });
    },
  };
}

function mend(amount: number): AbilityDef {
  return {
    id: "surv-heal",
    name: "Bênção Sombria",
    description: "Cura os aliados por perto.",
    icon: "heart",
    cooldown: 6,
    ai: { type: "zone", range: 30 },
    cast(world, f) {
      setAnim(f, "cast", 0.6);
      f.busy = 0.6;
      emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius: 9, color: 0x4ade80, kind: "ring" });
      for (const a of world.fighters) {
        if (a.team !== f.team || a.dead || a.hp >= a.maxHp || Math.hypot(a.x - f.x, a.z - f.z) > 9) continue;
        heal(world, a, amount);
      }
    },
  };
}

function lunge(dmg: number): AbilityDef {
  return {
    id: "surv-dash",
    name: "Investida",
    description: "Avança cortando.",
    icon: "dash",
    cooldown: 5,
    ai: { type: "dash", range: 9, minRange: 3 },
    cast(world, f) {
      face(world, f, 12);
      setAnim(f, "dash", 0.3);
      startDash(f, { speed: 24, time: 0.3, damage: dmg, kb: 3, radius: 1.2 });
    },
  };
}

/** A ring warns on the ground, then the blow lands. */
function slam(dmg: number, radius: number, color: number): AbilityDef {
  return {
    id: "surv-slam",
    name: "Impacto",
    description: "Golpeia o chão em volta.",
    icon: "burst",
    cooldown: 7,
    ai: { type: "melee", range: radius * 0.8 },
    cast(world, f) {
      setAnim(f, "slash", 0.9);
      f.busy = 0.9;
      emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius, color, kind: "ring" });
      after(world, f, 0.7, () => explode(world, f, f.team, f.x, f.z, { radius, damage: dmg, kb: 8, kbUp: 5, color }));
    },
  };
}

/** The fighter that stands for one enemy of a story, at the strength of its wave. */
/** Gera um ID único para cada criatura de um mapa. */
function enemySlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Mapa de IDs específicos que já têm visual próprio em scene/looks/survival.ts. */
const CUSTOM_IDS = new Set([
  "lobos-da-neve",
  "bandidos-da-montanha",
  "druida-da-nevasca",
  "cacador-espectral",
  "yeti-ancestral",
]);

/** The fighter that stands for one enemy of a story, at the strength of its wave. */
export function enemyDef(enemy: SurvivalEnemy, power: number, storyId: string, region: string): CharacterDef {
  const style = ROLE_STYLE[enemy.role] ?? ROLE_STYLE.basico;
  const st = ROLE_STATS[enemy.role] ?? ROLE_STATS.basico;
  const color = parseInt(style.color.slice(1), 16);
  const kind = SHOT[region] ?? "arrow";
  const d = (n: number) => Math.round(n * power * 10) / 10;
  const slug = enemySlug(enemy.name);

  let skills: AbilityDef[] =
    enemy.role === "atirador"
      ? [shot(kind, d(6), color, 1)]
      : enemy.role === "suporte"
        ? [mend(d(10))]
        : enemy.role === "assassino"
          ? [lunge(d(7))]
          : enemy.role === "tanque"
            ? [slam(d(10), 4, color)]
            : enemy.role === "chefe"
              ? [slam(d(14), 5.5, color), shot(kind, d(8), color, 3), lunge(d(12))]
              : [];

  // Ataques exclusivos das criaturas do Círculo do Delírio
  if (storyId === "circulo-do-delirio") {
    if (slug === "lobos-da-neve") {
      skills = [lunge(d(5))]; // Salto da matilha
    } else if (slug === "bandidos-da-montanha") {
      skills = [shot("arrow", d(4), 0x7fd4ff, 1)]; // Arremesso de machadinha
    } else if (slug === "druida-da-nevasca") {
      skills = [mend(d(12)), slam(d(5), 4.5, 0x7fd4ff)]; // Cura glacial + brisa fria
    } else if (slug === "cacador-espectral") {
      skills = [shot("icespike", d(7), 0x7fd4ff, 2)]; // Rajada espectral
    } else if (slug === "yeti-ancestral") {
      skills = [slam(d(12), 5.0, 0xbfe6f5), lunge(d(10))]; // Soco sísmico + investida
    } else if (enemy.role === "chefe") {
      skills = [
        shot("icespike", d(8), 0x7fd4ff, 5), // Chuva de estacas em leque
        slam(d(15), 6.2, 0x7fd4ff), // Tempestade do Delírio
        lunge(d(13)), // Investida fantasmagórica
      ];
    }
  }

  const id =
    enemy.role === "chefe" ? `surv-chefe-${storyId}` : CUSTOM_IDS.has(slug) ? `surv-${slug}` : `surv-${enemy.role}`;

  return {
    id,
    name: enemy.name,
    title: style.label,
    color,
    maxHp: Math.round(style.hp * power),
    speed: st.speed,
    basic: {
      name: "Golpe",
      damage: d(st.damage),
      range: st.range,
      arc: 1.2,
      cooldown: st.cooldown,
      hitDelay: 0.25,
      kb: st.kb,
      anim: "slash",
    },
    abilities: [skills[0] ?? none, skills[1] ?? none, skills[2] ?? none, none, none],
    ...(st.keep !== undefined ? { keepRange: st.keep } : {}),
  };
}

const foes = (world: World): Fighter[] => world.fighters.filter((f) => f.team === 1 && !f.dead && f.vars["surv"] === 1);

function spawnNext(world: World): Fighter | null {
  const s = world.survival;
  const next = s?.queue.shift();
  if (!s || !next) return null;
  const player = world.fighters[0];
  let gate = GATES[s.gate % GATES.length] ?? GATES[0]!;
  s.gate += 1;
  // Never on top of the player.
  if (player && Math.hypot(gate[0] - player.x, gate[1] - player.z) < 9) {
    gate = GATES[s.gate % GATES.length] ?? gate;
    s.gate += 1;
  }
  const f = spawnFighter(world, next, 1, gate[0], gate[1], Math.atan2(-gate[0], -gate[1]), {
    life: 1e9,
    allowed: [0, 1, 2],
  });
  f.vars["surv"] = 1;
  s.spawned += 1;
  emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius: 2, color: next.color, kind: "ring" });
  return f;
}

function startWave(world: World, index: number): void {
  const s = world.survival;
  const story = STORIES.find((o) => o.id === s?.storyId);
  const wave = story ? buildWaves(story)[index] : undefined;
  if (!s || !story || !wave) return;
  s.wave = index;
  s.label = wave.label;
  s.queue = wave.enemies.map((e) => enemyDef(e, wave.power, story.id, story.region));
  s.rest = WAVE_REST;
  s.spawnT = SPAWN_GAP;
  const player = world.fighters[0];
  if (player) {
    if (index > 0 && !player.dead) heal(world, player, player.maxHp * WAVE_HEAL);
    emit(world, { type: "text", fighterId: player.id, text: wave.label, color: "#d9c27a" });
  }
  spawnNext(world);
  s.left = foes(world).length + s.queue.length;
}

/** Turns a fresh world into a survival run of `storyId`: the rival leaves and the first wave enters. */
export function initSurvival(world: World, storyId: string): void {
  const story = STORIES.find((o) => o.id === storyId);
  if (!story) throw new Error(`Unknown survival story: ${storyId}`);
  world.fighters = world.fighters.slice(0, 1);
  world.survival = {
    storyId,
    wave: 0,
    waves: buildWaves(story).length,
    label: "",
    queue: [],
    rest: 0,
    spawnT: 0,
    gate: 0,
    spawned: 0,
    kills: 0,
    left: 0,
    done: false,
  };
  startWave(world, 0);
}

/** Feeds the waves. Call before `step`. */
export function stepSurvival(world: World, dt: number): void {
  const s = world.survival;
  if (!s || s.done || world.phase !== "fight") return;
  const alive = foes(world).length;
  if (s.queue.length > 0 && alive < MAX_ALIVE) {
    s.spawnT -= dt;
    if (s.spawnT <= 0) {
      s.spawnT = SPAWN_GAP;
      spawnNext(world);
    }
  }
  const now = foes(world).length;
  s.kills = s.spawned - now;
  s.left = now + s.queue.length;
  if (s.left > 0) return;
  if (s.wave >= s.waves - 1) {
    s.done = true;
    endRound(world, 0);
    return;
  }
  s.rest -= dt;
  if (s.rest <= 0) startWave(world, s.wave + 1);
}
