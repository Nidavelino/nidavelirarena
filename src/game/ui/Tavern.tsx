import { ArrowLeft, Check, Coins, Pause, Play, ShoppingBag, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  equipTavernArena,
  equipTavernMusic,
  equipTavernSkin,
  purchaseTavernItem,
  useAccount,
} from "../account";
import { TAVERN_ITEMS, type SkinRarity, type TavernCategory, type TavernItem } from "../tavernCatalog";
import { useUnlocks } from "../unlocks";
import { usePortrait } from "../scene/CharacterPreview";
import { getCharacter } from "../sim/characters";
import { setSettings, useSettings } from "../settings";

const SKIN_RARITY_LABELS: Record<SkinRarity, string> = {
  legendary: "Lendária",
  epic: "Especial",
  special: "Especial",
  alternative: "Básica",
  basic: "Básica",
};

const SKIN_RARITY_STARS: Record<SkinRarity, number> = {
  legendary: 5,
  epic: 2,
  special: 2,
  alternative: 1,
  basic: 1,
};

const CATEGORIES: { id: TavernCategory; label: string }[] = [
  { id: "skins", label: "Skins" },
  { id: "characters", label: "Avatares" },
  { id: "arenas", label: "Arenas" },
  { id: "music", label: "Músicas" },
];


const ARENA_ART: Record<string, { sky: string; ground: string; glow: string; moon: string }> = {
  aurin: { sky: "#171d29", ground: "#262a30", glow: "#f3a36c", moon: "#d7dbea" },
  coliseu: { sky: "#82634b", ground: "#342a24", glow: "#f7b45a", moon: "#fff0cb" },
  "campanario-das-corujas": { sky: "#24133a", ground: "#191323", glow: "#bb8aff", moon: "#e7d9ff" },
  observatorio: { sky: "#07132e", ground: "#101b3d", glow: "#6aa7ff", moon: "#d8e6ff" },
  arcanium: { sky: "#17122e", ground: "#111020", glow: "#9c8cff", moon: "#e5dcff" },
  "operacao-geada-vermelha": { sky: "#9cb4c9", ground: "#273746", glow: "#f43f5e", moon: "#f4f8ff" },
  "arena-ruinas-01": { sky: "#4c5260", ground: "#252935", glow: "#d7b68b", moon: "#e7e3d6" },
  "arena-astral-02": { sky: "#101735", ground: "#090d1d", glow: "#8b9cff", moon: "#d8dcff" },
  "arena-industrial-03": { sky: "#6a5847", ground: "#292725", glow: "#e5a45c", moon: "#ffe1b3" },
  brunj: { sky: "#101c43", ground: "#11182a", glow: "#69a9ff", moon: "#d8e6ff" },
  misty: { sky: "#a9c5df", ground: "#344f6c", glow: "#67e8f9", moon: "#f6fdff" },
  lucifer: { sky: "#2b0709", ground: "#10070d", glow: "#ff5a1f", moon: "#ffc1a8" },
};

function ArenaArtwork({ targetId, name }: { targetId: string; name: string }) {
  const art = ARENA_ART[targetId] ?? ARENA_ART["aurin"]!;
  const tower = targetId === "campanario-das-corujas";
  const observatory = targetId === "observatorio" || targetId === "brunj";
  const coliseum = targetId === "coliseu";
  const factory = targetId === "operacao-geada-vermelha" || targetId === "arena-industrial-03";
  const sanctuary = targetId === "arcanium" || targetId === "misty";
  const volcanic = targetId === "lucifer";
  const ruins = targetId === "arena-ruinas-01" || targetId === "arena-astral-02";

  return (
    <div
      role="img"
      aria-label={"Prévia visual da arena " + name}
      className="relative isolate h-40 w-full overflow-hidden border border-white/10 sm:h-44"
      style={{ background: "linear-gradient(180deg, " + art.sky + " 0%, " + art.ground + " 100%)" }}
    >
      <svg viewBox="0 0 640 220" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <circle cx="500" cy="48" r="27" fill={art.moon} opacity="0.75" />
        <circle cx="500" cy="48" r="42" fill={art.moon} opacity="0.12" />
        <path d="M0 145 L80 115 L150 145 L225 108 L290 144 L370 105 L445 143 L520 113 L640 145 L640 220 L0 220Z" fill={art.ground} opacity="0.9" />
        {observatory && (
          <g fill="none" stroke={art.glow} strokeWidth="4" opacity="0.9">
            <ellipse cx="320" cy="150" rx="205" ry="34" transform="rotate(-12 320 150)" />
            <ellipse cx="320" cy="150" rx="150" ry="25" transform="rotate(18 320 150)" opacity="0.55" />
            <path d="M210 155 L250 112 L390 112 L430 155 L400 184 L240 184Z" fill="#111a31" strokeWidth="5" />
            <path d="M275 112 L295 76 L345 76 L365 112 M300 76 L320 45 L340 76" fill="#111a31" />
            <path d="M0 200 L170 174 L235 190 L320 170 L410 190 L470 174 L640 200" strokeWidth="7" />
            <circle cx="320" cy="45" r="5" fill={art.moon} />
          </g>
        )}
        {tower && (
          <g fill="#10121b" stroke={art.glow} strokeOpacity="0.4" strokeWidth="3">
            <path d="M235 204 V68 H275 V42 H290 V68 H330 V204Z" />
            <path d="M220 72 L255 24 L300 72Z" />
            <path d="M322 204 V98 H355 V72 H370 V98 H400 V204Z" />
            <path d="M310 102 L350 60 L390 102Z" />
            <path d="M252 98 H263 V125 H252Z M300 98 H311 V125 H300Z M340 125 H351 V151 H340Z M375 125 H386 V151 H375Z" fill={art.glow} />
          </g>
        )}
        {coliseum && (
          <g fill="none" stroke="#211a17" strokeWidth="15" opacity="0.95">
            <path d="M70 205 A250 175 0 0 1 570 205" />
            <path d="M115 205 A205 135 0 0 1 525 205" />
            <path d="M160 205 A160 98 0 0 1 480 205" />
          </g>
        )}
        {factory && (
          <g fill="#1e2933" stroke={art.glow} strokeOpacity="0.6" strokeWidth="3">
            <path d="M95 205 V92 H205 V205Z M215 205 V118 H330 V205Z M340 205 V75 H480 V205Z" />
            <path d="M130 92 V38 H160 V92 M390 75 V20 H420 V75" />
            <path d="M115 125 H185 V150 H115Z M240 148 H305 V172 H240Z M370 105 H450 V132 H370Z" fill={art.glow} opacity="0.45" />
            <path d="M0 198 Q130 168 250 198 T640 194" fill="none" stroke="#f4f8ff" strokeWidth="8" opacity="0.65" />
          </g>
        )}
        {volcanic && (
          <g>
            <path d="M0 170 L75 115 L130 145 L205 75 L275 150 L355 65 L430 145 L520 90 L640 165 V220 H0Z" fill="#171012" stroke="#69221b" strokeWidth="4" />
            <path d="M155 116 L205 75 L246 120 M305 110 L355 65 L402 115 M475 126 L520 90 L560 132" fill="none" stroke={art.glow} strokeWidth="7" />
            <path d="M0 205 Q100 185 190 204 T380 200 T640 204" fill="none" stroke="#ff3b1f" strokeWidth="13" opacity="0.9" />
            <path d="M0 214 Q120 197 250 214 T500 211 T640 214" fill="none" stroke="#ffb02e" strokeWidth="4" />
          </g>
        )}
        {sanctuary && (
          <g fill="#d9f4ff" stroke={art.glow} strokeWidth="4">
            <path d="M110 205 L160 70 L205 205Z M235 205 L285 38 L330 205Z M365 205 L420 70 L465 205Z" opacity="0.82" />
            <path d="M0 188 Q150 160 300 188 T640 185" fill="none" stroke="#b9ecff" strokeWidth="12" />
          </g>
        )}
        {!tower && !observatory && !coliseum && !factory && !sanctuary && !volcanic && (
          <g fill="#111722" stroke={art.glow} strokeOpacity="0.55" strokeWidth="3">
            <path d="M80 205 V90 H115 V205 M125 205 V65 H163 V205 M475 205 V75 H512 V205 M525 205 V105 H560 V205" />
            {ruins && <path d="M215 205 V135 L250 105 L285 135 V205 M330 205 V125 L365 92 L405 125 V205" />}
            {!ruins && <path d="M205 205 V142 H435 V205Z M245 142 V105 H395 V142Z" />}
          </g>
        )}
        <path d="M0 204 Q140 190 260 204 T640 200" fill="none" stroke={art.glow} strokeOpacity="0.8" strokeWidth="3" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-3 pb-2 pt-6">
        <span className="font-display text-[9px] uppercase tracking-[0.2em] text-white/80">Prévia do campo de batalha</span>
      </div>
    </div>
  );
}

function TavernPortrait({ id, skinId, name }: { id: string; skinId?: string | undefined; name: string }) {
  const element = useRef<HTMLSpanElement | null>(null);
  const [visible, setVisible] = useState(false);
  const src = usePortrait(id, 128, skinId, visible);

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "180px 0px", threshold: 0.01 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <span ref={element} className="block size-14 shrink-0 overflow-hidden border border-white/10 bg-black/60 sm:size-16">
      {src ? <img src={src} alt={"Retrato de " + name} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center font-display text-primary">{name.slice(0, 1)}</span>}
    </span>
  );
}

export function Tavern({ onBack }: { onBack: () => void }) {
  const account = useAccount();
  const localUnlocks = useUnlocks();
  const settings = useSettings();
  const [category, setCategory] = useState<TavernCategory>("skins");
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);

  // Retired skins stay in the ownership catalog so existing buyers can equip them.
  const categoryItems = TAVERN_ITEMS.filter((item) =>
    item.category === category && item.id !== "skin:bruce:cavaleiro"
  );
  // Hide an exact repeated YouTube track (the Campanário entry repeats Rasga Mortalha).
  const uniqueItems = categoryItems.filter((item, index, all) => {
    if (category !== "music") return true;
    // Keep mission soundtrack entries out of the shop list; boss themes stay available once each.
    if (item.id === "music:campanario" || item.id === "music:geada") return false;
    return !item.youtubeId ||
      all.findIndex((candidate) =>
        candidate.id !== "music:campanario" &&
        candidate.id !== "music:geada" &&
        candidate.youtubeId === item.youtubeId
      ) === index;
  });
  const items = category === "skins"
    ? (() => {
        // Keep every character's skins together. Bruce and Draella lead the list.
        const encounteredCharacters = [...new Set(
          uniqueItems
            .filter((item) => item.characterId)
            .map((item) => item.characterId!)
        )];
        const preferredCharacters = ["bruce", "draella"];
        const characterOrder = [
          ...preferredCharacters.filter((id) => encounteredCharacters.includes(id)),
          ...encounteredCharacters.filter((id) => !preferredCharacters.includes(id)),
        ];
        const rank = new Map(characterOrder.map((id, index) => [id, index]));
        const counts = new Map<string, number>();
        const offered = uniqueItems.filter(({ characterId }) => {
          if (!characterId) return false;
          const count = counts.get(characterId) ?? 0;
          counts.set(characterId, count + 1);
          return count < 2;
        });
        return offered.sort((a, b) => {
          const rankA = a.characterId ? (rank.get(a.characterId) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER;
          const rankB = b.characterId ? (rank.get(b.characterId) ?? Number.MAX_SAFE_INTEGER) : Number.MAX_SAFE_INTEGER;
          return rankA - rankB;
        });
      })()
    : uniqueItems;
  const ownsItem = (item: TavernItem) =>
    account.inventory.includes(item.id) ||
    (item.category === "arenas" && item.price === 0) ||
    (item.category === "music" && item.price === 0) ||
    (item.category === "characters" && localUnlocks.includes(item.targetId));

  const runItemAction = async (item: TavernItem) => {
    if (busyItem || account.loading || item.comingSoon) return;
    setBusyItem(item.id);
    setFeedback("");
    try {
      if (!ownsItem(item)) {
        await purchaseTavernItem(item.id);
        setFeedback(item.name + " comprado.");
      } else if (item.category === "skins" && item.characterId) {
        await equipTavernSkin(item.characterId, item.id);
        setFeedback(item.name + " equipado.");
      } else if (item.category === "music") {
        await equipTavernMusic(item.targetId);
        setFeedback("Trilha equipada para as lutas comuns.");
      } else if (item.category === "arenas") {
        await equipTavernArena(item.targetId);
        setFeedback(item.name + " selecionada.");
      }
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível concluir essa ação.");
    } finally {
      setBusyItem(null);
    }
  };

  const restoreDefaultSkin = async (item: TavernItem) => {
    if (!item.characterId || busyItem || account.loading) return;
    setBusyItem(item.id);
    setFeedback("");
    try {
      await equipTavernSkin(item.characterId, "default");
      setFeedback("Aparência original restaurada.");
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : "Não foi possível restaurar a aparência.");
    } finally {
      setBusyItem(null);
    }
  };

  return (
    <div className="menu-sky fixed inset-0 overflow-y-auto overscroll-contain">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-4 px-3 py-3 sm:gap-5 sm:px-6 sm:py-5">
        <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3">
          <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm">
            <ArrowLeft className="size-4" aria-hidden />
            Modos
          </button>
          <h1 className="truncate text-center font-display text-xl uppercase tracking-[0.3em] text-primary sm:text-2xl">Taverna</h1>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSettings({ music: !settings.music })}
              aria-label={settings.music ? "Silenciar música da Taverna" : "Ativar música da Taverna"}
              title={settings.music ? "Silenciar música da Taverna" : "Ativar música da Taverna"}
              className="flex min-h-10 items-center justify-center gap-1.5 border border-border bg-black/40 px-2 text-[10px] uppercase tracking-wider text-muted-foreground transition hover:border-primary hover:text-primary sm:px-3 sm:text-xs"
            >
              {settings.music ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
              <span>Música</span>
            </button>
            <div className="flex items-center gap-1 border border-primary/40 bg-black/40 px-2 py-2 text-xs text-primary">
              <Coins className="size-4" />
              <span className="font-display tabular-nums">{account.gold}</span>
            </div>
          </div>
        </header>

        <div className="panel flex flex-col gap-4 p-3 sm:gap-5 sm:p-4">
          <p className="text-center text-sm text-muted-foreground">
            Um lugar para adquirir visuais, aliados, campos de batalha e trilhas para sua coleção.
          </p>
          {account.guestMode && (
            <div className="flex items-start gap-3 border border-primary/30 bg-primary/5 p-3">
              <ShoppingBag className="mt-0.5 size-5 shrink-0 text-primary" />
              <p className="text-xs leading-relaxed text-muted-foreground">
                <strong className="text-primary">Modo visitante ativo.</strong> Suas moedas, compras e escolhas ficam salvas neste aparelho. Quando criar ou acessar uma conta, o jogo tentará transferir esse progresso para ela.
              </p>
            </div>
          )}
          <nav aria-label="Categorias da Taverna" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={category === item.id ? "min-h-12 min-w-0 border border-primary/60 bg-primary/10 px-3 py-3 text-center font-display text-xs uppercase tracking-wider text-primary sm:text-sm" : "min-h-12 min-w-0 border border-border bg-black/20 px-3 py-3 text-center font-display text-xs uppercase tracking-wider text-muted-foreground transition hover:border-primary/40 sm:text-sm"}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const owned = ownsItem(item);
              const equipped =
                (item.category === "skins" && item.characterId && account.loadouts[item.characterId] === item.id) ||
                (item.category === "music" && account.equippedMusic === item.targetId) ||
                (item.category === "arenas" && account.selectedArena === item.targetId);
              const alreadyUnlocked = item.category === "characters" && owned;
              const actionLabel = equipped
                ? "Em uso"
                : alreadyUnlocked
                  ? "Desbloqueado"
                  : item.category === "arenas" && owned
                    ? "Selecionar"
                    : owned
                      ? "Equipar"
                      : "Comprar";
              const isBusy = busyItem === item.id;
              const disabled = Boolean(item.comingSoon || isBusy || account.loading || equipped || alreadyUnlocked);
              return (
                <article key={item.id} className="setting-row flex min-h-0 flex-col gap-3.5 p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      {(item.category === "skins" && item.characterId || item.category === "characters") && (
                        <TavernPortrait
                          id={item.category === "skins" ? item.characterId! : item.targetId}
                          skinId={item.category === "skins" ? item.id : undefined}
                          name={getCharacter(item.category === "skins" ? item.characterId! : item.targetId).name}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="break-words font-display text-sm leading-snug uppercase tracking-wider text-foreground sm:text-base">{item.name}</h2>
                          {item.rarity && <span className="border border-amber-400/40 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-amber-300" title={SKIN_RARITY_LABELS[item.rarity]}><span aria-label={SKIN_RARITY_STARS[item.rarity] + " estrelas"}>{"★".repeat(SKIN_RARITY_STARS[item.rarity])}</span>{" "}{SKIN_RARITY_LABELS[item.rarity]}</span>}
                        </div>
                        {item.description && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>}
                      </div>
                    </div>
                    {equipped && <Check className="size-5 shrink-0 text-primary" aria-label="Em uso" />}
                  </div>
                  {item.category === "arenas" && <ArenaArtwork targetId={item.targetId} name={item.name} />}
                  {item.category === "music" && item.youtubeId && (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewTrackId(previewTrackId === item.id ? null : item.id)}
                        className="flex min-h-11 items-center justify-center gap-2 border border-primary/50 bg-primary/10 px-3 py-2 font-display text-xs uppercase tracking-wider text-primary transition hover:bg-primary/20"
                        aria-label={previewTrackId === item.id ? "Parar prévia de " + item.name : "Ouvir prévia de " + item.name}
                      >
                        {previewTrackId === item.id ? <Pause className="size-4" /> : <Play className="size-4" />}
                        {previewTrackId === item.id ? "Parar prévia" : "Ouvir prévia"}
                      </button>
                      {previewTrackId === item.id && (
                        <div className="aspect-video overflow-hidden border border-white/10 bg-black">
                          <iframe
                            title={"Prévia: " + item.name}
                            src={"https://www.youtube-nocookie.com/embed/" + item.youtubeId + "?autoplay=1&controls=1&rel=0"}
                            className="h-full w-full"
                            allow="autoplay; encrypted-media; picture-in-picture"
                            allowFullScreen
                          />
                        </div>
                      )}
                      {item.origin && <p className="text-[10px] text-muted-foreground">{item.origin}</p>}
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1 text-sm text-primary">
                      <Coins className="size-4" />
                      {item.comingSoon ? "Em breve" : owned ? "Adquirido" : item.price + " moedas"}
                    </span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => void runItemAction(item)}
                      className="min-h-11 border border-primary/60 bg-primary/10 px-4 py-2 font-display text-xs uppercase tracking-wider text-primary transition hover:bg-primary/20 disabled:cursor-default disabled:opacity-45"
                    >
                      {isBusy ? "..." : actionLabel}
                    </button>
                  </div>
                  {equipped && item.category === "skins" && item.characterId && (
                    <button
                      type="button"
                      disabled={account.loading || busyItem !== null}
                      onClick={() => void restoreDefaultSkin(item)}
                      className="border border-border px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                      Usar aparência original
                    </button>
                  )}
                </article>
              );
            })}
          </div>
          {(feedback || account.message) && (
            <p role="status" className="border-t border-border pt-3 text-center text-xs text-muted-foreground">
              {feedback || account.message}
            </p>
          )}
        </div>
        <p className="text-center text-[11px] uppercase tracking-widest text-muted-foreground">
          Ouro é obtido ao concluir combates. O modo visitante salva o progresso neste aparelho.
        </p>
      </div>
    </div>
  );
}
