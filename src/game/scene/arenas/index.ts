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
    background: 0x65717f,
    fog: { color: 0x9aa6b4, near: 18, far: 125 },
    lighting: { ambient: 0.82, directional: 1.35, directionalColor: 0xdbe5f0 },
    build: buildOperacaoGeadaVermelha,
    update: updateOperacaoGeadaVermelha,
    covers: ARENA_COVERS["operacao-geada-vermelha"] ?? [],
  },
};
