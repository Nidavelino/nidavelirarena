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
  { id: "skin:claire:chapeuzinho", category: "skins", name: "Chapeuzinho Vermelho", description: "Por trás do capuz vermelho existe algo muito mais perigoso que uma garota perdida na floresta. Sua cesta esconde segredos, e sua forma lupina transforma a caçada em pesadelo.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:claire:chapeuzinho", characterId: "claire", rarity: "legendary" },
  { id: "skin:claire:peste", category: "skins", name: "Médica da Peste", description: "Uma médica saída de uma epidemia esquecida. Sob o couro escuro e a máscara de bico, ela mistura ciência proibida e alquimia para tratar feridas — ou espalhá-las.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:claire:peste", characterId: "claire", rarity: "epic" },
  { id: "skin:guts:ashen", category: "skins", name: "Guts Strife — Cloud", description: "O espadachim veste o uniforme de um SOLDIER de primeira classe. Com a Buster Sword em mãos e energia Mako brilhando ao redor, cada golpe parece capaz de partir o campo de batalha.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:guts:ashen", characterId: "guts", rarity: "legendary" },
  { id: "skin:severino:invocador", category: "skins", name: "Severino — Invocador", description: "Severino abandona a forma comum e se torna um invocador de sombras vivas. Tentáculos líquidos e fragmentos de energia distorcida acompanham seus movimentos como se outra dimensão respirasse ao seu redor.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:invocador", characterId: "severino", rarity: "special" },
  { id: "skin:severino:cangaceiro", category: "skins", name: "Severino — Cangaceiro", description: "Entre couro, poeira e pólvora, Severino assume a figura de um cangaceiro do sertão. Peixeira e carabina completam o visual, enquanto miragens estranhas denunciam algo além do mundo natural.", price: SKIN_RARITY_PRICES.special, targetId: "skin:severino:cangaceiro", characterId: "severino", rarity: "special" },
  { id: "skin:yukio:human-torch", category: "skins", name: "Yukio — Tocha Humana", description: "Yukio incendeia o próprio corpo como um verdadeiro astro em combustão. Chamas douradas acompanham seus movimentos e, quando libera seu poder máximo, a forma Supernova desperta junto da Excalibur.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:yukio:human-torch", characterId: "yukio", rarity: "legendary" },
  { id: "skin:yukio:dragon-slayer", category: "skins", name: "Yukio — Dragon Slayer", description: "O espírito de um matador de dragões toma conta de Yukio. Escamas, cachecol e chamas ferozes anunciam sua força, enquanto asas dracônicas surgem quando ele leva o poder ao limite.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:yukio:dragon-slayer", characterId: "yukio", rarity: "legendary" },
  { id: "skin:inosuke:unmasked", category: "skins", name: "Inosuke — Desmascarado", description: "Sem a máscara, Inosuke revela seu rosto e uma ferocidade ainda mais selvagem. O pelego de javali e as lâminas serrilhadas acompanham uma aura azul que explode durante Tornado e Instinto.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:inosuke:unmasked", characterId: "inosuke", rarity: "legendary" },
  { id: "skin:inosuke:zoro", category: "skins", name: "Inosuke — Zoro", description: "Três espadas, uma promessa e nenhuma intenção de recuar. Inosuke assume o estilo de Zoro e desperta uma presença monstruosa, marcada pela aura Asura durante Tornado e Instinto.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:inosuke:zoro", characterId: "inosuke", rarity: "legendary" },
  { id: "skin:valefor:darth-vader", category: "skins", name: "Valefor — Darth Vader", description: "Valefor veste a armadura de um lorde Sith: respiração mecânica, capa negra e sabre de luz em punho. A cor da lâmina acompanha suas diferentes formas, tornando cada transformação ainda mais ameaçadora.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:valefor:darth-vader", characterId: "valefor", rarity: "legendary" },
  { id: "skin:valefor:doctor-doom", category: "skins", name: "Valefor — Doutor Destino", description: "Com a máscara de ferro e o manto da Latvéria, Valefor encarna um soberano que une tecnologia e feitiçaria. Lâminas arcanas esmeralda acompanham suas mudanças de forma.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:valefor:doctor-doom", characterId: "valefor", rarity: "legendary" },
  { id: "skin:darkkano:velho-mestre", category: "skins", name: "Darkkano — Lorde Vampiro", description: "Um antigo senhor da noite, pálido e de olhar sanguíneo. Garras, espada carmesim e um chicote feito do próprio cabelo transformam Darkkano em uma presença digna de uma lenda vampírica.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:darkkano:velho-mestre", characterId: "darkkano", rarity: "legendary" },
  { id: "skin:darkkano:cientista", category: "skins", name: "Darkkano Bruxo", description: "Darkkano troca a força bruta pelo conhecimento arcano. Entre óculos dourados, varinha e manto sombrio, até seus cabelos se tornam instrumentos de magia.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:darkkano:cientista", characterId: "darkkano", rarity: "legendary" },
  { id: "skin:ember:trunks", category: "skins", name: "Ember — Guerreiro do Amanhã", description: "Vindo de um futuro marcado pela guerra, Ember carrega uma espada e uma determinação inabalável. Sua energia cresce até transformar os cabelos em ouro e convocar relâmpagos azuis.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:ember:trunks", characterId: "ember", rarity: "legendary" },
  { id: "skin:ember:forjador", category: "skins", name: "Ember — Forjador", description: "Um motoqueiro infernal envolto em fogo e correntes. A caveira flamejante e a espada ardente anunciam sua chegada, enquanto o Superaquecimento intensifica sua aparência demoníaca.", price: SKIN_RARITY_PRICES.special, targetId: "skin:ember:forjador", characterId: "ember", rarity: "special" },

  { id: "skin:guts:berserker", category: "skins", name: "Guts — Zabuza, Executor da Névoa", description: "O guerreiro assume a aparência de um executor da Névoa. Bandagens ocultam seu rosto, enquanto a Kubikiribōchō e a névoa azul fazem dele uma ameaça silenciosa.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:guts:berserker", characterId: "guts", rarity: "legendary" },

  { id: "skin:wanheada:pirate", category: "skins", name: "Wanheada Pirata", description: "Uma corsária demoníaca que parece ter atravessado os mares em busca de tesouros e almas. Sua rapieira incandescente, pistola e asas rasgadas contam histórias de batalhas brutais.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:wanheada:pirate", characterId: "wanheada", rarity: "legendary" },
  { id: "skin:wanheada:ferias", category: "skins", name: "Wanheada de Férias", description: "Até uma guerreira precisa de férias — mas Wanheada não deixa suas armas em casa. Com visual tropical, espada solar e pistola d’água, ela transforma a praia em território de combate.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:wanheada:ferias", characterId: "wanheada", rarity: "epic" },
  { id: "skin:zahir:mendigo-dos-mares", category: "skins", name: "Mendigo dos Mares", description: "Um náufrago dos mares mais estranhos, coberto de limo e lembranças de viagens improváveis. Sua prancha remendada e suas invocações marinhas provam que ele ainda sabe navegar pelo caos.", price: SKIN_RARITY_PRICES.basic, targetId: "skin:zahir:mendigo-dos-mares", characterId: "zahir", rarity: "basic" },
  { id: "skin:zahir:fada-bailarina", category: "skins", name: "Zahir Fada Bailarina", description: "Quem disse que uma fada precisa ser delicada? Zahir combina tutu, asas translúcidas e magia brilhante em uma apresentação tão encantadora quanto imprevisível.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:zahir:fada-bailarina", characterId: "zahir", rarity: "legendary" },
  { id: "skin:john:avatar", category: "skins", name: "Avatar Jhon", description: "Jhon domina os quatro elementos sob os ensinamentos dos Nômades do Ar. Seu planador completa o visual de um mestre que transforma equilíbrio e movimento em poder.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:john:avatar", characterId: "john", rarity: "legendary" },
  { id: "skin:john:lucy", category: "skins", name: "Lucy", description: "Uma presença elegante e misteriosa, marcada por cabelos dourados, renda negra e símbolos prateados. Lucy envolve o combate em uma atmosfera sombria sem abandonar os poderes elementais.", price: SKIN_RARITY_PRICES.special, targetId: "skin:john:lucy", characterId: "john", rarity: "special" },
  { id: "skin:bruce:aurin", category: "skins", name: "Bruce Soldado de Aurin", description: "Bruce veste o equipamento de um soldado de Aurin, preparado para avançar onde outros recuam. A armadura reforçada e os detalhes azuis dão ao conjunto um perfil militar moderno.", price: SKIN_RARITY_PRICES.special, targetId: "skin:bruce:aurin", characterId: "bruce", rarity: "epic" },
  { id: "skin:bruce:monster-hunter", category: "skins", name: "Bruce Caçador", description: "Anos de caçadas deixaram suas marcas. Grisalho e experiente, Bruce carrega armadura resistente, o símbolo do urso e uma espada pronta para enfrentar qualquer criatura.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:bruce:monster-hunter", characterId: "bruce", rarity: "epic" },
  { id: "skin:bruce:cavaleiro", category: "skins", name: "B.R.U.C.E.", description: "B.R.U.C.E. é uma máquina de combate construída para resistir e revidar. Blindagem pesada, lasers vermelhos e faíscas carmesins revelam seu poder durante o Pacto.", price: SKIN_RARITY_PRICES.legendary, targetId: "skin:bruce:cavaleiro", characterId: "bruce", rarity: "legendary" },
  { id: "skin:draella:adventurer", category: "skins", name: "Draella Spec.Ops", description: "Draella troca os caminhos da floresta por operações de precisão. Com equipamento tático, comunicação e fuzil, ela está pronta para agir antes mesmo que o inimigo perceba sua presença.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:draella:adventurer", characterId: "draella", rarity: "epic" },
  { id: "skin:draella:druid", category: "skins", name: "Draella Druida", description: "Em sintonia com a vida selvagem, Draella canaliza a magia antiga do bosque. Seu arco vivo e as folhas esmeralda que orbitam ao redor anunciam a força da natureza.", price: SKIN_RARITY_PRICES.epic, targetId: "skin:draella:druid", characterId: "draella", rarity: "epic" },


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

  { id: "music:battle-default", category: "music", name: "Trilha Padrão de Batalha", description: "A música padrão das lutas, já liberada para todos.", price: 100, targetId: "battle", youtubeId: "VVPUjo87jdc", origin: "Trilha padrão do jogo" },
  { id: "music:battle-alt", category: "music", name: "Ritmo de Combate Alternativo", description: "Trilha alternativa para as lutas comuns.", price: 100, targetId: "battleAlt", youtubeId: "W-gN-rUxtio", origin: "Trilha alternativa do jogo" },
  { id: "music:rising-fight-spirit", category: "music", name: "Rising Fight Spirit — Naruto", description: "Trilha intensa inspirada no universo Naruto, disponível para equipar como música das lutas comuns.", price: 100, targetId: "risingFightSpirit", youtubeId: "zkPZkup8yhY", origin: "Naruto • Rising Fight Spirit" },
  { id: "music:boss-brunj", category: "music", name: "Tema de Brunj — JoJo", description: "Tema de JoJo associado ao confronto contra Brunj.", price: 100, targetId: "bossBrunj", youtubeId: "NFjE5A4UAJI", origin: "JoJo’s Bizarre Adventure" },
  { id: "music:boss-misty", category: "music", name: "My Own Summer (Shove It) — Misty", description: "Tema de Misty.", price: 100, targetId: "bossMisty", youtubeId: "PIF4So6xcU8", origin: "Deftones • Around the Fur (1997)" },
  { id: "music:boss-glando", category: "music", name: "Awaken — Glando", description: "Tema do confronto contra Glando.", price: 100, targetId: "bossGlando", youtubeId: "H2ManC9QcNs", origin: "Dethklok • Awaken" },
  { id: "music:boss-lucifer", category: "music", name: "Dragon Slayer — Lúcifer", description: "Tema do confronto contra Lúcifer.", price: 100, targetId: "bossLucifer", youtubeId: "0I6A6byp2Hc", origin: "Shiro Sagisu • TV Animation Berserk OST (2016)" },
  { id: "music:boss-rasga-mortalha", category: "music", name: "Raining Blood — Rasga Mortalha", description: "Slayer • Reign in Blood (1986). Tema de Rasga Mortalha.", price: 100, targetId: "bossRasgaMortalha", youtubeId: "CkaE237oiwE", origin: "Slayer — Reign in Blood (1986)" },
  { id: "music:boss-baba-yaga", category: "music", name: "Refuse / Resist — Baba Yaga", description: "Sepultura • Chaos A.D. (1993). Tema de Baba Yaga.", price: 100, targetId: "bossBabaYaga", youtubeId: "6ODNxy3YOPU", origin: "Sepultura — Chaos A.D. (1993)" },
  { id: "music:campanario", category: "music", name: "Campanário das Corujas", description: "Trilha associada à missão de Rasga Mortalha.", price: 100, targetId: "campanario", youtubeId: "CkaE237oiwE", origin: "Trilha da missão Campanário das Corujas" },
  { id: "music:geada", category: "music", name: "Operação Geada Vermelha", description: "Trilha associada à missão de Baba Yaga.", price: 100, targetId: "geada", youtubeId: "xX7V3ReOI8c", origin: "Trilha da missão Operação Geada Vermelha" },
];

/** Add new entries inside CORE_ITEMS: the Tavern UI discovers them automatically. */
export const TAVERN_ITEMS: readonly TavernItem[] = CORE_ITEMS;

export const SKIN_PALETTES: Record<string, SkinPalette> = {
  "skin:guts:ashen": { skin: 0xcab9aa, torso: 0x343943, arms: 0x4a4650, legs: 0x151c2a },
  "skin:kahel:abyss": { skin: 0xd8ae94, torso: 0x25133f, arms: 0x51236d, legs: 0x120d20 },
  "skin:kahel:ashen": { skin: 0xcab9aa, torso: 0x45434a, arms: 0x77717a, legs: 0x1b1b22 },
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
