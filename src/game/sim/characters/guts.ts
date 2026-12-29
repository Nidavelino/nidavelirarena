import type { CharacterDef } from "../types";
import { addStatus, after, emit, explode, face, melee, setAnim, spawnProjectile, startDash } from "../world";

const STORM = 0x4cc9ff;

export const guts: CharacterDef = {
  id: "guts",
  name: "Guts",
  title: "O Dragão do Leste",
  color: STORM,
  maxHp: 135,
  speed: 6.6,
  defense: {
    kind: "dodge",
    name: "Passo Largo",
    description: "Dá um passo amplo e pesado na direção escolhida para escapar do golpe.",
    anim: "dash",
    color: 0x4cc9ff,
    cooldown: 2.2,
    onDodge(_world, f) { if (f.dash) f.dash.speed = 30; },
  },
  basic: { name: "Espadão", damage: 13, range: 3.4, arc: 1.2, cooldown: 0.62, hitDelay: 0.2, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "corte-pesado",
      name: "Corte Pesado",
      description: "Ergue o espadão e desce com tudo: dano alto e joga o inimigo longe.",
      icon: "sword",
      cooldown: 5,
      ai: { type: "melee", range: 3.6 },
      cast(world, f) {
        face(world, f, 9);
        setAnim(f, "heavy", 0.75);
        f.busy = 0.7;
        f.rootT = 0.6;
        after(world, f, 0.42, () => {
          melee(world, f, { range: 4.1, arc: 1.0, damage: 28, kb: 14, kbUp: 6, heavy: true });
          emit(world, {
            type: "burst",
            x: f.x + Math.sin(f.yaw) * 3,
            y: 0,
            z: f.z + Math.cos(f.yaw) * 3,
            radius: 2,
            color: STORM,
            kind: "bolt",
          });
        });
      },
    },
    {
      id: "corte-giratorio",
      name: "Corte Giratório",
      description: "Gira com o espadão e acerta duas vezes tudo ao redor.",
      icon: "spin",
      cooldown: 7,
      ai: { type: "melee", range: 3.8 },
      cast(world, f) {
        setAnim(f, "spin", 0.7);
        f.busy = 0.7;
        for (const t of [0.14, 0.44]) {
          after(world, f, t, () => {
            melee(world, f, { range: 4.3, arc: Math.PI, damage: 12, kb: 6 });
          });
        }
      },
    },
    {
      id: "investida",
      name: "Investida",
      description: "Avança em linha reta e atropela quem estiver no caminho.",
      icon: "dash",
      cooldown: 6,
      ai: { type: "dash", range: 11, minRange: 4 },
      cast(world, f) {
        face(world, f, 16);
        setAnim(f, "dash", 0.42);
        f.busy = 0.42;
        startDash(f, { speed: 30, time: 0.36, damage: 16, kb: 10, radius: 1.7 });
      },
    },
    {
      id: "furia-draconica",
      name: "Fúria do Dragão Elétrico",
      description: "O raio do dragão envolve o espadão: 35% a mais de dano por 8 segundos.",
      icon: "bolt",
      cooldown: 14,
      ai: { type: "buff", range: 12 },
      cast(world, f) {
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        addStatus(f, { kind: "dragonpower", label: "Fúria do Dragão", color: "#4cc9ff", t: 8, damage: 1.65 });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 3, color: STORM, kind: "bolt" });
      },
    },
    {
      id: "esfera-draconica",
      name: "Esfera de Sopro Elétrico",
      description:
        "ULTIMATE. Dispara uma esfera de raio dracônico que atravessa a arena, fere quem toca e explode no fim.",
      icon: "orb",
      cooldown: 2,
      ai: { type: "ranged", range: 26 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "ult", 0.85);
        f.busy = 0.8;
        f.rootT = 0.7;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: STORM, kind: "ult" });
        after(world, f, 0.55, () => {
          spawnProjectile(world, f, {
            kind: "orb",
            speed: 13,
            radius: 2.3,
            damage: 10,
            life: 2.6,
            height: 1.6,
            pierce: true,
            tickInterval: 0.2,
            onExpire(w, p) {
              explode(w, f, p.team, p.x, p.z, { radius: 6.5, damage: 26, kb: 14, kbUp: 7, color: STORM, kind: "bolt" });
            },
          });
        });
      },
    },
  ],
};
