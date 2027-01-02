import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

/** Bruce — skin "Soldado de Aurin": traje tático preto com luzes azuis. */
export const bruceAurinLook: LookDef = {
  scale: 1.08, frame: "strong", skin: 0xc99a7c, torso: 0x14141b, arms: 0x14141b, legs: 0x101016,
  face(ctx, s) {
    const r = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c; ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    for (const [x, inner] of [[0.18, 0.33], [0.6, 0.6]] as const) {
      r("#2a1a12", x, 0.34, 0.22, 0.055); r("#2a1a12", inner, 0.375, 0.07, 0.03);
      r("#e9e2da", x + 0.02, 0.43, 0.18, 0.075); r("#5f7a78", x + 0.07, 0.43, 0.08, 0.075);
    }
    r("#a87a60", 0.47, 0.5, 0.07, 0.13);
    for (let i = 0; i < 70; i++) r("rgba(45,28,20,0.55)", 0.14 + ((i * 37) % 71) / 100, 0.66 + ((i * 23) % 31) / 100, 0.025, 0.025);
    r("#3a2418", 0.34, 0.68, 0.32, 0.05); r("#7d4a3e", 0.38, 0.75, 0.24, 0.035); r("#3a2418", 0.4, 0.83, 0.2, 0.14);
  },
  build(rig) {
    const black = plastic(0x14141b), cloth = plastic(0x1d1d27), pouch = plastic(0x24242f);
    const plate = plastic(0x4a4d58, { metalness: 0.75 }), dark = plastic(0x2c2e38, { metalness: 0.65 });
    const steel = plastic(0x8b909c, { metalness: 0.85 }), cuff = plastic(0x77737a), skin = plastic(0xc99a7c);
    const sole = plastic(0x07070a), hair = plastic(0x3b2317), hairL = plastic(0x55341f);
    const blueM = new THREE.MeshBasicMaterial({ color: 0x56ccff });
    const add = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const b = box(w, h, d, m, x, y, z); p.add(b); return b;
    };
    const group = (p: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g;
    };
    const lights: THREE.Mesh[] = [];
    const light = (p: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number) => lights.push(add(p, w, h, d, blueM, x, y, z));
    const bag = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number) => {
      add(p, w, h, 0.11, pouch, x, y, z); add(p, w + 0.015, h * 0.3, 0.125, cloth, x, y + h * 0.38, z);
      add(p, 0.03, 0.06, 0.02, steel, x, y + h * 0.2, z + 0.068);
    };

    // Cabelo curto e bagunçado.
    add(rig.head, 0.54, 0.1, 0.52, hair, 0, 0.56, -0.02);
    add(rig.head, 0.52, 0.36, 0.09, hair, 0, 0.37, -0.28);
    for (const side of [-1, 1]) add(rig.head, 0.05, 0.19, 0.38, hair, side * 0.275, 0.44, -0.07);
    for (let i = 0; i < 18; i++) {
      const x = ((i % 6) - 2.5) * 0.09, z = 0.18 - Math.floor(i / 6) * 0.17;
      const tuft = add(rig.head, 0.1, 0.09 + (i % 3) * 0.035, 0.14, i % 4 ? hair : hairL, x, 0.63 + (i % 2) * 0.02, z);
      tuft.rotation.set(-0.3 + (i % 3) * 0.2, 0, -0.25 + (i % 5) * 0.14);
    }
    add(rig.head, 0.07, 0.13, 0.06, hair, 0.2, 0.52, 0.26).rotation.z = 0.35;
    add(rig.head, 0.035, 0.035, 0.035, steel, -0.295, 0.22, 0);

    // Gola alta, colete e placas peitorais.
    add(rig.body, 0.3, 0.14, 0.32, cloth, 0, 2.42, 0);
    for (const side of [-1, 1]) {
      add(rig.body, 0.07, 0.24, 0.3, black, side * 0.24, 2.46, 0.02).rotation.z = -side * 0.3;
      add(rig.body, 0.03, 0.22, 0.2, plate, side * 0.28, 2.47, 0.09).rotation.z = -side * 0.3;
      add(rig.body, 0.11, 0.84, 0.06, cloth, side * 0.29, 2.0, 0.29).rotation.z = side * 0.1;
      add(rig.body, 0.13, 0.05, 0.075, steel, side * 0.29, 2.17, 0.3);
    }
    add(rig.body, 0.46, 0.2, 0.08, plate, 0, 2.14, 0.3);
    add(rig.body, 0.34, 0.12, 0.08, plate, 0, 1.99, 0.3);
    add(rig.body, 0.26, 0.025, 0.085, dark, 0, 2.06, 0.305);
    add(rig.body, 0.1, 0.24, 0.05, dark, -0.31, 2.02, 0.34);
    light(rig.body, 0.032, 0.17, 0.02, -0.31, 2.02, 0.37);
    add(rig.body, 0.76, 0.34, 0.58, black, 0, 1.73, 0);
    for (const [x, w] of [[-0.3, 0.14], [-0.14, 0.16], [0.07, 0.23], [0.29, 0.15]] as const) bag(rig.body, x, 1.72, 0.33, w, 0.25);

    const pad = group(rig.armR, -0.03, 0.03, 0); pad.rotation.z = 0.25;
    add(pad, 0.34, 0.16, 0.48, plate, 0, 0.05, 0);
    add(pad, 0.31, 0.1, 0.52, dark, -0.04, -0.08, 0);
    add(pad, 0.27, 0.09, 0.46, plate, -0.07, -0.18, 0);
    light(pad, 0.1, 0.028, 0.012, 0.02, 0.09, 0.25);
    light(pad, 0.012, 0.11, 0.03, -0.212, -0.08, 0.08);
    add(rig.armL, 0.39, 0.16, 0.46, dark, 0.01, 0.02, 0);
    for (const side of [-1, 1]) {
      light(rig.body, 0.17, 0.035, 0.018, side * 0.075, 2.14, 0.35);
      const strip = lights[lights.length - 1];
      if (strip) strip.rotation.z = side * 0.38;
    }

    // Cinto, bolsas e coldres.
    add(rig.body, 0.92, 0.12, 0.56, cloth, 0, 1.27, 0);
    add(rig.body, 0.15, 0.11, 0.04, steel, 0.06, 1.27, 0.3);
    add(rig.body, 0.08, 0.06, 0.045, sole, 0.06, 1.27, 0.302);
    for (const x of [-0.34, -0.16, 0.34]) bag(rig.body, x, 1.21, 0.32, 0.15, 0.23);

    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!, len = Math.abs(hand.position.y) || 0.95, right = hand === rig.handR;
      add(arm, 0.42, len * 0.42, 0.42, black, 0, -len * 0.21, 0);
      add(arm, 0.44, 0.05, 0.44, pouch, 0, -len * 0.24, 0);
      add(arm, 0.45, 0.13, 0.45, cuff, 0, -len * 0.47, 0);
      add(arm, 0.37, len * 0.18, 0.37, skin, 0, -len * 0.62, 0);
      add(arm, 0.41, len * 0.26, 0.41, dark, 0, -len * 0.82, 0);
      for (const y of [0.73, 0.92]) add(arm, 0.43, 0.035, 0.43, pouch, 0, -len * y, 0);
      if (right) light(arm, 0.04, len * 0.17, 0.015, -0.05, -len * 0.82, 0.215);
      add(hand, 0.27, 0.2, 0.29, black);
      add(hand, 0.16, 0.1, 0.03, plate, 0, 0.02, 0.16);
      for (let i = 0; i < 4; i++) add(hand, 0.052, 0.07, 0.08, skin, -0.093 + i * 0.062, -0.12, 0.08);
    }

    const legs = rig.body.children.filter((child) => child instanceof THREE.Group && Math.abs(child.position.y - 1.12) < 0.05);
    for (const leg of legs) {
      const side = Math.sign(leg.position.x) || 1;
      add(leg, 0.41, 0.56, 0.43, black, 0, -0.29, 0);
      add(leg, 0.38, 0.3, 0.4, black, 0, -0.7, 0);
      for (const y of [-0.2, -0.4]) add(leg, 0.43, 0.055, 0.45, pouch, 0, y, 0);
      add(leg, 0.08, 0.08, 0.02, steel, 0, -0.2, 0.232);
      add(leg, 0.12, 0.36, 0.25, pouch, side * 0.23, -0.3, 0);
      add(leg, 0.13, 0.08, 0.27, cloth, side * 0.235, -0.15, 0);
      add(leg, 0.26, 0.24, 0.08, dark, 0, -0.58, 0.23);
      add(leg, 0.18, 0.32, 0.06, plate, 0, -0.58, 0.265);
      add(leg, 0.4, 0.05, 0.42, pouch, 0, -0.58, 0);
      if (side < 0) bag(leg, -0.13, -0.73, 0.22, 0.12, 0.18);
      add(leg, 0.43, 0.09, 0.45, cloth, 0, -0.8, 0);
      add(leg, 0.4, 0.24, 0.43, sole, 0, -0.94, 0);
      add(leg, 0.43, 0.04, 0.46, pouch, 0, -0.88, 0);
      add(leg, 0.42, 0.12, 0.56, sole, 0, -1.05, 0.07);
      for (let i = 0; i < 3; i++) add(leg, 0.16, 0.018, 0.015, steel, 0, -0.88 - i * 0.055, 0.222);
    }

    return (f, time) => {
      rig.root.visible = !f.dead;
      const pulse = 0.85 + Math.sin(time * 3) * 0.15;
      blueM.color.setHex(0x56ccff).multiplyScalar(pulse);
      lights.forEach((mesh) => mesh.scale.set(1, 0.95 + pulse * 0.05, 1));
    };
  },
};
