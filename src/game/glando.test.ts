import { expect, it } from "vitest";
import { availableTowerRewards } from "./arcade";
import { canSelect, entryOf } from "./roster";
import { getCharacter } from "./sim/characters";

it("Glando é uma recompensa jogável somente após desbloqueio, salvo no Debug", () => {
  const entry = entryOf("glando")!;
  expect(getCharacter("glando").id).toBe("glando");
  expect(availableTowerRewards([])).toContain("glando");
  expect(canSelect(entry, false, [])).toBe(false);
  expect(canSelect(entry, false, ["glando"])).toBe(true);
  expect(canSelect(entry, true, [])).toBe(true);
});
