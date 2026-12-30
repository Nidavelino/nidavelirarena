/** Pure simulation-space cover rectangles shared by arena rendering and collision. */
export interface ArenaCover {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

/** Segment-versus-AABB visibility test in the X/Z plane. */
function segmentHitsCover(ax: number, az: number, bx: number, bz: number, cover: ArenaCover): boolean {
  const dx = bx - ax;
  const dz = bz - az;
  let tMin = 0;
  let tMax = 1;
  const clip = (origin: number, delta: number, min: number, max: number): boolean => {
    if (Math.abs(delta) < 1e-8) return origin > min && origin < max;
    let a = (min - origin) / delta;
    let b = (max - origin) / delta;
    if (a > b) [a, b] = [b, a];
    tMin = Math.max(tMin, a);
    tMax = Math.min(tMax, b);
    return tMin <= tMax;
  };
  if (!clip(ax, dx, cover.minX, cover.maxX)) return false;
  if (!clip(az, dz, cover.minZ, cover.maxZ)) return false;
  return tMax > 0.001 && tMin < 0.999 && tMin <= tMax;
}

export function hasLineOfSight(ax: number, az: number, bx: number, bz: number, covers: readonly ArenaCover[]): boolean {
  return !covers.some((cover) => segmentHitsCover(ax, az, bx, bz, cover));
}

export const ARENA_COVERS: Record<string, readonly ArenaCover[]> = {
  glando: [
    { id: "cargo-west", minX: -10, maxX: -5.8, minZ: -5.6, maxZ: -2.2, height: 2.45 },
    { id: "cargo-center-east", minX: 5.3, maxX: 9.1, minZ: -3.1, maxZ: 0.7, height: 2.35 },
    { id: "cargo-center-north", minX: -2.1, maxX: 2.1, minZ: 4.0, maxZ: 7.7, height: 2.5 },
    { id: "cargo-rear-west", minX: -14.2, maxX: -10.7, minZ: 10.0, maxZ: 14.2, height: 2.3 },
    { id: "cargo-south-east", minX: 10.8, maxX: 15.1, minZ: -14.8, maxZ: -11.8, height: 2.55 },
    { id: "cargo-north-west", minX: -6.0, maxX: -2.8, minZ: 15.0, maxZ: 18.0, height: 2.2 },
  ],
  "operacao-geada-vermelha": [
    { id: "cargo-west", minX: -10, maxX: -5.8, minZ: -5.6, maxZ: -2.2, height: 2.45 },
    { id: "cargo-center-east", minX: 5.3, maxX: 9.1, minZ: -3.1, maxZ: 0.7, height: 2.35 },
    { id: "cargo-center-north", minX: -2.1, maxX: 2.1, minZ: 4.0, maxZ: 7.7, height: 2.5 },
    { id: "cargo-rear-west", minX: -14.2, maxX: -10.7, minZ: 10.0, maxZ: 14.2, height: 2.3 },
    { id: "cargo-south-east", minX: 10.8, maxX: 15.1, minZ: -14.8, maxZ: -11.8, height: 2.55 },
    { id: "cargo-north-west", minX: -6.0, maxX: -2.8, minZ: 15.0, maxZ: 18.0, height: 2.2 },
  ],
};
