import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

/** Lucy — mulher adulta, loira, com roupa preta de academia. */
export const lucyLook: LookDef = {
  scale: 0.99, frame: "slender", skin: 0xf2cbb0, torso: 0xf2cbb0, arms: 0xf2cbb0, legs: 0x141418,
  face(ctx, s) {
    const r = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    for (const [x, out] of [[0.18, -1], [0.62, 1]] as const) {
      r("#c29a55", x + 0.02, 0.32, 0.17, 0.025); // sobrancelha fina
      r("#3a2620", x, 0.4, 0.2, 0.035); // cílios
      r("#3a2620", out < 0 ? x - 0.035 : x + 0.2, 0.37, 0.035, 0.045);
      r("#ffffff", x + 0.015, 0.435, 0.17, 0.125);
      r("#2f7fe0", x + 0.05, 0.435, 0.11, 0.125);
      r("#163f7a", x + 0.08, 0.46, 0.05, 0.07);
      r("#ffffff", x + 0.06, 0.445, 0.035, 0.035);
      r("#f0a296", x + (out < 0 ? -0.02 : 0.1), 0.62, 0.12, 0.04); // blush
    }
    r("#dba58c", 0.48, 0.615, 0.04, 0.03); // nariz pequeno
    r("#c75362", 0.41, 0.73, 0.18, 0.035);
    r("#e07b86", 0.43, 0.765, 0.14, 0.035);
  },
  build(rig) {
    const skin = plastic(0xf2cbb0), black = plastic(0x141418), band = plastic(0x2c2c34);
    const grey = plastic(0x6d717c), white = plastic(0xecedf0);
    const gold = plastic(0xecc86e), goldDark = plastic(0xc99d46), goldLight = plastic(0xf9e096);
    const crystal = plastic(0x6fd6ff, { emissive: 0x1a78b0, metalness: 0.4 });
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
    rig.body.children.forEach((c) => { if (c instanceof THREE.Mesh) c.visible = false; });

    // ---------- corpo esguio ----------
    add(rig.body, 0.15, 0.19, 0.15, skin, 0, 2.4);
    add(rig.body, 0.62, 0.18, 0.31, skin, 0, 2.25); // ombros
    add(rig.body, 0.5, 0.3, 0.29, skin, 0, 2.02);
    add(rig.body, 0.36, 0.3, 0.24, skin, 0, 1.68); // cintura
    add(rig.body, 0.46, 0.16, 0.28, skin, 0, 1.47);

    // ---------- top esportivo ----------
    add(rig.body, 0.53, 0.25, 0.32, black, 0, 2.02);
    for (const s of [-1, 1]) {
      add(rig.body, 0.25, 0.23, 0.14, black, s * 0.125, 2.04, 0.2).rotation.x = -0.1;
      add(rig.body, 0.075, 0.24, 0.335, black, s * 0.18, 2.24, 0); // alças
    }
    add(rig.body, 0.54, 0.065, 0.34, band, 0, 1.87);
    add(rig.body, 0.12, 0.025, 0.01, white, 0, 1.87, 0.175);

    // ---------- legging de cintura alta ----------
    add(rig.body, 0.49, 0.09, 0.3, band, 0, 1.42);
    add(rig.body, 0.54, 0.16, 0.33, black, 0, 1.31);
    add(rig.body, 0.58, 0.16, 0.35, black, 0, 1.18);
    const legs = rig.body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);
    for (const leg of legs) {
      const s = Math.sign(leg.position.x) || 1;
      add(leg, 0.36, 0.5, 0.38, black, 0, -0.24);
      add(leg, 0.015, 0.8, 0.07, grey, s * 0.183, -0.45); // listra lateral
      add(leg, 0.37, 0.14, 0.4, white, 0, -0.93); // meia
      add(leg, 0.39, 0.13, 0.5, black, 0, -1.03, 0.06); // tênis
      add(leg, 0.41, 0.045, 0.52, white, 0, -1.098, 0.06);
      add(leg, 0.15, 0.02, 0.14, grey, 0, -0.955, 0.24);
    }

    // ---------- munhequeiras e relógio ----------
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!;
      const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.34, 0.11, 0.34, black, 0, -len * 0.86);
      if (hand === rig.handL) add(arm, 0.14, 0.09, 0.02, grey, 0, -len * 0.86, 0.18);
    }

    // ---------- cabelo loiro: franja e rabo de cavalo ----------
    add(rig.head, 0.56, 0.12, 0.54, gold, 0, 0.56, -0.02);
    add(rig.head, 0.54, 0.44, 0.1, goldDark, 0, 0.34, -0.28);
    add(rig.head, 0.3, 0.12, 0.06, gold, -0.11, 0.53, 0.265).rotation.z = 0.24;
    add(rig.head, 0.24, 0.1, 0.06, goldLight, 0.15, 0.545, 0.268).rotation.z = -0.28;
    for (const s of [-1, 1]) {
      add(rig.head, 0.07, 0.34, 0.34, gold, s * 0.285, 0.4, -0.09);
      add(rig.head, 0.065, 0.52, 0.065, goldLight, s * 0.29, 0.22, 0.22).rotation.z = s * 0.06;
      add(rig.head, 0.06, 0.09, 0.06, crystal, s * 0.33, 0.13, 0.03).rotation.z = Math.PI / 12;
    }
    add(rig.head, 0.21, 0.13, 0.13, black, 0, 0.56, -0.34); // elástico
    const tail = group(rig.head, 0, 0.56, -0.39);
    const parts: [number, number, number, number, THREE.Material][] = [
      // largura, altura, y, z, cor
      [0.26, 0.24, -0.03, -0.08, gold], [0.3, 0.28, -0.24, -0.15, goldLight], [0.26, 0.28, -0.48, -0.16, gold],
      [0.2, 0.24, -0.71, -0.13, goldDark], [0.12, 0.18, -0.89, -0.1, goldLight],
    ];
    for (const [w, h, y, z, m] of parts) add(tail, w, h, 0.17, m, 0, y, z);

    return (f, time) => {
      rig.root.visible = !f.dead;
      const run = Math.min(1, f.speedNow / 5);
      tail.rotation.x = 0.05 + run * 0.6 + Math.sin(time * 2.5) * 0.04;
      tail.rotation.z = Math.sin(time * (2 + run * 7)) * (0.04 + run * 0.18);
    };
  },
};
