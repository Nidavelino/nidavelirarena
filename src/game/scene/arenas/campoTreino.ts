import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { box, plastic } from "../rig";

function random(seed: number): number {
  const value = Math.sin(seed * 127.1 + 19.19) * 43758.5453;
  return value - Math.floor(value);
}

function grassTexture(): THREE.DataTexture {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = random(x + y * size);
      const stripe = Math.sin(x * 0.42 + Math.sin(y * 0.17) * 2) * 5;
      const i = (y * size + x) * 4;
      pixels[i] = 92 + n * 28 + stripe;
      pixels[i + 1] = 142 + n * 48 + stripe;
      pixels[i + 2] = 48 + n * 18;
      pixels[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(9, 9);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Campo verde de treino: espaço aberto, grama, troncos caídos e alvos de madeira. */
export function buildCampoTreino(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-campo-treino";

  const radius = ARENA_RADIUS + 7;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(260, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xa9d995, side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  sky.renderOrder = -10;
  group.add(sky);

  const earth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 1, radius + 2, 3.2, 64),
    plastic(0x594b32),
  );
  earth.position.y = -1.62;
  earth.receiveShadow = true;
  group.add(earth);

  const lawn = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 80),
    plastic(0x8bbd57, { map: grassTexture() }),
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = 0.015;
  lawn.receiveShadow = true;
  group.add(lawn);

  // Pequenos tufos instanciados dão textura ao campo sem encher o cenário de objetos.
  const blades = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.07, 0.34, 4),
    plastic(0x5e963f),
    260,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < blades.count; i++) {
    const a = random(i + 2) * Math.PI * 2;
    const r = 2 + Math.sqrt(random(i + 300)) * (radius - 3);
    dummy.position.set(Math.cos(a) * r, 0.13, Math.sin(a) * r);
    dummy.rotation.set(0, random(i + 700) * Math.PI, (random(i + 900) - 0.5) * 0.3);
    dummy.scale.set(0.7 + random(i + 1200) * 0.8, 0.65 + random(i + 1500) * 0.9, 0.7);
    dummy.updateMatrix();
    blades.setMatrixAt(i, dummy.matrix);
  }
  blades.instanceMatrix.needsUpdate = true;
  blades.castShadow = true;
  group.add(blades);

  const bark = plastic(0x70472b);
  const barkLight = plastic(0x9a6c3f);
  const cutWood = plastic(0xc49a63);
  const logs = [
    { x: -14, z: -11, length: 5.2, angle: 0.28 },
    { x: 14, z: -12, length: 6.0, angle: -0.48 },
    { x: -18, z: 1, length: 4.5, angle: 0.9 },
    { x: 18, z: 3, length: 5.8, angle: -0.25 },
    { x: -11, z: 17, length: 6.2, angle: -0.62 },
    { x: 10, z: 18, length: 4.8, angle: 0.72 },
    { x: -2, z: -19, length: 4.2, angle: 0.18 },
    { x: 3, z: 21, length: 4.6, angle: -0.85 },
  ];

  for (const [index, log] of logs.entries()) {
    const fallen = new THREE.Group();
    fallen.position.set(log.x, 0, log.z);
    fallen.rotation.y = log.angle;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.43, log.length, 9, 1),
      bark,
    );
    trunk.rotation.z = Math.PI / 2;
    trunk.position.y = 0.38;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    fallen.add(trunk);

    for (const side of [-1, 1]) {
      const end = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.035, 9), cutWood);
      end.rotation.z = Math.PI / 2;
      end.position.set(side * (log.length / 2 + 0.012), 0.38, 0);
      fallen.add(end);
    }

    const knot = box(0.13, 0.15, 0.06, barkLight, 0, 0.69, 0.35);
    knot.rotation.z = 0.3;
    fallen.add(knot);
    if (index % 2 === 0) {
      const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 1.0, 7), bark);
      branch.position.set(-0.5, 0.62, 0.28);
      branch.rotation.z = 0.8;
      branch.rotation.x = 0.7;
      fallen.add(branch);
    }
    group.add(fallen);
  }

  // Tocos baixos e pequenas elevações fecham o horizonte do campo.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 0.75, 8), bark);
    stump.position.set(Math.cos(a) * (radius - 1.8), 0.36, Math.sin(a) * (radius - 1.8));
    stump.castShadow = true;
    group.add(stump);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.035, 8), cutWood);
    top.position.copy(stump.position);
    top.position.y += 0.39;
    group.add(top);
  }

  // Moitas e árvores distantes ficam além da área de combate.
  const foliage = plastic(0x4f8b3b);
  const trunkMat = plastic(0x68452d);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.12;
    const d = radius + 7 + random(i + 500) * 9;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    group.add(
      box(0.75, 4.5, 0.75, trunkMat, x, 2.25, z),
    );
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(2.7 + random(i + 800), 1), foliage);
    crown.position.set(x, 5.6, z);
    crown.scale.set(1.2, 1.1, 1);
    crown.castShadow = true;
    group.add(crown);
  }

  return group;
}
