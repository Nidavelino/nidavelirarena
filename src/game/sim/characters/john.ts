import type { CharacterDef, Fighter, World } from "../types";
import { addStatus, after, burn, emit, enemiesOf, explode, face, melee, setAnim, slow, spawnProjectile, spawnZone, startDash, stun } from "../world";

/** The four elements, in the order John cycles them. */
export const ELEMENTS = [
  { name: "Gelo", color: 0x7dd3fc, css: "#7dd3fc", animal: "Bisão", emoji: "🦬" },
  { name: "Fogo", color: 0xf97316, css: "#f97316", animal: "Lobo", emoji: "🐺" },
  { name: "Água", color: 0x3b82f6, css: "#3b82f6", animal: "Serpente", emoji: "🐍" },
  { name: "Raio", color: 0xfde047, css: "#fde047", animal: "Corvo", emoji: "🐦" },
] as const;

/** Seconds of holding that walk through all four options. */
export const SWITCH_HOLD = 1.4;

/** The element a release of "Trocar Elemento" would pick now: a tap takes the next one, holding walks further. */
export function pickedElement(f: Fighter): number {
  const c = f.charging;
  const power = c && c.index === 3 ? Math.min(1, c.t / SWITCH_HOLD) : 0;
  return (elementOf(f) + 1 + Math.min(3, Math.floor(power * 4))) % ELEMENTS.length;
}

export function elementOf(f: Fighter): number {
  return f.vars["elem"] ?? 0;
}

function setElement(f: Fighter, i: number): void {
  f.vars["elem"] = i;
  const e = ELEMENTS[i] ?? ELEMENTS[0];
  addStatus(f, { kind: "elem", label: e.name, color: e.css, t: 99999 });
}

function touch(f: Fighter, target: Fighter, elem: number): void {
  if (elem === 0) slow(target, 2);
  else if (elem === 1) burn(target, f, 4, 3);
  else if (elem === 3) stun(target, 0.45, "Choque");
}

function shot(world: World, f: Fighter, elem: number): void {
  const color = (ELEMENTS[elem] ?? ELEMENTS[0]).color;
  const height = 1.3 - f.y;
  if (elem === 0) {
    spawnProjectile(world, f, { kind: "icespike", speed: 30, radius: 0.45, damage: 12, kb: 3, life: 0.8, height, color, onHit: (_w, _p, t) => touch(f, t, 0) });
  } else if (elem === 1) {
    spawnProjectile(world, f, {
      kind: "fireball",
      speed: 23,
      radius: 0.6,
      damage: 7,
      life: 1,
      height,
      color,
      onHit: (_w, _p, t) => touch(f, t, 1),
      onExpire: (w, p) => explode(w, f, p.team, p.x, p.z, { radius: 3, damage: 7, kb: 5, color, kind: "ring" }),
    });
  } else if (elem === 2) {
    spawnProjectile(world, f, { kind: "wave", speed: 16, radius: 1.5, damage: 10, kb: 15, life: 1, height, pierce: true, color });
  } else {
    spawnProjectile(world, f, { kind: "shock", speed: 45, radius: 0.45, damage: 10, life: 0.55, height, color, onHit: (_w, _p, t) => touch(f, t, 3) });
  }
}

export const john: CharacterDef = {
  id: "john",
  name: "John",
  title: "O Avatar",
  color: 0x38bdf8,
  maxHp: 105,
  speed: 7.3,
  defense: (f) => {
    const elem = elementOf(f);
    const e = ELEMENTS[elem] ?? ELEMENTS[0];
    if (elem === 0) return { kind: "block", name: "Escudo de Gelo", description: "O gelo ergue uma proteção sólida que barra a maior parte do dano.", anim: "guard", color: e.color };
    return {
      kind: "dodge",
      name: elem === 1 ? "Propulsão de Fogo" : elem === 2 ? "Impulso de Água" : "Propulsão Elétrica",
      description: elem === 1 ? "Uma pequena explosão de fogo o lança para longe." : elem === 2 ? "Um jato de água o impulsiona para o lado." : "Uma descarga elétrica o arremessa para fora do perigo.",
      anim: "dash", color: e.color,
      onDodge(world, fighter) {
        if (fighter.dash) fighter.dash.speed = elem === 3 ? 32 : 29;
        emit(world, { type: "burst", x: fighter.x, y: 0.6, z: fighter.z, radius: elem === 2 ? 2.1 : 1.6, color: e.color, kind: "ring" });
      },
    };
  },
  basic: { name: "Golpe Elemental", damage: 9, range: 2.8, arc: 1.2, cooldown: 0.45, hitDelay: 0.13, kb: 3, anim: "slash" },
  onSpawn(_world, f) {
    setElement(f, 0);
  },
  abilities: [
    {
      id: "projetil",
      name: "Projétil Elemental",
      description: "Depende do elemento: espinho de gelo (lento), bola de fogo (explode), onda (empurra) ou choque (atordoa).",
      icon: "atom",
      cooldown: 3.5,
      ai: { type: "ranged", range: 18, minRange: 3 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "throw", 0.4);
        f.busy = 0.28;
        after(world, f, 0.12, () => shot(world, f, elementOf(f)));
      },
    },
    {
      id: "forma-animal",
      name: "Forma Animal",
      description: "Gelo: investida de bisão. Fogo: mordida de lobo que rouba vida. Água: bote de serpente venenosa. Raio: voo de corvo.",
      icon: "paw",
      cooldown: 8,
      ai: { type: "melee", range: 3.4 },
      cast(world, f) {
        const elem = elementOf(f);
        face(world, f, 14);
        if (elem === 0) {
          emit(world, { type: "text", fighterId: f.id, text: "Bisão!", color: "#7dd3fc" });
          setAnim(f, "dash", 0.42);
          f.busy = 0.42;
          startDash(f, { speed: 26, time: 0.4, damage: 18, kb: 14, radius: 2 });
        } else if (elem === 1) {
          emit(world, { type: "text", fighterId: f.id, text: "Lobo!", color: "#f97316" });
          setAnim(f, "slash2", 0.45);
          f.busy = 0.35;
          after(world, f, 0.14, () => {
            melee(world, f, { range: 3.5, arc: 1.2, damage: 20, kb: 6, lifesteal: 0.5, heavy: true, color: 0xf97316 });
          });
        } else if (elem === 2) {
          emit(world, { type: "text", fighterId: f.id, text: "Serpente!", color: "#3b82f6" });
          setAnim(f, "slash", 0.4);
          f.busy = 0.32;
          after(world, f, 0.12, () => {
            melee(world, f, {
              range: 4.2,
              arc: 0.8,
              damage: 10,
              kb: 3,
              color: 0xa3e635,
              onHit: (t) => addStatus(t, { kind: "poison", label: "Veneno", color: "#a3e635", t: 4, dps: 6, acc: 0, srcId: f.id }),
            });
          });
        } else {
          emit(world, { type: "text", fighterId: f.id, text: "Corvo!", color: "#fde047" });
          setAnim(f, "cast", 0.3);
          addStatus(f, { kind: "voo", label: "Voo de Corvo", color: "#fde047", t: 2.6, hover: 3.3, speed: 1.5 });
        }
      },
    },
    {
      id: "barreira",
      name: "Barreira de Gelo",
      description: "Ergue uma parede de gelo à frente: apaga projéteis inimigos, deixa lento quem encosta e John sofre metade do dano.",
      icon: "shield",
      cooldown: 12,
      ai: { type: "buff", range: 20 },
      cast(world, f) {
        face(world, f, 30);
        setAnim(f, "cast", 0.45);
        f.busy = 0.3;
        addStatus(f, { kind: "barreira", label: "Barreira", color: "#bae6fd", t: 4.5, resist: 0.5 });
        spawnZone(world, f, {
          kind: "icewall",
          x: f.x + Math.sin(f.yaw) * 2.4,
          z: f.z + Math.cos(f.yaw) * 2.4,
          radius: 2.6,
          life: 4.5,
          interval: 0.05,
          color: 0xbae6fd,
          onTick(w, zone, inside) {
            for (const e of inside) slow(e, 0.6, 0.45);
            for (const p of w.projectiles) {
              if (p.team !== zone.team && Math.hypot(p.x - zone.x, p.z - zone.z) <= zone.radius + p.radius) p.life = 0;
            }
          },
        });
      },
    },
    {
      id: "trocar",
      name: "Trocar Elemento",
      description: "Um toque passa para o próximo elemento; segurando, as opções aparecem com seu animal e você solta na que quiser. Ao trocar, uma explosão do elemento atinge quem está por perto.",
      icon: "refresh",
      cooldown: 4,
      ai: { type: "melee", range: 4 },
      cast(_world, f) {
        setAnim(f, "cast", SWITCH_HOLD + 0.2);
      },
      charge: {
        max: SWITCH_HOLD,
        release(world, f, p) {
          const elem = (elementOf(f) + 1 + Math.min(3, Math.floor(p * 4))) % ELEMENTS.length;
          setElement(f, elem);
          const e = ELEMENTS[elem] ?? ELEMENTS[0];
          emit(world, { type: "text", fighterId: f.id, text: `${e.name}!`, color: e.css });
          setAnim(f, "spin", 0.4);
          f.busy = 0.3;
          after(world, f, 0.1, () => {
            const near = enemiesOf(world, f).filter((o) => Math.hypot(o.x - f.x, o.z - f.z) <= 4.4);
            explode(world, f, f.team, f.x, f.z, { radius: 4.2, damage: 12, kb: elem === 2 ? 16 : 6, color: e.color });
            for (const o of near) touch(f, o, elem);
          });
        },
      },
    },
    {
      id: "barragem",
      name: "Barragem dos Quatro Elementos",
      description: "ULTIMATE. Dispara oito projéteis seguidos, passando duas vezes pelos quatro elementos.",
      icon: "sparkles",
      cooldown: 2,
      ai: { type: "ranged", range: 20 },
      cast(world, f) {
        face(world, f, 60);
        setAnim(f, "ult", 1.7);
        f.busy = 1.6;
        f.rootT = 1.6;
        emit(world, { type: "burst", x: f.x, y: 0, z: f.z, radius: 4, color: 0xffffff, kind: "ult" });
        for (let i = 0; i < 8; i++) {
          after(world, f, 0.3 + i * 0.16, () => {
            face(world, f, 60);
            shot(world, f, i % 4);
          });
        }
      },
    },
  ],
};
