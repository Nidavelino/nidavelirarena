import type * as THREE from "three";
import type { ArenaCover } from "../../sim/arenaCovers";
import { ARENA_COVERS } from "../../sim/arenaCovers";
import { buildOperacaoGeadaVermelha, updateOperacaoGeadaVermelha } from "./operacaoGeadaVermelha";

export interface ArenaTheme {
  background: number;
  fog: { color: number; near: number; far: number };
  lighting: { ambient: number; directional: number; directionalColor: number };
  build: () => THREE.Group;
  update?: (group: THREE.Group, time: number, dt: number) => void;
  covers?: readonly ArenaCover[];
}

/** Register story-specific arenas here; future maps can be added without growing arena.ts. */
export const ARENA_THEMES: Record<string, ArenaTheme> = {
  "operacao-geada-vermelha": {
    background: 0xf4f7fb,
    fog: { color: 0xf1f5f9, near: 8, far: 100 },
    lighting: { ambient: 1.15, directional: 1.35, directionalColor: 0xffffff },
    build: buildOperacaoGeadaVermelha,
    update: updateOperacaoGeadaVermelha,
    covers: ARENA_COVERS["operacao-geada-vermelha"],
  },
};
