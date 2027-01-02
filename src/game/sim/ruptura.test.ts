import { describe, expect, it } from "vitest";
import { getCharacter } from "./characters";
import { buildRupturaUpgradeOptions, initRuptura, RUPTURA_EQUIPMENT, chooseRupturaUpgrade } from "./ruptura";
import { createWorld } from "./world";

function createRupturaWorld() {
  const world = createWorld({ p1: getCharacter("severino"), p2: getCharacter("guts"), seed: 17 });
  world.phase = "fight";
  initRuptura(world);
  return world;
}

describe("Ruptura", () => {
  it("registra os vinte equipamentos definidos para o modo", () => {
    const ids = RUPTURA_EQUIPMENT.map(([id]) => id);
    expect(ids).toHaveLength(20);
    expect(new Set(ids).size).toBe(20);
  });

  it("oferece equipamentos novos enquanto ainda há espaço", () => {
    const world = createRupturaWorld();
    world.ruptura!.equipment = [
      { id: "runa-corte", level: 1 },
      { id: "drone-atirador", level: 1 },
      { id: "facas", level: 1 },
      { id: "mini-planeta", level: 1 },
    ];
    world.rng = () => 0.12;
    const options = buildRupturaUpgradeOptions(world);
    expect(options.some((option) => option.kind === "equipment" && option.id === "tridente")).toBe(true);
  });

  it("com cinco equipamentos, oferece apenas melhorias do próprio arsenal", () => {
    const world = createRupturaWorld();
    const owned = [
      { id: "runa-corte", level: 1 },
      { id: "drone-atirador", level: 2 },
      { id: "facas", level: 3 },
      { id: "mini-planeta", level: 4 },
      { id: "tridente", level: 1 },
    ];
    const ownedIds = new Set(owned.map((item) => item.id));
    world.ruptura!.equipment = owned;
    world.rng = () => 0;
    const options = buildRupturaUpgradeOptions(world);
    const equipmentOptions = options.filter((option) => option.kind === "equipment");
    expect(equipmentOptions.length).toBeGreaterThan(0);
    expect(equipmentOptions.every((option) => ownedIds.has(option.id))).toBe(true);
    expect(options.some((option) => option.kind === "attribute")).toBe(false);
    expect(options.length).toBe(3);
  });

  it("aprimora um equipamento existente sem abrir espaço além dos cinco", () => {
    const world = createRupturaWorld();
    const state = world.ruptura!;
    state.equipment = [
      { id: "runa-corte", level: 1 },
      { id: "drone-atirador", level: 1 },
      { id: "facas", level: 1 },
      { id: "mini-planeta", level: 1 },
      { id: "tridente", level: 1 },
    ];
    state.choices = [{
      id: "drone-atirador",
      kind: "equipment",
      name: "Drone Atirador",
      description: "Upgrade",
      icon: "🤖",
      rarity: "comum",
    }];
    expect(chooseRupturaUpgrade(world, "drone-atirador")).toBe(true);
    expect(state.equipment).toHaveLength(5);
    expect(state.equipment.find((item) => item.id === "drone-atirador")?.level).toBe(2);
  });
});
