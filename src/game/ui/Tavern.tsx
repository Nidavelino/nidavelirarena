import { ArrowLeft, Check, Coins, Pause, Play, ShoppingBag } from "lucide-react";
import { useState } from "react";
import {
  equipTavernArena,
  equipTavernMusic,
  equipTavernSkin,
  purchaseTavernItem,
  useAccount,
} from "../account";
import { TAVERN_ITEMS, type TavernCategory, type TavernItem } from "../tavernCatalog";
import { useUnlocks } from "../unlocks";
import { usePortrait } from "../scene/CharacterPreview";
import { getCharacter } from "../sim/characters";

const SKIN_RARITY_LABELS = {
  legendary: "Lendária",
  epic: "Épica",
  special: "Especial",
  alternative: "Alternativa",
} as const;

const CATEGORIES: { id: TavernCategory; label: string }[] = [
  { id: "skins", label: "Skins" },
  { id: "characters", label: "Personagens" },
  { id: "arenas", label: "Arenas" },
  { id: "music", label: "Músicas" },
];

function TavernPortrait({ id, skinId, name }: { id: string; skinId?: string | undefined; name: string }) {
  const src = usePortrait(id, 128, skinId);
  return (
    <span className="block size-16 shrink-0 overflow-hidden border border-white/10 bg-black/60">
      {src ? <img src={src} alt={"Retrato de " + name} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center font-display text-primary">{name.slice(0, 1)}</span>}
    </span>
  );
}

export function Tavern({ onBack }: { onBack: () => void }) {
  const account = useAccount();
  const localUnlocks = useUnlocks();
  const [category, setCategory] = useState<TavernCategory>("skins");
  const [busyItem, setBusyItem] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("");
  const [previewTrackId, setPreviewTrackId] = useState<string | null>(null);

  const items = TAVERN_ITEMS.filter((item) => item.category === category);
  const ownsItem = (item: TavernItem) =>
    account.inventory.includes(item.id) ||
    (item.category === "arenas" && item.price === 0) ||
    (item.category === "music" && item.price === 0) ||
    (item.category === "characters" && localUnlocks.includes(item.targetId));

  const runItemAction = async (item: TavernItem) => {
    if (busyItem || account.loading) return;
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
    <div className="menu-sky fixed inset-0 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-5xl flex-col gap-5 px-4 py-5 sm:px-6">
        <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm">
            <ArrowLeft className="size-4" aria-hidden />
            Modos
          </button>
          <h1 className="truncate text-center font-display text-xl uppercase tracking-[0.3em] text-primary sm:text-2xl">Taverna</h1>
          <div className="flex items-center gap-1 border border-primary/40 bg-black/40 px-2 py-2 text-xs text-primary">
            <Coins className="size-4" />
            <span className="font-display tabular-nums">{account.gold}</span>
          </div>
        </header>

        <div className="panel flex flex-col gap-4 p-3 sm:p-4">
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
          <nav aria-label="Categorias da Taverna" className="grid grid-cols-4 border-b border-border">
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={category === item.id ? "border-b-2 border-primary px-1 py-3 font-display text-xs uppercase tracking-wider text-primary sm:text-sm" : "border-b-2 border-transparent px-1 py-3 font-display text-xs uppercase tracking-wider text-muted-foreground sm:text-sm"}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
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
              const disabled = Boolean(isBusy || account.loading || equipped || alreadyUnlocked);
              return (
                <article key={item.id} className="setting-row flex min-h-44 flex-col gap-3 p-4">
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
                          <h2 className="font-display text-base uppercase tracking-wider text-foreground">{item.name}</h2>
                          {item.rarity && <span className="border border-amber-400/40 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-widest text-amber-300">{SKIN_RARITY_LABELS[item.rarity]}</span>}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                    {equipped && <Check className="size-5 shrink-0 text-primary" aria-label="Em uso" />}
                  </div>
                  {item.category === "music" && item.youtubeId && (
                    <div className="flex flex-col gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewTrackId(previewTrackId === item.id ? null : item.id)}
                        className="flex items-center justify-center gap-2 border border-primary/50 bg-primary/10 px-3 py-2 font-display text-xs uppercase tracking-wider text-primary transition hover:bg-primary/20"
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
                      {owned ? "Adquirido" : item.price + " ouro"}
                    </span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => void runItemAction(item)}
                      className="border border-primary/60 bg-primary/10 px-3 py-2 font-display text-xs uppercase tracking-wider text-primary transition hover:bg-primary/20 disabled:cursor-default disabled:opacity-45"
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
