/** Survival mode data: 4 regions, 2 stories each. Plain data, no React or three.js. */

export type RegionId = "norte" | "sul" | "oeste" | "leste";
export type EnemyRole = "basico" | "atirador" | "suporte" | "assassino" | "tanque" | "chefe";

export interface SurvivalEnemy {
  name: string;
  role: EnemyRole;
  /** Extra line shown in the select screen. */
  note?: string;
}

/** Arena colors loaded when the story starts. */
export interface ArenaPalette {
  sky: string;
  fog: string;
  ground: string;
  accent: string;
}

export interface SurvivalStory {
  id: string;
  region: RegionId;
  title: string;
  summary: string;
  palette: ArenaPalette;
  basics: [SurvivalEnemy, SurvivalEnemy];
  specialists: [SurvivalEnemy, SurvivalEnemy];
  tank: SurvivalEnemy;
  boss: SurvivalEnemy;
  /** Fighter unlocked by clearing the story. */
  reward?: string;
}

export interface SurvivalRegion {
  id: RegionId;
  name: string;
  biome: string;
}

/** Placeholder 3D look per role, until each enemy gets its own model. */
export const ROLE_STYLE: Record<EnemyRole, { label: string; color: string; scale: number; hp: number }> = {
  basico: { label: "Básico", color: "#8a8f98", scale: 0.8, hp: 30 },
  atirador: { label: "Atirador", color: "#4f8fd6", scale: 0.85, hp: 35 },
  suporte: { label: "Suporte", color: "#4fbf7a", scale: 0.85, hp: 40 },
  assassino: { label: "Assassino", color: "#9b59d0", scale: 0.75, hp: 30 },
  tanque: { label: "Tanque", color: "#c9792e", scale: 1.25, hp: 110 },
  chefe: { label: "Chefe Final", color: "#c0392b", scale: 1.6, hp: 260 },
};

export const REGIONS: SurvivalRegion[] = [
  { id: "norte", name: "Norte", biome: "Florestas Nevadas e Montanhas Congeladas" },
  { id: "sul", name: "Sul", biome: "Desertos Escaldantes, Pedreiras e Vulcões" },
  { id: "oeste", name: "Oeste", biome: "Arquipélago de Ilhas e Tempestades" },
  { id: "leste", name: "Leste", biome: "Cidades Flutuantes" },
];

const e = (name: string, role: EnemyRole, note?: string): SurvivalEnemy =>
  note ? { name, role, note } : { name, role };

export const STORIES: SurvivalStory[] = [
{
  id: "operacao-geada-vermelha",
  region: "norte",
  title: "Operação Geada Vermelha",
  summary: "Milícia morta-viva em território branco.",
  palette: { sky: "#f8fafc", fog: "#f1f5f9", ground: "#ffffff", accent: "#ff1a1a" },
  basics: [e("Caveirinha Atiradora", "basico"), e("Zumbi da Tela Vermelha", "basico")],
  specialists: [e("Stalker", "atirador"), e("Cão de Guerra", "assassino")],
  tank: e("Cabeça de Chumbo", "tanque"),
  boss: e("Baba Yaga", "chefe"),
  reward: "Novo personagem",
},
{
  id: "uivo-da-floresta",
  region: "norte",
  title: "O Uivo da Floresta",
  summary: "Nas profundezas dos Apalaches, criaturas sobrenaturais habitam uma floresta tomada por desaparecimentos. Uma antiga entidade caça qualquer um que tente descobrir seus segredos.",
  palette: {
    sky: "#101a18",
    fog: "#69766b",
    ground: "#394638",
    accent: "#a52c32"
  },
  basics: [
    e("Lobo Negro", "basico"),
    e("Rastejante Corcunda", "basico")
  ],
  specialists: [
    e("Bruxa Gullah", "suporte", "Cura aliados e cria áreas de veneno no chão"),
    e("Cervo Profanado", "atirador", "Foge do jogador e realiza investidas violentas")
  ],
  tank: e(
    "Homem-Mariposa",
    "tanque",
    "Mantém distância dos jogadores e dispara esferas vermelhas lentas que causam dano"
  ),
  boss: e(
    "Skinwalker",
    "chefe",
    "Uma criatura alta, magra e grotesca, semelhante a um lobisomem. Durante suas investidas manifesta chifres, utiliza uma cauda de lagarto e ataca com garras monstruosas."
  )
}
  {
    id: "casa-de-lutas",
    region: "sul",
    title: "A Casa de Lutas Ilegal",
    summary: "Arena clandestina",
    palette: { sky: "#2a1a12", fog: "#8a5a3a", ground: "#6b4a32", accent: "#c0392b" },
    basics: [e("Bandido do Deserto", "basico"), e("Caçador de Recompensas", "basico")],
    specialists: [e("Pistoleiro de Poeira", "atirador"), e("Degolador das Dunas", "assassino")],
    tank: e("Brutamontes da Arena", "tanque"),
    boss: e("Lobo da Cidade", "chefe", "Espingarda, correntes e moto"),
    reward: "Bárbaro de Magma (machado gigante que manipula lava)",
  },
  {
    id: "fosso-infernal",
    region: "sul",
    title: "Descida ao Fosso Infernal",
    summary: "Fenda vulcânica que abre passagem para o Inferno, o que está lá quer fugir",
    palette: { sky: "#1a0806", fog: "#5a1c10", ground: "#2b1a17", accent: "#ff6a1a" },
    basics: [e("Diabrete das Cinzas", "basico"), e("Esqueleto Carbonizado", "basico")],
    specialists: [e("Arqueiro de Fogo Fátuo", "atirador"), e("Sacerdote Profano", "suporte")],
    tank: e("Bruto Abissal", "tanque"),
    boss: e("Arquidêmonio Krylian", "chefe"),
  },
  {
    id: "ilha-quebrada",
    region: "oeste",
    title: "O Núcleo da Ilha Quebrada",
    summary:
      "Um Capitão Pirata Phantom corrompeu o núcleo de estabilização mágica da ilha pra lucrar com a proteção do local.",
    palette: { sky: "#14303a", fog: "#4f8a8f", ground: "#b9a77a", accent: "#3fe0c5" },
    basics: [e("Caranguejo de Coral", "basico"), e("Homem-Peixe", "basico")],
    specialists: [e("Lançador de Arpão", "atirador"), e("Sereia Corrompida", "suporte")],
    tank: e("Dagon", "tanque", "Homem-Peixe Gigante"),
    boss: e("Capitão Malakhar", "chefe", "Um Pirata com Rosto de Tubarão"),
  },
  {
    id: "templo-submarino",
    region: "oeste",
    title: "O Templo da Sombra Marinha",
    summary: "Um umibozu aprisionado se soltou, e transformou os habitantes uma ilha e seus habitantes em maldições.",
    palette: { sky: "#05090f", fog: "#10202c", ground: "#0e2a33", accent: "#5a6cff" },
    basics: [e("Sombra Rastejante", "basico"), e("Água-Viva Fantasma", "basico")],
    specialists: [e("Sombra Cortante", "assassino"), e("Acólito do Abismo", "suporte")],
    tank: e("Golem de Sombra Abissal", "tanque"),
    boss: e("Umibozu", "chefe", "O antigo guardião do templo da água agora um gigante de Sombras"),
  },
  {
    id: "queda-de-kadrin",
    region: "leste",
    title: "A Queda do Templo",
    summary: "Uma Cidade santuário corrompida por sua própria princesa.",
    palette: { sky: "#2b2438", fog: "#9a8fb0", ground: "#d8d2c4", accent: "#e0b84a" },
    basics: [e("Querubim Corrompido", "basico"), e("Monge Corrompido", "basico")],
    specialists: [e("Sentinela de Vento", "atirador"), e("Clérigo da Graça Negra", "suporte")],
    tank: e("Arcano Celeste", "tanque", "Cavaleiro Sombrio"),
    boss: e("Princesa Corrompida de Kadrin", "chefe"),
  },
  {
    id: "campanario-das-corujas",
    region: "leste",
    title: "O Campanário das Corujas",
    summary: "Ilha isolada na neblina onde cultistas adoram corujas devoradoras de humanos.",
    palette: { sky: "#15161c", fog: "#5c606b", ground: "#3a3b40", accent: "#c9a25a" },
    basics: [e("Cultista de Máscara de Coruja", "basico"), e("Coruja Carniceira", "basico")],
    specialists: [e("Carrasco de Plumas", "assassino"), e("Pregador do Sino", "suporte")],
    tank: e("O Vigia do Campanário", "tanque"),
    boss: e("A Grande Coruja Devoradora", "chefe"),
  },
];

/** Stories whose waves can be played today; the others show "Em breve". */
export const PLAYABLE: readonly string[] = ["operacao-geada-vermelha", "fosso-infernal", "templo-submarino", "campanario-das-corujas"];

export const storiesOf = (region: RegionId) => STORIES.filter((s) => s.region === region);

/** The 5 waves of a story, in order. `power` multiplies enemy life and damage. */
export function buildWaves(s: SurvivalStory): { label: string; power: number; enemies: SurvivalEnemy[] }[] {
  const [b1, b2] = s.basics;
  const [s1, s2] = s.specialists;
  return [
    { label: "Onda 1", power: 1, enemies: [b1, b1, b2] },
    { label: "Onda 2", power: 1, enemies: [b1, b2, s1, s2] },
    { label: "Onda 3", power: 1.1, enemies: [b1, b2, s1, s2, s.tank] },
    { label: "Onda 4", power: 1.35, enemies: [b1, b1, b2, b2, s1, s2, s.tank] },
    { label: "Onda 5 — Chefe Final", power: 1.5, enemies: [s.boss, b1, b2] },
  ];
}
