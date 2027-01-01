import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { plastic } from "../rig";

/** Campo de treino leve: chão sólido, horizonte simples e nuvens instanciadas. */
export function buildCampoTreino(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-campo-treino";

  const radius = ARENA_RADIUS + 8;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(220, 16, 10),
    new THREE.MeshBasicMaterial({
      color: 0x68b9f5,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  sky.renderOrder = -10;
  group.add(sky);

  // Sem textura procedural: uma única superfície lisa reduz memória e custo de GPU.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48),
    plastic(0x68a943, { roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = 0.01;
  ground.receiveShadow = true;
  group.add(ground);

  const earth = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 1, radius + 2, 2.4, 32),
    plastic(0x594b32, { roughness: 1 }),
  );
  earth.position.y = -1.2;
  group.add(earth);

  // Árvores do horizonte em instâncias: poucas chamadas de desenho, sem sombras.
  const treeCount = 14;
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.28, 0.38, 3.2, 5),
    plastic(0x68452d, { roughness: 1 }),
    treeCount,
  );
  const crowns = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(2.5, 0),
    plastic(0x397c45, { roughness: 1 }),
    treeCount,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < treeCount; i++) {
    const angle = (i / treeCount) * Math.PI * 2;
    const distance = radius + 10 + (i % 3) * 3;
    const x = Math.cos(angle) * distance;
    const z = Math.sin(angle) * distance;
    dummy.position.set(x, 1.6, z);
    dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 5.1, z);
    dummy.scale.set(1.1 + (i % 3) * 0.15, 1.15 + (i % 2) * 0.2, 1.1);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);
  }
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  group.add(trunks, crowns);

  // Nuvens brancas macias. As 24 partes usam uma única geometria/material instanciados.
  const cloudCount = 24;
  const clouds = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, toneMapped: false }),
    cloudCount,
  );
  clouds.frustumCulled = false;
  const cloudData: { x: number; y: number; z: number; sx: number; sy: number; sz: number; speed: number }[] = [];
  for (let i = 0; i < cloudCount; i++) {
    const cluster = Math.floor(i / 4);
    const part = i % 4;
    const angle = cluster * 2.399;
    const distance = 52 + cluster * 13;
    const x = Math.cos(angle) * distance + (part - 1.5) * 5;
    const z = Math.sin(angle) * distance + (part % 2) * 3;
    const y = 23 + (cluster % 3) * 3 + (part % 2) * 1.2;
    const sx = part === 0 ? 8 : 5 + (part % 2) * 1.5;
    const sy = part === 0 ? 2.1 : 2.7;
    const sz = part === 0 ? 3.5 : 3;
    cloudData.push({ x, y, z, sx, sy, sz, speed: 1.2 + (cluster % 3) * 0.25 });
  }

  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const position = new THREE.Vector3();
  for (let i = 0; i < cloudData.length; i++) {
    const cloud = cloudData[i]!;
    position.set(cloud.x, cloud.y, cloud.z);
    scale.set(cloud.sx, cloud.sy, cloud.sz);
    matrix.compose(position, rotation, scale);
    clouds.setMatrixAt(i, matrix);
  }
  clouds.instanceMatrix.needsUpdate = true;
  group.add(clouds);
  group.userData["trainingClouds"] = { mesh: clouds, data: cloudData, radius: 125 };

  return group;
}

/** Deslocamento lento e contínuo, com retorno suave pelo outro lado do horizonte. */
export function updateCampoTreino(group: THREE.Group, _time: number, dt: number): void {
  const state = group.userData["trainingClouds"] as
    | { mesh: THREE.InstancedMesh; data: { x: number; y: number; z: number; sx: number; sy: number; sz: number; speed: number }[]; radius: number }
    | undefined;
  if (!state) return;

  const matrix = new THREE.Matrix4();
  const rotation = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const position = new THREE.Vector3();
  for (let i = 0; i < state.data.length; i++) {
    const cloud = state.data[i]!;
    cloud.x += cloud.speed * dt;
    if (cloud.x > state.radius) cloud.x = -state.radius;
    position.set(cloud.x, cloud.y, cloud.z);
    scale.set(cloud.sx, cloud.sy, cloud.sz);
    matrix.compose(position, rotation, scale);
    state.mesh.setMatrixAt(i, matrix);
  }
  state.mesh.instanceMatrix.needsUpdate = true;
}
