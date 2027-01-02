import { ArrowLeft, ChevronsRight, Shield } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { canSelect, selectionRoster, type RosterEntry } from "../roster";
import type { MatchConfig } from "../session";
import type { Difficulty } from "../sim/ai";
import { getCharacter } from "../sim/characters";
import { createWorld, defenseOf } from "../sim/world";
import { abilityIcon } from "./icons";
import { CharacterPreview, usePortrait } from "../scene/CharacterPreview";
import { useUnlocks } from "../unlocks";
import { equipTavernArena, useAccount } from "../account";
import { TAVERN_ITEMS } from "../tavernCatalog";

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: "facil", label: "Fácil" },
  { id: "normal", label: "Normal" },
  { id: "dificil", label: "Difícil" },
];

function FighterPortrait({ id, name, size, skinId }: { id: string; name: string; size: number; skinId?: string | undefined }) {
  const src = usePortrait(id, 160, skinId);
  return (
    <span
      className="relative block shrink-0 overflow-hidden border border-white/10 bg-black/70"
      style={{ width: size, height: size }}
    >
      {src ? (
        <img src={src} alt={`Retrato frontal de ${name}`} className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center font-display text-xl text-primary">
          {name.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

/** True on screens wide enough for the two fighters to stand on each side of the roster. */
function useWide(): boolean {
  const [wide, setWide] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const on = () => setWide(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

function NamePlate({ id, align }: { id: string; align: "left" | "right" }) {
  const def = getCharacter(id);
  return (
    <div className={align === "right" ? "text-right" : "text-left"}>
      <h2 className="title-ink truncate font-display text-3xl leading-none text-foreground sm:text-4xl">{def.name}</h2>
      <p className="mt-1 truncate text-sm italic text-muted-foreground">{def.title}</p>
    </div>
  );
}

/** Character select: you on the left, the roster in the middle, your rival on the right. In arcade there is no rival to pick. */
export function Menu({
  initial,
  onStart,
  onBack,
  mode = "duel",
}: {
  initial: MatchConfig;
  onStart: (cfg: MatchConfig) => void;
  onBack: () => void;
  mode?: "duel" | "arcade" | "debug" | "survival" | "ruptura" | "training";
}) {
  const localUnlocks = useUnlocks();
  const account = useAccount();
  const accountUnlocks = account.inventory.filter((item) => item.startsWith("character:")).map((item) => item.slice("character:".length));
  const unlocked = account.user ? accountUnlocks : localUnlocks;
  const roster = selectionRoster(mode === "debug");
  const open = (r: RosterEntry) => canSelect(r, mode === "debug", unlocked);
  const playable = roster.filter(open);
  const valid = (id: string, not?: string) =>
    playable.some((r) => r.id === id) && id !== not ? id : (playable.find((r) => r.id !== not)?.id ?? id);
  const survival = mode === "survival";
  const ruptura = mode === "ruptura";
  const training = mode === "training";
  const arcade = mode === "arcade" || survival || ruptura || training;
  const [cue, setCue] = useState(0);
  const [previewAbility, setPreviewAbility] = useState<number | undefined>(undefined);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [player, setPlayer] = useState(() => valid(initial.player));
  const [enemy, setEnemy] = useState(() => valid(initial.enemy, valid(initial.player)));
  const [picking, setPicking] = useState<"p1" | "p2">("p1");
  const [difficulty, setDifficulty] = useState<Difficulty>(initial.difficulty);
  const [arena, setArena] = useState(initial.arena ?? account.selectedArena ?? "aurin");
  const [playerSkin, setPlayerSkin] = useState<string | undefined>(() => initial.playerSkin ?? account.loadouts[valid(initial.player)]);
  const [enemySkin, setEnemySkin] = useState<string | undefined>(() => initial.enemySkin ?? account.loadouts[valid(initial.enemy, valid(initial.player))]);
  const playerSkins = TAVERN_ITEMS.filter((item) => item.category === "skins" && item.characterId === player);
  const enemySkins = TAVERN_ITEMS.filter((item) => item.category === "skins" && item.characterId === enemy);
  const arenaOptions = TAVERN_ITEMS.filter((item) => item.category === "arenas" && (item.price === 0 || account.inventory.includes(item.id))).map((item) => ({ id: item.targetId, name: item.name }));
  const selectedArena = arenaOptions.some((item) => item.id === arena) ? arena : (account.selectedArena || "aurin");
  useEffect(() => {
    if (!initial.arena && account.selectedArena) setArena(account.selectedArena);
  }, [account.selectedArena, initial.arena]);
  const wide = useWide();
  const def = getCharacter(player);

  // The defense as the fighter starts a match with it.
  const defense = useMemo(() => {
    const f = createWorld({ p1: def, p2: def }).fighters[0];
    return f ? defenseOf(f) : undefined;
  }, [def]);
  const enemyEntry = roster.find((r) => r.id === enemy);

  const activeAbility = previewAbility !== undefined ? def.abilities[previewAbility] : undefined;

  const pick = (id: string) => {
    if (picking === "p1") {
      setPlayer(id);
      setPlayerSkin(account.loadouts[id]);
      setPreviewAbility(undefined);
      setCue((n) => n + 1);
      if (enemy === id) {
        const nextEnemy = playable.find((o) => o.id !== id)?.id ?? id;
        setEnemy(nextEnemy);
        setEnemySkin(account.loadouts[nextEnemy]);
      }
    } else {
      setEnemy(id);
      setEnemySkin(account.loadouts[id]);
      if (player === id) {
        const nextPlayer = playable.find((o) => o.id !== id)?.id ?? id;
        setPlayer(nextPlayer);
        setPlayerSkin(account.loadouts[nextPlayer]);
      }
    }
  };

  const triggerAbility = (index: number) => {
    setPreviewAbility(index);
    setCue((n) => n + 1);
    setPaused(false);
  };

  const tab = (side: "p1" | "p2", label: string) => (
    <button
      type="button"
      aria-pressed={picking === side}
      onClick={() => setPicking(side)}
      className={`flex-1 border-b px-2 py-2 font-display text-xs uppercase tracking-[0.2em] ${
        picking === side
          ? side === "p1"
            ? "border-primary text-primary"
            : "border-ember text-ember"
          : "border-border text-muted-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="menu-sky fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6">
        <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm">
            <ArrowLeft className="size-4" aria-hidden />
            Modos
          </button>
          <h1 className="truncate text-center font-display text-lg uppercase tracking-[0.3em] text-muted-foreground sm:text-xl">
            {training ? "Treinamento" : survival ? "Survival" : ruptura ? "Ruptura" : arcade ? "Arcade" : "Escolha de lutador"}
          </h1>
          <span className="w-20" aria-hidden />
        </header>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-start">
          {/* You. */}
          <section aria-label="Seu lutador" className="order-2 flex min-w-0 flex-col gap-3 lg:order-1">
            <CharacterPreview
              id={player}
              cue={cue}
              paused={paused}
              abilityIndex={previewAbility}
              skinId={playerSkin}
              caption={activeAbility ? activeAbility.name.toUpperCase() : undefined}
            />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
              <NamePlate id={player} align="left" />
              <span className="font-display text-xs uppercase tracking-widest text-muted-foreground">
                {def.maxHp} de vida
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="preview-control"
                onClick={() => {
                  setCue((n) => n + 1);
                  setPaused(false);
                }}
              >
                Demonstrar poder
              </button>
              <button type="button" className="preview-control" onClick={() => setPaused((p) => !p)}>
                {paused ? "Retomar animação" : "Pausar animação"}
              </button>
            </div>
            <ul className="panel flex flex-col divide-y divide-border">
              {def.abilities.map((a, i) => {
                const Icon = abilityIcon(a.icon);
                const selected = previewAbility === i;
                return (
                  <li key={a.id}>
                    <button
                      type="button"
                      onClick={() => triggerAbility(i)}
                      aria-pressed={selected}
                      className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-3 p-2.5 text-left transition ${
                        selected ? "bg-primary/15" : "hover:bg-primary/5"
                      }`}
                    >
                      <span
                        className={`relative flex size-9 items-center justify-center border ${
                          i === 4 || selected ? "border-primary text-primary" : "border-border text-foreground"
                        }`}
                      >
                        <Icon className="size-4" aria-hidden />
                        <span className="absolute -left-1.5 -top-1.5 flex size-4 items-center justify-center bg-background font-display text-[10px] text-muted-foreground">
                          {i + 1}
                        </span>
                      </span>
                      <div className="min-w-0">
                        <p
                          className={`font-display text-sm tracking-wide ${i === 4 || selected ? "text-primary" : "text-foreground"}`}
                        >
                          {a.name}{" "}
                          {i < 4 && <span className="font-sans text-xs text-muted-foreground">· {a.cooldown}s</span>}
                        </p>
                        <p className="text-xs leading-snug text-muted-foreground">{a.description}</p>
                      </div>
                    </button>
                  </li>
                );
              })}
              {defense && (
                <li className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 p-2.5" data-testid="defense-info">
                  <span className="flex size-9 items-center justify-center border border-border text-foreground">
                    {defense.kind === "block" ? (
                      <Shield className="size-4" aria-hidden />
                    ) : (
                      <ChevronsRight className="size-4" aria-hidden />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-sm tracking-wide text-foreground">
                      {defense.name}{" "}
                      <span className="font-sans text-xs text-muted-foreground">
                        ·{" "}
                        {defense.kind === "block"
                          ? "bloqueio"
                          : defense.kind === "dodge"
                            ? "esquiva"
                            : "bloqueio e esquiva"}
                      </span>
                    </p>
                    <p className="text-xs leading-snug text-muted-foreground">{defense.description}</p>
                  </div>
                </li>
              )}
            </ul>
          </section>

          {/* The roster. */}
          <section
            aria-label="Lutadores"
            className="order-1 mx-auto flex w-full max-w-md flex-col gap-3 lg:order-2 lg:w-44"
          >
            {arcade ? (
              <p className="border-b border-primary px-2 py-2 text-center font-display text-xs uppercase tracking-[0.2em] text-primary">
                Seu lutador
              </p>
            ) : (
              <div className="flex">
                {tab("p1", "Você")}
                {tab("p2", "Rival")}
              </div>
            )}
            <div className="grid grid-cols-5 gap-2 lg:grid-cols-2">
              {roster.map((r) => {
                const p1 = r.id === player;
                const p2 = !arcade && r.id === enemy;
                const can = open(r);
                const secret = r.locked === true && !can;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={!can}
                    aria-pressed={picking === "p1" ? p1 : p2}
                    aria-label={secret ? "Lutador bloqueado" : can ? r.name : `${r.name} (em breve)`}
                    title={secret ? "Bloqueado" : r.name}
                    data-p1={p1}
                    data-p2={p2}
                    onClick={() => pick(r.id)}
                    className={`portrait flex aspect-square items-center justify-center ${can ? "" : "opacity-50"}`}
                  >
                    {secret ? (
                      <span className="font-display text-2xl text-muted-foreground" aria-hidden>
                        ?
                      </span>
                    ) : (
                      <FighterPortrait id={r.id} name={r.name} size={wide ? 68 : 48} skinId={account.loadouts[r.id]} />
                    )}
                    {p1 && <span className="portrait-tag left-0 bg-primary">P1</span>}
                    {p2 && <span className="portrait-tag right-0 bg-ember">P2</span>}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Your rival. */}
          <section aria-label={arcade ? "Torres" : "Rival"} className="order-3 flex min-w-0 flex-col gap-3">
            {arcade ? (
              <div className="panel flex flex-col gap-2 p-4">
                <h3 className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">{training ? "Treino livre" : survival ? "Modo Survival" : ruptura ? "Sobrevivência infinita" : "Modo Arcade"}</h3>
                <p className="text-sm leading-snug text-foreground/90">
                  {training
                    ? "Pratique combos e habilidades em um campo aberto. O boneco não ataca, pode ser empurrado ou puxado e não desaparece quando recebe muito dano."
                    : survival
                      ? "Enfrente 5 ondas de inimigos com uma só vida. Parte da vida volta depois de cada onda, e a última traz o chefe."
                      : ruptura
                        ? "Explore um território aberto, encontre tesouros e sobreviva a criaturas e hordas que ficam mais perigosas com o tempo."
                        : "Suba uma torre com um só lutador. Cada luta é uma rodada, e a vida volta cheia depois de cada vitória."}
                </p>
              </div>
            ) : wide ? (
              <CharacterPreview id={enemy} cue={0} paused={paused} idle skinId={enemySkin} />
            ) : (
              enemyEntry && (
                <div className="panel flex items-center justify-end gap-3 p-3">
                  <NamePlate id={enemy} align="right" />
                  <div className="portrait" data-p2="true">
                    <FighterPortrait id={enemy} name={enemyEntry.name} size={56} skinId={enemySkin} />
                  </div>
                </div>
              )
            )}
            {wide && !arcade && <NamePlate id={enemy} align="right" />}
            {!arcade && (
              <div className="panel flex flex-col gap-3 p-3">
                <h3 className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">Dificuldade</h3>
                <div className="flex gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={difficulty === d.id}
                      onClick={() => setDifficulty(d.id)}
                      className={`flex-1 border px-2 py-1.5 font-display text-sm tracking-wide ${
                        difficulty === d.id ? "border-primary text-primary" : "border-border text-muted-foreground"
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {mode === "debug" && (
              <div className="panel flex flex-col gap-3 p-3">
                <div className="flex flex-col gap-1">
                  <label htmlFor="debug-player-skin" className="font-display text-xs uppercase tracking-[0.16em] text-muted-foreground">Skin do seu lutador</label>
                  <select id="debug-player-skin" value={playerSkin ?? ""} onChange={(event) => setPlayerSkin(event.target.value || undefined)} className="w-full border border-border bg-background px-3 py-2 text-sm text-foreground">
                    <option value="">Visual base</option>
                    {playerSkins.map((item) => <option key={item.id} value={item.targetId}>{item.name}</option>)}
                  </select>
                </div>
                <div className="flex flex-col gap-1">
                  <label htmlFor="debug-enemy-skin" className="font-display text-xs uppercase tracking-[0.16em] text-muted-foreground">Skin do rival</label>
                  <select id="debug-enemy-skin" value={enemySkin ?? ""} onChange={(event) => setEnemySkin(event.target.value || undefined)} className="w-full border border-border bg-background px-3 py-2 text-sm text-foreground">
                    <option value="">Visual base</option>
                    {enemySkins.map((item) => <option key={item.id} value={item.targetId}>{item.name}</option>)}
                  </select>
                </div>
                <p className="text-[11px] text-muted-foreground">Todas as skins cadastradas ficam disponíveis aqui, sem exigir desbloqueio.</p>
              </div>
            )}
            {!arcade && (
              <div className="panel flex flex-col gap-2 p-3">
                <label htmlFor="duel-arena" className="font-display text-xs uppercase tracking-[0.2em] text-muted-foreground">Arena</label>
                <select id="duel-arena" value={selectedArena} onChange={(event) => { const next = event.target.value; setArena(next); void equipTavernArena(next); }} className="w-full border border-border bg-background px-3 py-2 text-sm text-foreground">
                  {arenaOptions.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                {arenaOptions.length <= 5 && <p className="text-[11px] text-muted-foreground">Novos campos de batalha serão adicionados pela Taverna.</p>}
              </div>
            )}
            <button
              type="button"
              onClick={() => onStart({ player, enemy, difficulty, ...(arcade ? {} : { arena: selectedArena }), ...(playerSkin ? { playerSkin } : {}), ...(enemySkin ? { enemySkin } : {}) })}
              className="border border-primary bg-primary/10 px-6 py-4 font-display text-xl uppercase tracking-[0.25em] text-primary transition hover:bg-primary/20 active:bg-primary/30 sm:text-2xl"
            >
              {training ? "Entrar no treino" : survival ? "Sobreviver" : ruptura ? "Começar expedição" : arcade ? "Escolher torre" : "Lutar"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
