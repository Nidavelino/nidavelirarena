import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { box, plastic } from "../rig";

const FLOOR_Y = -0.08;
const DROPS = 700;

const rand = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** Arena dos Campanários: topo de uma torre cinzenta sob tempestade roxa. */
export function buildCampanarios(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-campanarios";

  const R = ARENA_RADIUS;
  const stone = plastic(0x777a84, { roughness: 0.95 });
  const darkStone = plastic(0x4a4c56, { roughness: 0.98 });
  const bronze = plastic(0x8a6a3a, { metalness: 0.75, roughness: 0.4 });
  const roof = plastic(0x2d2640, { roughness: 0.8 });

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const skyGeometry = new THREE.SphereGeometry(90, 32, 20);
  const vertices = skyGeometry.getAttribute("position");
  const colors: number[] = [];
  const low = new THREE.Color(0x0d0618);
  const middle = new THREE.Color(0x6b2fa8);
  const high = new THREE.Color(0x1c0b33);
  for (let i = 0; i < vertices.count; i++) {
    const h = vertices.getY(i) / 90;
    const color = middle.clone().lerp(h < 0 ? low : high, Math.min(1, Math.abs(h) * 1.6));
    colors.push(color.r, color.g, color.b);
  }
  skyGeometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  add(skyGeometry, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }), 0);

  add(new THREE.CylinderGeometry(R + 2, R + 1, 1.4, 48), stone, FLOOR_Y - 0.75);
  add(new THREE.CylinderGeometry(R, R - 3, 50, 16), darkStone, FLOOR_Y - 26);
  for (const y of [-6, -14, -23]) add(new THREE.CylinderGeometry(R + 0.4, R + 0.4, 0.8, 24), stone, y);
  const floor = add(new THREE.CircleGeometry(R + 0.5, 72), stone, FLOOR_Y);
  floor.rotation.x = -Math.PI / 2;
  for (const r of [4, 9, 14, R - 0.5]) {
    const ring = add(new THREE.RingGeometry(r, r + 0.12, 72), darkStone, FLOOR_Y + 0.01);
    ring.rotation.x = -Math.PI / 2;
  }

  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const merlon = box(1.5, 1, 0.7, darkStone, Math.cos(a) * (R + 1.4), 0.4, Math.sin(a) * (R + 1.4));
    merlon.rotation.y = -a - Math.PI / 2;
    group.add(merlon);
  }

  const bellGeometry = new THREE.CylinderGeometry(0.45, 1.05, 1.6, 14, 1, true);
  const bellMaterial = bronze.clone();
  bellMaterial.side = THREE.DoubleSide;
  for (const deg of [45, 135, 225, 315]) {
    const a = THREE.MathUtils.degToRad(deg);
    const tall = deg < 180;
    const tower = new THREE.Group();
    tower.position.set(Math.cos(a) * (R + 2.2), 0, Math.sin(a) * (R + 2.2));
    tower.rotation.y = -a - Math.PI / 2;
    const h = tall ? 8 : 1.8;
    for (const x of [-1.6, 1.6]) for (const z of [-1.2, 1.2]) tower.add(box(0.6, h, 0.6, stone, x, h / 2, z));
    if (tall) {
      tower.add(box(4.2, 0.5, 3.4, darkStone, 0, 8.2, 0));
      const spire = new THREE.Mesh(new THREE.ConeGeometry(2.9, 5, 4), roof);
      spire.position.y = 10.9;
      spire.rotation.y = Math.PI / 4;
      const bell = new THREE.Group();
      bell.name = "campanarios-sino";
      bell.position.y = 7.9;
      const body = new THREE.Mesh(bellGeometry, bellMaterial);
      body.position.y = -1.3;
      bell.add(body, box(0.1, 0.7, 0.1, bronze, 0, -0.3, 0));
      tower.add(spire, bell);
    }
    group.add(tower);
  }

  const clouds = new THREE.Group();
  clouds.name = "campanarios-nuvens";
  const puff = new THREE.SphereGeometry(1, 10, 8);
  const cloudMaterial = new THREE.MeshBasicMaterial({ color: 0x2a1445, transparent: true, opacity: 0.55, depthWrite: false, fog: false });
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399963;
    const r = 38 + rand(i) * 24;
    const cloud = new THREE.Mesh(puff, cloudMaterial);
    cloud.position.set(Math.cos(a) * r, -8 + rand(i + 9) * 34, Math.sin(a) * r);
    cloud.scale.set(7 + rand(i + 3) * 8, 2 + rand(i + 4) * 2.5, 6);
    cloud.rotation.y = -a - Math.PI / 2;
    clouds.add(cloud);
  }
  group.add(clouds);

  const boltMaterial = new THREE.MeshBasicMaterial({ color: 0xe9d5ff, fog: false });
  const segment = new THREE.CylinderGeometry(0.13, 0.13, 1, 5);
  const up = new THREE.Vector3(0, 1, 0);
  for (let b = 0; b < 6; b++) {
    const bolt = new THREE.Group();
    bolt.name = `campanarios-raio-${b}`;
    bolt.visible = false;
    const a = (b / 6) * Math.PI * 2 + 0.4;
    let from = new THREE.Vector3(Math.cos(a) * 34, 30, Math.sin(a) * 34);
    for (let i = 0; i < 9; i++) {
      const to = from.clone();
      to.x += (rand(b * 20 + i) - 0.5) * 5;
      to.y -= 4.5;
      to.z += (rand(b * 20 + i + 7) - 0.5) * 5;
      const way = to.clone().sub(from);
      const piece = new THREE.Mesh(segment, boltMaterial);
      piece.position.copy(from).addScaledVector(way, 0.5);
      piece.scale.y = way.length();
      piece.quaternion.setFromUnitVectors(up, way.normalize());
      bolt.add(piece);
      from = to;
    }
    group.add(bolt);
  }
  const flash = new THREE.HemisphereLight(0xd8b4fe, 0x2a1445, 0.3);
  flash.name = "campanarios-clarao";
  group.add(flash);

  const positions = new Float32Array(DROPS * 6);
  for (let i = 0; i < DROPS; i++) {
    const x = (rand(i) * 2 - 1) * R;
    const y = rand(i + 1000) * 18;
    const z = (rand(i + 2000) * 2 - 1) * R;
    positions.set([x, y, z, x + 0.1, y + 0.7, z], i * 6);
  }
  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const rain = new THREE.LineSegments(rainGeometry, new THREE.LineBasicMaterial({ color: 0xb9a6e0, transparent: true, opacity: 0.45 }));
  rain.name = "campanarios-chuva";
  rain.frustumCulled = false;
  group.add(rain);

  return group;
}

export function updateCampanarios(group: THREE.Group, time: number, dt: number): void {
  const clouds = group.getObjectByName("campanarios-nuvens");
  if (clouds) clouds.rotation.y = time * 0.02;
  group.traverse((o) => { if (o.name === "campanarios-sino") o.rotation.z = Math.sin(time * 1.8) * 0.22; });

  let light = 0.3;
  for (let b = 0; b < 6; b++) {
    const bolt = group.getObjectByName(`campanarios-raio-${b}`);
    if (!bolt) continue;
    const t = (time + b * 1.37) % (4.5 + b * 0.6);
    bolt.visible = t < 0.09 || (t > 0.15 && t < 0.25);
    if (bolt.visible) light = 2;
  }
  const flash = group.getObjectByName("campanarios-clarao") as THREE.HemisphereLight | undefined;
  if (flash) flash.intensity = light;
  const rain = group.getObjectByName("campanarios-chuva") as THREE.LineSegments | undefined;
  if (!rain) return;
  const p = rain.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i += 2) {
    let y = p.getY(i) - 20 * dt;
    if (y < 0) y += 18;
    p.setY(i, y);
    p.setY(i + 1, y + 0.7);
  }
  p.needsUpdate = true;
}
