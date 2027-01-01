import { Sfx } from "./audio";
import { Input } from "./input";
import { thinkBots, type Difficulty, type Tuning } from "./sim/ai";
import { getCharacter } from "./sim/characters";
import type { Fighter, GameEvent, World } from "./sim/types";
import { initSurvival, stepSurvival } from "./sim/survival";
import { createWorld, step } from "./sim/world";

export interface MatchConfig {
  player: string;
  enemy: string;
  /** Cosmetic skin item ids selected by each fighter. */
  playerSkin?: string;
  enemySkin?: string;
  difficulty: Difficulty;
  /** Bot skill for this fight; overrides `difficulty` (arcade floors). */
  tuning?: Tuning;
  /** Rounds to win the match; 2 when omitted. */
  winsNeeded?: number;
  /** Seconds per round. */
  roundTime?: number;
  /** Where the fight happens (a theme in scene/arena.ts); the courtyard when omitted. */
  arena?: string;
  /** Set on tower fights. */
  arcade?: { label: string; short: string; kind: "floor" | "final" };
  /** Empty arena: passive target, infinite HP, instant cooldowns and full ult. */
  debug?: boolean;
  /** Free training: a passive dummy, no match timer or round end. */
  training?: boolean;
  /** Survival: id of the story (src/data/survivalStories.ts) whose waves are fought. */
  survival?: string;
}

// Camera feel.
export const LOOK_SENS = 0.0042;
export const KEY_TURN = 2.4;
export const LOCK_TURN = 3.2;
export const PITCH_MIN = -0.05;
export const PITCH_MAX = 1.05;

function wrap(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

/**
 * One match: the world, the player's input and the camera angles. The scene
 * draws it; the HUD reads it. Holds no three.js and no React.
 */
export class GameSession {
  world: World;
  input = new Input();
  sfx: Sfx;
  player: Fighter;
  enemy: Fighter;
  paused = false;
  lockOn: boolean;
  /** The camera looks along (sin yaw, cos yaw). */
  camYaw = 0;
  camPitch = 0.3;
  shake = 0;
  camPunch = 0;
  private hitStop = 0;
  /** Events of the last step, for the scene to draw. */
  frameEvents: GameEvent[] = [];
  /** Last ability each team used, for the HUD. */
  lastCast: { name: string; at: number }[] = [
    { name: "", at: -9 },
    { name: "", at: -9 },
  ];
  private lastCount = 4;

  constructor(
    public config: MatchConfig,
    sfx: Sfx,
    touch: boolean,
  ) {
    this.sfx = sfx;
    this.lockOn = touch;
    this.world = createWorld({
      p1: getCharacter(config.player),
      p2: getCharacter(config.enemy),
      ...(config.arena || config.survival ? { arena: config.arena ?? config.survival } : {}),
      seed: Math.floor(Math.random() * 1e9),
      ...(config.winsNeeded !== undefined ? { winsNeeded: config.winsNeeded } : {}),
      ...(config.roundTime !== undefined ? { roundTime: config.roundTime } : {}),
      ...(config.training ? { training: true } : {}),
    });
    if (config.training) {
      this.world.phase = "fight";
      this.world.phaseT = 0;
    }
    if (config.survival) initSurvival(this.world, config.survival);
    const [p, e] = this.world.fighters;
    if (!p || !e) throw new Error("World has no fighters");
    this.player = p;
    this.enemy = e;
    if (config.playerSkin) p.skinId = config.playerSkin;
    if (config.enemySkin) e.skinId = config.enemySkin;
    this.input.onToggleLock = () => {
      this.lockOn = !this.lockOn;
    };
    this.input.onTogglePause = () => {
      if (this.world.phase !== "matchEnd") this.paused = !this.paused;
    };
  }

  /** Advances the match one frame. */
  tick(dt: number): void {
    const input = this.input;
    this.frameEvents = [];
    const look = input.consumeLook();
    if (this.paused) {
      input.takeAbility();
      return;
    }
    const world = this.world;
    const p = this.player;

    // Camera: hand first, then the lock-on easing toward the enemy.
    input.sinceLook += dt;
    this.camYaw -= look.dx * LOOK_SENS + input.turnKeys() * KEY_TURN * dt;
    this.camPitch = Math.min(PITCH_MAX, Math.max(PITCH_MIN, this.camPitch + look.dy * LOOK_SENS));
    if (input.turnKeys() !== 0) input.sinceLook = 0;
    if (this.lockOn && !this.enemy.dead && input.sinceLook > 0.6) {
      const want = Math.atan2(this.enemy.x - p.x, this.enemy.z - p.z);
      const diff = wrap(want - this.camYaw);
      this.camYaw += diff * (1 - Math.exp(-LOCK_TURN * dt));
    }
    this.camYaw = wrap(this.camYaw);

    // Movement is relative to where the camera looks.
    const { fwd, strafe } = input.axes();
    const fx = Math.sin(this.camYaw);
    const fz = Math.cos(this.camYaw);
    p.intent.mx = fx * fwd - fz * strafe;
    p.intent.mz = fz * fwd + fx * strafe;
    p.intent.jump = input.jump();
    p.intent.attack = input.attack();
    p.intent.ability = input.takeAbility();
    p.intent.hold = input.holdMask();
    p.intent.defend = input.defend();

    // Quase congela a ação por um instante, mantendo a leitura do impacto sem travar a câmera.
    const combatDt = this.hitStop > 0 ? dt * 0.08 : dt;
    this.hitStop = Math.max(0, this.hitStop - dt);
    if (this.config.training) {
      // The target never chooses actions, but its physical velocity is left
      // untouched so knockback and pull effects can still move it.
      this.enemy.intent.mx = 0;
      this.enemy.intent.mz = 0;
      this.enemy.intent.jump = false;
      this.enemy.intent.attack = false;
      this.enemy.intent.ability = -1;
      this.enemy.intent.hold = 0;
      this.enemy.intent.defend = false;
    } else {
      thinkBots(world, combatDt, this.config.tuning ?? this.config.difficulty);
    }
    if (world.survival) {
      stepSurvival(world, combatDt);
      // The HUD bar and the lock-on follow the nearest enemy still standing.
      if (this.enemy.dead || !world.fighters.includes(this.enemy)) {
        let best: Fighter | null = null;
        for (const f of world.fighters) {
          if (f.team !== 1 || f.dead || f.vars["surv"] !== 1) continue;
          if (!best || Math.hypot(f.x - p.x, f.z - p.z) < Math.hypot(best.x - p.x, best.z - p.z)) best = f;
        }
        if (best) this.enemy = best;
      }
    }
    step(world, combatDt);
    p.intent.ability = -1;

    this.shake = Math.max(0, this.shake - dt * 2.4);
    this.camPunch = Math.max(0, this.camPunch - dt * 5.2);
    this.frameEvents = world.events;
    world.events = [];
    this.playEvents();
  }

  private playEvents(): void {
    const world = this.world;
    for (const e of this.frameEvents) {
      if (e.type === "hit") {
        if (e.amount >= 3) this.sfx.hit(e.heavy);
        const mine = e.targetId === this.player.id || e.sourceId === this.player.id;
        if (mine && e.amount >= 1) {
          this.hitStop = Math.max(this.hitStop, e.blocked ? 0.022 : e.heavy ? 0.13 : 0.035);
          if (e.heavy && !e.blocked) this.camPunch = Math.min(1, this.camPunch + 0.82);
        }
        if (mine && !e.blocked) this.shake = Math.min(1, this.shake + (e.heavy ? 0.78 : 0.2));
      } else if (e.type === "slash") this.sfx.swing();
      else if (e.type === "heal") this.sfx.heal();
      else if (e.type === "ko") this.sfx.ko();
      else if (e.type === "burst") {
        if (e.kind === "blast" || e.kind === "bolt") this.sfx.blast();
        if (e.kind === "guard") {
          const involvesPlayer = e.targetId === this.player.id || e.sourceId === this.player.id;
          if (involvesPlayer) {
            this.hitStop = Math.max(this.hitStop, 0.028);
            this.shake = Math.min(1, this.shake + 0.12);
          }
        } else if (e.kind === "blast" || e.kind === "bolt" || e.kind === "ult") {
          const distance = Math.hypot(e.x - this.player.x, e.z - this.player.z);
          if (distance <= Math.max(4, e.radius * 1.8)) {
            this.shake = Math.min(1, this.shake + (e.kind === "ult" ? 0.92 : 0.82));
            this.camPunch = Math.min(1, this.camPunch + (e.kind === "ult" ? 0.95 : 0.72));
            this.hitStop = Math.max(this.hitStop, e.kind === "ult" ? 0.15 : 0.12);
          }
        } else if (e.kind !== "ring") {
          this.shake = Math.min(1, this.shake + 0.35);
        }
      } else if (e.type === "cast") {
        const f = world.fighters.find((o) => o.id === e.fighterId);
        if (f) {
          const slot = this.lastCast[f.team];
          if (slot) {
            slot.name = e.name;
            slot.at = world.time;
          }
        }
        if (e.index === 4) this.sfx.ult();
        else this.sfx.cast();
      } else if (e.type === "phase" && e.phase === "fight") this.sfx.beep(true);
    }
    if (world.phase === "countdown") {
      const n = Math.ceil(world.phaseT);
      if (n !== this.lastCount && n >= 1 && n <= 3) this.sfx.beep(false);
      this.lastCount = n;
    } else this.lastCount = 4;
  }
}
