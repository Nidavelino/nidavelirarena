import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, eyes, hair, boots, belt, glow } from "./helpers";

/** Wanheada, a Capeituda: demônio feminina de pele vermelha, chifres curvos, asas, vestido preto com fenda, espada fina e pistola. */
export const wanheadaLook: LookDef = {
  frame: "balanced",
  scale: 0.98,
  skin: 0xb5452d, // Vermelho terroso da pele
  torso: 0x1b181c, // Vestido preto
  arms: 0xb5452d,
  legs: 0xb5452d, // Pernas expostas na fenda
  face(ctx, s) {
    ctx.fillStyle = "#b5452d";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas escuras e expressão confiante
    ctx.fillStyle = "#3a120c";
    ctx.fillRect(s * 0.16, s * 0.35, s * 0.22, s * 0.045);
    ctx.fillRect(s * 0.62, s * 0.35, s * 0.22, s * 0.045);

    // Olhos brilhantes laranja/amarelo
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#2b0c06";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.11);
      ctx.fillStyle = "#ff9d1c";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.08);
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(s * (x - 0.04), s * 0.44, s * 0.08, s * 0.05);
      ctx.fillStyle = "#2b0c06";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.07);
    }

    // Nariz sutil e lábios cheios
    ctx.fillStyle = "#8c2e1c";
    ctx.fillRect(s * 0.47, s * 0.53, s * 0.06, s * 0.1);
    ctx.fillStyle = "#631c16";
    ctx.fillRect(s * 0.36, s * 0.7, s * 0.28, s * 0.05);
    ctx.fillRect(s * 0.42, s * 0.75, s * 0.16, s * 0.04);

    // Diadema dourado com gema na testa
    ctx.fillStyle = "#f0c24b";
    ctx.fillRect(s * 0.22, s * 0.18, s * 0.56, s * 0.055);
    ctx.fillRect(s * 0.4, s * 0.05, s * 0.2, s * 0.18);
    ctx.fillStyle = "#ff5a1f";
    ctx.fillRect(s * 0.46, s * 0.12, s * 0.08, s * 0.08);
    ctx.fillStyle = "#ffe680";
    ctx.fillRect(s * 0.48, s * 0.14, s * 0.04, s * 0.04);
  },
  chest(ctx, s) {
    // Pele do colo e decote
    ctx.fillStyle = "#b5452d";
    ctx.fillRect(0, 0, s, s);
    // Alças/tecido preto do vestido
    ctx.fillStyle = "#1b181c";
    ctx.fillRect(0, s * 0.65, s, s * 0.35);
    ctx.fillRect(0, 0, s * 0.18, s * 0.75);
    ctx.fillRect(s * 0.82, 0, s * 0.18, s * 0.75);
    // Colar dourado em camadas
    ctx.strokeStyle = "#f0c24b";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(s * 0.16, s * 0.08);
    ctx.lineTo(s * 0.5, s * 0.4);
    ctx.lineTo(s * 0.84, s * 0.08);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.24, s * 0.08);
    ctx.lineTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.76, s * 0.08);
    ctx.stroke();
    // Gema central do colar
    ctx.fillStyle = "#ff5a1f";
    ctx.fillRect(s * 0.45, s * 0.36, s * 0.1, s * 0.1);
  },
  sleeve(ctx, s) {
    // Pele vermelha com tatuagens tribais/runas mais escuras
    ctx.fillStyle = "#b5452d";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#7d2418";
    ctx.lineWidth = s * 0.04;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(s * (0.1 + i * 0.22), s * 0.1);
      ctx.lineTo(s * (0.22 + i * 0.22), s * 0.5);
      ctx.lineTo(s * (0.1 + i * 0.22), s * 0.9);
      ctx.stroke();
    }
  },
  build(rig) {
    costume(rig, "wanheada", 0x1b181c, 0xd4a54a);

    const skinMat = plastic(0xb5452d);
    const darkCloth = plastic(0x18151a, { roughness: 0.85 });
    const goldMat = plastic(0xe6b94c, { metalness: 0.75, roughness: 0.25 });
    const hornMat = plastic(0x8f2424, { roughness: 0.7 });
    const hairMat = plastic(0x5c1d16);

    // --- SEIOS FARTOS (Mantidos em destaque) ---
    const chestMat = plastic(0x18151a); // Preto do vestido
    const bustL = box(0.42, 0.38, 0.3, chestMat, -0.22, 1.82, 0.28);
    const bustR = box(0.42, 0.38, 0.3, chestMat, 0.22, 1.82, 0.28);
    bustL.rotation.x = 0.14;
    bustR.rotation.x = 0.14;
    rig.body.add(bustL, bustR);
    // Pele do colo/decote entre os seios
    rig.body.add(box(0.28, 0.22, 0.16, skinMat, 0, 1.96, 0.24));

    // --- ROSTO: ORELHAS PONTUDAS E DIADEMA ---
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.32, 4), skinMat);
      ear.position.set(side * 0.42, 0.38, 0);
      ear.rotation.z = -side * Math.PI * 0.45;
      rig.head.add(ear);

      // Brincos dourados com gema laranja
      rig.head.add(box(0.05, 0.18, 0.05, goldMat, side * 0.38, 0.22, 0.16));
      rig.head.add(box(0.07, 0.07, 0.07, glow(0xff5a1f), side * 0.38, 0.1, 0.16));
    }
    // Diadema na testa
    rig.head.add(box(0.68, 0.08, 0.62, goldMat, 0, 0.6, 0.04));
    rig.head.add(box(0.14, 0.14, 0.08, goldMat, 0, 0.58, 0.35));
    rig.head.add(box(0.08, 0.08, 0.09, glow(0xff5518), 0, 0.58, 0.37));

    // --- CHIFRES DE CARNEIRO CURVOS E SEGMENTADOS ---
    for (const side of [-1, 1]) {
      const hornGroup = new THREE.Group();
      hornGroup.position.set(side * 0.28, 0.72, -0.04);
      rig.head.add(hornGroup);

      let parent: THREE.Object3D = hornGroup;
      for (let i = 0; i < 7; i++) {
        const seg = new THREE.Group();
        seg.position.set(side * (i === 0 ? 0.08 : 0.12), i < 4 ? 0.08 : -0.04, 0);
        seg.rotation.z = side * (0.25 - i * 0.16); // Curva para cima e depois desce
        seg.rotation.x = 0.08;
        const size = 0.2 - i * 0.016;
        const piece = box(size, 0.14, size, hornMat, 0, 0, 0);
        seg.add(piece);
        parent.add(seg);
        parent = seg;
      }
    }

    // --- CABELO LONGO, VOLUMOSO E ONDULADO ---
    const locks = hair(rig, 0x5c1d16, 2.2, { curly: true });
    // Volume extra de cabelo nas costas e laterais
    rig.head.add(box(0.78, 0.22, 0.78, hairMat, 0, 0.65, -0.04));
    rig.head.add(box(0.8, 0.85, 0.24, hairMat, 0, 0.15, -0.36));
    for (const side of [-1, 1]) {
      rig.head.add(box(0.18, 0.95, 0.3, hairMat, side * 0.44, 0.05, -0.18));
      // Mechas vermelho-alaranjadas nas pontas
      rig.head.add(box(0.16, 0.45, 0.26, plastic(0xb8321c), side * 0.46, -0.42, -0.16));
    }

    // --- VESTIDO PRETO LONGO COM FENDA LATERAL ---
    rig.body.add(box(0.92, 0.75, 0.52, darkCloth, 0, 1.35, 0)); // Tórax/quadril
    // Cinto largo dourado trabalhado
    rig.body.add(box(0.98, 0.22, 0.58, goldMat, 0, 1.06, 0));
    for (let i = -2; i <= 2; i++) {
      rig.body.add(box(0.12, 0.12, 0.6, plastic(0xb38226, { metalness: 0.7 }), i * 0.17, 1.06, 0));
    }

    // Saia longa até os tornozelos com fenda na perna esquerda
    rig.body.add(box(0.48, 0.92, 0.54, darkCloth, -0.22, 0.48, 0)); // Lado direito fechado
    rig.body.add(box(0.32, 0.65, 0.54, darkCloth, 0.28, 0.62, 0)); // Parte de cima da fenda
    rig.body.add(box(0.26, 0.85, 0.3, darkCloth, 0.3, 0.28, -0.16)); // Capa/faixa de trás

    // --- BRAÇOS COM TATUAGENS E BRAÇADEIRAS DOURADAS ---
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      // Braceletes dourados largos no pulso e parte superior do braço
      arm.add(box(0.49, 0.16, 0.49, goldMat, 0, -0.06, 0));
      arm.add(box(0.49, 0.14, 0.49, goldMat, 0, -0.58, 0));
    }

    // --- PERNAS E PÉS DESCALÇOS COM TIRAS PRETAS ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.46, 0.72, 0.46, skinMat, 0, -0.38, 0));
      // Tiras pretas no tornozelo e pé
      leg.add(box(0.49, 0.08, 0.49, darkCloth, 0, -0.76, 0));
      leg.add(box(0.49, 0.06, 0.56, darkCloth, 0, -0.98, 0.04));
    }

    // --- ASAS DE DEMÔNIO VERMELHAS E ESCURAS ---
    const wingMembrane = plastic(0x8f2924, { side: THREE.DoubleSide, roughness: 0.8 });
    const wingBone = plastic(0x261414, { roughness: 0.7 });
    const wings: THREE.Group[] = [];

    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.26, 1.92, -0.32);

      // Estrutura óssea da asa
      const mainBone = box(0.85, 0.1, 0.1, wingBone, side * 0.42, 0.16, 0);
      mainBone.rotation.z = side * 0.35;
      wing.add(mainBone);

      // Membrana principal em 3 segmentos
      for (let i = 0; i < 3; i++) {
        const finger = box(0.75 - i * 0.16, 0.08, 0.08, wingBone, side * (0.42 - i * 0.08), 0.08 - i * 0.28, 0.02);
        finger.rotation.z = side * (0.32 - i * 0.28);
        wing.add(finger);

        const membrane = box(0.68 - i * 0.14, 0.32, 0.04, wingMembrane, side * (0.38 - i * 0.08), -0.02 - i * 0.28, 0);
        membrane.rotation.z = side * (0.28 - i * 0.25);
        wing.add(membrane);

        // Garras/pontas escuras na borda inferior da asa
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), wingBone);
        claw.position.set(side * (0.66 - i * 0.14), -0.18 - i * 0.28, 0);
        claw.rotation.z = Math.PI;
        wing.add(claw);
      }

      rig.body.add(wing);
      wings.push(wing);
    }

    // --- ARMAS: ESPADA FINA E PISTOLA ---
    const sword = new THREE.Group();
    const steel = plastic(0xd9dde4, { metalness: 0.8 });
    sword.add(box(0.08, 0.08, 0.3, plastic(0x2b1c16), 0, 0, 0.06));
    sword.add(box(0.28, 0.28, 0.06, goldMat, 0, 0, 0.24));
    sword.add(box(0.05, 0.09, 1.5, steel, 0, 0, 1.02));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 4), steel);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 1.95;
    sword.add(tip);

    const heat = glow(0xff652d);
    sword.add(box(0.025, 0.1, 1.4, heat, 0, 0, 1.02));
    rig.handR.add(sword);

    const pistol = new THREE.Group();
    const iron = plastic(0x2b2d33, { metalness: 0.7 });
    pistol.add(box(0.1, 0.16, 0.5, iron, 0, 0.02, 0.3));
    pistol.add(box(0.09, 0.24, 0.12, plastic(0x4a2a1c), 0, -0.1, 0.08));
    pistol.add(box(0.06, 0.06, 0.04, heat, 0, 0.03, 0.56));
    rig.handL.add(aimed(pistol));

    // --- CAUDA SEGMENTADA ---
    const tail = new THREE.Group();
    tail.position.set(0, 1.0, -0.26);
    for (let i = 0; i < 5; i++) {
      tail.add(box(0.16 - i * 0.02, 0.16 - i * 0.02, 0.34, plastic(0x9c2b2b), 0, -i * 0.1, -i * 0.28));
    }
    rig.body.add(tail);

    return (f, time) => {
      const fly = f.statuses.some((s) => s.kind === "voo");
      pistol.visible = f.anim.name === "shoot";
      heat.emissiveIntensity = (fly ? 2.8 : 1.2) + Math.sin(time * 9) * 0.3;
      locks.rotation.x = Math.min(0.5, f.speedNow * 0.05);
      tail.rotation.y = Math.sin(time * 2) * 0.2;

      for (let i = 0; i < wings.length; i++) {
        const w = wings[i];
        if (!w) continue;
        const side = i === 0 ? -1 : 1;
        const open = fly ? 1.55 + Math.sin(time * 14) * 0.35 : 0.85 + Math.sin(time * 1.6) * 0.05;
        w.scale.setScalar(open);
        w.rotation.y = side * (fly ? -0.2 + Math.sin(time * 14) * 0.5 : 0.45);
      }
    };
  },
};
