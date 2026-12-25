import { describe, expect, it } from "vitest";
import { BOSS_ENTRIES, canSelect, selectionRoster } from "./roster";
import { BOSSES, CHARACTERS } from "./sim/characters";

describe("seleção debug", () => {
  it("libera todos os lutadores, chefes e secretos para ambos os lados", () => {
    const entries = selectionRoster(true);
    expect(entries.map((r) => r.id).sort()).toEqual([...Object.keys(CHARACTERS), ...Object.keys(BOSSES)].sort());
    for (const entry of entries) expect(canSelect(entry, true, [])).toBe(true);
  });

  it("mantém chefes fora e Kryde bloqueado na seleção normal", () => {
    const entries = selectionRoster(false);
    for (const boss of BOSS_ENTRIES) {
      expect(entries).not.toContain(boss);
      expect(canSelect(boss, false, [])).toBe(false);
    }
    const kryde = entries.find((r) => r.id === "kryde")!;
    expect(canSelect(kryde, false, [])).toBe(false);
    expect(canSelect(kryde, false, ["kryde"])).toBe(true);
  });
});