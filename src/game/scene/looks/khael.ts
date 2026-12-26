import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, hair } from "./helpers";

const CRIMSON = 0xdc143c;
const WINE = 0x6b0f1f;
const WINE_DARK = 0x3f0813;
const BLACK = 0x0c0c10;
const COAT = 0x131318;
const SILVER = 0xcbd5e1;

export const kahelLook: LookDef = {
  frame: "balanced",
  scale: 0.92,
  skin: 0xd9a273,
  torso: COAT,
  arms: COAT,
  legs: BLACK,
  face(ctx, s) {
    eyes(ctx, s, "#111111");
    // Sombra escura do chapéu sobre os olhos
    ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
    ctx.fillRect(0, 0, s, s * 0.48);
    // Sobrancelhas sérias e retas
    ctx.fillStyle = "#2b090f";
    ctx.fillRect(s * 0.2, s * 0.34, s * 0.2, s * 0.045);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.2, s * 0.045);
    // Expressão fechada / séria
    ctx.fillStyle = "#5c3324";
    ctx.fillRect(s * 0.37, s * 0.69, s * 0.26, s * 0.038);
  },
  chest(ctx, s) {
    // Casaco preto militar de gola alta
    ctx.fillStyle = "#131318";
    ctx.fillRect(0, 0, s, s);

    // Fechamento duplo mais escuro no centro
    ctx.fillStyle = "#0a0a0e";
    ctx.fillRect(s * 0.34, 0, s * 0.32, s);

    // Detalhe discreto prateado na gola
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.28, s * 0.02, s * 0.05, s * 0.08);
    ctx.fillRect(s * 0.67, s * 0.02, s * 0.05, s * 0.08);

    // Botões carmesim do casaco
    ctx.fillStyle = "#8f1d2c";
    for (const y of [0.22, 0.4, 0.58]) {
      ctx.fillRect(s * 0.27, s * y, s * 0.065, s * 0.065);
    }

    // Faixa diagonal carmesim com borda escura
    ctx.strokeStyle = "#3f0813";
    ctx.lineWidth = s * 0.17;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, 0);
    ctx.lineTo(s * 0.9, s);
    ctx.stroke();
    ctx.strokeStyle = "#6b0f1f";
    ctx.lineWidth = s * 0.11;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, 0);
    ctx.lineTo(s * 0.9, s);
    ctx.stroke();

    // Corrente prateada fina sobre a faixa
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.moveTo(s * 0.22, s * 0.08);
    ctx.lineTo(s * 0.78, s * 0.74);
    ctx.stroke();
  },
  build(rig) {
    costume(rig, "kahel", COAT, SILVER);
    const locks = hair(rig, CRIMSON, 0.78);
    belt(rig, SILVER);
    boots(rig, BLACK);

    const coat = plastic(COAT);
    const black = plastic(BLACK);
    const wine = plastic(WINE, { side: THREE.DoubleSide });
    const wineDark = plastic(WINE_DARK, { side: THREE.DoubleSide });
    const silver = plastic(SILVER, { metalness: 0.75, roughness: 0.25 });
    const bone = plastic(0xe5e0d5);
    const dark = plastic(0x141013);

    // Gola alta preta com friso prateado
    rig.body.add(box(0.86, 0.2, 0.5, black, 0, 2.21, -0.02));
    rig.body.add(box(0.88, 0.04, 0.52, silver, 0, 2.29, -0.02));

    // Braçadeiras de couro preto e punhos com botões prateados
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.49, 0.18, 0.49, black, 0, -0.58, 0));
      arm.add(box(0.5, 0.04, 0.5, silver, 0, -0.68, 0));
      arm.add(box(0.46, 0.1, 0.46, black, 0, -0.82, 0));
    }

    // Faixa diagonal 3D carmesim + corrente e broche prateados
    const sash = box(0.17, 1.4, 0.05, wine, 0, 1.68, 0.255);
    sash.rotation.z = -0.62;
    const chain = box(0.035, 1.15, 0.03, silver, -0.05, 1.64, 0.285);
    chain.rotation.z = -0.62;
    const clasp = box(0.14, 0.14, 0.06, silver, -0.34, 2.08, 0.27);
    clasp.rotation.z = Math.PI / 4;
    rig.body.add(sash, chain, clasp);

    // Abas assimétricas do casaco preto na cintura
    rig.body.add(box(0.28, 0.72, 0.06, black, -0.44, 0.88, 0.02));
    rig.body.add(box(0.28, 0.62, 0.06, black, 0.44, 0.92, -0.08));

    // Capa vermelho-escura jogada nas costas (lado esquerdo)
    const cape = box(0.92, 1.82, 0.06, wineDark, -0.14, 1.28, -0.34);
    cape.add(box(0.88, 1.76, 0.03, wine, 0, 0, -0.035));
    rig.body.add(cape);

    // Chapéu preto grande e inclinado para baixo cobrindo os olhos
    const hat = new THREE.Group();
    hat.position.set(0, 0.36, 0.04);
    hat.add(
      box(1.16, 0.06, 1.12, black, 0, 0, 0), // aba larga preta
      box(0.58, 0.07, 0.56, wine, 0, 0.055, 0), // faixa vinho discreta
      box(0.56, 0.32, 0.54, black, 0, 0.22, -0.02), // copa alta preta
      box(0.48, 0.035, 0.46, silver, 0, 0.385, -0.02), // friso prateado no topo
    );
    hat.rotation.x = 0.14; // inclina a aba frontal sobre os olhos
    rig.head.add(hat);

    // Bengala preta com caveira prateada/osso na mão direita
    const cane = new THREE.Group();
    cane.add(
      box(0.065, 0.065, 1.85, black, 0, 0, 0.88), // haste preta
      box(0.085, 0.085, 0.14, silver, 0, 0, 1.8), // ponteira prateada
      box(0.11, 0.11, 0.08, silver, 0, 0, 0.06), // colar sob a caveira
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

    // Começa na vertical (apoiada no chão)
    cane.rotation.x = Math.PI / 2;
    cane.position.set(0, 0, 0.15);
    rig.handR.add(cane);

    // Prancha de surf escura/prateada (aparece só na esquiva "surf")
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
      locks.rotation.z = Math.sin(time * 2.2) * 0.025;
      cape.rotation.x = 0.08 + f.speedNow * 0.035;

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
