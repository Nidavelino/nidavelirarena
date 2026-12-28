import { buildWaves, ROLE_STYLE, STORIES, type EnemyRole, type SurvivalEnemy } from "../../data/survivalStories";
import type { Tuning } from "./ai";
import type { AbilityDef, CharacterDef, Fighter, World } from "./types";
import {
  addStatus,
  after,
  emit,
  endRound,
  explode,
  face,
  heal,
  setAnim,
  spawnFighter,
  spawnProjectile,
  startDash,
} from "./world";

// --- Desbloqueio único por história (salvo no navegador) ---
const CLEARED_KEY = "aurin_survival_cleared";

export function loadClearedStories(): string[] {
  try {
    const raw = localStorage.getItem(CLEARED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function isStoryCleared(storyId: string): boolean {
  return loadClearedStories().includes(storyId);
}

/** Marca uma história como concluída. Retorna true APENAS na primeira vez. */
export function markStoryCleared(storyId: string): boolean {
  const list = loadClearedStories();
  if (list.includes(storyId)) return false;
  try {
    localStorage.setItem(CLEARED_KEY, JSON.stringify([...list, storyId]));
  } catch {
    // ignora se o storage estiver bloqueado
  }
  return true;
}

/** Retorna os dados de desbloqueio se esta for a 1ª vez que o jogador venceu a história. */
export function getSurvivalUnlock(world: World): { storyId: string; reward?: string } | null {
  const s = world.survival;
  const player = world.fighters[0];
  if (!s || !player || player.vars["survivalFirstClear"] !== 1) return null;
  const story = STORIES.find((o) => o.id === s.storyId);
  return {
    storyId: s.storyId,
    ...(story?.reward ? { reward: story.reward } : {}),
  };
}

// Survival feel.
export const MAX_ALIVE = 4;
export const SPAWN_GAP = 0.7;
export const WAVE_REST = 3;
export const WAVE_HEAL = 0.25;
const GATES: readonly (readonly [number, number])[] = [
  [0, 17],
  [17, 0],
  [0, -17],
  [-17, 0],
];

export const SURVIVAL_TUNING: Tuning = { react: 0.45, skill: 0.5, attack: 0.65, retreat: 0 };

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
        for (let i = 0; i < count; i++) {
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
        }
      });
    },
  };
}

/** Arremesso de bloco de gelo do Yeti Ancestral (lento/congelante). */
function iceBlock(dmg: number): AbilityDef {
  return {
    id: "yeti-ice-block",
    name: "Bloco de Gelo",
    description: "Arremessa um bloco de gelo pesado que desacelera o alvo.",
    icon: "crosshair",
    cooldown: 6,
    ai: { type: "ranged", range: 18, minRange: 4 },
    cast(world, f) {
      face(world, f, 26);
      setAnim(f, "throw", 0.55);
      f.busy = 0.55;
      after(world, f, 0.3, () => {
        spawnProjectile(world, f, {
          kind: "icespike",
          speed: 18,
          radius: 0.95,
          damage: dmg,
          kb: 7,
          life: 1.5,
          color: 0x7fd4ff,
          onHit: (_w, _p, target) => {
            addStatus(target, { kind: "chill", label: "Gelado", color: "#7fd4ff", t: 2.5, speed: 0.55 });
          },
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

function enemySlug(name: string):const isBleeding = (f: Fighter) => f.statuses.some((s) => s.kind === "bleed");

function bleed(target: Fighter, dps: number, t: number, srcId: number) {
  addStatus(target, { kind: "bleed", label: "Sangramento", color: "#dc2626", t, dps, acc: 0, srcId });
}

function sonicWave(dmg: number, color = 0xc9a25a): AbilityDef {
  return {
    id: "owl-sonic",
    name: "Onda Sônica",
    description: "Dispara uma onda sônica de longe.",
    icon: "waves",
    cooldown: 4.5,
    ai: { type: "ranged", range: 22, minRange: 4 },
    cast(world, f) {
      face(world, f, 28);
      setAnim(f, "cast", 0.5);
      f.busy = 0.45;
      after(world, f, 0.25, () => {
        spawnProjectile(world, f, {
          kind: "shadoworb",
          speed: 22,
          radius: 0.75,
          damage: dmg,
          kb: 4,
          life: 1.5,
          color,
        });
      });
    },
  };
}

function cultKnifeDash(dmg: number): AbilityDef {
  return {
    id: "cultist-knife-dash",
    name: "Investida com Faca",
    description: "Avança; causa dano extra em quem estiver sangrando.",
    icon: "dash",
    cooldown: 4.5,
    ai: { type: "dash", range: 9, minRange: 2.5 },
    cast(world, f) {
      face(world, f, 14);
      setAnim(f, "dash", 0.32);
      startDash(f, {
        speed: 23,
        time: 0.32,
        damage: dmg,
        kb: 2,
        radius: 1.3,
        onHit: (_w, target) => {
          if (isBleeding(target)) {
            bleed(target, 3, 2, f.id);
          } else {
            bleed(target, 1.5, 2.5, f.id);
          }
        },
      });
    },
  };
}

function haruspexHook(dmg: number): AbilityDef {
  return {
    id: "haruspex-hook",
    name: "Gancho",
    description: "Puxa o alvo até o Haruspex e causa sangramento intenso.",
    icon: "crosshair",
    cooldown: 6.5,
    ai: { type: "ranged", range: 16, minRange: 3.5 },
    cast(world, f) {
      face(world, f, 20);
      setAnim(f, "throw", 0.5);
      f.busy = 0.45;
      after(world, f, 0.22, () => {
        spawnProjectile(world, f, {
          kind: "arrow",
          speed: 30,
          radius: 0.6,
          damage: dmg,
          kb: -12, // puxa na direção do Haruspex
          life: 0.9,
          color: 0xdc2626,
          onHit: (_w, _p, target) => bleed(target, 4, 4, f.id),
        });
      });
    },
  };
}

function haruspexSummonOwl(): AbilityDef {
  return {
    id: "haruspex-summon",
    name: "Invocar Coruja",
    description: "Invoca uma Coruja Carniceira para lutar.",
    icon: "fish",
    cooldown: 11,
    ai: { type: "zone", range: 30 },
    cast(world, f) {
      setAnim(f, "cast", 0.8);
      f.busy = 0.75;
      const sx = f.x + Math.sin(f.yaw) * 2.2;
      const sz = f.z + Math.cos(f.yaw) * 2.2;
      const owl = enemyDef({ name: "Coruja Carniceira", role: "basico" }, 0.7, "campanario-das-corujas", "leste");
      const spawned = spawnFighter(world, owl, f.team, sx, sz, f.yaw, { life: 12, allowed: [0, 1] });
      spawned.vars["surv"] = 1;
      emit(world, { type: "burst", x: sx, y: 0.8, z: sz, radius: 2, color: 0xc9a25a, kind: "ring" });
    },
  };
}

function owlDive(dmg: number, radius: number): AbilityDef {
  return {
    id: "carniphagous-dive",
    name: "Queda Devoradora",
    description: "Some de vista e cai na arena causando grande dano.",
    icon: "burst",
    cooldown: 9,
    ai: { type: "melee", range: 16 },
    cast(world, f) {
      const target = world.fighters[0];
      if (!target) return;
      const tx = target.x;
      const tz = target.z;
      setAnim(f, "jump", 0.85);
      f.busy = 0.9;
      f.y = 8; // sobe e some de vista por um instante
      emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius, color: 0xdc2626, kind: "ring" });
      after(world, f, 0.75, () => {
        f.x = tx;
        f.z = tz;
        f.y = 0;
        explode(world, f, f.team, tx, tz, { radius, damage: dmg, kb: 10, kbUp: 6, color: 0xdc2626 });
      });
    },
  };
} string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const CUSTOM_IDS = new Set([
  // Norte: Círculo do Delírio
  "lobos-da-neve",
  "bandidos-da-montanha",
  "druida-da-nevasca",
  "cacador-espectral",
  "yeti-ancestral",
  // Leste: Campanário das Corujas
  "cultista-de-mascara-de-coruja",
  "coruja-carniceira",
  "carrasco-de-plumas",
  "pregador-do-sino",
  "o-vigia-do-campanario",
]);

/** The fighter that stands for one enemy of a story, at the strength of its wave. */
export function enemyDef(enemy: SurvivalEnemy, power: number, storyId: string, region: string): CharacterDef {
  const style = ROLE_STYLE[enemy.role] ?? ROLE_STYLE.basico;
  const st = ROLE_STATS[enemy.role] ?? ROLE_STATS.basico;
  const color = parseInt(style.color.slice(1), 16);
  const kind = SHOT[region] ?? "arrow";
  const d = (n: number) => Math.round(n * power * 10) / 10;
  const isBleeding = (f: Fighter) => f.statuses.some((s) => s.kind === "bleed");

function bleed(target: Fighter, dps: number, t: number, srcId: number) {
  addStatus(target, { kind: "bleed", label: "Sangramento", color: "#dc2626", t, dps, acc: 0, srcId });
}

function sonicWave(dmg: number, color = 0xc9a25a): AbilityDef {
  return {
    id: "owl-sonic",
    name: "Onda Sônica",
    description: "Dispara uma onda sônica de longe.",
    icon: "waves",
    cooldown: 4.5,
    ai: { type: "ranged", range: 22, minRange: 4 },
    cast(world, f) {
      face(world, f, 28);
      setAnim(f, "cast", 0.5);
      f.busy = 0.45;
      after(world, f, 0.25, () => {
        spawnProjectile(world, f, {
          kind: "shadoworb",
          speed: 22,
          radius: 0.75,
          damage: dmg,
          kb: 4,
          life: 1.5,
          color,
        });
      });
    },
  };
}

function cultKnifeDash(dmg: number): AbilityDef {
  return {
    id: "cultist-knife-dash",
    name: "Investida com Faca",
    description: "Avança; causa dano extra em quem estiver sangrando.",
    icon: "dash",
    cooldown: 4.5,
    ai: { type: "dash", range: 9, minRange: 2.5 },
    cast(world, f) {
      face(world, f, 14);
      setAnim(f, "dash", 0.32);
      startDash(f, {
        speed: 23,
        time: 0.32,
        damage: dmg,
        kb: 2,
        radius: 1.3,
        onHit: (_w, target) => {
          if (isBleeding(target)) {
            bleed(target, 3, 2, f.id);
          } else {
            bleed(target, 1.5, 2.5, f.id);
          }
        },
      });
    },
  };
}

function haruspexHook(dmg: number): AbilityDef {
  return {
    id: "haruspex-hook",
    name: "Gancho",
    description: "Puxa o alvo até o Haruspex e causa sangramento intenso.",
    icon: "crosshair",
    cooldown: 6.5,
    ai: { type: "ranged", range: 16, minRange: 3.5 },
    cast(world, f) {
      face(world, f, 20);
      setAnim(f, "throw", 0.5);
      f.busy = 0.45;
      after(world, f, 0.22, () => {
        spawnProjectile(world, f, {
          kind: "arrow",
          speed: 30,
          radius: 0.6,
          damage: dmg,
          kb: -12, // puxa na direção do Haruspex
          life: 0.9,
          color: 0xdc2626,
          onHit: (_w, _p, target) => bleed(target, 4, 4, f.id),
        });
      });
    },
  };
}

function haruspexSummonOwl(): AbilityDef {
  return {
    id: "haruspex-summon",
    name: "Invocar Coruja",
    description: "Invoca uma Coruja Carniceira para lutar.",
    icon: "fish",
    cooldown: 11,
    ai: { type: "zone", range: 30 },
    cast(world, f) {
      setAnim(f, "cast", 0.8);
      f.busy = 0.75;
      const sx = f.x + Math.sin(f.yaw) * 2.2;
      const sz = f.z + Math.cos(f.yaw) * 2.2;
      const owl = enemyDef({ name: "Coruja Carniceira", role: "basico" }, 0.7, "campanario-das-corujas", "leste");
      const spawned = spawnFighter(world, owl, f.team, sx, sz, f.yaw, { life: 12, allowed: [0, 1] });
      spawned.vars["surv"] = 1;
      emit(world, { type: "burst", x: sx, y: 0.8, z: sz, radius: 2, color: 0xc9a25a, kind: "ring" });
    },
  };
}

function owlDive(dmg: number, radius: number): AbilityDef {
  return {
    id: "carniphagous-dive",
    name: "Queda Devoradora",
    description: "Some de vista e cai na arena causando grande dano.",
    icon: "burst",
    cooldown: 9,
    ai: { type: "melee", range: 16 },
    cast(world, f) {
      const target = world.fighters[0];
      if (!target) return;
      const tx = target.x;
      const tz = target.z;
      setAnim(f, "jump", 0.85);
      f.busy = 0.9;
      f.y = 8; // sobe e some de vista por um instante
      emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius, color: 0xdc2626, kind: "ring" });
      after(world, f, 0.75, () => {
        f.x = tx;
        f.z = tz;
        f.y = 0;
        explode(world, f, f.team, tx, tz, { radius, damage: dmg, kb: 10, kbUp: 6, color: 0xdc2626 });
      });
    },
  };
}
  const slug = enemySlug(enemy.name);
  const isBleeding = (f: Fighter) => f.statuses.some((s) => s.kind === "bleed");

function bleed(target: Fighter, dps: number, t: number, srcId: number) {
  addStatus(target, { kind: "bleed", label: "Sangramento", color: "#dc2626", t, dps, acc: 0, srcId });
}

function sonicWave(dmg: number, color = 0xc9a25a): AbilityDef {
  return {
    id: "owl-sonic",
    name: "Onda Sônica",
    description: "Dispara uma onda sônica de longe.",
    icon: "waves",
    cooldown: 4.5,
    ai: { type: "ranged", range: 22, minRange: 4 },
    cast(world, f) {
      face(world, f, 28);
      setAnim(f, "cast", 0.5);
      f.busy = 0.45;
      after(world, f, 0.25, () => {
        spawnProjectile(world, f, {
          kind: "shadoworb",
          speed: 22,
          radius: 0.75,
          damage: dmg,
          kb: 4,
          life: 1.5,
          color,
        });
      });
    },
  };
}

function cultKnifeDash(dmg: number): AbilityDef {
  return {
    id: "cultist-knife-dash",
    name: "Investida com Faca",
    description: "Avança; causa dano extra em quem estiver sangrando.",
    icon: "dash",
    cooldown: 4.5,
    ai: { type: "dash", range: 9, minRange: 2.5 },
    cast(world, f) {
      face(world, f, 14);
      setAnim(f, "dash", 0.32);
      startDash(f, {
        speed: 23,
        time: 0.32,
        damage: dmg,
        kb: 2,
        radius: 1.3,
        onHit: (_w, target) => {
          if (isBleeding(target)) {
            bleed(target, 3, 2, f.id);
          } else {
            bleed(target, 1.5, 2.5, f.id);
          }
        },
      });
    },
  };
}

function haruspexHook(dmg: number): AbilityDef {
  return {
    id: "haruspex-hook",
    name: "Gancho",
    description: "Puxa o alvo até o Haruspex e causa sangramento intenso.",
    icon: "crosshair",
    cooldown: 6.5,
    ai: { type: "ranged", range: 16, minRange: 3.5 },
    cast(world, f) {
      face(world, f, 20);
      setAnim(f, "throw", 0.5);
      f.busy = 0.45;
      after(world, f, 0.22, () => {
        spawnProjectile(world, f, {
          kind: "arrow",
          speed: 30,
          radius: 0.6,
          damage: dmg,
          kb: -12, // puxa na direção do Haruspex
          life: 0.9,
          color: 0xdc2626,
          onHit: (_w, _p, target) => bleed(target, 4, 4, f.id),
        });
      });
    },
  };
}

function haruspexSummonOwl(): AbilityDef {
  return {
    id: "haruspex-summon",
    name: "Invocar Coruja",
    description: "Invoca uma Coruja Carniceira para lutar.",
    icon: "fish",
    cooldown: 11,
    ai: { type: "zone", range: 30 },
    cast(world, f) {
      setAnim(f, "cast", 0.8);
      f.busy = 0.75;
      const sx = f.x + Math.sin(f.yaw) * 2.2;
      const sz = f.z + Math.cos(f.yaw) * 2.2;
      const owl = enemyDef({ name: "Coruja Carniceira", role: "basico" }, 0.7, "campanario-das-corujas", "leste");
      const spawned = spawnFighter(world, owl, f.team, sx, sz, f.yaw, { life: 12, allowed: [0, 1] });
      spawned.vars["surv"] = 1;
      emit(world, { type: "burst", x: sx, y: 0.8, z: sz, radius: 2, color: 0xc9a25a, kind: "ring" });
    },
  };
}

function owlDive(dmg: number, radius: number): AbilityDef {
  return {
    id: "carniphagous-dive",
    name: "Queda Devoradora",
    description: "Some de vista e cai na arena causando grande dano.",
    icon: "burst",
    cooldown: 9,
    ai: { type: "melee", range: 16 },
    cast(world, f) {
      const target = world.fighters[0];
      if (!target) return;
      const tx = target.x;
      const tz = target.z;
      setAnim(f, "jump", 0.85);
      f.busy = 0.9;
      f.y = 8; // sobe e some de vista por um instante
      emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius, color: 0xdc2626, kind: "ring" });
      after(world, f, 0.75, () => {
        f.x = tx;
        f.z = tz;
        f.y = 0;
        explode(world, f, f.team, tx, tz, { radius, damage: dmg, kb: 10, kbUp: 6, color: 0xdc2626 });
      });
    },
  };
}
  const isBleeding = (f: Fighter) => f.statuses.some((s) => s.kind === "bleed");

function bleed(target: Fighter, dps: number, t: number, srcId: number) {
  addStatus(target, { kind: "bleed", label: "Sangramento", color: "#dc2626", t, dps, acc: 0, srcId });
}

function sonicWave(dmg: number, color = 0xc9a25a): AbilityDef {
  return {
    id: "owl-sonic",
    name: "Onda Sônica",
    description: "Dispara uma onda sônica de longe.",
    icon: "waves",
    cooldown: 4.5,
    ai: { type: "ranged", range: 22, minRange: 4 },
    cast(world, f) {
      face(world, f, 28);
      setAnim(f, "cast", 0.5);
      f.busy = 0.45;
      after(world, f, 0.25, () => {
        spawnProjectile(world, f, {
          kind: "shadoworb",
          speed: 22,
          radius: 0.75,
          damage: dmg,
          kb: 4,
          life: 1.5,
          color,
        });
      });
    },
  };
}

function cultKnifeDash(dmg: number): AbilityDef {
  return {
    id: "cultist-knife-dash",
    name: "Investida com Faca",
    description: "Avança; causa dano extra em quem estiver sangrando.",
    icon: "dash",
    cooldown: 4.5,
    ai: { type: "dash", range: 9, minRange: 2.5 },
    cast(world, f) {
      face(world, f, 14);
      setAnim(f, "dash", 0.32);
      startDash(f, {
        speed: 23,
        time: 0.32,
        damage: dmg,
        kb: 2,
        radius: 1.3,
        onHit: (_w, target) => {
          if (isBleeding(target)) {
            bleed(target, 3, 2, f.id);
          } else {
            bleed(target, 1.5, 2.5, f.id);
          }
        },
      });
    },
  };
}

function haruspexHook(dmg: number): AbilityDef {
  return {
    id: "haruspex-hook",
    name: "Gancho",
    description: "Puxa o alvo até o Haruspex e causa sangramento intenso.",
    icon: "crosshair",
    cooldown: 6.5,
    ai: { type: "ranged", range: 16, minRange: 3.5 },
    cast(world, f) {
      face(world, f, 20);
      setAnim(f, "throw", 0.5);
      f.busy = 0.45;
      after(world, f, 0.22, () => {
        spawnProjectile(world, f, {
          kind: "arrow",
          speed: 30,
          radius: 0.6,
          damage: dmg,
          kb: -12, // puxa na direção do Haruspex
          life: 0.9,
          color: 0xdc2626,
          onHit: (_w, _p, target) => bleed(target, 4, 4, f.id),
        });
      });
    },
  };
}

function haruspexSummonOwl(): AbilityDef {
  return {
    id: "haruspex-summon",
    name: "Invocar Coruja",
    description: "Invoca uma Coruja Carniceira para lutar.",
    icon: "fish",
    cooldown: 11,
    ai: { type: "zone", range: 30 },
    cast(world, f) {
      setAnim(f, "cast", 0.8);
      f.busy = 0.75;
      const sx = f.x + Math.sin(f.yaw) * 2.2;
      const sz = f.z + Math.cos(f.yaw) * 2.2;
      const owl = enemyDef({ name: "Coruja Carniceira", role: "basico" }, 0.7, "campanario-das-corujas", "leste");
      const spawned = spawnFighter(world, owl, f.team, sx, sz, f.yaw, { life: 12, allowed: [0, 1] });
      spawned.vars["surv"] = 1;
      emit(world, { type: "burst", x: sx, y: 0.8, z: sz, radius: 2, color: 0xc9a25a, kind: "ring" });
    },
  };
}

function owlDive(dmg: number, radius: number): AbilityDef {
  return {
    id: "carniphagous-dive",
    name: "Queda Devoradora",
    description: "Some de vista e cai na arena causando grande dano.",
    icon: "burst",
    cooldown: 9,
    ai: { type: "melee", range: 16 },
    cast(world, f) {
      const target = world.fighters[0];
      if (!target) return;
      const tx = target.x;
      const tz = target.z;
      setAnim(f, "jump", 0.85);
      f.busy = 0.9;
      f.y = 8; // sobe e some de vista por um instante
      emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius, color: 0xdc2626, kind: "ring" });
      after(world, f, 0.75, () => {
        f.x = tx;
        f.z = tz;
        f.y = 0;
        explode(world, f, f.team, tx, tz, { radius, damage: dmg, kb: 10, kbUp: 6, color: 0xdc2626 });
      });
    },
  };
}

  let skills: AbilityDef[] =
    enemy.role === "atirador"
      ? [shot(kind, d(6), color, 1)]
      : enemy.role === "suporte"
        ? [mend(d(10))]
        : enemy.role === "assassino"
          ? [lunge(d(7))]
          : enemy.role === "tanque"
            ? [slam(d(10), 4.5, color), lunge(d(9)), shot(kind, d(7), color, 1), slam(d(8), 3.2, color)]
            : enemy.role === "chefe"
              ? [slam(d(14), 5.5, color), shot(kind, d(8), color, 3), lunge(d(12))]
              : [];

  // Ataques exclusivos das criaturas do Círculo do Delírio
  if (storyId === "circulo-do-delirio") {
    if (slug === "lobos-da-neve") {
      skills = [lunge(d(5))];
    } else if (slug === "bandidos-da-montanha") {
      skills = [shot("arrow", d(4), 0x7fd4ff, 1)];
    } else if (slug === "druida-da-nevasca") {
      skills = [mend(d(12)), slam(d(5), 4.5, 0x7fd4ff)];
    } else if (slug === "cacador-espectral") {
      skills = [shot("icespike", d(7), 0x7fd4ff, 2)];
    } else if (slug === "yeti-ancestral") {
      skills = [slam(d(12), 5.0, 0xbfe6f5), lunge(d(10)), iceBlock(d(9)), slam(d(8), 3.5, 0x7fd4ff)];
    } else if (enemy.role === "chefe") {
      skills = [shot("icespike", d(8), 0x7fd4ff, 5), slam(d(15), 6.2, 0x7fd4ff), lunge(d(13))];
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
    ...(slug === "yeti-ancestral"
      ? {
          defense: {
            kind: "block" as const,
            name: "Braços de Gelo",
            description: "Bloqueia ataques e gela quem encostar nele.",
            anim: "guard",
            color: 0x7fd4ff,
          },
        }
      : {}),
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
    abilities: [skills[0] ?? none, skills[1] ?? none, skills[2] ?? none, skills[3] ?? none, none],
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
  if (player && Math.hypot(gate[0] - player.x, gate[1] - player.z) < 9) {
    gate = GATES[s.gate % GATES.length] ?? gate;
    s.gate += 1;
  }
  const f = spawnFighter(world, next, 1, gate[0], gate[1], Math.atan2(-gate[0], -gate[1]), {
    life: 1e9,
    allowed: [0, 1, 2, 3],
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

  // Se o Yeti estiver bloqueando, quem encostar nele fica gelado
  const player = world.fighters[0];
  if (player && !player.dead) {
    for (const f of foes(world)) {
      if (f.def.id !== "surv-yeti-ancestral" || f.anim.name !== "guard") continue;
      if (Math.hypot(player.x - f.x, player.z - f.z) <= 2.8) {
        addStatus(player, { kind: "chill", label: "Gelado", color: "#7fd4ff", t: 1.5, speed: 0.55 });
      }
    }
  }

  const now = foes(world).length;
  s.kills = s.spawned - now;
  s.left = now + s.queue.length;
  if (s.left > 0) return;
  if (s.wave >= s.waves - 1) {
    s.done = true;
    const firstTime = markStoryCleared(s.storyId);
    if (player && firstTime) {
      player.vars["survivalFirstClear"] = 1;
      emit(world, { type: "text", fighterId: player.id, text: "NOVO PERSONAGEM!", color: "#fde047" });
    }
    endRound(world, 0);
    return;
  }
  s.rest -= dt;
  if (s.rest <= 0) startWave(world, s.wave + 1);
}
