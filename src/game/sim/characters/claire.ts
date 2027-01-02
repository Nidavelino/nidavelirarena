import type { CharacterDef } from "../types";
import { addStatus, after, damage, enemiesOf, emit, explode, face, heal, setAnim, spawnProjectile, spawnZone } from "../world";

const BLOOD = 0xff2d55;
/** Seconds as a child after the Chimeric Form ends, without abilities. */
export const CHILD_TIME = 2;
export const NEEDLES = 6;
/** Seconds the Chimeric Form lasts. */
export const CHIMERA_TIME = 5;

export const claire: CharacterDef = {
  id: "claire",
  name: "Claire",
  title: "Alquimista de Sangue",
  color: BLOOD,
  maxHp: 100,
  speed: 7.6,
  defense: { kind: "dodge", name: "Salto de Esquiva", description: "Salta para o lado que você anda; os golpes passam direto por um instante.", anim: "hop", color: 0xff2d55, hop: 7 },
  basic: { name: "Bisturi", damage: 8, range: 2.7, arc: 1.15, cooldown: 0.42, hitDelay: 0.12, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "injecao",
      name: "Injeção Aleatória",
      description: "Aplica uma seringa ao acaso: cura, velocidade, força ou veneno nos golpes. Segure o botão para um efeito mais forte.",
      icon: "syringe",
      cooldown: 8,
      ai: { type: "buff", range: 16 },
      cast(_world, f) {
        setAnim(f, "inject", 1.4);
      },
      charge: {
        max: 1.2,
        tiers: ["Dose fraca", "Dose forte", "Dose máxima"],
        release(world, f, p) {
          setAnim(f, "inject", 0.35);
          const roll = Math.floor(world.rng() * 4);
          if (roll === 0) {
            heal(world, f, 16 + 18 * p);
            emit(world, { type: "text", fighterId: f.id, text: "Cura!", color: "#4ade80" });
          } else if (roll === 1) {
            addStatus(f, { kind: "haste", label: "Velocidade", color: "#38bdf8", t: 5 + 3 * p, speed: 1.3 + 0.3 * p });
            emit(world, { type: "text", fighterId: f.id, text: "Velocidade!", color: "#38bdf8" });
          } else if (roll === 2) {
            addStatus(f, { kind: "might", label: "Força", color: "#fb923c", t: 5 + 3 * p, damage: 1.25 + 0.3 * p });
            emit(world, { type: "text", fighterId: f.id, text: "Força!", color: "#fb923c" });
          } else {
            addStatus(f, { kind: "venom", label: "Lâmina Venenosa", color: "#a3e635", t: 6 + 3 * p, applyPoison: { dps: 4 + 3 * p, t: 4 } });
            emit(world, { type: "text", fighterId: f.id, text: "Veneno!", color: "#a3e635" });
          }
        },
      },
    },
    {
      id: "corte-vampirico",
      name: "Corte Vampírico",
      description: "Um leão vermelho de sangue salta da mão, morde quem estiver à frente e devolve como vida todo o dano causado.",
      icon: "droplets",
      cooldown: 6,
      ai: { type: "melee", range: 4 },
      cast(world, f) {
        face(world, f, 9);
        setAnim(f, "slash2", 0.5);
        f.busy = 0.4;
        after(world, f, 0.16, () => {
          spawnProjectile(world, f, {
            kind: "lion",
            speed: 15,
            radius: 1.3,
            damage: 18,
            kb: 5,
            life: 0.3,
            height: 1.2,
            pierce: true,
            onHit: (w, _p, target, dealt) => {
              if (heal(w, f, dealt) > 0) {
                f.vars["drainX"] = target.x;
                f.vars["drainZ"] = target.z;
                f.vars["drainAt"] = w.time;
              }
            },
          });
        });
      },
    },
    {
      id: "agulhas",
      name: "Agulhas",
      description: "Arremessa seis agulhas em leque.",
      icon: "needles",
      cooldown: 5,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.4);
        f.busy = 0.28;
        after(world, f, 0.12, () => {
          for (let i = 0; i < NEEDLES; i++) {
            spawnProjectile(world, f, { kind: "needle", angle: (i - (NEEDLES - 1) / 2) * 0.1, speed: 32, radius: 0.35, damage: 5, kb: 1.5, life: 0.75 });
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
        f.vars["mistX"] = x;
        f.vars["mistZ"] = z;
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
      description: "ULTIMATE. Por 5 segundos fica mais rápida, mais forte, ataca mais depressa e recupera 5 de vida por ataque básico que causar dano. Ao acabar, vira criança por 2 segundos e não usa habilidades.",
      icon: "wolf",
      cooldown: 2,
      ai: { type: "buff", range: 14 },
      cast(world, f) {
        f.vars["combo"] = 0;
        setAnim(f, "ult", 0.7);
        f.busy = 0.5;
        addStatus(f, {
          kind: "wolf",
          label: "Forma Quimérica",
          color: "#ff2d55",
          t: CHIMERA_TIME,
          speed: 1.45,
          damage: 1.6,
          attackSpeed: 1.5,
          onEnd(w, me) {
            me.vars["combo"] = 0;
            addStatus(me, { kind: "child", label: "Criança", color: "#fbcfe8", t: CHILD_TIME, silence: true, speed: 0.85, damage: 0.6 });
            emit(w, { type: "burst", x: me.x, y: 0.5, z: me.z, radius: 2, color: 0xfbcfe8, kind: "ring" });
          },
        });
        explode(world, f, f.team, f.x, f.z, { radius: 5, damage: 10, kb: 12, kbUp: 5, color: BLOOD, kind: "ult" });
      },
    },
  ],
};
