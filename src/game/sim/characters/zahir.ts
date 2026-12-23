import type { CharacterDef } from "../types";
import { addStatus, after, damage, emit, enemiesOf, face, melee, setAnim, spawnProjectile, spawnZone, startDash, stun } from "../world";

const SEA = 0x22d3ee;

export const zahir: CharacterDef = {
  id: "zahir",
  name: "Zahir",
  title: "O Rei",
  color: SEA,
  maxHp: 110,
  speed: 7.4,
  basic: { name: "Adagas", damage: 9, range: 2.8, arc: 1.2, cooldown: 0.4, hitDelay: 0.11, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "fera-marinha",
      name: "Fera Marinha",
      description: "Lança uma fera ao acaso: tubarão veloz, água-viva que atordoa ou baleia que atropela. Segure o botão para aumentar a fera.",
      icon: "fish",
      cooldown: 6,
      ai: { type: "ranged", range: 18, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "cast", 1.5);
      },
      charge: {
        max: 1.4,
        release(world, f, p) {
          face(world, f, 30);
          setAnim(f, "throw", 0.4);
          const roll = Math.floor(world.rng() * 3);
          if (roll === 0) {
            emit(world, { type: "text", fighterId: f.id, text: "Tubarão!", color: "#94a3b8" });
            spawnProjectile(world, f, { kind: "shark", speed: 26, radius: 0.7 + p * 0.6, damage: 12 + p * 12, kb: 7, life: 1.1, color: 0x94a3b8 });
          } else if (roll === 1) {
            emit(world, { type: "text", fighterId: f.id, text: "Água-viva!", color: "#f0abfc" });
            spawnProjectile(world, f, {
              kind: "jelly",
              speed: 15,
              radius: 0.8 + p * 0.8,
              damage: 6 + p * 6,
              life: 1.6,
              color: 0xf0abfc,
              onHit: (_w, _p, target) => stun(target, 0.6 + p * 0.9, "Choque"),
            });
          } else {
            emit(world, { type: "text", fighterId: f.id, text: "Baleia!", color: "#60a5fa" });
            spawnProjectile(world, f, { kind: "whale", speed: 12, radius: 1.4 + p * 1.3, damage: 14 + p * 14, kb: 16, life: 1.9, pierce: true, color: 0x3b82f6 });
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
      description: "Enche o lugar de fumaça: inimigos dentro ficam lentos e batem mais fraco; Zahir fica mais rápido.",
      icon: "cloud",
      cooldown: 13,
      ai: { type: "zone", range: 6 },
      cast(world, f) {
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        addStatus(f, { kind: "chapado", label: "Embalo", color: "#bef264", t: 6, speed: 1.25 });
        spawnZone(world, f, {
          kind: "smoke",
          x: f.x,
          z: f.z,
          radius: 6.5,
          life: 6,
          interval: 0.4,
          color: 0xd4d4d8,
          onTick(_w, _z, inside) {
            for (const e of inside) addStatus(e, { kind: "cego", label: "Na fumaça", color: "#d4d4d8", t: 0.8, speed: 0.7, damage: 0.6 });
          },
        });
      },
    },
    {
      id: "palavra-de-poder",
      name: "Palavra de Poder",
      description: "ULTIMATE. Uma palavra do Rei atordoa por quase 3 segundos todos os inimigos por perto.",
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
          stun(e, 2.8, "Atordoado");
        }
      },
    },
  ],
};
