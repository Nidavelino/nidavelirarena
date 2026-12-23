import { ArrowUp, Crosshair, Pause, Sword, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { hex } from "../colors";
import type { GameSession } from "../session";
import type { Fighter, Phase } from "../sim/types";
import { abilityIcon } from "./icons";

interface FighterSnap {
  name: string;
  color: string;
  hp: number;
  maxHp: number;
  ult: number;
  statuses: { kind: string; label: string; color: string; t: number }[];
}

interface Snap {
  phase: Phase;
  phaseT: number;
  roundTime: number;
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
  cds: number[];
}

function snapFighter(f: Fighter): FighterSnap {
  return {
    name: f.def.name,
    color: hex(f.def.color),
    hp: f.hp,
    maxHp: f.maxHp,
    ult: f.ult,
    statuses: f.statuses.map((s) => ({ kind: s.kind, label: s.label, color: s.color, t: s.t })),
  };
}

function snapshot(s: GameSession): Snap {
  const w = s.world;
  const cast = s.lastCast[1];
  return {
    phase: w.phase,
    phaseT: w.phaseT,
    roundTime: w.roundTime,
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
    cds: [...s.player.cds],
  };
}

function Bar({ f, wins, winsNeeded, flip, testId }: { f: FighterSnap; wins: number; winsNeeded: number; flip: boolean; testId: string }) {
  const pct = Math.max(0, (f.hp / f.maxHp) * 100);
  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-1 ${flip ? "items-end" : "items-start"}`}>
      <div className={`flex w-full items-center gap-2 ${flip ? "flex-row-reverse" : ""}`}>
        <span className="truncate font-display text-base leading-none sm:text-xl" style={{ color: f.color }}>
          {f.name}
        </span>
        <span className="flex gap-1">
          {Array.from({ length: winsNeeded }, (_, i) => (
            <span key={i} className={`size-2.5 rounded-full border border-primary ${i < wins ? "bg-primary" : "bg-transparent"}`} />
          ))}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={`Vida de ${f.name}`}
        aria-valuemin={0}
        aria-valuemax={f.maxHp}
        aria-valuenow={Math.round(f.hp)}
        data-testid={testId}
        className="relative h-5 w-full overflow-hidden rounded-md border-2 border-background/80 bg-background/70 sm:h-6"
      >
        <div className={`absolute inset-y-0 bg-health transition-[width] duration-150 ${flip ? "right-0" : "left-0"} ${pct < 30 ? "bg-destructive" : ""}`} style={{ width: `${pct}%` }} />
        <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-foreground drop-shadow">
          {Math.ceil(f.hp)} / {f.maxHp}
        </span>
      </div>
      <div className="h-1.5 w-3/4 overflow-hidden rounded-full bg-background/70" aria-label={`Ultimate de ${f.name}`}>
        <div className={`h-full bg-ult ${flip ? "ml-auto" : ""} ${f.ult >= 100 ? "animate-pulse" : ""}`} style={{ width: `${f.ult}%` }} />
      </div>
      <div className={`flex min-h-5 flex-wrap gap-1 ${flip ? "justify-end" : ""}`}>
        {f.statuses.map((s) => (
          <span key={s.kind} className="rounded-full bg-background/75 px-1.5 py-0.5 text-[10px] font-bold leading-none" style={{ color: s.color }}>
            {s.label}{s.t < 600 ? ` ${Math.ceil(s.t)}s` : ""}
          </span>
        ))}
      </div>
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
      className={`pointer-events-auto relative flex touch-none items-center justify-center overflow-hidden rounded-full border-2 shadow-lg ${
        isUlt ? "border-primary bg-primary text-primary-foreground" : "border-foreground/40 bg-secondary text-secondary-foreground"
      } ${ready && isUlt ? "ult-ready" : ""}`}
      style={{ width: size, height: size }}
    >
      <Icon style={{ width: size * 0.45, height: size * 0.45 }} aria-hidden />
      {cover > 0 && <span className="absolute inset-0 bg-background/75" style={{ clipPath: `inset(0 0 ${(1 - cover) * 100}% 0)` }} />}
      {cd > 0 && <span className="absolute text-sm font-black text-foreground">{cd >= 1 ? Math.ceil(cd) : cd.toFixed(1)}</span>}
      {isUlt && cd <= 0 && ult < 100 && <span className="absolute text-xs font-black text-foreground">{Math.floor(ult)}%</span>}
      {showKey && <span className="absolute bottom-0.5 rounded-sm bg-background/80 px-1 text-[10px] font-bold leading-tight text-foreground">{index + 1}</span>}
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
      className="pointer-events-auto relative flex size-32 touch-none items-center justify-center rounded-full border-2 border-foreground/30 bg-background/35"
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
      <div ref={knob} className="size-14 rounded-full bg-foreground/70 shadow-lg" />
    </div>
  );
}

function HoldButton({ label, size, className, onChange, children }: { label: string; size: number; className: string; onChange: (held: boolean) => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`pointer-events-auto flex touch-none items-center justify-center rounded-full border-2 shadow-lg active:scale-95 ${className}`}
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
          <HoldButton label="Atacar" size={84} className="border-accent bg-accent text-accent-foreground" onChange={(h) => (session.input.attackHeld = h)}>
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
          <HoldButton label="Pular" size={54} className="border-foreground/40 bg-background/50 text-foreground" onChange={(h) => (session.input.jumpHeld = h)}>
            <ArrowUp className="size-6" aria-hidden />
          </HoldButton>
        </div>
      </div>
    </div>
  );
}

export function Hud({ session, touch, muted, onMute, onRematch, onMenu }: { session: GameSession; touch: boolean; muted: boolean; onMute: () => void; onRematch: () => void; onMenu: () => void }) {
  const [snap, setSnap] = useState(() => snapshot(session));
  useEffect(() => {
    setSnap(snapshot(session));
    const id = window.setInterval(() => setSnap(snapshot(session)), 50);
    return () => window.clearInterval(id);
  }, [session]);

  const won = snap.matchWinner === 0;
  const count = Math.ceil(snap.phaseT);
  const small = "pointer-events-auto flex size-9 items-center justify-center rounded-full border border-foreground/30 bg-background/60 text-foreground";

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      <div className="flex items-start gap-2 px-3 pt-[calc(env(safe-area-inset-top)+0.6rem)] sm:gap-4 sm:px-6">
        <Bar f={snap.p} wins={snap.wins[0]} winsNeeded={snap.winsNeeded} flip={false} testId="hp-player" />
        <div className="flex shrink-0 flex-col items-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Rodada {snap.round}</span>
          <span className="font-display text-3xl leading-none text-foreground drop-shadow sm:text-4xl">{Math.ceil(snap.roundTime)}</span>
        </div>
        <Bar f={snap.e} wins={snap.wins[1]} winsNeeded={snap.winsNeeded} flip testId="hp-enemy" />
      </div>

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
        {snap.enemyCast && <span className="rounded-full bg-background/70 px-2.5 py-1 text-xs font-bold text-accent">{snap.enemyCast}!</span>}
      </div>

      {snap.phase === "countdown" && (
        <div className="absolute inset-x-0 top-[16%] text-center">
          <p key={count} className="pop font-display text-6xl text-primary sm:text-8xl drop-shadow-lg">
            {count > 3 ? `Rodada ${snap.round}` : count}
          </p>
        </div>
      )}
      {snap.phase === "fight" && snap.roundTime > 88.8 && (
        <div className="absolute inset-x-0 top-[16%] text-center">
          <p className="pop font-display text-6xl text-accent sm:text-8xl drop-shadow-lg">Lute!</p>
        </div>
      )}
      {snap.phase === "roundEnd" && (
        <div className="absolute inset-x-0 top-[18%] px-4 text-center">
          <p className="pop font-display text-6xl text-primary drop-shadow-lg sm:text-7xl">{snap.roundWinner === -1 ? "Empate" : "Nocaute!"}</p>
          {snap.roundWinner !== -1 && <p className="mt-1 font-display text-2xl text-foreground drop-shadow">{snap.roundWinner === 0 ? snap.p.name : snap.e.name} vence a rodada</p>}
        </div>
      )}

      {touch ? (
        <TouchControls session={session} snap={snap} />
      ) : (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 pb-12">
          <div className="flex items-end gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <AbilityButton key={i} session={session} index={i} cd={snap.cds[i] ?? 0} ult={snap.p.ult} size={i === 4 ? 72 : 60} showKey />
            ))}
          </div>
          <p className="rounded-full bg-background/60 px-3 py-1 text-xs text-muted-foreground">
            WASD mover · Espaço pular · Clique ou J atacar · Botão direito ou Q/E gira a câmera · T mira · P pausa
          </p>
        </div>
      )}

      {(snap.paused || snap.phase === "matchEnd") && (
        <div className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-background/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-2xl">
            {snap.phase === "matchEnd" ? (
              <>
                <h2 className={`font-display text-6xl ${won ? "text-primary" : "text-destructive"}`}>{won ? "Vitória!" : "Derrota"}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {snap.p.name} {snap.wins[0]} × {snap.wins[1]} {snap.e.name}
                </p>
                <div className="mt-5 flex flex-col gap-2">
                  <button type="button" onClick={onRematch} className="rounded-xl bg-primary px-4 py-3 font-display text-xl text-primary-foreground">
                    Revanche
                  </button>
                  <button type="button" onClick={onMenu} className="rounded-xl bg-secondary px-4 py-3 font-bold text-secondary-foreground">
                    Trocar personagem
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-display text-5xl text-foreground">Pausado</h2>
                <div className="mt-5 flex flex-col gap-2">
                  <button type="button" onClick={() => (session.paused = false)} className="rounded-xl bg-primary px-4 py-3 font-display text-xl text-primary-foreground">
                    Continuar
                  </button>
                  <button type="button" onClick={onMenu} className="rounded-xl bg-secondary px-4 py-3 font-bold text-secondary-foreground">
                    Sair da luta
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
