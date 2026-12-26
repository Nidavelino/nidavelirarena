import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, hair } from "./helpers";

const CRIMSON = 0xdc143c;
const WINE = 0x5c1122;
const WINE_DARK = 0x3b0a15;
const GOLD = 0xd4af37;

export const kahelLook: LookDef = {
  frame: "balanced",
  scale: 0.92,
  skin: 0xd9a273,
  torso: WINE,
  arms: WINE,
  legs: 0x111116,
  face(ctx, s) {
    eyes(ctx, s, "#111111");
    // Sobrancelhas sérias e retas
    ctx.fillStyle = "#4a0e19";
    ctx.fillRect(s * 0.2, s * 0.34, s * 0.2, s * 0.045);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.2, s * 0.045);
    // Expressão fechada / séria
    ctx.fillStyle = "#5c3324";
    ctx.fillRect(s * 0.37, s * 0.69, s * 0.26, s * 0.038);
  },
  chest(ctx, s) {
    // Terno vermelho vinho aberto sobre camisa preta
    ctx.fillStyle = "#5c1122";
    ctx.fillRect(0, 0, s, s);

    // Camisa preta em V no centro
    ctx.fillStyle = "#0e0e12";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.66, 0);
    ctx.lineTo(s * 0.56, s * 0.72);
    ctx.lineTo(s * 0.44, s * 0.72);
    ctx.closePath();
    ctx.fill();

    // Lapelas com friso dourado
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.44, s * 0.72);
    ctx.lineTo(s * 0.5, s * 0.98);
    ctx.lineTo(s * 0.56, s * 0.72);
    ctx.lineTo(s * 0.66, 0);
    ctx.stroke();

    // Botões dourados do terno
    ctx.fillStyle = "#d4af37";
    for (const y of [0.22, 0.42, 0.62, 0.8]) {
      ctx.fillRect(s * 0.28, s * y, s * 0.065, s * 0.065);
      ctx.fillRect(s * 0.655, s * y, s * 0.065, s * 0.065);
    }

    // Faixa diagonal vermelha vinho com borda dourada
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.16;
    ctx.beginPath();
    ctx.moveTo(s * 0.12, 0);
    ctx.lineTo(s * 0.88, s);
    ctx.stroke();
    ctx.strokeStyle = "#7a1428";
    ctx.lineWidth = s * 0.1;
    ctx.beginPath();
    ctx.moveTo(s * 0.12, 0);
    ctx.lineTo(s * 0.88, s);
    ctx.stroke();
  },
  build(rig) {
    costume(rig, "kahel", WINE, GOLD);
    const locks = hair(rig, CRIMSON, 0.52);
    belt(rig, GOLD);
    boots(rig, 0x0b0b0e);

    const wine = plastic(WINE);
    const wineDark = plastic(WINE_DARK, { side: THREE.DoubleSide });
    const black = plastic(0x0e0e12);
    const gold = plastic(GOLD, { metalness: 0.65, roughness: 0.25 });
    const bone = plastic(0xf1ead6);
    const dark = plastic(0x141013);

    // Gola alta e detalhes dourados nos ombros e punhos
    rig.body.add(box(0.84, 0.16, 0.48, wine, 0, 2.2, -0.02));
    rig.body.add(box(0.86, 0.05, 0.5, gold, 0, 2.26, -0.02));
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.52, 0.1, 0.52, gold, 0, 0.08, 0));
      arm.add(box(0.46, 0.08, 0.46, black, 0, -0.78, 0));
      arm.add(box(0.48, 0.04, 0.48, gold, 0, -0.72, 0));
    }

    // Faixa diagonal 3D (ombro esquerdo -> cintura direita)
    const sashGold = box(0.21, 1.38, 0.04, gold, 0, 1.68, 0.25);
    sashGold.rotation.z = -0.62;
    const sash = box(0.15, 1.36, 0.05, wineDark, 0, 1.68, 0.255);
    sash.rotation.z = -0.62;
    rig.body.add(sashGold, sash);

    // Capa vermelho vinho nas costas com borda dourada
    const cape = box(0.98, 1.68, 0.06, wineDark, 0, 1.35, -0.34);
    cape.add(box(1.0, 0.07, 0.07, gold, 0, -0.82, 0));
    rig.body.add(cape);

    // Chapéu vermelho vinho elegante com faixa dourada
    const hat = new THREE.Group();
    hat.position.set(0, 0.62, 0.01);
    hat.add(
      box(0.86, 0.06, 0.84, wineDark, 0, 0, 0), // aba
      box(0.54, 0.08, 0.52, gold, 0, 0.06, 0), // faixa dourada
      box(0.52, 0.28, 0.5, wine, 0, 0.2, -0.02), // copa
      box(0.44, 0.05, 0.42, gold, 0, 0.35, -0.02), // friso do topo
    );
    hat.rotation.x = -0.08;
    rig.head.add(hat);

    // Bengala preta/dourada com caveira detalhada na mão direita
    const cane = new THREE.Group();
    cane.add(
      box(0.065, 0.065, 1.85, black, 0, 0, 0.88), // haste
      box(0.085, 0.085, 0.14, gold, 0, 0, 1.8), // ponteira dourada
      box(0.11, 0.11, 0.08, gold, 0, 0, 0.06), // colar dourado sob a caveira
    );

    // Caveira no topo da bengala (onde a mão segura)
    const skull = new THREE.Group();
    skull.position.set(0, 0, -0.1);
    skull.add(
      box(0.24, 0.22, 0.22, bone, 0, 0.02, 0), // crânio
      box(0.18, 0.1, 0.14, bone, 0, -0.1, 0.04), // mandíbula
      box(0.06, 0.06, 0.03, dark, -0.055, 0.03, 0.115), // olho esquerdo
      box(0.06, 0.06, 0.03, dark, 0.055, 0.03, 0.115), // olho direito
      box(0.04, 0.05, 0.03, dark, 0, -0.03, 0.115), // nariz
      box(0.03, 0.04, 0.03, gold, -0.04, -0.11, 0.11), // dente dourado
      box(0.03, 0.04, 0.03, gold, 0.04, -0.11, 0.11), // dente dourado
    );
    cane.add(skull);

    // Começa na vertical (apoiada no chão)
    cane.rotation.x = Math.PI / 2;
    cane.position.set(0, 0, 0.15);
    rig.handR.add(cane);

    // Prancha de surf escura/dourada (aparece só no bloqueio "surf")
    const board = new THREE.Group();
    const darkBoard = plastic(0x18181b);
    board.add(box(0.8, 0.12, 2.3, darkBoard));
    board.add(box(0.12, 0.14, 2.4, gold, 0, 0.03, 0));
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
}; /** Block-style polar bear, using the same rig as the other allied creatures. */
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
