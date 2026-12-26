import { describe, expect, it } from "vitest";
import { BOSS_ENTRIES, canSelect, selectionRoster } from "./roster";
import { BOSSES, CHARACTERS } from "./sim/characters";

describe("seleção debug", () => {
  it("libera todos os lutadores, chefes e secretos para ambos os lados", () => {
    const entries = selectionRoster(true);
    expect(entries.map((r) => r.id).sort()).toEqual([...Object.keys(CHARACTERS), ...Object.keys(BOSSES)].sort());
    for (const entry of entries) expect(canSelect(entry, true, [])).toBe(true);
  });

  it("mantém chefes e secretos bloqueados até serem escolhidos como recompensa", () => {
    const entries = selectionRoster(false);
    for (const id of [...BOSS_ENTRIES.map((entry) => entry.id), "kryde", "kahel"]) {
      const entry = entries.find((r) => r.id === id)!;
      expect(entry).toBeDefined();
      expect(canSelect(entry, false, [])).toBe(false);
      expect(canSelect(entry, false, [id])).toBe(true);
    }
  });
});
