import type { CharacterDef, Fighter, World } from "../types";
import {
  addStatus,
  after,
  burn,
  damage,
  emit,
  enemiesOf,
  explode,
  face,
  setAnim,
  spawnProjectile,
  spawnZone,
  startDash,
  tierOf,
} from "../world";

const FIRE = 0xf97316;
/** Seconds of holding for the strongest Superaquecimento. */
export const OVERHEAT_HOLD = 2;
/** Damage multiplier for a charge of 0..1. */
export function overheatBonus(power: number): number {
  return 1.25 + 0.5 * power;
}

function firePatch(world: World, f: Fighter, x: number, z: number, radius: number, life: number): void {
  spawnZone(world, f, {
    kind: "fire",
    x,
    z,
    radius,
    life,
    interval: 0.5,
    color: FIRE,
    onTick(w, zone, inside) {
      for (const e of inside) damage(w, f, e, 4, { fromX: zone.x, fromZ: zone.z, heavy: false, color: FIRE });
    },
  });
}

export const ember: CharacterDef = {
  id: "ember",
  name: "Ember",
  title: "Prodígio do Fogo",
  color: FIRE,
  maxHp: 95,
  speed: 7.8,
  defense: {
    kind: "dodge",
    name: "Desvio de Fogo",
    description: "Um jato de fogo o joga para o lado, fora do golpe.",
    anim: "dash",
    color: 0xf97316,
  },
  basic: { name: "Espada", damage: 9, range: 3.1, arc: 1.4, cooldown: 0.42, hitDelay: 0.12, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "bola-de-fogo",
      name: "Bola de Fogo",
      description: "Lança uma bola de fogo que explode ao acertar.",
      icon: "flame",
      cooldown: 3.5,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.4);
        f.busy = 0.28;
        after(world, f, 0.12, () => {
          spawnProjectile(world, f, {
            kind: "fireball",
            speed: 24,
            radius: 0.65,
            damage: 9,
            life: 1,
            height: 1.3 - f.y,
            onExpire: (w, p) =>
              explode(w, f, p.team, p.x, p.z, { radius: 3.2, damage: 9, kb: 6, color: FIRE, kind: "ring" }),
          });
        });
      },
    },
    {
      id: "voo-de-fogo",
      name: "Voo de Fogo",
      description: "Voa por 3 segundos, fora do alcance de golpes no chão, soltando fogo em quem estiver embaixo.",
      icon: "rocket",
      cooldown: 12,
      ai: { type: "buff", range: 7 },
      cast(world, f) {
        setAnim(f, "cast", 0.3);
        addStatus(f, { kind: "voo", label: "Voo de Fogo", color: "#fb923c", t: 3, hover: 3.4, speed: 1.35 });
        for (let i = 1; i <= 6; i++) {
          after(world, f, i * 0.45, () => {
            explode(world, f, f.team, f.x, f.z, { radius: 2.8, damage: 6, kb: 2, color: FIRE, kind: "ring" });
          });
        }
      },
    },
    {
      id: "dash-de-fogo",
      name: "Dash de Fogo",
      description: "Atravessa em chamas, fere quem estiver no caminho e deixa um rastro de fogo.",
      icon: "dash",
      cooldown: 6,
      ai: { type: "dash", range: 11, minRange: 3 },
      cast(world, f) {
        face(world, f, 16);
        setAnim(f, "dash", 0.4);
        f.busy = 0.38;
        startDash(f, { speed: 30, time: 0.34, damage: 12, kb: 8, radius: 1.7 });
        firePatch(world, f, f.x + Math.sin(f.yaw) * 2.5, f.z + Math.cos(f.yaw) * 2.5, 2.2, 3);
        firePatch(world, f, f.x + Math.sin(f.yaw) * 7, f.z + Math.cos(f.yaw) * 7, 2.2, 3);
      },
    },
    {
      id: "superaquecimento",
      name: "Superaquecimento",
      description:
        "Segure para o corpo ferver: quanto mais tempo carregando, maior o bônus de dano (de 25% a 75%) e mais ele dura.",
      icon: "thermometer",
      cooldown: 14,
      ai: { type: "buff", range: 12 },
      cast(_world, f) {
        setAnim(f, "cast", OVERHEAT_HOLD + 0.3);
      },
      charge: {
        max: OVERHEAT_HOLD,
        tiers: ["Morno", "Quente", "Fervendo"],
        release(world, f, p) {
          setAnim(f, "ult", 0.4);
          addStatus(f, {
            kind: "overheat",
            label: "Superaquecimento",
            color: "#fb923c",
            t: 5 + 4 * p,
            damage: overheatBonus(p),
            stacks: 1 + tierOf(p, 3),
          });
          emit(world, {
            type: "burst",
            x: f.x,
            y: 0,
            z: f.z,
            radius: 3 + 3 * p,
            color: FIRE,
            kind: p > 0.66 ? "blast" : "ring",
          });
        },
      },
    },
    {
      id: "explosao-de-fogo",
      name: "Explosão de Fogo",
      description: "ULTIMATE. Uma explosão enorme ao redor, que joga longe, deixa queimando e incendeia o chão.",
      icon: "bomb",
      cooldown: 2,
      ai: { type: "zone", range: 8 },
      cast(world, f) {
        setAnim(f, "ult", 0.9);
        f.busy = 0.8;
        f.rootT = 0.7;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 5, color: FIRE, kind: "ult" });
        after(world, f, 0.55, () => {
          const near = enemiesOf(world, f).filter((o) => Math.hypot(o.x - f.x, o.z - f.z) <= 9.8);
          explode(world, f, f.team, f.x, f.z, { radius: 9.5, damage: 36, kb: 16, kbUp: 8, color: FIRE });
          for (const o of near) burn(o, f, 5, 4);
          firePatch(world, f, f.x, f.z, 6, 4);
        });
      },
    },
  ],
};
