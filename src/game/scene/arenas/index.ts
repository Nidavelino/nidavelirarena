import type * as THREE from "three";
import type { ArenaCover } from "../../sim/arenaCovers";
import { ARENA_COVERS } from "../../sim/arenaCovers";
import { buildOperacaoGeadaVermelha, updateOperacaoGeadaVermelha } from "./operacaoGeadaVermelha";
import { buildColiseu, updateColiseu } from "./coliseu";
import { buildCampanarios, updateCampanarios } from "./campanarios";
import { buildBiblioteca, updateBiblioteca } from "./biblioteca";
import { buildCampoVulcanico, updateCampoVulcanico } from "./campoVulcanico";
import { buildCampoTreino, updateCampoTreino } from "./campoTreino";
import { buildRuptura, updateRuptura } from "./ruptura";

export interface ArenaTheme {
  background: number;
  fog: { color: number; near: number; far: number };
  lighting: { ambient: number; directional: number; directionalColor: number };
  build: () => THREE.Group;
  update?: (group: THREE.Group, time: number, dt: number) => void;
  covers?: readonly ArenaCover[];
  /** Disable shadow maps in lightweight arenas. */
  shadows?: boolean;
}

/** Register story-specific arenas here; future maps can be added without growing arena.ts. */
export const ARENA_THEMES: Record<string, ArenaTheme> = {
  coliseu: {
    background: 0x8c765c,
    fog: { color: 0xb8a68a, near: 55, far: 180 },
    lighting: { ambient: 0.88, directional: 1.28, directionalColor: 0xffe2b8 },
    build: buildColiseu,
    update: updateColiseu,
  },
  glando: {
    background: 0x65717f,
    fog: { color: 0x9aa6b4, near: 18, far: 125 },
    lighting: { ambient: 0.82, directional: 1.35, directionalColor: 0xdbe5f0 },
    build: buildOperacaoGeadaVermelha,
    update: updateOperacaoGeadaVermelha,
    covers: ARENA_COVERS["glando"] ?? ARENA_COVERS["operacao-geada-vermelha"] ?? [],
  },
  "operacao-geada-vermelha": {
    background: 0x65717f,
    fog: { color: 0x9aa6b4, near: 18, far: 125 },
    lighting: { ambient: 0.82, directional: 1.35, directionalColor: 0xdbe5f0 },
    build: buildOperacaoGeadaVermelha,
    update: updateOperacaoGeadaVermelha,
    covers: ARENA_COVERS["operacao-geada-vermelha"] ?? [],
  },
  "campanario-das-corujas": {
    background: 0x1c0b33,
    fog: { color: 0x3b1b59, near: 35, far: 150 },
    lighting: { ambient: 0.62, directional: 1.05, directionalColor: 0xd8b4fe },
    build: buildCampanarios,
    update: updateCampanarios,
  },
  arcanium: {
    background: 0x120b16,
    fog: { color: 0x241a2c, near: 28, far: 135 },
    lighting: { ambient: 0.72, directional: 1.18, directionalColor: 0xffd99a },
    build: buildBiblioteca,
    update: updateBiblioteca,
  },
  misty: {
    background: 0x120b16,
    fog: { color: 0x241a2c, near: 28, far: 135 },
    lighting: { ambient: 0.72, directional: 1.18, directionalColor: 0xffd99a },
    build: buildBiblioteca,
    update: updateBiblioteca,
  },
  lucifer: {
    background: 0x2b0709,
    fog: { color: 0x3a0a0d, near: 24, far: 145 },
    lighting: { ambient: 0.62, directional: 1.35, directionalColor: 0xff7a45 },
    build: buildCampoVulcanico,
    update: updateCampoVulcanico,
  },
  ruptura: {
    background: 0x101713,
    fog: { color: 0x17221b, near: 30, far: 145 },
    lighting: { ambient: 0.72, directional: 1.05, directionalColor: 0xc8d7bc },
    build: buildRuptura,
    update: updateRuptura,
    shadows: false,
  },
  "campo-treino": {
    background: 0x68b9f5,
    fog: { color: 0x9bcff2, near: 95, far: 240 },
    lighting: { ambient: 1.08, directional: 1.15, directionalColor: 0xfff8e8 },
    build: buildCampoTreino,
    update: updateCampoTreino,
    shadows: false,
  },
};
