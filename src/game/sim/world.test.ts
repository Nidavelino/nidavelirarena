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

  it("o corte pesado da Wanheada causa 28 de dano", () => {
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
import { darkkano, MAX_RUNES, VOID_BASE, VOID_PER_RUNE } from "./characters/darkkano";
import { draella, ICE_RAIN_DURATION } from "./characters/draella";
import { ELEMENTS, elementOf, john } from "./characters/john";
import { severino } from "./characters/severino";
import { zahir } from "./characters/zahir";
import { isStunned } from "./world";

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
        expect(a.hp + world.fighters[1]!.hp).toBeLessThan(p1.maxHp + p2.maxHp);
      }
    }
  });

  it("as runas do Darkkano acumulam até 5 e cada uma soma dano à ultimate", () => {
    const { world, a, b } = start(darkkano, guts);
    for (let i = 0; i < MAX_RUNES + 2; i++) {
      a.cds[1] = 0;
      expect(tryCast(world, a, 1)).toBe(true);
      run(world, 0.4);
    }
    expect(b.hp).toBe(guts.maxHp);
    expect(a.statuses.find((s) => s.kind === "runa")?.stacks).toBe(MAX_RUNES);
    b.x = a.x;
    b.z = a.z + 3;
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, 0.7);
    expect(b.hp).toBe(guts.maxHp - (VOID_BASE + VOID_PER_RUNE * MAX_RUNES));
    expect(a.statuses.some((s) => s.kind === "runa")).toBe(false);
  });

  it("a Palavra de Poder do Zahir atordoa quem está perto", () => {
    const { world, a, b } = start(zahir, guts);
    b.x = a.x;
    b.z = a.z + 6;
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, 1);
    expect(isStunned(b)).toBe(true);
    run(world, 2.5);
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

  it("John troca de elemento na ordem gelo, fogo, água, raio", () => {
    const { world, a } = start(john, guts);
    expect(elementOf(a)).toBe(0);
    for (let i = 1; i <= ELEMENTS.length; i++) {
      a.cds[3] = 0;
      expect(tryCast(world, a, 3)).toBe(true);
      run(world, 0.5);
      expect(elementOf(a)).toBe(i % ELEMENTS.length);
    }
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

  it("o demônio plantado emerge após 1 segundo e persegue o inimigo", () => {
    const { world, a, b } = start(severino, guts);
    expect(tryCast(world, a, 0)).toBe(true);
    expect(world.zones[0]?.kind).toBe("demonseed");
    run(world, 0.95);
    expect(world.fighters).toHaveLength(2);
    run(world, 0.1);
    expect(world.fighters).toHaveLength(3);
    const minion = world.fighters[2]!;
    expect(minion.allowed).toEqual([]);
    const distance = Math.hypot(minion.x-b.x,minion.z-b.z);
    for(let t=0;t<4;t+=DT){ thinkBots(world,DT,"dificil"); b.intent.mx=0;b.intent.mz=0;b.intent.attack=false;b.intent.ability=-1;step(world,DT); }
    expect(Math.hypot(minion.x-b.x,minion.z-b.z)).toBeLessThan(distance);
    expect(b.hp).toBeLessThan(b.maxHp);
  });
});

import { addStatus, BASIC_PACE, MOVE_PACE, tryBasic } from "./world";
it("o teleporte segue a direção do olhar e causa apenas 5 de dano na chegada", () => {
  const { world,a,b }=start(severino,guts);
  a.x=0;a.z=0;a.yaw=Math.PI/2;b.x=8;b.z=0;
  expect(tryCast(world,a,1)).toBe(true);
  expect(a.x).toBeCloseTo(7);expect(a.z).toBeCloseTo(0);
  expect(b.hp).toBe(b.maxHp-5);
  expect(a.busy).toBeLessThan(.2);
});
it("o corte da katana impulsiona Darkkano com o cabelo",()=>{
  const {world,a,b}=start(darkkano,guts);a.x=0;a.z=0;b.x=0;b.z=6;
  tryCast(world,a,2);expect(a.anim.name).toBe("hairdash");expect(a.dash).not.toBeNull();
  run(world,.35);expect(a.z).toBeGreaterThan(3);expect(b.hp).toBe(b.maxHp-20);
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


it("cada habilidade dos nove personagens produz um efeito na luta", () => {
  for (const p1 of Object.values(CHARACTERS)) {
    for (let index = 0; index < 5; index++) {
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

it("a ultimate aleatória do Severino tem dragão, mecha e horda", () => {
  for (const [roll, kind] of [[0, "portal"], [0.4, "mecha"], [0.8, "horde"]] as const) {
    const { world, a } = start(severino, guts);
    world.rng = () => roll;
    a.ult = 100;
    tryCast(world, a, 4);
    if (kind === "horde") {
      expect(world.fighters.filter((f) => f.summon)).toHaveLength(4);
      expect(world.fighters.filter((f) => f.summon).every((f) => f.allowed?.length === 0)).toBe(true);
    } else {
      expect(world.zones[0]?.kind).toBe(kind);
      // The dragon bites at 0.45 s and spits on the second tick (just after 0.9 s).
      run(world, 1.05);
      expect(world.projectiles.length).toBeGreaterThan(0);
    }
  }
});

it("a fera marinha aleatória do Zahir tem três formas", () => {
  for (const [roll, kind] of [[0, "shark"], [0.4, "jelly"], [0.8, "whale"]] as const) {
    const { world, a } = start(zahir, guts);
    world.rng = () => roll;
    tryCast(world, a, 0);
    run(world, 0.1);
    expect(world.projectiles[0]?.kind).toBe(kind);
  }
});

it("Wanheada usa poder dracônico, não elétrico",()=>{
  const {world,a}=start(guts,claire);
  tryCast(world,a,3);
  expect(a.statuses.some(s=>s.kind==="dragonpower")).toBe(true);
  run(world,.6);a.ult=100;tryCast(world,a,4);run(world,.6);
  expect(world.projectiles.some(p=>p.kind==="dragonorb")).toBe(true);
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
