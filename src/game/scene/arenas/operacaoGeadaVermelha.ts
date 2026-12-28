import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { ARENA_COVERS } from "../../sim/arenaCovers";
import { box, plastic } from "../rig";

export const covers = ARENA_COVERS["operacao-geada-vermelha"]!;

/** Build an abandoned open-roof industrial hangar in a hard snowstorm. */
export function buildOperacaoGeadaVermelha(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-operacao-geada-vermelha";

  const concrete = plastic(0x626c79, { roughness: 0.98 });
  const darkConcrete = plastic(0x303943, { metalness: 0.35, roughness: 0.9 });
  const rust = plastic(0x713f31, { metalness: 0.55, roughness: 0.82 });
  const steel = plastic(0x1d252f, { metalness: 0.75, roughness: 0.58 });
  const snow = plastic(0xeef2f7, { roughness: 1 });
  const ice = plastic(0xdce6f0, { roughness: 0.95 });

  const floor = new THREE.Mesh(new THREE.CircleGeometry(ARENA_RADIUS + 0.5, 72), concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.18;
  floor.receiveShadow = true;
  group.add(floor);

  for (let i = 0; i < 92; i++) {
    const angle = i * 2.399963;
    const radius = 2 + ((i * 43) % 190) / 10;
    if (radius > ARENA_RADIUS - 1.5) continue;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const patch = box(0.9 + (i % 5) * 0.55, 0.035, 0.65 + (i % 4) * 0.4, i % 4 === 0 ? snow : ice, x, -0.055, z);
    patch.rotation.y = (i % 9) * 0.23;
    group.add(patch);
  }

  // Tall side walls have open structural bays and leave the sky visible.
  for (const side of [-1, 1] as const) {
    const wallX = side * 21.8;
    group.add(box(0.8, 8.2, 41.5, darkConcrete, wallX, 4.0, 0));
    group.add(box(0.88, 0.24, 41.7, rust, wallX, 8.12, 0));
    for (let z = -19; z <= 19; z += 6.2) {
      group.add(box(0.42, 8.65, 0.48, steel, wallX - side * 0.28, 4.15, z));
      group.add(box(0.5, 0.34, 0.64, rust, wallX - side * 0.28, 7.82, z));
    }
    group.add(box(0.34, 0.38, 41.8, steel, wallX - side * 0.35, 8.5, 0));
    for (const z of [-15, -5, 5, 15]) {
      const brace = box(0.2, 5.4, 0.24, rust, wallX - side * 0.55, 5.1, z);
      brace.rotation.z = side * 0.34;
      group.add(brace);
    }
  }

  // Rear wall with two partially opened industrial gate leaves.
  group.add(box(10.5, 8.2, 0.8, darkConcrete, -15.9, 4.0, 21.8));
  group.add(box(10.5, 8.2, 0.8, darkConcrete, 15.9, 4.0, 21.8));
  for (const x of [-10.5, -5.25, 5.25, 10.5]) {
    group.add(box(0.42, 8.5, 0.5, steel, x, 4.1, 21.25));
    group.add(box(0.55, 0.28, 0.7, rust, x, 7.85, 21.25));
  }
  const gateLeft = new THREE.Group();
  gateLeft.position.set(-5.1, 0, 21.35);
  gateLeft.rotation.y = -0.42;
  gateLeft.add(box(5.7, 7.6, 0.42, steel, -2.55, 3.8, 0));
  for (let i = 0; i < 5; i++) gateLeft.add(box(0.12, 7.35, 0.5, rust, -4.9 + i * 1.15, 3.8, 0));
  group.add(gateLeft);
  const gateRight = new THREE.Group();
  gateRight.position.set(5.1, 0, 21.35);
  gateRight.rotation.y = 0.42;
  gateRight.add(box(5.7, 7.6, 0.42, steel, 2.55, 3.8, 0));
  for (let i = 0; i < 5; i++) gateRight.add(box(0.12, 7.35, 0.5, rust, 0.3 + i * 1.15, 3.8, 0));
  group.add(gateRight);

  // Front access remains open, framed by broken gate stubs.
  for (const side of [-1, 1] as const) {
    group.add(box(5.4, 7.6, 0.6, darkConcrete, side * 18.5, 3.8, -21.6));
    group.add(box(0.4, 8.1, 0.5, rust, side * 15.8, 4.0, -21.15));
  }

  // Roof trusses stop at the edges and never close the center.
  for (const z of [-17, -9, -1, 7, 15]) {
    const cross = box(0.3, 0.34, 0.3, steel, 0, 8.2, z);
    cross.scale.x = 40;
    group.add(cross);
    for (const side of [-1, 1] as const) {
      const brace = box(0.18, 4.4, 0.18, rust, side * 9.5, 6.0, z);
      brace.rotation.z = side * 0.42;
      group.add(brace);
    }
  }

  // Six cargo containers have visible geometry matching the exported collision AABBs.
  const crateMaterials = [
    plastic(0x414b57, { metalness: 0.42, roughness: 0.86 }),
    plastic(0x59636f, { metalness: 0.38, roughness: 0.88 }),
    plastic(0x343d47, { metalness: 0.5, roughness: 0.82 }),
  ];
  covers.forEach((cover, index) => {
    const width = cover.maxX - cover.minX;
    const depth = cover.maxZ - cover.minZ;
    const centerX = (cover.minX + cover.maxX) / 2;
    const centerZ = (cover.minZ + cover.maxZ) / 2;
    const container = new THREE.Group();
    container.position.set(centerX, 0, centerZ);
    container.name = cover.id;
    const material = crateMaterials[index % crateMaterials.length]!;
    container.add(box(width, cover.height, depth, material, 0, cover.height / 2, 0));
    container.add(box(width + 0.12, 0.13, depth + 0.12, snow, 0, cover.height + 0.035, 0));
    for (const sx of [-1, 1] as const) {
      for (const sz of [-1, 1] as const) {
        container.add(box(0.17, cover.height, 0.17, steel, sx * (width / 2 - 0.1), cover.height / 2, sz * (depth / 2 - 0.1)));
      }
    }
    const ribCount = Math.max(2, Math.floor(width / 1.2));
    for (let i = 0; i < ribCount; i++) {
      const x = -width / 2 + ((i + 0.5) / ribCount) * width;
      container.add(box(0.1, cover.height - 0.22, 0.08, rust, x, cover.height / 2, depth / 2 + 0.055));
    }
    container.add(box(width * 0.42, 0.18, 0.08, rust, 0, cover.height * 0.56, depth / 2 + 0.065));
    container.add(box(width * 0.18, 0.22, 0.09, steel, 0, cover.height * 0.34, depth / 2 + 0.07));
    group.add(container);
  });

  // Broken pallets and loose structural debris are decorative only.
  for (const [x, z, rot] of [[-17, -9, 0.18], [16, 8, -0.3], [-15, 16, 0.5], [16, -17, -0.2]] as const) {
    const pallet = new THREE.Group();
    pallet.position.set(x, 0, z);
    pallet.rotation.y = rot;
    pallet.add(
      box(1.6, 0.12, 1.1, rust, 0, 0.12, 0),
      box(1.6, 0.1, 0.12, steel, 0, 0.24, -0.42),
      box(1.6, 0.1, 0.12, steel, 0, 0.24, 0),
      box(1.6, 0.1, 0.12, steel, 0, 0.24, 0.42),
    );
    group.add(pallet);
  }

  // Intense diagonal snowstorm: flakes fall quickly and drift across the arena.
  const count = 360;
  const positions = new Float32Array(count * 3);
  const velocity = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.399963;
    const radius = (i % 31) / 31 * (ARENA_RADIUS - 1.5);
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = 1 + (i % 19) * 0.82;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
    velocity[i * 3] = -3.2 - (i % 5) * 0.42;
    velocity[i * 3 + 1] = -7.5 - (i % 7) * 0.55;
    velocity[i * 3 + 2] = 1.1 + (i % 4) * 0.32;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  snowGeometry.userData["velocity"] = velocity;
  const snowstorm = new THREE.Points(
    snowGeometry,
    new THREE.PointsMaterial({ color: 0xf8fbff, size: 0.16, transparent: true, opacity: 0.88, depthWrite: false, sizeAttenuation: true }),
  );
  snowstorm.name = "geada-snowstorm";
  group.add(snowstorm);
  return group;
}

export function updateOperacaoGeadaVermelha(group: THREE.Group, _time: number, dt: number): void {
  const snowstorm = group.getObjectByName("geada-snowstorm") as THREE.Points | undefined;
  if (!snowstorm) return;
  const positions = snowstorm.geometry.getAttribute("position") as THREE.BufferAttribute;
  const velocity = snowstorm.geometry.userData["velocity"] as Float32Array | undefined;
  if (!velocity) return;
  const extent = ARENA_RADIUS - 1;
  for (let i = 0; i < velocity.length / 3; i++) {
    const x = positions.getX(i) + velocity[i * 3]! * dt;
    const y = positions.getY(i) + velocity[i * 3 + 1]! * dt;
    const z = positions.getZ(i) + velocity[i * 3 + 2]! * dt;
    positions.setXYZ(i, x < -extent ? extent : x, y < 0 ? 17 + (i % 11) * 0.35 : y, z > extent ? -extent : z);
  }
  positions.needsUpdate = true;
}
