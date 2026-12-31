import type * as THREE from "three";
import type { ArenaCover } from "../../sim/arenaCovers";
import { ARENA_COVERS } from "../../sim/arenaCovers";
import { buildOperacaoGeadaVermelha, updateOperacaoGeadaVermelha } from "./operacaoGeadaVermelha";
import { buildColiseu, updateColiseu } from "./coliseu";
import { buildCampanarios, updateCampanarios } from "./campanarios";
import { buildNavioPirata, updateNavioPirata } from "./navioPirata";
import { buildBiblioteca, updateBiblioteca } from "./biblioteca";
import { buildEmptyArenaTemplate, emptyArenaPalette } from "./templates";
import { buildCampoVulcanico, updateCampoVulcanico } from "./campoVulcanico";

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
  "templo-submarino": {
    background: 0xe8835a,
    fog: { color: 0x315568, near: 32, far: 165 },
    lighting: { ambient: 0.78, directional: 1.32, directionalColor: 0xffd0a0 },
    build: buildNavioPirata,
    update: updateNavioPirata,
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
  "arena-ruinas-01": {
    background: emptyArenaPalette(0).sky,
    fog: { color: emptyArenaPalette(0).fog, near: 90, far: 220 },
    lighting: { ambient: 0.72, directional: 1.3, directionalColor: 0xcac3e8 },
    build: () => buildEmptyArenaTemplate(0),
  },
  "arena-astral-02": {
    background: emptyArenaPalette(1).sky,
    fog: { color: emptyArenaPalette(1).fog, near: 90, far: 220 },
    lighting: { ambient: 0.8, directional: 1.25, directionalColor: 0x9bbdff },
    build: () => buildEmptyArenaTemplate(1),
  },
  "arena-industrial-03": {
    background: emptyArenaPalette(2).sky,
    fog: { color: emptyArenaPalette(2).fog, near: 90, far: 220 },
    lighting: { ambient: 0.78, directional: 1.35, directionalColor: 0xe6c49a },
    build: () => buildEmptyArenaTemplate(2),
  },
};
