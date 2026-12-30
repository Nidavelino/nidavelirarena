import * as THREE from "three";

/**
 * Clean, unobstructed foundations for future player-made arenas.
 * Keep the center free: combat visibility and arena collisions are easier to tune
 * when decorative geometry is added only around the perimeter.
 */
const PALETTES = [
  { sky: 0x171b28, floor: 0x373947, ring: 0x8571bb, fog: 0x252538 },
  { sky: 0x070d20, floor: 0x151d38, ring: 0x4b9cff, fog: 0x101a34 },
  { sky: 0x20201e, floor: 0x363331, ring: 0xd58a42, fog: 0x292725 },
] as const;

export function buildEmptyArenaTemplate(variant: 0 | 1 | 2): THREE.Group {
  const palette = PALETTES[variant];
  const group = new THREE.Group();

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(180, 16, 12),
    new THREE.MeshBasicMaterial({
      color: palette.sky,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -10;
  group.add(sky);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(36, 64),
    new THREE.MeshStandardMaterial({ color: palette.floor, roughness: 0.94, metalness: 0.08 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const perimeter = new THREE.Mesh(
    new THREE.TorusGeometry(34.6, 0.16, 6, 96),
    new THREE.MeshStandardMaterial({
      color: palette.ring,
      emissive: palette.ring,
      emissiveIntensity: 0.28,
      roughness: 0.6,
      metalness: 0.45,
    }),
  );
  perimeter.rotation.x = Math.PI / 2;
  perimeter.position.y = 0.06;
  group.add(perimeter);

  const centerMark = new THREE.Mesh(
    new THREE.RingGeometry(3.8, 4.0, 64),
    new THREE.MeshBasicMaterial({ color: palette.ring, transparent: true, opacity: 0.38, side: THREE.DoubleSide }),
  );
  centerMark.rotation.x = -Math.PI / 2;
  centerMark.position.y = 0.025;
  group.add(centerMark);

  return group;
}

export function emptyArenaPalette(variant: 0 | 1 | 2) {
  return PALETTES[variant];
}
