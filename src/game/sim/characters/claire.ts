import type { CharacterDef } from "../types";
import { addStatus, after, damage, enemiesOf, emit, explode, face, heal, melee, setAnim, spawnProjectile, spawnZone } from "../world";

const BLOOD = 0xff2d55;

export const claire: CharacterDef = {
  id: "claire",
  name: "Claire",
  title: "Alquimista de Sangue",
  color: BLOOD,
  maxHp: 100,
  speed: 7.6,
  basic: { name: "Bisturi", damage: 8, range: 2.7, arc: 1.15, cooldown: 0.42, hitDelay: 0.12, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "injecao",
      name: "Injeção Aleatória",
      description: "Aplica uma seringa ao acaso: cura, velocidade, força ou veneno nos seus golpes.",
      icon: "syringe",
      cooldown: 8,
      ai: { type: "buff", range: 16 },
      cast(world, f) {
        setAnim(f, "inject", 0.45);
        f.busy = 0.3;
        const roll = Math.floor(world.rng() * 4);
        if (roll === 0) {
          heal(world, f, 24);
          emit(world, { type: "text", fighterId: f.id, text: "Cura!", color: "#4ade80" });
        } else if (roll === 1) {
          addStatus(f, { kind: "haste", label: "Velocidade", color: "#38bdf8", t: 6, speed: 1.45 });
          emit(world, { type: "text", fighterId: f.id, text: "Velocidade!", color: "#38bdf8" });
        } else if (roll === 2) {
          addStatus(f, { kind: "might", label: "Força", color: "#fb923c", t: 6, damage: 1.4 });
          emit(world, { type: "text", fighterId: f.id, text: "Força!", color: "#fb923c" });
        } else {
          addStatus(f, { kind: "venom", label: "Lâmina Venenosa", color: "#a3e635", t: 7, applyPoison: { dps: 5, t: 4 } });
          emit(world, { type: "text", fighterId: f.id, text: "Veneno!", color: "#a3e635" });
        }
      },
    },
    {
      id: "corte-vampirico",
      name: "Corte Vampírico",
      description: "Um corte largo que devolve como vida todo o dano causado.",
      icon: "droplets",
      cooldown: 6,
      ai: { type: "melee", range: 3.2 },
      cast(world, f) {
        face(world, f, 9);
        setAnim(f, "slash2", 0.5);
        f.busy = 0.4;
        after(world, f, 0.16, () => {
          melee(world, f, { range: 3.5, arc: 1.4, damage: 18, kb: 5, lifesteal: 1, heavy: true });
        });
      },
    },
    {
      id: "agulhas",
      name: "Agulhas",
      description: "Arremessa três agulhas em leque.",
      icon: "needles",
      cooldown: 5,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.4);
        f.busy = 0.28;
        after(world, f, 0.12, () => {
          for (const angle of [-0.13, 0, 0.13]) {
            spawnProjectile(world, f, { kind: "needle", angle, speed: 32, radius: 0.35, damage: 8, kb: 2, life: 0.75 });
          }
        });
      },
    },
    {
      id: "nevoa",
      name: "Névoa de Gelo de Sangue",
      description: "Cria uma névoa que congela por um instante, depois deixa lento e fere quem ficar dentro.",
      icon: "mist",
      cooldown: 12,
      ai: { type: "zone", range: 11 },
      cast(world, f) {
        const target = face(world, f, 12);
        setAnim(f, "cast", 0.5);
        f.busy = 0.4;
        const x = target ? target.x : f.x + Math.sin(f.yaw) * 6;
        const z = target ? target.z : f.z + Math.cos(f.yaw) * 6;
        after(world, f, 0.25, () => {
          const zone = spawnZone(world, f, {
            kind: "mist",
            x,
            z,
            radius: 5.5,
            life: 5,
            interval: 0.5,
            onTick(w, zn, inside) {
              for (const e of inside) {
                addStatus(e, { kind: "slow", label: "Lento", color: "#7dd3fc", t: 0.8, speed: 0.5 });
                damage(w, f, e, 4, { fromX: zn.x, fromZ: zn.z, heavy: false });
              }
            },
          });
          emit(world, { type: "burst", x, y: 0.5, z, radius: zone.radius, color: 0xff6b8a, kind: "ring" });
          for (const e of enemiesOf(world, f)) {
            if (Math.hypot(e.x - x, e.z - z) <= zone.radius) {
              addStatus(e, { kind: "frozen", label: "Congelado", color: "#bae6fd", t: 0.9, stun: true });
            }
          }
        });
      },
    },
    {
      id: "forma-quimerica",
      name: "Forma Quimérica",
      description: "ULTIMATE. Por 10 segundos fica mais rápida, mais forte, ataca mais depressa e rouba vida.",
      icon: "wolf",
      cooldown: 2,
      ai: { type: "buff", range: 14 },
      cast(world, f) {
        setAnim(f, "ult", 0.7);
        f.busy = 0.5;
        addStatus(f, { kind: "wolf", label: "Forma Quimérica", color: "#ff2d55", t: 10, speed: 1.45, damage: 1.6, attackSpeed: 1.5, lifesteal: 0.25 });
        explode(world, f, f.team, f.x, f.z, { radius: 5, damage: 10, kb: 12, kbUp: 5, color: BLOOD, kind: "ult" });
      },
    },
  ],
};
