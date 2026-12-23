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
