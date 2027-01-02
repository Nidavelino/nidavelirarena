import type { CharacterDef, Fighter, World } from "../types";
import {
  addStatus,
  after,
  clampToArena,
  emit,
  explode,
  face,
  nearestEnemy,
  setAnim,
  spawnProjectile,
  spawnZone,
  startDash,
} from "../world";

const CRIMSON = 0xdc143c;
const LIGHT = 0xfff3b0;
const FIRE = 0xff652d;
/** Hit points of the second life bar. */
export const SECOND_BAR = 100;
/** Seconds between a pillar's mark and its eruption. */
export const PILLAR_DELAY = 0.9;

function risen(f: Fighter): boolean {
  return f.vars["phase"] === 2;
}

function pillar(world: World, f: Fighter, x: number, z: number, dmg: number): void {
  const at = { x, z };
  clampToArena(at);
  let burst = false;
  spawnZone(world, f, {
    kind: "firepillar",
    x: at.x,
    z: at.z,
    radius: 2.2,
    life: PILLAR_DELAY + 0.5,
    interval: PILLAR_DELAY,
    color: FIRE,
    onTick(w, zone) {
      if (burst) return;
      burst = true;
      explode(w, f, f.team, zone.x, zone.z, { radius: 2.4, damage: dmg, kb: 4, kbUp: 9, color: FIRE });
    },
  });
}

/** Last boss of the Arcanium tower: two life bars. Not playable. */
export const lucifer: CharacterDef = {
  id: "lucifer",
  name: "Lúcifer",
  title: "O Anjo Caído",
  color: CRIMSON,
  maxHp: 200,
  speed: 7.2,
  lives: 2,
  defense: {
    kind: "block",
    name: "Asas do Caído",
    description: "Fecha as asas à frente do corpo e barra a maior parte do dano.",
    anim: "guard",
    color: 0xdc143c,
  },
  basic: {
    name: "Lâmina de Luz",
    damage: 12,
    range: 3.6,
    arc: 1.1,
    cooldown: 0.6,
    hitDelay: 0.18,
    kb: 6,
    anim: "slash",
  },
  onLastHit(world, f) {
    if (risen(f)) return false;
    // The second bar: the shirt tears and he comes back stronger.
    f.vars["phase"] = 2;
    f.maxHp = SECOND_BAR;
    f.hp = SECOND_BAR;
    f.statuses = [];
    f.dash = null;
    f.charging = null;
    addStatus(f, { kind: "ira", label: "Ira do Caído", color: "#dc143c", t: 9999, damage: 1.3, speed: 1.12 });
    addStatus(f, { kind: "renascer", label: "Renascendo", color: "#fff3b0", t: 1.5, resist: 0 });
    setAnim(f, "ult", 1.2);
    f.busy = 1.2;
    emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 6, color: CRIMSON, kind: "ult" });
    emit(world, { type: "text", fighterId: f.id, text: "Agora, de verdade.", color: "#fca5a5" });
    explode(world, f, f.team, f.x, f.z, { radius: 6.5, damage: 6, kb: 18, kbUp: 6, color: CRIMSON, kind: "ring" });
    return true;
  },
  abilities: [
    {
      id: "lancas-de-luz",
      name: "Lanças de Luz",
      description: "Um leque de lanças de luz.",
      icon: "sparkles",
      cooldown: 4,
      ai: { type: "ranged", range: 26, minRange: 3 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "throw", 0.5);
        f.busy = 0.4;
        after(world, f, 0.2, () => {
          const angles = risen(f) ? [-0.36, -0.18, 0, 0.18, 0.36] : [-0.2, 0, 0.2];
          for (const angle of angles)
            spawnProjectile(world, f, {
              kind: "lightarrow",
              angle,
              speed: 27,
              radius: 0.45,
              damage: 10,
              kb: 3,
              life: 30.6 / 27, // Preserve the original range at the slower speed.
              height: 1.4,
              color: LIGHT,
            });
        });
      },
    },
    {
      id: "pilares-de-fogo",
      name: "Pilares de Fogo",
      description: "Marca o chão em linha; de cada marca sobe um pilar de fogo.",
      icon: "flame",
      cooldown: 7,
      ai: { type: "ranged", range: 24 },
      cast(world, f) {
        const e = face(world, f, 60);
        setAnim(f, "cast", 0.6);
        f.busy = 0.5;
        const dist = e ? Math.hypot(e.x - f.x, e.z - f.z) : 8;
        const n = risen(f) ? 5 : 3;
        for (let i = 0; i < n; i++) {
          const d = dist - (n - 1 - i) * 3.2;
          after(world, f, i * 0.16, () => pillar(world, f, f.x + Math.sin(f.yaw) * d, f.z + Math.cos(f.yaw) * d, 15));
        }
      },
    },
    {
      id: "rasante",
      name: "Rasante",
      description: "Sobe e mergulha em cima do inimigo.",
      icon: "dash",
      cooldown: 8,
      ai: { type: "dash", range: 20, minRange: 5 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "cast", 0.6);
        f.busy = 0.95;
        addStatus(f, { kind: "rasante", label: "Rasante", color: "#dc143c", t: 0.6, hover: 3.2 });
        after(world, f, 0.55, () => {
          face(world, f, 60);
          f.statuses = f.statuses.filter((s) => s.kind !== "rasante");
          f.y = 1.4;
          f.vy = -6;
          setAnim(f, "dash", 0.4);
          startDash(f, { speed: 34, time: 0.38, damage: risen(f) ? 22 : 18, kb: 12, radius: 2.1 });
        });
      },
    },
    {
      id: "voo-do-caido",
      name: "Voo do Caído",
      description: "Voa por 3,5 segundos e lança 3 colunas de luz sobre o inimigo, ou 4 na segunda fase.",
      icon: "rocket",
      cooldown: 12,
      ai: { type: "buff", range: 22 },
      cast(world, f) {
        setAnim(f, "cast", 0.4);
        addStatus(f, { kind: "voo", label: "Voo do Caído", color: "#dc143c", t: 3.5, hover: 2.7, speed: 1.25 });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 3, color: CRIMSON, kind: "ring" });
        const n = risen(f) ? 4 : 3;
        for (let i = 0; i < n; i++) {
          after(world, f, 0.5 + i * 0.75, () => {
            const e = nearestEnemy(world, f);
            if (!e) return;
            const x = e.x;
            const z = e.z;
            emit(world, { type: "burst", x, y: 0, z, radius: 1.9, color: LIGHT, kind: "ring" });
            after(world, f, 0.45, () =>
              explode(world, f, f.team, x, z, { radius: 2, damage: 8, kb: 3, color: LIGHT, kind: "bolt" }),
            );
          });
        }
      },
    },
    {
      id: "juizo-final",
      name: "Juízo Final",
      description: "ULTIMATE. Sobe aos céus, cobre a arena de pilares de fogo e desce numa explosão.",
      icon: "flame",
      cooldown: 2,
      ai: { type: "ranged", range: 40 },
      cast(world, f) {
        setAnim(f, "ult", 1);
        f.busy = 0.9;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 5, color: CRIMSON, kind: "ult" });
        emit(world, { type: "text", fighterId: f.id, text: "Juízo Final!", color: "#fca5a5" });
        addStatus(f, { kind: "voo", label: "Juízo Final", color: "#dc143c", t: 3.1, hover: 4, speed: 1.2 });
        for (let i = 0; i < 8; i++) {
          after(world, f, 0.3 + i * 0.3, () => {
            const e = nearestEnemy(world, f);
            if (!e) return;
            const a = world.rng() * Math.PI * 2;
            const d = i % 2 === 0 ? 0 : 2 + world.rng() * 2.5;
            pillar(world, f, e.x + Math.sin(a) * d, e.z + Math.cos(a) * d, 12);
          });
        }
        after(world, f, 3.2, () =>
          explode(world, f, f.team, f.x, f.z, { radius: 6.5, damage: 20, kb: 14, kbUp: 8, color: CRIMSON }),
        );
      },
    },
  ],
};
