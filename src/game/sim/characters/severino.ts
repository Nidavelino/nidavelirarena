import type { AbilityDef, CharacterDef, Fighter, World } from "../types";
import { after, clampToArena, emit, explode, face, melee, nearestEnemy, setAnim, spawnFighter, spawnProjectile, spawnZone } from "../world";

const SHADOW = 0xa855f7;
const HELL = 0xef4444;

const none: AbilityDef = { id: "nada", name: "", description: "", icon: "", cooldown: 99, ai: { type: "melee", range: 0 }, cast() {} };

/** A minion of the demon horde: only claws. */
export const imp: CharacterDef = {
  id: "imp",
  name: "Demônio",
  title: "Horda",
  color: HELL,
  maxHp: 20,
  speed: 8.4,
  basic: { name: "Garras", damage: 5, range: 2.3, arc: 1.2, cooldown: 0.7, hitDelay: 0.2, kb: 2, anim: "slash" },
  abilities: [none, none, none, none, none],
};

function yawTo(x: number, z: number, e: Fighter | null, fallback: number): number {
  return e ? Math.atan2(e.x - x, e.z - z) : fallback;
}

function dragon(world: World, f: Fighter): void {
  const x = f.x + Math.sin(f.yaw) * 4;
  const z = f.z + Math.cos(f.yaw) * 4;
  let n = 0;
  spawnZone(world, f, {
    kind: "portal",
    x,
    z,
    radius: 2.2,
    life: 3.4,
    interval: 0.45,
    color: HELL,
    onTick(w, zone) {
      n += 1;
      const target = nearestEnemy(w, f);
      zone.yaw = yawTo(zone.x, zone.z, target, zone.yaw);
      if (n === 1) {
        // The bite.
        const bx = zone.x + Math.sin(zone.yaw) * 2.5;
        const bz = zone.z + Math.cos(zone.yaw) * 2.5;
        explode(w, f, f.team, bx, bz, { radius: 4.6, damage: 20, kb: 8, kbUp: 5, color: HELL });
        return;
      }
      // Then the fire.
      spawnProjectile(w, f, {
        kind: "fireball",
        from: { x: zone.x, z: zone.z, yaw: zone.yaw },
        speed: 22,
        radius: 0.7,
        damage: 6,
        life: 1.2,
        height: 1.4,
        color: 0xff7a1a,
        onExpire(w2, p) {
          explode(w2, f, p.team, p.x, p.z, { radius: 2.8, damage: 6, kb: 4, color: 0xff7a1a, kind: "ring" });
        },
      });
    },
  });
}

function mecha(world: World, f: Fighter): void {
  const x = f.x - Math.cos(f.yaw) * 2.6;
  const z = f.z + Math.sin(f.yaw) * 2.6;
  spawnZone(world, f, {
    kind: "mecha",
    x,
    z,
    radius: 1.6,
    life: 3.2,
    interval: 0.16,
    color: HELL,
    onTick(w, zone) {
      const target = nearestEnemy(w, f);
      zone.yaw = yawTo(zone.x, zone.z, target, zone.yaw);
      spawnProjectile(w, f, { kind: "laser", from: { x: zone.x, z: zone.z, yaw: zone.yaw }, speed: 55, radius: 0.45, damage: 3.5, kb: 1, life: 0.7, height: 1.7, color: HELL });
    },
  });
}

function horde(world: World, f: Fighter): void {
  for (let i = 0; i < 4; i++) {
    const a = f.yaw + (i - 1.5) * 0.9;
    spawnFighter(world, imp, f.team, f.x + Math.sin(a) * 2.4, f.z + Math.cos(a) * 2.4, f.yaw, { life: 9 });
  }
}

export const severino: CharacterDef = {
  id: "severino",
  name: "Severino",
  title: "Rei Demônio",
  color: SHADOW,
  maxHp: 95,
  speed: 7.0,
  basic: { name: "Garra da Sombra", damage: 9, range: 3.0, arc: 1.2, cooldown: 0.5, hitDelay: 0.15, kb: 3, anim: "slash" },
  abilities: [
    {
      id: "enxame",
      name: "Enxame Demoníaco",
      description: "Solta uma nuvem de insetos demoníacos que fere quem atravessa. Segure o botão para aumentar o enxame.",
      icon: "bug",
      cooldown: 6,
      ai: { type: "ranged", range: 14 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "cast", 1.6);
      },
      charge: {
        max: 1.5,
        release(world, f, power) {
          face(world, f, 30);
          setAnim(f, "throw", 0.4);
          spawnProjectile(world, f, { kind: "swarm", speed: 9, radius: 1.2 + power * 1.6, damage: 3 + power * 3, life: 2.2 + power, pierce: true, tickInterval: 0.25, color: 0x7c2d12 });
        },
      },
    },
    {
      id: "irma",
      name: "Passo da Irmã",
      description: "A irmã, um demônio de sombra, puxa Severino para as costas do inimigo e o arranha.",
      icon: "ghost",
      cooldown: 7,
      ai: { type: "dash", range: 22, minRange: 4 },
      cast(world, f) {
        const target = nearestEnemy(world, f, 30);
        emit(world, { type: "burst", x: f.x, y: 1, z: f.z, radius: 2.2, color: SHADOW, kind: "blast" });
        if (target) {
          f.x = target.x - Math.sin(target.yaw) * 2.2;
          f.z = target.z - Math.cos(target.yaw) * 2.2;
          f.yaw = Math.atan2(target.x - f.x, target.z - f.z);
        } else {
          f.x += Math.sin(f.yaw) * 9;
          f.z += Math.cos(f.yaw) * 9;
        }
        clampToArena(f);
        emit(world, { type: "burst", x: f.x, y: 1, z: f.z, radius: 2.2, color: SHADOW, kind: "ring" });
        setAnim(f, "slash2", 0.4);
        f.busy = 0.3;
        after(world, f, 0.12, () => {
          melee(world, f, { range: 3.2, arc: 1.4, damage: 10, kb: 5, color: SHADOW });
        });
      },
    },
    {
      id: "sniper",
      name: "Rifle Sniper",
      description: "Mira por um instante e dispara um tiro muito rápido, de longe e com dano alto.",
      icon: "crosshair",
      cooldown: 8,
      ai: { type: "ranged", range: 40, minRange: 6 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "shoot", 0.9);
        f.busy = 0.75;
        f.rootT = 0.7;
        after(world, f, 0.5, () => {
          face(world, f, 60);
          spawnProjectile(world, f, { kind: "sniper", speed: 70, radius: 0.5, damage: 28, kb: 9, life: 0.7, height: 1.5, color: 0xfff1a8 });
        });
      },
    },
    {
      id: "clone",
      name: "Clone Sombrio",
      description: "Cria um clone por 10 segundos. Ele só usa o corpo a corpo, o sniper e o teleporte.",
      icon: "users",
      cooldown: 22,
      ai: { type: "buff", range: 30 },
      cast(world, f) {
        setAnim(f, "cast", 0.5);
        f.busy = 0.35;
        const x = f.x + Math.cos(f.yaw) * 2;
        const z = f.z - Math.sin(f.yaw) * 2;
        spawnFighter(world, { ...severino, maxHp: 45 }, f.team, x, z, f.yaw, { life: 10, allowed: [1, 2] });
        emit(world, { type: "burst", x, y: 1, z, radius: 2.4, color: SHADOW, kind: "ring" });
      },
    },
    {
      id: "invocacao",
      name: "Invocação Infernal",
      description: "ULTIMATE ao acaso: um portal com um dragão que morde e cospe fogo, um mecha com laser ou uma horda de demônios.",
      icon: "skull",
      cooldown: 2,
      ai: { type: "ranged", range: 14 },
      cast(world, f) {
        face(world, f, 40);
        setAnim(f, "ult", 0.8);
        f.busy = 0.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: HELL, kind: "ult" });
        const roll = Math.floor(world.rng() * 3);
        const names = ["Dragão!", "Mecha!", "Horda!"];
        emit(world, { type: "text", fighterId: f.id, text: names[roll] ?? "", color: "#f87171" });
        if (roll === 0) dragon(world, f);
        else if (roll === 1) mecha(world, f);
        else horde(world, f);
      },
    },
  ],
};
