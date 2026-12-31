export type FxQuality = "alta" | "economica";

export interface FxBudget {
  /** Maximum number of live particle instances rendered at once. */
  particleLimit: number;
  /** Global particle spawn cap for one rendered frame. */
  particlesPerFrame: number;
  /** Scales requested particle bursts before applying the frame cap. */
  emissionScale: number;
}

const HIGH_BUDGET: FxBudget = {
  particleLimit: 420,
  particlesPerFrame: 180,
  emissionScale: 1,
};

const ECONOMY_BUDGET: FxBudget = {
  particleLimit: 190,
  particlesPerFrame: 78,
  emissionScale: 0.55,
};

export function getFxBudget(quality: FxQuality): FxBudget {
  return quality === "economica" ? ECONOMY_BUDGET : HIGH_BUDGET;
}
