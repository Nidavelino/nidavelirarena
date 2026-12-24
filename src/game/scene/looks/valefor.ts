import * as THREE from "three";
import { formOf } from "../../sim/characters/valefor";
import { box, plastic, type LookDef } from "../rig";
import { belt, blade, boots, costume, eyes, glow, hair, ward } from "./helpers";

/** Valefor: pele bronzeada, cabelo branco curto, chifres vermelhos, sobretudo carmesim rasgado. */
export const valeforLook: LookDef = {
  frame: "balanced",
  scale: 1,
  skin: 0x9c6b43,
  torso: 0x161414,
  arms: 0x181515,
  legs: 0x141212,
  face(ctx, s) {
    // Riscos escuros sob os olhos e sombra pesada.
    ctx.fillStyle = "rgba(15,10,12,0.75)";
    ctx.fillRect(s * 0.12, s * 0.36, s * 0.76, s * 0.24);
    ctx.fillStyle = "#181014";
    for (const x of [0.16, 0.24, 0.32, 0.64, 0.72, 0.8]) {
      ctx.fillRect(s * x, s * 0.46, s * 0.03, s * 0.18);
    }
    eyes(ctx, s, "#f8fafc");
    // Sobrancelhas cerradas.
    ctx.fillStyle = "#2b282b";
    ctx.fillRect(s * 0.16, s * 0.34, s * 0.24, s * 0.045);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.24, s * 0.045);
    // Boca séria.
    ctx.fillStyle = "#3f2418";
    ctx.fillRect(s * 0.38, s * 0.72, s * 0.24, s * 0.035);
  },
  chest(ctx, s) {
    // Camisa preta aberta em V com pele à mostra e pingente de estrela.
    ctx.fillStyle = "#141212";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#9c6b43";
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.5, s * 0.38);
    ctx.lineTo(s * 0.68, 0);
    ctx.fill();
    // Corrente prateada.
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.34);
    ctx.lineTo(s * 0.66, 0);
    ctx.stroke();
    // Pingente de estrela (8 pontas simples).
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(s * 0.44, s * 0.31, s * 0.12, s * 0.03);
    ctx.fillRect(s * 0.485, s * 0.265, s * 0.03, s * 0.12);
    // Botões da camisa.
    ctx.fillStyle = "#52525b";
    for (const y of [0.46, 0.62, 0.78]) ctx.fillRect(s * 0.48, s * y, s * 0.04, s * 0.04);
    // Lapelas do sobretudo vermelho escuro nas laterais.
    ctx.fillStyle = "#6b1a1f";
    ctx.fillRect(0, 0, s * 0.22, s);
    ctx.fillRect(s * 0.78, 0, s * 0.22, s);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.2, 0, s * 0.025, s * 0.65);
    ctx.fillRect(s * 0.775, 0, s * 0.025, s * 0.65);
  },
  build(rig) {
    costume(rig, "valefor", 0x161414, 0x94a3b8);
    hair(rig, 0xd8d8de, 0.24, { slick: true });
    belt(rig, 0x3b2a1e);
    boots(rig, 0x261a14);

    const coatMat = plastic(0x6b1a1f, { side: THREE.DoubleSide });
    const coatDark = plastic(0x4a1014, { side: THREE.DoubleSide });
    const silver = plastic(0xb8c0cc);
    const leather = plastic(0x3b2a1e);

    // Gola alta do sobretudo.
    rig.body.add(box(0.22, 0.36, 0.46, coatMat, -0.5, 2.38, -0.02));
    rig.body.add(box(0.22, 0.36, 0.46, coatMat, 0.5, 2.38, -0.02));
    rig.body.add(box(0.98, 0.34, 0.14, coatMat, 0, 2.38, -0.26));

    // Mangas/ombreiras vermelhas no topo dos braços e estrela no ombro esquerdo.
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.48, 0.28, 0.48, coatMat, 0, 0.08, 0));
    }
    rig.armL.add(box(0.08, 0.22, 0.22, silver, 0.24, 0.08, 0));
    const starDiag = box(0.08, 0.22, 0.22, silver, 0.24, 0.08, 0);
    starDiag.rotation.x = Math.PI / 4;
    rig.armL.add(starDiag);

    // Sobretudo longo com barra rasgada atrás e nas laterais.
    const backCoat = box(1.06, 1.32, 0.1, coatMat, 0, 1.02, -0.34);
    backCoat.rotation.x = 0.08;
    rig.body.add(backCoat);
    for (let i = 0; i < 4; i++) {
      const h = 0.32 + (i % 2) * 0.18;
      const tail = box(0.24, h, 0.08, coatDark, -0.36 + i * 0.24, 0.34 - h * 0.2, -0.38);
      tail.rotation.x = 0.12;
      rig.body.add(tail);
    }
    for (const side of [-1, 1]) {
      const panel = box(0.14, 1.24, 0.44, coatMat, side * 0.52, 1.0, -0.08);
      panel.rotation.z = side * 0.08;
      rig.body.add(panel);
      const tip = box(0.12, 0.42, 0.3, coatDark, side * 0.56, 0.34, -0.1);
      tip.rotation.z = side * 0.14;
      rig.body.add(tip);
    }

    // Correntes laterais no quadril e tiras com coldre na coxa direita.
    rig.body.add(box(0.06, 0.42, 0.06, silver, -0.44, 1.04, 0.28));
    rig.body.add(box(0.06, 0.46, 0.06, silver, 0.44, 1.02, 0.28));
    rig.body.add(box(0.16, 0.14, 0.08, silver, 0, 1.24, 0.29));
    rig.legR.add(box(0.46, 0.07, 0.46, leather, 0, -0.18, 0));
    rig.legR.add(box(0.46, 0.07, 0.46, leather, 0, -0.34, 0));
    rig.legR.add(box(0.12, 0.28, 0.2, leather, -0.25, -0.26, 0));

    // Laterais raspadas escuras e chifres vermelhos curvos para cima.
    const buzz = plastic(0x2b282b);
    for (const side of [-1, 1]) {
      rig.head.add(box(0.06, 0.22, 0.48, buzz, side * 0.34, 0.36, -0.02));
    }
    const hornMat = plastic(0x991b1b);
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 6), hornMat);
      horn.position.set(side * 0.2, 0.78, 0.06);
      horn.rotation.set(0.15, 0, -side * 0.12);
      rig.head.add(horn);
    }

    // Espada preta na mão direita e espada branca na esquerda.
    const dusk = glow(0x7c3aed);
    const dawn = glow(0xfff3b0);
    const black = blade(0x111114, 1.7, 0.17);
    black.add(box(0.02, 0.19, 1.6, dusk, 0, 0, 1.17));
    rig.handR.add(black);
    const white = blade(0xf8fafc, 1.7, 0.17);
    white.add(box(0.02, 0.19, 1.6, dawn, 0, 0, 1.17));
    rig.handL.add(white);

    // Pequenas asas que mudam de cor conforme a forma.
    const wingMats = [plastic(0x0c0a10, { side: THREE.DoubleSide }), plastic(0x0c0a10, { side: THREE.DoubleSide })];
    const wings: THREE.Group[] = [];
    [-1, 1].forEach((side, n) => {
      const wing = new THREE.Group();
      wing.position.set(side * 0.24, 1.95, -0.36);
      const mat = wingMats[n] ?? wingMats[0]!;
      for (let i = 0; i < 3; i++) {
        const feather = box(0.2, 0.72 - i * 0.14, 0.05, mat, side * (0.16 + i * 0.2), 0.08 - i * 0.12, -i * 0.03);
        feather.rotation.z = side * (-0.3 - i * 0.28);
        wing.add(feather);
      }
      rig.body.add(wing);
      wings.push(wing);
    });

    ward(rig, "pane", 0x7c3aed, 0x1a0b2e);
    const dark = new THREE.Color(0x0c0a10);
    const pale = new THREE.Color(0xf4f1ea);
    return (f, time) => {
      const form = formOf(f);
      wingMats[0]?.color.copy(form === "luz" ? pale : dark);
      wingMats[1]?.color.copy(form === "sombra" ? dark : pale);
      dusk.emissiveIntensity = (form === "luz" ? 0.3 : 2.2) + Math.sin(time * 6) * 0.3;
      dawn.emissiveIntensity = (form === "sombra" ? 0.3 : 2.2) + Math.sin(time * 6 + 2) * 0.3;
      const open = form === "shiva" ? 1.5 : 1;
      wings.forEach((w, i) => {
        const side = i === 0 ? -1 : 1;
        w.scale.setScalar(open);
        w.rotation.y = side * (0.45 + Math.sin(time * (form === "shiva" ? 9 : 1.8)) * (form === "shiva" ? 0.3 : 0.06));
      });
    };
  },
};
