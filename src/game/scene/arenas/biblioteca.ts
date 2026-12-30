import * as THREE from "three";
import { ARENA_RADIUS } from "../../sim/world";
import { box, plastic } from "../rig";

const FLOOR_Y = -0.08;

const rand = (n: number) => {
  const v = Math.sin(n * 12.9898) * 43758.5453;
  return v - Math.floor(v);
};

/** Biblioteca do Arcanium. */
export function buildBiblioteca(): THREE.Group {
  const group = new THREE.Group();
  group.name = "arena-biblioteca";

  const R = ARENA_RADIUS;
  const floorWood = plastic(0x6b4528, { roughness: 0.75 });
  const wood = plastic(0x3c2416, { roughness: 0.85 });
  const gold = plastic(0xd4a63a, { metalness: 0.75, roughness: 0.38 });
  const rug = plastic(0x5e1c2a, { roughness: 1 });
  const paper = plastic(0xe9dfc4, { roughness: 1 });
  const wall = plastic(0x241a2c, { roughness: 1 });
  const rune = new THREE.MeshBasicMaterial({ color: 0x8b5cf6 });
  const flame = new THREE.MeshBasicMaterial({ color: 0xffb347 });

  const flat = (geometry: THREE.BufferGeometry, material: THREE.Material, y: number) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    mesh.receiveShadow = true;
    group.add(mesh);
  };

  // Piso, tapete e círculo mágico.
  flat(new THREE.CircleGeometry(R + 6, 72), floorWood, FLOOR_Y);
  flat(new THREE.CircleGeometry(9, 64), rug, FLOOR_Y + 0.01);
  for (const r of [8.5, 9]) {
    flat(new THREE.RingGeometry(r, r + 0.14, 72), gold, FLOOR_Y + 0.02);
  }
  flat(new THREE.RingGeometry(4, 4.15, 6), rune, FLOOR_Y + 0.025);
  flat(new THREE.RingGeometry(4, 4.15, 3), rune, FLOOR_Y + 0.025);

  // Estantes em volta. No lado da câmera (-z) ficam baixas.
  const COUNT = 28;
  const radius = R + 3;
  const width = (Math.PI * 2 * radius) / COUNT - 0.6;
  const books: { matrix: THREE.Matrix4; color: number }[] = [];
  const colors = [0x7a1f2b, 0x1f3f6b, 0x2f5d3a, 0x6b4a8c, 0xa9742f, 0x3a3f4a];
  const dummy = new THREE.Object3D();
  let n = 0;

  for (let i = 0; i < COUNT; i++) {
    const a = (i / COUNT) * Math.PI * 2;
    const rows = Math.sin(a) < -0.6 ? 1 : 6;
    const height = rows * 1.6 + 0.2;
    const shelf = new THREE.Group();
    shelf.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    shelf.rotation.y = -a - Math.PI / 2;

    shelf.add(
      box(width, height, 0.15, wall, 0, height / 2, -0.6),
      box(0.3, height, 1.2, wood, -width / 2, height / 2, 0),
      box(0.3, height, 1.2, wood, width / 2, height / 2, 0),
    );
    for (let row = 0; row <= rows; row++) {
      shelf.add(box(width, 0.18, 1.2, wood, 0, row * 1.6 + 0.09, 0));
    }
    if (rows > 1) shelf.add(box(width + 0.3, 0.3, 1.4, gold, 0, height + 0.2, 0));
    group.add(shelf);
    shelf.updateMatrix();

    for (let row = 0; row < rows; row++) {
      let x = -width / 2 + 0.35;
      while (x < width / 2 - 0.35) {
        n++;
        const w = 0.18 + rand(n) * 0.2;
        const h = 0.8 + rand(n + 1) * 0.55;
        dummy.position.set(x + w / 2, row * 1.6 + 0.18 + h / 2, 0.05);
        dummy.scale.set(w * 0.92, h, 0.8);
        dummy.updateMatrix();
        books.push({
          matrix: shelf.matrix.clone().multiply(dummy.matrix),
          color: colors[Math.floor(rand(n + 2) * colors.length)]!,
        });
        x += w;
      }
    }
  }

  const library = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ roughness: 0.85 }),
    books.length,
  );
  books.forEach((book, i) => {
    library.setMatrixAt(i, book.matrix);
    library.setColorAt(i, new THREE.Color(book.color));
  });
  group.add(library);

  // Livros abertos flutuando, fora da área de luta.
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const book = new THREE.Group();
    book.name = "biblioteca-livro";
    book.position.set(Math.cos(a) * (R + 0.8), 0, Math.sin(a) * (R + 0.8));
    book.userData["y"] = 4 + rand(i) * 5;
    for (const side of [-1, 1]) {
      const page = box(0.7, 0.1, 0.9, paper, side * 0.34, 0, 0);
      page.rotation.z = side * 0.3;
      book.add(page);
    }
    group.add(book);
  }

  // Candelabros com velas.
  for (const deg of [30, 90, 150, 210, 330]) {
    const a = THREE.MathUtils.degToRad(deg);
    const x = Math.cos(a) * (R + 1.2);
    const z = Math.sin(a) * (R + 1.2);
    group.add(
      box(0.2, 2.2, 0.2, gold, x, 1.1, z),
      box(1.2, 0.12, 0.2, gold, x, 2.2, z),
    );
    for (const dx of [-0.5, 0, 0.5]) {
      group.add(box(0.14, 0.45, 0.14, paper, x + dx, 2.48, z));
      const fire = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 7), flame);
      fire.position.set(x + dx, 2.86, z);
      group.add(fire);
    }
    const light = new THREE.PointLight(0xffa040, 30, 16);
    light.position.set(x, 3.2, z);
    group.add(light);
  }

  // Ambiente fechado e escuro ao redor.
  const room = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 12, R + 12, 45, 32),
    new THREE.MeshBasicMaterial({ color: 0x120b16, side: THREE.BackSide, fog: false }),
  );
  room.position.y = 15;
  group.add(room);

  return group;
}

export function updateBiblioteca(group: THREE.Group, time: number, _dt: number): void {
  group.children.forEach((child, i) => {
    if (child.name !== "biblioteca-livro") return;
    child.position.y = (child.userData["y"] as number) + Math.sin(time * 1.3 + i) * 0.5;
    child.rotation.y = time * 0.3 + i;
  });
}
