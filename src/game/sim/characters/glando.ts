import type { CharacterDef, Fighter, World } from "../types";
import {
  addStatus,
  after,
  damage,
  emit,
  enemiesOf,
  explode,
  face,
  setAnim,
  spawnProjectile,
  spawnZone,
  startDash,
} from "../world";

const ICE = 0x7dd3fc;
const FUR = 0x92400e;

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
  maxHp: 130,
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
    damage: 11,
    range: 3.1,
    arc: 1.4,
    cooldown: 0.46,
    hitDelay: 0.12,
    kb: 3.5,
    anim: "slash",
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
        startDash(f, { speed: 29, time: 0.32, damage: 14, kb: 7, radius: 1.8 });
        icePatch(world, f, f.x + Math.sin(f.yaw) * 3, f.z + Math.cos(f.yaw) * 3, 2.5, 3.5, 4);
      },
    },
    {
      id: "prisao-de-gelo",
      name: "Prisão de Gelo",
      description: "Congela uma área grande ao redor do inimigo, causando dano contínuo.",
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
      id: "Praga-Gelada",
      name: "Praga Gelada",
      description:
        "Ao abraçar o vazio congelante, o usuário rompe seus limites físicos, movendo-se como um vendaval cortante, fica mais rápido e causa mais dano",
      icon: "thermometer",
      cooldown: 16,
      ai: { type: "buff", range: 15 },
      cast(world, f) {
        setAnim(f, "cast", 0.45);
        addStatus(f, {
          kind: "en Garde",
          label: "En garde!",
          color: "#7dd3fc",
          t: 8,
          damage: 1.65,
          speed: 1.25,
          stacks: 1,
        });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: FUR, kind: "ring" });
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
          explode(world, f, f.team, 0, 0, { radius: 18, damage: 30, kb: 14, kbUp: 6, color: ICE });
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
