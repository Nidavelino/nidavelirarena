import { ArrowUp, ChevronsRight, Crosshair, Pause, Shield, Sword, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { hex } from "../colors";
import type { GameSession } from "../session";
import type { Fighter, Phase } from "../sim/types";
import { RUPTURA_EQUIPMENT_CATALOG } from "../sim/ruptura";
import { abilityIcon } from "./icons";
import { ELEMENTS, elementOf, pickedElement } from "../sim/characters/john";
import { DODGE_COOLDOWN, GUARD_MAX, defenseOf } from "../sim/world";
import { Droplets, Flame, Snowflake, Zap } from "lucide-react";

const ELEMENT_ICONS = [Snowflake, Flame, Droplets, Zap];

interface FighterSnap {
  name: string;
  color: string;
  hp: number;
  maxHp: number;
  ult: number;
  /** Life bars in all, and how many are left counting this one. */
  lives: number;
  livesLeft: number;
  statuses: { kind: string; label: string; color: string; t: number }[];
}

interface Snap {
  phase: Phase;
  phaseT: number;
  roundTime: number;
  roundLength: number;
  round: number;
  wins: [number, number];
  winsNeeded: number;
  roundWinner: number;
  matchWinner: number;
  paused: boolean;
  lockOn: boolean;
  p: FighterSnap;
  e: FighterSnap;
  enemyCast: string;
  /** Survival: the wave and how many enemies are left, or "". */
  wave: string;
  cds: number[];
  /** Name of the charge level being held, or "". */
  charge: string;
  /** The defense button: its name, whether it is a dodge, time to wait and how much guard is left (0..1). */
  defense: { name: string; dodge: boolean; cd: number; cdMax: number; guard: number } | null;
  /** John only: current element and the one a release would pick. */
  john: { elem: number; pick: number; picking: boolean } | null;
  ruptura: { elapsed: number; level: number; xp: number; xpNext: number; kills: number; gold: number; equipment: { id: string; level: number }[]; choices: { id: string; kind: string; name: string; description: string; icon: string; rarity: string }[] | null } | null;
}

function snapFighter(f: Fighter): FighterSnap {
  return {
    name: f.def.name,
    color: hex(f.def.color),
    hp: f.hp,
    maxHp: f.maxHp,
    ult: f.ult,
    lives: f.def.lives ?? 1,
    livesLeft: f.vars["phase"] === 2 ? 1 : (f.def.lives ?? 1),
    statuses: f.statuses.map((s) => ({ kind: s.kind, label: s.label, color: s.color, t: s.t })),
  };
}

function chargeLabel(f: Fighter): string {
  const c = f.charging;
  const ch = c ? f.def.abilities[c.index]?.charge : undefined;
  if (!c || !ch?.tiers) return "";
  return ch.tiers[Math.min(ch.tiers.length - 1, Math.floor((c.t / ch.max) * ch.tiers.length))] ?? "";
}

function snapDefense(f: Fighter): Snap["defense"] {
  const d = defenseOf(f);
  if (!d) return null;
  return { name: d.name, dodge: d.kind !== "block", cd: f.defCd, cdMax: d.cooldown ?? DODGE_COOLDOWN, guard: f.guard / GUARD_MAX };
}

function snapshot(s: GameSession): Snap {
  const w = s.world;
  const cast = s.lastCast[s.enemy.team];
  return {
    phase: w.phase,
    phaseT: w.phaseT,
    roundTime: w.roundTime,
    roundLength: w.roundLength,
    round: w.round,
    wins: [w.wins[0], w.wins[1]],
    winsNeeded: w.winsNeeded,
    roundWinner: w.roundWinner,
    matchWinner: w.matchWinner,
    paused: s.paused,
    lockOn: s.lockOn,
    p: snapFighter(s.player),
    e: snapFighter(s.enemy),
    enemyCast: cast && w.time - cast.at < 1.6 ? cast.name : "",
    wave: w.survival ? `${w.survival.label} · ${w.survival.left} ${w.survival.left === 1 ? "inimigo" : "inimigos"}` : "",
    cds: [...s.player.cds],
    charge: chargeLabel(s.player),
    defense: snapDefense(s.player),
    john: s.player.def.id === "john" ? { elem: elementOf(s.player), pick: pickedElement(s.player), picking: s.player.charging?.index === 3 } : null,
    ruptura: w.ruptura ? { elapsed: w.ruptura.elapsed, level: w.ruptura.level, xp: w.ruptura.xp, xpNext: w.ruptura.xpNext, kills: w.ruptura.kills, gold: w.ruptura.gold, equipment: w.ruptura.equipment.map((gear) => ({ ...gear })), choices: w.ruptura.choices ? w.ruptura.choices.map((option) => ({ ...option })) : null } : null,
  };
}

function Bar({ f, wins, winsNeeded, flip, testId }: { f: FighterSnap; wins: number; winsNeeded: number; flip: boolean; testId: string }) {
  const pct = Math.max(0, (f.hp / f.maxHp) * 100);
  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-1 ${flip ? "items-end" : "items-start"}`}>
      <div className={`flex w-full items-baseline gap-2 ${flip ? "flex-row-reverse" : ""}`}>
        <span className="truncate font-display text-sm uppercase leading-none tracking-[0.18em] text-foreground sm:text-base">{f.name}</span>
        <span className="flex gap-1">
          {Array.from({ length: winsNeeded }, (_, i) => (
            <span key={i} className={`size-2 rotate-45 border border-primary/70 ${i < wins ? "bg-primary" : "bg-transparent"}`} />
          ))}
        </span>
        {f.lives > 1 && (
          <span className="flex gap-1" aria-label={`Barras de vida: ${f.livesLeft} de ${f.lives}`} data-testid={`${testId}-lives`}>
            {Array.from({ length: f.lives }, (_, i) => (
              <span key={i} className={`h-1.5 w-4 border border-health ${i < f.livesLeft ? "bg-health" : "bg-transparent"}`} />
            ))}
          </span>
        )}
        <span className="ml-auto text-[11px] leading-none text-muted-foreground" style={flip ? { marginLeft: 0, marginRight: "auto" } : undefined}>{Math.ceil(f.hp)}</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Vida de ${f.name}`}
        aria-valuemin={0}
        aria-valuemax={f.maxHp}
        aria-valuenow={Math.round(f.hp)}
        data-testid={testId}
        className="relative h-2.5 w-full overflow-hidden border border-foreground/25 bg-background/70 sm:h-3"
      >
        <div className={`absolute inset-y-0 bg-health transition-[width] duration-150 ${flip ? "right-0" : "left-0"}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="h-1 w-2/3 overflow-hidden bg-background/70" aria-label={`Ultimate de ${f.name}`}>
        <div className={`h-full bg-ult ${flip ? "ml-auto" : ""} ${f.ult >= 100 ? "animate-pulse" : "opacity-70"}`} style={{ width: `${f.ult}%` }} />
      </div>
      <div className={`flex min-h-5 flex-wrap gap-1 ${flip ? "justify-end" : ""}`}>
        {f.statuses.map((s) => (
          <span key={s.kind} className="border border-foreground/15 bg-background/70 px-1.5 py-0.5 text-[10px] leading-none text-foreground/90">
            <span className="mr-1 inline-block size-1.5 rounded-full align-middle" style={{ background: s.color }} />
            {s.label}{s.t < 600 ? ` ${Math.ceil(s.t)}s` : ""}
          </span>
        ))}
      </div>
    </div>
  );
}

/** John's four elements, each with its animal; the one a release would pick is lit. */
function ElementWheel({ john }: { john: NonNullable<Snap["john"]> }) {
  return (
    <div
      role="group"
      aria-label="Elementos de John"
      className="grid size-[54px] grid-cols-2 grid-rows-2 gap-[2px] rounded-full border border-white/20 bg-black/30 p-[3px] shadow-lg backdrop-blur-sm"
    >
      {ELEMENTS.map((element, index) => {
        const Icon = ELEMENT_ICONS[index] ?? Snowflake;
        const current = index === john.elem;
        const next = john.picking && index === john.pick;
        return (
          <div
            key={element.name}
            data-current={current}
            data-next={next}
            aria-label={`${element.name}: ${element.animal}${current ? " (atual)" : ""}`}
            className={`flex items-center justify-center rounded-full transition-all duration-150 ${next ? "scale-110 bg-white/25 opacity-100 ring-2 ring-white shadow-[0_0_12px_currentColor]" : current ? "bg-white/15 opacity-100" : "opacity-35"}`}
            style={{ color: element.css }}
          >
            <Icon className={`size-4 ${next ? "scale-110" : ""}`} aria-hidden />
          </div>
        );
      })}
    </div>
  );
}

function AbilityButton({ session, index, cd, ult, size, showKey }: { session: GameSession; index: number; cd: number; ult: number; size: number; showKey: boolean }) {
  const a = session.player.def.abilities[index];
  if (!a) return null;
  const Icon = abilityIcon(a.icon);
  const isUlt = index === 4;
  const ready = cd <= 0 && (!isUlt || ult >= 100);
  // Share of the button still covered: cooldown left, or ultimate charge missing.
  const cover = isUlt && cd <= 0 ? 1 - ult / 100 : Math.min(1, cd / a.cooldown);
  return (
    <button
      type="button"
      aria-label={`${index + 1}: ${a.name}`}
      aria-disabled={!ready}
      title={a.name}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        session.input.pressAbility(index);
        session.input.holdAbility(index, true);
      }}
      onPointerUp={() => session.input.holdAbility(index, false)}
      onPointerCancel={() => session.input.holdAbility(index, false)}
      onPointerLeave={() => session.input.holdAbility(index, false)}
      className={`pointer-events-auto relative flex touch-none items-center justify-center overflow-hidden rounded-full border backdrop-blur-xs ${
        isUlt ? "border-primary bg-background/55 text-primary" : "border-foreground/35 bg-secondary/55 text-foreground"
      } ${ready ? "" : "text-muted-foreground"} ${ready && isUlt ? "ult-ready" : ""}`}
      style={{ width: size, height: size }}
    >
      <Icon style={{ width: size * 0.45, height: size * 0.45 }} aria-hidden />
      {cover > 0 && <span className="absolute inset-0 bg-background/70" style={{ clipPath: `inset(0 0 ${(1 - cover) * 100}% 0)` }} />}
      {cd > 0 && <span className="absolute font-display text-sm text-foreground">{cd >= 1 ? Math.ceil(cd) : cd.toFixed(1)}</span>}
      {isUlt && cd <= 0 && ult < 100 && <span className="absolute font-display text-xs text-foreground">{Math.floor(ult)}%</span>}
      {showKey && <span className="absolute bottom-0.5 rounded-sm bg-background/80 px-1 text-[10px] leading-tight text-muted-foreground">{index + 1}</span>}
    </button>
  );
}

/** The defense button: tap to dodge, hold to block. Shows the wait after a dodge and the guard that is left. */
function DefenseButton({ session, defense, size, showKey }: { session: GameSession; defense: NonNullable<Snap["defense"]>; size: number; showKey: boolean }) {
  const Icon = defense.dodge ? ChevronsRight : Shield;
  const cover = Math.min(1, defense.cd / defense.cdMax);
  const set = (on: boolean) => (session.input.defendHeld = on);
  return (
    <button
      type="button"
      aria-label={`Defesa: ${defense.name}`}
      aria-disabled={defense.cd > 0}
      title={defense.name}
      data-testid="defense"
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone; the button still counts as pressed.
        }
        set(true);
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      className={`pointer-events-auto relative flex touch-none items-center justify-center overflow-hidden rounded-full border border-foreground/35 bg-secondary/55 backdrop-blur-xs ${defense.cd > 0 ? "text-muted-foreground" : "text-foreground"}`}
      style={{ width: size, height: size }}
    >
      <Icon style={{ width: size * 0.45, height: size * 0.45 }} aria-hidden />
      {cover > 0 && <span className="absolute inset-0 bg-background/70" style={{ clipPath: `inset(0 0 ${(1 - cover) * 100}% 0)` }} />}
      {defense.cd > 0 && <span className="absolute font-display text-sm text-foreground">{defense.cd.toFixed(1)}</span>}
      {!defense.dodge && <span className="absolute inset-x-2 bottom-1.5 h-1 overflow-hidden rounded-full bg-background/70"><span className="block h-full bg-primary" style={{ width: `${Math.max(0, defense.guard) * 100}%` }} /></span>}
      {showKey && <span className="absolute top-0.5 rounded-sm bg-background/80 px-1 text-[10px] leading-tight text-muted-foreground">Shift</span>}
    </button>
  );
}

function Joystick({ session }: { session: GameSession }) {
  const knob = useRef<HTMLDivElement>(null);
  const id = useRef(-1);
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2);
    let dy = e.clientY - (r.top + r.height / 2);
    const max = r.width * 0.34;
    const d = Math.hypot(dx, dy);
    if (d > max) {
      dx *= max / d;
      dy *= max / d;
    }
    session.input.stickX = dx / max;
    session.input.stickY = -dy / max;
    if (knob.current) knob.current.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== id.current) return;
    id.current = -1;
    session.input.stickX = 0;
    session.input.stickY = 0;
    if (knob.current) knob.current.style.transform = "translate(0px, 0px)";
  };
  return (
    <div
      aria-label="Mover"
      className="pointer-events-auto relative flex size-32 touch-none items-center justify-center rounded-full border border-foreground/25 bg-background/30"
      onPointerDown={(e) => {
        e.stopPropagation();
        id.current = e.pointerId;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone; moves on the pad still steer.
        }
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.pointerId === id.current) move(e);
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div ref={knob} className="size-14 rounded-full border border-foreground/40 bg-foreground/25" />
    </div>
  );
}

function HoldButton({ label, size, className, onChange, children }: { label: string; size: number; className: string; onChange: (held: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`pointer-events-auto flex touch-none items-center justify-center rounded-full border backdrop-blur-xs active:scale-95 ${className}`}
      style={{ width: size, height: size }}
      onPointerDown={(e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // The pointer is already gone; the button still counts as pressed.
        }
        onChange(true);
      }}
      onPointerUp={() => onChange(false)}
      onPointerCancel={() => onChange(false)}
    >
      {children}
    </button>
  );
}

// Thumb cluster: the attack button in the corner, abilities on an arc around it.
const ARC_ANGLES = [-8, 19, 46, 73, 100];
const ARC_RADIUS = 124;

function TouchControls({ session, snap }: { session: GameSession; snap: Snap }) {
  return (
    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-3 pb-[calc(env(safe-area-inset-bottom)+2.5rem)]">
      <Joystick session={session} />
      <div className="relative size-[236px]">
        <div className="absolute" style={{ right: 4, bottom: 4 }}>
          <HoldButton label="Atacar" size={84} className="border-ember bg-accent/45 text-accent-foreground" onChange={(h) => (session.input.attackHeld = h)}>
            <Sword className="size-9" aria-hidden />
          </HoldButton>
        </div>
        {ARC_ANGLES.map((deg, i) => {
          const a = (deg * Math.PI) / 180;
          const size = i === 4 ? 60 : 54;
          return (
            <div key={i} className="absolute" style={{ right: 46 + Math.cos(a) * ARC_RADIUS - size / 2, bottom: 46 + Math.sin(a) * ARC_RADIUS - size / 2 }}>
              <AbilityButton session={session} index={i} cd={snap.cds[i] ?? 0} ult={snap.p.ult} size={size} showKey={false} />
            </div>
          );
        })}
        <div className="absolute" style={{ right: 46 + Math.cos(0.8) * 196 - 27, bottom: 46 + Math.sin(0.8) * 196 - 27 }}>
          <HoldButton label="Pular" size={54} className="border-foreground/35 bg-secondary/55 text-foreground" onChange={(h) => (session.input.jumpHeld = h)}>
            <ArrowUp className="size-6" aria-hidden />
          </HoldButton>
        </div>
        {snap.defense && (
          <div className="absolute" style={{ right: 46 + Math.cos(1.35) * 196 - 29, bottom: 46 + Math.sin(1.35) * 196 - 29 }}>
            <DefenseButton session={session} defense={snap.defense} size={58} showKey={false} />
          </div>
        )}
        {snap.john && <div className="absolute right-0 bottom-[132px]"><ElementWheel john={snap.john} /></div>}
      </div>
    </div>
  );
}

/** What the end of a tower fight offers instead of a rematch. */
export interface ArcadeHud {
  /** Shown where the round number goes. */
  short: string;
  winTitle: string;
  winLabel: string;
  onWin: () => void;
  onLoss?: () => void;
  onRetry: () => void;
  onQuit: () => void;
  /** Words on the quit button; the tower's when omitted. */
  quitLabel?: string;
  /** Runs once, the moment the fight is won. */
  onVictory?: () => void;
}

export function Hud({ session, touch, muted, onMute, onRematch, onMenu, arcade, goldReward }: { session: GameSession; touch: boolean; muted: boolean; onMute: () => void; onRematch: () => void; onMenu: () => void; arcade?: ArcadeHud; goldReward?: () => number }) {
  const [snap, setSnap] = useState(() => snapshot(session));
  const [bestRuptura, setBestRuptura] = useState(0);
  useEffect(() => {
    if (!session.config.ruptura) {
      setBestRuptura(0);
      return;
    }
    const stored = Number(window.localStorage.getItem("arena-ruptura-best") ?? 0);
    setBestRuptura(Number.isFinite(stored) ? Math.max(0, stored) : 0);
  }, [session]);
  useEffect(() => {
    if (!session.config.ruptura || snap.phase !== "matchEnd" || !snap.ruptura) return;
    const next = Math.max(bestRuptura, snap.ruptura.elapsed);
    if (next > bestRuptura) {
      setBestRuptura(next);
      window.localStorage.setItem("arena-ruptura-best", String(next));
    }
  }, [session, snap.phase, snap.ruptura?.elapsed, bestRuptura]);
  useEffect(() => {
    setSnap(snapshot(session));
    const id = window.setInterval(() => setSnap(snapshot(session)), 50);
    return () => window.clearInterval(id);
  }, [session]);

  const won = snap.matchWinner === 0;
  const victory = useRef(arcade?.onVictory);
  victory.current = arcade?.onVictory;
  const finished = snap.phase === "matchEnd" && won;
  useEffect(() => {
    if (finished) victory.current?.();
  }, [finished]);
  const loss = useRef(arcade?.onLoss);
  loss.current = arcade?.onLoss;
  useEffect(() => {
    if (snap.phase === "matchEnd" && !won) loss.current?.();
  }, [snap.phase, won]);
  const count = Math.ceil(snap.phaseT);
  const small = "pointer-events-auto flex size-9 items-center justify-center rounded-full border border-foreground/25 bg-background/50 text-foreground/80";
  const roundText = snap.roundWinner === -1 ? "Empate" : snap.roundWinner === 0 ? "Inimigo abatido" : "Você morreu";
  const line = "border border-border bg-background/40 px-4 py-3 font-display uppercase tracking-[0.2em] text-foreground transition hover:border-primary hover:text-primary";
  const formatRunTime = (seconds: number) => `${Math.floor(seconds / 60).toString().padStart(2,"0")}:${Math.floor(seconds % 60).toString().padStart(2,"0")}`;
  const runTime = snap.ruptura ? formatRunTime(snap.ruptura.elapsed) : "";
  const bestRunTime = formatRunTime(Math.max(bestRuptura, snap.ruptura?.elapsed ?? 0));

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {session.config.ruptura && snap.ruptura ? (
        <>
          <div className="flex items-start gap-3 px-3 pt-[calc(env(safe-area-inset-top)+0.6rem)] sm:px-6">
            <Bar f={snap.p} wins={0} winsNeeded={0} flip={false} testId="hp-player" />
            <div className="shrink-0 text-center">
              <span className="block text-[10px] uppercase tracking-[0.2em] text-primary">Ruptura</span>
              <span className="font-display text-2xl leading-none text-primary sm:text-3xl">{runTime}</span>
              <span className="block text-[10px] text-muted-foreground">Nível {snap.ruptura.level} · {snap.ruptura.kills} abates · ◈ {snap.ruptura.gold}</span>
            </div>
          </div>
          <div className="mx-3 mt-2 rounded-md border border-foreground/15 bg-background/65 px-2.5 py-2 shadow-lg backdrop-blur-sm">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.16em]">
              <span className="text-primary">Experiência · próximo nível</span>
              <span className="tabular-nums text-foreground">{Math.floor(snap.ruptura.xp)} / {snap.ruptura.xpNext} XP</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full border border-foreground/15 bg-black/60" role="progressbar" aria-label="Experiência para o próximo nível" aria-valuemin={0} aria-valuemax={snap.ruptura.xpNext} aria-valuenow={Math.floor(snap.ruptura.xp)}>
              <div className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-300 to-primary shadow-[0_0_10px_rgba(103,232,249,0.45)] transition-[width] duration-200" style={{width: String(Math.min(100,snap.ruptura.xp/snap.ruptura.xpNext*100)) + "%"}} />
            </div>
          </div>
          <div className="mt-2 px-3">
            <div className="mb-1 flex items-center justify-between text-[9px] font-semibold uppercase tracking-[0.2em] text-muted-foreground"><span>Arsenal equipado</span><span>{snap.ruptura.equipment.length} / 5</span></div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {Array.from({length:5},(_,index)=> {
                const gear=snap.ruptura!.equipment[index];
                const item=gear?RUPTURA_EQUIPMENT_CATALOG.find((entry)=>entry.id===gear.id):undefined;
                return <span key={index} className={"relative flex size-9 items-center justify-center rounded-md border text-base shadow-sm "+(gear?"border-primary/45 bg-background/80 text-foreground":"border-foreground/15 bg-background/35 text-muted-foreground/45")} title={gear?item?.name+" · nível "+gear.level:"Espaço de equipamento vazio"} aria-label={gear?item?.name+" nível "+gear.level:"Espaço de equipamento vazio"}>{gear?(item?.icon??"✦"):"+"}{gear&&<span className="absolute -right-1 -top-1 rounded-sm border border-primary/40 bg-background px-1 text-[8px] font-bold text-primary">{gear.level}</span>}</span>;
              })}
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-start gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.6rem)] sm:gap-4 sm:px-6">
          <Bar f={snap.p} wins={snap.wins[0]} winsNeeded={snap.winsNeeded} flip={false} testId="hp-player" />
          <div className="flex shrink-0 flex-col items-center">
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{session.config.training ? "Treino livre" : snap.wave || (arcade ? arcade.short : `Rodada ${snap.round}`)}</span>
            <span className="font-display text-2xl leading-none text-primary sm:text-3xl">{session.config.training ? "∞" : Math.ceil(snap.roundTime)}</span>
          </div>
          <Bar f={snap.e} wins={snap.wins[1]} winsNeeded={snap.winsNeeded} flip testId="hp-enemy" />
        </div>
      )}

      {session.config.training && (
        <div className="pointer-events-auto absolute left-1/2 top-[calc(env(safe-area-inset-top)+5.4rem)] z-20 -translate-x-1/2">
          <button
            type="button"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={() => {
              session.player.ult = 100;
              session.player.cds[4] = 0;
            }}
            className="flex items-center gap-2 border border-primary/60 bg-background/85 px-3 py-2 font-display text-[11px] uppercase tracking-[0.14em] text-primary shadow-lg backdrop-blur-sm transition hover:bg-primary/15 active:scale-95 sm:text-xs"
            aria-label="Encher a barra de especial completamente"
          >
            <Zap className="size-4" aria-hidden />
            Encher especial
          </button>
        </div>
      )}

      <div className="mt-1 flex items-start justify-between px-3 sm:px-6">
        <div className="flex gap-2">
          <button type="button" aria-label="Pausar" className={small} onClick={() => (session.paused = true)}>
            <Pause className="size-4" aria-hidden />
          </button>
          <button type="button" aria-label={muted ? "Ligar som" : "Desligar som"} className={small} onClick={onMute}>
            {muted ? <VolumeX className="size-4" aria-hidden /> : <Volume2 className="size-4" aria-hidden />}
          </button>
          <button
            type="button"
            aria-label="Câmera segue o adversário"
            aria-pressed={snap.lockOn}
            className={`${small} ${snap.lockOn ? "border-primary text-primary" : ""}`}
            onClick={() => (session.lockOn = !session.lockOn)}
          >
            <Crosshair className="size-4" aria-hidden />
          </button>
        </div>
        {snap.enemyCast && <span className="border border-foreground/15 bg-background/70 px-2.5 py-1 text-xs italic text-ember">{snap.enemyCast}</span>}
      </div>

      {snap.phase === "countdown" && (
        <div className="absolute inset-x-0 top-[16%] text-center">
          <p key={count} className="pop souls-text text-5xl text-primary sm:text-7xl">
            {count > 3 ? (snap.wave || (arcade ? arcade.short : `Rodada ${snap.round}`)) : count}
          </p>
        </div>
      )}
      {snap.phase === "fight" && !session.config.training && snap.roundTime > snap.roundLength - 1.2 && (
        <div className="absolute inset-x-0 top-[16%] text-center">
          <p className="pop souls-text text-5xl text-primary sm:text-7xl">Lute</p>
        </div>
      )}
      {snap.phase === "roundEnd" && (
        <div className="souls-band absolute inset-x-0 top-[30%] px-4 py-8 text-center">
          <p className={`souls-text text-4xl sm:text-6xl ${snap.roundWinner === 1 ? "text-destructive" : "text-primary"}`}>{roundText}</p>
        </div>
      )}

      {touch ? (
        <>
          {snap.charge && <div className="absolute inset-x-0 top-[22%] flex justify-center"><p className="border border-primary/50 bg-background/70 px-3 py-1 font-display text-sm uppercase tracking-[0.2em] text-primary" data-testid="charge-tier">{snap.charge}</p></div>}
          <TouchControls session={session} snap={snap} />
        </>
      ) : (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 pb-10">
          {snap.charge && <p className="border border-primary/50 bg-background/70 px-3 py-1 font-display text-sm uppercase tracking-[0.2em] text-primary" data-testid="charge-tier">{snap.charge}</p>}
          <div className="flex items-end gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <AbilityButton key={i} session={session} index={i} cd={snap.cds[i] ?? 0} ult={snap.p.ult} size={i === 4 ? 68 : 58} showKey />
            ))}
            {snap.defense && <span className="ml-3 flex flex-col items-center gap-1">{snap.john && <ElementWheel john={snap.john} />}<DefenseButton session={session} defense={snap.defense} size={58} showKey /></span>}
          </div>
          <p className="px-3 text-center text-[11px] text-muted-foreground/80">
            WASD mover · Espaço pular · Clique ou J atacar · Shift {snap.defense?.dodge ? "esquivar" : "defender (segure)"} · Botão direito ou Q/E câmera · T mira · P pausa
          </p>
        </div>
      )}

      {session.config.ruptura && snap.ruptura?.choices && (
        <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-background/85 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl border border-primary/45 bg-background/95 p-4 shadow-2xl sm:p-6">
            <p className="text-center font-display text-xs uppercase tracking-[0.28em] text-primary">Ruptura · nível {snap.ruptura.level}</p>
            <h2 className="souls-text mt-2 text-center text-3xl text-foreground sm:text-4xl">Escolha uma melhoria</h2>
            <p className="mb-4 mt-2 text-center text-sm text-muted-foreground">Seu poder cresce. A ameaça também.</p>
            <div className="grid gap-2">
              {snap.ruptura.choices.map((option) => (
                <button key={option.id} type="button" onClick={() => session.chooseRupturaUpgrade(option.id)} className="flex items-start gap-3 border border-border bg-background/70 p-3 text-left transition hover:border-primary hover:bg-primary/10">
                  <span className="flex size-10 shrink-0 items-center justify-center border border-primary/30 bg-primary/10 text-xl">{option.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-display text-sm uppercase tracking-wider text-foreground">{option.name}<span className={`text-[9px] tracking-[0.18em] ${option.rarity==="lendaria"?"text-amber-300":option.rarity==="epica"?"text-fuchsia-300":option.rarity==="rara"?"text-sky-300":"text-muted-foreground"}`}>{option.rarity}</span></span>
                    <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{option.description}</span>
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-center text-[10px] uppercase tracking-wider text-muted-foreground">Equipamentos disponíveis: {snap.ruptura.equipment.length}/5</p>
          </div>
        </div>
      )}

      {(snap.paused || snap.phase === "matchEnd") && !snap.ruptura?.choices && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-background/75 backdrop-blur-xs">
          <div className="souls-band w-full px-4 py-10 text-center">
            {snap.phase === "matchEnd" ? (
              <>
                <h2 className={`souls-text text-4xl sm:text-6xl ${won ? "text-primary" : "text-destructive"}`}>{session.config.ruptura ? "Expedição encerrada" : won ? (arcade?.winTitle ?? "Vitória alcançada") : "Você morreu"}</h2>
                {session.config.ruptura && snap.ruptura ? (
                  <p className="mt-3 text-sm text-muted-foreground">Sobreviveu por <strong className="text-foreground">{runTime}</strong> · {snap.ruptura.kills} inimigos derrotados · nível {snap.ruptura.level} · {snap.ruptura.gold} moedas
                    <span className="mt-1 block text-xs text-primary">Recorde pessoal: {bestRunTime}</span></p>
                ) : (
                  <p className="mt-3 text-sm italic text-muted-foreground">{snap.p.name} {snap.wins[0]} × {snap.wins[1]} {snap.e.name}</p>
                )}
                {(goldReward?.() ?? 0) > 0 && (
                  <div className="mx-auto mt-5 inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-5 py-3 font-display text-lg uppercase tracking-[0.12em] text-primary">
                    <span aria-hidden>◈</span>
                    +{goldReward?.()} moedas de ouro
                  </div>
                )}
                <div className="mx-auto mt-6 flex w-full max-w-xs flex-col gap-2">
                  {arcade && won ? (
                    <button type="button" onClick={arcade.onWin} className={line}>
                      {arcade.winLabel}
                    </button>
                  ) : (
                    <>
                      <button type="button" onClick={arcade ? arcade.onRetry : onRematch} className={line}>
                        {arcade ? "Tentar de novo" : "Revanche"}
                      </button>
                      <button type="button" onClick={arcade ? arcade.onQuit : onMenu} className={line}>
                        {arcade ? (arcade.quitLabel ?? "Abandonar a torre") : "Trocar personagem"}
                      </button>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <h2 className="souls-text text-4xl text-primary sm:text-5xl">Pausado</h2>
                <div className="mx-auto mt-6 flex w-full max-w-xs flex-col gap-2">
                  <button type="button" onClick={() => (session.paused = false)} className={line}>
                    Continuar
                  </button>
                  <button type="button" onClick={arcade ? arcade.onQuit : onMenu} className={line}>
                    {arcade ? (arcade.quitLabel ?? "Abandonar a torre") : "Sair da luta"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
