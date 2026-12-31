import { describe, expect, it } from "vitest";
import { BOSS_ORDER, TOWER_REWARDS, availableTowerRewards, FLOORS, createRun, floorMatch, floorTuning } from "./arcade";
import { thinkBots } from "./sim/ai";
import { getCharacter } from "./sim/characters";
import { claire } from "./sim/characters/claire";
import { METEOR_DELAY, brunj } from "./sim/characters/brunj";
import { COUNTER_WINDOW, TIME_STOP, kryde } from "./sim/characters/kryde";
import { SECOND_BAR, lucifer } from "./sim/characters/lucifer";
import { misty } from "./sim/characters/misty";
import type { CharacterDef, Fighter, World } from "./sim/types";
import { COUNTDOWN, createWorld, damage, isStunned, mods, mulberry32, step, tryCast } from "./sim/world";

const DT = 1 / 60;

function start(p1: CharacterDef, p2: CharacterDef): { world: World; a: Fighter; b: Fighter } {
  const world = createWorld({ p1, p2, seed: 7, winsNeeded: 1 });
  const a = world.fighters[0]!;
  const b = world.fighters[1]!;
  for (let t = 0; t < COUNTDOWN + 0.1; t += DT) step(world, DT);
  return { world, a, b };
}

function run(world: World, seconds: number): void {
  for (let t = 0; t < seconds; t += DT) step(world, DT);
}

describe("torre Arcanium", () => {
  it("seis lutadores aleatórios diferentes e depois Glando, Brunj, Misty e Lúcifer", () => {
    for (const seed of [1, 2, 3]) {
      const r = createRun("claire", mulberry32(seed));
      const fighters = r.ladder.slice(0, FLOORS);
      expect(new Set(fighters).size).toBe(6);
      expect(fighters).not.toContain("claire");
      for (const id of TOWER_REWARDS) expect(fighters).not.toContain(id);
      expect(r.ladder.slice(FLOORS)).toEqual(["glando", "brunj", "misty", "lucifer"]);
    }
    expect(BOSS_ORDER).toEqual(["glando", "brunj", "misty", "lucifer"]);
  });

  it("cada andar é mais difícil que o anterior", () => {
    for (let i = 1; i < FLOORS; i++) {
      expect(floorTuning(i).react).toBeLessThan(floorTuning(i - 1).react);
      expect(floorTuning(i).skill).toBeGreaterThan(floorTuning(i - 1).skill);
    }
  });

  it("cada luta é uma rodada só e a vida volta cheia na seguinte", () => {
    const r = createRun("claire", mulberry32(4));
    const first = floorMatch(r);
    expect(first.winsNeeded).toBe(1);
    expect(first.arcade?.kind).toBe("floor");
    expect(floorMatch({ ...r, stage: 9 }).arcade?.kind).toBe("final");
    const { world, a, b } = start(getCharacter(first.player), getCharacter(first.enemy));
    damage(world, b, a, 60);
    damage(world, a, b, 9999);
    run(world, 4);
    expect(world.phase).toBe("matchEnd");
    expect(world.matchWinner).toBe(0);
    const next = start(getCharacter(r.player), getCharacter(floorMatch({ ...r, stage: 1 }).enemy));
    expect(next.a.hp).toBe(next.a.maxHp);
  });

  it("oferece todos os chefes, Khael e Kryde como recompensa sem outra batalha", () => {
    expect(availableTowerRewards([]).sort()).toEqual(["brunj", "misty", "lucifer", "glando", "kahel", "kryde"].sort());
    expect(floorMatch({ ...createRun("claire"), stage: 9 }).arcade?.kind).toBe("final");
  });

  it("não oferece lutadores já desbloqueados", () => {
    expect(availableTowerRewards(["glando", "kahel"])).not.toContain("glando");
    expect(availableTowerRewards(["glando", "kahel"])).not.toContain("kahel");
    expect(availableTowerRewards(TOWER_REWARDS)).toEqual([]);
  });
});

describe("chefes", () => {
  it("Misty tem 130 de vida e Lúcifer mantém suas duas barras atuais", () => {
    expect(misty.maxHp).toBe(110);
    expect(lucifer.maxHp).toBe(160);
    expect(SECOND_BAR).toBe(200);
  });

  it("Lúcifer tem duas barras de vida e volta mais forte na segunda", () => {
    const { world, a, b } = start(claire, lucifer);
    damage(world, a, b, 9999);
    expect(b.dead).toBe(false);
    expect(b.hp).toBe(SECOND_BAR);
    expect(world.phase).toBe("fight");
    expect(mods(b).damage).toBeGreaterThan(1);
    run(world, 2);
    damage(world, a, b, 9999);
    expect(b.dead).toBe(true);
    expect(world.roundWinner).toBe(0);
  });

  it("o meteoro de Brunj cai no ponto marcado só depois do aviso", () => {
    const { world, a, b } = start(claire, brunj);
    a.isBot = false;
    expect(tryCast(world, b, 1)).toBe(true);
    const hp = a.hp;
    run(world, METEOR_DELAY - 0.2);
    expect(a.hp).toBe(hp);
    run(world, 0.4);
    expect(a.hp).toBeLessThan(hp);
  });

  it("a chuva de meteoros de Brunj deixa o alvo lento", () => {
    const { world, a, b } = start(claire, brunj);
    b.ult = 100;
    expect(tryCast(world, b, 4)).toBe(true);
    run(world, 0.7);
    expect(mods(a).speed).toBeLessThan(1);
  });

  it("a nave de Misty luta ao lado dela e não decide a rodada", () => {
    const { world, a, b } = start(claire, misty);
    b.ult = 100;
    expect(tryCast(world, b, 4)).toBe(true);
    const ship = world.fighters.find((f) => f.def.id === "nave");
    expect(ship?.team).toBe(b.team);
    expect(ship?.summon).toBe(true);
    const hp = a.hp;
    for (let t = 0; t < 6; t += DT) {
      b.intent.mx = 0;
      b.intent.mz = 0;
      b.isBot = false;
      thinkBots(world, DT, "dificil");
      step(world, DT);
    }
    expect(a.hp).toBeLessThan(hp);
    damage(world, a, b, 9999);
    expect(world.roundWinner).toBe(0);
  });
});

describe("Kryde", () => {
  it("para o tempo do adversário por 3 segundos", () => {
    const { world, a, b } = start(kryde, claire);
    a.ult = 100;
    expect(tryCast(world, a, 4)).toBe(true);
    run(world, TIME_STOP - 0.2);
    expect(isStunned(b)).toBe(true);
    run(world, 0.4);
    expect(isStunned(b)).toBe(false);
  });

  it("o contra-ataque anula o golpe e devolve o dano", () => {
    const { world, a, b } = start(kryde, claire);
    expect(tryCast(world, a, 3)).toBe(true);
    const hp = a.hp;
    expect(damage(world, b, a, 20)).toBe(0);
    expect(a.hp).toBe(hp);
    expect(b.hp).toBeLessThan(b.maxHp);
    // Only one hit is turned back.
    expect(damage(world, b, a, 20)).toBe(20);
    run(world, COUNTER_WINDOW + 0.1);
    expect(a.statuses.some((s) => s.kind === "guarda")).toBe(false);
  });
});
