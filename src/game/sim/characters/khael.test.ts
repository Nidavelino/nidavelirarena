import { describe, expect, it } from "vitest";
import { kahel } from "./khael";
import { guts } from "./guts";
import { createWorld, step } from "../world";

describe("habilidades de Kahel", () => {
  it.each([
    { slot: 0, charge: 0.4, kind: "komodo", duration: 4, dps: 3 },
    { slot: 1, charge: 1, kind: "poison-orb", duration: 5, dps: 4 },
  ])("$kind aplica veneno com dano contínuo", ({ slot, charge, kind, duration, dps }) => {
    const world = createWorld({ p1: kahel, p2: guts, seed: 7 });
    const fighter = world.fighters[0]!;
    const target = world.fighters[1]!;
    kahel.abilities[slot]!.charge!.release(world, fighter, charge);
    const projectile = world.projectiles.find((p) => p.kind === kind)!;
    expect(projectile).toBeDefined();
    expect(projectile.onHit).toBeTypeOf("function");
    projectile.onHit!(world, projectile, target, 0);
    expect(target.statuses.find((s) => s.kind === "poison")).toMatchObject({
      t: duration, dur: duration, dps, srcId: fighter.id,
    });
    world.projectiles = [];
    world.phase = "fight";
    const hp = target.hp;
    for (let i = 0; i < 31; i++) step(world, 1 / 60);
    expect(target.hp).toBeCloseTo(hp - dps * 0.5);
  });

  it("o empurrão da bengala gera um único corte verde ligado ao lutador", () => {
    const world = createWorld({ p1: kahel, p2: guts, seed: 7 });
    const fighter = world.fighters[0]!;
    kahel.abilities[1]!.charge!.release(world, fighter, 0);
    const slashes = world.events.filter((event) => event.type === "slash");
    expect(slashes).toEqual([
      { type: "slash", fighterId: fighter.id, range: 3.6, arc: 1.4, color: 0x4ade80 },
    ]);
  });
});