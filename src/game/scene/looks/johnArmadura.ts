import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

/** 0 gelo, 1 fogo, 2 água, 3 eletricidade */
const CORES_ELEMENTO = [0x8fe3ff, 0xff2a20, 0x1c4ed8, 0xffd60a];

/** Jhon — armadura de Aurin com luzes na cor do elemento ativo. */
export const johnArmaduraLook: LookDef = {
  scale: 1, frame: "balanced", skin: 0xe8bf9f, torso: 0x14141b, arms: 0x14141b, legs: 0x101016,
  face(ctx, s) {
    const r = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    for (const x of [0.19, 0.61]) {
      r("#17171c", x, 0.33, 0.2, 0.05);
      r("#ffffff", x, 0.42, 0.2, 0.11);
      r("#2f7fe0", x + 0.055, 0.42, 0.1, 0.11);
    }
    r("#8a4f3d", 0.37, 0.75, 0.26, 0.045);
  },
  build(rig) {
    const black = plastic(0x14141b), cloth = plastic(0x1d1d27), pouch = plastic(0x24242f);
    const plate = plastic(0x4a4d58, { metalness: 0.75 }), dark = plastic(0x2c2e38, { metalness: 0.65 });
    const steel = plastic(0x8b909c, { metalness: 0.85 }), cuff = plastic(0x77737a);
    const skin = plastic(0xe8bf9f), sole = plastic(0x07070a);
    const hair = plastic(0x14141a), hairL = plastic(0x262630);
    const glowM = new THREE.MeshBasicMaterial({ color: CORES_ELEMENTO[0]! });
    const add = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const b = box(w, h, d, m, x, y, z);
      p.add(b);
      return b;
    };
    const group = (p: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      p.add(g);
      return g;
    };
    const lights: THREE.Mesh[] = [];
    const light = (p: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number) =>
      lights.push(add(p, w, h, d, glowM, x, y, z));
    /** Bolsa tática com tampa e fivela. */
    const bag = (p: THREE.Object3D, x: number, y: number, z: number, w: number, h: number) => {
      add(p, w, h, 0.11, pouch, x, y, z);
      add(p, w + 0.015, h * 0.3, 0.125, cloth, x, y + h * 0.38, z);
      add(p, 0.03, 0.06, 0.02, steel, x, y + h * 0.2, z + 0.068);
    };

    // ---------- cabelo curto bagunçado ----------
    add(rig.head, 0.54, 0.1, 0.52, hair, 0, 0.56, -0.02);
    add(rig.head, 0.52, 0.36, 0.09, hair, 0, 0.37, -0.28);
    for (const x of [-1, 1]) add(rig.head, 0.05, 0.19, 0.38, hair, x * 0.275, 0.44, -0.07);
    for (let i = 0; i < 18; i++) {
      const x = ((i % 6) - 2.5) * 0.09, z = 0.18 - Math.floor(i / 6) * 0.17;
      const tuft = add(rig.head, 0.1, 0.09 + (i % 3) * 0.035, 0.14, i % 4 ? hair : hairL, x, 0.63 + (i % 2) * 0.02, z);
      tuft.rotation.set(-0.3 + (i % 3) * 0.2, 0, -0.25 + (i % 5) * 0.14);
    }
    add(rig.head, 0.07, 0.13, 0.06, hair, 0.2, 0.52, 0.26).rotation.z = 0.35;
    for (const side of [-1, 1]) light(rig.head, 0.065, 0.11, 0.065, side * 0.305, 0.17, 0);

    // ---------- gola alta e colete ----------
    add(rig.body, 0.3, 0.14, 0.32, cloth, 0, 2.42, 0);
    for (const s of [-1, 1]) {
      add(rig.body, 0.07, 0.24, 0.3, black, s * 0.24, 2.46, 0.02).rotation.z = -s * 0.3;
      add(rig.body, 0.03, 0.22, 0.2, plate, s * 0.28, 2.47, 0.09).rotation.z = -s * 0.3;
      add(rig.body, 0.11, 0.84, 0.06, cloth, s * 0.29, 2.0, 0.29).rotation.z = s * 0.1;
      add(rig.body, 0.13, 0.05, 0.075, steel, s * 0.29, 2.17, 0.3);
    }
    add(rig.body, 0.46, 0.2, 0.08, plate, 0, 2.14, 0);
    add(rig.body, 0.34, 0.12, 0.08, plate, 0, 1.99, 0.3);
    add(rig.body, 0.26, 0.025, 0.085, dark, 0, 2.06, 0.305);
    add(rig.body, 0.1, 0.24, 0.05, dark, -0.31, 2.02, 0.34);
    light(rig.body, 0.032, 0.17, 0.02, -0.31, 2.02, 0.37);
    light(rig.body, 0.09, 0.09, 0.025, 0, 2.14, 0.35);
    add(rig.body, 0.76, 0.34, 0.58, black, 0, 1.73, 0);
    for (const [x, w] of [[-0.3, 0.14], [-0.14, 0.16], [0.07, 0.23], [0.29, 0.15]] as const)
      bag(rig.body, x, 1.72, 0.33, w, 0.25);

    // ---------- ombreira direita ----------
    const pad = group(rig.body, -0.51, 2.33, 0);
    pad.rotation.z = 0.25;
    add(pad, 0.34, 0.16, 0.48, plate, 0, 0.05, 0);
    add(pad, 0.31, 0.1, 0.52, dark, -0.04, -0.08, 0);
    add(pad, 0.27, 0.09, 0.46, plate, -0.07, -0.18, 0);
    light(pad, 0.1, 0.028, 0.012, 0.02, 0.09, 0.25);
    light(pad, 0.012, 0.11, 0.03, -0.212, -0.08, 0.08);
    add(rig.body, 0.22, 0.14, 0.44, dark, 0.5, 2.3, 0);

    // ---------- cinto e bolsas ----------
    add(rig.body, 0.92, 0.12, 0.56, cloth, 0, 1.27, 0);
    add(rig.body, 0.15, 0.11, 0.04, steel, 0.06, 1.27, 0.3);
    add(rig.body, 0.08, 0.06, 0.045, sole, 0.06, 1.27, 0.302);
    for (const x of [-0.34, -0.16, 0.34]) bag(rig.body, x, 1.21, 0.32, 0.15, 0.23);

    // ---------- braços ----------
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!;
      const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.42, len * 0.42, 0.42, black, 0, -len * 0.21, 0);
      add(arm, 0.44, 0.05, 0.44, pouch, 0, -len * 0.24, 0);
      add(arm, 0.45, 0.13, 0.45, cuff, 0, -len * 0.47, 0);
      add(arm, 0.37, len * 0.18, 0.37, skin, 0, -len * 0.62, 0);
      add(arm, 0.41, len * 0.26, 0.41, dark, 0, -len * 0.82, 0);
      for (const y of [0.73, 0.92]) add(arm, 0.43, 0.035, 0.43, pouch, 0, -len * y, 0);
      light(arm, 0.04, len * 0.17, 0.015, (hand === rig.handR ? -1 : 1) * 0.05, -len * 0.82, 0.215);
      add(hand, 0.27, 0.2, 0.29, black);
      add(hand, 0.16, 0.1, 0.03, plate, 0, 0.02, 0.16);
      for (let i = 0; i < 4; i++) add(hand, 0.052, 0.07, 0.08, skin, -0.093 + i * 0.062, -0.12, 0.08);
    }

    // ---------- pernas ----------
    const legs = rig.body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);
    for (const leg of legs) {
      const s = Math.sign(leg.position.x) || 1;
      add(leg, 0.41, 0.56, 0.43, black, 0, -0.29, 0);
      add(leg, 0.38, 0.3, 0.4, black, 0, -0.7, 0);
      for (const y of [-0.2, -0.4]) add(leg, 0.43, 0.055, 0.45, pouch, 0, y, 0);
      add(leg, 0.08, 0.08, 0.02, steel, 0, -0.2, 0.232);
      add(leg, 0.12, 0.36, 0.25, pouch, s * 0.23, -0.3, 0);
      add(leg, 0.13, 0.08, 0.27, cloth, s * 0.235, -0.15, 0);
      add(leg, 0.26, 0.24, 0.08, dark, 0, -0.58, 0.23);
      add(leg, 0.18, 0.32, 0.06, plate, 0, -0.58, 0.265);
      add(leg, 0.4, 0.05, 0.42, pouch, 0, -0.58, 0);
      if (s < 0) bag(leg, -0.13, -0.73, 0.22, 0.12, 0.18);
      add(leg, 0.43, 0.09, 0.45, cloth, 0, -0.8, 0);
      add(leg, 0.4, 0.24, 0.43, sole, 0, -0.94, 0);
      add(leg, 0.43, 0.04, 0.46, pouch, 0, -0.88, 0);
      add(leg, 0.42, 0.12, 0.56, sole, 0, -1.05, 0.07);
      for (let i = 0; i < 3; i++) add(leg, 0.16, 0.018, 0.015, steel, 0, -0.88 - i * 0.055, 0.222);
    }

    const alvo = new THREE.Color();
    return (f, time) => {
      rig.root.visible = !f.dead;
      const elemento = f.vars["johnElement"] ?? 0;
      alvo.setHex(CORES_ELEMENTO[elemento] ?? CORES_ELEMENTO[0]!);
      glowM.color.lerp(alvo, 0.2);
      const pulse = Math.sin(time * 3) * 0.05;
      lights.forEach((l) => l.scale.set(1, 1 + pulse, 1));
    };
  },
};
