import type { CharacterDef, Fighter, World } from "../types";
import { addStatus, after, burn, damage, emit, explode, face, melee, nearestEnemy, setAnim, spawnProjectile, spawnZone } from "../world";

const FLAME = 0xff652d;
/** Seconds she stays in the air with Voo Infernal. */
export const FLIGHT_TIME = 3;

function scorch(world: World, f: Fighter, x: number, z: number): void {
  spawnZone(world, f, {
    kind: "fire",
    x,
    z,
    radius: 2.1,
    life: 2.6,
    interval: 0.5,
    color: FLAME,
    onTick(w, zone, inside) {
      for (const e of inside) damage(w, f, e, 4, { fromX: zone.x, fromZ: zone.z, heavy: false, color: FLAME });
    },
  });
}

export const wanheada: CharacterDef = {
  id: "wanheada",
  name: "Wanheada",
  title: "A Capeituda",
  color: FLAME,
  maxHp: 115,
  speed: 7.3,
  defense: { kind: "dodge", name: "Voo Lateral", description: "Bate as asas e voa para o lado, escapando do golpe.", anim: "dash", color: 0xff652d, hop: 5 },
  basic: { name: "Florete", damage: 11, range: 3.1, arc: 0.9, cooldown: 0.5, hitDelay: 0.14, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "estocadas",
      name: "Três Estocadas",
      description: "Três estocadas rápidas com a espada pontuda; a última empurra o inimigo.",
      icon: "sword",
      cooldown: 5,
      ai: { type: "melee", range: 3.8 },
      cast(world, f) {
        face(world, f, 9);
        setAnim(f, "thrust", 0.6);
        f.busy = 0.58;
        [0.1, 0.26, 0.42].forEach((t, i) => {
          after(world, f, t, () => {
            melee(world, f, { range: 4.2, arc: 0.45, damage: 9, kb: i === 2 ? 10 : 1, heavy: i === 2 });
          });
        });
      },
    },
    {
      id: "corte-giratorio",
      name: "Corte Giratório",
      description: "Gira com a espada e acerta duas vezes tudo ao redor.",
      icon: "spin",
      cooldown: 7,
      ai: { type: "melee", range: 3.6 },
      cast(world, f) {
        setAnim(f, "spin", 0.7);
        f.busy = 0.7;
        for (const t of [0.14, 0.44]) {
          after(world, f, t, () => {
            melee(world, f, { range: 4.1, arc: Math.PI, damage: 12, kb: 6 });
          });
        }
      },
    },
    {
      id: "pistola",
      name: "Pistola Infernal",
      description: "Saca a pistola e dá três tiros seguidos.",
      icon: "target",
      cooldown: 6,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "shoot", 0.6);
        f.busy = 0.55;
        for (const t of [0.1, 0.26, 0.42]) {
          after(world, f, t, () => {
            face(world, f, 40);
            spawnProjectile(world, f, { kind: "bullet", speed: 52, radius: 0.32, damage: 8, kb: 2, life: 0.6, height: 1.5 - f.y, color: 0xffb15d });
          });
        }
      },
    },
    {
      id: "voo-infernal",
      name: "Voo Infernal",
      description: "Abre as asas e voa por 3 segundos, fora do alcance de golpes no chão, queimando o chão por onde passa.",
      icon: "rocket",
      cooldown: 13,
      ai: { type: "buff", range: 8 },
      cast(world, f) {
        setAnim(f, "cast", 0.3);
        addStatus(f, { kind: "voo", label: "Voo Infernal", color: "#ff652d", t: FLIGHT_TIME, hover: 3.2, speed: 1.3 });
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 3, color: FLAME, kind: "ring" });
        for (let i = 0; i < 8; i++) after(world, f, 0.15 + i * 0.36, () => scorch(world, f, f.x, f.z));
      },
    },
    {
      id: "tornado-de-fogo",
      name: "Tornado de Fogo",
      description: "ULTIMATE. Solta um tornado de fogo que persegue o inimigo, queima quem toca e explode no fim.",
      icon: "flame",
      cooldown: 2,
      ai: { type: "ranged", range: 22 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "ult", 0.85);
        f.busy = 0.7;
        f.rootT = 0.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: FLAME, kind: "ult" });
        after(world, f, 0.5, () => {
          const tornado = spawnProjectile(world, f, {
            kind: "firetornado",
            speed: 9,
            radius: 2.6,
            damage: 5,
            life: 4.5,
            height: 1.6,
            pierce: true,
            tickInterval: 0.2,
            onExpire(w, p) {
              explode(w, f, p.team, p.x, p.z, { radius: 5.5, damage: 18, kb: 12, kbUp: 9, color: FLAME });
              for (const e of w.fighters) if (e.team !== p.team && !e.dead && Math.hypot(e.x - p.x, e.z - p.z) <= 6) burn(e, f, 4, 3);
            },
          });
          // It bends toward the nearest enemy a few times a second.
          const steer = () => {
            if (tornado.life <= 0) return;
            const e = nearestEnemy(world, f);
            if (e) {
              const a = Math.atan2(e.x - tornado.x, e.z - tornado.z);
              tornado.vx = Math.sin(a) * 9;
              tornado.vz = Math.cos(a) * 9;
            }
            after(world, f, 0.2, steer);
          };
          steer();
        });
      },
    },
  ],
};
