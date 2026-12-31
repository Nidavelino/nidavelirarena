export type TavernCategory = "skins" | "characters" | "arenas" | "music";
export type SkinRarity = "legendary" | "epic" | "special" | "alternative" | "basic";

export const SKIN_RARITY_PRICES: Readonly<Record<SkinRarity, number>> = {
  basic: 150,
  alternative: 150,
  epic: 250,
  special: 250,
  legendary: 700,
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
  comingSoon?: boolean;
}

export interface SkinPalette {
  skin?: number;
  torso?: number;
  arms?: number;
  legs?: number;
}

const CORE_ITEMS: TavernItem[] = [
  { id: "skin:claire:crimson", category: "skins", name: "Nêmesis Carmesim", description: "Uma paleta rubra para a alquimista de sangue.", price: SKIN_RARITY_PRICES.special, targetId: "skin:claire:crimson", characterId: "claire", rarity: "special" },
  { id: "skin:claire:chapeuzinho", category: "skins", name: "Chapeuzinho Vermelho", description: "Capuz e capa escarlates, cesta na mão e uma forma lupina aterradora.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:claire:chapeuzinho", characterId: "claire", rarity: "legendary" },
  { id: "skin:claire:peste", category: "skins", name: "Médica da Peste", description: "Sobretudo de couro escuro, máscara de bico com lentes rubras e cicatrizes alquímicas verdes.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:claire:peste", characterId: "claire", rarity: "epic" },
  { id: "skin:guts:ashen", category: "skins", name: "Lobo Cinzento", description: "A armadura de Guts ganha tons de cinza e aço frio.", price: SKIN_RARITY_PRICES.special, targetId: "skin:guts:ashen", characterId: "guts", rarity: "special" },
  { id: "skin:severino:watcher", category: "skins", name: "Vigia Carmesim", description: "Tons escuros e vinho inspirados no observador.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:watcher", characterId: "severino", rarity: "special" },
  { id: "skin:severino:invocador", category: "skins", name: "Severino — Invocador", description: "Manto de sombras líquidas sem pés, cabelo pálido, tentáculos de sombra e fragmentos glitch ciano, magenta e violeta.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:invocador", characterId: "severino", rarity: "special" },
  { id: "skin:severino:cangaceiro", category: "skins", name: "Severino — Cangaceiro", description: "Gibão e chapéu de couro ornamentado, lenço vermelho, cartucheira de latão, peixeira, carabina e miragem glitch do sertão.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:cangaceiro", characterId: "severino", rarity: "special" },
  { id: "skin:severino:cultista", category: "skins", name: "Severino — Cultista", description: "Manto carmesim remendado com runas, chapéu de bruxo escalonado, olhos de brasa, ombreiras espinhadas e barra flamejante.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:cultista", characterId: "severino", rarity: "special" },
  { id: "skin:darkkano:void", category: "skins", name: "Vazio Violeta", description: "Uma presença violeta para o samurai negro.", price: SKIN_RARITY_PRICES.special, targetId: "skin:darkkano:void", characterId: "darkkano", rarity: "special" },
  { id: "skin:ember:blueflame", category: "skins", name: "Chama Azul", description: "O prodígio do fogo assume uma paleta de chamas azuis.", price: SKIN_RARITY_PRICES.special, targetId: "skin:ember:blueflame", characterId: "ember", rarity: "special" },
  { id: "skin:ember:trunks", category: "skins", name: "Ember — Guerreiro do Amanhã", description: "Jaqueta azul de combate, espada nas costas e aura dourada. O cabelo lilás se transforma em dourado e relâmpagos azuis surgem conforme o Superaquecimento aumenta.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:ember:trunks", characterId: "ember", rarity: "legendary" },
  { id: "skin:ember:forjador", category: "skins", name: "Ember — Forjador", description: "Motoqueiro infernal com jaqueta de couro, caveira em chamas, espada ardente, correntes flutuantes e escapamentos que acendem durante o voo. A transformação acompanha o Superaquecimento.", price: SKIN_RARITY_PRICES.special, targetId: "skin:ember:forjador", characterId: "ember", rarity: "special" },

  { id: "skin:claire:sangue-gelido", category: "skins", name: "Sangue Gélido", description: "Claire libera sua forma monstruosa: chifres, presas, garras e cauda de cristal carmesim, com transformação gradual.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:claire:sangue-gelido", characterId: "claire", rarity: "legendary" },
  { id: "skin:claire:ivory", category: "skins", name: "Voto de Marfim", description: "Véus claros e tons de porcelana para a alquimista.", price: SKIN_RARITY_PRICES.special, targetId: "skin:claire:ivory", characterId: "claire", rarity: "special" },
  { id: "skin:guts:berserker", category: "skins", name: "Fúria Escarlate", description: "Aço escurecido e detalhes de vermelho profundo.", price: SKIN_RARITY_PRICES.special, targetId: "skin:guts:berserker", characterId: "guts", rarity: "special" },
  { id: "skin:severino:ivory", category: "skins", name: "Oráculo de Marfim", description: "Uma variação pálida e dourada do Rei Demônio.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:ivory", characterId: "severino", rarity: "special" },
  { id: "skin:darkkano:eclipse", category: "skins", name: "Eclipse Carmesim", description: "Violeta profundo, carvão e marcas rubras.", price: SKIN_RARITY_PRICES.special, targetId: "skin:darkkano:eclipse", characterId: "darkkano", rarity: "special" },
  { id: "skin:ember:ash", category: "skins", name: "Cinzas do Dragão", description: "Uma armadura de carvão com brasas alaranjadas.", price: SKIN_RARITY_PRICES.special, targetId: "skin:ember:ash", characterId: "ember", rarity: "special" },

  { id: "skin:kahel:abyss", category: "skins", name: "Abismo Vivo", description: "Uma presença sombria marcada por tons de violeta.", price: SKIN_RARITY_PRICES.special, targetId: "skin:kahel:abyss", characterId: "kahel", rarity: "special" },
  { id: "skin:kahel:ashen", category: "skins", name: "Príncipe das Cinzas", description: "Cinza, osso e bronze envelhecido.", price: SKIN_RARITY_PRICES.special, targetId: "skin:kahel:ashen", characterId: "kahel", rarity: "special" },
  { id: "skin:wanheada:pirate", category: "skins", name: "Wanheada Pirata", description: "Corsária demoníaca de casaca escura com detalhes carmesins e dourados, chapéu tricórnio, asas rasgadas, rapieira incandescente e pistola de pederneira.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:wanheada:pirate", characterId: "wanheada", rarity: "legendary" },
  { id: "skin:wanheada:exe", category: "skins", name: "Wanheada.EXE", description: "Forma cibernética com bodysuit preto, circuitos neon ciano e magenta, chifres tecnológicos, asas holográficas e armamento de plasma.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:wanheada:exe", characterId: "wanheada", rarity: "legendary" },
  { id: "skin:wanheada:ferias", category: "skins", name: "Wanheada de Férias", description: "Vestido praiano ciano, óculos escuros, colar havaiano, asas tropicais, espada solar e pistola de água.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:wanheada:ferias", characterId: "wanheada", rarity: "epic" },
  { id: "skin:wanheada:obsidian", category: "skins", name: "Obsidiana", description: "Uma paleta escura com reflexos de brasa.", price: SKIN_RARITY_PRICES.special, targetId: "skin:wanheada:obsidian", characterId: "wanheada", rarity: "special" },
  { id: "skin:wanheada:ember", category: "skins", name: "Dança das Brasas", description: "Vermelho vivo e cobre incandescente.", price: SKIN_RARITY_PRICES.special, targetId: "skin:wanheada:ember", characterId: "wanheada", rarity: "special" },
  { id: "skin:zahir:royal", category: "skins", name: "Realeza Turquesa", description: "Uma variação régia em azul e ouro.", price: SKIN_RARITY_PRICES.special, targetId: "skin:zahir:royal", characterId: "zahir", rarity: "special" },
  { id: "skin:zahir:reef", category: "skins", name: "Náufrago do Recife", description: "Tons oceânicos e couro desgastado.", price: SKIN_RARITY_PRICES.special, targetId: "skin:zahir:reef", characterId: "zahir", rarity: "special" },
  { id: "skin:zahir:mendigo-dos-mares", category: "skins", name: "Mendigo dos Mares", description: "Dreads loiro-sujos, estrela-do-mar no rosto, capa rasgada, limo verde, prancha remendada e invocações marinhas.", price: SKIN_RARITY_PRICES.basic, targetId: "skin:zahir:mendigo-dos-mares", characterId: "zahir", rarity: "basic" },
  { id: "skin:zahir:fada-bailarina", category: "skins", name: "Zahir Fada Bailarina", description: "Colete rosa, tutu em camadas, sapatilhas, asas translúcidas e varinhas mágicas brilhantes.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:zahir:fada-bailarina", characterId: "zahir", rarity: "legendary" },
  { id: "skin:john:avatar", category: "skins", name: "Avatar Jhon", description: "O mestre dos quatro elementos veste as cores dos Nômades do Ar e leva seu planador para a batalha.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:john:avatar", characterId: "john", rarity: "legendary" },
  { id: "skin:john:detetive", category: "skins", name: "Jhon Detetive", description: "Sobretudo bege gasto, gravata frouxa, runas ocultas nos braços, cigarro aceso e domínio dos quatro elementos.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:john:detetive", characterId: "john", rarity: "epic" },
  { id: "skin:john:lucy", category: "skins", name: "Lucy", description: "Cabelos loiros longos, vestido preto com renda, gargantilha e cruzes prateadas, com efeitos elementais.", price: SKIN_RARITY_PRICES.special, targetId: "skin:john:lucy", characterId: "john", rarity: "special" },
  { id: "skin:bruce:aurin", category: "skins", name: "Bruce Soldado de Aurin", description: "Traje tático preto, placas de aço e luzes azuis de combate.", price: SKIN_RARITY_PRICES.special, targetId: "skin:bruce:aurin", characterId: "bruce", rarity: "epic" },
  { id: "skin:bruce:monster-hunter", category: "skins", name: "Bruce Caçador", description: "Bruce grisalho, com armadura de caçador marcada por batalhas, pingente de urso e espada nas costas.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:bruce:monster-hunter", characterId: "bruce", rarity: "epic" },
  { id: "skin:bruce:cavaleiro", category: "skins", name: "B.R.U.C.E.", description: "Unidade robótica de combate fortemente blindada, equipada com lasers vermelhos e descarga de faíscas carmesins durante o Pacto.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:bruce:cavaleiro", characterId: "bruce", rarity: "legendary" },
  { id: "skin:kryde:chrono", category: "skins", name: "Cronarca", description: "O Senhor do Tempo assume tons de bronze e azul.", price: SKIN_RARITY_PRICES.special, targetId: "skin:kryde:chrono", characterId: "kryde", rarity: "special" },
  { id: "skin:kryde:ghost", category: "skins", name: "Fantasma de Aço", description: "Uma silhueta fria em branco e chumbo.", price: SKIN_RARITY_PRICES.special, targetId: "skin:kryde:ghost", characterId: "kryde", rarity: "special" },
  { id: "skin:draella:adventurer", category: "skins", name: "Draella Aventureira", description: "Armadura élfica verde com placas inspiradas em folhas, tiara dourada e proteção leve para explorar e lutar.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:draella:adventurer", characterId: "draella", rarity: "epic" },
  { id: "skin:draella:valente", category: "skins", name: "Agente Draella", description: "Agente de campo com cabelo vermelho preso, uniforme verde-oliva, calça bege, botas de couro e fuzil.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:draella:valente", characterId: "draella", rarity: "epic" },
  { id: "skin:draella:druid", category: "skins", name: "Draella Druida", description: "Draella veste os mantos do bosque, com cabelo ruivo cacheado, arco vivo, aljava e magia esmeralda que faz folhas orbitarem ao seu redor.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:draella:druid", characterId: "draella", rarity: "epic" },
  { id: "skin:yukio:midnight", category: "skins", name: "Chama da Meia-Noite", description: "O fogo azul contrasta com uma armadura escura.", price: SKIN_RARITY_PRICES.special, targetId: "skin:yukio:midnight", characterId: "yukio", rarity: "special" },
  { id: "skin:yukio:crystal", category: "skins", name: "Cristal Boreal", description: "Branco, azul glacial e brilho de gelo.", price: SKIN_RARITY_PRICES.special, targetId: "skin:yukio:crystal", characterId: "yukio", rarity: "special" },
  { id: "skin:valefor:twilight", category: "skins", name: "Crepúsculo", description: "Uma mistura de luz pálida e sombra violeta.", price: SKIN_RARITY_PRICES.special, targetId: "skin:valefor:twilight", characterId: "valefor", rarity: "special" },
  { id: "skin:valefor:golden", category: "skins", name: "Aurora Dourada", description: "Dourado antigo e vinho para Luz e Sombra.", price: SKIN_RARITY_PRICES.special, targetId: "skin:valefor:golden", characterId: "valefor", rarity: "special" },
  { id: "skin:inosuke:boar", category: "skins", name: "Fera das Montanhas", description: "Uma paleta selvagem de pedra e couro.", price: SKIN_RARITY_PRICES.special, targetId: "skin:inosuke:boar", characterId: "inosuke", rarity: "special" },
  { id: "skin:inosuke:scarlet", category: "skins", name: "Javali Escarlate", description: "Marrom escuro com detalhes vermelhos.", price: SKIN_RARITY_PRICES.special, targetId: "skin:inosuke:scarlet", characterId: "inosuke", rarity: "special" },

  { id: "skin:glando:frostbite", category: "skins", name: "Mordida Boreal", description: "Gelo profundo e azul glacial para o Coração de Gelo.", price: SKIN_RARITY_PRICES.special, targetId: "skin:glando:frostbite", characterId: "glando", rarity: "special" },
  { id: "skin:brunj:nebula", category: "skins", name: "Corsário Nebular", description: "Branco estelar e azul cósmico para o pirata espacial.", price: SKIN_RARITY_PRICES.special, targetId: "skin:brunj:nebula", characterId: "brunj", rarity: "special" },
  { id: "skin:misty:golden-dawn", category: "skins", name: "Aurora Dourada", description: "Ouro claro e tons solares para a Arqueira Dourada.", price: SKIN_RARITY_PRICES.special, targetId: "skin:misty:golden-dawn", characterId: "misty", rarity: "special" },
  { id: "skin:lucifer:fallen-angel", category: "skins", name: "Anjo Caído", description: "Marfim queimado e vermelho infernal para Lúcifer.", price: SKIN_RARITY_PRICES.special, targetId: "skin:lucifer:fallen-angel", characterId: "lucifer", rarity: "special" },

  { id: "character:kahel", category: "characters", name: "Khael", description: "Desbloqueia o Lado Sombrio para todos os modos compatíveis.", price: 600, targetId: "kahel" },
  { id: "character:kryde", category: "characters", name: "Kryde", description: "Desbloqueia o Senhor do Tempo.", price: 600, targetId: "kryde" },
  { id: "character:glando", category: "characters", name: "Glando", description: "Desbloqueia o Coração de Gelo.", price: 1000, targetId: "glando" },
  { id: "character:brunj", category: "characters", name: "Brunj", description: "Desbloqueia o Pirata do Espaço.", price: 1000, targetId: "brunj" },
  { id: "character:misty", category: "characters", name: "Misty", description: "Desbloqueia a Arqueira Dourada.", price: 1000, targetId: "misty" },
  { id: "character:lucifer", category: "characters", name: "Lúcifer", description: "Desbloqueia o Anjo Caído.", price: 2000, targetId: "lucifer" },

  { id: "arena:aurin", category: "arenas", name: "Arena de Aurin", description: "A arena clássica do reino. Acesso padrão para todos.", price: 0, targetId: "aurin" },
  { id: "arena:coliseu", category: "arenas", name: "Coliseu", description: "Um anfiteatro de pedra e areia, cercado por arquibancadas e tochas.", price: 10, targetId: "coliseu" },
  { id: "arena:geada-vermelha", category: "arenas", name: "Arena da Geada", description: "Complexo industrial congelado, com contêineres, gelo e alarmes vermelhos.", price: 10, targetId: "operacao-geada-vermelha" },
  { id: "arena:campanario", category: "arenas", name: "Campanário das Corujas", description: "Uma torre antiga sob tempestade roxa, com sinos, relâmpagos e chuva.", price: 10, targetId: "campanario-das-corujas" },
  { id: "arena:observatorio", category: "arenas", name: "Observatório Flutuante", description: "A arena suspensa entre as estrelas, associada a Brunj.", price: 10, targetId: "observatorio" },
  { id: "arena:arcanium", category: "arenas", name: "Arcanium — Biblioteca Mágica", description: "Uma biblioteca arcana de luz azul e arquitetura mística, associada a Misty.", price: 10, targetId: "arcanium" },
  { id: "arena:lucifer", category: "arenas", name: "Trono de Lúcifer", description: "Um cenário infernal que se transforma em cosmos.", price: 10, targetId: "lucifer" },
  { id: "arena:ruinas-01", category: "arenas", name: "Espaço de Modelagem I", description: "Em breve... este espaço será usado para criar uma nova arena.", price: 0, targetId: "arena-ruinas-01", comingSoon: true },
  { id: "arena:astral-02", category: "arenas", name: "Espaço de Modelagem II", description: "Em breve... este espaço será usado para criar uma nova arena.", price: 0, targetId: "arena-astral-02", comingSoon: true },
  { id: "arena:industrial-03", category: "arenas", name: "Espaço de Modelagem III", description: "Em breve... este espaço será usado para criar uma nova arena.", price: 0, targetId: "arena-industrial-03", comingSoon: true },

  { id: "music:battle-default", category: "music", name: "Trilha Padrão de Batalha", description: "A música padrão das lutas, já liberada para todos.", price: 0, targetId: "battle", youtubeId: "VVPUjo87jdc", origin: "Trilha padrão do jogo" },
  { id: "music:battle-alt", category: "music", name: "Ritmo de Combate Alternativo", description: "Trilha alternativa para as lutas comuns.", price: 10, targetId: "battleAlt", youtubeId: "W-gN-rUxtio", origin: "Trilha alternativa do jogo" },
  { id: "music:boss-brunj", category: "music", name: "Tema de Brunj — JoJo", description: "Tema de JoJo associado ao confronto contra Brunj.", price: 10, targetId: "bossBrunj", youtubeId: "NFjE5A4UAJI", origin: "JoJo’s Bizarre Adventure" },
  { id: "music:boss-misty", category: "music", name: "My Own Summer (Shove It) — Misty", description: "Tema de Misty.", price: 10, targetId: "bossMisty", youtubeId: "PIF4So6xcU8", origin: "Deftones • Around the Fur (1997)" },
  { id: "music:boss-glando", category: "music", name: "Awaken — Glando", description: "Tema do confronto contra Glando.", price: 10, targetId: "bossGlando", youtubeId: "H2ManC9QcNs", origin: "Dethklok • Awaken" },
  { id: "music:boss-lucifer", category: "music", name: "Dragon Slayer — Lúcifer", description: "Tema do confronto contra Lúcifer.", price: 10, targetId: "bossLucifer", youtubeId: "0I6A6byp2Hc", origin: "Shiro Sagisu • TV Animation Berserk OST (2016)" },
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
  "skin:bruce:aurin": { skin: 0xc99a7c, torso: 0x14141b, arms: 0x14141b, legs: 0x101016 },
  "skin:kryde:chrono": { skin: 0xe1c5a8, torso: 0x5b4b2c, arms: 0x9e8550, legs: 0x182b3a },
  "skin:kryde:ghost": { skin: 0xe1d9d0, torso: 0xb8c1c9, arms: 0x7a8795, legs: 0x20242b },
  "skin:draella:adventurer": { skin: 0xf3dcc8, torso: 0x2f6b3f, arms: 0x2f6b3f, legs: 0x23452c },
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
