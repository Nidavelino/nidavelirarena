import { ArrowLeft, Lock, Swords } from "lucide-react";
import { useState } from "react";
import { ROSTER, type RosterEntry } from "../roster";
import type { MatchConfig } from "../session";
import type { Difficulty } from "../sim/ai";
import { getCharacter } from "../sim/characters";
import { hex } from "../colors";
import { abilityIcon } from "./icons";
import { CharacterPreview } from "../scene/CharacterPreview";

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: "facil", label: "Fácil" },
  { id: "normal", label: "Normal" },
  { id: "dificil", label: "Difícil" },
];

function BlockHead({ entry, size }: { entry: RosterEntry; size: number }) {
  const eye = size * 0.16;
  return (
    <div className="relative shrink-0 overflow-hidden rounded-md shadow-md" style={{ width: size, height: size, background: entry.skin, clipPath: "polygon(20% 0,80% 0,100% 25%,90% 78%,65% 100%,35% 100%,10% 78%,0 25%)" }}>
      <div className="absolute inset-x-0 top-0" style={{ height: "30%", background: entry.hair }} />
      <div className="absolute left-0 top-0" style={{ width: "14%", height: "62%", background: entry.hair }} />
      <div className="absolute right-0 top-0" style={{ width: "14%", height: "62%", background: entry.hair }} />
      <div className="absolute rounded-xs" style={{ left: "24%", top: "46%", width: eye, height: eye, background: entry.eyes }} />
      <div className="absolute rounded-xs" style={{ right: "24%", top: "46%", width: eye, height: eye, background: entry.eyes }} />
      <div className="absolute inset-x-0 bottom-0" style={{ height: "10%", background: entry.outfit }} />
    </div>
  );
}

export function Menu({ initial, onStart, onBack }: { initial: MatchConfig; onStart: (cfg: MatchConfig) => void; onBack: () => void }) {
  const [cue, setCue] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [player, setPlayer] = useState(initial.player);
  const [enemy, setEnemy] = useState(initial.enemy);
  const [difficulty, setDifficulty] = useState<Difficulty>(initial.difficulty);
  const def = getCharacter(player);
  const playable = ROSTER.filter((r) => r.playable);

  return (
    <div className="menu-sky fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 sm:py-10">
        <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm font-bold">
            <ArrowLeft className="size-4" aria-hidden />
            Modos
          </button>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">Modo 1x1</p>
            <h1 className="title-ink truncate font-display text-3xl leading-none text-primary sm:text-5xl">Arena de Aurin</h1>
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <section className="rounded-2xl border border-border bg-card/80 p-4 backdrop-blur-sm">
            <h2 className="font-display text-xl text-foreground">Escolha seu lutador</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {ROSTER.map((r) => {
                const selected = r.id === player;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={!r.playable}
                    aria-pressed={selected}
                    onClick={() => {
                      setPlayer(r.id);
                      setCue(n => n + 1);
                      if (enemy === r.id) setEnemy(playable.find((o) => o.id !== r.id)?.id ?? r.id);
                    }}
                    className={`relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-2 text-center transition ${
                      selected ? "border-primary bg-primary/15" : "border-transparent bg-muted/70"
                    } ${r.playable ? "hover:border-primary/60" : "opacity-50"}`}
                  >
                    <BlockHead entry={r} size={52} />
                    <span className="font-display text-sm leading-none text-foreground">{r.name}</span>
                    <span className="text-[10px] leading-tight text-muted-foreground">{r.playable ? r.title : "Em breve"}</span>
                    {!r.playable && <Lock className="absolute right-1.5 top-1.5 size-3.5 text-muted-foreground" aria-hidden />}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-border bg-card/80 p-4 backdrop-blur-sm">
            <div>
              <h2 className="font-display text-2xl leading-none" style={{ color: hex(def.color) }}>
                {def.name}
              </h2>
              <p className="text-sm text-muted-foreground">
                {def.title} · {def.maxHp} de vida
              </p>
            </div>
            <CharacterPreview id={player} cue={cue} paused={paused} />
            <div className="flex flex-wrap gap-2">
              <button type="button" className="preview-control" onClick={() => {setCue(n=>n+1);setPaused(false);}}>Demonstrar poder</button>
              <button type="button" className="preview-control" onClick={() => setPaused(p=>!p)}>{paused ? "Retomar animação" : "Pausar animação"}</button>
            </div>
            <ul className="flex flex-col gap-2">
              {def.abilities.map((a, i) => {
                const Icon = abilityIcon(a.icon);
                return (
                  <li key={a.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3">
                    <span className={`relative flex size-10 items-center justify-center rounded-lg ${i === 4 ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                      <Icon className="size-5" aria-hidden />
                      <span className="absolute -left-1 -top-1 flex size-4 items-center justify-center rounded-full bg-background text-[10px] font-bold text-foreground">{i + 1}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-foreground">
                        {a.name} {i < 4 && <span className="font-normal text-muted-foreground">· {a.cooldown}s</span>}
                      </p>
                      <p className="text-xs leading-snug text-muted-foreground">{a.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="grid gap-3">
              <div>
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Adversário</h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {playable.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      aria-pressed={enemy === r.id}
                      onClick={() => setEnemy(r.id)}
                      className={`flex min-w-0 items-center gap-2 rounded-lg border-2 px-2 py-1.5 text-xs font-bold ${enemy === r.id ? "border-accent bg-accent/20 text-foreground" : "border-transparent bg-muted text-muted-foreground"}`}
                    >
                      <BlockHead entry={r} size={24} />
                      <span className="truncate">{r.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Dificuldade do bot</h3>
                <div className="flex gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={difficulty === d.id}
                      onClick={() => setDifficulty(d.id)}
                      className={`flex-1 rounded-lg border-2 px-2 py-1.5 text-sm font-bold ${difficulty === d.id ? "border-accent bg-accent/20 text-foreground" : "border-transparent bg-muted text-muted-foreground"}`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStart({ player, enemy, difficulty })}
              className="mt-auto flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-display text-2xl text-primary-foreground shadow-lg transition hover:brightness-110 active:scale-[0.98]"
            >
              <Swords className="size-6" aria-hidden />
              Lutar
            </button>
          </section>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          PC: WASD move · Espaço pula · clique ou J ataca · 1 a 5 habilidades · botão direito gira a câmera. Celular: controles na tela.
        </p>
      </div>
    </div>
  );
}
