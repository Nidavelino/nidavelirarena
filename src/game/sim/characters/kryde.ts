import type { CharacterDef } from "../types";
import { addStatus, after, damage, emit, enemiesOf, face, setAnim, spawnProjectile, stun } from "../world";

const SAND = 0xc9a66b;
/** Seconds the opponent's time stays stopped. */
export const TIME_STOP = 3;
/** Seconds the counter stance waits for a hit. */
export const COUNTER_WINDOW = 1;

/** Kryde "Ghost": locked until he is beaten as the mysterious challenger. */
export const kryde: CharacterDef = {
  id: "kryde",
  name: "Kryde",
  title: "\"Ghost\", Senhor do Tempo",
  color: SAND,
  maxHp: 105,
  speed: 7.6,
  defense: { kind: "dodge", name: "Salto no Tempo", description: "Pula um instante no tempo e reaparece mais adiante.", anim: "vanish", color: 0xc9a66b, blink: true },
  basic: { name: "Espada de Areia Negra", damage: 11, range: 3.3, arc: 1.1, cooldown: 0.5, hitDelay: 0.15, kb: 4, anim: "slash" },
  abilities: [
    {
      id: "estagnacao",
      name: "Estagnação",
      description: "Uma esfera lenta de areia negra. Quem é atingido se move e age devagar por 3 segundos.",
      icon: "hourglass",
      cooldown: 5,
      ai: { type: "ranged", range: 16, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "cast", 0.45);
        f.busy = 0.35;
        after(world, f, 0.15, () => {
          spawnProjectile(world, f, {
            kind: "sandorb",
            speed: 16,
            radius: 0.9,
            damage: 8,
            life: 1.6,
            color: SAND,
            onHit: (_w, _p, t) => addStatus(t, { kind: "estagnado", label: "Estagnado", color: "#c9a66b", t: 3, speed: 0.45, actionSpeed: 0.6 }),
          });
        });
      },
    },
    {
      id: "raio-de-areia",
      name: "Raio de Areia Negra",
      description: "Um raio que atravessa e enfraquece: o alvo causa menos dano por 5 segundos.",
      icon: "bolt",
      cooldown: 8,
      ai: { type: "ranged", range: 24, minRange: 2 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "cast", 0.6);
        f.busy = 0.5;
        f.rootT = 0.4;
        after(world, f, 0.3, () => {
          face(world, f, 40);
          spawnProjectile(world, f, {
            kind: "sandbeam",
            speed: 60,
            radius: 0.6,
            damage: 12,
            kb: 3,
            life: 0.5,
            height: 1.4,
            pierce: true,
            color: SAND,
            onHit: (_w, _p, t) => addStatus(t, { kind: "fraco", label: "Enfraquecido", color: "#a8a29e", t: 5, damage: 0.65 }),
          });
        });
      },
    },
    {
      id: "revolver",
      name: "Tiro de Revólver",
      description: "Saca o revólver e dá um tiro forte e rápido.",
      icon: "target",
      cooldown: 4,
      ai: { type: "ranged", range: 26, minRange: 3 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.45);
        f.busy = 0.4;
        after(world, f, 0.18, () => {
          face(world, f, 40);
          spawnProjectile(world, f, { kind: "bullet", speed: 56, radius: 0.35, damage: 16, kb: 6, life: 0.6, height: 1.5, color: 0xffd27a });
        });
      },
    },
    {
      id: "contra-ataque",
      name: "Contra-ataque",
      description: "Fica em guarda por 1 segundo. O próximo golpe que receber é anulado e volta para quem atacou, com atordoamento.",
      icon: "shield",
      cooldown: 9,
      ai: { type: "melee", range: 5 },
      cast(world, f) {
        setAnim(f, "cast", COUNTER_WINDOW);
        f.busy = 0.3;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 1.6, color: SAND, kind: "ring" });
        addStatus(f, {
          kind: "guarda",
          label: "Contra-ataque",
          color: "#c9a66b",
          t: COUNTER_WINDOW,
          counter(w, me, src) {
            me.yaw = Math.atan2(src.x - me.x, src.z - me.z);
            setAnim(me, "slash", 0.4);
            emit(w, { type: "text", fighterId: me.id, text: "Contra-ataque!", color: "#e7d3a8" });
            emit(w, { type: "slash", fighterId: me.id, range: 4, arc: 1.2, color: SAND });
            damage(w, me, src, 22, { kb: 10, kbUp: 5, heavy: true });
            stun(src, 0.7);
          },
        });
      },
    },
    {
      id: "tempo-parado",
      name: "Tempo Parado",
      description: "ULTIMATE. Para o tempo do adversário por 3 segundos.",
      icon: "hourglass",
      cooldown: 2,
      ai: { type: "ranged", range: 40 },
      cast(world, f) {
        setAnim(f, "ult", 0.8);
        f.busy = 0.5;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 9, color: SAND, kind: "ult" });
        emit(world, { type: "text", fighterId: f.id, text: "Tempo parado!", color: "#e7d3a8" });
        for (const e of enemiesOf(world, f)) addStatus(e, { kind: "tempo-parado", label: "Tempo parado", color: "#c9a66b", t: TIME_STOP, stun: true });
      },
    },
  ],
};
