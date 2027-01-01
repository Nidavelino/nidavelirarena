import type { CharacterDef, DefenseDef, Fighter, World } from "../types";
import {
  addStatus,
  after,
  emit,
  explode,
  face,
  hasStatus,
  heal,
  melee,
  setAnim,
  slow,
  spawnProjectile,
  spawnZone,
  startDash,
} from "../world";

const CRIMSON = 0xe11d48;
const SHADE = 0x3b0764;
const LIGHT = 0xfff3b0;
/** Seconds the hybrid form lasts. */
export const SHIVA_TIME = 10;
/** Shared cooldown for changing forms and using Shiva's flight. */
export const FORM_SWITCH_COOLDOWN = 8;
export const SHADOW_CIRCLE_HEAL = 12;
export const SHIVA_FLIGHT_TIME = 2.8;

export type Form = "sombra" | "luz" | "shiva";

export function formOf(f: Fighter): Form {
  if (hasStatus(f, "shiva")) return "shiva";
  return f.vars["form"] === 1 ? "luz" : "sombra";
}

const usesShadow = (f: Fighter) => formOf(f) !== "luz";
const usesLight = (f: Fighter) => formOf(f) !== "sombra";

const SHADOW_GUARD: DefenseDef = {
  kind: "block",
  name: "Véu de Sombra",
  description: "Sombra: segure para barrar a maior parte do dano. Luz: desvia num passo rápido. Na forma híbrida, faz os dois.",
  anim: "guard",
  color: SHADE,
};
const LIGHT_STEP: DefenseDef = {
  kind: "dodge",
  name: "Passo de Luz",
  description: SHADOW_GUARD.description,
  anim: "dash",
  color: LIGHT,
};
const BOTH: DefenseDef = {
  kind: "both",
  name: "Luz e Sombra",
  description: SHADOW_GUARD.description,
  anim: "guard",
  color: CRIMSON,
};

/** Fires the slow shadow orb. Shiva still keeps this spell while using the light dash. */
function castShadowOrb(world: World, f: Fighter): void {
  face(world, f, 40);
  spawnProjectile(world, f, {
    kind: "sandorb",
    speed: 12,
    radius: 0.9,
    damage: 10,
    kb: 2,
    life: 2.1,
    color: SHADE,
    onHit: (_w, _p, target) => slow(target, 3, 0.55),
  });
}

/** The light dash follows movement input in any direction, or facing when standing still. */
function castLightDash(world: World, f: Fighter): void {
  const length = Math.hypot(f.intent.mx, f.intent.mz);
  let dx: number;
  let dz: number;

  if (length > 0.2) {
    dx = f.intent.mx / length;
    dz = f.intent.mz / length;
    f.yaw = Math.atan2(dx, dz);
  } else {
    face(world, f, 30);
    dx = Math.sin(f.yaw);
    dz = Math.cos(f.yaw);
  }

  setAnim(f, "dash", 0.36);
  f.busy = Math.max(f.busy, 0.34);
  startDash(f, { speed: 32, time: 0.32, damage: 13, kb: 6, radius: 1.55 });
  if (f.dash) {
    f.dash.dx = dx;
    f.dash.dz = dz;
  }
}

function castShadowCircle(world: World, f: Fighter): void {
  heal(world, f, SHADOW_CIRCLE_HEAL);
  emit(world, { type: "burst", x: f.x, y: 0.12, z: f.z, radius: 5, color: SHADE, kind: "ring" });
  spawnZone(world, f, {
    kind: "shadow-circle",
    x: f.x,
    z: f.z,
    radius: 5,
    life: 3.8,
    interval: 0.35,
    color: SHADE,
    onTick(_w, _zone, inside) {
      for (const enemy of inside) slow(enemy, 0.9, 0.62);
    },
  });
}

/** Same three-hit circular sword spin used by Zahir, adapted to Valefor's light blades. */
function castLightSpin(world: World, f: Fighter): void {
  setAnim(f, "spin", 0.66);
  f.busy = Math.max(f.busy, 0.64);
  for (const t of [0.1, 0.28, 0.46]) {
    after(world, f, t, () => {
      melee(world, f, { range: 3.7, arc: Math.PI, damage: 8, kb: 4, color: LIGHT });
    });
  }
}

function castShadowShockwave(world: World, f: Fighter, power: number): void {
  const radius = 4.2 + power * 1.5;
  explode(world, f, f.team, f.x, f.z, {
    radius,
    damage: 8 + power * 4,
    kb: 12 + power * 5,
    color: SHADE,
    kind: "blast",
  });
}

function castLightGroundStrike(world: World, f: Fighter, power: number): void {
  const x = f.x;
  const z = f.z;
  const count = 8 + Math.round(power * 3);

  setAnim(f, "heavy", 0.72);
  f.busy = Math.max(f.busy, 0.78);
  after(world, f, 0.22, () => {
    explode(world, f, f.team, x, z, {
      radius: 2.8 + power * 0.6,
      damage: 5 + power * 2,
      kb: 4 + power * 2,
      color: LIGHT,
      kind: "blast",
    });

    // A low-damage radial volley bursts outward when the blade hits the ground.
    for (let i = 0; i < count; i++) {
      spawnProjectile(world, f, {
        kind: "lightarrow",
        angle: (i / count) * Math.PI * 2,
        speed: 19 + power * 5,
        radius: 0.32,
        damage: 3 + power * 2,
        kb: 1.5,
        life: 0.85,
        height: 0.42,
        color: LIGHT,
        from: { x, z, yaw: 0 },
      });
    }
  });
}

/** Valefor alternates between a controlling shadow mage and a swift light swordsman. */
export const valefor: CharacterDef = {
  id: "valefor",
  name: "Valefor",
  title: "Luz e Sombra",
  color: CRIMSON,
  maxHp: 110,
  speed: 7.8,
  defense: (f) => (formOf(f) === "shiva" ? BOTH : formOf(f) === "luz" ? LIGHT_STEP : SHADOW_GUARD),
  basic: { name: "Lâminas Gêmeas", damage: 11, range: 3.2, arc: 1.15, cooldown: 0.46, hitDelay: 0.13, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "esfera-da-sombra",
      name: "Esfera da Sombra / Dash de Luz",
      description: "Sombra: dispara um projétil lento que causa dano e lentidão. Luz: avança com um dash cortante em qualquer direção. Shiva: dispara e avança ao mesmo tempo.",
      icon: "moon",
      cooldown: 4.5,
      ai: { type: "ranged", range: 20, minRange: 2 },
      cast(world, f) {
        if (usesShadow(f)) castShadowOrb(world, f);
        if (usesLight(f)) castLightDash(world, f);
        else {
          setAnim(f, "cast", 0.35);
          f.busy = Math.max(f.busy, 0.22);
        }
      },
    },
    {
      id: "circulo-magico",
      name: "Círculo Mágico / Giro das Espadas",
      description: "Sombra: cria um círculo que recupera vida e deixa lentos os inimigos dentro dele. Luz: gira com as duas espadas e atinge tudo ao redor em três cortes. Shiva: faz os dois.",
      icon: "orbit",
      cooldown: 10,
      ai: { type: "zone", range: 6 },
      cast(world, f) {
        if (usesShadow(f)) castShadowCircle(world, f);
        if (usesLight(f)) castLightSpin(world, f);
        else {
          setAnim(f, "cast", 0.45);
          f.busy = Math.max(f.busy, 0.3);
        }
      },
    },
    {
      id: "ruptura-dual",
      name: "Ruptura Dual",
      description: "Sombra: carregue para liberar uma onda de choque ao redor que empurra os inimigos. Luz: prepara um golpe no chão que espalha projéteis de pouco dano. Shiva: libera as duas técnicas juntas.",
      icon: "sparkles",
      cooldown: 11,
      ai: { type: "zone", range: 6 },
      cast(_world, f) {
        setAnim(f, "cast", 1.15);
        f.busy = 0.15;
      },
      charge: {
        max: 1.2,
        tiers: ["Onda crescente", "Ruptura", "Colapso"],
        release(world, f, power) {
          if (usesShadow(f)) castShadowShockwave(world, f, power);
          if (usesLight(f)) castLightGroundStrike(world, f, power);
          if (usesShadow(f) && !usesLight(f)) {
            setAnim(f, "cast", 0.55);
            f.busy = Math.max(f.busy, 0.5);
          }
        },
      },
    },
    {
      id: "transicao-de-forma",
      name: "Troca de Forma / Voo de Shiva",
      description: "Fora de Shiva: alterna entre Sombra e Luz. Durante o Tabuleiro de Shiva: ergue voo por alguns segundos. A troca e o voo compartilham a recarga.",
      icon: "refresh",
      cooldown: FORM_SWITCH_COOLDOWN,
      ai: { type: "buff", range: 14 },
      cast(world, f) {
        if (hasStatus(f, "shiva")) {
          setAnim(f, "cast", 0.4);
          f.busy = Math.max(f.busy, 0.28);
          addStatus(f, {
            kind: "shiva-flight",
            label: "Voo de Shiva",
            color: "#fff3b0",
            t: SHIVA_FLIGHT_TIME,
            hover: 3.4,
            speed: 1.2,
          });
          emit(world, { type: "text", fighterId: f.id, text: "Voo de Shiva!", color: "#fff3b0" });
          emit(world, { type: "burst", x: f.x, y: 1, z: f.z, radius: 2.8, color: LIGHT, kind: "ring" });
          return;
        }

        const nextIsLight = f.vars["form"] !== 1;
        f.vars["form"] = nextIsLight ? 1 : 0;
        setAnim(f, "cast", 0.42);
        f.busy = Math.max(f.busy, 0.3);
        emit(world, {
          type: "text",
          fighterId: f.id,
          text: nextIsLight ? "Luz!" : "Sombra!",
          color: nextIsLight ? "#fff3b0" : "#c084fc",
        });
        emit(world, {
          type: "burst",
          x: f.x,
          y: 0.5,
          z: f.z,
          radius: 2.4,
          color: nextIsLight ? LIGHT : SHADE,
          kind: "ring",
        });
      },
    },
    {
      id: "tabuleiro-de-shiva",
      name: "Tabuleiro de Shiva",
      description: "ULTIMATE. Por 10 segundos, Sombra e Luz atuam juntas: habilidades 1, 2 e 3 combinam os dois estilos, e a defesa bloqueia e desvia. A habilidade 4 vira Voo de Shiva.",
      icon: "sparkles",
      cooldown: 2,
      ai: { type: "buff", range: 18 },
      cast(world, f) {
        setAnim(f, "ult", 0.8);
        f.busy = 0.5;
        emit(world, { type: "text", fighterId: f.id, text: "Tabuleiro de Shiva!", color: "#fda4af" });
        addStatus(f, { kind: "shiva", label: "Tabuleiro de Shiva", color: "#e11d48", t: SHIVA_TIME, damage: 1.2, speed: 1.1 });
        explode(world, f, f.team, f.x, f.z, { radius: 5, damage: 8, kb: 10, kbUp: 4, color: CRIMSON, kind: "ult" });
      },
    },
  ],
};
