import * as THREE from "three";
import { plastic } from "../rig";

const R = 91;

/** Ruptura: campo aberto, leitura limpa e obstáculos baixos que nunca escondem o jogador. */
export function buildRuptura(): THREE.Group {
  const g = new THREE.Group();
  g.name = "arena-ruptura-open-world";

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(240, 20, 12),
    new THREE.MeshBasicMaterial({ color: 0x18202a, side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  sky.renderOrder = -10;
  g.add(sky);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(R, 96),
    plastic(0x53634b, { roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  g.add(ground);

  const edge = new THREE.Mesh(
    new THREE.RingGeometry(R - 0.8, R + 0.15, 128),
    new THREE.MeshBasicMaterial({ color: 0x8bd5a2, transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
  );
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = 0.08;
  g.add(edge);

  // Low stones and glowing resource markers: visual landmarks, never tall blockers.
  const stones = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1, 0),
    plastic(0x69736a, { roughness: 1, flatShading: true }),
    34,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 34; i++) {
    const a = i * 2.39996;
    const radius = 12 + ((i * 17) % 68);
    const scale = 0.35 + (i % 4) * 0.12;
    dummy.position.set(Math.cos(a) * radius, scale * 0.42, Math.sin(a) * radius);
    dummy.rotation.set(0.1 * (i % 3), a, 0.08 * (i % 2));
    dummy.scale.set(scale * 1.5, scale * 0.75, scale);
    dummy.updateMatrix();
    stones.setMatrixAt(i, dummy.matrix);
  }
  stones.instanceMatrix.needsUpdate = true;
  g.add(stones);

  const altar = new THREE.Group();
  altar.name = "ruptura-ruina-central";
  const base = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 0.65, 8), plastic(0x55545f, { roughness: 1 }));
  base.position.y = 0.32;
  altar.add(base);
  const crystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.45),
    new THREE.MeshBasicMaterial({ color: 0xb58cff, transparent: true, opacity: 0.92 }),
  );
  crystal.name = "ruptura-crystal";
  crystal.position.y = 2.0;
  altar.add(crystal);
  const glow = new THREE.PointLight(0x9d70ff, 2.2, 22);
  glow.position.y = 2.2;
  altar.add(glow);
  g.add(altar);

  const light = new THREE.HemisphereLight(0xd5e7ff, 0x414b3a, 1.15);
  light.name = "ruptura-mist";
  g.add(light);
  return g;
}

export function updateRuptura(g: THREE.Group, time: number): void {
  const crystal = g.getObjectByName("ruptura-crystal");
  if (crystal) {
    crystal.rotation.y = time * 0.55;
    crystal.position.y = 2 + Math.sin(time * 1.6) * 0.16;
  }
}