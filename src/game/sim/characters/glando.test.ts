import { expect, it } from "vitest";
import { createWorld, damage, step, tryCast } from "../world";
import { getCharacter } from "./index";
import { FREEZING_CUT_WINDUP, glando, GLANDO_SECOND_BAR } from "./glando";

function fight() {
  const world = createWorld({ p1: glando, p2: getCharacter("claire"), seed: 7 });
  world.phase = "fight";
  const fighter = world.fighters[0]!;
  const enemy = world.fighters[1]!;
  fighter.isBot = false;
  enemy.isBot = false;
  fighter.x = 0;
  fighter.z = 0;
  fighter.yaw = 0;
  enemy.x = 0;
  enemy.z = 2;
  return { world, fighter, enemy };
}

it("Glando tem 120 de vida na primeira fase e 90 na segunda", () => {
  const { world, fighter, enemy } = fight();
  expect(fighter.hp).toBe(120);
  expect(fighter.maxHp).toBe(120);
  expect(fighter.def.lives).toBe(2);

  damage(world, enemy, fighter, 999);
  expect(fighter.dead).toBe(false);
  expect(fighter.vars["phase"]).toBe(2);
  expect(fighter.hp).toBe(GLANDO_SECOND_BAR);
  expect(fighter.maxHp).toBe(GLANDO_SECOND_BAR);

  damage(world, enemy, fighter, 999);
  expect(fighter.dead).toBe(true);
});

it("Corte Congelante só causa dano depois do carregamento", () => {
  const { world, fighter, enemy } = fight();
  expect(tryCast(world, fighter, 3)).toBe(true);
  expect(enemy.hp).toBe(enemy.maxHp);
  expect(world.zones.some((zone) => zone.kind === "icecharge")).toBe(true);

  for (let elapsed = 0; elapsed < FREEZING_CUT_WINDUP - 0.1; elapsed += 1 / 60) step(world, 1 / 60);
  expect(enemy.hp).toBe(enemy.maxHp);

  for (let elapsed = 0; elapsed < 0.2; elapsed += 1 / 60) step(world, 1 / 60);
  expect(enemy.hp).toBeLessThan(enemy.maxHp);
  expect(enemy.statuses.some((status) => status.kind === "stun")).toBe(true);
});
