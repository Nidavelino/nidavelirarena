import { ArrowLeft, Coins, UserRound, LockKeyhole } from "lucide-react";
import { usePortrait } from "../scene/CharacterPreview";
import { useEffect, useState, type FormEvent } from "react";
import { setSettings, useSettings } from "../settings";
import { createAccount, signIn, signOut, useAccount } from "../account";
import { OnlinePanel } from "./Online";
import { getOnlineLeaderboard, type OnlineLeaderboardEntry } from "../online";

type Panel = "modes" | "arcade" | "online" | "ranking" | "settings" | "account";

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

function SettingsPanel({ onDebug }: { onDebug: () => void }) {
  const s = useSettings();
  const [debugPassword, setDebugPassword] = useState("");
  const [debugMessage, setDebugMessage] = useState("");

  const openDebug = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (debugPassword !== "123") {
      setDebugMessage("Senha incorreta.");
      return;
    }
    setDebugMessage("");
    setDebugPassword("");
    onDebug();
  };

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
        hint="Explosões e golpes pesados causam tremor; você pode desligar aqui."
        on={s.shake}
        onChange={(v) => setSettings({ shake: v })}
      />
      <div className="setting-row p-3">
        <p className="font-display tracking-wider text-foreground">Qualidade da imagem</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Controla a resolução e a quantidade de partículas dos efeitos. Econômica ajuda a manter o jogo leve em celulares.
        </p>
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

      <div className="setting-row mt-2 border border-primary/25 p-3">
        <div className="flex items-center gap-2">
          <LockKeyhole className="size-4 text-primary" />
          <p className="font-display tracking-wider text-foreground">Ferramentas de desenvolvimento</p>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Acesso ao menu Debug. Esta senha evita acessos acidentais; não é uma proteção de segurança do servidor.
        </p>
        <form onSubmit={openDebug} className="mt-3 flex flex-col gap-2">
          <input
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={debugPassword}
            onChange={(event) => setDebugPassword(event.target.value)}
            placeholder="Senha de acesso"
            className="w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
          />
          {debugMessage && <p role="alert" className="text-xs text-destructive">{debugMessage}</p>}
          <button type="submit" className="preview-control">Acessar Debug</button>
        </form>
      </div>
    </div>
  );
}

const PROFILE_AVATARS = [
  { id: "claire", name: "Claire" },
  { id: "guts", name: "Guts" },
  { id: "severino", name: "Severino" },
  { id: "darkkano", name: "Darkkano" },
  { id: "zahir", name: "Zahir" },
  { id: "wanheada", name: "Wanheada" },
  { id: "ember", name: "Ember" },
  { id: "glando", name: "Glando" },
] as const;

function ProfilePortrait({ id, large = false }: { id: string; large?: boolean }) {
  const src = usePortrait(id, 128);
  return (
    <div className={`overflow-hidden rounded-full border border-primary/50 bg-black ${large ? "size-20" : "size-14"}`}>
      {src ? (
        <img src={src} alt={`Retrato de ${id}`} className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full w-full items-center justify-center font-display text-2xl text-primary">
          {id.slice(0, 1).toUpperCase()}
        </div>
      )}
    </div>
  );
}

function AvatarChoice({
  id,
  name,
  selected,
  onSelect,
}: {
  id: string;
  name: string;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  const src = usePortrait(id, 112);
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(id)}
      className={`flex min-w-0 flex-col items-center gap-1 rounded border p-2 transition ${selected ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
    >
      <span className="block size-14 overflow-hidden rounded-full bg-black">
        {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center font-display text-lg">{name.slice(0, 1)}</span>}
      </span>
      <span className="w-full truncate text-[10px] uppercase tracking-wide">{name}</span>
    </button>
  );
}

function RankingPanel() {
  const [entries, setEntries] = useState<OnlineLeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void getOnlineLeaderboard(50)
      .then((rows) => { if (active) setEntries(rows); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar o ranking."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="setting-row p-3">
        <p className="font-display text-sm uppercase tracking-widest text-primary">Ranking oficial de vitórias online</p>
        <p className="mt-1 text-xs text-muted-foreground">Somente contas permanentes aparecem aqui. Partidas com visitantes não pontuam.</p>
      </div>
      {loading ? (
        <p className="py-6 text-center text-sm text-muted-foreground">Carregando classificação...</p>
      ) : error ? (
        <p role="alert" className="setting-row p-3 text-sm text-destructive">{error}</p>
      ) : entries.length === 0 ? (
        <div className="setting-row p-5 text-center">
          <p className="font-display text-lg text-primary">O ranking está esperando seu primeiro campeão.</p>
          <p className="mt-1 text-xs text-muted-foreground">As vitórias aparecerão depois que partidas online forem concluídas e confirmadas pelos dois jogadores.</p>
        </div>
      ) : (
        <ol className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li key={entry.rank_position} className="setting-row grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 p-3">
              <span className="font-display text-lg text-primary">#{entry.rank_position}</span>
              <span className="min-w-0">
                <span className="block truncate font-display text-sm text-foreground">{entry.username}</span>
                <span className="block text-[11px] text-muted-foreground">{entry.losses} derrotas</span>
              </span>
              <span className="text-right">
                <span className="block font-display text-xl text-primary">{entry.wins}</span>
                <span className="block text-[10px] uppercase tracking-wider text-muted-foreground">vitórias</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function AccountPanel() {
  const account = useAccount();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [avatarId, setAvatarId] = useState<string>("claire");
  const [busy, setBusy] = useState(false);

  if (!account.configured) {
    return (
      <div className="setting-row p-4 text-sm text-muted-foreground">
        <p className="font-display text-base text-primary">Contas ainda não configuradas</p>
        <p className="mt-2">Configure VITE_SUPABASE_URL com a URL principal do projeto e VITE_SUPABASE_PUBLISHABLE_KEY. Depois execute os scripts SQL e publique a função player-auth.</p>
      </div>
    );
  }

  if (account.user) {
    return (
      <div className="flex flex-col gap-3">
        <div className="setting-row flex flex-col items-center p-4 text-center">
          <ProfilePortrait id={account.avatarId || "claire"} large />
          <div className="mt-3 flex items-center gap-2 font-display text-lg text-foreground">
            <UserRound className="size-5 text-primary" />
            {account.username || "Aventureiro"}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Sua conta da Arena de Aurin</p>
          <div className="mt-4 grid w-full grid-cols-3 gap-2">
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
        {account.message && <p role="status" className="text-center text-xs text-muted-foreground">{account.message}</p>}
        <button type="button" disabled={busy} onClick={async () => { setBusy(true); try { await signOut(); } finally { setBusy(false); } }} className="preview-control disabled:opacity-50">
          {busy ? "Saindo..." : "Sair da conta"}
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
          if (mode === "signup") await createAccount(username, password, avatarId);
          else await signIn(identifier, password);
        } catch {
          // A mensagem detalhada fica no estado global da conta.
        } finally {
          setBusy(false);
        }
      }}
    >
      <p className="text-sm text-muted-foreground">
        Salve seu nome, retrato, moedas, skins e progresso para acessar a Arena em outros dispositivos.
      </p>
      <div className="flex border-b border-border">
        <button type="button" aria-pressed={mode === "signin"} onClick={() => setMode("signin")} className={mode === "signin" ? "flex-1 border-b-2 border-primary px-2 py-2 font-display text-xs uppercase tracking-widest text-primary" : "flex-1 border-b-2 border-transparent px-2 py-2 font-display text-xs uppercase tracking-widest text-muted-foreground"}>Entrar</button>
        <button type="button" aria-pressed={mode === "signup"} onClick={() => setMode("signup")} className={mode === "signup" ? "flex-1 border-b-2 border-primary px-2 py-2 font-display text-xs uppercase tracking-widest text-primary" : "flex-1 border-b-2 border-transparent px-2 py-2 font-display text-xs uppercase tracking-widest text-muted-foreground"}>Criar conta</button>
      </div>

      {mode === "signup" ? (
        <>
          <label className="text-xs text-muted-foreground">
            Nome de jogador
            <input
              type="text"
              autoComplete="username"
              value={username}
              onChange={(event) => setUsername(event.target.value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 18))}
              minLength={3}
              maxLength={18}
              pattern="[A-Za-z0-9_]{3,18}"
              required
              className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
              placeholder="Ex.: CavaleiroVermelho"
            />
          </label>
          <div>
            <p className="mb-2 text-xs text-muted-foreground">Escolha sua foto de perfil</p>
            <div className="grid grid-cols-4 gap-2">
              {PROFILE_AVATARS.map((avatar) => (
                <AvatarChoice
                  key={avatar.id}
                  id={avatar.id}
                  name={avatar.name}
                  selected={avatarId === avatar.id}
                  onSelect={setAvatarId}
                />
              ))}
            </div>
          </div>
        </>
      ) : (
        <label className="text-xs text-muted-foreground">
          Nome de jogador
          <input
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            required
            className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
            placeholder="Seu nome de jogador"
          />
          <span className="mt-1 block text-[11px]">Contas antigas também podem entrar com o e-mail usado anteriormente.</span>
        </label>
      )}

      <label className="text-xs text-muted-foreground">
        Senha
        <input
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={mode === "signup" ? 3 : undefined}
          required
          className="mt-1 w-full border border-border bg-background px-3 py-2 text-sm text-foreground"
          placeholder={mode === "signup" ? "Mínimo de 3 caracteres" : "Sua senha"}
        />
      </label>
      {mode === "signup" && (
        <p className="text-[11px] text-muted-foreground">
          Esta versão usa nome e senha, sem e-mail. Guarde seus dados: recuperação de senha por e-mail ainda não está disponível.
        </p>
      )}
      {account.message && <p role="status" className="rounded border border-destructive/30 bg-destructive/5 p-2 text-xs text-destructive">{account.message}</p>}
      <button type="submit" disabled={busy || account.loading} className="mode-button px-4 py-3 font-display text-sm uppercase tracking-widest disabled:opacity-50">
        {busy || account.loading ? "Conectando..." : mode === "signup" ? "Criar meu personagem" : "Entrar na Arena"}
      </button>
    </form>
  );
}
const MODES: { id: Panel | "duel" | "survival" | "ruptura" | "tavern" | "training"; label: string }[] = [
  { id: "duel", label: "1x1" },
  { id: "arcade", label: "Arcade" },
  { id: "survival", label: "Survival" },
  { id: "ruptura", label: "Ruptura" },
  { id: "ruptura", label: "Ruptura" },
  { id: "tavern", label: "Taverna" },
  { id: "training", label: "Treinamento" },
  { id: "online", label: "Online" },
  { id: "ranking", label: "Ranking" },
  { id: "account", label: "Conta" },
  { id: "settings", label: "Configurações" },
];

/** First screen: a black screen, the title and four words. */
export function Home({
  onDuel,
  onArcade,
  onSurvival,
  onRuptura,
  onTraining,
  onDebug,
  onTavern,
}: {
  onDuel: () => void;
  onArcade: () => void;
  onSurvival: () => void;
  onRuptura: () => void;
  onTraining: () => void;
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
          <span className="mt-1 block text-6xl tracking-[0.18em] sm:text-7xl">0.3</span>
        </h1>
        <div
          className="mx-auto mt-4 h-px w-40 bg-linear-to-r from-transparent via-primary/60 to-transparent"
          aria-hidden
        />
        <button type="button" onClick={() => setPanel("account")} className="mx-auto mt-4 inline-flex items-center gap-2 border border-primary/30 bg-black/25 px-3 py-2 text-xs uppercase tracking-wider text-primary">
          <Coins className="size-4" />
          {account.gold + " ouro"}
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
                      : m.id === "ruptura"
                        ? onRuptura()
                        : m.id === "training"
                        ? onTraining()
                        : m.id === "tavern"
                          ? onTavern()
                          : setPanel(m.id)
              }
              className="mode-button px-4 py-4 text-center font-display text-xl"
            >
              <span className="inline-flex items-center justify-center gap-2">
                {m.label}
                {m.id === "ruptura" && <span className="border border-primary/70 bg-primary/15 px-1.5 py-0.5 text-[9px] leading-none tracking-[0.16em] text-primary">NOVO</span>}
              </span>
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
              {panel === "online" ? "Online" : panel === "account" ? "Conta do jogador" : panel === "ranking" ? "Ranking" : "Configurações"}
            </h2>
          </div>
          {panel === "settings" && <SettingsPanel onDebug={onDebug} />}
          {panel === "account" && <AccountPanel />}
          {panel === "online" && <OnlinePanel />}
          {panel === "ranking" && <RankingPanel />}
        </section>
      )}
    </div>
  );
}
