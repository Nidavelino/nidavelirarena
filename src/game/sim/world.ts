import type { CharacterDef, DefenseDef, Fighter, GameEvent, Projectile, Status, World, Zone } from "./types";
import { ARENA_COVERS, hasLineOfSight } from "./arenaCovers";

// Feel constants.
export const ARENA_RADIUS = 23;
export const GRAVITY = 32;
export const JUMP_SPEED = 11.5;
export const TURN_RATE = 14;
export const KNOCKBACK_DRAG = 6;
export const FIGHTER_RADIUS = 0.7;
export const ROUND_TIME = 90;
export const COUNTDOWN = 3.4;
export const ROUND_END_PAUSE = 3.2;
// Defense button.
export const DODGE_TIME = 0.3;
export const DODGE_SPEED = 26;
export const BLINK_DISTANCE = 7;
/** Seconds a dodge lets hits pass through. */
export const EVADE_TIME = 0.35;
export const DODGE_COOLDOWN = 2;
/** Share of the damage a block lets through, unless the fighter sets its own. */
export const BLOCK_RESIST = 0.3;
/** Damage a block absorbs before it breaks. */
export const GUARD_MAX = 60;
export const GUARD_REGEN = 12;
export const GUARD_BREAK_STUN = 1.2;
export const BLOCK_MOVE = 0.35;
/** Ultimate charge per point of damage dealt: about 85 damage fills it. */
export const ULT_PER_DAMAGE = 100 / 85;

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WorldConfig {
  p1: CharacterDef;
  p2: CharacterDef;
  seed?: number;
  winsNeeded?: number;
  /** Seconds per round; ROUND_TIME when omitted. */
  roundTime?: number;
  arena?: string;
  training?: boolean;
  mapRadius?: number;
}

function makeFighter(
  world: World,
  def: CharacterDef,
  team: number,
  isBot: boolean,
  x: number,
  z: number,
  yaw: number,
): Fighter {
  const f: Fighter = {
    id: world.nextId++,
    def,
    team,
    isBot,
    x,
    y: 0,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw,
    spawn: { x, z, yaw },
    hp: def.maxHp,
    maxHp: def.maxHp,
    ult: 0,
    cds: [0, 0, 0, 0, 0],
    basicCd: 0,
    busy: 0,
    rootT: 0,
    anim: { name: "idle", t: 0, dur: 1 },
    statuses: [],
    dash: null,
    hitFlash: 0,
    dead: false,
    grounded: true,
    speedNow: 0,
    intent: { mx: 0, mz: 0, jump: false, attack: false, ability: -1, hold: 0, defend: false },
    ai: { thinkT: 0, strafe: 1, mode: "approach", modeT: 0, attack: false, guardT: 0 },
    vars: {},
    charging: null,
    summon: false,
    lifeT: Infinity,
    allowed: null,
    guard: GUARD_MAX,
    defCd: 0,
    defHeld: false,
  };
  world.fighters.push(f);
  def.onSpawn?.(world, f);
  return f;
}

/** Adds a clone or minion for `life` seconds. It fights for `team` with the `allowed` ability slots. */
export function spawnFighter(
  world: World,
  def: CharacterDef,
  team: number,
  x: number,
  z: number,
  yaw: number,
  o: { life: number; allowed?: number[] },
): Fighter {
  const f = makeFighter(world, def, team, true, x, z, yaw);
  f.summon = true;
  f.lifeT = o.life;
  f.allowed = o.allowed ?? [];
  clampToArena(f, world.mapRadius ?? ARENA_RADIUS);

  // Invocador Poderoso duplicates player-created summons during Ruptura only.
  const player = world.ruptura && team === 0
    ? world.fighters.find((fighter) => fighter.team === 0 && !fighter.summon)
    : undefined;
  const extra = Math.max(0, Math.min(2, (player?.vars["rupturaSummonMultiplier"] ?? 1) - 1));
  for (let index = 0; index < extra; index++) {
    const companion = makeFighter(world, def, team, true, x + (index + 1) * 1.15, z - (index + 1) * 0.65, yaw);
    companion.summon = true;
    companion.lifeT = o.life;
    companion.allowed = o.allowed ?? [];
    clampToArena(companion, world.mapRadius ?? ARENA_RADIUS);
  }
  return f;
}

export function clampToArena(f: { x: number; z: number }, radius = ARENA_RADIUS): void {
  const r = Math.hypot(f.x, f.z);
  const max = radius - FIGHTER_RADIUS;
  if (r > max) {
    f.x *= max / r;
    f.z *= max / r;
  }
}

export function createWorld(cfg: WorldConfig): World {
  const world: World = {
    time: 0,
    phase: "countdown",
    phaseT: COUNTDOWN,
    round: 1,
    roundTime: cfg.roundTime ?? ROUND_TIME,
    roundLength: cfg.roundTime ?? ROUND_TIME,
    wins: [0, 0],
    winsNeeded: cfg.winsNeeded ?? 2,
    roundWinner: -1,
    matchWinner: -1,
    fighters: [],
    projectiles: [],
    zones: [],
    timers: [],
    events: [],
    nextId: 1,
    rng: mulberry32(cfg.seed ?? 1),
    ...(cfg.arena ? { arena: cfg.arena } : {}),
    ...(cfg.training ? { training: true } : {}),
    ...(cfg.mapRadius ? { mapRadius: cfg.mapRadius } : {}),
  };
  makeFighter(world, cfg.p1, 0, false, 0, -9, 0);
  makeFighter(world, cfg.p2, 1, true, 0, 9, Math.PI);
  return world;
}

function resetRound(world: World): void {
  world.projectiles.length = 0;
  world.zones.length = 0;
  world.timers.length = 0;
  world.fighters = world.fighters.filter((f) => !f.summon);
  for (const f of world.fighters) {
    f.x = f.spawn.x;
    f.z = f.spawn.z;
    f.y = 0;
    f.yaw = f.spawn.yaw;
    f.vx = f.vy = f.vz = 0;
    f.maxHp = f.def.maxHp;
    f.hp = f.maxHp;
    f.cds = [0, 0, 0, 0, 0];
    f.basicCd = 0;
    f.busy = 0;
    f.rootT = 0;
    f.statuses = [];
    f.dash = null;
    f.dead = false;
    f.grounded = true;
    f.anim = { name: "idle", t: 0, dur: 1 };
    f.vars = {};
    f.charging = null;
    f.guard = GUARD_MAX;
    f.defCd = 0;
    f.def.onSpawn?.(world, f);
  }
  world.round += 1;
  world.roundTime = world.roundLength;
  world.phase = "countdown";
  world.phaseT = COUNTDOWN;
  emit(world, { type: "phase", phase: "countdown" });
}

// ---------------------------------------------------------------- toolkit
// Everything a character file needs to describe an ability.

export function emit(world: World, e: GameEvent): void {
  world.events.push(e);
}

export function fighterById(world: World, id: number): Fighter | undefined {
  return world.fighters.find((f) => f.id === id);
}

export function enemiesOf(world: World, f: { team: number }): Fighter[] {
  return world.fighters.filter((o) => o.team !== f.team && !o.dead);
}

/** A taunting enemy this close is targeted before anyone nearer. */
export const TAUNT_RANGE = 9;

export function nearestEnemy(world: World, f: Fighter, maxRange = Infinity): Fighter | null {
  let best: Fighter | null = null;
  let bestD = maxRange;
  let taunt: Fighter | null = null;
  let tauntD = Math.min(maxRange, TAUNT_RANGE);
  for (const o of world.fighters) {
    if (o.team === f.team || o.dead) continue;
    const d = Math.hypot(o.x - f.x, o.z - f.z);
    if (d <= bestD) {
      bestD = d;
      best = o;
    }
    if (o.vars["taunt"] === 1 && d <= tauntD) {
      tauntD = d;
      taunt = o;
    }
  }
  return taunt ?? best;
}

/** Which of `count` charge levels a held power 0..1 reached. */
export function tierOf(power: number, count: number): number {
  return Math.min(count - 1, Math.floor(power * count));
}

export function hasStatus(f: Fighter, kind: string): boolean {
  return f.statuses.some((s) => s.kind === kind);
}

export function isEvading(f: Fighter): boolean {
  return f.statuses.some((s) => s.evade === true);
}

/** A dodge rejects new harmful effects, but never removes ones already active. */
function isHarmfulStatus(s: Omit<Status, "dur"> & { dur?: number }): boolean {
  return s.stun === true || s.silence === true || s.noHeal === true ||
    (s.dps ?? 0) > 0 || (s.drain ?? 0) > 0 ||
    (s.speed !== undefined && s.speed < 1) ||
    (s.damage !== undefined && s.damage < 1) ||
    (s.attackSpeed !== undefined && s.attackSpeed < 1) ||
    (s.actionSpeed !== undefined && s.actionSpeed < 1) ||
    (s.resist !== undefined && s.resist > 1);
}

export function isStunned(f: Fighter): boolean {
  return f.statuses.some((s) => s.stun === true);
}

export interface Mods {
  speed: number;
  damage: number;
  attackSpeed: number;
  lifesteal: number;
  resist: number;
}

export function mods(f: Fighter): Mods {
  const m: Mods = { speed: 1, damage: 1, attackSpeed: 1, lifesteal: 0, resist: 1 };
  for (const s of f.statuses) {
    if (s.speed !== undefined) m.speed *= s.speed;
    if (s.damage !== undefined) m.damage *= s.damage;
    if (s.attackSpeed !== undefined) m.attackSpeed *= s.attackSpeed;
    if (s.lifesteal !== undefined) m.lifesteal += s.lifesteal;
    if (s.resist !== undefined) m.resist *= s.resist;
  }
  return m;
}

/** Adds a status, replacing one of the same kind. `dur` defaults to `t`. */
export function addStatus(f: Fighter, s: Omit<Status, "dur"> & { dur?: number }): void {
  if (f.dead || (isEvading(f) && isHarmfulStatus(s))) return;
  const next: Status = { ...s, dur: s.dur ?? s.t };
  const i = f.statuses.findIndex((o) => o.kind === s.kind);
  if (i >= 0) f.statuses[i] = next;
  else f.statuses.push(next);
}

export function setAnim(f: Fighter, name: string, dur: number): void {
  f.anim = { name, t: 0, dur };
}

export function stun(f: Fighter, t: number, label = "Atordoado", color = "#fde047"): void {
  addStatus(f, { kind: "stun", label, color, t, stun: true });
}

export function slow(f: Fighter, t: number, factor = 0.55): void {
  addStatus(f, { kind: "slow", label: "Lento", color: "#7dd3fc", t, speed: factor });
}

/** Damage over time from `src`. */
export function burn(f: Fighter, src: Fighter, dps: number, t: number, label = "Queimando", color = "#fb923c"): void {
  addStatus(f, { kind: "burn", label, color, t, dps, acc: 0, srcId: src.id });
}

/** Bleeding: damage over time that stacks with burning. */
export function bleed(f: Fighter, src: Fighter, dps: number, t: number): void {
  addStatus(f, { kind: "bleed", label: "Sangrando", color: "#b91c1c", t, dps, acc: 0, srcId: src.id });
}

/** Turns toward the nearest enemy within `range` (aim assist); returns it. */
export function face(world: World, f: Fighter, range: number): Fighter | null {
  const e = nearestEnemy(world, f, range);
  if (e) f.yaw = Math.atan2(e.x - f.x, e.z - f.z);
  return e;
}

/** Runs `fn` after `delay`, unless the owner died or was stunned meanwhile. */
export function after(world: World, f: Fighter, delay: number, fn: () => void): void {
  world.timers.push({ t: delay, ownerId: f.id, fn });
}

export function heal(world: World, f: Fighter, amount: number): number {
  if (f.dead || amount <= 0 || f.statuses.some((s) => s.noHeal === true)) return 0;
  const got = Math.min(f.maxHp - f.hp, amount);
  f.hp += got;
  if (got >= 1) emit(world, { type: "heal", targetId: f.id, amount: got });
  return got;
}

export interface DamageOpts {
  kb?: number;
  kbUp?: number;
  fromX?: number;
  fromZ?: number;
  /** Ignore the source's damage multipliers (damage over time). */
  raw?: boolean;
  /** Extra life steal for this hit, as a fraction of the damage dealt. */
  lifesteal?: number;
  heavy?: boolean;
  hitstun?: number;
  color?: number;
}

/** The one place hit points go down. Returns the damage actually dealt. */
export function damage(
  world: World,
  src: Fighter | null,
  target: Fighter,
  amount: number,
  opts: DamageOpts = {},
): number {
  if (target.dead || world.phase !== "fight") return 0;
  let blocked = false;
  if (src && src !== target && src.team !== target.team && !opts.raw) {
    if (isEvading(target)) {
      if (world.time - (target.vars["evadedAt"] ?? -9) > 0.4)
        emit(world, { type: "text", fighterId: target.id, text: "Desviou!", color: "#e5e7eb" });
      target.vars["evadedAt"] = world.time;
      return 0;
    }
    const guard = target.statuses.find((s) => s.counter !== undefined);
    if (guard?.counter) {
      target.statuses = target.statuses.filter((s) => s !== guard);
      guard.counter(world, target, src);
      return 0;
    }
    if (target.statuses.some((s) => s.block === true)) {
      // A block wears down with what it stops; when it breaks, this hit lands in full.
      target.guard -= amount * mods(src).damage;
      defenseOf(target)?.onBlocked?.(world, target, src);
      if (target.guard <= 0) {
        target.statuses = target.statuses.filter((s) => s.block !== true);
        target.guard = GUARD_MAX / 2;
        target.defCd = GUARD_BREAK_STUN + 0.6;
        stun(target, GUARD_BREAK_STUN, "Guarda quebrada", "#fca5a5");
        emit(world, { type: "text", fighterId: target.id, text: "Guarda quebrada!", color: "#fca5a5" });
      } else {
        blocked = true;
        emit(world, {
          type: "burst",
          x: target.x,
          y: 1,
          z: target.z,
          radius: 1.2,
          color: defenseOf(target)?.color ?? 0xffffff,
          kind: "guard",
          sourceId: src.id,
          targetId: target.id,
        });
      }
    }
  }
  if (blocked) opts = { ...opts, kb: 0, kbUp: 0, heavy: false };
  const m = src ? mods(src) : null;
  let scaled = amount * (m && !opts.raw ? m.damage : 1) * mods(target).resist;
  if (world.ruptura && target.team === 0) {
    const armor = Math.max(0, target.vars["rupturaArmor"] ?? 0);
    const absorbed = Math.min(armor, scaled);
    if (absorbed > 0) {
      target.vars["rupturaArmor"] = armor - absorbed;
      scaled -= absorbed;
      emit(world, { type: "burst", x: target.x, y: target.y + 1, z: target.z, radius: 1.1, color: 0xfacc15, kind: "guard" });
    }
  }
  const dealt = Math.min(target.hp, Math.max(0, scaled));
  target.hp -= dealt;
  target.hitFlash = 1;

  const fx = opts.fromX ?? src?.x ?? target.x;
  const fz = opts.fromZ ?? src?.z ?? target.z;
  if (opts.kb) {
    let dx = target.x - fx;
    let dz = target.z - fz;
    const d = Math.hypot(dx, dz);
    if (d < 0.001) {
      dx = Math.sin(target.yaw + Math.PI);
      dz = Math.cos(target.yaw + Math.PI);
    } else {
      dx /= d;
      dz /= d;
    }
    target.vx += dx * opts.kb;
    target.vz += dz * opts.kb;
  }
  if (opts.kbUp && target.grounded) {
    target.vy = opts.kbUp;
    target.grounded = false;
    if (opts.heavy) target.vars["bounce"] = 1;
  }

  // Real hits interrupt briefly; poison, blocked hits and zero-damage effects do not.
  if (!blocked && !opts.raw && dealt > 0 && target.hp > 0 && src && src.team !== target.team) {
    const push = Math.abs(opts.kb ?? 0);
    const knockdown = (opts.heavy ?? dealt >= 20) && push >= 12;
    const duration = opts.hitstun ?? (knockdown ? 0.65 : push > 0 || (opts.kbUp ?? 0) > 0 ? 0.22 : opts.heavy ? 0.18 : 0);
    if (duration > 0) {
      const previous = target.statuses.find((s) => s.kind === "hitstun");
      addStatus(target, {
        kind: "hitstun", label: knockdown ? "Derrubado" : "Impacto", color: "#fde68a",
        t: Math.max(duration, previous?.t ?? 0), stun: true,
      });
      target.dash = null;
      target.charging = null;
      if (knockdown) {
        target.vars["bounce"] = 1;
        if (target.grounded) {
          target.vy = Math.max(target.vy, 4.5);
          target.grounded = false;
        }
      }
    }
  }

  if (src && src !== target) {
    // The ultimate charges only by dealing damage.
    src.ult = Math.min(100, src.ult + dealt * ULT_PER_DAMAGE);
    const steal = (m?.lifesteal ?? 0) + (opts.lifesteal ?? 0);
    if (steal > 0) heal(world, src, dealt * steal);
    if (!opts.raw) {
      for (const s of src.statuses) {
        if (s.applyPoison) {
          addStatus(target, {
            kind: "poison",
            label: "Veneno",
            color: "#a3e635",
            t: s.applyPoison.t,
            dps: s.applyPoison.dps,
            acc: 0,
            srcId: src.id,
          });
        }
      }
    }
  }

  emit(world, {
    type: "hit",
    x: target.x,
    y: target.y + 1.4,
    z: target.z,
    amount: dealt,
    targetId: target.id,
    sourceId: src?.id ?? -1,
    heavy: opts.heavy ?? dealt >= 20,
    color: opts.color ?? src?.def.color ?? 0xffffff,
    blocked,
  });

  if (target.hp <= 0.0001 && !target.def.onLastHit?.(world, target)) {
    target.hp = 0;
    target.dead = true;
    target.dash = null;
    target.statuses = [];
    target.charging = null;
    if (target.summon) target.lifeT = Math.min(target.lifeT, 1.2);
    setAnim(target, "ko", 99);
    emit(world, { type: "ko", fighterId: target.id });
    checkRoundEnd(world);
  }
  return dealt;
}

export interface MeleeOpts {
  range: number;
  arc: number;
  damage: number;
  kb?: number;
  kbUp?: number;
  lifesteal?: number;
  heavy?: boolean;
  hitstun?: number;
  color?: number;
  onHit?: (target: Fighter) => void;
}

/** A swing in front of the fighter. Returns the total damage dealt. */
export function melee(world: World, f: Fighter, o: MeleeOpts): number {
  emit(world, { type: "slash", fighterId: f.id, range: o.range, arc: o.arc, color: o.color ?? f.def.color });
  let total = 0;
  for (const e of enemiesOf(world, f)) {
    const dx = e.x - f.x;
    const dz = e.z - f.z;
    const d = Math.hypot(dx, dz);
    if (d > o.range + FIGHTER_RADIUS * 0.6) continue;
    if (d > o.range + FIGHTER_RADIUS * 0.6) continue;
    if (Math.abs(e.y - f.y) > 2.3) continue; // <--- APAGUE ou troque 2.3 por 12

    if (d > 1 && o.arc < Math.PI) {
      let diff = Math.atan2(dx, dz) - f.yaw;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (Math.abs(diff) > o.arc) continue;
    }
    const opts: DamageOpts = {};
    if (o.kb !== undefined) opts.kb = o.kb;
    if (o.kbUp !== undefined) opts.kbUp = o.kbUp;
    if (o.lifesteal !== undefined) opts.lifesteal = o.lifesteal;
    if (o.heavy !== undefined) opts.heavy = o.heavy;
    if (o.hitstun !== undefined) opts.hitstun = o.hitstun;
    if (o.color !== undefined) opts.color = o.color;
    const evaded = isEvading(e);
    total += damage(world, f, e, o.damage, opts);
    if (!evaded) o.onHit?.(e);
  }
  return total;
}

export interface ProjectileOpts {
  kind: string;
  /** Offset from the fighter's facing, radians. */
  angle?: number;
  speed: number;
  radius: number;
  damage: number;
  kb?: number;
  life: number;
  height?: number;
  pierce?: boolean;
  tickInterval?: number;
  color?: number;
  onExpire?: (world: World, p: Projectile) => void;
  onHit?: (world: World, p: Projectile, target: Fighter, dealt: number) => void;
  /** Fire from this point instead of the fighter (a turret, a portal). */
  from?: { x: number; z: number; yaw: number };
}

export function spawnProjectile(world: World, f: Fighter, o: ProjectileOpts): Projectile {
  const a = (o.from?.yaw ?? f.yaw) + (o.angle ?? 0);
  const ox = o.from?.x ?? f.x;
  const oz = o.from?.z ?? f.z;
  const sy = (o.from ? 0 : f.y) + (o.height ?? 1.3);
  const target = o.from ? null : nearestEnemy(world, f, 40);
  let vx = Math.sin(a) * o.speed;
  let vy = 0;
  let vz = Math.cos(a) * o.speed;
  if (target) {
    const tx = target.x - ox;
    const ty = target.y + 1.2 - sy;
    const tz = target.z - oz;
    const dist = Math.hypot(tx, ty, tz);
    const distXZ = Math.hypot(tx, tz);
    if (dist > 0.01 && distXZ > 0.01) {
      const horiz = (distXZ / dist) * o.speed;
      vx = Math.sin(a) * horiz;
      vz = Math.cos(a) * horiz;
      vy = (ty / dist) * o.speed;
    }
  }
  const p: Projectile = {
    id: world.nextId++,
    kind: o.kind,
    ownerId: f.id,
    team: f.team,
    x: ox + Math.sin(a) * 1.1,
    y: sy,
    z: oz + Math.cos(a) * 1.1,
    vx,
    vy,
    vz,
    radius: o.radius,
    damage: o.damage,
    kb: o.kb ?? 0,
    life: o.life,
    pierce: o.pierce ?? false,
    tickInterval: o.tickInterval ?? 0,
    tickAcc: 0,
    hitIds: [],
    color: o.color ?? f.def.color,
  };
  if (o.onExpire) p.onExpire = o.onExpire;
  if (o.onHit) p.onHit = o.onHit;
  world.projectiles.push(p);
  return p;
}

export interface ZoneOpts {
  kind: string;
  x: number;
  z: number;
  yaw?: number;
  radius: number;
  life: number;
  interval: number;
  color?: number;
  onTick: (world: World, zone: Zone, inside: Fighter[]) => void;
}

export function spawnZone(world: World, f: Fighter, o: ZoneOpts): Zone {
  const zone: Zone = {
    id: world.nextId++,
    kind: o.kind,
    ownerId: f.id,
    team: f.team,
    x: o.x,
    z: o.z,
    yaw: o.yaw ?? f.yaw,
    radius: o.radius,
    life: o.life,
    dur: o.life,
    interval: o.interval,
    acc: 0,
    color: o.color ?? f.def.color,
    onTick: o.onTick,
  };
  world.zones.push(zone);
  return zone;
}

export function enemiesInZone(world: World, zone: Zone): Fighter[] {
  const coverKey = world.arena ?? world.survival?.storyId;
  const covers = coverKey ? ARENA_COVERS[coverKey] ?? [] : [];

  return enemiesOf(world, zone).filter(
    (e) =>
      Math.hypot(e.x - zone.x, e.z - zone.z) <= zone.radius + FIGHTER_RADIUS * 0.5 &&
      (!covers.length || hasLineOfSight(zone.x, zone.z, e.x, e.z, covers)),
  );
}

/** What the defense button does for this fighter right now. */
export function defenseOf(f: Fighter): DefenseDef | undefined {
  const d = f.def.defense;
  return typeof d === "function" ? d(f) : d;
}

export function isBlocking(f: Fighter): boolean {
  return f.statuses.some((s) => s.block === true);
}

/** Removes the other teams' shots around a point, without their end effects. Returns how many. */
export function destroyProjectiles(world: World, team: number, x: number, z: number, radius: number): number {
  let n = 0;
  for (const p of world.projectiles) {
    if (p.team === team || p.life <= 0 || Math.hypot(p.x - x, p.z - z) > radius + p.radius) continue;
    p.life = 0;
    delete p.onExpire;
    n += 1;
    emit(world, { type: "burst", x: p.x, y: p.y, z: p.z, radius: 0.9, color: p.color, kind: "ring" });
  }
  return n;
}

function dodge(world: World, f: Fighter, d: DefenseDef): void {
  let dx = f.intent.mx;
  let dz = f.intent.mz;
  const len = Math.hypot(dx, dz);
  if (len < 0.2) {
    // No direction held: straight back.
    dx = -Math.sin(f.yaw);
    dz = -Math.cos(f.yaw);
  } else {
    dx /= len;
    dz /= len;
  }
  f.defCd = d.cooldown ?? DODGE_COOLDOWN;
  addStatus(f, { kind: "esquiva", label: d.name, color: "#e5e7eb", t: EVADE_TIME, evade: true });
  emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius: 1.5, color: d.color, kind: "ring" });
  if (d.blink) {
    f.x += dx * BLINK_DISTANCE;
    f.z += dz * BLINK_DISTANCE;
    clampToArena(f);
    emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius: 1.5, color: d.color, kind: "ring" });
    setAnim(f, d.anim, 0.22);
    f.busy = Math.max(f.busy, 0.15);
  } else {
    f.dash = { dx, dz, speed: DODGE_SPEED, t: DODGE_TIME, damage: 0, kb: 0, radius: 0, hitIds: [] };
    setAnim(f, d.anim, DODGE_TIME);
    f.busy = Math.max(f.busy, DODGE_TIME);
  }
  d.onDodge?.(world, f);
  if (d.hop !== undefined && f.grounded) {
    f.vy = d.hop;
    f.grounded = false;
  }
}

/** The defense button: a dodge on the press, a block while it is held. */
function stepDefense(world: World, f: Fighter, dt: number, active: boolean): void {
  const held = f.intent.defend && active;
  const pressed = held && !f.defHeld;
  f.defHeld = f.intent.defend;
  f.defCd = Math.max(0, f.defCd - dt);
  const d = defenseOf(f);
  const was = isBlocking(f);
  let blocking = false;
  if (d && held && !f.charging) {
    if (d.kind !== "block" && pressed && f.defCd <= 0 && !f.dash && f.rootT <= 0) dodge(world, f, d);
    else if (d.kind !== "dodge" && !f.dash && (was || f.busy <= 0) && (d.kind === "both" || f.defCd <= 0)) {
      blocking = true;
      addStatus(f, {
        kind: "bloqueio",
        label: d.name,
        color: "#e5e7eb",
        t: 0.1,
        dur: 1,
        block: true,
        resist: d.resist ?? BLOCK_RESIST,
        speed: BLOCK_MOVE,
      });
      f.busy = Math.max(f.busy, 0.08);
      if (f.anim.name === d.anim) f.anim.t = 0;
      else setAnim(f, d.anim, 0.2);
      if (d.eatsProjectiles)
        destroyProjectiles(world, f.team, f.x + Math.sin(f.yaw) * 1.6, f.z + Math.cos(f.yaw) * 1.6, 3.2);
    }
  }
  if (!blocking) {
    if (was) f.statuses = f.statuses.filter((s) => s.block !== true);
    f.guard = Math.min(GUARD_MAX, f.guard + GUARD_REGEN * dt);
  }
}

export function startDash(
  f: Fighter,
  o: { speed: number; time: number; damage: number; kb: number; radius: number },
): void {
  f.dash = {
    dx: Math.sin(f.yaw),
    dz: Math.cos(f.yaw),
    speed: o.speed,
    t: o.time,
    damage: o.damage,
    kb: o.kb,
    radius: o.radius,
    hitIds: [],
  };
}

/** Damage and knockback to every enemy around a point. */
export function explode(
  world: World,
  src: Fighter | null,
  team: number,
  x: number,
  z: number,
  o: { radius: number; damage: number; kb?: number; kbUp?: number; hitstun?: number; color: number; kind?: string },
): void {
  emit(world, { type: "burst", x, y: 1, z, radius: o.radius, color: o.color, kind: o.kind ?? "blast" });
  for (const e of enemiesOf(world, { team })) {
    if (Math.hypot(e.x - x, e.z - z) > o.radius + FIGHTER_RADIUS * 0.5) continue;
    const coverKey = world.arena ?? world.survival?.storyId;
    const covers = coverKey ? ARENA_COVERS[coverKey] ?? [] : [];
    if (covers.length && !hasLineOfSight(x, z, e.x, e.z, covers)) continue;
    const opts: DamageOpts = { fromX: x, fromZ: z, heavy: true, color: o.color };
    if (o.kb !== undefined) opts.kb = o.kb;
    if (o.kbUp !== undefined) opts.kbUp = o.kbUp;
    if (o.hitstun !== undefined) opts.hitstun = o.hitstun;
    damage(world, src, e, o.damage, opts);
  }
}

// ---------------------------------------------------------------- actions

export function canCast(world: World, f: Fighter, i: number): boolean {
  const a = f.def.abilities[i];
  if (!a || f.dead || world.phase !== "fight") return false;
  if (f.busy > 0 || f.dash || f.charging || isStunned(f)) return false;
  if (f.statuses.some((s) => s.silence === true)) return false;
  if (f.allowed && !f.allowed.includes(i)) return false;
  if ((f.cds[i] ?? 0) > 0) return false;
  if (i === 4 && f.ult < 100) return false;
  return true;
}

export function tryCast(world: World, f: Fighter, i: number): boolean {
  if (!canCast(world, f, i)) return false;
  const a = f.def.abilities[i];
  if (!a) return false;
  const ruptureReduction = world.ruptura ? (f.vars[`rupturaCooldownReduction${i}`] ?? 0) : 0;
  f.cds[i] = Math.max(0, a.cooldown - ruptureReduction);
  if (i === 4) f.ult = 0;
  emit(world, { type: "cast", fighterId: f.id, index: i, name: a.name });
  a.cast(world, f);
  if (a.charge) f.charging = { index: i, t: 0, botT: a.charge.max * world.rng() };
  return true;
}

export const MOVE_PACE = 0.8;
export const BASIC_PACE = 1.25;
export function actionRate(f: Fighter): number {
  return f.statuses.reduce((rate, status) => rate * (status.actionSpeed ?? 1), 1);
}

export function tryBasic(world: World, f: Fighter): boolean {
  if (f.dead || world.phase !== "fight" || f.busy > 0 || f.basicCd > 0 || f.dash || isStunned(f)) return false;
  const b = f.def.basic;
  const haste = mods(f).attackSpeed;
  face(world, f, b.range + 5);
  f.basicCd = (b.cooldown * BASIC_PACE) / haste;
  f.busy = (b.hitDelay * BASIC_PACE + 0.18) / haste;
  const claire = f.def.id === "claire";
  const chimera = claire && hasStatus(f, "wolf");
  const chain = world.time - (f.vars["comboAt"] ?? -99) < (claire ? 0.9 : 1.35) ? (f.vars["combo"] ?? 0) : 0;
  const finisher = chain === 3 && !f.summon;
  f.vars["combo"] = (chain + 1) % 4;
  f.vars["comboAt"] = world.time;
  const motion = claire ? (chimera ? "chimera" : "scalpel") + chain : finisher ? "heavy" : chain % 2 === 1 ? "slash2" : b.anim;
  setAnim(f, motion, f.basicCd);
  // Redistribute the existing 32 points only for the human scalpel.
  const power = claire && !chimera ? ([6, 7, 8, 11][chain] ?? b.damage) : b.damage;
  after(world, f, (b.hitDelay * BASIC_PACE) / haste, () => {
    const dealt = melee(world, f, {
      range: b.range,
      arc: b.arc,
      damage: power,
      kb: finisher ? 12 : b.kb,
      kbUp: finisher ? 7 : 0,
      heavy: finisher,
      hitstun: finisher ? 0.65 : 0.14,
      onHit: (target) => b.onHit?.(world, f, target),
    });
    // Count the swing once, even when both claws hit a crowd.
    if (chimera && dealt > 0 && hasStatus(f, "wolf")) heal(world, f, 5);
  });
  return true;
}

// ---------------------------------------------------------------- stepping

function checkRoundEnd(world: World): void {
  if (world.phase !== "fight" || world.training) return;
  const alive = [0, 0];
  for (const f of world.fighters) {
    if (!f.dead && !f.summon && (f.team === 0 || f.team === 1)) alive[f.team] = (alive[f.team] ?? 0) + 1;
  }
  // Survival: only the player's fall ends the run here; the waves end it on a win.
  if (world.survival || world.ruptura) {
    if ((alive[0] ?? 0) === 0) endRound(world, 1);
    return;
  }
  if ((alive[0] ?? 0) > 0 && (alive[1] ?? 0) > 0) return;
  const winner = (alive[0] ?? 0) > 0 ? 0 : (alive[1] ?? 0) > 0 ? 1 : -1;
  endRound(world, winner);
}

export function endRound(world: World, winner: number): void {
  world.phase = "roundEnd";
  world.phaseT = ROUND_END_PAUSE;
  world.roundWinner = winner;
  if (winner === 0 || winner === 1) world.wins[winner] += 1;
  emit(world, { type: "phase", phase: "roundEnd" });
}

function teamHealth(world: World, team: number): number {
  let hp = 0;
  let max = 0;
  for (const f of world.fighters) {
    if (f.team !== team || f.summon) continue;
    hp += f.hp;
    max += f.maxHp;
  }
  return max > 0 ? hp / max : 0;
}

function resolveArenaCoverMovement(world: World, f: Fighter, previousX: number, previousZ: number): void {
  if (f.dead) return;
  const coverKey = world.arena ?? world.survival?.storyId;
  const covers = coverKey ? ARENA_COVERS[coverKey] : undefined;
  if (!covers) return;

  for (const cover of covers) {
    if (f.y > cover.height) continue;
    const minX = cover.minX - FIGHTER_RADIUS;
    const maxX = cover.maxX + FIGHTER_RADIUS;
    const minZ = cover.minZ - FIGHTER_RADIUS;
    const maxZ = cover.maxZ + FIGHTER_RADIUS;
    if (f.x <= minX || f.x >= maxX || f.z <= minZ || f.z >= maxZ) continue;
    const overlapX = Math.min(maxX - f.x, f.x - minX);
    const overlapZ = Math.min(maxZ - f.z, f.z - minZ);
    if (overlapX < overlapZ) {
      f.x = previousX < (cover.minX + cover.maxX) / 2 ? minX : maxX;
      f.vx = 0;
    } else {
      f.z = previousZ < (cover.minZ + cover.maxZ) / 2 ? minZ : maxZ;
      f.vz = 0;
    }
    if (f.dash) f.dash = null;
  }
}

function stepFighter(world: World, f: Fighter, dt: number): void {
  const fighting = world.phase === "fight";

  // Statuses.
  if (f.summon) f.lifeT -= dt;
  const concentration = world.ruptura && f.team === 0
    ? (world.ruptura.attributes["concentracao"] ?? 0)
    : 0;
  for (const s of f.statuses) {
    const positive = (s.damage ?? 1) > 1 || (s.speed ?? 1) > 1 || (s.attackSpeed ?? 1) > 1 || (s.resist ?? 0) > 0 || s.evade === true;
    const negative = s.stun === true || s.silence === true || s.noHeal === true || (s.speed ?? 1) < 1 || (s.actionSpeed ?? 1) < 1;
    const statusRate = positive ? Math.max(0.55, 1 - concentration * 0.08) : negative ? 1 + concentration * 0.08 : 1;
    s.t -= dt * statusRate;
    if (s.drain !== undefined && fighting && !f.dead) f.hp = Math.max(1, f.hp - s.drain * dt);
    if (s.dps !== undefined && fighting) {
      s.acc = (s.acc ?? 0) + dt;
      while (s.acc >= 0.5 && !f.dead) {
        s.acc -= 0.5;
        const src = s.srcId !== undefined ? (fighterById(world, s.srcId) ?? null) : null;
        damage(world, src, f, s.dps * 0.5, { raw: true, heavy: false, color: 0xa3e635 });
      }
    }
  }
  if (!f.dead && f.statuses.some((s) => s.t <= 0)) {
    const ended = f.statuses.filter((s) => s.t <= 0);
    f.statuses = f.statuses.filter((s) => s.t > 0);
    for (const s of ended) s.onEnd?.(world, f);
  }

  const actionDt = dt * actionRate(f);
  for (let i = 0; i < f.cds.length; i++) f.cds[i] = Math.max(0, (f.cds[i] ?? 0) - actionDt);
  f.basicCd = Math.max(0, f.basicCd - actionDt);
  f.busy = Math.max(0, f.busy - actionDt);
  f.rootT = Math.max(0, f.rootT - dt);
  f.hitFlash = Math.max(0, f.hitFlash - dt * 4);

  const stunned = isStunned(f);
  const px = f.x;
  const pz = f.z;
  stepDefense(world, f, dt, fighting && !f.dead && !stunned);

  // A held ability: fires when the button is let go, or at full charge.
  if (f.charging) {
    const c = f.charging;
    const ch = f.def.abilities[c.index]?.charge;
    c.t += dt;
    if (!ch || stunned || f.dead || !fighting) f.charging = null;
    else {
      const held = f.isBot ? c.t < c.botT : (f.intent.hold & (1 << c.index)) !== 0;
      f.busy = Math.max(f.busy, 0.1);
      addStatus(f, { kind: "charge", label: "Carregando", color: "#fde047", t: 0.15, dur: ch.max });
      if (!held || c.t >= ch.max) {
        f.charging = null;
        f.busy = 0.2;
        ch.release(world, f, Math.min(1, c.t / ch.max));
      }
    }
  }

  if (f.dash) {
    const d = f.dash;
    f.x += d.dx * d.speed * dt;
    f.z += d.dz * d.speed * dt;
    for (const e of enemiesOf(world, f)) {
      if (d.hitIds.includes(e.id)) continue;
      if (d.damage > 0 && Math.hypot(e.x - f.x, e.z - f.z) <= d.radius && Math.abs(e.y - f.y) < 2.3) {
        d.hitIds.push(e.id);
        damage(world, f, e, d.damage, { kb: d.kb, kbUp: 4, heavy: true });
      }
    }
    d.t -= dt;
    if (d.t <= 0 || stunned) f.dash = null;
  } else if (fighting && !f.dead && !stunned) {
    const it = f.intent;
    if (it.ability >= 0) tryCast(world, f, it.ability);
    if (it.attack) tryBasic(world, f);

    let mx = it.mx;
    let mz = it.mz;
    const len = Math.hypot(mx, mz);
    if (len > 1) {
      mx /= len;
      mz /= len;
    }
    if (len > 0.05) {
      const speed = f.def.speed * MOVE_PACE * mods(f).speed * (f.rootT > 0 ? 0.15 : 1);
      f.x += mx * speed * dt;
      f.z += mz * speed * dt;
      if (f.busy <= 0) {
        const want = Math.atan2(mx, mz);
        let diff = want - f.yaw;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        const stepTurn = TURN_RATE * dt;
        f.yaw += Math.abs(diff) <= stepTurn ? diff : Math.sign(diff) * stepTurn;
      }
    }
    const jumpPressed = it.jump && f.vars["rupturaJumpHeld"] !== 1;
    f.vars["rupturaJumpHeld"] = it.jump ? 1 : 0;
    if (f.grounded) f.vars["rupturaJumpsUsed"] = 0;
    if (jumpPressed && f.rootT <= 0 && f.grounded) {
      f.vy = f.vars["coverHop"] === 1 ? 14 : JUMP_SPEED;
      f.vars["coverHop"] = 0;
      f.vars["rupturaJumpsUsed"] = 1;
      f.grounded = false;
    } else if (
      jumpPressed &&
      !f.grounded &&
      world.ruptura &&
      f.team === 0 &&
      (f.vars["rupturaAsinhas"] ?? 0) > 0 &&
      (f.vars["rupturaJumpsUsed"] ?? 1) < 2 &&
      f.rootT <= 0
    ) {
      f.vy = JUMP_SPEED * 0.92;
      f.vars["rupturaJumpsUsed"] = 2;
      emit(world, { type: "burst", x: f.x, y: f.y + 0.2, z: f.z, radius: 1.15, color: 0xdbeafe, kind: "ring" });
    }
  }
  f.speedNow = Math.hypot(f.x - px, f.z - pz) / Math.max(dt, 1e-5);

  // Knockback and gravity.
  f.x += f.vx * dt;
  f.z += f.vz * dt;
  const drag = Math.exp(-KNOCKBACK_DRAG * dt);
  f.vx *= drag;
  f.vz *= drag;
  let hover = 0;
  for (const st of f.statuses) if (st.hover !== undefined) hover = Math.max(hover, st.hover);
  if (hover > 0 && !f.dead) {
    f.y += (hover - f.y) * Math.min(1, 7 * dt);
    f.vy = 0;
    f.grounded = false;
  } else if (!f.grounded || f.y > 0) {
    f.vy -= GRAVITY * dt;
    f.y += f.vy * dt;
    if (f.y <= 0) {
      f.y = 0;
      if ((f.vars["bounce"] ?? 0) > 0 && !f.dead) {
        f.vars["bounce"] = 0;
        f.vy = 3.5;
        emit(world, { type: "burst", x: f.x, y: 0.1, z: f.z, radius: 2.2, color: 0xc3ad92, kind: "ring" });
      } else {
        f.vy = 0;
        f.grounded = true;
      }
    }
  }

  // Trench cover walls: block fighter movement as well as enemy projectiles.
  resolveArenaCoverMovement(world, f, px, pz);

  // Arena wall.
  const r = Math.hypot(f.x, f.z);
  const max = (world.mapRadius ?? ARENA_RADIUS) - FIGHTER_RADIUS;
  if (r > max) {
    f.x *= max / r;
    f.z *= max / r;
    if (f.dash) f.dash = null;
  }

  f.anim.t += actionDt;
  if (f.anim.t >= f.anim.dur && !f.dead) f.anim = { name: "idle", t: 0, dur: 1 };
}

function separate(world: World): void {
  const fs = world.fighters;
  for (let i = 0; i < fs.length; i++) {
    const a = fs[i];
    if (!a || a.dead) continue;
    for (let j = i + 1; j < fs.length; j++) {
      const b = fs[j];
      if (!b || b.dead) continue;
      if (Math.abs(a.y - b.y) > 2) continue;
      let dx = b.x - a.x;
      let dz = b.z - a.z;
      let d = Math.hypot(dx, dz);
      const min = FIGHTER_RADIUS * 2;
      if (d >= min) continue;
      if (d < 0.001) {
        dx = 1;
        dz = 0;
        d = 1;
      }
      const push = (min - d) / 2;
      a.x -= (dx / d) * push;
      a.z -= (dz / d) * push;
      b.x += (dx / d) * push;
      b.z += (dz / d) * push;
    }
  }
}

function hitsArenaCover(world: World, projectile: Projectile): boolean {
  if (projectile.team !== 1) return false;
  const coverKey = world.arena ?? world.survival?.storyId;
  const covers = coverKey ? ARENA_COVERS[coverKey] : undefined;
  if (!covers) return false;
  return covers.some((cover) =>
    projectile.y - projectile.radius <= cover.height &&
    projectile.y + projectile.radius >= 0 &&
    projectile.x >= cover.minX - projectile.radius &&
    projectile.x <= cover.maxX + projectile.radius &&
    projectile.z >= cover.minZ - projectile.radius &&
    projectile.z <= cover.maxZ + projectile.radius,
  );
}

function stepProjectiles(world: World, dt: number): void {
  for (const p of world.projectiles) {
    p.life -= dt;
    const owner = fighterById(world, p.ownerId) ?? null;
    const touching = (e: Fighter) =>
      Math.hypot(e.x - p.x, e.z - p.z) <= p.radius + FIGHTER_RADIUS * 0.7 &&
      p.y + p.radius > e.y - 0.2 &&
      p.y - p.radius < e.y + 2.3;

    if (p.tickInterval > 0) {
      p.x += p.vx * dt;
      p.y += (p.vy ?? 0) * dt;
      p.z += p.vz * dt;
      if (hitsArenaCover(world, p)) {
        p.life = 0;
        continue;
      }
      p.tickAcc += dt;
      while (p.tickAcc >= p.tickInterval) {
        p.tickAcc -= p.tickInterval;
        for (const e of enemiesOf(world, p)) {
          if (touching(e)) damage(world, owner, e, p.damage, { fromX: p.x, fromZ: p.z, heavy: false, color: p.color });
        }
      }
    } else {
      const hops = Math.max(1, Math.ceil((Math.hypot(p.vx, p.vy ?? 0, p.vz) * dt) / Math.max(0.3, p.radius)));
      let stopped = false;
      for (let h = 0; h < hops && !stopped; h++) {
        p.x += (p.vx * dt) / hops;
        p.y += ((p.vy ?? 0) * dt) / hops;
        p.z += (p.vz * dt) / hops;
        if (hitsArenaCover(world, p)) {
          p.life = 0;
          stopped = true;
          break;
        }
        for (const e of enemiesOf(world, p)) {
          if (p.hitIds.includes(e.id) || !touching(e)) continue;
          p.hitIds.push(e.id);
          const opts: DamageOpts = { fromX: p.x - p.vx * 0.05, fromZ: p.z - p.vz * 0.05, color: p.color };
          if (p.kb) opts.kb = p.kb;
          const evaded = isEvading(e);
          const dealt = damage(world, owner, e, p.damage, opts);
          if (!evaded) p.onHit?.(world, p, e, dealt);
          if (!p.pierce) {
            p.life = 0;
            stopped = true;
            break;
          }
        }
      }
    }
    if (Math.hypot(p.x, p.z) > (world.mapRadius ?? ARENA_RADIUS) + 1.5) p.life = 0;
  }
  const dead = world.projectiles.filter((p) => p.life <= 0);
  if (dead.length > 0) {
    world.projectiles = world.projectiles.filter((p) => p.life > 0);
    for (const p of dead) p.onExpire?.(world, p);
  }
}

function stepZones(world: World, dt: number): void {
  for (const zone of world.zones) {
    zone.life -= dt;
    zone.acc += dt;
    while (zone.acc >= zone.interval) {
      zone.acc -= zone.interval;
      zone.onTick(world, zone, enemiesInZone(world, zone));
    }
  }
  world.zones = world.zones.filter((z) => z.life > 0);
}

function stepTimers(world: World, dt: number): void {
  const due: (() => void)[] = [];
  const keep = [];
  for (const t of world.timers) {
    const clockOwner = fighterById(world, t.ownerId);
    t.t -= dt * (clockOwner ? actionRate(clockOwner) : 1);
    if (t.t > 0) {
      keep.push(t);
      continue;
    }
    const owner = fighterById(world, t.ownerId);
    if (owner && !owner.dead && !isStunned(owner)) due.push(t.fn);
  }
  world.timers = keep;
  for (const fn of due) fn();
}

/** Advances the whole match by `dt` seconds. Bots think before this is called. */
export function step(world: World, dt: number): void {
  world.time += dt;

  if (world.phase === "countdown") {
    world.phaseT -= dt;
    if (world.phaseT <= 0) {
      world.phase = "fight";
      emit(world, { type: "phase", phase: "fight" });
    }
  } else if (world.phase === "fight" && !world.training && !world.ruptura) {
    world.roundTime -= dt;
    if (world.roundTime <= 0) {
      world.roundTime = 0;
      const a = teamHealth(world, 0);
      const b = teamHealth(world, 1);
      endRound(world, Math.abs(a - b) < 0.001 ? -1 : a > b ? 0 : 1);
    }
  } else if (world.phase === "roundEnd") {
    world.phaseT -= dt;
    if (world.phaseT <= 0) {
      const w0 = world.wins[0] >= world.winsNeeded;
      const w1 = world.wins[1] >= world.winsNeeded;
      if (w0 || w1) {
        world.phase = "matchEnd";
        world.matchWinner = w0 ? 0 : 1;
        emit(world, { type: "phase", phase: "matchEnd" });
      } else {
        resetRound(world);
      }
    }
  }

  if (world.phase === "fight") stepTimers(world, dt);
  for (const f of world.fighters) stepFighter(world, f, dt);
  if (world.fighters.some((f) => f.summon && f.lifeT <= 0)) {
    for (const f of world.fighters) {
      if (f.summon && f.lifeT <= 0)
        emit(world, { type: "burst", x: f.x, y: 0.5, z: f.z, radius: 2, color: f.def.color, kind: "ring" });
    }
    world.fighters = world.fighters.filter((f) => !f.summon || f.lifeT > 0);
  }
  separate(world);
  if (world.phase === "fight") {
    stepProjectiles(world, dt);
    stepZones(world, dt);
  }
}
