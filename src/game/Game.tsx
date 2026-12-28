import { useCallback, useEffect, useRef, useState } from "react";
import { availableTowerRewards, createRun, floorMatch, type ArcadeRun } from "./arcade";
import { Music, Sfx, type MusicTrack } from "./audio";
import GameCanvas from "./scene/GameCanvas";
import { BOSSES, CHARACTERS } from "./sim/characters";
import { GameSession, type MatchConfig } from "./session";
import { getSurvivalUnlock, SURVIVAL_TUNING } from "./sim/survival";
import { STORIES } from "../data/survivalStories";
import { ArcadeResult, TowerSelect } from "./ui/Arcade";
import { Hud, type ArcadeHud } from "./ui/Hud";
import { Home } from "./ui/Home";
import { GraphicsGuard } from "./ui/GraphicsGuard";
import { Menu } from "./ui/Menu";
import { SurvivalSelect } from "../components/SurvivalSelect";
import { VersusScreen } from "./scene/VersusScreen";
import { getSurvivalUnlock } from "./sim/survival";
import { setSettings, useSettings } from "./settings";
import { getUnlocks, unlock } from "./unlocks";

const TOUCH_LOOK = 1.7;

function Match() {
  const sfx = useRef<Sfx | null>(null);
  if (!sfx.current) sfx.current = new Sfx();
  const music = useRef<Music | null>(null);
  if (!music.current) music.current = new Music();

  const [config, setConfig] = useState<MatchConfig>({ player: "claire", enemy: "guts", difficulty: "normal" });
  const [session, setSession] = useState<GameSession | null>(null);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<
    | "home"
    | "select"
    | "debug-select"
    | "survival-select"
    | "survival-fighter"
    | "versus"
    | "arcade-select"
    | "tower"
    | "result"
  >("home");
  /** The tower climb in progress, if any. */
  const [run, setRun] = useState<ArcadeRun | null>(null);
  const [reward, setReward] = useState<string | null>(null);
  /** The survival story picked, while its fighter is chosen. */
  const [story, setStory] = useState<string | null>(null);
  const settings = useSettings();
  const muted = !settings.sound;
  const [touch, setTouch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const layer = useRef<HTMLDivElement>(null);
  const lookId = useRef(-1);
  const last = useRef({ x: 0, y: 0 });

  const start = useCallback(
    (cfg: MatchConfig) => {
      sfx.current?.unlock();
      music.current?.unlock();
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

  // Development only: /?arcade=claire,9 opens a tower floor (0 to 9).
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const [player, floor] = (new URLSearchParams(window.location.search).get("arcade") ?? "").split(",");
    if (!player || !(player in CHARACTERS)) return;
    const climb = { ...createRun(player), stage: Math.min(9, Math.max(0, Number(floor) || 0)) };
    setRun(climb);
    start(floorMatch(climb));
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debug shortcut: /?debug=valefor or /?debug=valefor,claire opens the empty arena directly.
  useEffect(() => {
    const [player, enemy] = (new URLSearchParams(window.location.search).get("debug") ?? "").split(",");
    const exists = (id: string) => Object.hasOwn(CHARACTERS, id) || Object.hasOwn(BOSSES, id);
    if (!player || !exists(player)) return;
    start({
      player,
      enemy: enemy && exists(enemy) ? enemy : player === "claire" ? "guts" : "claire",
      difficulty: "normal",
      arena: "debug",
      debug: true,
      roundTime: 999,
      winsNeeded: 99,
    });
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const survivalMatch = (player: string, storyId: string): MatchConfig => ({
    player,
    enemy: player === "claire" ? "guts" : "claire",
    difficulty: "normal",
    tuning: SURVIVAL_TUNING,
    survival: storyId,
    arena: storyId,
    winsNeeded: 1,
    roundTime: 999,
  });

  // Development only: /?survival=fosso-infernal,claire opens a survival story directly.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const [storyId, player] = (new URLSearchParams(window.location.search).get("survival") ?? "").split(",");
    if (!storyId || !STORIES.some((s) => s.id === storyId)) return;
    start(survivalMatch(player && player in CHARACTERS ? player : "claire", storyId));
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onReady = useCallback(() => setReady(true), []);

  useEffect(() => {
    sfx.current?.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    music.current?.setMuted(!settings.music);
    music.current?.setVolume(settings.musicVolume);
    music.current?.setCustomUrl(settings.customMusicUrl);
  }, [settings.music, settings.musicVolume, settings.customMusicUrl]);

  useEffect(() => {
    let track: MusicTrack = "menu";
    if (session) {
      const enemy = config.enemy.toLowerCase();
      if (enemy === "brunj") track = "bossBrunj";
      else if (enemy === "misty") track = "bossMisty";
      else if (enemy === "glando") track = "bossGlando";
      else if (enemy === "lucifer") track = "bossLucifer";
      else track = "battle";
    }
    music.current?.play(track);
  }, [session, config.enemy]);

  // Before every fight the two fighters pose on the versus screen.
  const versus = (cfg: MatchConfig) => {
    sfx.current?.unlock();
    music.current?.unlock();
    setConfig(cfg);
    setSession(null);
    setScreen("versus");
  };

  const leaveArcade = () => {
    setRun(null);
    setSession(null);
    setScreen("home");
  };

  // After a tower fight is won: the next floor, or one unlock reward.
  const arcadeWin = () => {
    const kind = config.arcade?.kind;
    if (kind === "final" || !run) {
      setSession(null);
      setReward(null);
      setScreen("result");
    } else {
      const next = { ...run, stage: run.stage + 1 };
      setRun(next);
      versus(floorMatch(next));
    }
  };

  if (!session) {
    if (screen === "home") {
      return (
        <Home
          onDuel={() => {
            music.current?.unlock();
            setScreen("select");
          }}
          onArcade={() => {
            music.current?.unlock();
            setScreen("arcade-select");
          }}
          onSurvival={() => {
            music.current?.unlock();
            setScreen("survival-select");
          }}
          onDebug={() => {
            music.current?.unlock();
            setScreen("debug-select");
          }}
        />
      );
    }
    if (screen === "survival-select") {
      return (
        <SurvivalSelect
          onPlay={(s) => {
            setStory(s.id);
            setScreen("survival-fighter");
          }}
          onBack={() => setScreen("home")}
        />
      );
    }
    if (screen === "survival-fighter" && story) {
      return (
        <Menu
          mode="survival"
          initial={config}
          onStart={(cfg) => start(survivalMatch(cfg.player, story))}
          onBack={() => setScreen("survival-select")}
        />
      );
    }
    if (screen === "debug-select") {
      return (
        <Menu
          mode="debug"
          initial={config}
          onStart={(cfg) => versus({ ...cfg, arena: "debug", debug: true, roundTime: 999, winsNeeded: 99 })}
          onBack={() => setScreen("home")}
        />
      );
    }
    if (screen === "versus") return <VersusScreen config={config} onDone={() => start(config)} />;
    if (screen === "arcade-select") {
      return (
        <Menu
          mode="arcade"
          initial={config}
          onStart={(cfg) => {
            setConfig(cfg);
            setScreen("tower");
          }}
          onBack={() => setScreen("home")}
        />
      );
    }
    if (screen === "tower") {
      return (
        <TowerSelect
          onPick={() => {
            const climb = createRun(config.player);
            setRun(climb);
            versus(floorMatch(climb));
          }}
          onBack={() => setScreen("arcade-select")}
        />
      );
    }
    if (screen === "result")
      return (
        <ArcadeResult
          reward={reward}
          choices={availableTowerRewards(getUnlocks())}
          onPick={(id) => {
            if (reward !== null || !availableTowerRewards(getUnlocks()).includes(id)) return;
            unlock(id);
            setReward(id);
          }}
          onDone={leaveArcade}
        />
      );
    return <Menu initial={config} onStart={versus} onBack={() => setScreen("home")} />;
  }
  const leaveSurvival = () => {
    setSession(null);
    setScreen("survival-select");
  };
  const survivalUnlock = config.survival ? getSurvivalUnlock(session.world) : null;
  const hasRewardLeft = availableTowerRewards(getUnlocks()).length > 0;
  const handleSurvivalWin = () => {
    if (survivalUnlock && hasRewardLeft) {
      setSession(null);
      setReward(null);
      setScreen("result");
      return;
    }
    leaveSurvival();
  };
  const arcade: ArcadeHud | undefined = config.survival
    ? {
        short: "Survival",
        winTitle: survivalUnlock ? "Missão Concluída" : "Vitória Alcançada",
        winLabel: survivalUnlock && hasRewardLeft ? "Desbloquear personagem" : "Continuar",
        onWin: handleSurvivalWin,
        onRetry: () => start(config),
        onQuit: leaveSurvival,
        quitLabel: "Sair do Survival",
      }
    : config.arcade
      ? {
          short: config.arcade.short,
          winTitle: kind === "final" ? "Torre conquistada" : "Vitória alcançada",
          winLabel: kind === "floor" ? "Próxima luta" : "Continuar",
          onWin: arcadeWin,
          onRetry: () => versus(config),
          onQuit: leaveArcade,
        }
      : undefined;
  const input = session.input;

  return (
    <div
      data-scene-ready={ready ? "" : undefined}
      className="fixed inset-0 touch-none select-none overflow-hidden bg-background"
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        music.current?.unlock();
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
          setScreen(config.debug ? "debug-select" : "select");
        }}
        {...(arcade ? { arcade } : {})}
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
