import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, hair } from "./helpers";

const CRIMSON = 0xdc143c;

export const kahelLook: LookDef = {
  frame: "balanced",
  scale: 0.92,
  skin: 0xd9a273,
  torso: 0x111116,
  arms: 0x111116,
  legs: 0x0f0f14,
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
    // Casaco preto de ditador com botões prateados
    ctx.fillStyle = "#111116";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.47, 0, s * 0.06, s);
    for (const y of [0.2, 0.38, 0.56, 0.74]) {
      ctx.fillRect(s * 0.36, s * y, s * 0.06, s * 0.06);
      ctx.fillRect(s * 0.58, s * y, s * 0.06, s * 0.06);
    }
    // Faixa vermelha diagonal do ombro esquerdo até a cintura direita
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = s * 0.14;
    ctx.beginPath();
    ctx.moveTo(s * 0.12, 0);
    ctx.lineTo(s * 0.88, s);
    ctx.stroke();
  },
  build(rig) {
    costume(rig, "kahel", 0x111116, 0xcbd5e1);
    const locks = hair(rig, CRIMSON, 0.6);
    belt(rig, 0x94a3b8);
    boots(rig, 0x0b0b0e);

    const black = plastic(0x111116);
    const silver = plastic(0xcbd5e1, { metalness: 0.7, roughness: 0.25 });
    const red = plastic(0xb91c1c, { side: THREE.DoubleSide });

    // Gola alta e pequenos detalhes prateados nos ombros
    rig.body.add(box(0.82, 0.16, 0.48, black, 0, 2.2, -0.02));
    rig.body.add(box(0.84, 0.05, 0.5, silver, 0, 2.26, -0.02));
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.5, 0.08, 0.5, silver, 0, 0.08, 0));
      arm.add(box(0.46, 0.06, 0.46, silver, 0, -0.78, 0));
    }

    // Faixa vermelha 3D diagonal (ombro esquerdo -> cintura direita)
    const sash = box(0.18, 1.38, 0.05, red, 0, 1.68, 0.255);
    sash.rotation.z = -0.62;
    rig.body.add(sash);

    // Capa vermelha nas costas
    const cape = box(0.96, 1.65, 0.06, red, 0, 1.36, -0.34);
    rig.body.add(cape);

    // Bengala na mão direita (preta com cabo e ponteira prateados)
    const cane = new THREE.Group();
    cane.add(
      box(0.07, 0.07, 1.85, black, 0, 0, 0.72),
      box(0.085, 0.085, 0.14, silver, 0, 0, 1.66), // ponteira
      box(0.09, 0.09, 0.22, silver, 0, 0, -0.18), // cabo
      box(0.24, 0.09, 0.09, silver, -0.08, 0, -0.26), // gancho do cabo
    );
    rig.handR.add(cane);

    // Prancha de surf escura/prateada (aparece só no bloqueio "surf")
    const board = new THREE.Group();
    const darkBoard = plastic(0x18181b);
    board.add(box(0.8, 0.12, 2.3, darkBoard));
    board.add(box(0.12, 0.14, 2.4, silver, 0, 0.03, 0));
    const tip = box(0.55, 0.12, 0.4, darkBoard, 0, 0.08, 1.3);
    tip.rotation.x = -0.3;
    board.add(tip);
    rig.root.add(board);

    return (f, time) => {
      const surf = f.anim.name === "surf";
      board.visible = surf;
      board.position.set(0, 0.08, 0);
      locks.rotation.z = Math.sin(time * 2.2) * 0.025;
      cape.rotation.x = 0.08 + f.speedNow * 0.035;
    };
  },
};


/** Block-style polar bear, using the same rig as the other allied creatures. */
export const ursoPolarLook: LookDef = {
  frame: "strong", scale: 0.95,
  skin: 0xe2e8f0, torso: 0xe2e8f0, arms: 0xe2e8f0, legs: 0xe2e8f0,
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
    for (const x of [-0.32, 0.32]) for (const z of [-0.58, 0.58]) {
      const leg = new THREE.Group();
      leg.position.set(x, 0.8, z);
      leg.add(box(0.28, 0.65, 0.3, fur, 0, -0.32, 0), box(0.3, 0.16, 0.42, fur, 0, -0.66, 0.06));
      animal.add(leg);
      paws.push(leg);
    }
    animal.add(box(0.22, 0.22, 0.22, fur, 0, 1, -0.88));
    return (f, time) => {
      paws.forEach((leg, i) => { leg.rotation.x = Math.sin(time * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * Math.min(0.6, f.speedNow / 10); });
      head.rotation.x = f.anim.name === "slash" ? -0.25 : Math.sin(time * 2) * 0.03;
    };
  },
};
