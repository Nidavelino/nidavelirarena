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
  melee,
  setAnim,
  spawnFighter,
  spawnProjectile,
  startDash,
  slow,
  stun,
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

// --- Configurações gerais do Survival ---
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

// --- Helpers de habilidades ---
const isBleeding = (f: Fighter) => f.statuses.some((s) => s.kind === "bleed");

function bleed(target: Fighter, dps: number, t: number, srcId: number) {
  addStatus(target, { kind: "bleed", label: "Sangramento", color: "#dc2626", t, dps, acc: 0, srcId });
}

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
    cooldown: 4.5,
    ai: { type: "dash", range: 10, minRange: 3 },
    cast(world, f) {
      face(world, f, 14);
      setAnim(f, "dash", 0.3);
      startDash(f, { speed: 25, time: 0.3, damage: dmg, kb: 3, radius: 1.3 });
    },
  };
}

function slam(dmg: number, radius: number, color: number): AbilityDef {
  return {
    id: "surv-slam",
    name: "Impacto",
    description: "Golpeia o chão em volta.",
    icon: "burst",
    cooldown: 6.5,
    ai: { type: "melee", range: radius * 0.85 },
    cast(world, f) {
      setAnim(f, "slash", 0.9);
      f.busy = 0.9;
      emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius, color, kind: "ring" });
      after(world, f, 0.7, () => explode(world, f, f.team, f.x, f.z, { radius, damage: dmg, kb: 8, kbUp: 5, color }));
    },
  };
}

/** Onda sônica mais rápida (usada pela Harpia e pelo Dragão-Coruja). */
function sonicWave(dmg: number, color = 0xc9a25a): AbilityDef {
  return {
    id: "owl-sonic",
    name: "Onda Sônica",
    description: "Dispara uma onda sônica rápida de longe.",
    icon: "waves",
    cooldown: 3.4,
    ai: { type: "ranged", range: 24, minRange: 4 },
    cast(world, f) {
      face(world, f, 28);
      setAnim(f, "cast", 0.45);
      f.busy = 0.4;
      after(world, f, 0.2, () => {
        spawnProjectile(world, f, {
          kind: "shadoworb",
          speed: 34,
          radius: 0.8,
          damage: dmg,
          kb: 4,
          life: 1.2,
          color,
          onHit: (_w, _p, target) => { if (f.vars["mortalhaPhase"] === 2) bleed(target, 3.5, 3.5, f.id); },
        });
      });
    },
  };
}

function cultKnifeDash(dmg: number): AbilityDef {
  return {
    id: "cultist-knife-dash",
    name: "Investida com Faca",
    description: "Avança; causa mais sangramento em quem estiver sangrando.",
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
      });
      after(world, f, 0.25, () => {
        melee(world, f, {
          range: 2.2,
          arc: 1.4,
          damage: 0,
          kb: 0,
          onHit: (target) => {
            if (isBleeding(target)) {
              bleed(target, 3, 2, f.id);
            } else {
              bleed(target, 1.5, 2.5, f.id);
            }
          },
        });
      });
    },
  };
}

function carrascoSpin(dmg: number): AbilityDef {
  return {
    id: "carrasco-spin", name: "Giro das Duas Facas",
    description: "Gira violentamente e corta ao redor com as duas facas.",
    icon: "burst", cooldown: 6.2, ai: { type: "melee", range: 4.2 },
    cast(world, f) {
      face(world, f, 16); setAnim(f, "spin", 0.92); f.busy = 0.92;
      emit(world, { type: "burst", x: f.x, y: 0.8, z: f.z, radius: 2.8, color: 0x8f0d16, kind: "ring" });
      for (let i = 0; i < 2; i++) after(world, f, 0.28 + i * 0.3, () => {
        f.yaw += Math.PI * 0.72;
        melee(world, f, { range: 4.1, arc: Math.PI, damage: dmg * 0.48, kb: 2.2, color: 0x8f0d16 });
      });
    },
  };
}

function carrascoDoubleRush(dmg: number): AbilityDef {
  return {
    id: "carrasco-double-rush", name: "Duas Investidas",
    description: "Salta duas vezes em sequência, cortando e causando sangramento a cada impacto.",
    icon: "dash", cooldown: 8.2, ai: { type: "dash", range: 16, minRange: 3 },
    cast(world, f) {
      face(world, f, 18); f.busy = 0.98; setAnim(f, "dash", 0.3);
      startDash(f, { speed: 27, time: 0.26, damage: dmg * 0.58, kb: 3, radius: 1.35 });
      after(world, f, 0.28, () => melee(world, f, {
        range: 2.6, arc: 1.45, damage: 0, kb: 0,
        onHit: (target) => bleed(target, 2.5, 3.2, f.id),
      }));
      after(world, f, 0.43, () => {
        face(world, f, 18); setAnim(f, "dash", 0.3);
        startDash(f, { speed: 29, time: 0.28, damage: dmg * 0.68, kb: 4, radius: 1.4 });
      });
      after(world, f, 0.73, () => melee(world, f, {
        range: 2.8, arc: 1.5, damage: 0, kb: 0,
        onHit: (target) => bleed(target, 3.2, 3.6, f.id),
      }));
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
          kb: -12,
          life: 0.9,
          color: 0xdc2626,
          onHit: (_w, _p, target) => { bleed(target, 4, 4, f.id); stun(target, 0.75, "Puxado pelo Gancho", "#dc2626"); },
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

/** Queda Devoradora com alcance limitado e área marcada no chão antes do impacto. */
function owlDive(dmg: number, radius: number): AbilityDef {
  return {
    id: "carniphagous-dive",
    name: "Queda Devoradora",
    description: "Marca uma área no chão e cai nela causando grande dano.",
    icon: "burst",
    cooldown: 10,
    ai: { type: "melee", range: 14 },
    cast(world, f) {
      const target = world.fighters[0];
      if (!target) return;

      const maxJump = 14;
      const dx = target.x - f.x;
      const dz = target.z - f.z;
      const dist = Math.hypot(dx, dz);
      const scale = dist > maxJump ? maxJump / dist : 1;

      const tx = f.x + dx * scale;
      const tz = f.z + dz * scale;

      setAnim(f, "jump", 1.35);
      f.busy = 1.45;
      f.y = 9;

      emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius, color: 0xdc2626, kind: "ring" });
      after(world, f, 0.55, () => {
        emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius: radius * 0.92, color: 0xff6a1a, kind: "ring" });
      });
      after(world, f, 1.0, () => {
        emit(world, { type: "burst", x: tx, y: 0.2, z: tz, radius: radius * 0.6, color: 0xfef08a, kind: "ring" });
      });
      after(world, f, 1.35, () => {
        f.x = tx;
        f.z = tz;
        f.y = 0;
        explode(world, f, f.team, tx, tz, { radius, damage: dmg * (f.vars["mortalhaPhase"] === 2 ? 1.35 : 1), kb: 10, kbUp: 6, color: 0xdc2626 });
        if (f.vars["mortalhaPhase"] === 2) for (const target of world.fighters) if (target.team !== f.team && !target.dead && Math.hypot(target.x-tx,target.z-tz) <= radius) bleed(target, 4, 4, f.id);
      });
    },
  };
}

/** Ultimate do Dragão-Coruja: 1x abaixo de 50% de vida. Dois olhos vermelhos + onda de corujas + queda de 60 de dano. */
function owlUltimate(dmg: number, radius: number): AbilityDef {
  return {
    id: "carniphagous-ult",
    name: "Noite das Corujas",
    description: "Voa para fora da tela, invoca Corujas Carniceiras e cai causando 60 de dano em área enorme.",
    icon: "ult",
    cooldown: 999,
    ai: { type: "zone", range: 30 },
    cast(world, f) {
      if (f.vars["owlUltUsed"] === 1 || f.hp > f.maxHp * 0.5) return;
      f.vars["owlUltUsed"] = 1;
      f.vars["owlUltPhase"] = 1;
      f.vars["owlUltTimer"] = 0;
      f.vars["owlUltWarned"] = 0;
      f.vars["owlUltDmg"] = dmg;
      f.vars["owlUltRadius"] = radius;

      setAnim(f, "vanish", 99);
      f.busy = 99;
      f.rootT = 99;
      f.y = 30;

      // Dois olhos vermelho vivo no lugar do texto
      const player = world.fighters[0];
      emit(world, { type: "text", fighterId: player ? player.id : f.id, text: "🔴   🔴", color: "#ff003c" });

      // Invoca 3 Corujas Carniceiras espalhadas na arena
      const spots: [number, number][] = [
        [f.x + 8, f.z + 4],
        [f.x - 8, f.z + 4],
        [f.x, f.z - 8],
      ];
      for (const [sx, sz] of spots) {
        const owlDef = enemyDef({ name: "Coruja Carniceira", role: "basico" }, 0.9, "campanario-das-corujas", "leste");
        const owl = spawnFighter(world, owlDef, f.team, sx, sz, Math.atan2(-sx, -sz), {
          life: 1e9,
          allowed: [0, 1],
        });
        owl.vars["surv"] = 1;
        owl.vars["ultMinion"] = 1;
        emit(world, { type: "burst", x: sx, y: 0.6, z: sz, radius: 2.2, color: 0xff003c, kind: "ring" });
      }
    },
  };
}
function leadBullet(dmg: number): AbilityDef {
  return {
    id: "lead-bullet",
    name: "Tiro Pesado ZK58",
    description: "Dispara um projétil pesado que causa dano extra e lentidão por 1,8s.",
    icon: "crosshair",
    cooldown: 5.2,
    ai: { type: "ranged", range: 25, minRange: 7 },
    cast(world, f) {
      face(world, f, 35);
      setAnim(f, "shoot", 0.62);
      f.busy = 0.56;
      after(world, f, 0.38, () => spawnProjectile(world, f, {
        kind: "arrow", speed: 21, radius: 0.55, damage: dmg, kb: 5, life: 2,
        color: 0xff1744,
        onHit: (_w, _p, target) => slow(target, 1.8, 0.52),
      }));
    },
  };
}

function screamShred(dmg: number): AbilityDef {
  return {
    id: "scream-shred",
    name: "Grito de Carne Rasgada",
    description: "Um cone frontal de fogo e sangue que causa sangramento.",
    icon: "waves",
    cooldown: 7,
    ai: { type: "melee", range: 7 },
    cast(world, f) {
      face(world, f, 14);
      setAnim(f, "heavy", 0.8);
      f.busy = 0.72;
      emit(world, { type: "burst", x: f.x + Math.sin(f.yaw) * 3, y: 1, z: f.z + Math.cos(f.yaw) * 3, radius: 4.8, color: 0xff1744, kind: "blast" });
      after(world, f, 0.28, () => melee(world, f, {
        range: 7, arc: 1.05, damage: dmg, kb: 5, color: 0xff1744,
        onHit: (target) => bleed(target, 3, 3.5, f.id),
      }));
    },
  };
}

function sniper99(dmg: number): AbilityDef {
  return {
    id: "99mg-custom",
    name: "99MG Custom",
    description: "Tiro preciso que deixa o alvo vulnerável.",
    icon: "crosshair",
    cooldown: 4.8,
    ai: { type: "ranged", range: 32, minRange: 10 },
    cast(world, f) {
      face(world, f, 40);
      setAnim(f, "shoot", 0.45);
      f.busy = 0.4;
      after(world, f, 0.18, () => spawnProjectile(world, f, {
        kind: "arrow", speed: 38, radius: 0.42, damage: dmg, kb: 3, life: 2.4,
        color: 0xff1744,
        onHit: (_w, _p, target) => addStatus(target, {
          kind: "vulnerable", label: "Vulnerável", color: "#ef4444", t: 3.5, resist: 1.3,
        }),
      }));
    },
  };
}

function thanatosShot(dmg: number): AbilityDef {
  return {
    id: "thanatos-shot",
    name: "Thanatos Shot",
    description: "Trava a mira por 1,35s e dispara uma bala colossal perfurante.",
    icon: "crosshair",
    cooldown: 10.0,
    ai: { type: "ranged", range: 38, minRange: 8 },
    cast(world, f) {
      face(world, f, 45);
      setAnim(f, "shoot", 1.5);
      f.busy = 1.42;
      emit(world, { type: "burst", x: f.x, y: 1.5, z: f.z, radius: 1.3, color: 0xff003c, kind: "ring" });
      after(world, f, 1.35, () => spawnProjectile(world, f, {
        kind: "icespike", speed: 34, radius: 0.9, damage: dmg, kb: 12, life: 2.8,
        pierce: true, color: 0xff003c,
      }));
    },
  };
}

function tacticalHop(dmg: number): AbilityDef {
  return {
    id: "tactical-hop",
    name: "Salto Tático",
    description: "Salta para trás e deixa uma nuvem de fumaça e sangue que desacelera.",
    icon: "dash",
    cooldown: 7.5,
    ai: { type: "dash", range: 13, minRange: 5 },
    cast(world, f) {
      const bx = f.x - Math.sin(f.yaw) * 4.5;
      const bz = f.z - Math.cos(f.yaw) * 4.5;
      f.x = bx; f.z = bz; f.y = 1.4;
      f.vy = 4;
      setAnim(f, "dash", 0.55);
      f.busy = 0.55;
      emit(world, { type: "burst", x: bx, y: 0.5, z: bz, radius: 3.2, color: 0x991b1b, kind: "blast" });
      for (const target of world.fighters) {
        if (target.team !== f.team && !target.dead && Math.hypot(target.x - bx, target.z - bz) <= 3.2) {
          slow(target, 2.2, 0.5);
          if (dmg > 0) bleed(target, 1.5, 2, f.id);
        }
      }
    },
  };
}

function shotgunCone(dmg: number, count = 6, spread = 0.48, cooldown = 7.2): AbilityDef {
  return {
    id: "shotgun-cone",
    name: "Disparo de Espingarda",
    description: "Dispara uma nuvem de projéteis em cone a curta distância.",
    icon: "crosshair",
    cooldown,
    ai: { type: "ranged", range: 9, minRange: 2 },
    cast(world, f) {
      face(world, f, 16);
      if (f.def.id === "surv-chefe-operacao-geada-vermelha") {
        f.vars["babaWeapon"] = 2;
        after(world, f, 1.05, () => {
          if (f.vars["babaWeapon"] === 2) f.vars["babaWeapon"] = 0;
        });
      }
      setAnim(f, "shoot", 0.62);
      f.busy = 0.58;
      after(world, f, 0.2, () => {
        for (let i = 0; i < count; i++) spawnProjectile(world, f, {
          kind: "arrow", angle: (i - (count - 1) / 2) * (spread / Math.max(1, count - 1)),
          speed: 24, radius: 0.42, damage: dmg, kb: 3, life: 0.85, color: 0x27272a,
        });
      });
    },
  };
}

/** Baba Yaga: espingarda de seis projéteis em cone. */
function babaShotgun(dmg: number): AbilityDef {
  const ability = shotgunCone(dmg, 6, 0.52, 7.5);
  return { ...ability, id: "baba-shotgun", name: "Baba Shotgun", description: "Dispara seis projéteis de alto dano em cone." };
}

function bulletRain(dmg: number): AbilityDef {
  return {
    id: "bullet-rain",
    name: "Chuva de Balas",
    description: "Varre a frente com uma rajada contínua de metralhadora.",
    icon: "crosshair",
    cooldown: 8.0,
    ai: { type: "ranged", range: 22, minRange: 4 },
    cast(world, f) {
      face(world, f, 30);
      setAnim(f, "shoot", 1.55);
      f.busy = 1.42;
      for (let i = 0; i < 7; i++) after(world, f, i * 0.22, () => spawnProjectile(world, f, {
        kind: "arrow", angle: (i - 3) * 0.075, speed: 22, radius: 0.34,
        damage: dmg / 2.5, kb: 1.5, life: 1.6, color: 0xff1744,
      }));
    },
  };
}

function quadRockets(dmg: number): AbilityDef {
  return {
    id: "quad-rockets",
    name: "Salva de Quatro Foguetes",
    description: "Marca quatro pontos no chão e dispara quatro foguetes explosivos.",
    icon: "burst",
    cooldown: 11.0,
    ai: { type: "ranged", range: 24, minRange: 5 },
    cast(world, f) {
      const target = face(world, f, 30);
      if (!target) return;
      const tx = target.x, tz = target.z;
      setAnim(f, "shoot", 2.0);
      f.busy = 1.9;
      for (let i = 0; i < 4; i++) {
        const ox = (i % 2 ? 1 : -1) * (1.5 + (i > 1 ? 1.1 : 0));
        const oz = (i > 1 ? 1 : -1) * 1.8;
        const x = tx + ox, z = tz + oz;
        emit(world, { type: "burst", x, y: 0.15, z, radius: 1.8, color: 0xff1744, kind: "ring" });
        after(world, f, 1.35 + i * 0.16, () => explode(world, f, f.team, x, z, {
          radius: 3.1, damage: dmg, kb: 9, kbUp: 4, color: 0xff1744,
        }));
      }
    },
  };
}

function fastGrenade(dmg: number): AbilityDef {
  return {
    id: "fast-grenade",
    name: "Granada de Impacto",
    description: "Lança uma granada que detona após 0,85s.",
    icon: "burst",
    cooldown: 8.0,
    ai: { type: "ranged", range: 18, minRange: 3 },
    cast(world, f) {
      face(world, f, 24);
      setAnim(f, "throw", 0.92);
      f.busy = 0.84;
      after(world, f, 0.85, () => {
        const tx = f.x + Math.sin(f.yaw) * 5;
        const tz = f.z + Math.cos(f.yaw) * 5;
        explode(world, f, f.team, tx, tz, { radius: 3.5, damage: dmg, kb: 8, kbUp: 3, color: 0xff1744 });
      });
    },
  };
}

function babaDash(dmg: number): AbilityDef {
  return {
    id: "baba-dash",
    name: "Dash da Baba Yaga",
    description: "Avança em um dash brutal de aproximação ou esquiva.",
    icon: "dash",
    cooldown: 8,
    ai: { type: "dash", range: 16, minRange: 3 },
    cast(world, f) {
      face(world, f, 30);
      f.vars["babaWeapon"] = 1;
      after(world, f, 0.58, () => {
        if (f.vars["babaWeapon"] === 1) f.vars["babaWeapon"] = 0;
      });
      setAnim(f, "dash", 0.42);
      startDash(f, { speed: 30, time: 0.42, damage: dmg, kb: 8, radius: 1.7 });
    },
  };
}

function babaCounter(dmg: number): AbilityDef {
  return {
    id: "baba-counter",
    name: "Sorriso Fatal",
    description: "Entra em guarda por 1,2s; se for atingida, explode sangue ao redor.",
    icon: "shield",
    cooldown: 9,
    ai: { type: "melee", range: 9 },
    cast(world, f) {
      setAnim(f, "guard", 1.2);
      f.busy = 1.2;
      addStatus(f, {
        kind: "baba-counter", label: "Sorriso Fatal", color: "#ff003c", t: 1.2, block: true, resist: 0,
        counter: (w, owner, _src) => {
          emit(w, { type: "burst", x: owner.x, y: 1, z: owner.z, radius: 5.5, color: 0xff003c, kind: "blast" });
          explode(w, owner, owner.team, owner.x, owner.z, { radius: 5.5, damage: dmg, kb: 12, kbUp: 5, color: 0xff003c });
        },
      });
    },
  };
}

function babaRifle(dmg: number): AbilityDef {
  return {
    id: "baba-rifle",
    name: "Rajada de Fuzil",
    description: "Saca o fuzil e dispara seis tiros em sequência.",
    icon: "crosshair",
    cooldown: 9.0,
    ai: { type: "ranged", range: 25, minRange: 5 },
    cast(world, f) {
      face(world, f, 34);
      f.vars["babaWeapon"] = 3;
      after(world, f, 1.35, () => {
        if (f.vars["babaWeapon"] === 3) f.vars["babaWeapon"] = 0;
      });
      setAnim(f, "shoot", 1.42);
      f.busy = 1.32;
      for (let i = 0; i < 6; i++) after(world, f, 0.2 + i * 0.2, () => spawnProjectile(world, f, {
        kind: "arrow", speed: 28, radius: 0.36, damage: dmg / 1.6, kb: 2, life: 1.8, color: 0xff1744,
      }));
    },
  };
}

function babaUltimate(dmg: number): AbilityDef {
  return {
    id: "baba-ult",
    name: "X — Geada Vermelha",
    description: "Marca um X, teleporta em uma explosão de sangue e entra em fúria definitiva.",
    icon: "ult",
    cooldown: 999,
    ai: { type: "zone", range: 40 },
    cast(world, f) {
      if (f.vars["babaUltUsed"] === 1) return;
      f.vars["babaUltUsed"] = 1;
      const target = world.fighters.find((o) => o.team !== f.team && !o.dead);
      if (!target) return;
      const tx = target.x, tz = target.z;
      emit(world, { type: "text", fighterId: target.id, text: "✕", color: "#ff003c" });
      emit(world, { type: "burst", x: tx, y: 0.15, z: tz, radius: 5, color: 0xff003c, kind: "ring" });
      setAnim(f, "vanish", 0.8);
      f.busy = 0.8;
      f.rootT = 0.8;
      after(world, f, 0.55, () => {
        f.x = tx - Math.sin(f.yaw) * 2.1;
        f.z = tz - Math.cos(f.yaw) * 2.1;
        f.y = 0;
        emit(world, { type: "burst", x: f.x, y: 1, z: f.z, radius: 7, color: 0xff003c, kind: "blast" });
        explode(world, f, f.team, f.x, f.z, { radius: 7, damage: dmg, kb: 13, kbUp: 5, color: 0xff003c });
        addStatus(f, { kind: "baba-rage", label: "Fúria da Baba Yaga", color: "#ff003c", t: 999, damage: 1.35 });
        f.vars["babaUltActive"] = 1;
      });
    },
  };
}

/** Bote rasante da Carniceira: investe e rasga, aplicando sangramento. */
function owlBleedRush(dmg: number): AbilityDef {
  return {
    id: "owl-blood-rush",
    name: "Bote Sangrento",
    description: "Circula o alvo e dispara numa investida que causa sangramento.",
    icon: "dash",
    cooldown: 4.2,
    ai: { type: "dash", range: 12, minRange: 4.5 },
    cast(world, f) {
      face(world, f, 16);
      f.statuses = f.statuses.filter(st => st.kind !== "owl-flight");
      f.y = 0.6;
      setAnim(f, "dash", 0.34);
      startDash(f, { speed: 26, time: 0.34, damage: dmg, kb: 4, radius: 1.45 });
      after(world, f, 0.32, () => {
        melee(world, f, {
          range: 2.5, arc: 1.5, damage: 0, kb: 0,
          onHit: (target) => bleed(target, 3, 3, f.id),
        });
        addStatus(f, { kind: "owl-exposed", label: "Exposta", color: "#fca5a5", t: 1.15, resist: 1.55 });
        after(world, f, 1.2, () => addStatus(f, { kind: "owl-flight", label: "Voo", color: "#e5e7eb", t: 999, hover: 1.85 }));
      });
    },
  };
}


function cultistMendStrike(dmg: number): AbilityDef {
  return {
    id: "cultist-mend-strike", name: "Rito de Sangue",
    description: "Prepara um golpe lento; ao acertar, recupera parte da própria vida.",
    icon: "heart", cooldown: 8, ai: { type: "melee", range: 3.2 },
    cast(world, f) {
      face(world, f, 12); setAnim(f, "heavy", 1.05); f.busy = 1.05;
      emit(world, { type: "burst", x: f.x, y: 0.7, z: f.z, radius: 1.5, color: 0x8f0d16, kind: "ring" });
      after(world, f, 0.82, () => {
        const hit = melee(world, f, { range: 3.1, arc: 1.15, damage: dmg, kb: 3, heavy: true, color: 0x8f0d16 });
        if (hit > 0) heal(world, f, Math.max(5, hit * 0.55));
      });
    },
  };
}

function owlHeavyDive(dmg: number): AbilityDef {
  return {
    id: "owl-heavy-dive", name: "Mergulho Rasgante",
    description: "Baixa o voo e avança em uma trajetória rasante; fica vulnerável ao aterrissar.",
    icon: "burst", cooldown: 7, ai: { type: "melee", range: 9 },
    cast(world, f) {
      const target = world.fighters.find(o => o.team !== f.team && !o.dead);
      if (!target) return;
      face(world, f, 18);
      f.statuses = f.statuses.filter(st => st.kind !== "owl-flight");
      f.y = 1.35;
      setAnim(f, "dash", 0.56);
      f.busy = 0.72;
      emit(world, { type: "burst", x: target.x, y: 0.2, z: target.z, radius: 2.5, color: 0x8f0d16, kind: "ring" });
      // A investida percorre o espaço entre a coruja e o alvo; não reposiciona a criatura.
      startDash(f, { speed: 19, time: 0.56, damage: dmg * 0.72, kb: 4, radius: 1.5 });
      after(world, f, 0.58, () => {
        f.y = 0.45;
        melee(world, f, { range: 3.2, arc: 1.35, damage: dmg * 0.28, kb: 5, heavy: true, color: 0x8f0d16,
          onHit: (t) => bleed(t, 3.2, 3.5, f.id) });
        addStatus(f, { kind: "owl-exposed", label: "Exposta", color: "#fca5a5", t: 1.15, resist: 1.55 });
        after(world, f, 1.2, () => addStatus(f, { kind: "owl-flight", label: "Voo", color: "#e5e7eb", t: 999, hover: 1.85 }));
      });
    },
  };
}

function sonicScreech(dmg: number): AbilityDef {
  return {
    id: "harpy-screech", name: "Grito Repulsor",
    description: "Um grito em área que causa dano e arremessa inimigos para trás.",
    icon: "waves", cooldown: 7.5, ai: { type: "melee", range: 8 },
    cast(world, f) {
      setAnim(f, "heavy", 0.85); f.busy = 0.82;
      emit(world, { type: "burst", x: f.x, y: 1.1, z: f.z, radius: 8, color: 0xd4a64a, kind: "blast" });
      after(world, f, 0.5, () => explode(world, f, f.team, f.x, f.z, { radius: 8, damage: dmg, kb: 13, kbUp: 2, color: 0xd4a64a }));
    },
  };
}

function haruspexSpin(dmg: number): AbilityDef {
  return {
    id: "haruspex-spin", name: "Roda de Correntes",
    description: "Gira três vezes, atingindo inimigos próximos em cada volta.",
    icon: "burst", cooldown: 8, ai: { type: "melee", range: 4.8 },
    cast(world, f) {
      setAnim(f, "spin", 1.05); f.busy = 1.05;
      for (let i = 0; i < 3; i++) after(world, f, 0.18 + i * 0.29, () => {
        f.yaw += Math.PI * 0.72;
        melee(world, f, { range: 4.5, arc: Math.PI, damage: dmg * 0.58, kb: 2.5, color: 0xdc2626 });
      });
    },
  };
}

function haruspexBleed(dmg: number): AbilityDef {
  return {
    id: "haruspex-rend", name: "Correntes Dilacerantes",
    description: "Um golpe pesado que abre feridas e causa sangramento.",
    icon: "slash", cooldown: 6.5, ai: { type: "melee", range: 3.8 },
    cast(world, f) {
      face(world, f, 14); setAnim(f, "heavy", 0.8); f.busy = 0.76;
      after(world, f, 0.48, () => melee(world, f, { range: 3.8, arc: 1.35, damage: dmg, kb: 4, heavy: true,
        onHit: t => bleed(t, 3.5, 4, f.id) }));
    },
  };
}

function haruspexBite(dmg: number): AbilityDef {
  return {
    id: "haruspex-bite", name: "Mordida Devoradora",
    description: "Morde o alvo e recupera vida conforme o dano causado.",
    icon: "heart", cooldown: 7, ai: { type: "melee", range: 3.2 },
    cast(world, f) {
      face(world, f, 12); setAnim(f, "bite", 0.72); f.busy = 0.72;
      after(world, f, 0.42, () => melee(world, f, { range: 3.2, arc: 1.1, damage: dmg, kb: 2, lifesteal: 0.8, heavy: true }));
    },
  };
}

function bossBite(dmg: number): AbilityDef {
  return { ...haruspexBite(dmg), id: "mortalha-bite", name: "Mordida da Mortalha",
    description: "Uma mordida brutal que rouba vida. Na segunda fase, também causa sangramento.",
    cast(world, f) {
      face(world, f, 12); setAnim(f, "bite", 0.86); f.busy = 0.86;
      after(world, f, 0.5, () => melee(world, f, { range: 4.2, arc: 1.2, damage: dmg, kb: 4, lifesteal: 1.05, heavy: true,
        onHit: t => { if (f.vars["mortalhaPhase"] === 2) bleed(t, 4, 4, f.id); } }));
    },
  };
}

function bossClaws(dmg: number): AbilityDef {
  return { id: "mortalha-claws", name: "Garras da Mortalha", description: "Dois golpes de garras que causam sangramento.", icon: "slash",
    cooldown: 5.2, ai: { type: "melee", range: 4.2 },
    cast(world, f) {
      face(world, f, 14); setAnim(f, "claw", 0.78); f.busy = 0.78;
      for (let i = 0; i < 2; i++) after(world, f, 0.25 + i * 0.28, () => melee(world, f, {
        range: 4, arc: 1.35, damage: dmg * (f.vars["mortalhaPhase"] === 2 ? 0.8 : 0.62), kb: 3, color: 0x8f0d16,
        onHit: t => bleed(t, f.vars["mortalhaPhase"] === 2 ? 5 : 3, 4, f.id),
      }));
    },
  };
}


function blackbeardCut(dmg: number): AbilityDef {
  return {
    id: "blackbeard-cut", name: "Corte do Capitão",
    description: "Um golpe pesado de sabre que alcança uma área à frente.",
    icon: "slash", cooldown: 4.8, ai: { type: "melee", range: 4.2 },
    cast(world, f) {
      face(world, f, 15); setAnim(f, "heavy", 0.82); f.busy = 0.82;
      after(world, f, 0.48, () => melee(world, f, { range: 4.1, arc: 1.55, damage: dmg, kb: 5, heavy: true, color: 0xd4a63a }));
    },
  };
}

function blackbeardPistol(dmg: number): AbilityDef {
  return {
    id: "blackbeard-pistol", name: "Pistolas do Corsário",
    description: "Dispara três tiros rápidos na direção do jogador.",
    icon: "crosshair", cooldown: 5.8, ai: { type: "ranged", range: 22, minRange: 5 },
    cast(world, f) {
      face(world, f, 28); setAnim(f, "shoot", 0.55); f.busy = 0.55;
      after(world, f, 0.25, () => {
        for (let i = -1; i <= 1; i++) spawnProjectile(world, f, {
          kind: "shadoworb", angle: i * 0.16, speed: 24, radius: 0.42,
          damage: dmg, kb: 3, life: 1.5, color: 0xffb347,
        });
      });
    },
  };
}

function blackbeardBroadside(dmg: number): AbilityDef {
  return {
    id: "blackbeard-broadside", name: "Salva de Canhões",
    description: "Marca o convés e provoca uma sequência de explosões ao redor do alvo.",
    icon: "burst", cooldown: 9, ai: { type: "zone", range: 24 },
    cast(world, f) {
      const target = world.fighters.find(t => t.team !== f.team && !t.dead);
      if (!target) return;
      const tx = target.x, tz = target.z;
      face(world, f, 25); setAnim(f, "cast", 0.75); f.busy = 0.85;
      for (let i = 0; i < 3; i++) {
        const x = tx + Math.cos(i * 2.1) * (1.8 + i * 1.15);
        const z = tz + Math.sin(i * 2.1) * (1.8 + i * 1.15);
        emit(world, { type: "burst", x, y: 0.2, z, radius: 2.8, color: 0xff8a36, kind: "ring" });
        after(world, f, 0.55 + i * 0.22, () => explode(world, f, f.team, x, z, { radius: 2.8, damage: dmg, kb: 7, kbUp: 3, color: 0xff8a36 }));
      }
    },
  };
}

function blackbeardTide(dmg: number): AbilityDef {
  return {
    id: "blackbeard-tide", name: "Maré Amaldiçoada",
    description: "Libera uma onda escura que empurra e fere quem estiver perto.",
    icon: "waves", cooldown: 11, ai: { type: "melee", range: 8 },
    cast(world, f) {
      setAnim(f, "heavy", 1); f.busy = 1;
      emit(world, { type: "burst", x: f.x, y: 0.6, z: f.z, radius: 9, color: 0x286b83, kind: "ring" });
      after(world, f, 0.62, () => explode(world, f, f.team, f.x, f.z, { radius: 9, damage: dmg, kb: 11, kbUp: 4, color: 0x286b83 }));
    },
  };
}

function enemySlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const CUSTOM_IDS = new Set([
  // Oeste: Navio Pirata\n  "barba-negra",\n  // Norte: Operação Geada Vermelha
  "caveirinha-atiradora",
  "zumbi-da-tela-vermelha",
  "stalker",
  "cao-de-guerra",
  "cabeca-de-chumbo",
  // Leste: Campanário das Corujas
  "cultista-de-mascara-de-coruja",
  "cultista",
  "cultista-suindara",
  "suindara",
  "harpia",
  "horuspex",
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
  // O nome de exibição mudou para Old Boy, mas o ID visual/habilidades permanece estável.
  const rawSlug = enemySlug(enemy.name);
  const slug = rawSlug === "old-boy" ? "zumbi-da-tela-vermelha" : rawSlug === "carrasco" ? "suindara" : rawSlug;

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

  // Ataques exclusivos das criaturas do Campanário das Corujas
  if (storyId === "campanario-das-corujas") {
    if (slug === "cultista-de-mascara-de-coruja" || slug === "cultista-suindara" || slug === "cultista") {
      skills = [cultKnifeDash(d(6)), cultistMendStrike(d(8))];
    } else if (slug === "coruja-carniceira") {
      skills = [owlBleedRush(d(6)), owlHeavyDive(d(9))];
    } else if (slug === "carrasco-de-plumas" || slug === "suindara") {
      skills = [
        { ...cultKnifeDash(d(8)), id: "carrasco-lunge", name: "Investida Predatória", description: "Avança com as duas facas e provoca sangramento." },
        carrascoSpin(d(8)),
        carrascoDoubleRush(d(10)),
      ];
    } else if (slug === "pregador-do-sino" || slug === "harpia") {
      skills = [sonicWave(d(7), 0xd4a64a), sonicScreech(d(9))];
    } else if (slug === "o-vigia-do-campanario" || slug === "horuspex") {
      skills = [haruspexHook(d(8)), haruspexSpin(d(7)), haruspexBleed(d(9)), haruspexBite(d(10))];
    } else if (enemy.role === "chefe") {
      skills = [
        bossBite(d(18)), // 1. Mordida que cura
        bossClaws(d(17)), // 2. Garras sangrentas
        sonicWave(d(13), 0xfef08a), // 3. Projétil sônico
        owlDive(d(20), 6.5), // 4. Investida aérea
        owlUltimate(60, 10.5), // 5. ULTIMATE (60 de dano fixo na descida)
      ];
    }
  }

  const isOwlBoss = storyId === "campanario-das-corujas" && enemy.role === "chefe";
  const isCarrasco = storyId === "campanario-das-corujas" && slug === "suindara";
  const id =
    enemy.role === "chefe" ? `surv-chefe-${storyId}` : CUSTOM_IDS.has(slug) ? (slug === "cultista" ? "surv-cultista-suindara" : `surv-${slug}`) : `surv-${enemy.role}`;

  const isBlackbeard = storyId === "templo-submarino" && enemy.role === "chefe";\n  if (isBlackbeard) skills = [blackbeardCut(d(17)), blackbeardPistol(d(9)), blackbeardBroadside(d(13)), blackbeardTide(d(18))];\n\n  const isGeada = storyId === "operacao-geada-vermelha";
  if (isGeada) {
    if (slug === "caveirinha-atiradora") skills = [leadBullet(d(10))];
    else if (slug === "zumbi-da-tela-vermelha") skills = [lunge(d(4)), screamShred(d(5))];
    else if (slug === "stalker") skills = [sniper99(d(9)), thanatosShot(d(24)), tacticalHop(0)];
    else if (slug === "cao-de-guerra") skills = [lunge(d(9)), shotgunCone(d(8), 6, 0.55, 7.2)];
    else if (slug === "cabeca-de-chumbo") skills = [bulletRain(d(13)), quadRockets(d(12)), slam(d(16), 7.2, 0xff3030), fastGrenade(d(10))];
    else if (enemy.role === "chefe") skills = [babaDash(d(13)), babaShotgun(d(13)), babaCounter(d(20)), babaRifle(d(11)), babaUltimate(d(42))];
  }

  const geadaBasic: Record<string, Partial<CharacterDef["basic"]>> = {
    "caveirinha-atiradora": { name: "Coronhada ZK58", damage: d(5), range: 2.5, cooldown: 0.82, hitDelay: 0.16, anim: "slash" },
    "zumbi-da-tela-vermelha": { name: "Martelada Ensanguentada", damage: d(3), range: 2.7, cooldown: 0.95, hitDelay: 0.2, anim: "heavy" },
    "cao-de-guerra": { name: "Mandíbula do Inferno", damage: d(8), range: 2.8, cooldown: 0.8, hitDelay: 0.18, anim: "heavy" },
    "cabeca-de-chumbo": { name: "Pancada de Metralhadora", damage: d(11), range: 3.0, cooldown: 1.35, hitDelay: 0.28, anim: "heavy" },
    "baba-yaga": { name: "Golpe de Facão", damage: d(14), range: 3.1, cooldown: 0.78, hitDelay: 0.16, anim: "slash" },
  };
  const keepRange = slug === "caveirinha-atiradora" ? 13 : slug === "stalker" ? 16 : slug === "harpia" ? 18 : st.keep;
  const owlCultistBasic = slug === "cultista-suindara" || slug === "cultista-de-mascara-de-coruja" || slug === "cultista";
  const isBabaBoss = isGeada && enemy.role === "chefe";
  return {
    id,
    name: isGeada && slug === "zumbi-da-tela-vermelha" ? "Old Boy" : (slug === "cultista-suindara" || slug === "cultista-de-mascara-de-coruja" ? "Cultista" : enemy.name),
    title: style.label,
    color: isGeada ? 0xff003c : color,
    maxHp: Math.round((isBabaBoss ? 420 : isBlackbeard ? 460 : style.hp) * power),
    speed: isOwlBoss ? 8.2 : isCarrasco ? 9.6 : slug === "cao-de-guerra" ? 10 : isBabaBoss ? 8.5 : isBlackbeard ? 6.8 : st.speed,
    basic: {
      name: isCarrasco ? "Corte de Duas Facas" : isOwlBoss ? "Garras da Mortalha" : isBlackbeard ? "Sabre do Barba Negra" : "Golpe",
      damage: isCarrasco ? d(3) : isOwlBoss ? d(14) : isBlackbeard ? d(15) : d(st.damage),
      range: isCarrasco ? 2.55 : isOwlBoss ? 3.8 : isBlackbeard ? 3.8 : st.range,
      arc: isCarrasco ? 1.3 : isOwlBoss ? 1.4 : 1.2,
      cooldown: isCarrasco ? 0.52 : isOwlBoss ? 0.85 : isBlackbeard ? 0.92 : st.cooldown,
      hitDelay: isCarrasco ? 0.12 : isOwlBoss ? 0.22 : 0.25,
      kb: isCarrasco ? 1.2 : st.kb,
      anim: isCarrasco ? "slash" : isOwlBoss ? "claw" : "slash",
      ...(isOwlBoss ? { onHit: (_w: World, source: Fighter, target: Fighter) => bleed(target, source.vars["mortalhaPhase"] === 2 ? 5 : 2.5, 3.5, source.id) } : {}),
      ...(owlCultistBasic ? {
        name: "Faca Sangrenta",
        damage: d(4),
        range: 2.45,
        cooldown: 1.05,
        hitDelay: 0.2,
        anim: "slash",
        onHit: (_world, source, target) => addStatus(target, {
          kind: "bleed", label: "Sangramento", color: "#dc2626", t: 3, dps: 2.5, acc: 0, srcId: source.id,
        }),
      } : {}),
      ...(isGeada ? geadaBasic[slug] ?? (isBabaBoss ? geadaBasic["baba-yaga"]! : {}) : {}),
    },
    abilities: [skills[0] ?? none, skills[1] ?? none, skills[2] ?? none, skills[3] ?? none, skills[4] ?? none],
    ...(keepRange !== undefined ? { keepRange } : {}),
    ...(storyId === "campanario-das-corujas" && slug === "coruja-carniceira" ? { maxHp: Math.round(style.hp * power * 0.62), onSpawn: (_w: World, f: Fighter) => addStatus(f, { kind: "owl-flight", label: "Voo", color: "#e5e7eb", t: 999, hover: 1.85 }) } : {}),
    
    ...(isBlackbeard ? { onSpawn: (_w: World, f: Fighter) => { f.vars["blackbeardPhase"] = 1; } } : {}),\n    ...(isOwlBoss ? { onSpawn: (_w: World, f: Fighter) => { f.vars["mortalhaPhase"] = 1; f.vars["bloodLevel"] = 1; } } : {}),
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

  const player = world.fighters[0];

  // Ultimate automática da Baba Yaga ao cair abaixo de 50% de HP.
  for (const boss of foes(world)) {
    if (boss.def.id !== "surv-chefe-operacao-geada-vermelha") continue;
    if (boss.vars["babaUltUsed"] !== 1 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
      boss.def.abilities[4]?.cast(world, boss);
    }
  }

  // O Barba Negra entra em fúria quando perde metade da vida.
  for (const boss of foes(world)) {
    if (boss.def.id !== "surv-chefe-templo-submarino") continue;
    if (boss.vars["blackbeardPhase"] !== 2 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
      boss.vars["blackbeardPhase"] = 2;
      addStatus(boss, { kind: "blackbeard-rage", label: "Fúria do Corsário", color: "#ffb347", t: 999, damage: 1.22, speed: 1.12 });
      emit(world, { type: "burst", x: boss.x, y: 2, z: boss.z, radius: 7, color: 0xff8a36, kind: "blast" });
      emit(world, { type: "text", fighterId: boss.id, text: "MARÉ DE SANGUE!", color: "#ffb347" });
    }
  }

  // Ultimate do Dragão-Coruja: dispara 1x abaixo de 50% de vida e cai causando 60 de dano
  for (const boss of foes(world)) {
    if (boss.def.id !== "surv-chefe-campanario-das-corujas") continue;

    if (boss.vars["mortalhaPhase"] !== 2 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
      boss.vars["mortalhaPhase"] = 2;
      boss.vars["bloodLevel"] = 3;
      addStatus(boss, { kind: "mortalha-rage", label: "Bocarra Desperta", color: "#ff003c", t: 999, damage: 1.38 });
      emit(world, { type: "burst", x: boss.x, y: 2.1, z: boss.z, radius: 7, color: 0xff003c, kind: "blast" });
      emit(world, { type: "text", fighterId: boss.id, text: "A BOCA SE ABRE", color: "#ff003c" });
    }
    if (boss.vars["owlUltUsed"] !== 1 && boss.hp > 0 && boss.hp <= boss.maxHp * 0.5) {
      boss.def.abilities[4]?.cast(world, boss);
      continue;
    }

    if (boss.vars["owlUltPhase"] === 1) {
      const minionsAlive = foes(world).some((m) => m.vars["ultMinion"] === 1);
      if (!minionsAlive && player) {
        boss.vars["owlUltPhase"] = 2;
        boss.vars["owlUltTimer"] = 1.6;
        boss.vars["owlUltTx"] = player.x;
        boss.vars["owlUltTz"] = player.z;
        const r = boss.vars["owlUltRadius"] ?? 10.5;
        emit(world, { type: "burst", x: player.x, y: 0.25, z: player.z, radius: r, color: 0xff003c, kind: "ring" });
      }
      continue;
    }

    if (boss.vars["owlUltPhase"] === 2) {
      boss.vars["owlUltTimer"] = (boss.vars["owlUltTimer"] ?? 0) - dt;
      const tx = boss.vars["owlUltTx"] ?? 0;
      const tz = boss.vars["owlUltTz"] ?? 0;
      const r = boss.vars["owlUltRadius"] ?? 10.5;

      if ((boss.vars["owlUltTimer"] ?? 0) < 0.8 && boss.vars["owlUltWarned"] !== 1) {
        boss.vars["owlUltWarned"] = 1;
        emit(world, { type: "burst", x: tx, y: 0.25, z: tz, radius: r * 0.85, color: 0xff6a1a, kind: "ring" });
      }

      if ((boss.vars["owlUltTimer"] ?? 0) <= 0) {
        boss.vars["owlUltPhase"] = 0;
        boss.x = tx;
        boss.z = tz;
        boss.y = 0;
        boss.busy = 0.6;
        boss.rootT = 0.4;
        setAnim(boss, "slash", 0.6);
        explode(world, boss, boss.team, tx, tz, {
          radius: r,
          damage: boss.vars["owlUltDmg"] ?? 60,
          kb: 14,
          kbUp: 8,
          color: 0xff003c,
        });
        if (boss.vars["mortalhaPhase"] === 2) {
          for (const target of world.fighters) {
            if (target.team !== boss.team && !target.dead && Math.hypot(target.x - tx, target.z - tz) <= r) {
              bleed(target, 5, 4, boss.id);
            }
          }
        }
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
