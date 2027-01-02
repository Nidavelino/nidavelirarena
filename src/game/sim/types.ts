// Pure game rules: no React, no three.js. The scene only draws this state.

export interface Status {
  /** Stable key (one status per kind on a fighter). Used by looks and the HUD. */
  kind: string;
  label: string;
  color: string;
  t: number;
  dur: number;
  speed?: number;
  damage?: number;
  attackSpeed?: number;
  /** Local action clock, for slow-motion effects. */
  actionSpeed?: number;
  lifesteal?: number;
  stun?: boolean;
  /** Damage over time, per second. */
  dps?: number;
  acc?: number;
  srcId?: number;
  /** While active, every hit the owner lands applies this poison. */
  applyPoison?: { dps: number; t: number };
  /** How many times it was stacked (runes). */
  stacks?: number;
  /** Multiplies damage taken (0.5 halves it). */
  resist?: number;
  /** While active the fighter floats at this height. */
  hover?: number;
  /** Life the owner loses per second; never the last point. */
  drain?: number;
  /** While active the fighter cannot use abilities. */
  silence?: boolean;
  /** Guarding: hits from enemies are weakened by `resist`, push nothing and wear the guard down. */
  block?: boolean;
  /** Dodging: hits from enemies miss. */
  evade?: boolean;
  /** While active the fighter cannot be healed. */
  noHeal?: boolean;
  /** While active, the next hit from an enemy is cancelled and this runs instead. */
  counter?: (world: World, f: Fighter, src: Fighter) => void;
  /** Runs when the status runs out on a living fighter. */
  onEnd?: (world: World, f: Fighter) => void;
}

export interface Intent {
  /** World-space move direction, length 0..1. */
  mx: number;
  mz: number;
  jump: boolean;
  attack: boolean;
  /** Ability slot to cast this step, or -1. */
  ability: number;
  /** Bitmask of ability slots whose button is held down (charged abilities). */
  hold: number;
  /** The defense button is held: a dodge fires on the press, a block lasts while held. */
  defend: boolean;
}

export interface Anim {
  name: string;
  t: number;
  dur: number;
}

export interface Dash {
  dx: number;
  dz: number;
  speed: number;
  t: number;
  damage: number;
  kb: number;
  radius: number;
  hitIds: number[];
}

export type AiHint =
  | { type: "melee"; range: number }
  | { type: "ranged"; range: number; minRange?: number }
  | { type: "dash"; range: number; minRange?: number }
  | { type: "zone"; range: number }
  | { type: "buff"; range: number; hpBelow?: number };

export interface AbilityDef {
  id: string;
  name: string;
  description: string;
  /** Icon key, mapped to a drawing in the UI. */
  icon: string;
  cooldown: number;
  ai: AiHint;
  cast: (world: World, f: Fighter) => void;
  /** Hold to charge: `cast` starts it, `release` fires with power 0..1. */
  charge?: {
    max: number;
    release: (world: World, f: Fighter, power: number) => void;
    /** Names of the levels reached while holding, weakest first (shown in the HUD). */
    tiers?: string[];
  };
}

/** What the defense button does for a fighter: a dodge, a block, or a dodge that turns into a block. */
export interface DefenseDef {
  kind: "dodge" | "block" | "both";
  name: string;
  description: string;
  /** Pose while it lasts (a case in scene/rig.ts). */
  anim: string;
  color: number;
  /** Dodge: jumps to the end point at once instead of sliding. */
  blink?: boolean;
  /** Dodge: upward speed of the hop. */
  hop?: number;
  /** Dodge: seconds before the next one. */
  cooldown?: number;
  /** Block: share of the damage that still gets through. */
  resist?: number;
  /** Block: enemy projectiles in front are destroyed. */
  eatsProjectiles?: boolean;
  /** Block: runs on every hit it stops. */
  onBlocked?: (world: World, f: Fighter, src: Fighter) => void;
  /** Dodge: character-specific movement/effects after the default evade starts. */
  onDodge?: (world: World, f: Fighter) => void;
}

export interface BasicAttackDef {
  name: string;
  damage: number;
  range: number;
  /** Half angle of the swing, radians. */
  arc: number;
  cooldown: number;
  hitDelay: number;
  kb: number;
  anim: string;
  /** Optional effect applied to each target hit by this basic attack. */
  onHit?: (world: World, source: Fighter, target: Fighter) => void;
}

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  /** Theme color (0xRRGGBB) for slashes, numbers and the HUD. */
  color: number;
  maxHp: number;
  speed: number;
  basic: BasicAttackDef;
  /** Slots 1 to 5; the fifth is the ultimate, charged by dealing damage. */
  abilities: [AbilityDef, AbilityDef, AbilityDef, AbilityDef, AbilityDef];
  /** Bots hold this distance instead of closing to melee. */
  keepRange?: number;
  /** Life bars shown in the HUD (a boss with a second phase). */
  lives?: number;
  /** Runs when the last hit point is gone; return true to stay in the fight. */
  onLastHit?: (world: World, f: Fighter) => boolean;
  /** Runs when the fighter enters and at every round start. */
  onSpawn?: (world: World, f: Fighter) => void;
  /** The defense button. A function when it depends on the fighter's form. */
  defense?: DefenseDef | ((f: Fighter) => DefenseDef);
}

export interface AiState {
  thinkT: number;
  strafe: number;
  mode: "approach" | "circle" | "retreat";
  modeT: number;
  attack: boolean;
  /** Seconds the bot keeps the defense button down. */
  guardT: number;
}

export interface Fighter {
  id: number;
  def: CharacterDef;
  /** Cosmetic skin applied by the renderer; does not affect combat rules. */
  skinId?: string;
  team: number;
  isBot: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yaw: number;
  spawn: { x: number; z: number; yaw: number };
  hp: number;
  maxHp: number;
  /** 0..100 */
  ult: number;
  cds: number[];
  basicCd: number;
  /** Cannot start another action while > 0. */
  busy: number;
  /** Moves at a crawl while > 0. */
  rootT: number;
  anim: Anim;
  statuses: Status[];
  dash: Dash | null;
  hitFlash: number;
  dead: boolean;
  grounded: boolean;
  /** Planar speed this step, for the walk animation. */
  speedNow: number;
  intent: Intent;
  ai: AiState;
  /** Free numbers a character keeps between casts (current element...). */
  vars: Record<string, number>;
  charging: { index: number; t: number; botT: number } | null;
  /** A clone or minion: leaves after `lifeT` and never decides the round. */
  summon: boolean;
  lifeT: number;
  /** Ability slots it may use; null means all. */
  allowed: number[] | null;
  /** Damage the block can still take before it breaks. */
  guard: number;
  /** Seconds until the defense button works again. */
  defCd: number;
  /** The defense button was down on the last step. */
  defHeld: boolean;
}

export interface Projectile {
  id: number;
  kind: string;
  ownerId: number;
  team: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy?: number;
  vz: number;
  radius: number;
  damage: number;
  kb: number;
  life: number;
  pierce: boolean;
  /** > 0: damages everyone inside every interval instead of once. */
  tickInterval: number;
  tickAcc: number;
  hitIds: number[];
  color: number;
  onExpire?: (world: World, p: Projectile) => void;
  onHit?: (world: World, p: Projectile, target: Fighter, dealt: number) => void;
}

export interface Zone {
  id: number;
  kind: string;
  ownerId: number;
  team: number;
  x: number;
  z: number;
  /** Facing, for zones that have a front. */
  yaw: number;
  radius: number;
  life: number;
  dur: number;
  interval: number;
  acc: number;
  color: number;
  onTick: (world: World, zone: Zone, inside: Fighter[]) => void;
}

export interface Timer {
  t: number;
  ownerId: number;
  fn: () => void;
}

export type GameEvent =
  | {
      type: "hit";
      x: number;
      y: number;
      z: number;
      amount: number;
      targetId: number;
      sourceId: number;
      heavy: boolean;
      color: number;
      blocked?: boolean;
    }
  | { type: "heal"; targetId: number; amount: number }
  | { type: "slash"; fighterId: number; range: number; arc: number; color: number }
  | { type: "cast"; fighterId: number; index: number; name: string }
  | { type: "burst"; x: number; y: number; z: number; radius: number; color: number; kind: string; sourceId?: number; targetId?: number }
  | { type: "text"; fighterId: number; text: string; color: string }
  | { type: "ko"; fighterId: number }
  | { type: "phase"; phase: Phase };

export type Phase = "countdown" | "fight" | "roundEnd" | "matchEnd";

export interface RupturaUpgrade {
  id: string;
  kind: "equipment" | "attribute" | "exclusive";
  name: string;
  description: string;
  icon: string;
  rarity: "comum" | "rara" | "epica" | "lendaria";
}
export interface RupturaState {
  elapsed: number;
  kills: number;
  gold: number;
  level: number;
  xp: number;
  xpNext: number;
  spawnTimer: number;
  equipment: { id: string; level: number }[];
  attributes: Record<string, number>;
  weaponTimers: Record<string, number>;
  processedKills: number[];
  choices: RupturaUpgrade[] | null;
}
export interface World {
  time: number;
  phase: Phase;
  phaseT: number;
  round: number;
  roundTime: number;
  /** Seconds a round lasts. */
  roundLength: number;
  wins: [number, number];
  winsNeeded: number;
  /** Team that won the last round, -1 for a draw. */
  roundWinner: number;
  /** Team that won the match, or -1. */
  matchWinner: number;
  fighters: Fighter[];
  projectiles: Projectile[];
  zones: Zone[];
  timers: Timer[];
  events: GameEvent[];
  nextId: number;
  rng: () => number;
  /** Arena theme used for cover and line-of-sight checks. */
  arena?: string;
  /** Enlarged play area used by the open-world Ruptura mode. */
  mapRadius?: number;
  /** Endless single-player roguelite run. */
  ruptura?: RupturaState;
  /** Set on a survival run (sim/survival.ts). */
  survival?: SurvivalState;
  /** Training sessions never end and ignore round timers. */
  training?: boolean;
}

/** The waves of a survival run. */
export interface SurvivalState {
  storyId: string;
  /** Index of the wave being fought. */
  wave: number;
  waves: number;
  label: string;
  /** Enemies of this wave still to enter. */
  queue: CharacterDef[];
  rest: number;
  spawnT: number;
  gate: number;
  spawned: number;
  kills: number;
  /** Enemies of this wave still to defeat. */
  left: number;
  done: boolean;
}
