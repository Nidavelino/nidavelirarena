import type { CharacterDef, Fighter, World } from "../types";
import {
  after,
  damage,
  emit,
  enemiesOf,
  explode,
  face,
  melee,
  setAnim,
  spawnProjectile,
  spawnZone,
  startDash,
  stun,
} from "../world";

const ICE = 0x7dd3fc;
/** Vida da segunda barra; a primeira fica em maxHp. */
export const GLANDO_SECOND_BAR = 90;
/** Tempo de preparação antes do Corte Congelante causar dano. */
export const FREEZING_CUT_WINDUP = 0.75;

function icePatch(world: World, f: Fighter, x: number, z: number, radius: number, life: number, tickDmg = 5): void {
  spawnZone(world, f, {
    kind: "ice",
    x,
    z,
    radius,
    life,
    interval: 0.45,
    color: ICE,
    onTick(w, zone, inside) {
      for (const e of inside) damage(w, f, e, tickDmg, { fromX: zone.x, fromZ: zone.z, heavy: false, color: ICE });
    },
  });
}

export const glando: CharacterDef = {
  id: "glando",
  name: "Glando",
  title: "O Sangue Frio",
  color: ICE,
  maxHp: 120,
  lives: 2,
  speed: 7.4,
  defense: {
    kind: "dodge",
    name: "Deslizamento Gélido",
    description: "Desliza sobre o gelo para escapar do golpe.",
    anim: "dash",
    color: ICE,
  },
  basic: {
    name: "Corte Gélido",
    damage: 9,
    range: 3.1,
    arc: 1.4,
    cooldown: 0.46,
    hitDelay: 0.12,
    kb: 3.5,
    anim: "slash",
  },
  onLastHit(world, f) {
    if (f.vars["phase"] === 2) return false;
    f.vars["phase"] = 2;
    f.maxHp = GLANDO_SECOND_BAR;
    f.hp = GLANDO_SECOND_BAR;
    f.statuses = [];
    f.dash = null;
    f.charging = null;
    setAnim(f, "ult", 0.9);
    f.busy = 0.9;
    f.rootT = 0.65;
    emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 5, color: ICE, kind: "ult" });
    return true;
  },
  abilities: [
    {
      id: "lanca-de-gelo",
      name: "Lança de Gelo",
      description: "Dispara uma lança perfurante de gelo que estoura ao acertar.",
      icon: "dagger_knife",
      cooldown: 3.5,
      ai: { type: "ranged", range: 22, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.38);
        f.busy = 0.28;
        after(world, f, 0.12, () => {
          spawnProjectile(world, f, {
            kind: "ice-lance",
            speed: 28,
            radius: 0.55,
            damage: 12,
            life: 1.1,
            height: 1.3 - f.y,
            onExpire: (w, p) =>
              explode(w, f, p.team, p.x, p.z, { radius: 2.8, damage: 7, kb: 4, color: ICE, kind: "ring" }),
          });
        });
      },
    },
    {
      id: "passo-de-geada",
      name: "Passo de Geada",
      description: "Avança com a espada em um corte frio e deixa uma trilha congelada no chão.",
      icon: "dash",
      cooldown: 6,
      ai: { type: "dash", range: 11, minRange: 3 },
      cast(world, f) {
        face(world, f, 16);
        setAnim(f, "dash", 0.4);
        f.busy = 0.36;
        startDash(f, { speed: 29, time: 0.32, damage: 13, kb: 7, radius: 1.8 });
        icePatch(world, f, f.x + Math.sin(f.yaw) * 3, f.z + Math.cos(f.yaw) * 3, 2.5, 3.5, 4);
      },
    },
    {
      id: "prisao-de-gelo",
      name: "Prisão de Gelo",
      description: "Ergue espinhos de gelo ao redor do inimigo, causando dano contínuo na área.",
      icon: "ice_cube",
      cooldown: 9,
      ai: { type: "zone", range: 14 },
      cast(world, f) {
        face(world, f, 20);
        setAnim(f, "cast", 0.45);
        f.busy = 0.35;
        const target = enemiesOf(world, f)[0];
        const tx = target ? target.x : f.x + Math.sin(f.yaw) * 6;
        const tz = target ? target.z : f.z + Math.cos(f.yaw) * 6;
        emit(world, { type: "burst", x: tx, y: 0, z: tz, radius: 4.5, color: ICE, kind: "ring" });
        icePatch(world, f, tx, tz, 4.4, 4.5, 6);
      },
    },
    {
      id: "corte-congelante",
      name: "Corte Congelante",
      description: "Carrega a espada por um instante antes de cortar. O inimigo atingido fica congelado e atordoado.",
      icon: "snowflake",
      cooldown: 12,
      ai: { type: "melee", range: 4.2 },
      cast(world, f) {
        face(world, f, 5);
        setAnim(f, "heavy", 1.12);
        f.busy = FREEZING_CUT_WINDUP + 0.32;
        f.rootT = FREEZING_CUT_WINDUP;
        spawnZone(world, f, {
          kind: "icecharge",
          x: f.x,
          z: f.z,
          radius: 2.3,
          life: FREEZING_CUT_WINDUP,
          interval: 99,
          color: ICE,
          onTick() {},
        });
        after(world, f, FREEZING_CUT_WINDUP, () => {
          const fx = f.x + Math.sin(f.yaw) * 1.8;
          const fz = f.z + Math.cos(f.yaw) * 1.8;
          emit(world, { type: "burst", x: fx, y: 1.05, z: fz, radius: 2.5, color: ICE, kind: "ring" });
          const dealt = melee(world, f, {
            range: 3.8,
            arc: 1.42,
            damage: 16,
            kb: 4,
            color: ICE,
            onHit(enemy) {
              stun(enemy, 1.15, "Congelado", "#bae6fd");
              emit(world, { type: "burst", x: enemy.x, y: 0.9, z: enemy.z, radius: 1.65, color: ICE, kind: "ring" });
            },
          });
          if (dealt <= 0) emit(world, { type: "burst", x: fx, y: 0.35, z: fz, radius: 1.4, color: 0xe0f2fe, kind: "ring" });
        });
      },
    },
    {
      id: "era-do-gelo",
      name: "Era do Gelo",
      description: "ULTIMATE. Espalha gelo por toda a arena, atingindo todos os inimigos e congelando o chão.",
      icon: "snowflake",
      cooldown: 18,
      ai: { type: "zone", range: 20 },
      cast(world, f) {
        setAnim(f, "ult", 0.95);
        f.busy = 0.85;
        f.rootT = 0.75;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 15, color: ICE, kind: "ult" });
        after(world, f, 0.5, () => {
          explode(world, f, f.team, 0, 0, { radius: 18, damage: 30, kb: 14, kbUp: 6, color: ICE, kind: "ice-age" });
          // Espalha zonas de gelo por toda a arena
          icePatch(world, f, 0, 0, 12, 6, 5);
          icePatch(world, f, -8, -6, 6, 5, 4);
          icePatch(world, f, 8, -6, 6, 5, 4);
          icePatch(world, f, -8, 6, 6, 5, 4);
          icePatch(world, f, 8, 6, 6, 5, 4);
        });
      },
    },
  ],
};
