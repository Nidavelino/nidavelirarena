import type { AbilityDef, CharacterDef } from "../types";
import {
  addStatus,
  after,
  damage,
  emit,
  enemiesOf,
  face,
  melee,
  setAnim,
  spawnFighter,
  spawnProjectile,
  spawnZone,
  startDash,
  stun,
  tierOf,
} from "../world";

const WATER = 0x38bdf8;
const POISON = 0x4ade80;
const BEASTS = ["Gavião", "Dragão de Komodo", "Urso Polar", "Titanoboa"];
export const KAHEL_WORD_STUN = 2;

const none: AbilityDef = {
  id: "nada",
  name: "",
  description: "",
  icon: "",
  cooldown: 99,
  ai: { type: "melee", range: 0 },
  cast() {},
};

/** Urso Polar aliado do Kahel: anda e luta ao lado dele. */
export const ursoPolar: CharacterDef = {
  id: "urso-polar",
  name: "Urso Polar",
  title: "Fera Insular",
  color: 0xe2e8f0,
  maxHp: 50,
  speed: 7.2,
  basic: { name: "Patada", damage: 10, range: 2.6, arc: 1.3, cooldown: 0.7, hitDelay: 0.18, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "urso-investida",
      name: "Investida",
      description: "",
      icon: "dash",
      cooldown: 4,
      ai: { type: "dash", range: 9, minRange: 3 },
      cast(world, f) {
        face(world, f, 14);
        setAnim(f, "dash", 0.35);
        f.busy = 0.35;
        startDash(f, { speed: 20, time: 0.3, damage: 12, kb: 7, radius: 1.6 });
      },
    },
    none,
    none,
    none,
    none,
  ],
};

export const kahel: CharacterDef = {
  id: "kahel",
  name: "Khael",
  title: "O Lado Sombrio",
  color: 0xb91c1c,
  maxHp: 115,
  speed: 6.4,
  defense: {
    kind: "dodge",
    name: "Prodígio Marinho",
    description: "Surfa rápiadamemte para sair do alcance do golpe.",
    anim: "surf",
    color: 0x94a3b8,
  },
  basic: { name: "Bengala", damage: 9, range: 3.0, arc: 1.25, cooldown: 0.48, hitDelay: 0.14, kb: 3.5, anim: "slash" },
  abilities: [
    {
      id: "fera-insular",
      name: "Fera Náutica",
      description:
        "Invoca uma fera Náutica. Quanto mais segurar, mais forte: Gavião certeiro, Dragão de Komodo que envenena, Urso Polar aliado e a Titanoboa que atordoa.",
      icon: "fish",
      cooldown: 8,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "cast", 2);
      },
      charge: {
        max: 1.8,
        tiers: BEASTS,
        release(world, f, p) {
          face(world, f, 30);
          setAnim(f, "throw", 0.4);
          const tier = tierOf(p, 4);
          emit(world, { type: "text", fighterId: f.id, text: `${BEASTS[tier] ?? ""}!`, color: "#fca5a5" });
          if (tier === 0) {
            spawnProjectile(world, f, {
              kind: "hawk",
              speed: 40,
              radius: 0.8,
              damage: 13,
              kb: 4,
              life: 0.8,
              color: 0x78350f,
            });
          } else if (tier === 1) {
            spawnProjectile(world, f, {
              kind: "komodo",
              speed: 20,
              radius: 1.1,
              damage: 12,
              life: 1.4,
              color: POISON,
              onHit: (_w, _p, target) =>
                addStatus(target, {
                  kind: "poison",
                  label: "Veneno",
                  color: "#4ade80",
                  t: 4,
                  dps: 3,
                  acc: 0,
                  srcId: f.id,
                }),
            });
          } else if (tier === 2) {
            const sx = f.x + Math.sin(f.yaw) * 2;
            const sz = f.z + Math.cos(f.yaw) * 2;
            spawnFighter(world, ursoPolar, f.team, sx, sz, f.yaw, { life: 10, allowed: [0] });
            emit(world, { type: "burst", x: sx, y: 0.5, z: sz, radius: 2.2, color: 0xe2e8f0, kind: "ring" });
          } else {
            spawnProjectile(world, f, {
              kind: "titanoboa",
              speed: 14,
              radius: 1.9,
              damage: 24,
              kb: 8,
              life: 1.8,
              pierce: true,
              color: 0x15803d,
              onHit: (_w, _p, target) => stun(target, 1.8, "Constrição"),
            });
          }
        },
      },
    },
    {
      id: "bengala-da-morte",
      name: "Bengala da Morte",
      description:
        "Carrega a bengala: golpe no chão com dano em área ao redor, ou uma esfera verde que envenena ao segurar mais.",
      icon: "swords",
      cooldown: 4,
      ai: { type: "melee", range: 4.5 },
      cast(world, f) {
        face(world, f, 18);
        setAnim(f, "cast", 1.5);
      },
      charge: {
        max: 1.2,
        tiers: ["Golpe no Chão", "Esfera Venenosa"],
        release(world, f, p) {
          face(world, f, 20);
          const tier = tierOf(p, 2);
          if (tier === 0) {
            setAnim(f, "slash", 0.35);
            f.busy = 0.3;
            emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 5, color: POISON, kind: "ring" });
            for (const e of enemiesOf(world, f)) {
              if (Math.hypot(e.x - f.x, e.z - f.z) > 5) continue;
              damage(world, f, e, 14, { kb: 6, color: POISON });
            }
          } else {
            setAnim(f, "throw", 0.4);
            f.busy = 0.3;
            spawnProjectile(world, f, {
              kind: "poison-orb",
              speed: 24,
              radius: 0.9,
              damage: 14,
              life: 1.3,
              color: POISON,
              onHit: (_w, _p, target) =>
                addStatus(target, {
                  kind: "poison",
                  label: "Veneno",
                  color: "#4ade80",
                  t: 5,
                  dps: 4,
                  acc: 0,
                  srcId: f.id,
                }),
            });
          }
        },
      },
    },
    {
      id: "laser-de-agua",
      name: "Laser de Água",
      description: "Mira por um instante e dispara rapidamente um par de lasers de água azuis pelos olhos.",
      icon: "crosshair",
      cooldown: 10,
      ai: { type: "ranged", range: 24, minRange: 4 },
      cast(world, f) {
        face(world, f, 28);
        setAnim(f, "cast", 0.75);
        f.busy = 0.65;
        f.rootT = 0.55;
        for (const delay of [0.35, 0.5]) {
          after(world, f, delay, () => {
            face(world, f, 28);
            spawnProjectile(world, f, {
              kind: "water-laser",
              speed: 56,
              radius: 0.5,
              damage: 11,
              kb: 4,
              life: 0.65,
              height: 2.0 - f.y,
              color: WATER,
            });
          });
        }
      },
    },
    {
      id: "espelho-kahel",
      name: "Espelho",
      description: "Copia e usa na hora a habilidade 3 do adversário.",
      icon: "copy",
      cooldown: 10,
      ai: { type: "ranged", range: 20 },
      cast(world, f) {
        const foes = enemiesOf(world, f).filter((e) => !e.summon);
        foes.sort((a, b) => Math.hypot(a.x - f.x, a.z - f.z) - Math.hypot(b.x - f.x, b.z - f.z));
        const copied = foes[0]?.def.abilities[2];
        if (!copied) {
          setAnim(f, "cast", 0.3);
          return;
        }
        emit(world, { type: "text", fighterId: f.id, text: `Copiou: ${copied.name}`, color: "#fca5a5" });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 1.8, color: POISON, kind: "ring" });
        copied.cast(world, f);
        const ch = copied.charge;
        if (ch) after(world, f, 0.3, () => ch.release(world, f, 0.6));
      },
    },
    {
      id: "palavra-de-poder-kahel",
      name: "Palavra de Poder",
      description: "ULTIMATE. Uma palavra do Rei atordoa por 2 segundos todos os inimigos por perto.",
      icon: "megaphone",
      cooldown: 20,
      ai: { type: "zone", range: 10 },
      cast(world, f) {
        setAnim(f, "ult", 0.7);

        f.busy = 0.5;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 13, color: 0xfde047, kind: "ult" });
        for (const e of enemiesOf(world, f)) {
          if (Math.hypot(e.x - f.x, e.z - f.z) > 13) continue;
          damage(world, f, e, 16, { heavy: true, color: 0xfde047 });
          stun(e, KAHEL_WORD_STUN, "Atordoado");
        }
      },
    },
  ],
};
