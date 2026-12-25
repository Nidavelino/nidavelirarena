import type { AbilityDef, CharacterDef } from "../types";
import {
  addStatus,
  after,
  damage,
  emit,
  enemiesOf,
  face,
  heal,
  melee,
  setAnim,
  spawnFighter,
  spawnProjectile,
  spawnZone,
  startDash,
  stun,
  tierOf,
} from "../world";

const SEA = 0x22d3ee;
const BEASTS = ["Tubarão", "Água-viva", "Totodile", "Baleia"];
export const WORD_STUN = 2;
export const SMOKE_HEAL = 12;

const none: AbilityDef = {
  id: "nada",
  name: "",
  description: "",
  icon: "",
  cooldown: 99,
  ai: { type: "melee", range: 0 },
  cast() {},
};

/** Zahir's green crocodile: walks, bites and dashes beside him. */
export const totodile: CharacterDef = {
  id: "totodile",
  name: "Totodile",
  title: "Fera Marinha",
  color: 0x22c55e,
  maxHp: 30,
  speed: 8.6,
  basic: { name: "Mordida", damage: 9, range: 2.5, arc: 1.2, cooldown: 0.65, hitDelay: 0.18, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "totodile-dash",
      name: "Bote",
      description: "",
      icon: "dash",
      cooldown: 3.5,
      ai: { type: "dash", range: 10, minRange: 3 },
      cast(world, f) {
        face(world, f, 14);
        setAnim(f, "dash", 0.35);
        f.busy = 0.35;
        startDash(f, { speed: 24, time: 0.3, damage: 11, kb: 6, radius: 1.5 });
      },
    },
    none,
    none,
    none,
    none,
  ],
};

export const zahir: CharacterDef = {
  id: "zahir",
  name: "Zahir",
  title: "O Rei",
  color: SEA,
  maxHp: 110,
  speed: 7.4,
  defense: {
    kind: "dodge",
    name: "Manobra de Prancha",
    description: "Desliza na prancha de surf para fora do golpe.",
    anim: "surf",
    color: 0x17a9bb,
  },
  basic: { name: "Adagas", damage: 9, range: 2.8, arc: 1.2, cooldown: 0.4, hitDelay: 0.11, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "fera-marinha",
      name: "Fera Marinha",
      description:
        "Invoca uma fera do mar. Quanto mais segurar, mais forte: tubarão muito rápido, água-viva que atordoa, o crocodilo Totodile que luta ao seu lado, e por fim a grande baleia.",
      icon: "fish",
      cooldown: 6,
      ai: { type: "ranged", range: 18, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "cast", 2);
      },
      charge: {
        max: 1.6,
        tiers: BEASTS,
        release(world, f, p) {
          face(world, f, 30);
          setAnim(f, "throw", 0.4);
          const tier = tierOf(p, 4);
          emit(world, { type: "text", fighterId: f.id, text: `${BEASTS[tier] ?? ""}!`, color: "#7dd3fc" });
          if (tier === 0) {
            spawnProjectile(world, f, {
              kind: "shark",
              speed: 44,
              radius: 0.9,
              damage: 14,
              kb: 7,
              life: 0.7,
              color: 0x94a3b8,
            });
          } else if (tier === 1) {
            spawnProjectile(world, f, {
              kind: "jelly",
              speed: 16,
              radius: 1.3,
              damage: 10,
              life: 1.6,
              color: 0xf0abfc,
              onHit: (_w, _p, target) => stun(target, 1.2, "Choque"),
            });
          } else if (tier === 2) {
            spawnFighter(world, totodile, f.team, f.x + Math.sin(f.yaw) * 2, f.z + Math.cos(f.yaw) * 2, f.yaw, {
              life: 9,
              allowed: [0],
            });
            emit(world, {
              type: "burst",
              x: f.x + Math.sin(f.yaw) * 2,
              y: 0.5,
              z: f.z + Math.cos(f.yaw) * 2,
              radius: 2,
              color: SEA,
              kind: "ring",
            });
          } else {
            spawnProjectile(world, f, {
              kind: "whale",
              speed: 12,
              radius: 2.7,
              damage: 28,
              kb: 16,
              life: 1.9,
              pierce: true,
              color: 0x3b82f6,
            });
          }
        },
      },
    },
    {
      id: "giro-adagas",
      name: "Giro das Adagas",
      description: "Gira com as duas adagas e corta três vezes tudo ao redor.",
      icon: "swords",
      cooldown: 6,
      ai: { type: "melee", range: 3.2 },
      cast(world, f) {
        setAnim(f, "spin", 0.6);
        f.busy = 0.6;
        for (const t of [0.1, 0.28, 0.46]) {
          after(world, f, t, () => {
            melee(world, f, { range: 3.7, arc: Math.PI, damage: 8, kb: 4 });
          });
        }
      },
    },
    {
      id: "surfe",
      name: "Investida Surfando",
      description: "Sobe na prancha e atravessa a arena numa onda, atropelando quem estiver na frente.",
      icon: "waves",
      cooldown: 6,
      ai: { type: "dash", range: 12, minRange: 4 },
      cast(world, f) {
        face(world, f, 16);
        setAnim(f, "surf", 0.5);
        f.busy = 0.45;
        startDash(f, { speed: 28, time: 0.42, damage: 14, kb: 9, radius: 1.8 });
        addStatus(f, { kind: "haste", label: "Na onda", color: "#22d3ee", t: 2.5, speed: 1.3 });
      },
    },
    {
      id: "fumaca",
      name: "Cortina de Fumaça",
      description:
        "Enche o lugar de fumaça: inimigos dentro ficam lentos e batem mais fraco; Zahir fica mais rápido e recupera um pouco de vida.",
      icon: "cloud",
      cooldown: 13,
      ai: { type: "zone", range: 6 },
      cast(world, f) {
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        addStatus(f, { kind: "chapado", label: "Embalo", color: "#bef264", t: 6, speed: 1.25 });
        heal(world, f, SMOKE_HEAL);
        spawnZone(world, f, {
          kind: "smoke",
          x: f.x,
          z: f.z,
          radius: 6.5,
          life: 7,
          interval: 0.4,
          color: 0xd4d4d8,
          onTick(_w, _z, inside) {
            for (const e of inside)
              addStatus(e, { kind: "cego", label: "Na fumaça", color: "#d4d4d8", t: 0.8, speed: 0.7, damage: 0.6 });
          },
        });
      },
    },
    {
      id: "palavra-de-poder",
      name: "Palavra de Poder",
      description: "ULTIMATE. Uma palavra do Rei atordoa por 2 segundos todos os inimigos por perto.",
      icon: "megaphone",
      cooldown: 2,
      ai: { type: "zone", range: 10 },
      cast(world, f) {
        setAnim(f, "ult", 0.7);
        f.busy = 0.5;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 13, color: 0xfde047, kind: "ult" });
        for (const e of enemiesOf(world, f)) {
          if (Math.hypot(e.x - f.x, e.z - f.z) > 13) continue;
          damage(world, f, e, 16, { heavy: true, color: 0xfde047 });
          stun(e, WORD_STUN, "Atordoado");
        }
      },
    },
  ],
};
