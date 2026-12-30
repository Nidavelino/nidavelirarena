import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { boots, glow, ward } from "./helpers";

const SKIN = 0xd9b18e;
const ORANGE = 0xd9781d;
const GOLD = 0xf2bd42;
const RED = 0xa91f2a;
const BLUE = 0x2879e8;
const BROWN = 0x49301f;
const STONE = 0x777b7e;

/** Visual lendário do Avatar: monge elemental, cajado e espíritos construtos. */
export const johnAvatarLook: LookDef = {
  frame: "balanced",
  scale: 0.94,
  skin: SKIN,
  torso: ORANGE,
  arms: SKIN,
  legs: BROWN,

  face(ctx, s) {
    ctx.fillStyle = "#d9b18e";
    ctx.fillRect(0, 0, s, s);

    // Rosto raspado, sobrancelhas firmes e olhos azuis.
    ctx.fillStyle = "#49301f";
    ctx.fillRect(s * 0.16, s * 0.34, s * 0.25, s * 0.045);
    ctx.fillRect(s * 0.59, s * 0.34, s * 0.25, s * 0.045);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#172033";
      ctx.fillRect(s * (x - 0.105), s * 0.41, s * 0.21, s * 0.105);
      ctx.fillStyle = "#2879e8";
      ctx.fillRect(s * (x - 0.075), s * 0.43, s * 0.15, s * 0.065);
      ctx.fillStyle = "#f2f6ff";
      ctx.fillRect(s * (x - 0.045), s * 0.435, s * 0.045, s * 0.04);
    }
    ctx.fillStyle = "#b98568";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.11);
    ctx.fillStyle = "#744b3c";
    ctx.fillRect(s * 0.39, s * 0.72, s * 0.22, s * 0.035);

    // Pequena marca azul na testa, alinhada à seta tridimensional.
    ctx.fillStyle = "#2879e8";
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.12);
    ctx.lineTo(s * 0.44, s * 0.23);
    ctx.lineTo(s * 0.48, s * 0.23);
    ctx.lineTo(s * 0.48, s * 0.3);
    ctx.lineTo(s * 0.52, s * 0.3);
    ctx.lineTo(s * 0.52, s * 0.23);
    ctx.lineTo(s * 0.56, s * 0.23);
    ctx.closePath();
    ctx.fill();
  },

  chest(ctx, s) {
    // Túnica aberta: peito exposto no centro e tecido laranja nas laterais.
    ctx.fillStyle = "#d9781d";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#d9b18e";
    ctx.beginPath();
    ctx.moveTo(s * 0.31, 0);
    ctx.lineTo(s * 0.69, 0);
    ctx.lineTo(s * 0.61, s * 0.93);
    ctx.lineTo(s * 0.5, s * 0.82);
    ctx.lineTo(s * 0.39, s * 0.93);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f2bd42";
    ctx.beginPath();
    ctx.moveTo(s * 0.2, 0);
    ctx.lineTo(s * 0.31, 0);
    ctx.lineTo(s * 0.43, s * 0.46);
    ctx.lineTo(s * 0.35, s * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.8, 0);
    ctx.lineTo(s * 0.69, 0);
    ctx.lineTo(s * 0.57, s * 0.46);
    ctx.lineTo(s * 0.65, s * 0.52);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#9a5a37";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.3);
    ctx.lineTo(s * 0.5, s * 0.77);
    ctx.stroke();
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#d9b18e";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#2879e8";
    ctx.lineWidth = s * 0.055;
    ctx.lineCap = "square";

    // Tatuagens em forma de setas azuis nos dois braços.
    for (const x of [0.22, 0.5, 0.78]) {
      const y = x === 0.5 ? 0.48 : 0.58;
      ctx.beginPath();
      ctx.moveTo(s * x, s * (y + 0.18));
      ctx.lineTo(s * x, s * y);
      ctx.moveTo(s * (x - 0.09), s * (y + 0.09));
      ctx.lineTo(s * x, s * y);
      ctx.lineTo(s * (x + 0.09), s * (y + 0.09));
      ctx.stroke();
    }
    ctx.fillStyle = "#f2bd42";
    ctx.fillRect(0, s * 0.13, s, s * 0.055);
    ctx.fillRect(0, s * 0.82, s, s * 0.055);
  },

  build(rig) {
    const robe = plastic(ORANGE);
    const robeShadow = plastic(0x9e4d17);
    const gold = plastic(GOLD, { metalness: 0.35 });
    const red = plastic(RED);
    const arrowGlow = glow(BLUE);
    const handGlow = glow(BLUE);
    const wood = plastic(0x70421f);
    const woodLight = plastic(0xb17a3d, { metalness: 0.25 });
    const stone = plastic(STONE);
    const stoneDark = plastic(0x454a50);
    const ice = glow(0x7dd3fc);
    const fire = glow(0xf97316);
    const water = glow(0x3b82f6);
    const lightning = glow(0xfde047);

    // Seta azul tridimensional sobre a cabeça.
    const arrow = new THREE.Group();
    arrow.position.set(0, 0.82, 0);
    arrow.add(box(0.09, 0.34, 0.09, arrowGlow, 0, -0.02, 0));
    const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.3, 4), arrowGlow);
    arrowHead.position.y = 0.22;
    arrow.add(arrowHead);
    rig.head.add(arrow);

    // Manto curto, ombreiras e painéis da túnica.
    rig.body.add(box(0.98, 0.24, 0.58, robe, 0, 2.12, -0.01));
    rig.body.add(box(0.22, 0.86, 0.09, gold, -0.34, 1.52, 0.27));
    rig.body.add(box(0.22, 0.86, 0.09, gold, 0.34, 1.52, 0.27));
    for (const side of [-1, 1]) {
      const flap = box(0.3, 0.86, 0.12, robeShadow, side * 0.4, 1.04, -0.24);
      flap.rotation.z = side * -0.08;
      rig.body.add(flap);
      rig.body.add(box(0.32, 0.1, 0.14, gold, side * 0.4, 1.43, -0.16));
    }

    // Faixa vermelha na cintura com ponta caída na lateral.
    rig.body.add(box(1.02, 0.25, 0.62, red, 0, 1.12, 0.015));
    const sashTail = box(0.2, 0.72, 0.09, red, -0.37, 0.67, 0.29);
    sashTail.rotation.z = -0.12;
    rig.body.add(sashTail);
    rig.body.add(box(0.22, 0.18, 0.08, gold, 0.18, 1.12, 0.34));

    // Calças de tecido marrom e botas alaranjadas.
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.48, 0.72, 0.48, plastic(BROWN), 0, -0.29, 0));
      leg.add(box(0.5, 0.1, 0.5, gold, 0, -0.64, 0.02));
    }
    boots(rig, ORANGE);
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.54, 0.12, 0.59, gold, 0, -0.72, 0.02));
    }

    // Cajado de madeira preso às costas, com ponteira dourada e cristal azul.
    const staff = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 2.55, 7), wood);
    staff.add(shaft);
    staff.add(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.16, 7), woodLight));
    const crown = new THREE.Group();
    crown.position.y = 1.29;
    crown.add(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 5, 12), gold));
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), arrowGlow);
    crystal.position.y = 0.04;
    crown.add(crystal);
    staff.add(crown);
    staff.position.set(0.48, 1.34, -0.42);
    staff.rotation.z = -0.18;
    staff.rotation.x = -0.08;
    rig.body.add(staff);

    // Anéis e cubos elementais nas mãos.
    const handFx: THREE.Mesh[] = [];
    const handRings: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.17, 0.035, 6, 16),
        handGlow,
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.02;
      hand.add(ring);
      handRings.push(ring);
      const cube = box(0.13, 0.13, 0.13, handGlow, 0, -0.06, 0.2);
      hand.add(cube);
      handFx.push(cube);
    }

    // Construtos de pedra: bisão, lobo, serpente e corvo elétrico.
    const bison = new THREE.Group();
    bison.add(box(0.66, 0.48, 0.9, stone, 0, 0.38, 0));
    bison.add(box(0.48, 0.42, 0.48, stone, 0, 0.56, 0.52));
    for (const side of [-1, 1]) {
      bison.add(box(0.12, 0.62, 0.14, stoneDark, side * 0.25, 0.2, -0.24));
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 5), ice);
      horn.position.set(side * 0.29, 0.83, 0.62);
      horn.rotation.z = side * -0.45;
      bison.add(horn);
    }
    bison.add(box(0.16, 0.12, 0.07, ice, -0.13, 0.59, 0.77));
    bison.add(box(0.16, 0.12, 0.07, ice, 0.13, 0.59, 0.77));

    const wolf = new THREE.Group();
    wolf.add(box(0.38, 0.42, 0.78, stoneDark, 0, 0.4, 0));
    wolf.add(box(0.36, 0.36, 0.34, stone, 0, 0.59, 0.48));
    wolf.add(box(0.28, 0.18, 0.28, fire, 0, 0.43, 0.7));
    for (const side of [-1, 1]) {
      wolf.add(box(0.13, 0.28, 0.16, stone, side * 0.13, 0.8, 0.52));
      wolf.add(box(0.12, 0.42, 0.14, stone, side * 0.2, 0.16, -0.22));
      wolf.add(box(0.12, 0.42, 0.14, stone, side * 0.2, 0.16, 0.3));
    }
    wolf.add(box(0.12, 0.12, 0.48, stoneDark, 0, 0.62, -0.55));

    const snake = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const segment = box(0.26, 0.2, 0.26, i % 2 === 0 ? stone : stoneDark, 0, 0.18 + i * 0.04, -0.42 + i * 0.2);
      segment.rotation.y = (i - 2) * 0.12;
      snake.add(segment);
    }
    snake.add(box(0.3, 0.22, 0.3, water, 0, 0.42, 0.62));
    snake.add(box(0.07, 0.07, 0.06, plastic(0xeaf7ff), -0.09, 0.46, 0.78));
    snake.add(box(0.07, 0.07, 0.06, plastic(0xeaf7ff), 0.09, 0.46, 0.78));

    const raven = new THREE.Group();
    raven.add(box(0.28, 0.28, 0.42, stoneDark, 0, 0.42, 0));
    raven.add(box(0.18, 0.18, 0.28, lightning, 0, 0.47, 0.29));
    for (const side of [-1, 1]) {
      const wing = box(0.58, 0.08, 0.28, stone, side * 0.34, 0.42, -0.02);
      wing.rotation.z = side * 0.16;
      raven.add(wing);
      raven.add(box(0.1, 0.22, 0.1, lightning, side * 0.12, 0.65, 0.05));
    }
    const animals = [bison, wolf, snake, raven];
    animals.forEach((animal) => {
      animal.scale.setScalar(0.58);
      animal.visible = false;
      rig.root.add(animal);
    });

    // Asas de fogo, exibidas enquanto o status de voo estiver ativo.
    const wings = new THREE.Group();
    const wingPivots: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.36, 1.78, -0.32);
      wings.add(pivot);
      wingPivots.push(pivot);
      const base = box(0.72, 0.2, 0.12, red, side * 0.32, 0, 0);
      base.rotation.z = side * -0.25;
      pivot.add(base);
      for (let i = 0; i < 4; i++) {
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.62 - i * 0.07, 4), i % 2 ? fire : gold);
        feather.position.set(side * (0.12 + i * 0.17), -0.22 - i * 0.045, 0);
        feather.rotation.z = side * (0.72 + i * 0.08);
        pivot.add(feather);
      }
    }
    rig.body.add(wings);

    // Pequenos cristais orbitais que acompanham a troca de elemento.
    const orbiters: THREE.Mesh[] = [];
    const orbMaterials = [ice, fire, water, lightning] as const;
    for (let i = 0; i < 4; i++) {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), orbMaterials[i]!);
      rig.root.add(orb);
      orbiters.push(orb);
    }

    ward(rig, "pane", 0x2879e8, 0xa9d5ff);

    return (f, time) => {
      const elem = elementOf(f);
      const elemental = ELEMENTS[elem] ?? ELEMENTS[0];
      const active = (f.cds[1] ?? 0) > 7.4;

      handGlow.emissive.set(elemental.color);
      handGlow.emissiveIntensity = 1.35 + Math.sin(time * 5) * 0.35;
      handFx.forEach((mesh, i) => {
        mesh.rotation.set(time * (1.4 + i * 0.2), time * 1.7, time * 1.2);
      });
      handRings.forEach((ring, i) => {
        ring.rotation.z = time * (i % 2 === 0 ? 1.2 : -1.2);
      });

      animals.forEach((animal, i) => {
        animal.visible = active && i === elem;
        if (!animal.visible) return;
        const angle = time * 1.4 + i * Math.PI * 0.5;
        animal.position.set(Math.cos(angle) * 1.18, 0.78 + Math.sin(time * 2.8 + i) * 0.12, Math.sin(angle) * 0.82);
        animal.rotation.y = -angle + Math.PI / 2;
      });

      const flying = f.statuses.some((status) => status.kind === "voo");
      wings.visible = flying;
      wingPivots.forEach((pivot, i) => {
        pivot.rotation.z = (i === 0 ? -1 : 1) * (0.12 + Math.sin(time * 8) * 0.2);
        pivot.rotation.x = Math.sin(time * 5 + i) * 0.12;
      });

      orbiters.forEach((orb, i) => {
        const angle = time * 1.8 + i * Math.PI / 2;
        orb.position.set(Math.cos(angle) * 0.72, 1.6 + Math.sin(time * 2 + i) * 0.16, Math.sin(angle) * 0.5);
        orb.rotation.set(time * 1.7, time * 2, time);
      });
    };
  },
};
