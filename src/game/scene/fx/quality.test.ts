import { describe, expect, it } from "vitest";
import { getFxBudget } from "./quality";

describe("FX quality budgets", () => {
  it("keeps the high preset at the full particle budget", () => {
    expect(getFxBudget("alta")).toEqual({
      particleLimit: 420,
      particlesPerFrame: 180,
      emissionScale: 1,
    });
  });

  it("reduces both live particles and burst emission for economy mode", () => {
    const high = getFxBudget("alta");
    const economy = getFxBudget("economica");

    expect(economy.particleLimit).toBeLessThan(high.particleLimit);
    expect(economy.particlesPerFrame).toBeLessThan(high.particlesPerFrame);
    expect(economy.emissionScale).toBeLessThan(high.emissionScale);
  });
});
