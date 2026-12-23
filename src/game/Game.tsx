import { useCallback, useEffect, useRef, useState } from "react";
import { Sfx } from "./audio";
import GameCanvas from "./scene/GameCanvas";
import { CHARACTERS } from "./sim/characters";
import { GameSession, type MatchConfig } from "./session";
import { Hud } from "./ui/Hud";
import { Home } from "./ui/Home";
import { GraphicsGuard } from "./ui/GraphicsGuard";
import { Menu } from "./ui/Menu";
import { VersusScreen } from "./scene/VersusScreen";
import { setSettings, useSettings } from "./settings";

const TOUCH_LOOK = 1.7;

function Match() {
  const sfx = useRef<Sfx | null>(null);
  if (!sfx.current) sfx.current = new Sfx();
  const [config, setConfig] = useState<MatchConfig>({ player: "claire", enemy: "guts", difficulty: "normal" });
  const [session, setSession] = useState<GameSession | null>(null);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<"home" | "select" | "versus">("home");
  const settings = useSettings();
  const muted = !settings.sound;
  const [touch, setTouch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const layer = useRef<HTMLDivElement>(null);
  const lookId = useRef(-1);
  const last = useRef({ x: 0, y: 0 });

  const start = useCallback(
    (cfg: MatchConfig) => {
      sfx.current?.unlock();
      setConfig(cfg);
      setSession(new GameSession(cfg, sfx.current ?? new Sfx(), touch));
    },
    [touch],
  );

  useEffect(() => {
    if (!session) {
      setReady(false);
      return;
    }
    const detach = session.input.attach();
    if (import.meta.env.DEV) (window as unknown as { __game?: GameSession }).__game = session;
    return detach;
  }, [session]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && session && session.world.phase !== "matchEnd") session.paused = true;
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [session]);

  // Deep link: /?luta=guts,claire,dificil starts a match directly.
  useEffect(() => {
    const [player, enemy, difficulty] = (new URLSearchParams(window.location.search).get("luta") ?? "").split(",");
    if (!player || !(player in CHARACTERS)) return;
    start({
      player,
      enemy: enemy && enemy in CHARACTERS ? enemy : player === "claire" ? "guts" : "claire",
      difficulty: difficulty === "facil" || difficulty === "dificil" ? difficulty : "normal",
    });
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    sfx.current?.setMuted(muted);
  }, [muted]);

  // Before every fight the two fighters pose on the versus screen.
  const versus = (cfg: MatchConfig) => {
    sfx.current?.unlock();
    setConfig(cfg);
    setSession(null);
    setScreen("versus");
  };

  if (!session) {
    if (screen === "home") return <Home onDuel={() => setScreen("select")} />;
    if (screen === "versus") return <VersusScreen config={config} onDone={() => start(config)} />;
    return <Menu initial={config} onStart={versus} onBack={() => setScreen("home")} />;
  }
  const input = session.input;

  return (
    <div
      data-scene-ready={ready ? "" : undefined}
      className="fixed inset-0 touch-none select-none overflow-hidden bg-background"
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.pointerType === "touch") {
          if (!touch) setTouch(true);
          if (lookId.current === -1) {
            lookId.current = e.pointerId;
            last.current = { x: e.clientX, y: e.clientY };
          }
        } else if (e.button === 0) input.attackHeld = true;
      }}
      onPointerMove={(e) => {
        if (e.pointerType === "touch") {
          if (e.pointerId !== lookId.current) return;
          input.look((e.clientX - last.current.x) * TOUCH_LOOK, (e.clientY - last.current.y) * TOUCH_LOOK);
          last.current = { x: e.clientX, y: e.clientY };
        } else if (e.buttons & 6) input.look(e.movementX, e.movementY);
      }}
      onPointerUp={(e) => {
        if (e.pointerId === lookId.current) lookId.current = -1;
        if (e.pointerType !== "touch" && e.button === 0) input.attackHeld = false;
      }}
      onPointerCancel={(e) => {
        if (e.pointerId === lookId.current) lookId.current = -1;
        input.attackHeld = false;
      }}
    >
      <GameCanvas session={session} layer={layer} touch={touch} onReady={onReady} />
      <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden" />
      <Hud
        session={session}
        touch={touch}
        muted={muted}
        onMute={() => setSettings({ sound: muted })}
        onRematch={() => versus(config)}
        onMenu={() => {
          setSession(null);
          setScreen("select");
        }}
      />
      {!ready && (
        <div className="menu-sky absolute inset-0 flex items-center justify-center">
          <p className="animate-pulse font-display text-lg uppercase tracking-[0.3em] text-primary">Carregando</p>
        </div>
      )}
    </div>
  );
}

export function Game() {
  return (
    <GraphicsGuard>
      <Match />
    </GraphicsGuard>
  );
}
