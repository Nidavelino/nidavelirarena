import { ArrowLeft } from "lucide-react";
import { BOSS_ORDER, FLOORS, TOWERS } from "../arcade";
import { entryOf } from "../roster";

/** Pick one of the three towers; only Arcanium is open. */
export function TowerSelect({ onPick, onBack }: { onPick: (towerId: string) => void; onBack: () => void }) {
  const floors = FLOORS + BOSS_ORDER.length;
  return (
    <div className="menu-sky fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col gap-6 px-4 py-5 sm:px-6">
        <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[auto_minmax(0,1fr)_auto]">
          <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm">
            <ArrowLeft className="size-4" aria-hidden />
            Lutador
          </button>
          <h1 className="min-w-0 text-center font-display text-sm uppercase tracking-[0.2em] text-muted-foreground sm:text-xl sm:tracking-[0.3em]">
            Escolha a torre
          </h1>
          <span className="hidden w-20 sm:block" aria-hidden />
        </header>
        <ul className="grid flex-1 content-center gap-4 sm:grid-cols-3">
          {TOWERS.map((t) => (
            <li key={t.id} className="flex">
              <button
                type="button"
                disabled={!t.open}
                onClick={() => onPick(t.id)}
                aria-label={t.open ? `Torre ${t.name}` : `Torre ${t.name} (em breve)`}
                className={`tower-card panel flex w-full flex-col items-center gap-4 px-4 py-6 text-center ${t.open ? "" : "opacity-45"}`}
              >
                <span className="flex flex-col-reverse items-center gap-1.5" aria-hidden>
                  {Array.from({ length: floors }, (_, i) => (
                    <span
                      key={i}
                      className={`rotate-45 border ${i >= FLOORS ? "size-3 border-ember" : "size-2 border-primary/60"} ${t.open ? (i >= FLOORS ? "bg-ember/50" : "bg-primary/25") : ""}`}
                    />
                  ))}
                </span>
                <span className="title-ink font-display text-2xl uppercase text-primary">{t.name}</span>
                <span className="text-sm leading-snug text-muted-foreground">{t.about}</span>
                <span
                  className={`mt-auto font-display text-xs uppercase tracking-[0.25em] ${t.open ? "text-foreground" : "text-muted-foreground"}`}
                >
                  {t.open ? "Subir" : "Em breve"}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** One reward per completed tower, with no extra battle. */
export function ArcadeResult({
  reward,
  choices,
  onPick,
  onDone,
}: {
  reward: string | null;
  choices: readonly string[];
  onPick: (id: string) => void;
  onDone: () => void;
}) {
  const won = reward ? entryOf(reward) : undefined;
  return (
    <div className="menu-sky fixed inset-0 flex items-center justify-center overflow-y-auto">
      <div className="souls-band my-auto w-full px-4 py-12 text-center">
        <h1 className="souls-text text-3xl text-primary sm:text-5xl">{won ? "Novo lutador" : "Torre conquistada"}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm italic text-muted-foreground">
          {won
            ? `${won.name}, ${won.title}, agora pode ser escolhido.`
            : choices.length
              ? "Escolha um personagem para desbloquear."
              : "Todos os lutadores de recompensa já estão desbloqueados."}
        </p>
        {!reward && choices.length > 0 && (
          <div
            className="mx-auto mt-6 grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3"
            aria-label="Recompensas da torre"
          >
            {choices.map((id) => {
              const entry = entryOf(id);
              return entry ? (
                <button
                  key={id}
                  type="button"
                  aria-label={`Desbloquear ${entry.name}`}
                  onClick={() => onPick(id)}
                  className="mode-button flex min-w-0 flex-col items-center gap-2 px-3 py-4"
                >
                  <span className="font-display text-lg text-primary">{entry.name}</span>
                  <span className="text-xs text-muted-foreground">{entry.title}</span>
                </button>
              ) : null;
            })}
          </div>
        )}
        <button
          type="button"
          onClick={onDone}
          className="mode-button mx-auto mt-8 block px-8 py-3 font-display text-lg"
        >
          Voltar aos modos
        </button>
      </div>
    </div>
  );
}
