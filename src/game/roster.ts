/** The full cast, for the character select. `playable` ones exist in sim/characters. */
export interface RosterEntry {
  id: string;
  name: string;
  title: string;
  /** What they say on the versus screen. */
  quote: string;
  playable: boolean;
  skin: string;
  hair: string;
  eyes: string;
  outfit: string;
}

export const ROSTER: RosterEntry[] = [
  { id: "claire", name: "Claire", title: "Alquimista de Sangue", quote: "Seu sangue vai me contar tudo.", playable: true, skin: "#f3dcd4", hair: "#dc143c", eyes: "#ff2d55", outfit: "#4a0f22" },
  { id: "severino", name: "Severino", title: "Rei Demônio", quote: "Ajoelhe-se. Meus demônios estão com fome.", playable: true, skin: "#f1d9c5", hair: "#f2d675", eyes: "#e11d2e", outfit: "#1a1024" },
  { id: "guts", name: "Guts", title: "O Dragão do Leste", quote: "O trovão avisa. Eu não.", playable: true, skin: "#f1ddcc", hair: "#101014", eyes: "#4cc9ff", outfit: "#17181d" },
  { id: "wanheada", name: "Wanheada", title: "A Capeituda", quote: "Vem, que eu adoro brincar com fogo.", playable: true, skin: "#cf3c4e", hair: "#20101e", eyes: "#ffb15d", outfit: "#321a30" },
  { id: "zahir", name: "Zahir", title: "O Rei", quote: "Relaxa, irmão. Vai doer só um pouquinho.", playable: true, skin: "#d9a273", hair: "#dc143c", eyes: "#111111", outfit: "#1f9bb3" },
  { id: "darkkano", name: "Darkkano", title: "O Samurai Negro", quote: "Um corte. É tudo de que preciso.", playable: true, skin: "#e3c7b0", hair: "#0c0c10", eyes: "#a855f7", outfit: "#0c0c10" },
  { id: "john", name: "John", title: "O Avatar", quote: "Os quatro elementos respondem a mim.", playable: true, skin: "#f1d9c5", hair: "#15151a", eyes: "#3b82f6", outfit: "#2f5f8f" },
  { id: "ember", name: "Ember", title: "Prodígio do Fogo", quote: "Eu vou queimar mais forte que todos!", playable: true, skin: "#f1d9c5", hair: "#15151a", eyes: "#22c55e", outfit: "#c2410c" },
  { id: "bruce", name: "Bruce", title: "O Veterano", quote: "Já enterrei gente melhor que você.", playable: true, skin: "#eccfb6", hair: "#6b4226", eyes: "#3f2a1a", outfit: "#4b5563" },
  { id: "draella", name: "Draella", title: "A Arqueira Perdida", quote: "Minhas flechas nunca erram o caminho.", playable: true, skin: "#f3dcc8", hair: "#c2410c", eyes: "#166534", outfit: "#3f5a36" },
];
