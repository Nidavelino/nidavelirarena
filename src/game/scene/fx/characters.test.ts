import { describe, expect, it } from "vitest";
import { CHARACTER_FX_PROFILES, getCharacterFxProfile } from "./characters";

describe("character FX profiles", () => {
  it("provides a signature impact profile for every playable fighter and boss", () => {
    const expected = [
      "severino", "glando", "lucifer", "brunj", "misty", "kahel", "valefor",
      "bruce", "claire", "darkkano", "draella", "ember", "guts", "inosuke",
      "john", "kryde", "wanheada", "yukio", "zahir",
    ];

    expect(Object.keys(CHARACTER_FX_PROFILES).sort()).toEqual(expected.sort());
  });

  it("falls back safely for missing or unknown characters", () => {
    expect(getCharacterFxProfile(undefined)).toEqual(getCharacterFxProfile("unknown-character"));
  });

  it("keeps a distinct accent for the main character themes", () => {
    const accents = new Set(Object.values(CHARACTER_FX_PROFILES).map((profile) => profile.accent));
    expect(accents.size).toBeGreaterThan(10);
  });
});
