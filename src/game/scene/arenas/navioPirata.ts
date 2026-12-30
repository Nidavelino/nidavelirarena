import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { box, plastic } from "../rig";

const FLOOR_Y = -0.08;

/** Navio pirata em alto-mar ao pôr do sol. */
export function buildNavioPirata(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-navio-pirata";
  const R = ARENA_RADIUS;
  const W = R + 2;
  const deck = plastic(0x8a5a32, { roughness: 0.9 });
  const wood = plastic(0x55331f, { roughness: 0.92 });
  const darkWood = plastic(0x2e1b12, { roughness: 0.95 });
  const iron = plastic(0x22252b, { metalness: 0.75, roughness: 0.5 });
  const gold = plastic(0xd4a63a, { metalness: 0.7, roughness: 0.4 });
  const cloth = plastic(0xd9cdb0, { roughness: 1 });
  cloth.side = THREE.DoubleSide;
  const black = plastic(0x14141a, { roughness: 1 });
  const bone = plastic(0xf1ede0, { roughness: 0.9 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xffb347 });
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const hull = new THREE.Shape();
  hull.moveTo(-R - 4, -W * 0.85);
  hull.lineTo(R * 0.3, -W);
  hull.quadraticCurveTo(R + 5, -W, R + 12, 0);
  hull.quadraticCurveTo(R + 5, W, R * 0.3, W);
  hull.lineTo(-R - 4, W * 0.85);
  hull.closePath();
  const hullGeometry = new THREE.ExtrudeGeometry(hull, { depth: 5, bevelEnabled: false });
  hullGeometry.rotateX(-Math.PI / 2);
  add(hullGeometry, wood, 0, FLOOR_Y - 5.02, 0);
  const deckGeometry = new THREE.ShapeGeometry(hull);
  deckGeometry.rotateX(-Math.PI / 2);
  add(deckGeometry, deck, 0, FLOOR_Y, 0);
  for (let z = -R; z <= R; z += 1.5) {
    const half = Math.sqrt(Math.max(0, R * R - z * z));
    group.add(box(half * 2, 0.02, 0.06, darkWood, 0, FLOOR_Y + 0.02, z));
  }
  const points = hull.getSpacedPoints(70);
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i]!, b = points[i + 1]!;
    const length = a.distanceTo(b);
    const rail = box(length + 0.1, 0.22, 0.3, darkWood, (a.x + b.x) / 2, 1.05, -(a.y + b.y) / 2);
    rail.rotation.y = Math.atan2(b.y - a.y, b.x - a.x);
    group.add(rail, box(0.22, 1, 0.22, wood, a.x, 0.5, -a.y));
  }
  const pole = new THREE.CylinderGeometry(0.3, 0.45, 18, 10);
  const sail = new THREE.PlaneGeometry(9, 5.5, 12, 1);
  const vertices = sail.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) vertices.setZ(i, Math.cos((vertices.getX(i) / 9) * Math.PI) * 1.4);
  sail.computeVertexNormals();
  const masts: [number, number][] = [[-R - 2, 0], [R + 3, 0], [0, R + 1.2]];
  for (const [x, z] of masts) {
    add(pole, darkWood, x, 9, z);
    const yaw = z > 0 ? 0 : Math.PI / 2.6;
    for (const y of [8.5, 14.5]) {
      const canvas = add(sail, cloth, x, y, z);
      canvas.rotation.y = yaw;
      const yard = box(9.6, 0.25, 0.25, wood, x, y + 2.8, z);
      yard.rotation.y = yaw;
      group.add(yard);
    }
    add(new THREE.SphereGeometry(0.28, 8, 8), glow, x, 2.6, z - 0.6);
    const light = new THREE.PointLight(0xffa040, 25, 14);
    light.position.set(x, 2.8, z - 1);
    group.add(light);
  }
  const flag = new THREE.Group();
  flag.name = "navio-bandeira";
  flag.position.set(0, 17.4, R + 1.2);
  flag.add(box(3.6, 2.2, 0.08, black, 1.9, 0, 0));
  add(new THREE.SphereGeometry(0.45, 12, 10), bone, 1.9, 0.25, -0.1, flag);
  for (const side of [-1, 1]) {
    add(new THREE.SphereGeometry(0.11, 8, 6), black, 1.9 + side * 0.17, 0.28, -0.53, flag);
    const crossed = box(1.8, 0.2, 0.1, bone, 1.9, -0.45, -0.1);
    crossed.rotation.z = side * 0.5;
    flag.add(crossed);
  }
  group.add(flag);
  const tube = new THREE.CylinderGeometry(0.32, 0.45, 2.2, 12);
  const wheel = new THREE.CylinderGeometry(0.35, 0.35, 0.2, 10);
  const barrel = new THREE.CylinderGeometry(0.55, 0.55, 1.3, 12);
  for (const side of [-1, 1]) {
    for (const x of [-8, 0, 8]) {
      const cannon = add(tube, iron, x, 0.75, side * (W - 0.9));
      cannon.rotation.x = Math.PI / 2;
      group.add(box(1, 0.35, 1.3, darkWood, x, 0.35, side * (W - 0.9)));
      for (const sx of [-0.6, 0.6]) {
        const wheelMesh = add(wheel, iron, x + sx, 0.3, side * (W - 0.9));
        wheelMesh.rotation.z = Math.PI / 2;
      }
    }
    for (let i = 0; i < 3; i++) {
      const x = -R + i * 1.2;
      const z = side * (R * 0.7 + (i % 2));
      add(barrel, wood, x - 1, 0.6, z);
      const hoop = add(new THREE.TorusGeometry(0.57, 0.05, 6, 16), gold, x - 1, 0.9, z);
      hoop.rotation.x = Math.PI / 2;
    }
  }
  add(new THREE.SphereGeometry(95, 24, 16), new THREE.MeshBasicMaterial({ color: 0xe8835a, side: THREE.BackSide, fog: false }), 0, 0, 0);
  const sun = add(new THREE.CircleGeometry(8, 32), new THREE.MeshBasicMaterial({ color: 0xffe09a, fog: false }), 0, 10, 88);
  sun.rotation.y = Math.PI;
  const seaGeometry = new THREE.PlaneGeometry(190, 190, 60, 60);
  seaGeometry.rotateX(-Math.PI / 2);
  const sea = add(seaGeometry, new THREE.MeshStandardMaterial({ color: 0x1f5f7a, roughness: 0.35, metalness: 0.3, flatShading: true }), 0, -4, 0);
  sea.name = "navio-mar";
  return group;
}

export function updateNavioPirata(group: THREE.Group, time: number, _dt: number): void {
  const flag = group.getObjectByName("navio-bandeira");
  if (flag) flag.rotation.y = Math.sin(time * 3) * 0.2;
  const sea = group.getObjectByName("navio-mar") as THREE.Mesh | undefined;
  if (!sea) return;
  const p = sea.geometry.getAttribute("position") as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    p.setY(i, Math.sin(p.getX(i) * 0.18 + time * 1.4) * 0.8 + Math.cos(p.getZ(i) * 0.23 + time * 1.1) * 0.6);
  }
  p.needsUpdate = true;
}
