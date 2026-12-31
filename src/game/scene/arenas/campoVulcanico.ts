import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { plastic } from "../rig";

const FLOOR_Y = -0.08;
const EMBERS = 500;

const rand = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** Textura de lava: crosta escura com veios brilhantes, sem emendas. */
function lavaTexture(): THREE.DataTexture {
  const s = 128;
  const data = new Uint8Array(s * s * 4);
  const k = (Math.PI * 2) / s;
  for (let i = 0; i < s * s; i++) {
    const x = (i % s) * k;
    const y = Math.floor(i / s) * k;
    const v = Math.sin(3 * x + 2 * Math.sin(2 * y)) + Math.sin(4 * y + 2 * Math.sin(3 * x));
    const hot = Math.max(0, 1 - Math.abs(v) * 1.2);
    data.set([110 + 145 * hot, 14 + 190 * hot * hot, 6 + 50 * hot * hot, 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, s, s);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 7);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Campo vulcânico sob uma tempestade de raios vermelhos. */
export function buildCampoVulcanico(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-campo-vulcanico";

  const R = ARENA_RADIUS;
  const rock = plastic(0x2a2426, { roughness: 1 });
  const darkRock = plastic(0x171314, { roughness: 1 });
  const lava = new THREE.MeshBasicMaterial({ map: lavaTexture(), fog: false });
  group.userData["lava"] = lava.map;
  const crack = new THREE.MeshBasicMaterial({ color: 0xd9360b });
  group.userData["crack"] = crack;

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    parent: THREE.Object3D = group,
  ) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Platô de rocha.
  add(new THREE.CylinderGeometry(R + 2, R + 4, 4, 18), darkRock, 0, FLOOR_Y - 2.05, 0);
  add(new THREE.CircleGeometry(R + 1.5, 36), rock, 0, FLOOR_Y, 0).rotation.x = -Math.PI / 2;

  // Rachaduras incandescentes.
  const sliver = new THREE.BoxGeometry(1, 0.015, 0.09);
  for (let c = 0; c < 9; c++) {
    let a = (c / 9) * Math.PI * 2 + rand(c);
    let x = Math.cos(a) * 5;
    let z = Math.sin(a) * 5;
    for (let i = 0; i < 9; i++) {
      const turn = a + (rand(c * 20 + i) - 0.5) * 1.6;
      const length = 1.4 + rand(c + i);
      const nx = x + Math.cos(turn) * length;
      const nz = z + Math.sin(turn) * length;
      if (Math.hypot(nx, nz) > R) break;
      const piece = add(sliver, crack, (x + nx) / 2, FLOOR_Y + 0.008, (z + nz) / 2);
      piece.scale.x = length;
      piece.rotation.y = -turn;
      x = nx;
      z = nz;
    }
  }

  // Mar de lava com crostas de pedra.
  add(new THREE.CircleGeometry(92, 48), lava, 0, -3.2, 0).rotation.x = -Math.PI / 2;
  const stone = new THREE.DodecahedronGeometry(1);
  for (let i = 0; i < 90; i++) {
    const a = i * 2.399963;
    const r = R + 7 + rand(i) * 55;
    const crust = add(stone, darkRock, Math.cos(a) * r, -3.3, Math.sin(a) * r);
    crust.scale.set(1 + rand(i + 1) * 4, 0.3 + rand(i + 2) * 0.4, 1 + rand(i + 3) * 3);
    crust.rotation.y = rand(i) * 6;
  }

  // Rochas pontiagudas na borda, menores no lado da câmera.
  const spike = new THREE.ConeGeometry(1, 1, 6);
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2;
    const h = Math.sin(a) < -0.6 ? 0.7 : 1.5 + rand(i) * 4;
    const tip = add(spike, rock, Math.cos(a) * (R + 2), h / 2 - 0.2, Math.sin(a) * (R + 2));
    tip.scale.set(0.8 + rand(i + 5), h, 0.8 + rand(i + 6));
  }

  // Vulcões ao longe.
  const volcanoes: [number, number, number][] = [[-48, 52, 26], [12, 70, 36], [58, 36, 22]];
  for (const [x, z, h] of volcanoes) {
    add(new THREE.CylinderGeometry(h * 0.16, h * 0.8, h, 20), darkRock, x, h / 2 - 4, z);
    add(new THREE.CircleGeometry(h * 0.155, 20), lava, x, h - 3.95, z).rotation.x = -Math.PI / 2;
    for (const side of [-0.35, 0.2]) {
      // escorrendo pela encosta, voltado para a arena
      const from = new THREE.Vector3(side * h * 0.16, h - 4, -h * 0.15);
      const to = new THREE.Vector3(side * h * 0.7, -3, -h * 0.74);
      const way = to.clone().sub(from);
      const flow = add(new THREE.CylinderGeometry(0.35, 0.9, way.length(), 6), lava,
        x + from.x + way.x / 2, from.y + way.y / 2, z + from.z + way.z / 2);
      flow.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), way.normalize());
    }
  }

  // Colunas de basalto na lava, atrás da arena.
  const column = new THREE.CylinderGeometry(1, 1, 1, 6);
  for (let i = 0; i < 60; i++) {
    const a = 0.15 + (Math.floor(i / 12) / 4) * (Math.PI - 0.3) + (rand(i) - 0.5) * 0.22;
    const d = R + 7 + rand(i + 2) * 5;
    const h = 3 + rand(i + 3) * 8;
    const post = add(column, i % 3 === 0 ? rock : darkRock,
      Math.cos(a) * d, h / 2 - 3.5, Math.sin(a) * d);
    post.scale.set(0.9, h, 0.9);
  }

  // Erupções: pedras incandescentes e fumaça sobre cada vulcão.
  const smoke = new THREE.MeshBasicMaterial({
    color: 0x2a1a1c, transparent: true, opacity: 0.55, depthWrite: false, fog: false,
  });
  const ball = new THREE.SphereGeometry(1, 10, 8);
  volcanoes.forEach(([x, z, h], v) => {
    const bombs = new THREE.InstancedMesh(ball, new THREE.MeshBasicMaterial({
      color: 0xffa02a, fog: false,
    }), 30);
    bombs.name = "vulcao-erupcao";
    bombs.position.set(x, h - 4, z);
    bombs.frustumCulled = false;
    group.add(bombs);
    for (let i = 0; i < 8; i++) {
      const puffUp = add(ball, smoke, x, h, z);
      puffUp.name = "vulcao-fumaca";
      puffUp.userData = { x, y: h - 2, phase: i / 8 + v * 0.04 };
    }
  });

  // Céu avermelhado e nuvens de cinza.
  add(new THREE.SphereGeometry(95, 24, 16), new THREE.MeshBasicMaterial({
    color: 0x2b0709, side: THREE.BackSide, fog: false,
  }), 0, 0, 0);
  const clouds = new THREE.Group();
  clouds.name = "vulcao-nuvens";
  const puff = new THREE.SphereGeometry(1, 10, 8);
  const ash = new THREE.MeshBasicMaterial({
    color: 0x120a0c, transparent: true, opacity: 0.7, depthWrite: false, fog: false,
  });
  for (let i = 0; i < 40; i++) {
    const a = i * 2.399963;
    const r = 25 + rand(i + 40) * 45;
    add(puff, ash, Math.cos(a) * r, 34 + rand(i) * 12, Math.sin(a) * r, clouds)
      .scale.set(8 + rand(i + 1) * 9, 2.5, 7);
  }
  group.add(clouds);

  // Raios vermelhos fora da área de luta.
  const red = new THREE.MeshBasicMaterial({ color: 0xff2b3d, fog: false });
  const segment = new THREE.CylinderGeometry(0.16, 0.16, 1, 5);
  const up = new THREE.Vector3(0, 1, 0);
  for (let b = 0; b < 6; b++) {
    const bolt = new THREE.Group();
    bolt.name = \`vulcao-raio-\${b}\`;
    bolt.visible = false;
    const a = (b / 6) * Math.PI * 2 + 0.7;
    let from = new THREE.Vector3(Math.cos(a) * 36, 36, Math.sin(a) * 36);
    for (let i = 0; i < 9; i++) {
      const to = from.clone().add(new THREE.Vector3(
        (rand(b * 30 + i) - 0.5) * 6, -4.4, (rand(b * 30 + i + 9) - 0.5) * 6));
      const way = to.clone().sub(from);
      const piece = add(segment, red, 0, 0, 0, bolt);
      piece.position.copy(from).addScaledVector(way, 0.5);
      piece.scale.y = way.length();
      piece.quaternion.setFromUnitVectors(up, way.normalize());
      from = to;
    }
    group.add(bolt);
  }
  const glow = new THREE.HemisphereLight(0xff3b30, 0xff6a1f, 0.5);
  glow.name = "vulcao-clarao";
  group.add(glow);

  // Brasas subindo.
  const positions = new Float32Array(EMBERS * 3);
  for (let i = 0; i < EMBERS; i++) {
    positions.set([
      (rand(i) - 0.5) * R * 3,
      rand(i + 700) * 14 - 2,
      (rand(i + 1400) - 0.5) * R * 3,
    ], i * 3);
  }
  const emberGeometry = new THREE.BufferGeometry();
  emberGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const embers = new THREE.Points(emberGeometry, new THREE.PointsMaterial({
    color: 0xffa040, size: 0.13, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  embers.name = "vulcao-brasas";
  embers.frustumCulled = false;
  group.add(embers);

  return group;
}

export function updateCampoVulcanico(group: THREE.Group, time: number, dt: number): void {
  const clouds = group.getObjectByName("vulcao-nuvens");
  if (clouds) clouds.rotation.y = time * 0.025;

  const lavaMap = group.userData["lava"] as THREE.Texture;
  lavaMap.offset.set(time * 0.006, Math.sin(time * 0.3) * 0.03);
  const crackMaterial = group.userData["crack"] as THREE.MeshBasicMaterial;
  crackMaterial.color.setHSL(0.04, 0.9, 0.42 + Math.sin(time * 2.5) * 0.12);

  const dummy = new THREE.Object3D();
  group.children.forEach((child, n) => {
    if (child.name === "vulcao-erupcao") {
      const bombs = child as THREE.InstancedMesh;
      for (let i = 0; i < bombs.count; i++) {
        const t = (time * 0.3 + rand(i + n)) % 1;
        const a = i * 2.399963;
        const spread = (3 + rand(i + 50) * 11) * t;
        dummy.position.set(Math.cos(a) * spread, (26 + rand(i) * 14) * t - 34 * t * t, Math.sin(a) * spread);
        dummy.scale.setScalar(0.3 + rand(i + 9) * 0.6 * (1 - t));
        dummy.updateMatrix();
        bombs.setMatrixAt(i, dummy.matrix);
      }
      bombs.instanceMatrix.needsUpdate = true;
    } else if (child.name === "vulcao-fumaca") {
      const { x, y, phase } = child.userData as { x: number; y: number; phase: number };
      const t = (time * 0.07 + phase) % 1;
      child.position.x = x + t * 9;
      child.position.y = y + t * 24;
      child.scale.setScalar(1.5 + t * 6);
    }
  });

  let light = 0.5 + Math.sin(time * 2) * 0.08;
  for (let b = 0; b < 6; b++) {
    const bolt = group.getObjectByName(\`vulcao-raio-\${b}\`);
    if (!bolt) continue;
    const t = (time + b * 1.13) % (3.8 + b * 0.5);
    bolt.visible = t < 0.09 || (t > 0.16 && t < 0.24);
    if (bolt.visible) light = 1.8;
  }
  const glow = group.getObjectByName("vulcao-clarao") as THREE.HemisphereLight | undefined;
  if (glow) glow.intensity = light;

  const embers = group.getObjectByName("vulcao-brasas") as THREE.Points | undefined;
  if (!embers) return;
  const p = embers.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + (1 + (i % 5) * 0.4) * dt;
    p.setY(i, y > 12 ? -2 : y);
    p.setX(i, p.getX(i) + Math.sin(time * 2 + i) * 0.5 * dt);
  }
  p.needsUpdate = true;
}
