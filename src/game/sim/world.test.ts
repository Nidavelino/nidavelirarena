import { describe, expect, it } from "vitest";
import { thinkBots } from "./ai";
import { claire } from "./characters/claire";
import { guts } from "./characters/guts";
import type { Fighter, World } from "./types";
import { COUNTDOWN, ULT_PER_DAMAGE, createWorld, damage, step, tryCast } from "./world";

const DT = 1 / 60;

function start(p1 = claire, p2 = guts): { world: World; a: Fighter; b: Fighter } {
  const world = createWorld({ p1, p2, seed: 7 });
  const a = world.fighters[0]!;
  const b = world.fighters[1]!;
  for (let t = 0; t < COUNTDOWN + 0.1; t += DT) step(world, DT);
  expect(world.phase).toBe("fight");
  return { world, a, b };
}

function run(world: World, seconds: number): void {
  for (let t = 0; t < seconds; t += DT) step(world, DT);
}

describe("regras da luta", () => {
  it("a ultimate carrega só ao causar dano", () => {
    const { world, a, b } = start();
    run(world, 5);
    expect(a.ult).toBe(0);
    damage(world, a, b, 20);
    expect(a.ult).toBeCloseTo(20 * ULT_PER_DAMAGE);
    // Taking damage charges nothing.
    expect(b.ult).toBe(0);
  });

  it("a habilidade 5 só sai com a ultimate cheia e zera a carga", () => {
    const { world, a } = start();
    expect(tryCast(world, a, 4)).toBe(false);
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    expect(a.ult).toBe(0);
  });

  it("uma habilidade em recarga não pode ser usada de novo", () => {
    const { world, a } = start();
    expect(tryCast(world, a, 2)).toBe(true);
    run(world, 1);
    expect(tryCast(world, a, 2)).toBe(false);
    run(world, claire.abilities[2].cooldown);
    expect(tryCast(world, a, 2)).toBe(true);
  });

  it("o corte vampírico da Claire devolve o dano como vida", () => {
    const { world, a, b } = start();
    a.hp = 50;
    b.x = a.x;
    b.z = a.z + 2;
    expect(tryCast(world, a, 1)).toBe(true);
    run(world, 0.5);
    expect(b.hp).toBe(guts.maxHp - 18);
    expect(a.hp).toBe(68);
  });

  it("o corte pesado do Guts causa 28 de dano", () => {
    const { world, a, b } = start(guts, claire);
    b.x = a.x;
    b.z = a.z + 2.5;
    expect(tryCast(world, a, 0)).toBe(true);
    run(world, 0.6);
    expect(b.hp).toBe(claire.maxHp - 28);
  });

  it("quem zera a vida perde a rodada, e duas rodadas vencem a luta", () => {
    const { world, a, b } = start();
    damage(world, a, b, 999);
    expect(b.dead).toBe(true);
    expect(world.phase).toBe("roundEnd");
    expect(world.wins).toEqual([1, 0]);
    run(world, 10);
    expect(world.phase).toBe("fight");
    expect(b.hp).toBe(b.maxHp);
    damage(world, a, b, 999);
    run(world, 5);
    expect(world.phase).toBe("matchEnd");
    expect(world.matchWinner).toBe(0);
  });

  it("o bot luta: causa dano ao jogador parado", () => {
    const { world, a } = start();
    for (let t = 0; t < 25 && world.phase === "fight"; t += DT) {
      thinkBots(world, DT, "dificil");
      step(world, DT);
    }
    expect(a.hp).toBeLessThan(a.maxHp);
  });
});

import { CHARACTERS } from "./characters";
import { bruce, PACT_DRAIN } from "./characters/bruce";
import { darkkano, KATANA_DAMAGE, MAX_MINES, MINE_DAMAGE, VOID_DAMAGE } from "./characters/darkkano";
import { draella, ICE_RAIN_DURATION } from "./characters/draella";
import { ELEMENTS, elementOf, john, pickedElement, SWITCH_HOLD } from "./characters/john";
import { CHILD_TIME, CHIMERA_TIME, NEEDLES } from "./characters/claire";
import { ember, OVERHEAT_HOLD, overheatBonus } from "./characters/ember";
import { wanheada, FLIGHT_TIME } from "./characters/wanheada";
import { canCast, spawnProjectile } from "./world";
import { SEED_TIME, severino } from "./characters/severino";
import { SMOKE_HEAL, zahir } from "./characters/zahir";
import { isStunned, nearestEnemy } from "./world";

describe("novos personagens", () => {
  it("todos os lutadores usam as cinco habilidades e lutam como bot sem erro", () => {
    for (const p1 of Object.values(CHARACTERS)) {
      for (const p2 of Object.values(CHARACTERS)) {
        const world = createWorld({ p1, p2, seed: 3 });
        const a = world.fighters[0]!;
        a.isBot = true;
        for (let t = 0; t < 40 && world.phase !== "matchEnd"; t += DT) {
          for (const f of world.fighters) if (!f.summon) f.ult = 100;
          thinkBots(world, DT, "dificil");
          step(world, DT);
          for (const f of world.fighters) expect(Number.isFinite(f.x + f.z + f.hp + f.y)).toBe(true);
        }
        // Someone was hurt: life is missing now, or a round already ended.
        expect(a.hp + world.fighters[1]!.hp < p1.maxHp + p2.maxHp || world.wins[0] + world.wins[1] > 0).toBe(true);
      }
    }
  }, 30000);

  it("a runa do Darkkano vira mina de fogo negro, sem dar poder, com no máximo 3 no chão", () => {
    const { world, a, b } = start(darkkano, guts);
    a.x = 0; a.z = -10; b.x = 0; b.z = 12;
    for (let i = 0; i < MAX_MINES + 1; i++) {
      a.cds[1] = 0;
      a.x = i * 5 - 8;
      expect(tryCast(world, a, 1)).toBe(true);
      run(world, 0.4);
    }
    expect(world.zones.filter((z) => z.kind === "blackmine")).toHaveLength(MAX_MINES);
    expect(a.statuses.some((st) => st.damage !== undefined)).toBe(false);
    expect(b.hp).toBe(guts.maxHp);
    const mine = world.zones.find((z) => z.kind === "blackmine")!;
    b.x = mine.x; b.z = mine.z;
    run(world, 0.3);
    expect(b.hp).toBe(guts.maxHp - MINE_DAMAGE);
    expect(world.zones.filter((z) => z.kind === "blackmine")).toHaveLength(MAX_MINES - 1);
  });

  it("o Fim Rúnico causa dano fixo e desintegra quem morre nele", () => {
    const { world, a, b } = start(darkkano, guts);
    b.x = a.x; b.z = a.z + 3;
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, 0.7);
    expect(b.hp).toBe(guts.maxHp - VOID_DAMAGE);
    expect(b.vars["disintegrate"]).toBeUndefined();
    run(world, 1.5);
    b.hp = 10; b.x = a.x; b.z = a.z + 3;
    a.ult = 100; a.cds[4] = 0;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, 0.7);
    expect(b.dead).toBe(true);
    expect(b.vars["disintegrate"]).toBe(1);
  });

  it("a Palavra de Poder do Zahir atordoa quem está perto", () => {
    const { world, a, b } = start(zahir, guts);
    b.x = a.x;
    b.z = a.z + 6;
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, 1);
    expect(isStunned(b)).toBe(true);
    // Two seconds from the cast, no longer almost three.
    run(world, 0.9);
    expect(isStunned(b)).toBe(true);
    run(world, 0.3);
    expect(isStunned(b)).toBe(false);
  });

  it("a chuva de gelo marca o chão, causa dano e deixa ações e movimento lentos", () => {
    const { world, a, b } = start(draella, guts);
    b.x = a.x; b.z = a.z + 3;
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    expect(world.zones[0]?.kind).toBe("icerain");
    run(world, 0.5);
    expect(b.hp).toBe(b.maxHp);
    run(world, 0.5);
    expect(b.hp).toBeLessThan(b.maxHp);
    expect(b.statuses.find(s => s.kind === "ice-slow")?.actionSpeed).toBe(0.45);
    expect(isStunned(b)).toBe(false);
    run(world, ICE_RAIN_DURATION + 2);
    expect(b.statuses.some(s => s.kind === "ice-slow")).toBe(false);
  });

  it("o pacto do Bruce drena a própria vida, mas nunca o mata", () => {
    const { world, a } = start(bruce, guts);
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, 2);
    expect(a.hp).toBeCloseTo(bruce.maxHp - PACT_DRAIN * 2, 0);
    a.hp = 3;
    run(world, 5);
    expect(a.hp).toBe(1);
    expect(a.dead).toBe(false);
  });

  it("John troca de elemento na ordem gelo, fogo, água, raio com um toque", () => {
    const { world, a } = start(john, guts);
    expect(elementOf(a)).toBe(0);
    for (let i = 1; i <= ELEMENTS.length; i++) {
      a.cds[3] = 0;
      expect(tryCast(world, a, 3)).toBe(true);
      run(world, 0.5);
      expect(elementOf(a)).toBe(i % ELEMENTS.length);
    }
  });

  it("segurando, John passa pelas opções e solta na que escolher", () => {
    const { world, a } = start(john, guts);
    expect(tryCast(world, a, 3)).toBe(true);
    a.intent.hold = 1 << 3;
    expect(pickedElement(a)).toBe(1);
    run(world, SWITCH_HOLD * 0.6);
    // Past half of the hold the third option (raio) is lit.
    expect(pickedElement(a)).toBe(3);
    a.intent.hold = 0;
    run(world, 0.1);
    expect(elementOf(a)).toBe(3);
  });

  it("o clone do Severino dura 10 segundos e não decide a rodada", () => {
    const { world, a, b } = start(severino, guts);
    expect(tryCast(world, a, 3)).toBe(true);
    expect(world.fighters.length).toBe(3);
    const clone = world.fighters[2]!;
    expect(clone.allowed).toEqual([1, 2]);
    damage(world, b, a, 999);
    expect(world.phase).toBe("roundEnd");
    expect(world.wins).toEqual([0, 1]);
    run(world, 12);
    expect(world.fighters.length).toBe(2);
  });

  it("a semente nasce em 1 segundo e fica mais forte quanto mais se segura", () => {
    // Hold time -> what hatches. The cooldown is 6 seconds.
    expect(severino.abilities[0].cooldown).toBe(6);
    const cases = [[0, "swarm"], [0.5, "hound"], [0.9, "bocas"], [1.7, "diabo"]] as const;
    for (const [hold, kind] of cases) {
      const { world, a, b } = start(severino, guts);
      a.x = 0; a.z = -6; a.yaw = 0; b.x = 0; b.z = 6;
      expect(tryCast(world, a, 0)).toBe(true);
      a.intent.hold = 1;
      run(world, hold);
      a.intent.hold = 0;
      run(world, 0.05);
      expect(a.charging).toBeNull();
      expect(world.zones[0]?.kind).toBe(kind === "diabo" ? "fire-ant-nest" : "demonseed");
      run(world, SEED_TIME - 0.3);
      expect(world.fighters).toHaveLength(2);
      expect(world.projectiles).toHaveLength(0);
      run(world, 0.35);
      if (kind === "swarm") {
        expect(world.projectiles.some((p) => p.kind === "swarm")).toBe(true);
        run(world, 1);
        expect(b.statuses.some((st) => st.kind === "bleed")).toBe(true);
      } else {
        const minion = world.fighters[2]!;
        expect(minion.def.id).toBe(kind);
        expect(minion.team).toBe(a.team);
        if (kind === "hound") expect(minion.maxHp).toBeLessThan(30);
        if (kind === "diabo") {
          expect(minion.maxHp).toBe(70);
          expect(minion.allowed).toEqual([0, 1]);
        }
      }
    }
  });

  it("a Risonha vira o alvo de quem está por perto", () => {
    const { world, a, b } = start(severino, guts);
    a.x = 0; a.z = 0; a.yaw = 0; b.x = 0; b.z = 5;
    tryCast(world, a, 0);
    a.intent.hold = 1;
    run(world, 0.9);
    a.intent.hold = 0;
    run(world, SEED_TIME + 0.1);
    const risonha = world.fighters[2]!;
    expect(risonha.def.id).toBe("bocas");
    // Severino stands closer to Guts, but the laughing demon draws the attack.
    a.x = b.x; a.z = b.z - 1.5; risonha.x = b.x; risonha.z = b.z + 4;
    expect(nearestEnemy(world, b)).toBe(risonha);
    risonha.x = b.x + 20;
    expect(nearestEnemy(world, b)).toBe(a);
  });

  it("o cão e o diabo perseguem e ferem o inimigo", () => {
    for (const hold of [0.5, 1.7]) {
      const { world, a, b } = start(severino, guts);
      a.x = 0; a.z = -4; a.yaw = 0; b.x = 0; b.z = 5;
      tryCast(world, a, 0);
      a.intent.hold = 1;
      run(world, hold);
      a.intent.hold = 0;
      run(world, SEED_TIME + 0.1);
      for (let t = 0; t < 5; t += DT) { thinkBots(world, DT, "dificil"); b.intent.mx = 0; b.intent.mz = 0; b.intent.attack = false; b.intent.ability = -1; step(world, DT); }
      expect(b.hp).toBeLessThan(b.maxHp);
    }
  });
});

import { addStatus, BASIC_PACE, MOVE_PACE, tryBasic } from "./world";
it("o teleporte segue a direção do olhar, não causa dano e recarrega em 4 segundos", () => {
  const { world,a,b }=start(severino,guts);
  a.x=0;a.z=0;a.yaw=Math.PI/2;b.x=8;b.z=0;
  expect(tryCast(world,a,1)).toBe(true);
  expect(a.x).toBeCloseTo(7);expect(a.z).toBeCloseTo(0);
  run(world,.3);
  expect(b.hp).toBe(b.maxHp);
  expect(a.cds[1]).toBeLessThanOrEqual(4);
  expect(severino.abilities[1].cooldown).toBe(4);
});
it("o corte da katana impulsiona Darkkano com o cabelo",()=>{
  const {world,a,b}=start(darkkano,guts);a.x=0;a.z=0;b.x=0;b.z=6;
  tryCast(world,a,2);expect(a.anim.name).toBe("hairdash");expect(a.dash).not.toBeNull();
  run(world,.35);expect(a.z).toBeGreaterThan(3);expect(b.hp).toBe(b.maxHp-KATANA_DAMAGE);
});
it("a movimentação é 20% mais lenta e o ataque básico tem mais recuperação",()=>{
  const {world,a}=start();a.intent.mz=1;const z=a.z;run(world,1);
  expect(a.z-z).toBeCloseTo(a.def.speed*MOVE_PACE);
  tryBasic(world,a);expect(a.basicCd).toBeCloseTo(a.def.basic.cooldown*BASIC_PACE);
});
it("câmera lenta reduz o relógio de ações, mas não congela o alvo",()=>{
  const {world,a}=start();a.basicCd=2;a.busy=2;
  addStatus(a,{kind:"ice-slow",label:"Câmera lenta",color:"#9be7ff",t:3,speed:.45,actionSpeed:.45});
  a.intent.mz=1;const z=a.z;run(world,1);
  expect(a.basicCd).toBeCloseTo(1.55);expect(a.z).toBeGreaterThan(z);
});


it("cada habilidade de cada personagem produz um efeito na luta", () => {
  for (const p1 of Object.values(CHARACTERS)) {
    for (let index = 0; index < 5; index++) {
      // A counter stance leaves nothing behind unless it is hit; it has its own test.
      if ((p1.id === "kryde" && index === 3) || (p1.id === "inosuke" && index === 2)) continue;
      const { world, a, b } = start(p1, guts);
      a.hp = p1.maxHp / 2;
      b.hp = b.maxHp = 10000;
      b.x = a.x;
      b.z = a.z + 2.2;
      a.ult = 100;
      const beforeHp = a.hp;
      const beforeX = a.x, beforeZ = a.z;
      const beforeStatuses = JSON.stringify(a.statuses);
      world.events = [];
      expect(tryCast(world, a, index)).toBe(true);
      run(world, 1.2);
      const effect = b.hp < 10000 || a.hp !== beforeHp || b.statuses.length > 0 ||
        JSON.stringify(a.statuses) !== beforeStatuses || world.zones.length > 0 ||
        world.fighters.length > 2 || world.projectiles.length > 0 ||
        Math.hypot(a.x - beforeX, a.z - beforeZ) > 0.2;
      expect(effect, `${p1.name}: ${p1.abilities[index]?.name}`).toBe(true);
    }
  }
});

it("o clone desaparece ao completar seus 10 segundos", () => {
  const { world, a } = start(severino, guts);
  tryCast(world, a, 3);
  run(world, 9.8);
  expect(world.fighters.length).toBe(3);
  run(world, 0.4);
  expect(world.fighters.length).toBe(2);
});

it("a ultimate do Severino é sempre o dragão", () => {
  for (const roll of [0, 0.4, 0.8]) {
    const { world, a } = start(severino, guts);
    world.rng = () => roll;
    a.ult = 100;
    tryCast(world, a, 4);
    expect(world.zones[0]?.kind).toBe("portal");
    expect(world.fighters).toHaveLength(2);
    // The dragon bites at 0.45 s and spits on the second tick (just after 0.9 s).
    run(world, 1.05);
    expect(world.projectiles.some((p) => p.kind === "fireball")).toBe(true);
  }
});

it("a fera marinha do Zahir cresce com o tempo segurando: tubarão, água-viva, Totodile, baleia", () => {
  const cases = [[0, "shark"], [0.5, "jelly"], [0.9, "totodile"], [1.7, "whale"]] as const;
  for (const [hold, kind] of cases) {
    const { world, a, b } = start(zahir, guts);
    a.x = 0; a.z = -8; b.x = 0; b.z = 12;
    tryCast(world, a, 0);
    a.intent.hold = 1;
    run(world, hold);
    a.intent.hold = 0;
    run(world, 0.05);
    if (kind === "totodile") {
      const ally = world.fighters[2]!;
      expect(ally.def.id).toBe("totodile");
      expect(ally.team).toBe(a.team);
      expect(ally.allowed).toEqual([0]);
    } else expect(world.projectiles[0]?.kind).toBe(kind);
  }
});

it("o tubarão é a fera mais rápida e a água-viva atordoa", () => {
  const speeds: number[] = [];
  for (const hold of [0, 0.5, 1.7]) {
    const { world, a, b } = start(zahir, guts);
    a.x = 0; a.z = 0; a.yaw = 0; b.x = 0; b.z = 5;
    tryCast(world, a, 0);
    a.intent.hold = 1; run(world, hold); a.intent.hold = 0; run(world, 0.03);
    const p = world.projectiles[0]!;
    speeds.push(Math.hypot(p.vx, p.vz));
    if (hold === 0.5) { run(world, 0.6); expect(isStunned(b)).toBe(true); }
  }
  expect(speeds[0]).toBeGreaterThan(speeds[1]! * 2);
  expect(speeds[0]).toBeGreaterThan(speeds[2]! * 2);
});

it("a cortina de fumaça cura um pouco o Zahir", () => {
  const { world, a } = start(zahir, guts);
  a.hp = 50;
  tryCast(world, a, 3);
  expect(a.hp).toBe(50 + SMOKE_HEAL);
});

it("Guts é o Dragão do Leste, com poder dracônico elétrico", () => {
  expect(guts.name).toBe("Guts");
  const {world,a}=start(guts,claire);
  tryCast(world,a,3);
  expect(a.statuses.some(s=>s.kind==="dragonpower")).toBe(true);
  run(world,.6);a.ult=100;tryCast(world,a,4);run(world,.6);
  expect(world.projectiles.some(p=>p.kind==="orb")).toBe(true);
});

it("Wanheada dá três estocadas, três tiros, voa queimando o chão e solta um tornado de fogo", () => {
  const { world, a, b } = start(wanheada, guts);
  b.hp = b.maxHp = 1000;
  a.x = 0; a.z = 0; a.yaw = 0; b.x = 0; b.z = 2.5;
  world.events = [];
  tryCast(world, a, 0);
  run(world, 0.6);
  expect(world.events.filter((e) => e.type === "hit" && e.targetId === b.id)).toHaveLength(3);
  expect(b.hp).toBe(1000 - 27);

  b.x = 0; b.z = 12; b.vx = b.vz = 0; a.x = 0; a.z = 0;
  world.events = [];
  tryCast(world, a, 2);
  run(world, 0.9);
  expect(world.events.filter((e) => e.type === "hit" && e.targetId === b.id)).toHaveLength(3);

  b.x = 0; b.z = 20;
  tryCast(world, a, 3);
  run(world, 1.2);
  expect(a.y).toBeGreaterThan(2);
  expect(world.zones.some((z) => z.kind === "fire")).toBe(true);
  run(world, FLIGHT_TIME);
  expect(a.y).toBe(0);

  a.ult = 100;
  tryCast(world, a, 4);
  run(world, 0.7);
  expect(world.projectiles.some((p) => p.kind === "firetornado")).toBe(true);
});

it("ao fim da Forma Quimérica, Claire vira criança por 2 segundos sem habilidades", () => {
  const { world, a } = start();
  a.ult = 100;
  tryCast(world, a, 4);
  expect(CHIMERA_TIME).toBe(5);
  run(world, CHIMERA_TIME - 0.2);
  expect(a.statuses.some((s) => s.kind === "wolf")).toBe(true);
  run(world, 0.4);
  expect(a.statuses.some((s) => s.kind === "child")).toBe(true);
  for (let i = 0; i < 5; i++) { a.cds[i] = 0; a.ult = 100; expect(canCast(world, a, i)).toBe(false); }
  run(world, CHILD_TIME);
  expect(a.statuses.some((s) => s.kind === "child")).toBe(false);
  expect(canCast(world, a, 2)).toBe(true);
});

it("Claire arremessa 6 agulhas", () => {
  const { world, a, b } = start();
  a.x = 0; a.z = -10; b.x = 0; b.z = 12;
  tryCast(world, a, 2);
  run(world, 0.2);
  expect(world.projectiles.filter((p) => p.kind === "needle")).toHaveLength(NEEDLES);
  expect(NEEDLES).toBe(6);
});

it("segurar a injeção da Claire aumenta o efeito", () => {
  const healed: number[] = [];
  for (const hold of [0, 1.3]) {
    const { world, a } = start();
    world.rng = () => 0; // always the healing dose
    a.hp = 20;
    tryCast(world, a, 0);
    a.intent.hold = 1; run(world, hold); a.intent.hold = 0; run(world, 0.05);
    healed.push(a.hp - 20);
  }
  expect(healed[0]).toBeGreaterThan(0);
  expect(healed[1]).toBeGreaterThan(healed[0]! * 1.5);
});

it("o chicote do Darkkano empurra, puxa ou ergue um pilar que arremessa e bloqueia projéteis", () => {
  const far: number[] = [];
  for (const hold of [0, 0.5]) {
    const { world, a, b } = start(darkkano, guts);
    a.x = 0; a.z = 0; a.yaw = 0; b.x = 0; b.z = 4;
    tryCast(world, a, 0);
    a.intent.hold = 1; run(world, hold); a.intent.hold = 0; run(world, 0.6);
    expect(b.hp).toBeLessThan(b.maxHp);
    far.push(b.z);
  }
  expect(far[0]).toBeGreaterThan(4.5);
  expect(far[1]).toBeLessThan(3.5);

  const { world, a, b } = start(darkkano, guts);
  a.x = 0; a.z = 0; a.yaw = 0; b.x = 0; b.z = 3.4;
  tryCast(world, a, 0);
  a.intent.hold = 1; run(world, 1.2); a.intent.hold = 0; run(world, 0.45);
  expect(world.zones.some((z) => z.kind === "hairpillar")).toBe(true);
  expect(b.y).toBeGreaterThan(1);
  // A shot fired through the pillar never arrives.
  b.x = 0; b.z = 9; b.y = 0; b.vx = b.vz = b.vy = 0; b.grounded = true; b.yaw = Math.PI;
  const hp = a.hp;
  spawnProjectile(world, b, { kind: "bullet", speed: 30, radius: 0.3, damage: 10, life: 1 });
  run(world, 1.2);
  expect(world.projectiles.filter((p) => p.team === b.team && p.z < 2)).toHaveLength(0);
  expect(a.hp).toBe(hp);
});

it("o Superaquecimento do Ember fica mais forte quanto mais se segura", () => {
  const bonus: number[] = [];
  for (const hold of [0, OVERHEAT_HOLD + 0.1]) {
    const { world, a } = start(ember, guts);
    tryCast(world, a, 3);
    a.intent.hold = 1 << 3; run(world, hold); a.intent.hold = 0; run(world, 0.05);
    bonus.push(a.statuses.find((s) => s.kind === "overheat")?.damage ?? 0);
  }
  expect(bonus[0]).toBeCloseTo(overheatBonus(0), 1);
  expect(bonus[1]).toBe(overheatBonus(1));
  expect(bonus[1]).toBeGreaterThan(bonus[0]!);
});

it("o Bruce e a Draella não mudaram", () => {
  expect(bruce.abilities[4].description).toContain("drena");
  expect(PACT_DRAIN).toBe(5);
  expect(draella.abilities[4].id).toBe("chuva-de-gelo");
});

it("o quarto básico arremessa e reinicia a sequência; uma pausa encerra o combo", () => {
  const {world,a,b}=start(); b.hp=b.maxHp=1000;
  for(let i=0;i<4;i++) {
    a.x=0;a.z=0;a.yaw=0;b.x=0;b.z=2;b.vx=b.vz=b.vy=0;b.y=0;b.grounded=true;
    expect(tryBasic(world,a)).toBe(true);
    expect(a.vars["combo"]).toBe((i+1)%4);
    run(world,a.def.basic.hitDelay*BASIC_PACE+.02);
    expect(b.grounded).toBe(i!==3);
    run(world,a.def.basic.cooldown*BASIC_PACE);
  }
  run(world,1.5);expect(tryBasic(world,a)).toBe(true);expect(a.vars["combo"]).toBe(1);
});
it("um arremesso forte quica uma vez ao atingir o chão", () => {
  const {world,a,b}=start();
  damage(world,a,b,8,{kb:12,kbUp:7,heavy:true});
  expect(b.vars["bounce"]).toBe(1);
  for(let i=0;i<120 && (b.vars["bounce"] ?? 0)>0;i++) step(world,DT);
  expect(b.vars["bounce"]).toBe(0);expect(b.vy).toBeGreaterThan(0);expect(b.grounded).toBe(false);
  run(world,1);expect(b.grounded).toBe(true);
});
