import { ArrowLeft, Castle, Globe, Settings as Cog, Swords, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { setSettings, useSettings } from "../settings";

type Panel = "modes" | "arcade" | "online" | "settings";

function Toggle({ label, hint, on, onChange }: { label: string; hint: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="setting-row grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3 text-left">
      <span className="min-w-0">
        <span className="block font-bold text-foreground">{label}</span>
        <span className="block text-xs text-muted-foreground">{hint}</span>
      </span>
      <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black uppercase ${on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{on ? "Ligado" : "Desligado"}</span>
    </button>
  );
}

function SettingsPanel() {
  const s = useSettings();
  return (
    <div className="flex flex-col gap-2">
      <Toggle label="Som" hint="Efeitos sonoros das lutas." on={s.sound} onChange={(v) => setSettings({ sound: v })} />
      <Toggle label="Contornos" hint="Traço de anime em volta dos personagens e do cenário." on={s.outlines} onChange={(v) => setSettings({ outlines: v })} />
      <Toggle label="Tremor de tela" hint="A câmera treme nos golpes fortes." on={s.shake} onChange={(v) => setSettings({ shake: v })} />
      <div className="setting-row p-3">
        <p className="font-bold text-foreground">Qualidade da imagem</p>
        <p className="text-xs text-muted-foreground">Use Econômica se o jogo travar no seu aparelho.</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(["alta", "economica"] as const).map((q) => (
            <button key={q} type="button" aria-pressed={s.quality === q} onClick={() => setSettings({ quality: q })} className={`rounded-lg border-2 px-2 py-2 text-sm font-bold ${s.quality === q ? "border-primary bg-primary/20 text-foreground" : "border-transparent bg-muted text-muted-foreground"}`}>
              {q === "alta" ? "Alta" : "Econômica"}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const MODES: { id: Panel | "duel"; label: string; hint: string; icon: LucideIcon }[] = [
  { id: "duel", label: "1x1", hint: "Escolha seu lutador e enfrente o bot.", icon: Swords },
  { id: "arcade", label: "Arcade", hint: "Suba as torres e derrote os chefes.", icon: Castle },
  { id: "online", label: "Online", hint: "Lute contra outras pessoas.", icon: Globe },
  { id: "settings", label: "Configurações", hint: "Som, contornos e qualidade.", icon: Cog },
];

/** First screen: pick a game mode. */
export function Home({ onDuel }: { onDuel: () => void }) {
  const [panel, setPanel] = useState<Panel>("modes");
  return (
    <div className="menu-sky fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center gap-6 px-4 py-8">
        <header className="text-center">
          <p className="title-ink text-sm font-black uppercase tracking-[0.3em] text-foreground">Luta 3D em estilo anime</p>
          <h1 className="title-ink font-display text-6xl leading-none text-primary sm:text-8xl">Arena de Aurin</h1>
        </header>

        {panel === "modes" ? (
          <nav aria-label="Modos de jogo" className="flex flex-col gap-3">
            {MODES.map((m) => (
              <button key={m.id} type="button" onClick={() => (m.id === "duel" ? onDuel() : setPanel(m.id))} className="mode-button grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 px-5 py-4 text-left">
                <m.icon className="size-8 shrink-0" aria-hidden />
                <span className="min-w-0">
                  <span className="block font-display text-3xl leading-none">{m.label}</span>
                  <span className="block text-sm font-bold opacity-80">{m.hint}</span>
                </span>
              </button>
            ))}
          </nav>
        ) : (
          <section className="flex flex-col gap-4 p-4">
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
              <button type="button" onClick={() => setPanel("modes")} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm font-bold">
                <ArrowLeft className="size-4" aria-hidden />
                Voltar
              </button>
              <h2 className="truncate font-display text-3xl text-foreground">{panel === "arcade" ? "Arcade" : panel === "online" ? "Online" : "Configurações"}</h2>
            </div>
            {panel === "settings" && <SettingsPanel />}
            {panel === "arcade" && <p className="text-sm text-foreground">As torres Arcanium, Correntes Negras e Nidavelir ainda estão sendo construídas. Este modo abre em breve.</p>}
            {panel === "online" && <p className="text-sm text-foreground">As lutas online ainda não estão disponíveis. Este modo abre em breve.</p>}
          </section>
        )}
      </div>
    </div>
  );
}
