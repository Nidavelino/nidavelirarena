import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { useState } from "react";
import { isStoryCleared } from "../game/sim/survival";
import { unlock } from "../game/unlocks";
import {
  PLAYABLE,
  REGIONS,
  ROLE_STYLE,
  storiesOf,
  type RegionId,
  type SurvivalEnemy,
  type SurvivalStory,
} from "../data/survivalStories";

function EnemyLine({ enemy }: { enemy: SurvivalEnemy }) {
  const style = ROLE_STYLE[enemy.role];
  return (
    <li className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 text-sm">
      <span className="size-3 shrink-0" style={{ background: style.color }} aria-hidden />
      <span className="min-w-0 text-foreground">
        {enemy.name} <span className="text-xs text-muted-foreground">· {style.label}</span>
        {enemy.note && <span className="block text-xs text-muted-foreground">{enemy.note}</span>}
      </span>
    </li>
  );
}

/** Survival: pick a region, then a story, then play. */
export function SurvivalSelect({ onPlay, onBack }: { onPlay: (story: SurvivalStory) => void; onBack: () => void }) {
  const [region, setRegion] = useState<RegionId>("norte");
  const [story, setStory] = useState<SurvivalStory | null>(null);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-4 px-4 py-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm">
          <ArrowLeft className="size-4" aria-hidden />
          Voltar
        </button>
        <h2 className="truncate font-display text-2xl uppercase tracking-widest text-primary">Survival</h2>
      </div>

      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Região">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={region === r.id}
            onClick={() => {
              setRegion(r.id);
              setStory(null);
            }}
            className={`border px-1 py-2 font-display text-sm tracking-wider ${region === r.id ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground">{REGIONS.find((r) => r.id === region)?.biome}</p>

      <div className="flex flex-col gap-2">
        {storiesOf(region).map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={story?.id === s.id}
            onClick={() => {
              setStory(s);
            }}
            className={`panel border-l-4 p-3 text-left ${story?.id === s.id ? "outline outline-1 outline-primary" : ""}`}
            style={{ borderLeftColor: s.palette.accent }}
          >
            <span className="block font-display text-lg tracking-wider text-foreground">
              {s.title}
              {!PLAYABLE.includes(s.id) && <span className="ml-2 text-xs text-muted-foreground">· Em breve</span>}
            </span>
            <span className="block text-xs text-muted-foreground">{s.summary}</span>
          </button>
        ))}
      </div>

      {story && (
        <section className="panel flex flex-col gap-3 p-3">
          <ul className="flex flex-col gap-1">
            {[...story.basics, ...story.specialists, story.tank, story.boss].map((en) => (
              <EnemyLine key={en.name} enemy={en} />
            ))}
          </ul>
          {story.reward && <p className="text-xs text-primary">Recompensa: {story.reward}</p>}
          {PLAYABLE.includes(story.id) ? (
            <button
              type="button"
              onClick={() => onPlay(story)}
              className="mode-button px-4 py-3 text-center font-display text-xl"
            >
              Jogar
            </button>
          ) : (
            <p role="status" className="text-center text-sm text-muted-foreground">
              Em breve.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
