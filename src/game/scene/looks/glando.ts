import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, glow, hair } from "./helpers";

const SKIN_BLUE = 0x5c6d87; // Pele azul-ardósia
const PLUM = 0x3b2040; // Roxo-ameixa do colete e braceletes
const GOLD = 0xeab308; // Dourado dos bordados
const HAIR_PURPLE = 0x3b1c4a; // Cabelo roxo escuro
const PANTS = 0x2d1f2b; // Calça marrom-arroxeada

export const glandoLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: SKIN_BLUE,
  torso: SKIN_BLUE, // Tronco nu com colete curto por cima
  arms: SKIN_BLUE, // Braços azuis com braceletes
  legs: PANTS,

  face(ctx, s) {
    ctx.fillStyle = "#5c6d87";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas escuras e expressão confiante/irônica
    ctx.fillStyle = "#1f172a";
    ctx.fillRect(s * 0.16, s * 0.34, s * 0.24, s * 0.05);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.24, s * 0.05);

    // Olhos laranja/dourados brilhantes
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#1c1208";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.1);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.07);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.06, s * 0.04);
      ctx.fillStyle = "#1c1208";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e sorriso leve confiante
    ctx.fillStyle = "#46556e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.strokeStyle = "#2b2338";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.38, s * 0.72);
    ctx.quadraticCurveTo(s * 0.5, s * 0.76, s * 0.62, s * 0.7);
    ctx.stroke();

    // Cabelo roxo cacheado emoldurando o rosto
    ctx.fillStyle = "#3b1c4a";
    ctx.fillRect(0, 0, s, s * 0.25);
    ctx.fillRect(0, 0, s * 0.16, s * 0.72);
    ctx.fillRect(s * 0.84, 0, s * 0.16, s * 0.72);
  },

  chest(ctx, s) {
    // Pele azul do tronco definido
    ctx.fillStyle = "#5c6d87";
    ctx.fillRect(0, 0, s, s);

    // Contorno dos músculos peitorais e abdominais
    ctx.strokeStyle = "#43536b";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.32, s * 0.28);
    ctx.lineTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.68, s * 0.28);
    ctx.moveTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.5, s * 0.92);
    ctx.moveTo(s * 0.32, s * 0.56);
    ctx.lineTo(s * 0.68, s * 0.56);
    ctx.moveTo(s * 0.32, s * 0.72);
    ctx.lineTo(s * 0.68, s * 0.72);
    ctx.stroke();

    // Colete curto roxo-ameixa aberto no peito
    ctx.fillStyle = "#3b2040";
    ctx.fillRect(0, 0, s * 0.28, s);
    ctx.fillRect(s * 0.72, 0, s * 0.28, s);

    // Bordas douradas do colete
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(s * 0.26, 0);
    ctx.lineTo(s * 0.26, s * 0.92);
    ctx.lineTo(s * 0.42, s * 0.92);
    ctx.lineTo(s * 0.42, s * 0.12);
    ctx.moveTo(s * 0.74, 0);
    ctx.lineTo(s * 0.74, s * 0.92);
    ctx.lineTo(s * 0.58, s * 0.92);
    ctx.lineTo(s * 0.58, s * 0.12);
    ctx.stroke();

    // Correntes/colares dourados no peito
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.12);
    ctx.lineTo(s * 0.5, s * 0.32);
    ctx.lineTo(s * 0.7, s * 0.12);
    ctx.moveTo(s * 0.28, s * 0.36);
    ctx.lineTo(s * 0.5, s * 0.5);
    ctx.lineTo(s * 0.72, s * 0.36);
    ctx.stroke();

    // Estrelas/diamantes dourados no colete
    ctx.fillStyle = "#eab308";
    for (const [x, y] of [
      [0.14, 0.38],
      [0.86, 0.38],
      [0.2, 0.72],
      [0.8, 0.72],
    ] as const) {
      ctx.fillRect(s * x, s * y, s * 0.045, s * 0.045);
    }
  },

  sleeve(ctx, s) {
    // Braço azul com bracelete largo roxo e frisos dourados
    ctx.fillStyle = "#5c6d87";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#3b2040";
    ctx.fillRect(0, s * 0.2, s, s * 0.6);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, s * 0.2, s, s * 0.06);
    ctx.fillRect(0, s * 0.74, s, s * 0.06);
  },

  build(rig) {
    costume(rig, "glando", PLUM, GOLD);

    const skinMat = plastic(SKIN_BLUE);
    const plumMat = plastic(PLUM, { roughness: 0.8 });
    const goldMat = plastic(GOLD, { metalness: 0.7, roughness: 0.25 });
    const hairMat = plastic(HAIR_PURPLE, { roughness: 0.85 });
    const hairDark = plastic(0x261030, { roughness: 0.85 });
    const pantsMat = plastic(PANTS, { roughness: 0.85 });
    const hornWhite = plastic(0xe5e7eb, { roughness: 0.6 });
    const hornGrey = plastic(0x9ca3af, { roughness: 0.7 });

    // --- ORELHAS PONTUDAS + BRINCOS DOURADOS ---
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 4), skinMat);
      ear.position.set(side * 0.4, 0.38, 0);
      ear.rotation.z = -side * Math.PI * 0.46;
      rig.head.add(ear);
      // Brinco dourado
      rig.head.add(box(0.04, 0.14, 0.04, goldMat, side * 0.38, 0.2, 0.1));
      rig.head.add(box(0.06, 0.06, 0.06, goldMat, side * 0.38, 0.1, 0.1));
    }

    // --- CHIFRES BRANCOS CURVOS SEGMENTADOS ---
    for (const side of [-1, 1]) {
      const hornGroup = new THREE.Group();
      hornGroup.position.set(side * 0.28, 0.66, -0.02);
      rig.head.add(hornGroup);

      // Base mais grossa cinza/prateada
      const seg1 = box(0.18, 0.26, 0.2, hornGrey, side * 0.04, 0.12, -0.02);
      seg1.rotation.z = -side * 0.35;
      seg1.rotation.x = -0.2;
      // Meio curvado para frente/cima
      const seg2 = box(0.16, 0.26, 0.18, hornWhite, side * 0.14, 0.34, 0.04);
      seg2.rotation.z = -side * 0.55;
      seg2.rotation.x = 0.3;
      // Ponta afilada
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 4), hornWhite);
      tip.position.set(side * 0.22, 0.54, 0.1);
      tip.rotation.z = -side * 0.25;
      tip.rotation.x = 0.45;

      hornGroup.add(seg1, seg2, tip);
    }

    // --- CABELO ROXO ESCURO CACHEADO ---
    const locks = hair(rig, HAIR_PURPLE, 0.45, { curly: true });
    rig.head.add(box(0.78, 0.26, 0.78, hairMat, 0, 0.64, -0.02));
    rig.head.add(box(0.74, 0.54, 0.22, hairDark, 0, 0.34, -0.34));
    // Cachos na franja e laterais
    for (let i = -2; i <= 2; i++) {
      rig.head.add(box(0.14, 0.22 + (i % 2) * 0.08, 0.14, hairMat, i * 0.15, 0.56, 0.34));
    }
    for (const side of [-1, 1]) {
      rig.head.add(box(0.16, 0.62, 0.28, hairMat, side * 0.4, 0.22, -0.1));
      rig.head.add(box(0.14, 0.48, 0.2, hairDark, side * 0.42, -0.04, 0.08));
    }

    // --- COLETE ROXO-AMEIXA COM BORDAS DOURADAS E COLARES ---
    // Abas frontais do colete curto
    for (const side of [-1, 1]) {
      rig.body.add(box(0.28, 0.68, 0.56, plumMat, side * 0.34, 1.66, 0));
      // Borda dourada vertical e inferior
      rig.body.add(box(0.06, 0.68, 0.58, goldMat, side * 0.22, 1.66, 0));
      rig.body.add(box(0.28, 0.06, 0.58, goldMat, side * 0.34, 1.32, 0));
    }
    // Detalhe dourado nas costas
    rig.body.add(box(0.94, 0.68, 0.1, plumMat, 0, 1.66, -0.26));

    // Correntes/colares dourados no peito
    const chain1 = box(0.44, 0.06, 0.08, goldMat, 0, 1.84, 0.28);
    chain1.rotation.z = 0.22;
    const chain2 = box(0.44, 0.06, 0.08, goldMat, 0, 1.84, 0.28);
    chain2.rotation.z = -0.22;
    rig.body.add(chain1, chain2);

    const chain3 = box(0.56, 0.06, 0.08, goldMat, 0, 1.6, 0.28);
    rig.body.add(chain3);

    // Estrelas/diamantes dourados no colete
    for (const [x, y] of [
      [-0.34, 1.88],
      [0.34, 1.88],
      [-0.34, 1.46],
      [0.34, 1.46],
    ] as const) {
      rig.body.add(box(0.1, 0.1, 0.06, goldMat, x, y, 0.29));
    }

    // --- BRAÇOS AZUIS COM BRACELE TES ROXOS E DOURADOS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.54, 0.32, 0.54, plumMat, 0, -0.24, 0));
      arm.add(box(0.56, 0.07, 0.56, goldMat, 0, -0.1, 0));
      arm.add(box(0.56, 0.07, 0.56, goldMat, 0, -0.38, 0));
    }

    // --- CINTO, CALÇA E BOTAS ---
    rig.body.add(box(0.98, 0.14, 0.58, plastic(0x231620), 0, 1.06, 0));
    rig.body.add(box(0.98, 0.06, 0.6, goldMat, 0, 1.06, 0));
    // Detalhes dourados em zigue-zague nas laterais do quadril
    for (const side of [-1, 1]) {
      rig.body.add(box(0.08, 0.28, 0.08, goldMat, side * 0.42, 0.86, 0.24));
    }

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.68, 0.5, pantsMat, 0, -0.32, 0));
      // Friso dourado na barra da calça
      leg.add(box(0.52, 0.06, 0.52, goldMat, 0, -0.64, 0));
      // Bota roxa escura
      leg.add(box(0.54, 0.44, 0.56, plastic(0x261a30), 0, -0.82, 0.02));
      leg.add(box(0.56, 0.1, 0.6, plastic(0x1d1326), 0, -0.96, 0.04));
    }

    // --- ESPADA DE GELO E CRISTAL FLUTUANTE ---
    const ice = glow(0x38bdf8);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: 0xe0f7ff,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.35,
      metalness: 0.18,
      roughness: 0.2,
    });
    const hiltMat = goldMat;

    const swordPommel = box(0.12, 0.12, 0.1, hiltMat, 0, 0.02, -0.2);
    const swordHandle = box(0.09, 0.09, 0.44, plastic(0x1c1917), 0, 0.02, 0.04);
    const swordGuard = box(0.46, 0.12, 0.09, hiltMat, 0, 0.02, 0.28);
    const swordBlade = box(0.12, 0.05, 1.9, bladeMat, 0, 0.02, 1.24);
    const swordCore = box(0.05, 0.07, 1.65, ice, 0, 0.02, 1.22);
    const swordTip = box(0.08, 0.04, 0.28, ice, 0, 0.02, 2.28);

    rig.handR.add(swordPommel, swordHandle, swordGuard, swordBlade, swordCore, swordTip);

    // Cristais facetados flutuantes: ombro e costas, com brilho de gelo vivo.
    const shard = box(0.16, 0.34, 0.16, ice, -0.68, 0.55, 0);
    shard.rotation.z = 0.25;
    rig.torso.add(shard);
    const iceShards: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.16 + (i % 2) * 0.045, 0), ice);
      crystal.position.set(Math.cos((i / 5) * Math.PI * 2) * 0.48, 0.28 + (i % 3) * 0.2, Math.sin((i / 5) * Math.PI * 2) * 0.32);
      crystal.rotation.set(i * 0.7, i * 1.1, i * 0.45);
      rig.torso.add(crystal);
      iceShards.push(crystal);
    }

    // --- PARTÍCULAS DE GELO/FAÍSCAS NA MÃO ESQUERDA ---
    const sparkMat = new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 2.6,
      roughness: 0.1,
    });
    const frostSparks: THREE.Mesh[] = [];
    for (let i = 0; i < 16; i++) {
      const sMesh = box(0.06, 0.06, 0.06, sparkMat);
      rig.handL.add(sMesh);
      frostSparks.push(sMesh);
    }

    // --- FURÃO PRAGA ---
    const praga = new THREE.Group();
    praga.name = "Praga";
    praga.position.set(1.05, 0, 0.35);
    const fur = plastic(0x754526);
    const cream = plastic(0xd6b88b);
    const dark = plastic(0x241710);
    praga.add(box(0.3, 0.28, 0.8, fur, 0, 0.3, 0));
    praga.add(box(0.25, 0.1, 0.7, cream, 0, 0.2, 0.03));
    const head = new THREE.Group();
    head.position.set(0, 0.41, 0.45);
    head.add(box(0.3, 0.27, 0.28, cream), box(0.2, 0.14, 0.2, cream, 0, -0.04, 0.17));
    head.add(box(0.08, 0.07, 0.06, dark, 0, -0.02, 0.29));
    for (const side of [-1, 1]) {
      head.add(box(0.1, 0.13, 0.08, fur, side * 0.12, 0.17, -0.03));
      head.add(box(0.1, 0.08, 0.04, dark, side * 0.09, 0.04, 0.15));
      head.add(box(0.035, 0.035, 0.025, plastic(0x080808), side * 0.09, 0.04, 0.177));
      for (const z of [-0.25, 0.25]) praga.add(box(0.09, 0.19, 0.14, dark, side * 0.1, 0.095, z));
    }
    const tail = box(0.12, 0.12, 0.55, fur, 0, 0.27, -0.62);
    praga.add(head, tail);
    rig.root.add(praga);

    return (f, time) => {
      const enraged = f.vars["phase"] === 2 || f.statuses.some((s) => s.kind === "praga" || s.kind === "furia-furao" || s.kind === "overheat");

      head.rotation.y = Math.sin(time * 1.8) * 0.2;
      tail.rotation.y = Math.sin(time * 4) * 0.22;
      ice.emissiveIntensity = (enraged ? 3.8 : 2.1) + Math.sin(time * (enraged ? 12 : 5)) * 0.45;
      bladeMat.emissiveIntensity = 1.1 + Math.sin(time * 4.5) * 0.35;

      shard.position.y = 0.55 + Math.sin(time * 3.5) * 0.08;
      shard.rotation.y = time * (enraged ? 3.2 : 1.1);
      iceShards.forEach((crystal, i) => {
        const a = time * 0.8 + (i / iceShards.length) * Math.PI * 2;
        crystal.position.x = Math.cos(a) * 0.48;
        crystal.position.z = Math.sin(a) * 0.32;
        crystal.position.y = 0.28 + (i % 3) * 0.2 + Math.sin(time * 2.8 + i) * 0.09;
        crystal.rotation.x += 0.012;
        crystal.rotation.y += 0.018;
        crystal.scale.setScalar(0.88 + Math.sin(time * 5 + i) * 0.12);
      });

      // Faíscas de gelo orbitando a mão esquerda
      for (let i = 0; i < frostSparks.length; i++) {
        const sp = frostSparks[i];
        if (!sp) continue;
        const a = time * 2.4 + (i / frostSparks.length) * Math.PI * 2;
        const r = 0.32 + (i % 4) * 0.075 + (enraged ? 0.14 : 0);
        sp.position.set(Math.cos(a) * r, Math.sin(time * 3 + i) * 0.22, Math.sin(a) * r);
        sp.scale.setScalar((0.7 + Math.sin(time * 8 + i) * 0.3) * (enraged ? 1.4 : 1));
      }

      for (const m of rig.skinMats) {
        m.emissive.setRGB(enraged ? 0.12 : 0, enraged ? 0.26 : 0, enraged ? 0.45 : 0);
      }
    };
  },
};
