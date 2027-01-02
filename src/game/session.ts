import { Sfx } from "./audio";
import { Input } from "./input";
import { thinkBots, type Difficulty, type Tuning } from "./sim/ai";
import { getCharacter } from "./sim/characters";
import type { Fighter, GameEvent, World } from "./sim/types";
import { initSurvival, stepSurvival } from "./sim/survival";
import { chooseRupturaUpgrade, initRuptura, stepRuptura } from "./sim/ruptura";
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
  /** Endless open-world roguelite mode. */
  ruptura?: boolean;
  online?: OnlineMatchConfig;
  seed?: number;
}

export interface OnlineMatchConfig {
  role: "host" | "guest";
  seed: number;
  matchId: string;
  roomCode: string;
  hostUserId: string;
  guestUserId: string;
  send: (packet: unknown) => boolean;
  close: () => void;
}

export interface OnlineInputFrame {
  type: "input";
  frame: number;
  intent: { mx: number; mz: number; jump: boolean; attack: boolean; ability: number; hold: number; defend: boolean };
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
  private onlineCaptureFrame = 0;
  private onlineSimulationFrame = 0;
  private readonly onlineLocalFrames = new Map<number, OnlineInputFrame["intent"]>();
  private readonly onlineRemoteFrames = new Map<number, OnlineInputFrame["intent"]>();

  constructor(
    public config: MatchConfig,
    sfx: Sfx,
    touch: boolean,
  ) {
    this.sfx = sfx;
    this.lockOn = touch;
    this.camYaw = config.online?.role === "guest" ? Math.PI : 0;
    this.world = createWorld({
      p1: getCharacter(config.player),
      p2: getCharacter(config.enemy),
      ...(config.arena || config.survival ? { arena: config.arena ?? config.survival } : {}),
      seed: config.seed ?? Math.floor(Math.random() * 1e9),
      ...(config.winsNeeded !== undefined ? { winsNeeded: config.winsNeeded } : {}),
      ...(config.roundTime !== undefined ? { roundTime: config.roundTime } : {}),
      ...(config.training ? { training: true } : {}),
      ...(config.ruptura ? { mapRadius: 88 } : {}),
    });
    if (config.training) {
      this.world.phase = "fight";
      this.world.phaseT = 0;
    }
    if (config.survival) initSurvival(this.world, config.survival);
    if (config.ruptura) initRuptura(this.world);
    const [p, e] = this.world.fighters;
    if (!p || !e) throw new Error("World has no fighters");
    if (config.online) { p.isBot = false; e.isBot = false; }
    this.player = config.online?.role === "guest" ? e : p;
    this.enemy = config.online?.role === "guest" ? p : e;
    if (config.playerSkin) p.skinId = config.playerSkin;
    if (config.enemySkin) e.skinId = config.enemySkin;
    this.input.onToggleLock = () => {
      this.lockOn = !this.lockOn;
    };
    this.input.onTogglePause = () => {
      if (!this.config.online && this.world.phase !== "matchEnd") this.paused = !this.paused;
    };
  }

  /** Capture and send one fixed-step local input frame for the peer simulation. */
  captureOnlineInput(): void {
    if (!this.config.online || this.paused || this.world.phase === "matchEnd") return;
    const input = this.input;
    const look = input.consumeLook();
    input.sinceLook += 1 / 60;
    this.camYaw -= look.dx * LOOK_SENS + input.turnKeys() * KEY_TURN / 60;
    this.camPitch = Math.min(PITCH_MAX, Math.max(PITCH_MIN, this.camPitch + look.dy * LOOK_SENS));
    if (input.turnKeys() !== 0) input.sinceLook = 0;
    if (this.lockOn && !this.enemy.dead && input.sinceLook > 0.6) {
      const want = Math.atan2(this.enemy.x - this.player.x, this.enemy.z - this.player.z);
      const diff = wrap(want - this.camYaw);
      this.camYaw += diff * (1 - Math.exp(-LOCK_TURN / 60));
    }
    this.camYaw = wrap(this.camYaw);
    const { fwd, strafe } = input.axes();
    const fx = Math.sin(this.camYaw);
    const fz = Math.cos(this.camYaw);
    const intent = { mx: fx * fwd - fz * strafe, mz: fz * fwd + fx * strafe, jump: input.jump(), attack: input.attack(), ability: input.takeAbility(), hold: input.holdMask(), defend: input.defend() };
    const frame = this.onlineCaptureFrame;
    if (!this.config.online.send({ type: "input", frame, intent })) {
      if (intent.ability >= 0) input.pressAbility(intent.ability);
      return;
    }
    this.onlineLocalFrames.set(frame, intent);
    this.onlineCaptureFrame += 1;
    while (this.onlineLocalFrames.size > 180) { const oldest = this.onlineLocalFrames.keys().next().value; if (oldest === undefined) break; this.onlineLocalFrames.delete(oldest); }
  }

  /** Accept only bounded, well-formed peer input frames. */
  receiveOnlinePacket(packet: unknown): void {
    if (!this.config.online || !packet || typeof packet !== "object") return;
    const value = packet as Partial<OnlineInputFrame>;
    const i = value.intent;
    if (value.type !== "input" || !Number.isSafeInteger(value.frame) || (value.frame ?? -1) < this.onlineSimulationFrame || (value.frame ?? 0) > this.onlineSimulationFrame + 180 || !i ||
        !Number.isFinite(i.mx) || !Number.isFinite(i.mz) || typeof i.jump !== "boolean" || typeof i.attack !== "boolean" ||
        !Number.isInteger(i.ability) || i.ability < -1 || i.ability > 4 || !Number.isInteger(i.hold) || i.hold < 0 || i.hold > 31 || typeof i.defend !== "boolean") return;
    if (this.onlineRemoteFrames.size >= 240 && !this.onlineRemoteFrames.has(value.frame!)) return;
    this.onlineRemoteFrames.set(value.frame!, { mx: Math.max(-1, Math.min(1, i.mx)), mz: Math.max(-1, Math.min(1, i.mz)), jump: i.jump, attack: i.attack, ability: i.ability, hold: i.hold, defend: i.defend });
  }

  /** Advances the match one frame. Returns false while waiting for the peer input. */
  tick(dt: number): boolean {
    const input = this.input;
    this.frameEvents = [];
    if (this.paused) { input.takeAbility(); return true; }
    const world = this.world;
    const p = this.player;
    let combatDt = this.hitStop > 0 ? dt * 0.08 : dt;
    if (this.config.online) {
      const frame = this.onlineSimulationFrame;
      const local = this.onlineLocalFrames.get(frame);
      const remote = this.onlineRemoteFrames.get(frame);
      if (!local || !remote) return false;
      const host = world.fighters.find((fighter) => fighter.team === 0);
      const guest = world.fighters.find((fighter) => fighter.team === 1);
      if (!host || !guest) return false;
      Object.assign(this.config.online.role === "host" ? host.intent : guest.intent, local);
      Object.assign(this.config.online.role === "host" ? guest.intent : host.intent, remote);
      this.onlineLocalFrames.delete(frame); this.onlineRemoteFrames.delete(frame); this.onlineSimulationFrame += 1;
      combatDt = dt;
    } else {
      const look = input.consumeLook();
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
      const { fwd, strafe } = input.axes(); const fx = Math.sin(this.camYaw); const fz = Math.cos(this.camYaw);
      p.intent.mx = fx * fwd - fz * strafe; p.intent.mz = fz * fwd + fx * strafe;
      p.intent.jump = input.jump(); p.intent.attack = input.attack(); p.intent.ability = input.takeAbility(); p.intent.hold = input.holdMask(); p.intent.defend = input.defend();
    }
    this.hitStop = Math.max(0, this.hitStop - dt);
    if (this.config.training) {
      this.enemy.intent.mx = 0; this.enemy.intent.mz = 0; this.enemy.intent.jump = false; this.enemy.intent.attack = false;
      this.enemy.intent.ability = -1; this.enemy.intent.hold = 0; this.enemy.intent.defend = false;
    } else if (!this.config.online) {
      const tuning = world.ruptura
        ? { react: Math.max(0.13, 0.42 - world.ruptura.elapsed / 240), skill: Math.min(0.88, 0.42 + world.ruptura.elapsed / 220), attack: Math.min(0.98, 0.66 + world.ruptura.elapsed / 260), retreat: 0.08 }
        : this.config.tuning ?? this.config.difficulty;
      thinkBots(world, combatDt, tuning);
    }
    if (world.survival) {
      stepSurvival(world, combatDt);
      if (this.enemy.dead || !world.fighters.includes(this.enemy)) {
        let best: Fighter | null = null;
        for (const f of world.fighters) { if (f.team !== 1 || f.dead || f.vars["surv"] !== 1) continue; if (!best || Math.hypot(f.x - p.x, f.z - p.z) < Math.hypot(best.x - p.x, best.z - p.z)) best = f; }
        if (best) this.enemy = best;
      }
    }
    if (world.ruptura) {
      stepRuptura(world, combatDt);
      const nearest = world.fighters
        .filter((fighter) => fighter.team === 1 && fighter.summon && !fighter.dead)
        .sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
      if (nearest) this.enemy = nearest;
      if (world.ruptura.choices) this.paused = true;
    }
    step(world, combatDt);
    if (!this.config.online) p.intent.ability = -1;
    this.shake = Math.max(0, this.shake - dt * 2.4); this.camPunch = Math.max(0, this.camPunch - dt * 5.2);
    this.frameEvents = world.events; world.events = []; this.playEvents();
    return true;
  }
  chooseRupturaUpgrade(id: string): boolean {
    if (!this.world.ruptura?.choices) return false;
    const chosen = chooseRupturaUpgrade(this.world, id);
    if (chosen) this.paused = !!this.world.ruptura?.choices;
    return chosen;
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
