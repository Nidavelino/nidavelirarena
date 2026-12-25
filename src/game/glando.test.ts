import { describe, expect, it, vi } from "vitest";
import { canSelect, entryOf, selectionRoster } from "./roster";
import { getCharacter } from "./sim/characters";
import { createWorld, step, tryCast } from "./sim/world";
import { getLook } from "./scene/looks";
import { Rig } from "./scene/rig";

describe("Glando integrado", () => {
  it("é chefe selecionável nos dois lados do Debug, sem entrar no duelo normal", () => {
    const entry = entryOf("glando")!;
    expect(getCharacter("glando").name).toBe("Glando");
    expect(selectionRoster(true)).toContain(entry);
    expect(canSelect(entry, true, [])).toBe(true);
    expect(selectionRoster(false)).not.toContain(entry);
  });

  it.each([0, 1, 2, 3, 4])("executa a habilidade %i escrita pelo usuário", (slot) => {
    const world = createWorld({ p1: getCharacter("glando"), p2: getCharacter("claire"), seed: 3 });
    world.phase = "fight";
    const fighter = world.fighters[0]!;
    fighter.ult = 100;
    tryCast(world, fighter, slot);
    expect(fighter.anim.name).not.toBe("idle");
    for (let i = 0; i < 60; i++) step(world, 1 / 60);
    expect(Number.isFinite(fighter.hp)).toBe(true);
    if (slot === 4) expect(world.zones.filter((z) => z.kind === "ice")).toHaveLength(5);
  });

  it("mostra Praga ao lado de Glando na apresentação, sem transformá-lo em invocação de combate", () => {
    const world = createWorld({ p1: getCharacter("glando"), p2: getCharacter("claire"), seed: 3 });
    const fighter = world.fighters[0]!;
    const canvas = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const rig = new Rig(getLook("glando"));
    canvas.mockRestore();
    const praga = rig.root.getObjectByName("Praga")!;
    fighter.vars["versus"] = 1;
    rig.update(fighter, 1, 1 / 60);
    expect(praga.visible).toBe(true);
    expect(praga.position.x).toBeGreaterThan(0.8);
    fighter.vars["versus"] = 0;
    rig.update(fighter, 2, 1 / 60);
    expect(praga.visible).toBe(false);
    rig.dispose();
  });
});