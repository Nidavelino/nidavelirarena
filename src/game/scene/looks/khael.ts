import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes } from "./helpers";

const SKIN = 0xd9a273;
const WINE = 0x7c1424;
const WINE_DARK = 0x450a14;
const BLACK = 0x0e0e13;
const COAT = 0x17171d;
const SILVER = 0xcbd5e1;
const HAIR_COPPER = 0xa84418;

export const kahelLook: LookDef = {
  frame: "strong",
  scale: 0.92,
  skin: SKIN,
  torso: COAT,
  arms: COAT,
  legs: BLACK,

  face(ctx, s) {
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas ruivas grossas e sérias
    ctx.fillStyle = "#6e280c";
    ctx.fillRect(s * 0.14, s * 0.35, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.35, s * 0.24, s * 0.055);

    // Olhos claros (branco/prateado) e intensos
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#1a1414";
      ctx.fillRect(s * (x - 0.11), s * 0.42, s * 0.22, s * 0.085);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(s * (x - 0.08), s * 0.44, s * 0.16, s * 0.055);
      ctx.fillStyle = "#64748b";
      ctx.fillRect(s * (x - 0.025), s * 0.44, s * 0.05, s * 0.055);
    }

    // Nariz e boca fechada / séria
    ctx.fillStyle = "#b8845c";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.fillStyle = "#7a4f3a";
    ctx.fillRect(s * 0.39, s * 0.72, s * 0.22, s * 0.035);

    // Cabelo ruivo/cobre ondulado emoldurando o rosto
    ctx.fillStyle = "#9c3c14";
    ctx.fillRect(0, 0, s, s * 0.24);
    ctx.fillRect(0, 0, s * 0.15, s * 0.85);
    ctx.fillRect(s * 0.85, 0, s * 0.15, s * 0.85);
  },

  chest(ctx, s) {
    // Casaco preto de gola alta
    ctx.fillStyle = "#17171d";
    ctx.fillRect(0, 0, s, s);

    // Gola alta com frisos e pontos vermelhos
    ctx.fillStyle = "#0c0c10";
    ctx.fillRect(0, 0, s, s * 0.16);
    ctx.fillStyle = "#8f1d2c";
    ctx.fillRect(s * 0.24, s * 0.04, s * 0.06, s * 0.08);
    ctx.fillRect(s * 0.7, s * 0.04, s * 0.06, s * 0.08);

    // Fechamento central e botões vermelhos no lado esquerdo
    ctx.fillStyle = "#0c0c10";
    ctx.fillRect(s * 0.46, s * 0.14, s * 0.08, s * 0.86);
    ctx.fillStyle = "#9e1b2c";
    for (const y of [0.24, 0.4, 0.56]) {
      ctx.fillRect(s * 0.24, s * y, s * 0.06, s * 0.06);
    }

    // Faixa diagonal carmesim cruzando o peito (ombro direito -> quadril esquerdo)
    ctx.strokeStyle = "#450a14";
    ctx.lineWidth = s * 0.18;
    ctx.beginPath();
    ctx.moveTo(s * 0.78, s * 0.08);
    ctx.lineTo(s * 0.22, s * 0.92);
    ctx.stroke();
    ctx.strokeStyle = "#7c1424";
    ctx.lineWidth = s * 0.12;
    ctx.beginPath();
    ctx.moveTo(s * 0.78, s * 0.08);
    ctx.lineTo(s * 0.22, s * 0.92);
    ctx.stroke();

    // Correntes prateadas duplas e broche no ombro
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.moveTo(s * 0.72, s * 0.14);
    ctx.lineTo(s * 0.26, s * 0.82);
    ctx.moveTo(s * 0.64, s * 0.18);
    ctx.lineTo(s * 0.24, s * 0.74);
    ctx.stroke();

    // Broche prateado ornamentado no ombro
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.62, s * 0.12, s * 0.14, s * 0.14);
    ctx.fillStyle = "#17171d";
    ctx.fillRect(s * 0.66, s * 0.16, s * 0.06, s * 0.06);
  },

  sleeve(ctx, s) {
    // Mangas pretas com botão/fivela prateada no punho
    ctx.fillStyle = "#17171d";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#0c0c10";
    ctx.fillRect(0, s * 0.55, s, s * 0.45);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.42, s * 0.25, s * 0.16, s * 0.16);
  },

  build(rig) {
    costume(rig, "kahel", COAT, SILVER);

    const coat = plastic(COAT, { roughness: 0.85 });
    const black = plastic(BLACK, { roughness: 0.85 });
    const wine = plastic(WINE, { roughness: 0.8 });
    const wineDark = plastic(WINE_DARK, { roughness: 0.85 });
    const silver = plastic(SILVER, { metalness: 0.75, roughness: 0.25 });
    const hairMat = plastic(HAIR_COPPER, { roughness: 0.85 });
    const hairDark = plastic(0x7a2a0e, { roughness: 0.85 });
    const bone = plastic(0xe5e0d5);
    const dark = plastic(0x141013);

    // --- CABELO COBRE LONGO E ONDULADO ---
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.8, 0.24, 0.8, hairMat, 0, 0.66, -0.02));
    locks.add(box(0.76, 0.22, 0.76, hairDark, 0, 0.78, -0.06));
    // Ondas caindo na franja
    for (let i = -2; i <= 2; i++) {
      locks.add(box(0.14, 0.26 + (i % 2) * 0.08, 0.14, hairMat, i * 0.14, 0.55, 0.33));
    }
    // Cabelo longo caindo pelas laterais do rosto e ombros
    for (const side of [-1, 1]) {
      locks.add(box(0.16, 0.88, 0.28, hairMat, side * 0.42, 0.18, -0.12));
      locks.add(box(0.14, 0.62, 0.2, hairDark, side * 0.44, -0.16, 0.12));
    }
    // Volume longo descendo pelas costas
    locks.add(box(0.74, 0.95, 0.22, hairDark, 0, 0.1, -0.34));

    // --- GOLA ALTA PRETA COM DETALHES VERMELHOS ---
    rig.body.add(box(0.84, 0.24, 0.54, black, 0, 2.14, 0));
    rig.body.add(box(0.1, 0.1, 0.08, wine, -0.22, 2.14, 0.28));
    rig.body.add(box(0.1, 0.1, 0.08, wine, 0.22, 2.14, 0.28));

    // --- BOTÕES VERMELHOS NO PEITO ---
    for (const y of [1.88, 1.68, 1.48]) {
      rig.body.add(box(0.1, 0.1, 0.06, wine, -0.26, y, 0.28));
    }

    // --- FAIXA DIAGONAL CARMESIM + CORRENTES + BROCHE ---
    const sash = box(0.22, 1.35, 0.06, wine, 0, 1.62, 0.27);
    sash.rotation.z = 0.62;
    rig.body.add(sash);

    // Borda escura da faixa
    const sashEdge = box(0.28, 1.35, 0.04, wineDark, 0, 1.62, 0.26);
    sashEdge.rotation.z = 0.62;
    rig.body.add(sashEdge);

    // Correntes prateadas sobre a faixa
    const chain1 = box(0.035, 1.25, 0.04, silver, -0.03, 1.62, 0.3);
    chain1.rotation.z = 0.62;
    const chain2 = box(0.03, 1.15, 0.04, silver, -0.08, 1.6, 0.31);
    chain2.rotation.z = 0.58;
    rig.body.add(chain1, chain2);

    // Broche ornamentado no ombro
    const clasp = box(0.18, 0.18, 0.08, silver, 0.26, 2.02, 0.28);
    clasp.rotation.z = Math.PI / 4;
    rig.body.add(clasp);

    // Pingente pontiagudo caindo do broche
    rig.body.add(box(0.04, 0.22, 0.04, silver, 0.28, 1.84, 0.32));
    rig.body.add(box(0.08, 0.12, 0.06, wine, 0.28, 1.72, 0.32));

    // --- ABAS DO CASACO E SAIA/MANTO LONGO ---
    rig.body.add(box(0.28, 0.7, 0.08, coat, -0.32, 0.86, 0.22));
    rig.body.add(box(0.28, 0.7, 0.08, coat, -0.32, 0.86, -0.22));
    rig.body.add(box(0.28, 0.6, 0.08, coat, 0.34, 0.9, 0.22));
    rig.body.add(box(0.56, 0.95, 0.12, coat, 0.16, 0.65, -0.26)); // Aba longa lateral esquerda

    // --- CAPA VERMELHO-ESCURA ---
    const cape = new THREE.Group();
    cape.position.set(0.22, 2.02, -0.34);
    cape.add(box(0.72, 1.45, 0.07, wineDark, 0, -0.72, 0));
    cape.add(box(0.66, 1.38, 0.04, wine, 0, -0.72, 0.04));
    // Tiras inferiores da capa
    cape.add(box(0.22, 0.42, 0.06, wineDark, 0.18, -1.62, 0));
    cape.add(box(0.2, 0.3, 0.06, wineDark, -0.18, -1.56, 0));
    rig.body.add(cape);

    // --- BRAÇADEIRAS E PUNHOS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.51, 0.22, 0.51, black, 0, -0.56, 0));
      arm.add(box(0.52, 0.06, 0.52, coat, 0, -0.64, 0));
      arm.add(box(0.12, 0.1, 0.06, silver, 0, -0.56, 0.28));
    }

    // --- CINTOS DUPLOS, BOLSA VERMELHA E ADAGA ---
    rig.body.add(box(0.98, 0.12, 0.58, black, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.16, 0.6, silver, 0.1, 1.06, 0.01));

    const belt2 = box(0.96, 0.1, 0.58, coat, 0, 0.94, 0);
    belt2.rotation.z = -0.08;
    rig.body.add(belt2);
    rig.body.add(box(0.16, 0.14, 0.6, silver, 0, 0.94, 0.01));

    // Bolsa/faixa vermelha no quadril esquerdo + corrente prateada com ponta
    rig.body.add(box(0.28, 0.32, 0.16, wine, -0.42, 0.84, 0.22));
    rig.body.add(box(0.04, 0.42, 0.04, silver, -0.2, 0.78, 0.3));
    rig.body.add(box(0.08, 0.12, 0.06, silver, -0.2, 0.56, 0.3));

    // Punhal/adaga presa na coxa direita com corrente
    rig.body.add(box(0.1, 0.32, 0.06, silver, 0.3, 0.82, 0.28));
    rig.body.add(box(0.08, 0.14, 0.08, wine, 0.3, 0.98, 0.28));
    const thighChain = box(0.28, 0.05, 0.05, silver, 0.3, 0.72, 0.3);
    rig.body.add(thighChain);

    // --- CALÇA E BOTAS ALTAS COM CADARÇO CRUZADO ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.64, 0.5, black, 0, -0.3, 0));
      leg.add(box(0.54, 0.5, 0.56, black, 0, -0.78, 0.02));
      leg.add(box(0.56, 0.1, 0.6, coat, 0, -0.94, 0.04));

      // Cadarço cruzado em X bem visível na frente da bota
      for (let i = 0; i < 4; i++) {
        const y = -0.58 - i * 0.1;
        const laceA = box(0.28, 0.04, 0.04, silver, 0, y, 0.3);
        laceA.rotation.z = 0.42;
        const laceB = box(0.28, 0.04, 0.04, silver, 0, y, 0.3);
        laceB.rotation.z = -0.42;
        leg.add(laceA, laceB);
      }
      // Fivela lateral
      leg.add(box(0.06, 0.1, 0.1, silver, 0.27, -0.68, 0.12));
    }

    // --- BENGALA PRETA COM CAVEIRA PRATEADA NA MÃO DIREITA ---
    const cane = new THREE.Group();
    cane.add(
      box(0.065, 0.065, 1.85, black, 0, 0, 0.88),
      box(0.085, 0.085, 0.14, silver, 0, 0, 1.8),
      box(0.11, 0.11, 0.08, silver, 0, 0, 0.06),
    );

    const skull = new THREE.Group();
    skull.position.set(0, 0, -0.1);
    skull.add(
      box(0.24, 0.22, 0.22, bone, 0, 0.02, 0),
      box(0.18, 0.1, 0.14, bone, 0, -0.1, 0.04),
      box(0.06, 0.06, 0.03, dark, -0.055, 0.03, 0.115),
      box(0.06, 0.06, 0.03, dark, 0.055, 0.03, 0.115),
      box(0.04, 0.05, 0.03, dark, 0, -0.03, 0.115),
      box(0.03, 0.04, 0.03, silver, -0.04, -0.11, 0.11),
      box(0.03, 0.04, 0.03, silver, 0.04, -0.11, 0.11),
    );
    cane.add(skull);

    cane.rotation.x = Math.PI / 2;
    cane.position.set(0, 0, 0.15);
    rig.handR.add(cane);

    // --- PRANCHA DE SURF (Esquiva "surf") ---
    const board = new THREE.Group();
    board.add(box(0.8, 0.12, 2.3, black));
    board.add(box(0.12, 0.14, 2.4, silver, 0, 0.03, 0));
    const tip = box(0.55, 0.12, 0.4, wineDark, 0, 0.08, 1.3);
    tip.rotation.x = -0.3;
    board.add(tip);
    rig.root.add(board);

    return (f, time) => {
      const surf = f.anim.name === "surf";
      board.visible = surf;
      board.position.set(0, 0.08, 0);

      cape.rotation.x = 0.08 + f.speedNow * 0.035;
      locks.rotation.z = Math.sin(time * 2.2) * 0.025;

      const attacking = f.anim.name === "slash" || f.anim.name === "spin" || f.anim.name === "throw";
      cane.rotation.x = attacking ? 0 : Math.PI / 2;
    };
  },
};

export const ursoPolarLook: LookDef = {
  frame: "strong",
  scale: 0.95,
  skin: 0xe2e8f0,
  torso: 0xe2e8f0,
  arms: 0xe2e8f0,
  legs: 0xe2e8f0,
  face() {},
  build(rig) {
    for (const part of rig.body.children) part.visible = false;
    const animal = new THREE.Group();
    rig.body.add(animal);
    const fur = plastic(0xe2e8f0);
    const dark = plastic(0x15151a);
    animal.add(box(0.9, 0.8, 1.65, fur, 0, 0.95, 0));
    const head = new THREE.Group();
    head.position.set(0, 1.15, 0.95);
    head.add(box(0.65, 0.58, 0.6, fur), box(0.4, 0.25, 0.4, fur, 0, -0.1, 0.38));
    head.add(box(0.2, 0.13, 0.06, dark, 0, -0.06, 0.6));
    for (const x of [-0.22, 0.22]) {
      head.add(box(0.15, 0.18, 0.14, fur, x, 0.35, -0.12));
      head.add(box(0.06, 0.06, 0.04, dark, x, 0.09, 0.32));
    }
    animal.add(head);
    const paws: THREE.Group[] = [];
    for (const x of [-0.32, 0.32])
      for (const z of [-0.58, 0.58]) {
        const leg = new THREE.Group();
        leg.position.set(x, 0.8, z);
        leg.add(box(0.28, 0.65, 0.3, fur, 0, -0.32, 0), box(0.3, 0.16, 0.42, fur, 0, -0.66, 0.06));
        animal.add(leg);
        paws.push(leg);
      }
    animal.add(box(0.22, 0.22, 0.22, fur, 0, 1, -0.88));
    return (f, time) => {
      paws.forEach((leg, i) => {
        leg.rotation.x = Math.sin(time * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * Math.min(0.6, f.speedNow / 10);
      });
      head.rotation.x = f.anim.name === "slash" ? -0.25 : Math.sin(time * 2) * 0.03;
    };
  },
};
