import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { ARENA_COVERS } from "../../sim/arenaCovers";
import { box, plastic } from "../rig";

export const covers = ARENA_COVERS["operacao-geada-vermelha"]!;

const FLOOR_Y = -0.075;
const EXTENT = 21;

/** Sorteio fixo: a arena fica igual em toda partida. */
const rand = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

function flakeTexture(): THREE.DataTexture {
  const s = 32;
  const data = new Uint8Array(s * s * 4);
  for (let i = 0; i < s * s; i++) {
    const d = Math.hypot((i % s) - 15.5, Math.floor(i / s) - 15.5) / 15.5;
    data.set([255, 255, 255, Math.max(0, 1 - d * d) * 255], i * 4);
  }
  const texture = new THREE.DataTexture(data, s, s);
  texture.needsUpdate = true;
  return texture;
}

function snowLayer(count: number, size: number, speed: number): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand(i + size) * 2 - 1) * EXTENT;
    positions[i * 3 + 1] = rand(i + 500) * 17;
    positions[i * 3 + 2] = (rand(i + 900) * 2 - 1) * EXTENT;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(geometry, new THREE.PointsMaterial({
    map: flakeTexture(), size, transparent: true, opacity: 0.9, depthWrite: false,
  }));
  points.userData["speed"] = speed;
  points.frustumCulled = false;
  return points;
}

export function buildOperacaoGeadaVermelha(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-operacao-geada-vermelha";

  const concrete = plastic(0x626c79, { roughness: 0.98 });
  const darkConcrete = plastic(0x303943, { metalness: 0.35, roughness: 0.9 });
  const rust = plastic(0x713f31, { metalness: 0.55, roughness: 0.82 });
  const steel = plastic(0x1d252f, { metalness: 0.75, roughness: 0.58 });
  const snow = plastic(0xeef2f7, { roughness: 1 });
  const ice = plastic(0xbfd6ea, { roughness: 0.25, metalness: 0.2 });
  const red = plastic(0x8e2028, { metalness: 0.3, roughness: 0.75 });
  const glow = new THREE.MeshBasicMaterial({ color: 0xff2a2a });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), concrete);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y;
  floor.receiveShadow = true;
  group.add(floor);

  // Neve e gelo no chão, em manchas arredondadas.
  const disc = new THREE.CircleGeometry(1, 11);
  for (let i = 0; i < 110; i++) {
    const a = i * 2.399963;
    const r = Math.sqrt((i + 0.5) / 110) * (ARENA_RADIUS - 1);
    const patch = new THREE.Mesh(disc, i % 4 === 0 ? ice : snow);
    patch.rotation.set(-Math.PI / 2, 0, rand(i) * 6);
    patch.scale.set(0.35 + rand(i + 1), 0.25 + rand(i + 2) * 0.6, 1);
    patch.position.set(Math.cos(a) * r, FLOOR_Y + 0.004 + i * 0.0001, Math.sin(a) * r);
    patch.receiveShadow = true;
    group.add(patch);
  }

  // Montes de neve encostados nas paredes.
  const mound = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const drift = (x: number, z: number, sx: number, sy: number, sz: number) => {
    const mesh = new THREE.Mesh(mound, snow);
    mesh.position.set(x, FLOOR_Y, z);
    mesh.scale.set(sx, sy, sz);
    group.add(mesh);
  };
  for (let i = 0; i < 13; i++) {
    const t = -19 + i * 3.15;
    for (const side of [-1, 1]) {
      drift(side * 21.2, t, 1 + rand(i) * 0.7, 0.5 + rand(i + side) * 0.8, 2.1);
    }
    if (Math.abs(t) > 8) drift(t, 21.2, 2.2, 0.6 + rand(i + 40) * 0.7, 1.2);
  }

  // Paredes, colunas, faixas vermelhas e luzes de emergência.
  for (const side of [-1, 1]) {
    const x = side * 21.8;
    group.add(
      box(0.8, 8.2, 41.5, darkConcrete, x, 4, 0),
      box(0.86, 0.6, 41.6, red, x, 2.4, 0),
      box(1.15, 0.25, 41.8, snow, x, 8.3, 0),
    );
    for (let z = -19; z <= 19; z += 6.2) {
      group.add(box(0.42, 8.65, 0.48, steel, x - side * 0.5, 4.15, z));
    }
    for (const z of [-12, 12]) {
      group.add(box(0.3, 0.35, 0.8, glow, x - side * 0.55, 5.6, z));
      const light = new THREE.PointLight(0xff2a2a, 40, 15);
      light.position.set(x - side * 1.6, 5.4, z);
      light.name = "geada-alarme";
      group.add(light);
    }
  }

  // Parede traseira, portões e entrada quebrada.
  for (const side of [-1, 1]) {
    group.add(
      box(10.5, 8.2, 0.8, darkConcrete, side * 15.9, 4, 21.8),
      box(10.6, 0.25, 1.15, snow, side * 15.9, 8.2, 21.8),
      box(5.4, 5.5, 0.6, darkConcrete, side * 18.5, 2.75, -21.6),
      box(5.5, 0.3, 0.9, snow, side * 18.5, 5.6, -21.6),
    );
    const gate = new THREE.Group();
    gate.position.set(side * 5.1, 0, 21.35);
    gate.rotation.y = side * 0.42;
    gate.add(box(5.7, 7.6, 0.42, steel, side * 2.55, 3.8, 0));
    for (let i = 0; i < 5; i++) {
      gate.add(box(0.12, 7.35, 0.5, rust, side * (0.3 + i * 1.15), 3.8, 0));
    }
    gate.add(box(5.7, 0.7, 0.52, red, side * 2.55, 3, 0));
    group.add(gate);
  }

  // Vigas do teto (uma delas caída) com neve e estalactites.
  const icicle = new THREE.ConeGeometry(0.09, 0.8, 5);
  const hang = (parent: THREE.Object3D, x: number, y: number, z: number, n: number) => {
    const mesh = new THREE.Mesh(icicle, ice);
    mesh.rotation.x = Math.PI;
    mesh.scale.y = 0.4 + rand(n) * 0.9;
    mesh.position.set(x, y - 0.4 * mesh.scale.y, z);
    parent.add(mesh);
  };
  [-9, -1, 7, 15].forEach((z, i) => {
    group.add(
      box(43.6, 0.34, 0.3, steel, 0, 8.6, z),
      box(43.6, 0.1, 0.34, snow, 0, 8.82, z),
    );
    for (let k = 0; k < 22; k++) {
      hang(group, -20 + k * 1.9 + rand(k + i), 8.43, z, k * 7 + i);
    }
  });
  const fallen = box(12, 0.4, 0.4, rust, -15.5, 2.7, -18);
  fallen.rotation.set(0, 0.5, 0.45);
  group.add(fallen);

  // Contêineres: mesmas posições e tamanhos das colisões.
  const paints = [0x7a2c2c, 0x3d5269, 0x4a5560].map((color) =>
    plastic(color, { metalness: 0.42, roughness: 0.8 }),
  );
  covers.forEach((cover, index) => {
    const w = cover.maxX - cover.minX;
    const d = cover.maxZ - cover.minZ;
    const h = cover.height;
    const c = new THREE.Group();
    c.position.set((cover.minX + cover.maxX) / 2, 0, (cover.minZ + cover.maxZ) / 2);
    c.name = cover.id;
    c.add(
      box(w, h, d, paints[index % 3]!, 0, h / 2, 0),
      box(w + 0.14, 0.14, d + 0.14, snow, 0, h + 0.04, 0),
    );
    const cap = new THREE.Mesh(mound, snow);
    cap.position.y = h + 0.1;
    cap.scale.set(w * 0.4, 0.3, d * 0.4);
    c.add(cap);

    const ribs = Math.max(2, Math.floor(w / 0.8));
    for (const face of [-1, 1]) {
      for (let i = 0; i < ribs; i++) {
        const x = -w / 2 + ((i + 0.5) / ribs) * w;
        c.add(box(0.1, h - 0.22, 0.08, steel, x, h / 2, face * (d / 2 + 0.04)));
        hang(c, x, h, face * (d / 2 + 0.07), index * 31 + i + face);
      }
      for (const sx of [-1, 1]) {
        c.add(box(0.17, h, 0.17, steel, sx * (w / 2 - 0.08), h / 2, face * (d / 2 - 0.08)));
      }
    }
    group.add(c);
  });

  // Destroços e barris nos cantos, longe da área de luta.
  const barrel = new THREE.CylinderGeometry(0.55, 0.55, 1.4, 12);
  const chunk = new THREE.DodecahedronGeometry(0.5);
  let n = 0;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const tipped = i === 2;
        const b = new THREE.Mesh(barrel, i === 1 ? rust : red);
        b.position.set(sx * (19 - i * 1.3), tipped ? 0.48 : 0.62, sz * (18 + (i % 2)));
        if (tipped) b.rotation.set(Math.PI / 2, 0, rand(sx + sz + 5) * 3);
        b.castShadow = true;
        group.add(b);
      }
      for (let i = 0; i < 9; i++) {
        n++;
        const rock = new THREE.Mesh(chunk, i % 3 === 0 ? rust : concrete);
        rock.position.set(sx * (15 + rand(n) * 5), 0.1, sz * (15 + rand(n + 80) * 5));
        rock.rotation.set(rand(n) * 6, rand(n + 1) * 6, 0);
        rock.scale.setScalar(0.3 + rand(n + 2) * 0.9);
        rock.castShadow = true;
        group.add(rock);
      }
    }
  }

  // Nevasca em duas camadas.
  const near = snowLayer(900, 0.2, 1);
  const far = snowLayer(1400, 0.09, 0.65);
  near.name = "geada-snow-near";
  far.name = "geada-snow-far";
  group.add(near, far);

  return group;
}

export function updateOperacaoGeadaVermelha(
  group: THREE.Group,
  time: number,
  dt: number,
): void {
  const gust = 1 + Math.max(0, Math.sin(time * 0.6)) * 1.4;
  const wrap = (v: number) => (v < -EXTENT ? EXTENT : v > EXTENT ? -EXTENT : v);

  for (const name of ["geada-snow-near", "geada-snow-far"]) {
    const layer = group.getObjectByName(name) as THREE.Points | undefined;
    if (!layer) continue;
    const speed = layer.userData["speed"] as number;
    const p = layer.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const sway = Math.sin(time * 2 + i) * 0.8;
      const y = p.getY(i) - (3 + (i % 7) * 0.5) * speed * dt;
      p.setXYZ(
        i,
        wrap(p.getX(i) - (4 * gust - sway) * speed * dt),
        y < 0 ? 17 : y,
        wrap(p.getZ(i) + 1.5 * gust * speed * dt),
      );
    }
    p.needsUpdate = true;
  }

  const pulse = 10 + 35 * Math.max(0, Math.sin(time * 3));
  for (const child of group.children) {
    if (child.name === "geada-alarme") (child as THREE.PointLight).intensity = pulse;
  }
}
