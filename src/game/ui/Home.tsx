import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { setSettings, useSettings } from "../settings";

type Panel = "modes" | "arcade" | "online" | "settings";

function Toggle({
  label,
  hint,
  on,
  onChange,
}: {
  label: string;
  hint: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="setting-row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 text-left"
    >
      <span className="min-w-0">
        <span className="block font-display tracking-wider text-foreground">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span
        className={`shrink-0 font-display text-xs uppercase tracking-widest ${on ? "text-primary" : "text-muted-foreground"}`}
      >
        {on ? "Ligado" : "Desligado"}
      </span>
    </button>
  );
}

function SettingsPanel() {
  const s = useSettings();
  return (
    <div className="flex flex-col gap-2">
      <Toggle label="Som" hint="Efeitos sonoros das lutas." on={s.sound} onChange={(v) => setSettings({ sound: v })} />
      <Toggle
        label="Música"
        hint="Trilha sonora de fundo do YouTube."
        on={s.music}
        onChange={(v) => setSettings({ music: v })}
      />
      <div className="setting-row p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display tracking-wider text-foreground">Volume da música</p>
          <span className="text-xs text-muted-foreground">{Math.round(s.musicVolume * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(s.musicVolume * 100)}
          onChange={(e) => setSettings({ musicVolume: Number(e.target.value) / 100 })}
          className="mt-2 w-full accent-primary"
        />
      </div>
      <div className="setting-row p-3">
        <label htmlFor="custom-music-url" className="block font-display tracking-wider text-foreground">
          Música personalizada (YouTube)
        </label>
        <p className="text-xs text-muted-foreground">Cole um link do YouTube para tocar nas lutas comuns.</p>
        <input
          id="custom-music-url"
          type="url"
          value={s.customMusicUrl}
          onChange={(e) => setSettings({ customMusicUrl: e.target.value })}
          placeholder="https://www.youtube.com/watch?v=..."
          className="mt-2 w-full border border-border bg-background px-2 py-2 text-sm text-foreground placeholder:text-muted-foreground"
        />
      </div>
      <Toggle
        label="Contornos"
        hint="Traço escuro em volta dos personagens e do cenário."
        on={s.outlines}
        onChange={(v) => setSettings({ outlines: v })}
      />
      <Toggle
        label="Tremor de tela"
        hint="A câmera treme nos golpes fortes."
        on={s.shake}
        onChange={(v) => setSettings({ shake: v })}
      />
      <div className="setting-row p-3">
        <p className="font-display tracking-wider text-foreground">Qualidade da imagem</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["alta", "economica"] as const).map((q) => (
            <button
              key={q}
              type="button"
              aria-pressed={s.quality === q}
              onClick={() => setSettings({ quality: q })}
              className={`border px-2 py-2 font-display text-sm tracking-wider ${s.quality === q ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
            >
              {q === "alta" ? "Alta" : "Econômica"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const MODES: { id: Panel | "duel" | "debug" | "survival"; label: string }[] = [
  { id: "duel", label: "1x1" },
  { id: "arcade", label: "Arcade" },
  { id: "survival", label: "Survival" },
  { id: "online", label: "Online" },
  { id: "debug", label: "Debug" },
  { id: "settings", label: "Configurações" },
];

/** First screen: a black screen, the title and four words. */
export function Home({
  onDuel,
  onArcade,
  onSurvival,
  onDebug,
}: {
  onDuel: () => void;
  onArcade: () => void;
  onSurvival: () => void;
  onDebug: () => void;
}) {
  const [panel, setPanel] = useState<Panel>("modes");
  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center gap-12 px-6 py-10">
      <header className="text-center">
        <h1 className="title-ink font-display text-5xl font-semibold uppercase leading-tight text-primary sm:text-6xl">
          Arena de Aurin
        </h1>
        <div
          className="mx-auto mt-4 h-px w-40 bg-linear-to-r from-transparent via-primary/60 to-transparent"
          aria-hidden
        />
      </header>

      {panel === "modes" ? (
        <nav aria-label="Modos de jogo" className="flex flex-col">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() =>
                m.id === "duel"
                  ? onDuel()
                  : m.id === "arcade"
                    ? onArcade()
                    : m.id === "survival"
                      ? onSurvival()
                      : m.id === "debug"
                        ? onDebug()
                        : setPanel(m.id)
              }
              className="mode-button px-4 py-4 text-center font-display text-xl"
            >
              {m.label}
            </button>
          ))}
        </nav>
      ) : (
        <section className="panel flex flex-col gap-4 p-4">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
            <button
              type="button"
              onClick={() => setPanel("modes")}
              className="mode-chip flex items-center gap-2 px-3 py-2 text-sm"
            >
              <ArrowLeft className="size-4" aria-hidden />
              Voltar
            </button>
            <h2 className="truncate font-display text-2xl uppercase tracking-widest text-primary">
              {panel === "online" ? "Online" : "Configurações"}
            </h2>
          </div>
          {panel === "settings" && <SettingsPanel />}
          {panel === "online" && <p className="text-center text-sm text-muted-foreground">Em breve.</p>}
        </section>
      )}
    </div>
  );
}
