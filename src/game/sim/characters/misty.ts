import type { AbilityDef, CharacterDef } from "../types";
import { addStatus, after, clampToArena, emit, explode, face, setAnim, spawnFighter, spawnProjectile, spawnZone } from "../world";

const LIGHT = 0xfef08a;
const GOLD = 0xfbbf24;
/** Seconds between the golden arrow's mark and its fall. */
export const GOLD_DELAY = 1;
export const GOLD_RADIUS = 2.8;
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

/** Second boss of the Arcanium tower: Draella's dark-haired mirror. No dash and no bleeding. Not playable. */
export const misty: CharacterDef = {
  id: "misty",
  name: "Misty",
  title: "A Arqueira Dourada",
  color: LIGHT,
  maxHp: 130,
  speed: 9.6,
  keepRange: 11,
  defense: { kind: "block", name: "Escudo Dourado", description: "Ergue um escudo de luz dourada que barra a maior parte do dano.", anim: "guard", color: 0xfde68a },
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
      id: "voleio-de-flechas",
      name: "Voleio de Flechas",
      description: "Cinco flechas de luz em leque.",
      icon: "arrow",
      cooldown: 5,
      ai: { type: "ranged", range: 15, minRange: 1 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "shoot", 0.4);
        f.busy = 0.3;
        after(world, f, 0.12, () => {
          for (const angle of [-0.3, -0.15, 0, 0.15, 0.3]) {
            spawnProjectile(world, f, { kind: "lightarrow", angle, speed: 34, radius: 0.4, damage: 7, kb: 2, life: 0.7, height: 1.5, color: LIGHT });
          }
        });
      },
    },
    {
      id: "flecha-dourada",
      name: "Flecha Dourada",
      description: "Atira para o céu uma grande flecha dourada. Ela marca o chão onde o inimigo está e cai ali logo depois.",
      icon: "target",
      cooldown: 6,
      ai: { type: "ranged", range: 30 },
      cast(world, f) {
        const e = face(world, f, 60);
        setAnim(f, "cast", 0.5);
        f.busy = 0.45;
        const at = e ? { x: e.x, z: e.z } : { x: f.x + Math.sin(f.yaw) * 8, z: f.z + Math.cos(f.yaw) * 8 };
        clampToArena(at);
        let fell = false;
        spawnZone(world, f, {
          kind: "goldmark",
          x: at.x,
          z: at.z,
          radius: GOLD_RADIUS,
          life: GOLD_DELAY + 0.4,
          interval: GOLD_DELAY,
          color: GOLD,
          onTick(w, zone) {
            if (fell) return;
            fell = true;
            explode(w, f, f.team, zone.x, zone.z, { radius: GOLD_RADIUS, damage: 20, kb: 6, kbUp: 7, color: GOLD });
          },
        });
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
