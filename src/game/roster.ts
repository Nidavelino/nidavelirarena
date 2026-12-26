/** The full cast, for the character select. `playable` ones exist in sim/characters. */
export interface RosterEntry {
  id: string;
  name: string;
  title: string;
  /** What they say on the versus screen. */
  quote: string;
  playable: boolean;
  /** Hidden in the select until won in a tower (see unlocks.ts). */
  locked?: boolean;
  skin: string;
  hair: string;
  eyes: string;
  outfit: string;
}

export const ROSTER: RosterEntry[] = [
  {
    id: "kahel",
    name: "Khael",
    title: "O Lado Sombrio",
    quote: "Sua Alma vai ser minha...",
    playable: true,
    locked: true,
    skin: "#d9a273",
    hair: "#dc143c",
    eyes: "#111111",
    outfit: "#111116",
  },
  {
    id: "claire",
    name: "Claire",
    title: "Alquimista de Sangue",
    quote: "Você será meu experimento.",
    playable: true,
    skin: "#f3dcd4",
    hair: "#dc143c",
    eyes: "#ff2d55",
    outfit: "#4a0f22",
  },
  {
    id: "severino",
    name: "Severino",
    title: "Rei Demônio",
    quote: "O contrato já está assinado. Só falta o sacrifício.",
    playable: true,
    skin: "#f1d9c5",
    hair: "#f2d675",
    eyes: "#e11d2e",
    outfit: "#1a1024",
  },
  {
    id: "guts",
    name: "Guts",
    title: "O Dragão do Leste",
    quote: "Se entrar no meu caminho, eu corto.",
    playable: true,
    skin: "#f1ddcc",
    hair: "#101014",
    eyes: "#4cc9ff",
    outfit: "#17181d",
  },
  {
    id: "wanheada",
    name: "Wanheada",
    title: "A Capeituda",
    quote: "Vem, que eu adoro brincar com fogo.",
    playable: true,
    skin: "#704228",
    hair: "#800000",
    eyes: "#ffb15d",
    outfit: "#321a30",
  },
  {
    id: "zahir",
    name: "Zahir",
    title: "O Rei",
    quote: "Relaxa, irmão. Vai doer só um pouquinho.",
    playable: true,
    skin: "#d9a273",
    hair: "#dc143c",
    eyes: "#111111",
    outfit: "#1f9bb3",
  },
  {
    id: "darkkano",
    name: "Darkkano",
    title: "O Samurai Negro",
    quote: "Você já está morto, só não percebeu ainda.",
    playable: true,
    skin: "#e3c7b0",
    hair: "#0c0c10",
    eyes: "#a855f7",
    outfit: "#0c0c10",
  },
  {
    id: "john",
    name: "John",
    title: "O Avatar",
    quote: "Os quatro elementos respondem a mim.",
    playable: true,
    skin: "#f1d9c5",
    hair: "#15151a",
    eyes: "#3b82f6",
    outfit: "#121214",
  },
  {
    id: "ember",
    name: "Ember",
    title: "Prodígio do Fogo",
    quote: "Fui forjado no fogo, Eu sou o Sangue do Dragão!",
    playable: true,
    skin: "#f1d9c5",
    hair: "#15151a",
    eyes: "#22c55e",
    outfit: "#c2410c",
  },
  {
    id: "bruce",
    name: "Bruce",
    title: "O Veterano",
    quote: "Já enterrei gente melhor que você.",
    playable: true,
    skin: "#eccfb6",
    hair: "#6b4226",
    eyes: "#3f2a1a",
    outfit: "#4b5563",
  },
  {
    id: "kryde",
    name: "Kryde",
    title: '"Ghost", Senhor do Tempo',
    quote: "Seu tempo Acabou!",
    playable: true,
    locked: true,
    skin: "#e6cdb8",
    hair: "#0d0d10",
    eyes: "#c9a66b",
    outfit: "#1f1b1a",
  },
  {
    id: "draella",
    name: "Draella",
    title: "A Arqueira Perdida",
    quote: "Minhas flechas nunca erram o caminho.",
    playable: true,
    skin: "#f3dcc8",
    hair: "#c2410c",
    eyes: "#166534",
    outfit: "#2f4a2a",
  },
  {
    id: "yukio",
    name: "Yukio",
    title: "Fogo do Amanhecer",
    quote: "O fogo azul é o mais quente.",
    playable: true,
    skin: "#f4e6dc",
    hair: "#e5e7eb",
    eyes: "#38bdf8",
    outfit: "#f1f5f9",
  },
  {
    id: "valefor",
    name: "Valefor",
    title: "Luz e Sombra",
    quote: "Toda luz projeta uma sombra.",
    playable: true,
    skin: "#9c6b43",
    hair: "#d8d8de",
    eyes: "#f8fafc",
    outfit: "#6b1a1f",
  },
  {
    id: "inosuke",
    name: "Inosuke",
    title: "Espadachim Selvagem",
    quote: "SAI DA FRENTE!!!",
    playable: true,
    skin: "#e9e4dc",
    hair: "#8a8f98",
    eyes: "#38bdf8",
    outfit: "#6b4a2f",
  },
];

/** Tower bosses become playable after being chosen as a tower reward. */
export const BOSS_ENTRIES: RosterEntry[] = [
  {
    id: "glando",
    name: "Glando",
    title: "O Coração de Gelo",
    quote: "Au revoir...",
    playable: true,
    locked: true,
    skin: "#6d4b94",
    hair: "#1b1526",
    eyes: "#7dd3fc",
    outfit: "#111116",
  },
  {
    id: "brunj",
    name: "Brunj",
    title: "O Pirata do Espaço",
    quote: "HAHAHAHA",
    playable: true,
    locked: true,
    skin: "#4f8f3d",
    hair: "#f1f5f9",
    eyes: "#fde68a",
    outfit: "#f1ede4",
  },
  {
    id: "misty",
    name: "Misty",
    title: "A Arqueira Dourada",
    quote: "Saber tudo é perder tudo.",
    playable: true,
    locked: true,
    skin: "#f1e2d6",
    hair: "#0b0b10",
    eyes: "#0a0a0a",
    outfit: "#2b2a3a",
  },
  {
    id: "lucifer",
    name: "Lúcifer",
    title: "O Anjo Caído",
    quote: "Ajoelhe-se perante o Fogo Cósmico.",
    playable: true,
    locked: true,
    skin: "#f1ddcc",
    hair: "#dc143c",
    eyes: "#fbbf24",
    outfit: "#f4f1ea",
  },
];

export function entryOf(id: string): RosterEntry | undefined {
  return ROSTER.find((r) => r.id === id) ?? BOSS_ENTRIES.find((r) => r.id === id);
}

/** Debug opens the existing full cast without changing permanent unlocks. */
export function selectionRoster(debug: boolean): RosterEntry[] {
  return [...ROSTER, ...BOSS_ENTRIES];
}

export function canSelect(entry: RosterEntry, debug: boolean, unlocked: readonly string[]): boolean {
  return debug || (entry.playable && (entry.locked !== true || unlocked.includes(entry.id)));
}
