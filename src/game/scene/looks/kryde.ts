import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, belt, boots, costume, eyes, glow, hair } from "./helpers";

const SKIN = 0xe6cdb8;
const COAT = 0x1c1817;
const COAT_DARK = 0x121010;
const RED_TRIM = 0x7a181c;
const SILVER = 0x9ca3af;
const HAIR_BLACK = 0x111114;

/** Kryde "Ghost": viajante do tempo de sobretudo preto com debrum vermelho, tapa-olho, espada de areia negra e revólver. */
export const krydeLook: LookDef = {
  frame: "strong",
  scale: 1.03,
  skin: SKIN,
  torso: COAT,
  arms: COAT,
  legs: 0x151314,

  face(ctx, s) {
    ctx.fillStyle = "#e6cdb8";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas pretas e expressão séria
    ctx.fillStyle = "#161418";
    ctx.fillRect(s * 0.16, s * 0.35, s * 0.24, s * 0.05);
    ctx.fillRect(s * 0.6, s * 0.35, s * 0.24, s * 0.05);

    // Olho esquerdo (lado direito da tela) castanho/âmbar visível
    ctx.fillStyle = "#181414";
    ctx.fillRect(s * 0.6, s * 0.41, s * 0.22, s * 0.09);
    ctx.fillStyle = "#d6b37b";
    ctx.fillRect(s * 0.64, s * 0.43, s * 0.14, s * 0.06);
    ctx.fillStyle = "#181414";
    ctx.fillRect(s * 0.7, s * 0.43, s * 0.03, s * 0.06);

    // Cicatriz vertical descendo do olho esquerdo até a bochecha
    ctx.strokeStyle = "#9c6b56";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.72, s * 0.48);
    ctx.lineTo(s * 0.7, s * 0.68);
    ctx.stroke();

    // Tapa-olho preto no olho direito (lado esquerdo da tela)
    ctx.fillStyle = "#101012";
    ctx.fillRect(s * 0.16, s * 0.4, s * 0.26, s * 0.18);

    // Alça do tapa-olho cruzando a testa e o rosto
    ctx.strokeStyle = "#141416";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, s * 0.48);
    ctx.lineTo(s * 0.92, s * 0.25);
    ctx.moveTo(s * 0, s * 0.53);
    ctx.lineTo(s * 0.22, s * 0.49);
    ctx.stroke();

    // Nariz e boca neutra
    ctx.fillStyle = "#bfa088";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.09);
    ctx.fillStyle = "#8c6250";
    ctx.fillRect(s * 0.4, s * 0.72, s * 0.2, s * 0.035);

    // Cabelo preto espetado na testa e laterais
    ctx.fillStyle = "#141418";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.06 + i * 0.155), 0, s * 0.13, s * (0.2 + (i % 2) * 0.08));
    }
    ctx.fillRect(0, 0, s * 0, s * 0.53);
    ctx.fillRect(s * 0.88, 0, s * 0, s * 0.53);
  },

  chest(ctx, s) {
    // Sobretudo preto aberto na frente
    ctx.fillStyle = "#1c1817";
    ctx.fillRect(0, 0, s, s);

    // Colete/peitoral interno cinza-azulado
    ctx.fillStyle = "#3a3f4a";
    ctx.beginPath();
    ctx.moveTo(s * 0.28, s * 0.12);
    ctx.lineTo(s * 0.72, s * 0.12);
    ctx.lineTo(s * 0.62, s * 0.9);
    ctx.lineTo(s * 0.38, s * 0.9);
    ctx.closePath();
    ctx.fill();

    // Cachecol escuro no pescoço
    ctx.fillStyle = "#222126";
    ctx.fillRect(s * 0.24, 0, s * 0.52, s * 0.2);

    // Botões metálicos no colete interno
    ctx.fillStyle = "#9ca3af";
    for (const y of [0.42, 0.56, 0.7]) {
      ctx.fillRect(s * 0.47, s * y, s * 0.06, s * 0.05);
    }

    // Debrum vermelho nas bordas abertas do sobretudo
    ctx.strokeStyle = "#7a181c";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(s * 0.26, s * 0.08);
    ctx.lineTo(s * 0.38, s * 0.92);
    ctx.moveTo(s * 0.74, s * 0.08);
    ctx.lineTo(s * 0.62, s * 0.92);
    ctx.stroke();

    // Correia de couro diagonal com fivela
    ctx.strokeStyle = "#4a3728";
    ctx.lineWidth = s * 0.07;
    ctx.beginPath();
    ctx.moveTo(s * 0.62, s * 0.22);
    ctx.lineTo(s * 0.4, s * 0.62);
    ctx.stroke();
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.46, s * 0.34, s * 0.1, s * 0.1);
  },

  sleeve(ctx, s) {
    // Manga escura com faixa vermelha e placa metálica
    ctx.fillStyle = "#1c1817";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#7a181c";
    ctx.fillRect(s * 0.2, 0, s * 0.14, s);
    ctx.fillStyle = "#525866";
    ctx.fillRect(s * 0.46, s * 0.2, s * 0.36, s * 0.6);
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.52, s * 0.42, s * 0.08, s * 0.08);
    ctx.fillRect(s * 0.68, s * 0.42, s * 0.08, s * 0.08);
  },

  build(rig) {
    costume(rig, "kryde", COAT, 0x6b5a3c);

    const coatMat = plastic(COAT, { roughness: 0.85 });
    const darkMat = plastic(COAT_DARK, { roughness: 0.9 });
    const redMat = plastic(RED_TRIM, { roughness: 0.8 });
    const silverMat = plastic(SILVER, { metalness: 0.75, roughness: 0.3 });
    const underMat = plastic(0x3a3f4a, { roughness: 0.8 });
    const blackMat = plastic(0x111114, { roughness: 0.9 });
    const leatherMat = plastic(0x4a3728, { roughness: 0.85 });

    // --- CABELO PRETO ESPETADO ---
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.62, 0.2, 0.61, blackMat, 0, 0.66, -0.02));
    locks.add(box(0.59, 0.44, 0.18, blackMat, 0, 0.36, -0.32));

    const sheen = plastic(0x242335);
    const spikes: Array<[number, number, number, number, number, number]> = [
      [0, 0.84, 0.0, -0.25, 0.1, 0],
      [-0.2, 0.82, -0.02, -0.2, 0, 0.3],
      [0.2, 0.82, -0.02, -0.2, 0, -0.3],
      [-0.32, 0.68, -0.12, -0.35, 0, 0.55],
      [0.32, 0.68, -0.12, -0.35, 0, -0.55],
      [-0.3, 0.46, -0.22, -0.5, 0, 0.7],
      [0.3, 0.46, -0.22, -0.5, 0, -0.7],
    ];
    for (const [x, y, z, rx, ry, rz] of spikes) {
      const spike = box(0.15, 0.27, 0.18, x < 0 && y > 0.6 ? sheen : blackMat, x, y, z);
      spike.rotation.set(rx, ry, rz);
      locks.add(spike);
    }
    // A franja acompanha a alça e deixa a cicatriz visível.
    for (const [x, length] of [[-0.24, 0.26], [-0.13, 0.20], [0, 0.14], [0.19, 0.12]] as const) {
      const lock = box(0.115, length, 0.09, x === 0 ? sheen : blackMat, x, 0.62 - length / 2, 0.27);
      lock.rotation.z = -0.38;
      locks.add(lock);
    }

    // --- GOLA ALTA COM DEBRUM VERMELHO ---
    for (const side of [-1, 1]) {
      const collar = box(0.12, 0.34, 0.44, coatMat, side * 0.32, 2.26, -0.04);
      collar.rotation.z = -side * 0.22;
      rig.body.add(collar);
      // Borda vermelha na gola
      const trim = box(0.04, 0.34, 0.46, redMat, side * 0.38, 2.26, -0.04);
      trim.rotation.z = -side * 0.22;
      rig.body.add(trim);
    }

    // --- CACHECOL ESCURO NO PESCOÇO ---
    rig.body.add(box(0.66, 0.22, 0.56, plastic(0x222126), 0, 2.06, 0.04));

    // --- SOBRETUDO ABERTO, COLETE INTERNO E DEBRUM VERMELHO ---
    // Painéis laterais do sobretudo longo
    for (const side of [-1, 1]) {
      // Parte superior do sobretudo
      rig.body.add(box(0.28, 0.86, 0.56, coatMat, side * 0.36, 1.62, 0));
      // Borda frontal vermelha descendo
      const frontTrim = box(0.05, 0.88, 0.58, redMat, side * 0.23, 1.62, 0);
      rig.body.add(frontTrim);

      // Saia longa do sobretudo até os joelhos
      rig.body.add(box(0.3, 0.72, 0.58, coatMat, side * 0.34, 0.82, 0));
      rig.body.add(box(0.05, 0.72, 0.6, redMat, side * 0.2, 0.82, 0));
    }

    // Peitoral/colete interno cinza-azulado visível no centro
    rig.body.add(box(0.46, 0.82, 0.54, underMat, 0, 1.62, 0.01));
    // Botões metálicos no centro
    for (const y of [1.82, 1.62, 1.42]) {
      rig.body.add(box(0.08, 0.08, 0.06, silverMat, 0, y, 0.29));
    }

    // Correia de couro diagonal no peito com fivela prateada
    const strap = box(0.12, 0.72, 0.06, leatherMat, -0.08, 1.66, 0.29);
    strap.rotation.z = -0.48;
    rig.body.add(strap);
    const buckle = box(0.14, 0.14, 0.07, silverMat, -0.14, 1.66, 0.3);
    buckle.rotation.z = -0.48;
    rig.body.add(buckle);

    // --- OMBREIRAS METÁLICAS SEGMENTADAS ---
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      // 3 placas metálicas sobrepostas no ombro
      arm.add(box(0.6, 0.16, 0.62, silverMat, side * 0.06, 0.12, 0));
      arm.add(box(0.54, 0.14, 0.56, plastic(0x525866, { metalness: 0.7 }), side * 0.14, 0.02, 0));
      arm.add(box(0.48, 0.12, 0.5, silverMat, side * 0.2, -0.08, 0));

      // Faixa vermelha no bíceps
      arm.add(box(0.54, 0.14, 0.54, redMat, 0, -0.26, 0));

      // Braçadeira escura com placa metálica e rebites no antebraço
      arm.add(box(0.52, 0.26, 0.52, darkMat, 0, -0.58, 0));
      arm.add(box(0.54, 0.16, 0.54, silverMat, 0, -0.54, 0.02));
      arm.add(box(0.08, 0.08, 0.06, darkMat, -0.14, -0.54, 0.28));
      arm.add(box(0.08, 0.08, 0.06, darkMat, 0.14, -0.54, 0.28));
    }
    // Detalhe vermelho extra no pulso esquerdo (como na imagem)
    rig.armL.add(box(0.54, 0.08, 0.54, redMat, 0, -0.68, 0));

    // --- CINTOS DUPLOS E JOELHEIRAS BLINDADAS ---
    rig.body.add(box(1.04, 0.14, 0.6, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.2, 0.18, 0.62, silverMat, 0, 1.06, 0.01));

    const belt2 = box(1.02, 0.11, 0.6, leatherMat, 0, 0.92, 0);
    belt2.rotation.z = 0.14;
    rig.body.add(belt2);
    rig.body.add(box(0.16, 0.14, 0.62, silverMat, 0, 0.92, 0.01));

    // Tiras e joelheiras metálicas
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.58, 0.5, plastic(0x1c1a1d), 0, -0.26, 0));
      // Tira na coxa
      leg.add(box(0.52, 0.1, 0.52, leatherMat, 0, -0.32, 0));
      // Joelheira blindada de metal
      leg.add(box(0.4, 0.34, 0.16, silverMat, 0, -0.56, 0.26));
      leg.add(box(0.32, 0.26, 0.18, plastic(0x717882, { metalness: 0.7 }), 0, -0.56, 0.27));

      // Bota preta alta com placas e fivelas
      leg.add(box(0.54, 0.48, 0.58, darkMat, 0, -0.84, 0.02));
      leg.add(box(0.56, 0.1, 0.62, coatMat, 0, -0.96, 0.04));
      leg.add(box(0.12, 0.14, 0.06, silverMat, 0.26, -0.74, 0.1));
    }

    // --- ESPADA DE AREIA NEGRA ---
    const sword = new THREE.Group();
    const sand = glow(0xc9a66b);
    sword.add(box(0.09, 0.09, 0.32, plastic(0x2b1c16), 0, 0, 0.06));
    sword.add(box(0.1, 0.4, 0.08, plastic(0x6b5a3c, { metalness: 0.6 }), 0, 0, 0.26));
    sword.add(box(0.07, 0.2, 1.6, plastic(0x0c0a09), 0, 0, 1.1));
    sword.add(box(0.02, 0.22, 1.5, sand, 0, 0, 1.1));

    const grains: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const grain = box(0.05, 0.05, 0.05, sand, 0, 0, 0.5 + i * 0.25);
      sword.add(grain);
      grains.push(grain);
    }
    rig.handR.add(sword);

    // --- REVÓLVER ---
    const revolver = new THREE.Group();
    const iron = plastic(0x3f3f46, { metalness: 0.8 });
    revolver.add(
      box(0.09, 0.12, 0.55, iron, 0, 0.03, 0.32),
      box(0.16, 0.16, 0.16, iron, 0, 0.02, 0.16),
      box(0.09, 0.26, 0.11, plastic(0x4a2a1c), 0, -0.11, 0.06),
    );
    rig.handL.add(aimed(revolver));

    return (f, time) => {
      revolver.visible = f.anim.name === "shoot";
      const guard = f.statuses.some((s) => s.kind === "guarda");
      sand.emissiveIntensity = (guard ? 3 : 1.4) + Math.sin(time * 6) * 0.3;

      grains.forEach((gr, i) => {
        const k = (time * 0.8 + i * 0.17) % 1;
        gr.position.y = k * 0.5;
        gr.scale.setScalar(1 - k);
      });

      locks.rotation.z = Math.sin(time * 2.2) * 0.02;
    };
  },
};
