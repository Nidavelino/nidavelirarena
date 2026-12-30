import { afterEach, describe, expect, it, vi } from "vitest";
import { STORIES, buildWaves } from "../../../data/survivalStories";
import { enemyDef } from "../../sim/survival";
import { createWorld } from "../../sim/world";
import { Rig } from "../rig";
import { getLook } from "./index";
import { SURVIVAL_LOOKS } from "./survival";

afterEach(() => vi.restoreAllMocks());

describe("modelos do Campanário", () => {
  const story = STORIES.find((s) => s.id === "campanario-das-corujas")!;
  const creatures = [
    [story.basics[0], "surv-cultista-suindara"],
    [story.basics[1], "surv-coruja-carniceira"],
    [story.specialists[0], "surv-suindara"],
    [story.specialists[1], "surv-harpia"],
    [story.tank, "surv-horuspex"],
    [story.boss, "surv-chefe-campanario-das-corujas"],
  ] as const;

  for (const [creature, id] of creatures) {
    it(`${creature.name} carrega e anima seu modelo exclusivo`, () => {
      // No WebGL is needed to build the geometry or exercise its animations.
      vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
      const def = enemyDef(creature, 1, story.id, story.region);
      expect(def.id).toBe(id);
      const look = getLook(def.id);
      expect(look).toBe(SURVIVAL_LOOKS[id]);
      const world = createWorld({ p1: def, p2: def, seed: 3 });
      const fighter = world.fighters[0]!;
      const rig = new Rig(look);
      try {
        for (const moving of [false, true]) {
          fighter.speedNow = moving ? 5 : 0;
          fighter.busy = moving ? 0.5 : 0;
          fighter.vars["mortalhaPhase"] = moving ? 2 : 1;
          for (const t of [0, 0.5, 1.5]) {
            expect(() => rig.update(fighter, t, 1 / 60)).not.toThrow();
            rig.root.traverse((object) => {
              expect([...object.position.toArray(), ...object.rotation.toArray().slice(0, 3), ...object.scale.toArray()].every((value) => typeof value === "number" && Number.isFinite(value))).toBe(true);
            });
          }
        }
      } finally {
        rig.dispose();
      }
    });
  }

  it("Suindara foi convertida em Carrasco agressivo com três técnicas", () => {
    const def = enemyDef(story.specialists[0], 1, story.id, story.region);
    expect(def.id).toBe("surv-suindara");
    expect(def.name).toBe("Carrasco");
    expect(def.speed).toBeGreaterThanOrEqual(9);
    expect(def.basic.damage).toBe(3);
    expect(def.basic.cooldown).toBeLessThan(0.6);
    expect(def.abilities.slice(0, 3).map((ability) => ability.name)).toEqual([
      "Investida Predatória",
      "Giro das Duas Facas",
      "Duas Investidas",
    ]);
  });

  it("todas as ondas resolvem modelos registrados", () => {
    for (const wave of buildWaves(story)) {
      for (const creature of wave.enemies) {
        const def = enemyDef(creature, wave.power, story.id, story.region);
        expect(getLook(def.id)).toBe(SURVIVAL_LOOKS[def.id]);
      }
    }
  });
});