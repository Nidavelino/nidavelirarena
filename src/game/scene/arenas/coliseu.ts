import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { box, plastic } from "../rig";

const FLOOR_Y = -0.08;
const SEGMENTS = 32;

/** Coliseu de Aurin: arena de areia, arquibancadas, arcos e tochas. */
export function buildColiseu(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-coliseu";

  const sand = plastic(0xc2a06b, { roughness: 1 });
  const stone = plastic(0xb8a68a, { roughness: 0.95 });
  const darkStone = plastic(0x7d6d58, { roughness: 0.98 });
  const gold = plastic(0xd4a63a, { metalness: 0.7, roughness: 0.4 });
  const red = plastic(0x7a1f24, { roughness: 0.9 });
  const wood = plastic(0x4c3020, { roughness: 0.9 });

  const flat = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number, x = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  const radius = ARENA_RADIUS;
  flat(new THREE.CircleGeometry(radius + 1.1, 72), sand, FLOOR_Y);
  flat(new THREE.RingGeometry(5.2, 5.6, 64), gold, FLOOR_Y + 0.01);
  flat(new THREE.RingGeometry(radius - 0.7, radius - 0.3, 72), darkStone, FLOOR_Y + 0.01);

  [0xe2572b, 0x2f8fd8, 0x5a9e4b, 0xdfe8f0, 0x8b5cf6].forEach((color, i) => {
    const angle = (i / 5) * Math.PI * 2;
    flat(new THREE.CircleGeometry(0.8, 32), plastic(color, { roughness: 0.7 }), FLOOR_Y + 0.02,
      Math.cos(angle) * 5.4, Math.sin(angle) * 5.4);
  });

  const profile = [
    [radius + 1, FLOOR_Y], [radius + 1, 2], [radius + 3, 2], [radius + 3, 3.3],
    [radius + 5, 3.3], [radius + 5, 4.6], [radius + 7.5, 4.6],
  ].map(([r, y]) => new THREE.Vector2(r!, y!));

  const standsMaterial = stone.clone() as THREE.MeshStandardMaterial;
  standsMaterial.side = THREE.DoubleSide;
  standsMaterial.flatShading = true;
  const stands = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), standsMaterial);
  stands.receiveShadow = true;
  group.add(stands);

  const crowd = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.6, 0.9, 0.5),
    new THREE.MeshStandardMaterial({ roughness: 1 }),
    270,
  );
  const dummy = new THREE.Object3D();
  const tones = [0x8c2f39, 0x2f4b7c, 0x3f6b45, 0xd8c9a3, 0x5b3a6e];
  for (let i = 0; i < 270; i++) {
    const row = i % 3;
    const angle = (Math.floor(i / 3) / 90) * Math.PI * 2 + row * 0.03;
    const r = radius + 2 + row * 2;
    dummy.position.set(Math.cos(angle) * r, 2.45 + row * 1.3, Math.sin(angle) * r);
    dummy.rotation.y = -angle - Math.PI / 2;
    dummy.scale.setScalar(i % 11 === 0 ? 0 : 0.85 + (i % 4) * 0.08);
    dummy.updateMatrix();
    crowd.setMatrixAt(i, dummy.matrix);
    crowd.setColorAt(i, new THREE.Color(tones[(i * 7) % tones.length]!));
  }
  group.add(crowd);

  const archRadius = radius + 7.5;
  const width = (Math.PI * 2 * archRadius) / SEGMENTS;
  const archGeometry = new THREE.TorusGeometry(width / 2 - 0.5, 0.35, 6, 14, Math.PI);
  for (let i = 0; i < SEGMENTS; i++) {
    const angle = (i / SEGMENTS) * Math.PI * 2;
    const section = new THREE.Group();
    section.position.set(Math.cos(angle) * archRadius, 4.6, Math.sin(angle) * archRadius);
    section.rotation.y = -angle - Math.PI / 2;
    if (Math.sin(angle) < -0.7) {
      section.add(box(0.9, 1.4, 1, darkStone, -width / 2, 0.7, 0));
    } else {
      const arch = new THREE.Mesh(archGeometry, stone);
      arch.position.y = 3.4;
      section.add(
        box(0.9, 3.6, 1, stone, -width / 2, 1.8, 0),
        box(0.9, 3.6, 1, stone, width / 2, 1.8, 0),
        arch,
        box(width + 0.3, 0.7, 1.2, darkStone, 0, 6, 0),
      );
      if (i % 4 === 0) {
        section.add(
          box(1.7, 3.6, 0.1, red, 0, 3.4, 0.6),
          box(1.9, 0.18, 0.2, gold, 0, 5.25, 0.65),
          box(0.7, 0.7, 0.12, gold, 0, 3.6, 0.68),
        );
      }
    }
    group.add(section);
  }

  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const gate = new THREE.Group();
    gate.position.set(Math.cos(angle) * (radius + 0.95), 0, Math.sin(angle) * (radius + 0.95));
    gate.rotation.y = -angle - Math.PI / 2;
    gate.add(box(3.4, 1.9, 0.2, wood, 0, 0.9, 0), box(4, 0.3, 0.4, gold, 0, 1.95, 0));
    for (let x = -1.2; x <= 1.2; x += 0.6) gate.add(box(0.1, 1.8, 0.28, darkStone, x, 0.9, 0));
    group.add(gate);
  }

  const flames = new THREE.Group();
  flames.name = "coliseu-chamas";
  const flameGeometry = new THREE.ConeGeometry(0.28, 0.9, 7);
  const flameMaterial = new THREE.MeshBasicMaterial({ color: 0xff7a3c });
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const x = Math.cos(angle) * (radius + 1.2);
    const z = Math.sin(angle) * (radius + 1.2);
    group.add(box(0.25, 1, 0.25, wood, x, 2.5, z));
    group.add(box(0.55, 0.2, 0.55, gold, x, 3.05, z));
    const flame = new THREE.Mesh(flameGeometry, flameMaterial);
    flame.position.set(x, 3.55, z);
    flames.add(flame);
  }
  group.add(flames);
  return group;
}

export function updateColiseu(group: THREE.Group, time: number, _dt: number): void {
  const flames = group.getObjectByName("coliseu-chamas");
  flames?.children.forEach((flame, i) => {
    const pulse = Math.sin(time * 11 + i * 1.7) * 0.15 + Math.sin(time * 17 + i) * 0.08;
    flame.scale.set(1 - pulse * 0.4, 1 + pulse, 1 - pulse * 0.4);
  });
}
