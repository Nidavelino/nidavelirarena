import type { CharacterDef } from "../types";
import { addStatus, after, burn, emit, explode, face, heal, setAnim, slow, spawnProjectile } from "../world";

const BLUE = 0x38bdf8;
/** Life the Heart Flame gives back. */
export const HEART_HEAL = 26;
/** Seconds Excalibur doubles his power. */
export const EXCALIBUR_TIME = 8;
/** Seconds he stays weakened after Excalibur. */
export const WEAK_TIME = 4;
export const PELLETS = 6;

/** Yukio, Fogo do Amanhecer: blue fire, a flying board and a form that burns him out. */
export const yukio: CharacterDef = {
  id: "yukio",
  name: "Yukio",
  title: "Fogo do Amanhecer",
  color: BLUE,
  maxHp: 110,
  speed: 7.8,
  defense: {
    kind: "dodge", name: "Prancha de Fogo Azul",
    description: "Sobe na prancha e desliza rapidamente para escapar do ataque.",
    anim: "dash", color: BLUE, cooldown: 2.1, hop: 2.2,
    onDodge(world, f) {
      if (f.dash) f.dash.speed = 31;
      // Reuse the existing board status so Yukio's 3D look shows his fire board during the dodge.
      addStatus(f, { kind: "prancha", label: "Prancha de Fogo Azul", color: "#38bdf8", t: 0.42, hover: 1.1 });
      emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius: 2, color: BLUE, kind: "ring" });
    },
  },
  basic: {
    name: "Punhos de Fogo Azul",
    damage: 10,
    range: 2.8,
    arc: 1.1,
    cooldown: 0.44,
    hitDelay: 0.12,
    kb: 4,
    anim: "slash",
  },
  abilities: [
    {
      id: "bola-de-fogo-azul",
      name: "Bola de Fogo Azul",
      description: "Uma bola de fogo azul que fere e deixa o alvo lento.",
      icon: "flame",
      cooldown: 4,
      ai: { type: "ranged", range: 22, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "throw", 0.45);
        f.busy = 0.35;
        after(world, f, 0.15, () => {
          spawnProjectile(world, f, {
            kind: "bluefire",
            speed: 20,
            radius: 0.7,
            damage: 15,
            kb: 4,
            life: 1.1,
            color: BLUE,
            onHit: (_w, _p, t) => slow(t, 2.5, 0.6),
          });
        });
      },
    },
    {
      id: "rajada-azul",
      name: "Rajada Azul",
      description: "Um leque curto de chamas, como um tiro de espingarda: devastador de perto.",
      icon: "target",
      cooldown: 6,
      ai: { type: "ranged", range: 8 },
      cast(world, f) {
        face(world, f, 14);
        setAnim(f, "shoot", 0.4);
        f.busy = 0.35;
        after(world, f, 0.12, () => {
          for (let i = 0; i < PELLETS; i++) {
            const angle = (i / (PELLETS - 1) - 0.5) * 0.7;
            spawnProjectile(world, f, {
              kind: "bluepellet",
              angle,
              speed: 34,
              radius: 0.35,
              damage: 6,
              kb: 3,
              life: 0.3,
              color: BLUE,
            });
          }
        });
      },
    },
    {
      id: "chama-do-coracao",
      name: "Chama do Coração",
      description: "Acende a chama no peito e recupera vida.",
      icon: "heart",
      cooldown: 12,
      ai: { type: "buff", range: 40, hpBelow: 0.6 },
      cast(world, f) {
        setAnim(f, "cast", 0.6);
        f.busy = 0.5;
        heal(world, f, HEART_HEAL);
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 2, color: BLUE, kind: "ring" });
      },
    },
    {
      id: "prancha-voadora",
      name: "Prancha Voadora",
      description: "Sobe numa prancha de fogo: voa e fica mais rápido por 4 segundos.",
      icon: "rocket",
      cooldown: 10,
      ai: { type: "buff", range: 30 },
      cast(world, f) {
        addStatus(f, { kind: "prancha", label: "Prancha Voadora", color: "#38bdf8", t: 4, hover: 1.5, speed: 2 });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 2.5, color: BLUE, kind: "ring" });
      },
    },
    {
      id: "excalibur",
      name: "Excalibur",
      description:
        "ULTIMATE. O corpo fica negro e as tatuagens brilham: o poder dobra por 8 segundos. Depois ele fica enfraquecido por 4 segundos.",
      icon: "sparkles",
      cooldown: 2,
      ai: { type: "buff", range: 16 },
      cast(world, f) {
        setAnim(f, "ult", 0.8);
        f.busy = 0.5;
        emit(world, { type: "text", fighterId: f.id, text: "Excalibur!", color: "#7dd3fc" });
        addStatus(f, {
          kind: "excalibur",
          label: "Excalibur",
          color: "#38bdf8",
          t: EXCALIBUR_TIME,
          damage: 2,
          speed: 1.15,
          onEnd(w, me) {
            addStatus(me, {
              kind: "exausto",
              label: "Enfraquecido",
              color: "#94a3b8",
              t: WEAK_TIME,
              damage: 0.6,
              speed: 0.8,
            });
            emit(w, { type: "burst", x: me.x, y: 0.5, z: me.z, radius: 2, color: 0x94a3b8, kind: "ring" });
          },
        });
        explode(world, f, f.team, f.x, f.z, { radius: 4.5, damage: 6, kb: 10, kbUp: 4, color: BLUE, kind: "ult" });
      },
    },
  ],
};
