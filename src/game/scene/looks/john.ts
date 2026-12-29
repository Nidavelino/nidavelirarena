import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { belt, boots, eyes, glow, hair, ward } from "./helpers";

const SKIN = 0xf1d9c5;
const SHIRT = 0x121214;
const HAIR_BLACK = 0x121216;
const PANTS = 0x16161c;
const BLUE_SASH = 0x1d4ed8; // Azul royal da faixa

export const johnLook: LookDef = {
  frame: "strong", // Ombros e braços mais definidos como na imagem
  scale: 0.9,
  skin: SKIN,
  torso: SHIRT,
  arms: SKIN,
  legs: PANTS,

  face(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas pretas marcadas
    ctx.fillStyle = "#141418";
    ctx.fillRect(s * 0.16, s * 0.35, s * 0.24, s * 0.05);
    ctx.fillRect(s * 0.6, s * 0.35, s * 0.24, s * 0.05);

    // Olhos azuis intensos
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#18181c";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.09);
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.06);
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.05, s * 0.04);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e boca séria
    ctx.fillStyle = "#c9a98e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.fillStyle = "#8c6250";
    ctx.fillRect(s * 0.41, s * 0.72, s * 0.18, s * 0.035);

    // Cabelo preto cacheado na franja e laterais
    ctx.fillStyle = "#121216";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.06 + i * 0.155), 0, s * 0.13, s * (0.22 + (i % 2) * 0.09));
    }
    ctx.fillRect(0, 0, s * 0.15, s * 0.68);
    ctx.fillRect(s * 0.85, 0, s * 0.15, s * 0.68);

    // Brincos azuis em cruz nas orelhas
    ctx.fillStyle = "#38bdf8";
    for (const side of [0.08, 0.92]) {
      ctx.fillRect(s * (side - 0.03), s * 0.58, s * 0.06, s * 0.12);
      ctx.fillRect(s * (side - 0.06), s * 0.62, s * 0.12, s * 0.04);
    }
  },

  chest(ctx, s) {
    // Camiseta preta justa
    ctx.fillStyle = "#121214";
    ctx.fillRect(0, 0, s, s);

    // Pele do pescoço/decote arredondado
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.quadraticCurveTo(s * 0.5, s * 0.14, s * 0.66, 0);
    ctx.fill();

    // Linhas dos músculos peitorais e abdômen
    ctx.strokeStyle = "#222228";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.36);
    ctx.quadraticCurveTo(s * 0.32, s * 0.46, s * 0.5, s * 0.36);
    ctx.quadraticCurveTo(s * 0.68, s * 0.46, s * 0.86, s * 0.36);
    ctx.moveTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.5, s * 0.92);
    for (const y of [0.54, 0.68, 0.82]) {
      ctx.moveTo(s * 0.28, s * y);
      ctx.lineTo(s * 0.72, s * y);
    }
    ctx.stroke();

    // Emblema de estrela/rosa dos ventos prateada com gema azul no peito esquerdo
    const cx = s * 0.68;
    const cy = s * 0.28;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.12);
    ctx.lineTo(cx, cy + s * 0.12);
    ctx.moveTo(cx - s * 0.12, cy);
    ctx.lineTo(cx + s * 0.12, cy);
    ctx.moveTo(cx - s * 0.08, cy - s * 0.08);
    ctx.lineTo(cx + s * 0.08, cy + s * 0.08);
    ctx.moveTo(cx + s * 0.08, cy - s * 0.08);
    ctx.lineTo(cx - s * 0.08, cy + s * 0.08);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(cx - s * 0.045, cy - s * 0.045, s * 0.09, s * 0.09);
  },

  sleeve(ctx, s) {
    // Pele com tatuagens tribais pretas ao longo do braço
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#101014";
    ctx.fillRect(0, s * 0.24, s, s * 0.05);
    ctx.fillRect(0, s * 0.34, s, s * 0.025);
    ctx.fillRect(0, s * 0.8, s, s * 0.04);

    ctx.strokeStyle = "#101014";
    ctx.lineWidth = s * 0.032;
    for (let i = 0; i < 4; i++) {
      const x = s * (0.1 + i * 0.24);
      ctx.beginPath();
      ctx.moveTo(x, s * 0.44);
      ctx.lineTo(x + s * 0.1, s * 0.58);
      ctx.lineTo(x, s * 0.72);
      ctx.stroke();
    }
  },

  build(rig) {
    const shirtMat = plastic(SHIRT, { roughness: 0.85 });
    const skinMat = plastic(SKIN);
    const blackMat = plastic(0x101014, { roughness: 0.9 });
    const blueSashMat = plastic(BLUE_SASH, { roughness: 0.8 });
    const silverMat = plastic(0xcbd5e1, { metalness: 0.75, roughness: 0.3 });
    const crystalBlue = glow(0x38bdf8);

    // --- CABELO PRETO CACHEADO E VOLUMOSO ---
    hair(rig, HAIR_BLACK, 0.34, { curly: true });
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.76, 0.24, 0.76, blackMat, 0, 0.66, -0.02));
    locks.add(box(0.72, 0.2, 0.72, blackMat, 0, 0.78, -0.06));
    // Cachos na franja
    for (let i = -2; i <= 2; i++) {
      locks.add(box(0.14, 0.24 + (i % 2) * 0.08, 0.14, blackMat, i * 0.14, 0.56, 0.33));
    }
    // Volume lateral
    for (const side of [-1, 1]) {
      locks.add(box(0.16, 0.52, 0.28, blackMat, side * 0.4, 0.24, -0.1));
      locks.add(box(0.14, 0.36, 0.18, blackMat, side * 0.42, 0.06, 0.06));
    }
    locks.add(box(0.7, 0.46, 0.22, blackMat, 0, 0.28, -0.34));

    // --- BRINCOS DE CRISTAL AZUL EM CRUZ ---
    for (const side of [-1, 1]) {
      const earring = box(0.06, 0.2, 0.06, crystalBlue, side * 0.38, 0.14, 0.08);
      earring.rotation.z = side * 0.1;
      rig.head.add(earring);
      rig.head.add(box(0.14, 0.05, 0.05, crystalBlue, side * 0.38, 0.16, 0.08));
    }

    // --- CAMISETA PRETA JUSTA COM MANGA CURTA ---
    rig.body.add(box(0.96, 0.82, 0.56, shirtMat, 0, 1.46, 0));
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.52, 0.36, 0.52, shirtMat, 0, -0.14, 0));
    }

    // Emblema 3D de estrela com gema azul no peito esquerdo
    rig.body.add(box(0.24, 0.06, 0.06, silverMat, 0.16, 1.72, 0.29));
    rig.body.add(box(0.06, 0.24, 0.06, silverMat, 0.16, 1.72, 0.29));
    rig.body.add(box(0.1, 0.1, 0.07, crystalBlue, 0.16, 1.72, 0.3));

    // --- PUNHOS PRETOS NAS MÃOS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.46, 0.24, 0.46, blackMat, 0, -0.62, 0));
    }

    // --- FAIXA AZUL ROYAL ENROLADA NA CINTURA + CORRENTES E PINGENTES ---
    rig.body.add(box(1.0, 0.38, 0.6, blueSashMat, 0, 1.02, 0));
    // Faixa caindo na perna direita (lado esquerdo da tela)
    rig.body.add(box(0.18, 0.68, 0.08, blueSashMat, -0.36, 0.72, 0.28));

    // Correntes prateadas cruzadas na faixa
    const chain1 = box(0.04, 0.72, 0.06, silverMat, 0.0, 1.0, 0.32);
    chain1.rotation.z = 1.25;
    chain1.rotation.y = 0.2;
    rig.body.add(chain1);

    const chain2 = box(0.04, 0.78, 0.06, silverMat, 0.0, 0.96, 0.32);
    chain2.rotation.z = 1.35;
    chain2.rotation.y = -0.25;
    rig.body.add(chain2);

    // Pingente grande de estrela com gema azul no quadril
    rig.body.add(box(0.22, 0.22, 0.08, silverMat, 0.26, 1.02, 0.32));
    rig.body.add(box(0.1, 0.1, 0.09, crystalBlue, 0.26, 1.02, 0.33));
    rig.body.add(box(0.06, 0.28, 0.06, silverMat, 0.26, 0.8, 0.32));

    // Pingentes menores de cruzes azuis pendurados
    for (const x of [-0.2, 0.2]) {
      rig.body.add(box(0.04, 0.18, 0.04, silverMat, x, 0.78, 0.31));
      rig.body.add(box(0.08, 0.1, 0.05, crystalBlue, x, 0.68, 0.31));
    }

    // --- CALÇA PRETA E BOTAS PRETAS ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.64, 0.5, plastic(PANTS), 0, -0.3, 0));
      leg.add(box(0.54, 0.46, 0.56, blackMat, 0, -0.78, 0.02));
      leg.add(box(0.56, 0.1, 0.6, plastic(0x1f1f26), 0, -0.94, 0.04));
      leg.add(box(0.12, 0.14, 0.06, silverMat, 0, -0.74, 0.3));
    }

    // --- ANÉIS ELEMENTAIS NAS MÃOS ---
    const handMat = glow(0x3b82f6);
    const handFx: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 5, 14), handMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.02;
      hand.add(ring);
      const cube = box(0.13, 0.13, 0.13, handMat, 0, -0.06, 0.2);
      hand.add(cube);
      handFx.push(cube);
    }

    // --- ANIMAIS ELEMENTAIS (Bisonte, Lobo, Cobra) ---
    const animals: THREE.Group[] = [];

    // Bisonte de Gelo
    const bison = new THREE.Group();
    for (const side of [-1, 1]) bison.add(box(0.55, 0.17, 0.18, plastic(0xdfd4ba), side * 0.5, 0.6, 0.1));
    bison.add(box(0.7, 0.2, 0.2, plastic(0x604831), 0, 0.48, 0.35));

    // Lobo de Fogo
    const wolf = new THREE.Group();
    for (const side of [-1, 1]) wolf.add(box(0.17, 0.35, 0.16, plastic(0x713c20), side * 0.23, 0.78, 0));
    wolf.add(box(0.3, 0.2, 0.23, plastic(0xa86a3b), 0, 0.2, 0.37));

    // Cobra d'Água
    const snake = new THREE.Group();
    snake.add(box(0.5, 0.2, 0.22, plastic(0x27875a), 0, 0.2, 0.35));
    for (const side of [-1, 1]) snake.add(box(0.06, 0.16, 0.05, plastic(0xf4f4df), side * 0.15, 0.08, 0.47));

    for (const g of [bison, wolf, snake]) {
      rig.head.add(g);
      animals.push(g);
    }

    // Asas de energia escura para o status de voo
    const wings = new THREE.Group();
    for (const side of [-1, 1]) {
      const wing = box(1.4, 0.7, 0.08, plastic(0x141723), side * 0.85, 1.8, -0.3);
      wing.rotation.z = side * 0.25;
      wings.add(wing);
    }
    rig.body.add(wings);

    // Barreira/Painel elemental
    ward(rig, "pane", 0x9be7ff, 0xbfefff);

    return (f, time) => {
      const elem = elementOf(f);
      handMat.emissive.set((ELEMENTS[elem] ?? ELEMENTS[0]).color);
      handMat.emissiveIntensity = 1.5 + Math.sin(time * 5) * 0.4;

      const active = (f.cds[1] ?? 0) > 7.4;
      for (let i = 0; i < animals.length; i++) {
        const g = animals[i];
        if (g) g.visible = active && i === elem;
      }

      wings.visible = f.statuses.some((s) => s.kind === "voo");
      wings.rotation.x = Math.sin(time * 12) * 0.3;

      for (const m of handFx) m.rotation.set(time * 2, time, time * 1.5);

      // Leve movimento dos cachos do cabelo
      locks.rotation.z = Math.sin(time * 2.5) * 0.025;
    };
  },
};
