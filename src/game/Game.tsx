import { useCallback, useEffect, useRef, useState } from "react";
import { availableTowerRewards, createRun, floorMatch, type ArcadeRun } from "./arcade";
import { Music, Sfx, type MusicTrack } from "./audio";
import GameCanvas from "./scene/GameCanvas";
import { BOSSES, CHARACTERS } from "./sim/characters";
import { GameSession, type MatchConfig, type OnlineMatchConfig } from "./session";
import { leaveOnlineRoom, submitOnlineMatchResult } from "./online";
import { getSurvivalUnlock, SURVIVAL_TUNING } from "./sim/survival";
import { STORIES } from "../data/survivalStories";
import { ArcadeResult, TowerSelect } from "./ui/Arcade";
import { Hud, type ArcadeHud } from "./ui/Hud";
import { Home } from "./ui/Home";
import { GraphicsGuard } from "./ui/GraphicsGuard";
import { Menu } from "./ui/Menu";
import { SurvivalSelect } from "../components/SurvivalSelect";
import { VersusScreen } from "./scene/VersusScreen";
import { setSettings, useSettings } from "./settings";
import { getUnlocks, unlock } from "./unlocks";
import { claimMatchGold, claimTowerCharacter, restoreAccount, useAccount } from "./account";
import { Tavern } from "./ui/Tavern";

const TOUCH_LOOK = 1.7;
const GEADA_MUSIC_VIDEO = "xX7V3ReOI8c";

function GeadaMissionMusic({ session }: { session: GameSession }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [muted, setMuted] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setFinished(false);
    let frame = 0;
    const watchMission = () => {
      if (session.world.survival?.done || session.world.phase === "matchEnd") {
        setFinished(true);
        return;
      }
      frame = requestAnimationFrame(watchMission);
    };
    frame = requestAnimationFrame(watchMission);
    return () => cancelAnimationFrame(frame);
  }, [session]);

  if (finished) return null;

  const sendCommand = (func: "mute" | "unMute" | "playVideo") => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "https://www.youtube.com",
    );
  };

  return (
    <>
      <iframe
        ref={iframeRef}
        title="Música da Operação Geada Vermelha"
        src={`https://www.youtube.com/embed/${GEADA_MUSIC_VIDEO}?autoplay=1&loop=1&playlist=${GEADA_MUSIC_VIDEO}&enablejsapi=1`}
        allow="autoplay; encrypted-media"
        tabIndex={-1}
        aria-hidden="true"
        style={{ position: "absolute", width: 1, height: 1, opacity: 0, pointerEvents: "none", border: 0 }}
      />
      <button
        type="button"
        aria-label={muted ? "Ativar música da Operação Geada Vermelha" : "Silenciar música da Operação Geada Vermelha"}
        onPointerDown={(event) => event.stopPropagation()}
        onPointerUp={(event) => event.stopPropagation()}
        onClick={() => {
          const nextMuted = !muted;
          setMuted(nextMuted);
          sendCommand(nextMuted ? "mute" : "unMute");
          sendCommand("playVideo");
        }}
        className="pointer-events-auto absolute bottom-4 right-4 z-40 border border-white/20 bg-black/75 px-3 py-2 text-xs uppercase tracking-wider text-white shadow-lg backdrop-blur-sm"
      >
        {muted ? "♫ Ativar música" : "♫ Música ligada"}
      </button>
    </>
  );
}

function Match() {
  const sfx = useRef<Sfx | null>(null);
  if (!sfx.current) sfx.current = new Sfx();
  const music = useRef<Music | null>(null);
  if (!music.current) music.current = new Music();
  const lastFightTrack = useRef<MusicTrack>("battle");

  const [config, setConfig] = useState<MatchConfig>({ player: "claire", enemy: "guts", difficulty: "normal" });
  const [session, setSession] = useState<GameSession | null>(null);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<
    | "home"
    | "select"
    | "debug-select"
    | "survival-select"
    | "survival-fighter"
    | "ruptura-select"
    | "ruptura-select"
    | "training-select"
    | "versus"
    | "arcade-select"
    | "tower"
    | "result"
    | "tavern"
  >("home");
  const previousScreen = useRef(screen);
  useEffect(() => {
    if (previousScreen.current === screen) return;
    previousScreen.current = screen;
    window.dispatchEvent(new CustomEvent("arena-page-loading"));
  }, [screen]);
  /** The tower climb in progress, if any. */
  const [run, setRun] = useState<ArcadeRun | null>(null);
  const [reward, setReward] = useState<string | null>(null);
  /** The survival story picked, while its fighter is chosen. */
  const [story, setStory] = useState<string | null>(null);
  const settings = useSettings();
  const account = useAccount();
  const towerRunId = useRef("");
  const rewardedSessions = useRef(new WeakSet<GameSession>());
  const onlineSessionRef = useRef<GameSession | null>(null);
  const pendingOnlinePackets = useRef<unknown[]>([]);
  const muted = !settings.sound;
  const [touch, setTouch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const layer = useRef<HTMLDivElement>(null);
  const lookId = useRef(-1);
  const last = useRef({ x: 0, y: 0 });

  useEffect(() => {
    void restoreAccount();
  }, []);

  useEffect(() => {
    type StartDetail = {
      matchId: string; seed: number; roomCode: string; hostUserId: string; guestUserId: string;
      hostFighterId: string; guestFighterId: string;
      peer: { send: (packet: unknown) => boolean; close: () => void };
    };
    const onPacket = (event: Event) => {
      const packet = (event as CustomEvent<unknown>).detail;
      if (onlineSessionRef.current) onlineSessionRef.current.receiveOnlinePacket(packet);
      else if (pendingOnlinePackets.current.length < 300) pendingOnlinePackets.current.push(packet);
    };
    const onStart = (event: Event) => {
      const detail = (event as CustomEvent<StartDetail>).detail;
      if (!detail || !detail.matchId || !detail.peer || !Number.isSafeInteger(detail.seed)) return;
      const role = account.user?.id === detail.hostUserId ? "host" : account.user?.id === detail.guestUserId ? "guest" : null;
      if (!role) return;
      const online: OnlineMatchConfig = {
        role, seed: detail.seed, matchId: detail.matchId, roomCode: detail.roomCode,
        hostUserId: detail.hostUserId, guestUserId: detail.guestUserId,
        send: (packet) => detail.peer.send(packet), close: () => detail.peer.close(),
      };
      const cfg: MatchConfig = {
        player: detail.hostFighterId, enemy: detail.guestFighterId,
        difficulty: "normal", winsNeeded: 2, roundTime: 90, seed: detail.seed, online,
      };
      sfx.current?.unlock();
      music.current?.unlock();
      const next = new GameSession(cfg, sfx.current ?? new Sfx(), touch);
      onlineSessionRef.current = next;
      setConfig(cfg);
      setSession(next);
      for (const packet of pendingOnlinePackets.current.splice(0)) next.receiveOnlinePacket(packet);
    };
    window.addEventListener("arena-online-packet", onPacket);
    window.addEventListener("arena-online-start", onStart);
    return () => {
      window.removeEventListener("arena-online-packet", onPacket);
      window.removeEventListener("arena-online-start", onStart);
    };
  }, [account.user?.id, touch]);

  useEffect(() => {
    if (!session?.config.online) return;
    onlineSessionRef.current = session;
    return () => {
      if (onlineSessionRef.current === session) onlineSessionRef.current = null;
      session.config.online?.close();
      void leaveOnlineRoom().catch((error) => console.error("Falha ao sair da sala online:", error));
    };
  }, [session]);

  const start = useCallback(
    (cfg: MatchConfig) => {
      sfx.current?.unlock();
      music.current?.unlock();
      // Apply the player's tavern loadout to every local match unless the
      // caller explicitly selected a skin (for example, Survival Select).
      const equippedSkin = account.loadouts[cfg.player];
      const matchConfig: MatchConfig = cfg.playerSkin
        ? cfg
        : equippedSkin && equippedSkin !== "default"
          ? { ...cfg, playerSkin: equippedSkin }
          : cfg;
      setConfig(matchConfig);
      setSession(new GameSession(matchConfig, sfx.current ?? new Sfx(), touch));
    },
    [touch, account.loadouts],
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

  // A completed match awards account gold once. The server-side RPC records
  // the source id so retries cannot credit the same result twice.
  useEffect(() => {
    if (!session || rewardedSessions.current.has(session)) return;
    let frame = 0;
    let claimed = false;
    const watchResult = () => {
      if (session.world.phase === "matchEnd" && !claimed) {
        claimed = true;
        rewardedSessions.current.add(session);
        const won = session.world.matchWinner === session.player.team;
        const waveReached = Math.min(5, (session.world.survival?.wave ?? 0) + 1);
        const survivalWaveRewards = [5, 10, 20, 40, 80];
        const survivalReward = survivalWaveRewards.slice(0, waveReached).reduce((sum, value) => sum + value, 0);
        const arcadeStage = run?.stage ?? 0;
        const arcadeFloorRewards = [6, 8, 10, 12, 16, 18];
        const arcadeBossRewards: Record<string, number> = { glando: 25, brunj: 25, misty: 25, lucifer: 50 };
        const arcadeReward = arcadeStage < arcadeFloorRewards.length
          ? arcadeFloorRewards[arcadeStage] ?? 0
          : arcadeBossRewards[config.enemy] ?? 0;
        const amount = config.survival
          ? survivalReward
          : config.arcade
            ? arcadeReward
            : won ? 30 : 10;
        const sourceId = typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : "match-" + Date.now() + "-" + Math.random().toString(36).slice(2);
        if (session.config.online) {
          const online = session.config.online;
          const winnerUserId = session.world.matchWinner === 0 ? online.hostUserId : online.guestUserId;
          void submitOnlineMatchResult(online.matchId, winnerUserId).catch((error) => {
            console.error("Falha ao confirmar resultado online:", error);
          });
        } else {
          void claimMatchGold(sourceId, amount, won);
        }
      }
      if (!claimed) frame = requestAnimationFrame(watchResult);
    };
    frame = requestAnimationFrame(watchResult);
    return () => cancelAnimationFrame(frame);
  }, [session, account.user?.id, config.arcade?.kind, config.survival, run?.stage]);

  // Pause when the tab is hidden.
  useEffect(() => {
    const onHide = () => {
      if (document.hidden && session && !session.config.online && session.world.phase !== "matchEnd") session.paused = true;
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
    if (!import.meta.env.DEV) return;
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

  const survivalMatch = (player: string, storyId: string, playerSkin?: string): MatchConfig => ({
    player,
    enemy: player === "claire" ? "guts" : "claire",
    difficulty: "normal",
    tuning: SURVIVAL_TUNING,
    survival: storyId,
    arena: storyId,
    ...(playerSkin ? { playerSkin } : {}),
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
    if (session && config.survival === "operacao-geada-vermelha") {
      // The mission's dedicated player owns the soundtrack; avoid overlapping
      // the standard battle track from the shared Music instance.
      music.current?.stop();
      return;
    }
    let track: MusicTrack = "menu";
    if (session) {
      if (config.training || config.debug) {
        track = "trainingDebug";
      } else if (config.survival === "campanario-das-corujas") {
        music.current?.play("campanario");
        return;
      } else {
        const enemy = config.enemy.toLowerCase();
        if (enemy === "brunj") track = "bossBrunj";
        else if (enemy === "misty") track = "bossMisty";
        else if (enemy === "glando") track = "bossGlando";
        else if (enemy === "lucifer") track = "bossLucifer";
        else if (enemy === "rasga-mortalha") track = "bossRasgaMortalha";
        else if (enemy === "baba-yaga") track = "bossBabaYaga";
        else track = (["battleAlt", "risingFightSpirit", "bossBrunj", "bossMisty", "bossGlando", "bossLucifer", "bossRasgaMortalha", "bossBabaYaga", "campanario", "geada"] as MusicTrack[]).includes(account.equippedMusic as MusicTrack) ? account.equippedMusic as MusicTrack : "battle";
      }
    }
    lastFightTrack.current = track;
    music.current?.play(track);
  }, [session, config.enemy, config.survival, config.training, config.debug, account.equippedMusic]);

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
      versus({ ...floorMatch(next), ...(config.playerSkin ? { playerSkin: config.playerSkin } : {}) });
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
          onRuptura={() => {
            music.current?.unlock();
            setScreen("ruptura-select");
          }}
          onRuptura={() => {
            music.current?.unlock();
            setScreen("ruptura-select");
          }}
          onTraining={() => {
            music.current?.unlock();
            setScreen("training-select");
          }}
          onDebug={() => {
            music.current?.unlock();
            setScreen("debug-select");
          }}
          onTavern={() => {
            music.current?.unlock();
            setScreen("tavern");
          }}
        />
      );
    }
    if (screen === "tavern") return <Tavern onBack={() => setScreen("home")} />;
    if (screen === "ruptura-select") {
      return (
        <Menu
          mode="ruptura"
          initial={config}
          onStart={(cfg) => start({ ...cfg, enemy: "guts", arena: "ruptura", ruptura: true, roundTime: 999999, winsNeeded: 1 })}
          onBack={() => setScreen("home")}
        />
      );
    }
    if (screen === "ruptura-select") {
      return (
        <Menu
          mode="ruptura"
          initial={config}
          onStart={(cfg) => start({ ...cfg, enemy: "guts", arena: "ruptura", ruptura: true, roundTime: 999999, winsNeeded: 1 })}
          onBack={() => setScreen("home")}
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
          onStart={(cfg) => start(survivalMatch(cfg.player, story, cfg.playerSkin))}
          onBack={() => setScreen("survival-select")}
        />
      );
    }
    if (screen === "training-select") {
      return (
        <Menu
          mode="training"
          initial={config}
          onStart={(cfg) => start({
            ...cfg,
            enemy: "training-dummy",
            arena: "campo-treino",
            training: true,
            roundTime: 999,
            winsNeeded: 99,
          })}
          onBack={() => setScreen("home")}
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
            towerRunId.current = typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : "tower-" + Date.now() + "-" + Math.random().toString(36).slice(2);
            setRun(climb);
            versus({ ...floorMatch(climb), ...(config.playerSkin ? { playerSkin: config.playerSkin } : {}) });
          }}
          onBack={() => setScreen("arcade-select")}
        />
      );
    }
    if (screen === "result")
      return (
        <ArcadeResult
          reward={reward}
          choices={availableTowerRewards([
            ...getUnlocks(),
            ...account.inventory.filter((item) => item.startsWith("character:")).map((item) => item.slice("character:".length)),
          ])}
          onPick={(id) => {
            const known = [
              ...getUnlocks(),
              ...account.inventory.filter((item) => item.startsWith("character:")).map((item) => item.slice("character:".length)),
            ];
            if (reward !== null || !availableTowerRewards(known).includes(id)) return;
            unlock(id);
            void claimTowerCharacter(id, towerRunId.current || "tower-" + Date.now());
            setReward(id);
          }}
          onDone={leaveArcade}
        />
      );
    return <Menu initial={config} onStart={versus} onBack={() => setScreen("home")} />;
  }
  const kind = config.arcade?.kind;
  const leaveSurvival = () => {
    setSession(null);
    setScreen("survival-select");
  };
  const handleSurvivalWin = () => {
    const firstUnlock = config.survival ? getSurvivalUnlock(session.world) : null;
    const hasRewardLeft = availableTowerRewards(getUnlocks()).length > 0;
    if (firstUnlock && hasRewardLeft) {
      setSession(null);
      setReward(null);
      setScreen("result");
      return;
    }
    leaveSurvival();
  };
  const arcade: ArcadeHud | undefined = config.ruptura
    ? {
        short: "RUPTURA",
        winTitle: "Expedição encerrada",
        winLabel: "Continuar",
        onWin: () => { setSession(null); setScreen("home"); },
        onRetry: () => start(config),
        onQuit: () => { setSession(null); setScreen("home"); },
        quitLabel: "Sair da Ruptura",
      }
    : config.survival
    ? {
        short: "Survival",
        winTitle: "História concluída",
        winLabel: "Continuar",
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
          onLoss: () => music.current?.resume(lastFightTrack.current),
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
      {config.survival === "operacao-geada-vermelha" && <GeadaMissionMusic session={session} />}
      <div ref={layer} className="pointer-events-none absolute inset-0 overflow-hidden" />
      <Hud
        session={session}
        touch={touch}
        muted={muted}
        onMute={() => setSettings({ sound: muted })}
        onRematch={() => (config.online ? (setSession(null), setScreen("home")) : config.training ? start(config) : versus(config))}
        onMenu={() => {
          setSession(null);
          setScreen(config.online ? "home" : config.ruptura ? "ruptura-select" : config.training ? "training-select" : config.debug ? "debug-select" : "select");
        }}
        {...(arcade ? { arcade } : {})}
        goldReward={() => {
          const waveReached = Math.min(5, (session.world.survival?.wave ?? 0) + 1);
          const survivalReward = [5, 10, 20, 40, 80].slice(0, waveReached).reduce((sum, value) => sum + value, 0);
          const arcadeStage = run?.stage ?? 0;
          const arcadeReward = arcadeStage < 6
            ? [6, 8, 10, 12, 16, 18][arcadeStage] ?? 0
            : ({ glando: 25, brunj: 25, misty: 25, lucifer: 50 } as Record<string, number>)[config.enemy] ?? 0;
          return config.survival ? survivalReward : config.arcade ? arcadeReward : 0;
        }}
      />
      {!ready && (
        <div className="menu-sky absolute inset-0 z-50 flex items-center justify-center px-8">
          <div className="w-full max-w-xs text-center">
            <p className="mb-4 font-display text-sm uppercase tracking-[0.3em] text-primary">Preparando a arena</p>
            <div className="h-1.5 overflow-hidden border border-primary/40 bg-black/70" role="progressbar" aria-label="Carregando partida">
              <div className="h-full w-1/3 bg-primary shadow-[0_0_14px_hsl(var(--primary))] animate-[arena-load_1.1s_ease-in-out_infinite]" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NavigationLoading() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let timer: number | undefined;
    const show = () => {
      setVisible(true);
      if (timer !== undefined) window.clearTimeout(timer);
      timer = window.setTimeout(() => setVisible(false), 520);
    };
    window.addEventListener("arena-page-loading", show);
    return () => {
      window.removeEventListener("arena-page-loading", show);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);
  if (!visible) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[100] px-0" aria-live="polite" aria-label="Abrindo página">
      <div className="h-1 w-full overflow-hidden bg-black/50">
        <div className="h-full w-1/3 bg-primary shadow-[0_0_12px_hsl(var(--primary))] animate-[arena-load_520ms_ease-in-out_infinite]" />
      </div>
    </div>
  );
}

export function Game() {
  return (
    <>
      <GraphicsGuard>
        <Match />
      </GraphicsGuard>
      <NavigationLoading />
      <style>{`@keyframes arena-load { 0% { transform: translateX(-110%); } 100% { transform: translateX(330%); } }`}</style>
    </>
  );
}
