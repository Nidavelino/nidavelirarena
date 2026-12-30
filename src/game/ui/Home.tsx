import { ArrowLeft, Coins, UserRound } from "lucide-react";
import { useState } from "react";
import { setSettings, useSettings } from "../settings";
import { createAccount, signIn, signOut, useAccount } from "../account";

type Panel = "modes" | "arcade" | "online" | "settings" | "account";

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


function AccountPanel() {
  const account = useAccount();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);

  if (!account.configured) {
    return (
      <div className="setting-row p-4 text-sm text-muted-foreground">
        <p className="font-display text-base text-primary">Contas ainda não configuradas</p>
        <p className="mt-2">Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no ambiente do jogo e execute SUPABASE_PROFILE_SETUP.sql no Supabase.</p>
      </div>
    );
  }

  if (account.user) {
    return (
      <div className="flex flex-col gap-3">
        <div className="setting-row p-4">
          <div className="flex items-center gap-2 font-display text-lg text-foreground">
            <UserRound className="size-5 text-primary" />
            {account.username || account.user.email}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{account.user.email}</p>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <div className="border border-border bg-background/60 p-2 text-center">
              <Coins className="mx-auto size-4 text-primary" />
              <p className="mt-1 font-display text-lg text-primary">{account.gold}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Ouro</p>
            </div>
            <div className="border border-border bg-background/60 p-2 text-center">
              <p className="font-display text-lg text-foreground">{account.wins}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Vitórias</p>
            </div>
            <div className="border border-border bg-background/60 p-2 text-center">
              <p className="font-display text-lg text-foreground">{account.losses}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Derrotas</p>
            </div>
          </div>
        </div>
        {account.message && <p className="text-xs text-muted-foreground">{account.message}</p>}
        <button type="button" disabled={busy} onClick={() => void signOut()} className="preview-control">
          Sair da conta
        </button>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        try {
          if (mode === "signup") await createAccount(email, password, username);
          else await signIn(email, password);
        } catch {
          // The account store exposes the Supabase error message below.
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="text-sm text-muted-foreground">Crie uma conta para salvar ouro, skins, personagens e seu progresso em outros dispositivos.</p>
      <div className="flex border-b border-border">
        <button type="button" aria-pressed={mode === "signin"} onClick={() => setMode("signin")} className={mode === "signin" ? "flex-1 border-b-2 border-primary px-2 py-2 font-display text-xs uppercase tracking-widest text-primary" : "flex-1 border-b-2 border-transparent px-2 py-2 font-display text-xs uppercase tracking-widest text-muted-foreground"}>Entrar</button>
        <button type="button" aria-pressed={mode === "signup"} onClick={() => setMode("signup")} className={mode === "signup" ? "flex-1 border-b-2 border-primary px-2 py-2 font-display text-xs uppercase tracking-widest text-primary" : "flex-1 border-b-2 border-transparent px-2 py-2 font-display text-xs uppercase tracking-widest text-muted-foreground"}>Criar conta</button>
      </div>
      {mode === "signup" && (
        <label className="text-xs text-muted-foreground">
          Nome de jogador
          <input value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={24} required className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="Como aparecerá na Arena" />
        </label>
      )}
      <label className="text-xs text-muted-foreground">
        E-mail
        <input type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="voce@email.com" />
      </label>
      <label className="text-xs text-muted-foreground">
        Senha
        <input type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} minLength={6} required className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground" placeholder="Mínimo de 6 caracteres" />
      </label>
      {account.message && <p role="status" className="text-xs text-muted-foreground">{account.message}</p>}
      <button type="submit" disabled={busy || account.loading} className="mode-button px-4 py-3 font-display text-sm uppercase tracking-widest disabled:opacity-50">
        {busy || account.loading ? "Conectando..." : mode === "signup" ? "Criar conta" : "Entrar na Arena"}
      </button>
    </form>
  );
}

const MODES: { id: Panel | "duel" | "debug" | "survival" | "tavern"; label: string }[] = [
  { id: "duel", label: "1x1" },
  { id: "arcade", label: "Arcade" },
  { id: "survival", label: "Survival" },
  { id: "tavern", label: "Taverna" },
  { id: "online", label: "Online" },
  { id: "account", label: "Conta" },
  { id: "debug", label: "Debug" },
  { id: "settings", label: "Configurações" },
];

/** First screen: a black screen, the title and four words. */
export function Home({
  onDuel,
  onArcade,
  onSurvival,
  onDebug,
  onTavern,
}: {
  onDuel: () => void;
  onArcade: () => void;
  onSurvival: () => void;
  onDebug: () => void;
  onTavern: () => void;
}) {
  const [panel, setPanel] = useState<Panel>("modes");
  const account = useAccount();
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
        <button type="button" onClick={() => setPanel("account")} className="mx-auto mt-4 inline-flex items-center gap-2 border border-primary/30 bg-black/25 px-3 py-2 text-xs uppercase tracking-wider text-primary">
          <Coins className="size-4" />
          {account.user ? account.gold + " ouro" : "Conta do jogador"}
        </button>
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
                        : m.id === "tavern"
                          ? onTavern()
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
              {panel === "online" ? "Online" : panel === "account" ? "Conta do jogador" : "Configurações"}
            </h2>
          </div>
          {panel === "settings" && <SettingsPanel />}
          {panel === "account" && <AccountPanel />}
          {panel === "online" && <p className="text-center text-sm text-muted-foreground">O multiplayer está em preparação.</p>}
        </section>
      )}
    </div>
  );
}
