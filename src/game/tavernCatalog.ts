export type TavernCategory = "skins" | "characters" | "arenas" | "music";
export type SkinRarity = "legendary" | "epic" | "special" | "alternative";

export const SKIN_RARITY_PRICES: Readonly<Record<SkinRarity, number>> = {
  legendary: 700,
  epic: 300,
  special: 300,
  alternative: 100,
};

export interface TavernItem {
  id: string;
  category: TavernCategory;
  name: string;
  description: string;
  price: number;
  targetId: string;
  characterId?: string;
  rarity?: SkinRarity;
  youtubeId?: string;
  origin?: string;
}

export interface SkinPalette {
  skin?: number;
  torso?: number;
  arms?: number;
  legs?: number;
}

const CORE_ITEMS: TavernItem[] = [
  { id: "skin:claire:crimson", category: "skins", name: "Nêmesis Carmesim", description: "Uma paleta rubra para a alquimista de sangue.", price: 300, targetId: "skin:claire:crimson", characterId: "claire" },
  { id: "skin:guts:ashen", category: "skins", name: "Lobo Cinzento", description: "A armadura de Guts ganha tons de cinza e aço frio.", price: 300, targetId: "skin:guts:ashen", characterId: "guts" },
  { id: "skin:severino:watcher", category: "skins", name: "Vigia Carmesim", description: "Tons escuros e vinho inspirados no observador.", price: 300, targetId: "skin:severino:watcher", characterId: "severino" },
  { id: "skin:darkkano:void", category: "skins", name: "Vazio Violeta", description: "Uma presença violeta para o samurai negro.", price: 300, targetId: "skin:darkkano:void", characterId: "darkkano" },
  { id: "skin:ember:blueflame", category: "skins", name: "Chama Azul", description: "O prodígio do fogo assume uma paleta de chamas azuis.", price: 300, targetId: "skin:ember:blueflame", characterId: "ember" },

  { id: "skin:claire:ivory", category: "skins", name: "Voto de Marfim", description: "Véus claros e tons de porcelana para a alquimista.", price: 300, targetId: "skin:claire:ivory", characterId: "claire" },
  { id: "skin:guts:berserker", category: "skins", name: "Fúria Escarlate", description: "Aço escurecido e detalhes de vermelho profundo.", price: 300, targetId: "skin:guts:berserker", characterId: "guts" },
  { id: "skin:severino:ivory", category: "skins", name: "Oráculo de Marfim", description: "Uma variação pálida e dourada do Rei Demônio.", price: 300, targetId: "skin:severino:ivory", characterId: "severino" },
  { id: "skin:darkkano:eclipse", category: "skins", name: "Eclipse Carmesim", description: "Violeta profundo, carvão e marcas rubras.", price: 300, targetId: "skin:darkkano:eclipse", characterId: "darkkano" },
  { id: "skin:ember:ash", category: "skins", name: "Cinzas do Dragão", description: "Uma armadura de carvão com brasas alaranjadas.", price: 300, targetId: "skin:ember:ash", characterId: "ember" },

  { id: "skin:kahel:abyss", category: "skins", name: "Abismo Vivo", description: "Uma presença sombria marcada por tons de violeta.", price: 300, targetId: "skin:kahel:abyss", characterId: "kahel" },
  { id: "skin:kahel:ashen", category: "skins", name: "Príncipe das Cinzas", description: "Cinza, osso e bronze envelhecido.", price: 300, targetId: "skin:kahel:ashen", characterId: "kahel" },
  { id: "skin:wanheada:obsidian", category: "skins", name: "Obsidiana", description: "Uma paleta escura com reflexos de brasa.", price: 300, targetId: "skin:wanheada:obsidian", characterId: "wanheada" },
  { id: "skin:wanheada:ember", category: "skins", name: "Dança das Brasas", description: "Vermelho vivo e cobre incandescente.", price: 300, targetId: "skin:wanheada:ember", characterId: "wanheada" },
  { id: "skin:zahir:royal", category: "skins", name: "Realeza Turquesa", description: "Uma variação régia em azul e ouro.", price: 300, targetId: "skin:zahir:royal", characterId: "zahir" },
  { id: "skin:zahir:reef", category: "skins", name: "Náufrago do Recife", description: "Tons oceânicos e couro desgastado.", price: 300, targetId: "skin:zahir:reef", characterId: "zahir" },
  { id: "skin:john:storm", category: "skins", name: "Olho da Tempestade", description: "Azul elétrico e grafite para o Avatar.", price: 300, targetId: "skin:john:storm", characterId: "john" },
  { id: "skin:john:earth", category: "skins", name: "Guardião da Terra", description: "Verde mineral, areia e pedra.", price: 300, targetId: "skin:john:earth", characterId: "john" },
  { id: "skin:john:avatar", category: "skins", name: "Avatar Jhon", description: "O mestre dos quatro elementos veste as cores dos Nômades do Ar e leva seu planador para a batalha.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:john:avatar", characterId: "john", rarity: "legendary" },
  { id: "skin:john:lucy", category: "skins", name: "Lucy", description: "Cabelos loiros longos, vestido preto com renda, gargantilha e cruzes prateadas, com efeitos elementais.", price: SKIN_RARITY_PRICES.special, targetId: "skin:john:lucy", characterId: "john", rarity: "special" },
  { id: "skin:bruce:iron", category: "skins", name: "Punho de Ferro", description: "Aço frio e couro negro para o veterano.", price: 300, targetId: "skin:bruce:iron", characterId: "bruce" },
  { id: "skin:bruce:veteran", category: "skins", name: "Cicatrizes de Guerra", description: "Tons militares gastos pelo tempo.", price: 300, targetId: "skin:bruce:veteran", characterId: "bruce" },
  { id: "skin:bruce:monster-hunter", category: "skins", name: "Caçador de Monstros", description: "Armadura lendária marcada por batalhas, cabelos e barba bem grisalhos, olhos amarelos, pingente de urso e espada nas costas.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:bruce:monster-hunter", characterId: "bruce", rarity: "legendary" },
  { id: "skin:kryde:chrono", category: "skins", name: "Cronarca", description: "O Senhor do Tempo assume tons de bronze e azul.", price: 300, targetId: "skin:kryde:chrono", characterId: "kryde" },
  { id: "skin:kryde:ghost", category: "skins", name: "Fantasma de Aço", description: "Uma silhueta fria em branco e chumbo.", price: 300, targetId: "skin:kryde:ghost", characterId: "kryde" },
  { id: "skin:draella:moon", category: "skins", name: "Caçadora Lunar", description: "Prata, azul noturno e couro escuro.", price: 300, targetId: "skin:draella:moon", characterId: "draella" },
  { id: "skin:draella:thorn", category: "skins", name: "Espinhos da Mata", description: "Verde profundo e tons terrosos.", price: 300, targetId: "skin:draella:thorn", characterId: "draella" },
  { id: "skin:yukio:midnight", category: "skins", name: "Chama da Meia-Noite", description: "O fogo azul contrasta com uma armadura escura.", price: 300, targetId: "skin:yukio:midnight", characterId: "yukio" },
  { id: "skin:yukio:crystal", category: "skins", name: "Cristal Boreal", description: "Branco, azul glacial e brilho de gelo.", price: 300, targetId: "skin:yukio:crystal", characterId: "yukio" },
  { id: "skin:valefor:twilight", category: "skins", name: "Crepúsculo", description: "Uma mistura de luz pálida e sombra violeta.", price: 300, targetId: "skin:valefor:twilight", characterId: "valefor" },
  { id: "skin:valefor:golden", category: "skins", name: "Aurora Dourada", description: "Dourado antigo e vinho para Luz e Sombra.", price: 300, targetId: "skin:valefor:golden", characterId: "valefor" },
  { id: "skin:inosuke:boar", category: "skins", name: "Fera das Montanhas", description: "Uma paleta selvagem de pedra e couro.", price: 300, targetId: "skin:inosuke:boar", characterId: "inosuke" },
  { id: "skin:inosuke:scarlet", category: "skins", name: "Javali Escarlate", description: "Marrom escuro com detalhes vermelhos.", price: 300, targetId: "skin:inosuke:scarlet", characterId: "inosuke" },

  { id: "skin:glando:frostbite", category: "skins", name: "Mordida Boreal", description: "Gelo profundo e azul glacial para o Coração de Gelo.", price: 300, targetId: "skin:glando:frostbite", characterId: "glando" },
  { id: "skin:brunj:nebula", category: "skins", name: "Corsário Nebular", description: "Branco estelar e azul cósmico para o pirata espacial.", price: 300, targetId: "skin:brunj:nebula", characterId: "brunj" },
  { id: "skin:misty:golden-dawn", category: "skins", name: "Aurora Dourada", description: "Ouro claro e tons solares para a Arqueira Dourada.", price: 300, targetId: "skin:misty:golden-dawn", characterId: "misty" },
  { id: "skin:lucifer:fallen-angel", category: "skins", name: "Anjo Caído", description: "Marfim queimado e vermelho infernal para Lúcifer.", price: 300, targetId: "skin:lucifer:fallen-angel", characterId: "lucifer" },

  { id: "character:kahel", category: "characters", name: "Khael", description: "Desbloqueia o Lado Sombrio para todos os modos compatíveis.", price: 850, targetId: "kahel" },
  { id: "character:kryde", category: "characters", name: "Kryde", description: "Desbloqueia o Senhor do Tempo.", price: 950, targetId: "kryde" },
  { id: "character:glando", category: "characters", name: "Glando", description: "Desbloqueia o Coração de Gelo.", price: 1200, targetId: "glando" },
  { id: "character:brunj", category: "characters", name: "Brunj", description: "Desbloqueia o Pirata do Espaço.", price: 1200, targetId: "brunj" },
  { id: "character:misty", category: "characters", name: "Misty", description: "Desbloqueia a Arqueira Dourada.", price: 1200, targetId: "misty" },
  { id: "character:lucifer", category: "characters", name: "Lúcifer", description: "Desbloqueia o Anjo Caído.", price: 1600, targetId: "lucifer" },

  { id: "arena:aurin", category: "arenas", name: "Pátio de Aurin", description: "A arena clássica do reino. Mantida como a experiência padrão.", price: 0, targetId: "aurin" },
  { id: "arena:coliseu", category: "arenas", name: "Coliseu de Aurin", description: "Um anfiteatro de areia, pedra, arquibancadas e tochas acesas.", price: 0, targetId: "coliseu" },
  { id: "arena:campanarios", category: "arenas", name: "Campanário das Corujas", description: "Uma torre cinzenta sob tempestade roxa, com sinos, relâmpagos e chuva.", price: 0, targetId: "campanario-das-corujas" },
  { id: "arena:geada-vermelha", category: "arenas", name: "Geada", description: "Geada: complexo industrial abandonado, com contêineres, gelo, alarmes vermelhos e nevasca dinâmica.", price: 0, targetId: "operacao-geada-vermelha" },
  { id: "arena:ruinas-01", category: "arenas", name: "Espaço de Modelagem I", description: "Base vazia reservada para uma futura arena de ruínas.", price: 0, targetId: "arena-ruinas-01" },
  { id: "arena:astral-02", category: "arenas", name: "Espaço de Modelagem II", description: "Base vazia reservada para uma futura arena astral.", price: 0, targetId: "arena-astral-02" },
  { id: "arena:industrial-03", category: "arenas", name: "Espaço de Modelagem III", description: "Base vazia reservada para uma futura arena industrial.", price: 0, targetId: "arena-industrial-03" },
  { id: "arena:brunj", category: "arenas", name: "Torre de Brunj", description: "Uma torre sob o brilho frio da lua azul.", price: 700, targetId: "brunj" },
  { id: "arena:misty", category: "arenas", name: "Santuário de Misty", description: "Um campo branco e futurista banhado em luz azul.", price: 700, targetId: "misty" },
  { id: "arena:lucifer", category: "arenas", name: "Trono de Lúcifer", description: "Um cenário infernal que se transforma em cosmos.", price: 900, targetId: "lucifer" },

  { id: "music:battle-default", category: "music", name: "Trilha Padrão de Batalha", description: "A música padrão das lutas, já liberada para todos.", price: 0, targetId: "battle", youtubeId: "VVPUjo87jdc", origin: "Trilha padrão do jogo" },
  { id: "music:battle-alt", category: "music", name: "Ritmo de Combate Alternativo", description: "Trilha alternativa para as lutas comuns.", price: 10, targetId: "battleAlt", youtubeId: "W-gN-rUxtio", origin: "Trilha alternativa do jogo" },
  { id: "music:boss-brunj", category: "music", name: "Tema de Brunj — JoJo", description: "Tema de JoJo associado ao confronto contra Brunj.", price: 10, targetId: "bossBrunj", youtubeId: "NFjE5A4UAJI", origin: "JoJo’s Bizarre Adventure" },
  { id: "music:boss-misty", category: "music", name: "Tema de Misty", description: "Trilha do confronto contra Misty.", price: 10, targetId: "bossMisty", youtubeId: "89cJMTeqBEM", origin: "Trilha de chefe do jogo" },
  { id: "music:boss-glando", category: "music", name: "Tema de Glando", description: "Trilha do confronto contra Glando.", price: 10, targetId: "bossGlando", youtubeId: "S5jROs3A6F8", origin: "Trilha de chefe do jogo" },
  { id: "music:boss-lucifer", category: "music", name: "Tema de Lúcifer", description: "Trilha do confronto contra Lúcifer.", price: 10, targetId: "bossLucifer", youtubeId: "0I6A6byp2Hc", origin: "Trilha de chefe do jogo" },
  { id: "music:boss-rasga-mortalha", category: "music", name: "Raining Blood — Rasga Mortalha", description: "Slayer • Reign in Blood (1986). Tema de Rasga Mortalha.", price: 10, targetId: "bossRasgaMortalha", youtubeId: "CkaE237oiwE", origin: "Slayer — Reign in Blood (1986)" },
  { id: "music:boss-baba-yaga", category: "music", name: "Refuse / Resist — Baba Yaga", description: "Sepultura • Chaos A.D. (1993). Tema de Baba Yaga.", price: 10, targetId: "bossBabaYaga", youtubeId: "6ODNxy3YOPU", origin: "Sepultura — Chaos A.D. (1993)" },
  { id: "music:campanario", category: "music", name: "Campanário das Corujas", description: "Trilha associada à missão de Rasga Mortalha.", price: 10, targetId: "campanario", youtubeId: "CkaE237oiwE", origin: "Trilha da missão Campanário das Corujas" },
  { id: "music:geada", category: "music", name: "Operação Geada Vermelha", description: "Trilha associada à missão de Baba Yaga.", price: 10, targetId: "geada", youtubeId: "xX7V3ReOI8c", origin: "Trilha da missão Operação Geada Vermelha" },
];

/** Add new entries inside CORE_ITEMS: the Tavern UI discovers them automatically. */
export const TAVERN_ITEMS: readonly TavernItem[] = CORE_ITEMS;

export const SKIN_PALETTES: Record<string, SkinPalette> = {
  "skin:claire:crimson": { skin: 0xf0d1ce, torso: 0x5c0b1a, arms: 0x87142a, legs: 0x211018 },
  "skin:guts:ashen": { skin: 0xcab9aa, torso: 0x343943, arms: 0x4a4650, legs: 0x151c2a },
  "skin:severino:watcher": { skin: 0xe5c9b8, torso: 0x25111a, arms: 0x4f1429, legs: 0x100b14 },
  "skin:darkkano:void": { skin: 0xe0c7b3, torso: 0x32164b, arms: 0x55216f, legs: 0x180c25 },
  "skin:ember:blueflame": { skin: 0xe0cdbd, torso: 0x123c70, arms: 0x246cb5, legs: 0x0a1832 },
  "skin:claire:ivory": { skin: 0xf4dfd5, torso: 0xe8dfd0, arms: 0xcdbda8, legs: 0x3a2430 },
  "skin:guts:berserker": { skin: 0xd7c5b5, torso: 0x571923, arms: 0x76232b, legs: 0x171319 },
  "skin:severino:ivory": { skin: 0xf0d8bd, torso: 0xd8d0bd, arms: 0x9e8050, legs: 0x24202a },
  "skin:darkkano:eclipse": { skin: 0xcdb7a7, torso: 0x25111a, arms: 0x7d1d3a, legs: 0x09090d },
  "skin:ember:ash": { skin: 0xdac7b7, torso: 0x3c3434, arms: 0x9b3c1d, legs: 0x171a20 },
  "skin:kahel:abyss": { skin: 0xd8ae94, torso: 0x25133f, arms: 0x51236d, legs: 0x120d20 },
  "skin:kahel:ashen": { skin: 0xcab9aa, torso: 0x45434a, arms: 0x77717a, legs: 0x1b1b22 },
  "skin:wanheada:obsidian": { skin: 0x704228, torso: 0x17151d, arms: 0x3d1b2a, legs: 0x0d0d12 },
  "skin:wanheada:ember": { skin: 0x875234, torso: 0x6f1b16, arms: 0xc04a1b, legs: 0x28121a },
  "skin:zahir:royal": { skin: 0xd9a273, torso: 0x124d63, arms: 0x1b8ba0, legs: 0x14283a },
  "skin:zahir:reef": { skin: 0xc98c62, torso: 0x1c5552, arms: 0x3b7d70, legs: 0x202b30 },
  "skin:john:storm": { skin: 0xe3c7ad, torso: 0x173e7a, arms: 0x3274bf, legs: 0x12182a },
  "skin:john:earth": { skin: 0xd8b996, torso: 0x465b32, arms: 0x7c7542, legs: 0x29291d },
  "skin:bruce:iron": { skin: 0xe0c4aa, torso: 0x343d49, arms: 0x707985, legs: 0x171b22 },
  "skin:bruce:veteran": { skin: 0xd4b79c, torso: 0x4c5039, arms: 0x73704a, legs: 0x24251f },
  "skin:kryde:chrono": { skin: 0xe1c5a8, torso: 0x5b4b2c, arms: 0x9e8550, legs: 0x182b3a },
  "skin:kryde:ghost": { skin: 0xe1d9d0, torso: 0xb8c1c9, arms: 0x7a8795, legs: 0x20242b },
  "skin:draella:moon": { skin: 0xf0d7c4, torso: 0x26324c, arms: 0x667b9c, legs: 0x151c2a },
  "skin:draella:thorn": { skin: 0xe1c9b0, torso: 0x294331, arms: 0x6c7342, legs: 0x28251a },
  "skin:yukio:midnight": { skin: 0xe7d9d1, torso: 0x182b4c, arms: 0x205b91, legs: 0x0d1526 },
  "skin:yukio:crystal": { skin: 0xf3e9e3, torso: 0xc9e2ee, arms: 0x76b7d5, legs: 0x263b53 },
  "skin:valefor:twilight": { skin: 0x916342, torso: 0x2d224a, arms: 0x62508c, legs: 0x171526 },
  "skin:valefor:golden": { skin: 0x9c6b43, torso: 0x74602e, arms: 0xb79a4f, legs: 0x3b1a24 },
  "skin:inosuke:boar": { skin: 0xe9e4dc, torso: 0x51483d, arms: 0x8a8f98, legs: 0x2d261f },
  "skin:inosuke:scarlet": { skin: 0xe5ded4, torso: 0x67222b, arms: 0x9f3840, legs: 0x261c20 },
  "skin:glando:frostbite": { skin: 0x6d4b94, torso: 0x162d55, arms: 0x3978b8, legs: 0x10182b },
  "skin:brunj:nebula": { skin: 0x4f8f3d, torso: 0x18294b, arms: 0x486c9d, legs: 0x101624 },
  "skin:misty:golden-dawn": { skin: 0xf1e2d6, torso: 0x8b6a22, arms: 0xd1ad48, legs: 0x332614 },
  "skin:lucifer:fallen-angel": { skin: 0xf1ddcc, torso: 0x5b111d, arms: 0x8a2431, legs: 0x211014 },
};

export function getSkinPalette(skinId?: string): SkinPalette | undefined {
  return skinId ? SKIN_PALETTES[skinId] : undefined;
}
