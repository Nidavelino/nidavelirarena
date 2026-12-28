import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { ARENA_COVERS } from "../../sim/arenaCovers";
import { box, plastic } from "../rig";

export const covers = ARENA_COVERS["operacao-geada-vermelha"]!;

type TrenchLayout = {
  cover: (typeof covers)[number];
  horizontal: boolean;
  inward: -1 | 1;
};

const trenches: TrenchLayout[] = [
  { cover: covers[0]!, horizontal: true, inward: 1 },
  { cover: covers[1]!, horizontal: true, inward: -1 },
  { cover: covers[2]!, horizontal: false, inward: -1 },
  { cover: covers[3]!, horizontal: false, inward: 1 },
];

/** Build the snowfield, four covered trenches, perimeter wall and light props. */
export function buildOperacaoGeadaVermelha(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-operacao-geada-vermelha";

  const snow = plastic(0xf4f7fb, { roughness: 1 });
  const packedSnow = plastic(0xe8eef5, { roughness: 1 });
  const concrete = plastic(0x59616d, { roughness: 0.96 });
  const concreteLight = plastic(0x8b95a3, { roughness: 0.96 });
  const darkBag = plastic(0x343b45, { roughness: 1 });
  const crateMat = plastic(0x4b5563, { roughness: 0.95 });
  const black = plastic(0x171b22, { metalness: 0.35, roughness: 0.9 });
  const redGlow = new THREE.MeshStandardMaterial({
    color: 0x7f1018,
    emissive: 0xff1a1a,
    emissiveIntensity: 2.2,
    roughness: 0.55,
  });

  // Continuous snow base with subtle stepped relief.
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(ARENA_RADIUS + 0.8, 72),
    snow,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.16;
  floor.receiveShadow = true;
  group.add(floor);

  const packedFloor = new THREE.Mesh(
    new THREE.CircleGeometry(ARENA_RADIUS - 0.5, 72),
    packedSnow,
  );
  packedFloor.rotation.x = -Math.PI / 2;
  packedFloor.position.y = -0.145;
  packedFloor.receiveShadow = true;
  group.add(packedFloor);

  // Deterministic low snowdrifts and slabs: subtle enough not to obscure combat.
  for (let i = 0; i < 96; i++) {
    const angle = i * 2.399963;
    const radius = 2.5 + ((i * 37) % 180) / 10;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (radius > ARENA_RADIUS - 2) continue;
    const w = 0.7 + (i % 5) * 0.22;
    const d = 0.55 + (i % 4) * 0.18;
    const relief = box(w, 0.035 + (i % 3) * 0.018, d, i % 3 === 0 ? snow : packedSnow, x, -0.075, z);
    relief.rotation.y = (i % 7) * 0.19;
    group.add(relief);
  }

  // Low modular concrete/snow wall around the perimeter.
  const wallRadius = ARENA_RADIUS - 1.15;
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2;
    const x = Math.sin(angle) * wallRadius;
    const z = Math.cos(angle) * wallRadius;
    const segment = box(2.25, 1.15 + (i % 4 === 0 ? 0.18 : 0), 1.05, i % 3 === 0 ? concreteLight : concrete, x, 0.55, z);
    segment.rotation.y = angle;
    group.add(segment);
    group.add(box(2.28, 0.13, 1.08, snow, x, 1.17, z));
  }

  // Four sunken trench beds; each outward lip is the matching projectile-cover AABB.
  for (const trench of trenches) {
    const { cover, horizontal, inward } = trench;
    const centerX = horizontal ? cover.x : cover.x + inward * 1.85;
    const centerZ = horizontal ? cover.z + inward * 1.85 : cover.z;
    const trenchWidth = horizontal ? 8.1 : 3.7;
    const trenchDepth = horizontal ? 3.7 : 8.1;
    const pit = box(trenchWidth, 0.08, trenchDepth, concrete, centerX, -0.02, centerZ);
    group.add(pit);
    group.add(box(trenchWidth - 0.35, 0.035, trenchDepth - 0.35, packedSnow, centerX, 0.035, centerZ));

    const along = horizontal ? cover.width : cover.depth;
    const segmentCount = 7;
    for (let i = 0; i < segmentCount; i++) {
      const offset = ((i + 0.5) / segmentCount - 0.5) * along;
      const x = horizontal ? cover.x + offset : cover.x;
      const z = horizontal ? cover.z : cover.z + offset;
      const wallW = horizontal ? along / segmentCount + 0.04 : cover.width;
      const wallD = horizontal ? cover.depth : along / segmentCount + 0.04;
      group.add(box(wallW, cover.height, wallD, concreteLight, x, cover.height / 2, z));
      group.add(box(wallW + 0.06, 0.14, wallD + 0.06, snow, x, cover.height + 0.04, z));

      // Dark sandbags stacked on the player-facing side of the berm.
      const bagX = horizontal ? x : x + inward * 0.58;
      const bagZ = horizontal ? z + inward * 0.58 : z;
      const bagW = horizontal ? wallW * 0.82 : 0.62;
      const bagD = horizontal ? 0.62 : wallD * 0.82;
      group.add(box(bagW, 0.24, bagD, darkBag, bagX, 0.28, bagZ));
      group.add(box(bagW * 0.82, 0.2, bagD * 0.82, darkBag, bagX, 0.5, bagZ));
    }

    // Side lips make the trench read as a continuous, open-topped fighting position.
    for (const side of [-1, 1] as const) {
      const x = horizontal ? centerX + side * 4.0 : centerX + side * 1.65;
      const z = horizontal ? centerZ : centerZ + side * 4.0;
      const w = horizontal ? 0.55 : 0.5;
      const d = horizontal ? 0.5 : 0.55;
      group.add(box(w, 0.78, d, concrete, x, 0.36, z));
      group.add(box(w + 0.08, 0.12, d + 0.08, snow, x, 0.78, z));
    }
  }

  // Supply / ammunition crates near two trench entrances.
  const addCrate = (x: number, z: number, rotation: number) => {
    const crate = new THREE.Group();
    crate.position.set(x, 0, z);
    crate.rotation.y = rotation;
    crate.add(
      box(1.12, 0.9, 0.92, crateMat, 0, 0.45, 0),
      box(1.16, 0.12, 0.96, concreteLight, 0, 0.92, 0),
      box(0.16, 0.7, 0.05, redGlow, 0, 0.48, 0.49),
      box(0.72, 0.14, 0.05, redGlow, 0, 0.48, 0.49),
      box(0.12, 0.84, 0.1, black, 0, 0.45, -0.48),
    );
    group.add(crate);
  };
  addCrate(-13.2, -12.4, 0.28);
  addCrate(13.1, 12.0, -0.42);
  addCrate(-13.1, 12.3, 0.7);
  addCrate(13.0, -12.5, -0.55);

  // Barbed wire in the four outer corners: dark posts and a simple zig-zag cable.
  const wireMat = new THREE.LineBasicMaterial({ color: 0x252a31 });
  for (const sx of [-1, 1] as const) {
    for (const sz of [-1, 1] as const) {
      const baseX = sx * 16.8;
      const baseZ = sz * 16.8;
      const p1 = new THREE.Vector3(baseX - sx * 1.3, 0.55, baseZ);
      const p2 = new THREE.Vector3(baseX + sx * 1.3, 0.55, baseZ + sz * 0.6);
      group.add(box(0.14, 1.1, 0.14, black, p1.x, 0.55, p1.z));
      group.add(box(0.14, 1.1, 0.14, black, p2.x, 0.55, p2.z));
      const points = [p1, new THREE.Vector3(baseX, 1.05, baseZ + sz * 0.3), p2];
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      group.add(new THREE.Line(geometry, wireMat));
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        const x = THREE.MathUtils.lerp(p1.x, p2.x, t);
        const z = THREE.MathUtils.lerp(p1.z, p2.z, t);
        const barb = box(0.045, 0.28, 0.045, black, x, 0.92, z);
        barb.rotation.z = i % 2 === 0 ? 0.72 : -0.72;
        group.add(barb);
      }
    }
  }

  // Four red warning flares with gentle pools of light on the snow.
  const flarePositions: [number, number][] = [[-17, -3], [17, 3], [-3, 17], [3, -17]];
  for (const [x, z] of flarePositions) {
    const flare = new THREE.Group();
    flare.position.set(x, 0, z);
    flare.add(
      new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.72, 6), redGlow),
      new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 6), redGlow),
    );
    flare.children[1]!.position.y = 0.48;
    group.add(flare);
    const light = new THREE.PointLight(0xff1a1a, 2.8, 7, 2);
    light.position.set(x, 1.1, z);
    group.add(light);
    const glowDisk = new THREE.Mesh(
      new THREE.CircleGeometry(1.15, 16),
      new THREE.MeshBasicMaterial({ color: 0xff1a1a, transparent: true, opacity: 0.09, depthWrite: false }),
    );
    glowDisk.rotation.x = -Math.PI / 2;
    glowDisk.position.set(x, 0.012, z);
    group.add(glowDisk);
  }

  // Lightweight falling snow (the update callback wraps flakes to the top).
  const count = 220;
  const positions = new Float32Array(count * 3);
  const speeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963;
    const r = (i % 23) / 23 * (ARENA_RADIUS - 2);
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = 2 + (i % 17) * 0.9;
    positions[i * 3 + 2] = Math.sin(a) * r;
    speeds[i] = 0.8 + (i % 7) * 0.16;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  snowGeometry.userData["fallSpeeds"] = speeds;
  const snowPoints = new THREE.Points(
    snowGeometry,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.12, transparent: true, opacity: 0.85, depthWrite: false }),
  );
  snowPoints.name = "geada-snowfall";
  group.add(snowPoints);

  return group;
}

export function updateOperacaoGeadaVermelha(group: THREE.Group, _time: number, dt: number): void {
  const snow = group.getObjectByName("geada-snowfall") as THREE.Points | undefined;
  if (!snow) return;
  const position = snow.geometry.getAttribute("position") as THREE.BufferAttribute;
  const speeds = snow.geometry.userData["fallSpeeds"] as Float32Array | undefined;
  if (!speeds) return;
  for (let i = 0; i < speeds.length; i++) {
    const y = position.getY(i) - speeds[i]! * dt;
    position.setY(i, y < 0 ? 17 + (i % 9) * 0.35 : y);
  }
  position.needsUpdate = true;
}
