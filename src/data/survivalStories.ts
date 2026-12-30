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
  subtitle?: string;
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
  { id: "norte", name: "Norte", biome: "Montanhas Apalaches" },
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
    summary: "Uma rota clandestina cruza as montanhas congeladas. A milícia que a protege continua marchando mesmo depois da morte — e seus carregamentos escondem algo muito pior que armas.",
    subtitle: "A Rota dos Mortos: corpos, relíquias e pessoas ainda vivas são transportados para os experimentos de Baba Yaga. Sua runa de sangue mantém a milícia morta-viva sob controle e alimenta uma pesquisa ligada às Correntes Vermelhas. Os soldados acreditam servir a contrabandistas comuns; na verdade, estão protegendo uma operação ocultista que já começou a cobrar seu preço.",
    palette: { sky: "#65717f", fog: "#9aa6b4", ground: "#ffffff", accent: "#ff003c" },
    basics: [e("Caveirinha Atiradora", "basico"), e("Old Boy", "basico", "Zumbi da tela LED vermelha")],
    specialists: [e("Stalker", "atirador"), e("Cão de Guerra", "assassino")],
    tank: e("Cabeça de Chumbo", "tanque"),
    boss: e("Baba Yaga", "chefe"),
    reward: "Novo personagem",
  },
  {
    id: "floresta-dos-apalaches",
    region: "norte",
    title: "Montanha Apalache",
    summary: "Em breve...",
    subtitle: "Em breve...",
    palette: { sky: "#17231c", fog: "#536451", ground: "#344536", accent: "#a52c32" },
    basics: [e("Guarda da Floresta", "basico"), e("Guarda da Floresta", "basico")],
    specialists: [e("Guarda da Floresta", "atirador"), e("Guarda da Floresta", "assassino")],
    tank: e("Guarda da Floresta", "tanque"),
    boss: e("Skin Walker", "chefe"),
    reward: "Novo personagem",
  },
  {
    id: "casa-de-lutas",
    region: "sul",
    title: "Deserto de Tharok",
    summary: "Em breve...",
    subtitle: "Em breve...",
    palette: { sky: "#2a1a12", fog: "#8a5a3a", ground: "#6b4a32", accent: "#c0392b" },
    basics: [e("Bandido do Deserto", "basico"), e("Caçador de Recompensas", "basico")],
    specialists: [e("Pistoleiro de Poeira", "atirador"), e("Degolador das Dunas", "assassino")],
    tank: e("Brutamontes da Arena", "tanque"),
    boss: e("Tharok", "chefe"),
    reward: "Bárbaro de Magma (machado gigante que manipula lava)",
  },
  {
    id: "fosso-infernal",
    region: "sul",
    title: "Caverna de Krakoa",
    summary: "Em breve...",
    subtitle: "Em breve...",
    palette: { sky: "#1a0806", fog: "#5a1c10", ground: "#2b1a17", accent: "#ff6a1a" },
    basics: [e("Diabrete das Cinzas", "basico"), e("Esqueleto Carbonizado", "basico")],
    specialists: [e("Arqueiro de Fogo Fátuo", "atirador"), e("Sacerdote Profano", "suporte")],
    tank: e("Bruto Abissal", "tanque"),
    boss: e("Krakoa", "chefe"),
  },
  {
    id: "ilha-quebrada",
    region: "oeste",
    title: "Mar de Monstros",
    summary: "Em breve...",
    subtitle: "Em breve...",
    palette: { sky: "#14303a", fog: "#4f8a8f", ground: "#b9a77a", accent: "#3fe0c5" },
    basics: [e("Caranguejo de Coral", "basico"), e("Homem-Peixe", "basico")],
    specialists: [e("Lançador de Arpão", "atirador"), e("Sereia Corrompida", "suporte")],
    tank: e("Dagon", "tanque", "Homem-Peixe Gigante"),
    boss: e("Kraken", "chefe"),
  },
  {
    id: "templo-submarino",
    region: "oeste",
    title: "Navio Pirata",
    summary: "Um navio pirata cruza um mar hostil sob o último brilho do pôr do sol. Entre canhões, barris e velas rasgadas, a tripulação prepara o convés para defender o capitão.",
    subtitle: "O Barba Negra tomou o navio e transformou o convés em seu território. Enfrente a tripulação, sobreviva à artilharia e desafie o capitão antes que o mar engula a embarcação.",
    palette: { sky: "#e8835a", fog: "#315568", ground: "#8a5a32", accent: "#ffb347" },
    basics: [e("Sombra Rastejante", "basico"), e("Água-Viva Fantasma", "basico")],
    specialists: [e("Sombra Cortante", "assassino"), e("Acólito do Abismo", "suporte")],
    tank: e("Golem de Sombra Abissal", "tanque"),
    boss: e("Barba Negra", "chefe"),
  },
  {
    id: "queda-de-kadrin",
    region: "leste",
    title: "Templo da Aurora",
    summary: "Em breve...",
    subtitle: "Em breve...",
    palette: { sky: "#2b2438", fog: "#9a8fb0", ground: "#d8d2c4", accent: "#e0b84a" },
    basics: [e("Querubim Corrompido", "basico"), e("Monge Corrompido", "basico")],
    specialists: [e("Sentinela de Vento", "atirador"), e("Clérigo da Graça Negra", "suporte")],
    tank: e("Arcano Celeste", "tanque", "Cavaleiro Sombrio"),
    boss: e("Princesa de Kadrin", "chefe"),
  },
  {
    id: "campanario-das-corujas",
    region: "leste",
    title: "O Campanário das Corujas",
    summary: "Um antigo templo do Leste foi tomado por um culto pré-histórico de canibais das torres de Anzenmezzeron, que venera e oferece carne humana a corujas carnívoras gigantes.",
    palette: { sky: "#15161c", fog: "#5c606b", ground: "#3a3b40", accent: "#c9a25a" },
    basics: [e("Cultista", "basico"), e("Coruja Carniceira", "basico")],
    specialists: [e("Carrasco", "assassino"), e("Harpia", "suporte")],
    tank: e("Horuspex", "tanque"),
    boss: e("Rasga Mortalha", "chefe"),
  },
];

/** Stories whose waves can be played today; the others show "Em breve". */
export const PLAYABLE: readonly string[] = ["operacao-geada-vermelha", "campanario-das-corujas", "templo-submarino"];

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
