import { ArrowLeft } from "lucide-react";
import { BOSS_ORDER, FLOORS, TOWERS } from "../arcade";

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
          <h1 className="min-w-0 text-center font-display text-sm uppercase tracking-[0.2em] text-muted-foreground sm:text-xl sm:tracking-[0.3em]">Escolha a torre</h1>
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
                    <span key={i} className={`rotate-45 border ${i >= FLOORS ? "size-3 border-ember" : "size-2 border-primary/60"} ${t.open ? (i >= FLOORS ? "bg-ember/50" : "bg-primary/25") : ""}`} />
                  ))}
                </span>
                <span className="title-ink font-display text-2xl uppercase text-primary">{t.name}</span>
                <span className="text-sm leading-snug text-muted-foreground">{t.about}</span>
                <span className={`mt-auto font-display text-xs uppercase tracking-[0.25em] ${t.open ? "text-foreground" : "text-muted-foreground"}`}>{t.open ? "Subir" : "Em breve"}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** After the last boss: someone unknown steps in. */
export function ChallengerAlert({ onFight, onLeave }: { onFight: () => void; onLeave: () => void }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-8 overflow-hidden bg-background px-4" role="alertdialog" aria-label="Desafiante misterioso">
      <div className="alert-band w-full py-3 text-center">
        <p className="font-display text-sm uppercase tracking-[0.5em] text-primary-foreground sm:text-base">Alerta</p>
      </div>
      <div className="challenger-shadow flex size-36 items-center justify-center border border-primary/50 sm:size-44" aria-hidden>
        <span className="font-display text-7xl text-primary">?</span>
      </div>
      <div className="text-center">
        <h1 className="souls-text text-2xl text-primary sm:text-4xl">Um desafiante misterioso se aproxima</h1>
        <p className="mt-3 text-sm italic text-muted-foreground">Vença para tê-lo entre os seus lutadores.</p>
      </div>
      <div className="flex w-full max-w-xs flex-col gap-2">
        <button type="button" onClick={onFight} className="border border-primary bg-primary/10 px-6 py-3 font-display text-lg uppercase tracking-[0.25em] text-primary hover:bg-primary/20">
          Enfrentar
        </button>
        <button type="button" onClick={onLeave} className="mode-button px-4 py-2 font-display text-sm">
          Deixar para depois
        </button>
      </div>
    </div>
  );
}

/** The end of a climb: the tower beaten, or a new fighter won. */
export function ArcadeResult({ kind, onDone }: { kind: "tower" | "unlock"; onDone: () => void }) {
  return (
    <div className="menu-sky fixed inset-0 flex items-center justify-center overflow-y-auto">
      <div className="souls-band w-full px-4 py-12 text-center">
        <h1 className="souls-text text-3xl text-primary sm:text-5xl">{kind === "unlock" ? "Novo lutador" : "Arcanium conquistada"}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm italic text-muted-foreground">
          {kind === "unlock" ? "Kryde \"Ghost\", Senhor do Tempo, agora pode ser escolhido." : "Os três chefes caíram. As outras torres continuam seladas."}
        </p>
        <button type="button" onClick={onDone} className="mode-button mx-auto mt-8 block px-8 py-3 font-display text-lg">
          Voltar aos modos
        </button>
      </div>
    </div>
  );
}
