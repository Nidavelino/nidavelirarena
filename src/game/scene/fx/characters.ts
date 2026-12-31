export interface FxCharacterProfile {
  /** Secondary color used to give impacts and melee effects a character identity. */
  accent: number;
  /** Multiplier for the size of heavy impact bursts. */
  impactRadius: number;
  /** Multiplier for the secondary impact ring. */
  ringScale: number;
  /** Particle count multiplier for light hits. */
  sparkScale: number;
  /** Launch speed for the character's impact particles. */
  sparkSpeed: number;
  /** Small secondary particle burst in the signature color. */
  accentSparks: number;
}

const DEFAULT_PROFILE: FxCharacterProfile = {
  accent: 0xffffff,
  impactRadius: 1,
  ringScale: 1,
  sparkScale: 1,
  sparkSpeed: 8,
  accentSparks: 3,
};

/** Signature impact treatment for every playable fighter and Arcade boss. */
export const CHARACTER_FX_PROFILES: Record<string, FxCharacterProfile> = {
  severino: { accent: 0xe879f9, impactRadius: 1.08, ringScale: 1.16, sparkScale: 1.12, sparkSpeed: 9, accentSparks: 5 },
  glando: { accent: 0x7dd3fc, impactRadius: 0.98, ringScale: 1.08, sparkScale: 0.92, sparkSpeed: 7, accentSparks: 4 },
  lucifer: { accent: 0xff7a1a, impactRadius: 1.18, ringScale: 1.22, sparkScale: 1.18, sparkSpeed: 11, accentSparks: 7 },
  brunj: { accent: 0x93c5fd, impactRadius: 1.14, ringScale: 1.2, sparkScale: 1.05, sparkSpeed: 10, accentSparks: 6 },
  misty: { accent: 0xffe08a, impactRadius: 0.96, ringScale: 1.1, sparkScale: 0.94, sparkSpeed: 8, accentSparks: 5 },
  kahel: { accent: 0x4ade80, impactRadius: 1.04, ringScale: 1.12, sparkScale: 1.08, sparkSpeed: 8, accentSparks: 5 },
  valefor: { accent: 0xc9a66b, impactRadius: 1.02, ringScale: 1.14, sparkScale: 1, sparkSpeed: 8, accentSparks: 5 },
  bruce: { accent: 0xfbbf24, impactRadius: 1.12, ringScale: 0.96, sparkScale: 0.9, sparkSpeed: 12, accentSparks: 4 },
  claire: { accent: 0xff2d55, impactRadius: 1.06, ringScale: 1.08, sparkScale: 1.14, sparkSpeed: 9, accentSparks: 6 },
  darkkano: { accent: 0xa855f7, impactRadius: 1.1, ringScale: 1.2, sparkScale: 1.1, sparkSpeed: 7, accentSparks: 6 },
  draella: { accent: 0x86efac, impactRadius: 0.94, ringScale: 1.16, sparkScale: 0.92, sparkSpeed: 9, accentSparks: 4 },
  ember: { accent: 0xfb923c, impactRadius: 1.08, ringScale: 1.12, sparkScale: 1.12, sparkSpeed: 11, accentSparks: 7 },
  guts: { accent: 0xfde047, impactRadius: 1.16, ringScale: 1.04, sparkScale: 1.05, sparkSpeed: 13, accentSparks: 6 },
  inosuke: { accent: 0xe2e8f0, impactRadius: 1.08, ringScale: 0.98, sparkScale: 1.18, sparkSpeed: 12, accentSparks: 5 },
  john: { accent: 0x38bdf8, impactRadius: 1.02, ringScale: 1.12, sparkScale: 1.02, sparkSpeed: 9, accentSparks: 5 },
  kryde: { accent: 0xd6b36b, impactRadius: 0.98, ringScale: 1.18, sparkScale: 0.9, sparkSpeed: 7, accentSparks: 4 },
  wanheada: { accent: 0xff7849, impactRadius: 1.12, ringScale: 1.14, sparkScale: 1.16, sparkSpeed: 11, accentSparks: 7 },
  yukio: { accent: 0x60a5fa, impactRadius: 1.04, ringScale: 1.14, sparkScale: 1.02, sparkSpeed: 10, accentSparks: 5 },
  zahir: { accent: 0x67e8f9, impactRadius: 1.02, ringScale: 1.12, sparkScale: 0.98, sparkSpeed: 8, accentSparks: 5 },
};

export function getCharacterFxProfile(characterId: string | undefined): FxCharacterProfile {
  return characterId ? (CHARACTER_FX_PROFILES[characterId] ?? DEFAULT_PROFILE) : DEFAULT_PROFILE;
}
