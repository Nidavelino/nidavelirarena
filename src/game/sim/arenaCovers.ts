/** Pure simulation-space cover rectangles shared by arena rendering and collision. */
export interface ArenaCover {
  id: string;
  /** Center in world X/Z coordinates. */
  x: number;
  z: number;
  /** Full horizontal dimensions of the blocking rectangle. */
  width: number;
  depth: number;
  /** Height above the snow surface; projectiles above it pass over. */
  height: number;
}

export const ARENA_COVERS: Record<string, readonly ArenaCover[]> = {
  "operacao-geada-vermelha": [
    { id: "trench-north", x: 0, z: -12.2, width: 8.8, depth: 0.95, height: 1.55 },
    { id: "trench-south", x: 0, z: 12.2, width: 8.8, depth: 0.95, height: 1.55 },
    { id: "trench-east", x: 12.2, z: 0, width: 0.95, depth: 8.8, height: 1.55 },
    { id: "trench-west", x: -12.2, z: 0, width: 0.95, depth: 8.8, height: 1.55 },
  ],
};
