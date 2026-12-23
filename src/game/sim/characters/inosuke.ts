import type { CharacterDef } from "../types";
import { addStatus, after, bleed, clampToArena, damage, destroyProjectiles, emit, explode, face, melee, setAnim, startDash } from "../world";

const BOAR = 0x7dd3fc;
/** Seconds the instinct waits for a hit. */
export const INSTINCT_WINDOW = 1.2;
/** Reach of the winds that destroy projectiles. */
export const WIND_RADIUS = 8;

/** Inosuke, the wild swordsman: two serrated blades, a boar mask and no patience. */
export const inosuke: CharacterDef = {
  id: "inosuke",
  name: "Inosuke",
  title: "Espadachim Selvagem",
  color: BOAR,
  maxHp: 115,
  speed: 8.4,
  defense: { kind: "dodge", name: "Instinto Selvagem", description: "Um desvio curto e rápido para o lado que você anda; recarrega mais depressa que o dos outros.", anim: "dash", color: BOAR, cooldown: 1.4 },
  basic: { name: "Espadas Serrilhadas", damage: 11, range: 3.1, arc: 1.2, cooldown: 0.4, hitDelay: 0.11, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "investida-perfurante",
      name: "Investida Perfurante",
      description: "Avança de cabeça com as duas espadas e atravessa quem estiver na frente.",
      icon: "dash",
      cooldown: 5,
      ai: { type: "dash", range: 11, minRange: 2 },
      cast(world, f) {
        face(world, f, 16);
        setAnim(f, "dash", 0.3);
        f.busy = 0.32;
        startDash(f, { speed: 34, time: 0.28, damage: 18, kb: 8, radius: 2 });
      },
    },
    {
      id: "presas-serrilhadas",
      name: "Presas Serrilhadas",
      description: "Dois cortes largos que deixam o alvo sangrando.",
      icon: "swords",
      cooldown: 6,
      ai: { type: "melee", range: 3.6 },
      cast(world, f) {
        face(world, f, 8);
        setAnim(f, "slash2", 0.55);
        f.busy = 0.5;
        for (const t of [0.12, 0.34]) {
          after(world, f, t, () => melee(world, f, { range: 3.5, arc: 1.3, damage: 8, kb: 3, onHit: (e) => bleed(e, f, 5, 4) }));
        }
      },
    },
    {
      id: "esquiva-instintiva",
      name: "Esquiva Instintiva",
      description: "Por um instante sente o golpe antes de ele chegar: o próximo ataque erra, e ele surge nas costas do agressor com um corte.",
      icon: "wind",
      cooldown: 8,
      ai: { type: "melee", range: 5 },
      cast(world, f) {
        setAnim(f, "guard", INSTINCT_WINDOW);
        f.busy = 0.25;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 1.6, color: BOAR, kind: "ring" });
        addStatus(f, {
          kind: "instinto",
          label: "Instinto",
          color: "#7dd3fc",
          t: INSTINCT_WINDOW,
          counter(w, me, src) {
            me.x = src.x - Math.sin(src.yaw) * 1.8;
            me.z = src.z - Math.cos(src.yaw) * 1.8;
            clampToArena(me);
            me.yaw = Math.atan2(src.x - me.x, src.z - me.z);
            setAnim(me, "slash2", 0.4);
            emit(w, { type: "text", fighterId: me.id, text: "Instinto!", color: "#bae6fd" });
            emit(w, { type: "slash", fighterId: me.id, range: 3.4, arc: 1.3, color: BOAR });
            damage(w, me, src, 14, { kb: 7, heavy: true });
          },
        });
      },
    },
    {
      id: "sopro-da-fera",
      name: "Sopro da Fera",
      description: "Gira as espadas e ergue ventos que destroem os projéteis em volta e empurram quem está perto.",
      icon: "wind",
      cooldown: 9,
      ai: { type: "zone", range: 6 },
      cast(world, f) {
        setAnim(f, "spin", 0.5);
        f.busy = 0.4;
        destroyProjectiles(world, f.team, f.x, f.z, WIND_RADIUS);
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: WIND_RADIUS, color: 0xe0f2fe, kind: "ring" });
        explode(world, f, f.team, f.x, f.z, { radius: 5, damage: 10, kb: 13, kbUp: 4, color: 0xe0f2fe, kind: "ring" });
      },
    },
    {
      id: "tornado-selvagem",
      name: "Tornado Selvagem",
      description: "ULTIMATE. Vira um tornado de lâminas e voa em cima do alvo, cortando seis vezes.",
      icon: "spin",
      cooldown: 2,
      ai: { type: "dash", range: 16 },
      cast(world, f) {
        setAnim(f, "spin", 1.15);
        f.busy = 1.15;
        emit(world, { type: "text", fighterId: f.id, text: "Tornado Selvagem!", color: "#bae6fd" });
        addStatus(f, { kind: "tornado", label: "Tornado Selvagem", color: "#7dd3fc", t: 1.15, hover: 1.2, resist: 0.6 });
        for (let i = 0; i < 6; i++) {
          after(world, f, 0.1 + i * 0.17, () => {
            face(world, f, 60);
            if (i % 2 === 0) startDash(f, { speed: 20, time: 0.3, damage: 0, kb: 0, radius: 0 });
            const last = i === 5;
            melee(world, f, { range: 3.4, arc: Math.PI, damage: 8, kb: last ? 12 : 2, kbUp: last ? 7 : 0, heavy: last });
          });
        }
      },
    },
  ],
};
