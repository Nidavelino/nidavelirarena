import type { AbilityDef, CharacterDef } from "../types";
import { addStatus, after, bleed, emit, face, nearestEnemy, setAnim, spawnFighter, spawnProjectile, startDash } from "../world";

const LIGHT = 0xfef08a;
/** Seconds the ship stays in the fight. */
export const SHIP_TIME = 14;

const none: AbilityDef = { id: "nada", name: "", description: "", icon: "", cooldown: 99, ai: { type: "melee", range: 0 }, cast() {} };

/** Misty's ultimate: a small ship that hovers, keeps its distance and shoots. */
export const nave: CharacterDef = {
  id: "nave",
  name: "Nave de Luz",
  title: "Aliada",
  color: LIGHT,
  maxHp: 70,
  speed: 7,
  keepRange: 9,
  basic: { name: "", damage: 0, range: 2, arc: 1, cooldown: 1, hitDelay: 0.2, kb: 0, anim: "slash" },
  abilities: [
    {
      id: "nave-rajada",
      name: "Rajada",
      description: "",
      icon: "target",
      cooldown: 1.6,
      ai: { type: "ranged", range: 22 },
      cast(world, f) {
        face(world, f, 40);
        f.busy = 0.5;
        for (let i = 0; i < 3; i++) {
          after(world, f, 0.1 + i * 0.14, () => {
            face(world, f, 40);
            spawnProjectile(world, f, { kind: "lightarrow", from: { x: f.x, z: f.z, yaw: f.yaw }, speed: 40, radius: 0.35, damage: 5, life: 0.8, height: 1.5, color: LIGHT });
          });
        }
      },
    },
    none,
    none,
    none,
    none,
  ],
  onSpawn(_world, f) {
    addStatus(f, { kind: "flutuar", label: "Voando", color: "#fef08a", t: 9999, hover: 1.4 });
  },
};

/** Second boss of the Arcanium tower: Draella's dark-haired mirror. Not playable. */
export const misty: CharacterDef = {
  id: "misty",
  name: "Misty",
  title: "A Arqueira da Luz",
  color: LIGHT,
  maxHp: 170,
  speed: 9.6,
  keepRange: 11,
  basic: { name: "Lâmina", damage: 9, range: 3.0, arc: 1.0, cooldown: 0.42, hitDelay: 0.12, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "flechas-de-luz",
      name: "Flechas de Luz",
      description: "Quatro flechas de luz seguidas, de longe.",
      icon: "arrow",
      cooldown: 2.6,
      ai: { type: "ranged", range: 28, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.6);
        f.busy = 0.55;
        for (let i = 0; i < 4; i++) {
          after(world, f, 0.1 + i * 0.11, () => {
            face(world, f, 40);
            spawnProjectile(world, f, { kind: "lightarrow", speed: 46, radius: 0.35, damage: 7, kb: 2, life: 0.8, height: 1.5, color: LIGHT });
          });
        }
      },
    },
    {
      id: "leque-de-adagas",
      name: "Leque de Adagas",
      description: "Cinco adagas em leque que deixam sangrando.",
      icon: "sword",
      cooldown: 5,
      ai: { type: "ranged", range: 15, minRange: 1 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.4);
        f.busy = 0.3;
        after(world, f, 0.12, () => {
          for (const angle of [-0.3, -0.15, 0, 0.15, 0.3]) {
            spawnProjectile(world, f, { kind: "dagger", angle, speed: 30, radius: 0.4, damage: 7, kb: 2, life: 0.7, color: 0xe5e7eb, onHit: (_w, _p, t) => bleed(t, f, 4, 3) });
          }
        });
      },
    },
    {
      id: "passo-de-luz",
      name: "Passo de Luz",
      description: "Um salto rápido para longe de quem chega perto.",
      icon: "dash",
      cooldown: 3,
      ai: { type: "melee", range: 6 },
      cast(world, f) {
        const e = nearestEnemy(world, f);
        if (e) f.yaw = Math.atan2(f.x - e.x, f.z - e.z) + (world.rng() < 0.5 ? 0.9 : -0.9);
        setAnim(f, "dash", 0.3);
        f.busy = 0.28;
        startDash(f, { speed: 32, time: 0.28, damage: 0, kb: 0, radius: 0 });
      },
    },
    {
      id: "flecha-solar",
      name: "Flecha Solar",
      description: "Uma flecha grande que atravessa e ofusca.",
      icon: "sparkles",
      cooldown: 9,
      ai: { type: "ranged", range: 24, minRange: 3 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.8);
        f.busy = 0.7;
        f.rootT = 0.6;
        after(world, f, 0.5, () => {
          face(world, f, 40);
          spawnProjectile(world, f, {
            kind: "lightlance",
            speed: 36,
            radius: 0.8,
            damage: 18,
            kb: 6,
            life: 1,
            height: 1.4,
            pierce: true,
            color: LIGHT,
            onHit: (_w, _p, t) => addStatus(t, { kind: "ofuscado", label: "Ofuscado", color: "#fef08a", t: 0.8, stun: true }),
          });
        });
      },
    },
    {
      id: "nave-de-luz",
      name: "Nave de Luz",
      description: "ULTIMATE. Chama uma nave que atira várias vezes e luta ao lado dela.",
      icon: "rocket",
      cooldown: 2,
      ai: { type: "buff", range: 40 },
      cast(world, f) {
        setAnim(f, "ult", 0.8);
        f.busy = 0.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: LIGHT, kind: "ult" });
        emit(world, { type: "text", fighterId: f.id, text: "Nave de Luz!", color: "#fef08a" });
        spawnFighter(world, nave, f.team, f.x - Math.sin(f.yaw) * 3, f.z - Math.cos(f.yaw) * 3, f.yaw, { life: SHIP_TIME, allowed: [0] });
      },
    },
  ],
};
