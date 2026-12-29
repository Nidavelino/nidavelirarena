import type { CharacterDef } from "../types";
import { addStatus, after, damage, emit, explode, face, melee, setAnim, slow, spawnProjectile, spawnZone, stun } from "../world";

const METAL = 0xfbbf24;
export const PACT_DRAIN = 5;

export const bruce: CharacterDef = {
  id: "bruce",
  name: "Bruce",
  title: "O Veterano",
  color: METAL,
  maxHp: 125,
  speed: 6.9,
  defense: {
    kind: "dodge", name: "Investida de Escudo",
    description: "Avança para a frente com o escudo erguido, escapando do golpe.",
    anim: "dash", color: 0x8290a1, cooldown: 2.2,
    onDodge(_world, f) { if (f.dash) { f.dash.dx = Math.sin(f.yaw); f.dash.dz = Math.cos(f.yaw); f.dash.speed = 31; } },
  },
  basic: { name: "Espada", damage: 12, range: 3.1, arc: 1.2, cooldown: 0.55, hitDelay: 0.17, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "pistolas",
      name: "Pistolas Duplas",
      description: "Descarrega as duas pistolas: seis tiros rápidos em linha.",
      icon: "target",
      cooldown: 5,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.65);
        f.busy = 0.6;
        for (let i = 0; i < 6; i++) {
          after(world, f, 0.08 + i * 0.085, () => {
            spawnProjectile(world, f, { kind: "bullet", angle: i % 2 ? 0.035 : -0.035, speed: 50, radius: 0.3, damage: 4, kb: 1, life: 0.6, height: 1.5, color: 0xffd27a });
          });
        }
      },
    },
    {
      id: "espada-escudo",
      name: "Espada e Escudo",
      description: "Bate com o escudo, atordoa por um instante e sofre bem menos dano por 3 segundos.",
      icon: "shield",
      cooldown: 8,
      ai: { type: "melee", range: 3.2 },
      cast(world, f) {
        face(world, f, 9);
        setAnim(f, "slash2", 0.5);
        f.busy = 0.4;
        addStatus(f, { kind: "escudo", label: "Escudo", color: "#cbd5e1", t: 3, resist: 0.4 });
        after(world, f, 0.15, () => {
          melee(world, f, { range: 3.3, arc: 1.3, damage: 14, kb: 12, heavy: true, onHit: (t) => stun(t, 0.6) });
        });
      },
    },
    {
      id: "escadas",
      name: "Escadas de Metal",
      description: "Uma escada de metal brota do chão sob o inimigo e o lança para o alto.",
      icon: "ladder",
      cooldown: 9,
      ai: { type: "zone", range: 13 },
      cast(world, f) {
        const target = face(world, f, 14);
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        const x = target ? target.x : f.x + Math.sin(f.yaw) * 6;
        const z = target ? target.z : f.z + Math.cos(f.yaw) * 6;
        spawnZone(world, f, { kind: "ladder", x, z, radius: 2.4, life: 1.8, interval: 99, color: 0x9ca3af, onTick() {} });
        after(world, f, 0.3, () => {
          explode(world, f, f.team, x, z, { radius: 2.8, damage: 16, kb: 2, kbUp: 14, color: 0xcbd5e1 });
        });
      },
    },
    {
      id: "espinhos",
      name: "Espinhos de Metal",
      description: "Cobre o chão de espinhos: quem pisar se fere e fica lento.",
      icon: "spikes",
      cooldown: 10,
      ai: { type: "zone", range: 11 },
      cast(world, f) {
        const target = face(world, f, 12);
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        const x = target ? target.x : f.x + Math.sin(f.yaw) * 5;
        const z = target ? target.z : f.z + Math.cos(f.yaw) * 5;
        spawnZone(world, f, {
          kind: "spikes",
          x,
          z,
          radius: 4.2,
          life: 5,
          interval: 0.5,
          color: 0x9ca3af,
          onTick(w, zone, inside) {
            for (const e of inside) {
              slow(e, 0.8, 0.6);
              damage(w, f, e, 5, { fromX: zone.x, fromZ: zone.z, heavy: false, color: 0xcbd5e1 });
            }
          },
        });
      },
    },
    {
      id: "pacto",
      name: "Pacto Demoníaco",
      description: "ULTIMATE. Por 8 segundos causa mais que o dobro de dano, mas o pacto drena a própria vida.",
      icon: "skull",
      cooldown: 2,
      ai: { type: "buff", range: 9 },
      cast(world, f) {
        setAnim(f, "ult", 0.7);
        f.busy = 0.5;
        addStatus(f, { kind: "pacto", label: "Pacto", color: "#ef4444", t: 8, damage: 2.2, speed: 1.15, drain: PACT_DRAIN });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 5, color: 0xef4444, kind: "ult" });
      },
    },
  ],
};
