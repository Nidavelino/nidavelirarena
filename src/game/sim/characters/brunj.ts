import type { CharacterDef, Fighter, World } from "../types";
import { addStatus, after, clampToArena, emit, explode, face, nearestEnemy, setAnim, slow, spawnProjectile, spawnZone } from "../world";

const MOON = 0x60a5fa;
const ROCK = 0xff7a1a;
/** Seconds between a meteor's mark on the ground and its impact. */
export const METEOR_DELAY = 1.2;
/** Seconds Brunj takes to cross his portal before he lands. */
export const TELEPORT_DELAY = 1.3;

function meteor(world: World, f: Fighter, x: number, z: number, dmg: number): void {
  const at = { x, z };
  clampToArena(at);
  let fell = false;
  spawnZone(world, f, {
    kind: "meteor",
    x: at.x,
    z: at.z,
    radius: 2.6,
    life: METEOR_DELAY + 0.15,
    interval: METEOR_DELAY,
    color: ROCK,
    onTick(w, zone) {
      if (fell) return;
      fell = true;
      explode(w, f, f.team, zone.x, zone.z, { radius: 2.8, damage: dmg, kb: 9, kbUp: 6, color: ROCK });
    },
  });
}

function moonCut(world: World, f: Fighter, from?: { x: number; z: number; yaw: number }): void {
  spawnProjectile(world, f, { kind: "moonwave", speed: 26, radius: 1.3, damage: 14, kb: 6, life: 1.1, height: 1.2, pierce: true, color: MOON, ...(from ? { from } : {}) });
}

/** First boss of the Arcanium tower. Not playable. */
export const brunj: CharacterDef = {
  id: "brunj",
  name: "Brunj",
  title: "O Pirata do Espaço",
  color: MOON,
  maxHp: 220,
  speed: 6.4,
  defense: { kind: "block", name: "Portal Devorador", description: "Abre um portal à frente que engole projéteis e barra metade do dano.", anim: "guard", color: 0x60a5fa, resist: 0.5, eatsProjectiles: true },
  basic: { name: "Espadão de Luar", damage: 13, range: 3.8, arc: 1.1, cooldown: 0.75, hitDelay: 0.24, kb: 6, anim: "slash" },
  abilities: [
    {
      id: "corte-de-luar",
      name: "Corte de Luar",
      description: "Um corte que atravessa a arena.",
      icon: "moon",
      cooldown: 4,
      ai: { type: "ranged", range: 20, minRange: 3 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "heavy", 0.6);
        f.busy = 0.55;
        after(world, f, 0.32, () => moonCut(world, f));
      },
    },
    {
      id: "meteoros-marcados",
      name: "Meteoros Marcados",
      description: "Marca três pontos no chão; um meteoro cai em cada um.",
      icon: "bomb",
      cooldown: 8,
      ai: { type: "ranged", range: 40 },
      cast(world, f) {
        const e = face(world, f, 60);
        setAnim(f, "cast", 0.6);
        f.busy = 0.5;
        const x = e?.x ?? f.x + Math.sin(f.yaw) * 6;
        const z = e?.z ?? f.z + Math.cos(f.yaw) * 6;
        meteor(world, f, x, z, 16);
        for (let i = 0; i < 2; i++) {
          const a = world.rng() * Math.PI * 2;
          meteor(world, f, x + Math.sin(a) * 4.5, z + Math.cos(a) * 4.5, 16);
        }
      },
    },
    {
      id: "lamina-pelo-portal",
      name: "Lâmina pelo Portal",
      description: "Abre um portal ao lado do inimigo e corta através dele.",
      icon: "slice",
      cooldown: 6,
      ai: { type: "ranged", range: 40, minRange: 4 },
      cast(world, f) {
        const e = face(world, f, 60);
        setAnim(f, "slash", 0.6);
        f.busy = 0.5;
        const tx = e?.x ?? f.x + Math.sin(f.yaw) * 6;
        const tz = e?.z ?? f.z + Math.cos(f.yaw) * 6;
        const a = world.rng() * Math.PI * 2;
        const at = { x: tx + Math.sin(a) * 5, z: tz + Math.cos(a) * 5 };
        clampToArena(at);
        let cut = false;
        spawnZone(world, f, {
          kind: "rift",
          x: at.x,
          z: at.z,
          yaw: Math.atan2(tx - at.x, tz - at.z),
          radius: 1.4,
          life: 1,
          interval: 0.5,
          color: MOON,
          onTick(w, zone) {
            if (cut) return;
            cut = true;
            const t = nearestEnemy(w, f);
            if (t) zone.yaw = Math.atan2(t.x - zone.x, t.z - zone.z);
            moonCut(w, f, { x: zone.x, z: zone.z, yaw: zone.yaw });
          },
        });
      },
    },
    {
      id: "passo-entre-portais",
      name: "Passo entre Portais",
      description: "Some devagar por um portal e cai com tudo no ponto marcado.",
      icon: "ghost",
      cooldown: 11,
      ai: { type: "ranged", range: 40, minRange: 5 },
      cast(world, f) {
        const e = face(world, f, 60);
        const at = { x: e?.x ?? f.x, z: e?.z ?? f.z };
        setAnim(f, "vanish", TELEPORT_DELAY);
        f.busy = TELEPORT_DELAY + 0.3;
        f.rootT = TELEPORT_DELAY;
        addStatus(f, { kind: "vanish", label: "Entre portais", color: "#60a5fa", t: TELEPORT_DELAY, resist: 0.3 });
        spawnZone(world, f, { kind: "riftmark", x: at.x, z: at.z, radius: 3.6, life: TELEPORT_DELAY, interval: 99, color: MOON, onTick() {} });
        after(world, f, TELEPORT_DELAY, () => {
          f.x = at.x;
          f.z = at.z;
          clampToArena(f);
          setAnim(f, "heavy", 0.5);
          explode(world, f, f.team, f.x, f.z, { radius: 3.8, damage: 26, kb: 13, kbUp: 8, color: MOON });
        });
      },
    },
    {
      id: "chuva-de-meteoros",
      name: "Chuva de Meteoros",
      description: "ULTIMATE. Abre um grande portal no céu: chovem meteoros e quem está embaixo fica lento.",
      icon: "bomb",
      cooldown: 2,
      ai: { type: "ranged", range: 40 },
      cast(world, f) {
        const e = face(world, f, 60);
        setAnim(f, "ult", 0.9);
        f.busy = 0.8;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: MOON, kind: "ult" });
        emit(world, { type: "text", fighterId: f.id, text: "Chuva de meteoros!", color: "#93c5fd" });
        spawnZone(world, f, {
          kind: "skyportal",
          x: e?.x ?? 0,
          z: e?.z ?? 0,
          radius: 9,
          life: 6,
          interval: 0.5,
          color: MOON,
          onTick(w, zone, inside) {
            for (const t of inside) slow(t, 1, 0.6);
            const t = nearestEnemy(w, f);
            const a = w.rng() * Math.PI * 2;
            // Half of them fall on the target, the rest anywhere under the portal.
            if (t && w.rng() < 0.5) meteor(w, f, t.x + Math.sin(a) * 1.5, t.z + Math.cos(a) * 1.5, 12);
            else {
              const d = Math.sqrt(w.rng()) * zone.radius;
              meteor(w, f, zone.x + Math.sin(a) * d, zone.z + Math.cos(a) * d, 12);
            }
          },
        });
      },
    },
  ],
};
