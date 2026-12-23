import type { CharacterDef } from "../types";
import { after, emit, face, setAnim, spawnProjectile, spawnZone, startDash, damage, addStatus } from "../world";

const LEAF = 0x34d399;
export const ICE_RAIN_DURATION = 4;

export const draella: CharacterDef = {
  id: "draella",
  name: "Draella",
  title: "A Arqueira Perdida",
  color: LEAF,
  maxHp: 95,
  speed: 8.0,
  defense: { kind: "dodge", name: "Rolamento", description: "Rola pelo chão para o lado que você anda; os golpes passam direto por um instante.", anim: "roll", color: 0x34d399 },
  basic: { name: "Lança-arco", damage: 9, range: 3.3, arc: 1.0, cooldown: 0.45, hitDelay: 0.13, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "flechas",
      name: "Flechas",
      description: "Dispara três flechas seguidas, de longe.",
      icon: "arrow",
      cooldown: 3,
      ai: { type: "ranged", range: 26, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.5);
        f.busy = 0.45;
        for (let i = 0; i < 3; i++) {
          after(world, f, 0.1 + i * 0.12, () => {
            face(world, f, 40);
            spawnProjectile(world, f, { kind: "arrow", speed: 42, radius: 0.35, damage: 7, kb: 2, life: 0.8, height: 1.5 });
          });
        }
      },
    },
    {
      id: "adaga",
      name: "Adaga Arremessada",
      description: "Arremessa uma adaga que deixa o inimigo sangrando.",
      icon: "sword",
      cooldown: 6,
      ai: { type: "ranged", range: 16, minRange: 2 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.4);
        f.busy = 0.28;
        after(world, f, 0.12, () => {
          spawnProjectile(world, f, {
            kind: "dagger",
            speed: 30,
            radius: 0.4,
            damage: 10,
            kb: 2,
            life: 0.8,
            color: 0xe5e7eb,
            onHit: (_w, _p, t) => addStatus(t, { kind: "bleed", label: "Sangrando", color: "#f87171", t: 4, dps: 5, acc: 0, srcId: f.id }),
          });
        });
      },
    },
    {
      id: "dash",
      name: "Dash",
      description: "Um salto rápido na direção em que está andando. Não causa dano e recarrega depressa.",
      icon: "dash",
      cooldown: 4,
      ai: { type: "dash", range: 30, minRange: 8 },
      cast(_world, f) {
        setAnim(f, "dash", 0.3);
        f.busy = 0.26;
        startDash(f, { speed: 30, time: 0.26, damage: 0, kb: 0, radius: 0 });
      },
    },
    {
      id: "lanca-de-gelo",
      name: "Lança-arco de Gelo",
      description: "Dispara a própria lança coberta de gelo: atravessa os inimigos e os congela.",
      icon: "snowflake",
      cooldown: 10,
      ai: { type: "ranged", range: 22, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.7);
        f.busy = 0.55;
        f.rootT = 0.5;
        after(world, f, 0.35, () => {
          face(world, f, 40);
          spawnProjectile(world, f, {
            kind: "icelance",
            speed: 34,
            radius: 0.8,
            damage: 18,
            kb: 5,
            life: 1,
            height: 1.4,
            pierce: true,
            color: 0xbae6fd,
            onHit: (_w, _p, t) => addStatus(t, { kind: "frozen", label: "Congelado", color: "#bae6fd", t: 1.3, stun: true }),
          });
        });
      },
    },
    {
      id: "chuva-de-gelo",
      name: "Chuva de Flechas de Gelo",
      description: "ULTIMATE. Marca uma área e faz chover flechas de gelo por 4 segundos. Quem é atingido se move e ataca em câmera lenta.",
      icon: "snowflake",
      cooldown: 2,
      ai: { type: "zone", range: 20 },
      cast(world, f) {
        const target = face(world, f, 30);
        const x = target?.x ?? f.x + Math.sin(f.yaw) * 6;
        const z = target?.z ?? f.z + Math.cos(f.yaw) * 6;
        setAnim(f, "ult", 0.9);
        f.busy = 0.65;
        spawnZone(world, f, {
          kind: "icerain", x, z, radius: 5.5, life: ICE_RAIN_DURATION + 0.6, interval: 0.4, color: 0x9be7ff,
          onTick(w, zone, inside) {
            if (zone.dur - zone.life < 0.6) return;
            for (const e of inside) {
              addStatus(e, { kind: "ice-slow", label: "Câmera lenta", color: "#9be7ff", t: 1.2, speed: 0.45, actionSpeed: 0.45 });
              damage(w, f, e, 4, { color: 0x9be7ff, heavy: false });
            }
          },
        });
        emit(world, { type: "burst", x, y: 0, z, radius: 5.5, color: 0x9be7ff, kind: "ring" });
      },
    },
  ],
};
