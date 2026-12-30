export type TavernCategory = "skins" | "characters" | "arenas" | "music";

export interface TavernItem {
  id: string;
  category: TavernCategory;
  name: string;
  description: string;
  price: number;
  targetId: string;
  characterId?: string;
}

export interface SkinPalette {
  skin?: number;
  torso?: number;
  arms?: number;
  legs?: number;
}

/** First shop collection. New entries can be added without changing the shop UI. */
export const TAVERN_ITEMS: readonly TavernItem[] = [
  { id: "skin:claire:crimson", category: "skins", name: "Nêmesis Carmesim", description: "Uma paleta rubra para a alquimista de sangue.", price: 300, targetId: "skin:claire:crimson", characterId: "claire" },
  { id: "skin:guts:ashen", category: "skins", name: "Lobo Cinzento", description: "A armadura de Guts ganha tons de cinza e aço frio.", price: 300, targetId: "skin:guts:ashen", characterId: "guts" },
  { id: "skin:severino:watcher", category: "skins", name: "Vigia Carmesim", description: "Tons escuros e vinho inspirados no observador.", price: 350, targetId: "skin:severino:watcher", characterId: "severino" },
  { id: "skin:darkkano:void", category: "skins", name: "Vazio Violeta", description: "Uma presença violeta para o samurai negro.", price: 300, targetId: "skin:darkkano:void", characterId: "darkkano" },
  { id: "skin:ember:blueflame", category: "skins", name: "Chama Azul", description: "O prodígio do fogo assume uma paleta de chamas azuis.", price: 300, targetId: "skin:ember:blueflame", characterId: "ember" },

  { id: "character:kahel", category: "characters", name: "Khael", description: "Desbloqueia o Lado Sombrio para todos os modos compatíveis.", price: 850, targetId: "kahel" },
  { id: "character:kryde", category: "characters", name: "Kryde", description: "Desbloqueia o Senhor do Tempo.", price: 950, targetId: "kryde" },
  { id: "character:glando", category: "characters", name: "Glando", description: "Desbloqueia o Coração de Gelo.", price: 1200, targetId: "glando" },
  { id: "character:brunj", category: "characters", name: "Brunj", description: "Desbloqueia o Pirata do Espaço.", price: 1200, targetId: "brunj" },
  { id: "character:misty", category: "characters", name: "Misty", description: "Desbloqueia a Arqueira Dourada.", price: 1200, targetId: "misty" },
  { id: "character:lucifer", category: "characters", name: "Lúcifer", description: "Desbloqueia o Anjo Caído.", price: 1600, targetId: "lucifer" },

  { id: "arena:brunj", category: "arenas", name: "Torre de Brunj", description: "Uma torre sob o brilho frio da lua azul.", price: 700, targetId: "brunj" },
  { id: "arena:misty", category: "arenas", name: "Santuário de Misty", description: "Um campo branco e futurista banhado em luz azul.", price: 700, targetId: "misty" },
  { id: "arena:lucifer", category: "arenas", name: "Trono de Lúcifer", description: "Um cenário infernal que se transforma em cosmos.", price: 900, targetId: "lucifer" },

  { id: "music:battle-alt", category: "music", name: "Ritmo de Combate Alternativo", description: "Libera a trilha alternativa para as lutas comuns.", price: 350, targetId: "battleAlt" },
] as const;

/** Palette overrides affect the core 3D body while preserving each model's silhouette and accessories. */
export const SKIN_PALETTES: Record<string, SkinPalette> = {
  "skin:claire:crimson": { skin: 0xf0d1ce, torso: 0x5c0b1a, arms: 0x87142a, legs: 0x211018 },
  "skin:guts:ashen": { skin: 0xcab9aa, torso: 0x343943, arms: 0x4a4650, legs: 0x151c2a },
  "skin:severino:watcher": { skin: 0xe5c9b8, torso: 0x25111a, arms: 0x4f1429, legs: 0x100b14 },
  "skin:darkkano:void": { skin: 0xe0c7b3, torso: 0x32164b, arms: 0x55216f, legs: 0x180c25 },
  "skin:ember:blueflame": { skin: 0xe0cdbd, torso: 0x123c70, arms: 0x246cb5, legs: 0x0a1832 },
};

export function getSkinPalette(skinId?: string): SkinPalette | undefined {
  return skinId ? SKIN_PALETTES[skinId] : undefined;
}
