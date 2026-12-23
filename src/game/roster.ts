/** The full cast, for the character select. `playable` ones exist in sim/characters. */
export interface RosterEntry {
  id: string;
  name: string;
  title: string;
  playable: boolean;
  skin: string;
  hair: string;
  eyes: string;
  outfit: string;
}

export const ROSTER: RosterEntry[] = [
  { id: "claire", name: "Claire", title: "Alquimista de Sangue", playable: true, skin: "#f3dcd4", hair: "#e9e4ee", eyes: "#ff2d55", outfit: "#4a0f22" },
  { id: "severino", name: "Severino", title: "Rei Demônio", playable: false, skin: "#f1d9c5", hair: "#f2d675", eyes: "#e11d2e", outfit: "#1a1024" },
  { id: "guts", name: "Guts", title: "O Dragão", playable: true, skin: "#2b3140", hair: "#596378", eyes: "#9be7ff", outfit: "#2b3140" },
  { id: "zahir", name: "Zahir", title: "O Rei", playable: false, skin: "#d9a273", hair: "#d9481f", eyes: "#111111", outfit: "#1f9bb3" },
  { id: "darkkano", name: "Darkkano", title: "O Samurai Negro", playable: false, skin: "#e3c7b0", hair: "#0c0c10", eyes: "#a855f7", outfit: "#0c0c10" },
  { id: "john", name: "John", title: "O Avatar", playable: false, skin: "#f1d9c5", hair: "#15151a", eyes: "#3b82f6", outfit: "#2f5f8f" },
  { id: "ember", name: "Ember", title: "Prodígio do Fogo", playable: false, skin: "#f1d9c5", hair: "#15151a", eyes: "#22c55e", outfit: "#c2410c" },
  { id: "bruce", name: "Bruce", title: "O Veterano", playable: false, skin: "#eccfb6", hair: "#6b4226", eyes: "#3f2a1a", outfit: "#4b5563" },
  { id: "draella", name: "Draella", title: "A Arqueira Perdida", playable: false, skin: "#f3dcc8", hair: "#c2410c", eyes: "#166534", outfit: "#3f5a36" },
];
