import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

type O = THREE.Object3D;
const add = (p: O, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const mesh = box(w, h, d, m, x, y, z);
  p.add(mesh);
  return mesh;
};
const group = (p: O, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};
const SKIN = 0xf3dcc8;
const face = (brow = "#8c2d0c", iris = "#4b6b88") => (ctx: CanvasRenderingContext2D, s: number) => {
  ctx.fillStyle = "#f3dcc8";
  ctx.fillRect(0, 0, s, s);
  for (const x of [0.2, 0.6]) {
    ctx.fillStyle = brow; ctx.fillRect(s * (x + 0.01), s * 0.33, s * 0.18, s * 0.03);
    ctx.fillStyle = "#2a1d17"; ctx.fillRect(s * x, s * 0.4, s * 0.2, s * 0.035);
    ctx.fillStyle = "#fff"; ctx.fillRect(s * (x + 0.02), s * 0.44, s * 0.16, s * 0.1);
    ctx.fillStyle = iris; ctx.fillRect(s * (x + 0.05), s * 0.44, s * 0.1, s * 0.1);
    ctx.fillStyle = "#141820"; ctx.fillRect(s * (x + 0.085), s * 0.46, s * 0.03, s * 0.06);
  }
  ctx.fillStyle = "#e9a89a";
  ctx.fillRect(s * 0.2, s * 0.6, s * 0.1, s * 0.045);
  ctx.fillRect(s * 0.7, s * 0.6, s * 0.1, s * 0.045);
  ctx.fillStyle = "#d4b39c"; ctx.fillRect(s * 0.48, s * 0.55, s * 0.04, s * 0.07);
  ctx.fillStyle = "#b84a5c"; ctx.fillRect(s * 0.41, s * 0.72, s * 0.18, s * 0.04);
  ctx.fillStyle = "#bd8a6e";
  for (const [x, y] of [[0.25, 0.6], [0.3, 0.63], [0.7, 0.6], [0.75, 0.63]]) ctx.fillRect(s * x, s * y, s * 0.02, s * 0.02);
};
const ears = (head: O) => {
  const skin = plastic(SKIN), gold = plastic(0xd6b25e, { metalness: 0.7 });
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 4), skin);
    ear.position.set(side * 0.4, 0.4, 0.02);
    ear.rotation.z = -side * Math.PI * 0.48;
    ear.rotation.y = side * 0.18;
    head.add(ear);
    add(head, 0.045, 0.12, 0.045, gold, side * 0.38, 0.2, 0.12);
  }
};
const hairLong = (head: O, color = 0xb83b10) => {
  const m = plastic(color, { roughness: 0.85 }), dark = plastic(color - 0x200000, { roughness: 0.85 });
  add(head, 0.76, 0.24, 0.76, m, 0, 0.66, -0.02);
  add(head, 0.7, 0.18, 0.7, dark, 0, 0.78, -0.06);
  for (let i = -2; i <= 2; i++) add(head, 0.14, 0.3, 0.14, m, i * 0.14, 0.54, 0.34);
  for (const side of [-1, 1]) {
    add(head, 0.18, 0.95, 0.28, m, side * 0.4, 0.12, -0.12);
    add(head, 0.16, 0.65, 0.18, m, side * 0.36, -0.2, 0.22);
  }
  add(head, 0.72, 0.85, 0.24, dark, 0, 0.15, -0.34);
  return m;
};
const hairCurly = (head: O, color = 0xb83b10) => {
  const m = plastic(color, { roughness: 0.85 }), dark = plastic(color - 0x200000, { roughness: 0.85 });
  add(head, 0.84, 0.3, 0.8, m, 0, 0.7, -0.02);
  for (let i = -3; i <= 3; i++) add(head, 0.2, 0.28, 0.2, i % 2 ? m : dark, i * 0.17, 0.6, 0.36);
  for (const side of [-1, 1]) for (let k = 0; k < 5; k++) add(head, 0.26, 0.36, 0.26, k % 2 ? m : dark, side * (0.46 + (k % 2) * 0.08), 0.46 - k * 0.2, -0.1 + k * 0.04);
  add(head, 0.9, 1.0, 0.3, dark, 0, 0.1, -0.36);
};
const sleeve = (arm: O, len: number, material: THREE.Material) => add(arm, 0.36, len * 0.5, 0.36, material, 0, -len * 0.3, 0);

/** Aventureira: armadura élfica verde, placas de folha e detalhes dourados. */
export const draellaAventureiraLook: LookDef = {
  frame: "slender", scale: 0.96, skin: SKIN, torso: 0x2f6b3f, arms: 0x2f6b3f, legs: 0x23452c, face: face(),
  build(rig) {
    ears(rig.head); const hair = hairLong(rig.head);
    const green = plastic(0x2f6b3f), deep = plastic(0x1d4a2a), moss = plastic(0x4f8a4e);
    const gold = plastic(0xd6b25e, { metalness: 0.7 }), leaf = plastic(0x78b06a), cloth = plastic(0x2a3a2c);
    add(rig.head, 0.5, 0.05, 0.1, gold, 0, 0.74, 0.3);
    for (const x of [-0.18, 0, 0.18]) add(rig.head, 0.07, 0.16, 0.03, leaf, x, 0.84, 0.33).rotation.z = x * 1.2;
    add(rig.body, 0.46, 0.2, 0.3, green, 0, 2.04, 0.02);
    for (const side of [-1, 1]) add(rig.body, 0.2, 0.2, 0.1, green, side * 0.12, 1.9, 0.2);
    add(rig.body, 0.56, 0.56, 0.3, green, 0, 1.62, 0.02);
    add(rig.body, 0.04, 0.44, 0.02, gold, 0, 1.7, 0.18);
    for (const side of [-1, 1]) {
      add(rig.body, 0.1, 0.4, 0.04, leaf, side * 0.22, 1.7, 0.18).rotation.z = -side * 0.25;
      const pad = group(rig.body, side * 0.36, 2.22, 0); pad.rotation.z = -side * 0.5;
      for (let i = 0; i < 3; i++) add(pad, 0.12, 0.3 - i * 0.05, 0.26, i % 2 ? leaf : moss, side * i * 0.07, -i * 0.14);
    }
    add(rig.body, 0.48, 0.12, 0.34, gold, 0, 1.36, 0.02);
    add(rig.body, 0.14, 0.14, 0.04, leaf, 0, 1.36, 0.2);
    for (const [x, z] of [[-0.14, 0.14], [0.14, 0.14], [0, -0.16]] as const) add(rig.body, 0.2, 0.36, 0.05, deep, x, 1.0, z);
    for (const leg of [rig.legL, rig.legR]) {
      add(leg, 0.36, 0.5, 0.36, cloth, 0, -0.26);
      add(leg, 0.28, 0.2, 0.12, gold, 0, -0.56, 0.22);
      add(leg, 0.3, 0.18, 0.3, leaf, 0, -0.56, 0.23).scale.set(0.7, 0.6, 0.4);
      add(leg, 0.38, 0.52, 0.4, deep, 0, -0.84, 0.02);
      add(leg, 0.42, 0.16, 0.5, cloth, 0, -1.06, 0.05);
    }
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!; const len = Math.abs(hand.position.y) || 0.95;
      sleeve(arm, len, green); add(arm, 0.34, 0.1, 0.34, gold, 0, -len * 0.8);
    }
    return (f, time) => {
      rig.root.visible = !f.dead; const run = Math.min(1, f.speedNow / 5);
      hair.color.setHex(0xb83b10);
      rig.head.rotation.z = Math.sin(time * 1.6) * 0.03 * (1 + run);
      rig.body.rotation.y = Math.sin(time * 0.9) * 0.02;
    };
  },
};

/** Princesa: vestido verde de princesa élfica e cabelo ruivo longo, cacheado e volumoso. */
export const draellaPrincesaLook: LookDef = {
  frame: "slender", scale: 0.96, skin: SKIN, torso: 0x2f7a46, arms: 0x2f7a46, legs: 0x1d5532, face: face(),
  build(rig) {
    ears(rig.head); hairCurly(rig.head);
    const green = plastic(0x2f7a46), deep = plastic(0x1d5532), leaf = plastic(0x78a95b);
    const ivory = plastic(0xfff3c4), gold = plastic(0xd6b25e, { metalness: 0.7 });
    add(rig.body, 0.5, 0.3, 0.3, green, 0, 2.05, 0.02);
    add(rig.body, 0.42, 0.34, 0.12, green, 0, 1.9, 0.18);
    add(rig.body, 0.2, 0.2, 0.06, deep, 0, 2.2, 0.17).rotation.z = Math.PI / 4;
    for (const side of [-1, 1]) add(rig.body, 0.1, 0.1, 0.04, ivory, side * 0.08, 2.0, 0.22);
    add(rig.body, 0.12, 0.12, 0.05, gold, 0, 1.55, 0.18);
    for (const side of [-1, 1]) add(rig.body, 0.2, 0.2, 0.1, green, side * 0.13, 1.96, 0.2);
    add(rig.body, 0.36, 0.16, 0.26, green, 0, 1.5);
    add(rig.body, 0.1, 0.1, 0.02, ivory, 0, 1.5, 0.16);
    const skirt = group(rig.body, 0, 1.45, 0);
    add(skirt, 0.9, 0.12, 0.9, green);
    add(skirt, 1.02, 0.06, 1.02, deep, 0, -0.1);
    add(skirt, 0.5, 0.72, 0.55, green, 0, -0.5);
    add(skirt, 0.9, 0.7, 0.92, green, 0, -0.6);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      add(skirt, 0.07, 0.09, 0.025, ivory, Math.sin(a) * 0.4, -0.45 - (i % 3) * 0.12, Math.cos(a) * 0.4);
      add(skirt, 0.08, 0.14, 0.035, leaf, Math.sin(a) * 0.43, -0.42 - (i % 2) * 0.12, Math.cos(a) * 0.43);
    }
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!; const len = Math.abs(hand.position.y) || 0.95;
      sleeve(arm, len, green); add(arm, 0.37, 0.08, 0.37, ivory, 0, -len * 0.56);
    }
    for (const leg of [rig.legL, rig.legR]) {
      add(leg, 0.32, 0.48, 0.3, deep, 0, -0.5);
      add(leg, 0.36, 0.14, 0.42, ivory, 0, -1.02, 0.06);
    }
    return (f, time) => {
      rig.root.visible = !f.dead; const run = Math.min(1, f.speedNow / 5);
      skirt.rotation.z = Math.sin(time * 2) * 0.03 + run * 0.06;
      skirt.scale.setScalar(1 + run * 0.04);
      rig.head.rotation.z = Math.sin(time * 1.4) * 0.05 * (1 + run);
    };
  },
};

/** Arqueóloga: cropped branco, short marrom, botas de couro e duas pistolas. */
export const draellaArqueologaLook: LookDef = {
  frame: "slender", scale: 0.96, skin: SKIN, torso: 0xf5f5f0, arms: 0xf5f5f0, legs: 0x5c3a22, face: face("#4a2a16", "#6b4a2c"),
  build(rig) {
    ears(rig.head); const hair = hairLong(rig.head, 0xb83b10);
    const white = plastic(0xf5f5f0), shade = plastic(0xe2e0d8), brown = plastic(0x5c3a22), leather = plastic(0x6b4a2c);
    const boot = plastic(0x3a2418), lace = plastic(0xcaa878);
    const steel = plastic(0x252a2d, { metalness: 0.75 }), brass = plastic(0x9b7540, { metalness: 0.7 });
    add(rig.body, 0.5, 0.36, 0.3, white, 0, 2.02, 0.02);
    for (const side of [-1, 1]) add(rig.body, 0.2, 0.2, 0.1, white, side * 0.12, 1.9, 0.2);
    add(rig.body, 0.06, 0.2, 0.02, shade, 0, 2.02, 0.17);
    add(rig.body, 0.3, 0.04, 0.02, shade, 0, 1.85, 0.17);
    add(rig.body, 0.36, 0.24, 0.26, plastic(SKIN), 0, 1.6);
    add(rig.body, 0.42, 0.04, 0.28, brown, 0, 1.46);
    add(rig.body, 0.5, 0.16, 0.3, brown, 0, 1.36);
    add(rig.body, 0.14, 0.12, 0.04, leather, 0, 1.36, 0.16);
    for (const leg of [rig.legL, rig.legR]) {
      add(leg, 0.4, 0.26, 0.4, brown, 0, -0.1);
      add(leg, 0.36, 0.12, 0.38, shade, 0, -0.26);
      add(leg, 0.28, 0.32, 0.28, plastic(SKIN), 0, -0.56);
      add(leg, 0.32, 0.5, 0.34, boot, 0, -0.8);
      add(leg, 0.36, 0.1, 0.4, boot, 0, -1.04, 0.05);
      for (const y of [-0.7, -0.84]) add(leg, 0.34, 0.06, 0.02, lace, 0, y, 0.18);
    }
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!; const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.36, 0.2, 0.36, white, 0, -len * 0.2);
    }
    const pistol = (parent: O) => {
      const g = group(parent);
      add(g, 0.12, 0.12, 0.36, steel, 0, 0.02, 0.14);
      add(g, 0.085, 0.2, 0.11, brown, 0, -0.1, 0.02).rotation.x = 0.4;
      add(g, 0.075, 0.045, 0.06, brass, 0, 0.02, 0.32);
      add(g, 0.13, 0.045, 0.12, brass, 0, 0.085, 0.08);
      add(g, 0.1, 0.035, 0.06, steel, 0, -0.02);
      return g;
    };
    const gunR = pistol(rig.handR), gunL = pistol(rig.handL);
    add(rig.body, 0.2, 0.24, 0.18, leather, -0.48, 1.05, 0.12);
    add(rig.body, 0.22, 0.08, 0.2, brown, -0.48, 1.18, 0.12);
    add(rig.body, 0.18, 0.2, 0.16, leather, 0.48, 1.02, 0.1);
    const ponytail = group(rig.head, 0, 0.6, -0.4);
    add(ponytail, 0.2, 0.6, 0.16, hair, 0, -0.3);
    add(ponytail, 0.12, 0.1, 0.1, plastic(0x6b3b24), 0, 0.02, 0.02);
    return (f, time) => {
      rig.root.visible = !f.dead; const run = Math.min(1, f.speedNow / 5);
      ponytail.rotation.x = 0.2 + run * 0.6 + Math.sin(time * 4) * 0.05 * run;
      gunR.rotation.x = f.busy > 0.5 ? -0.25 : 0;
      gunL.rotation.x = f.busy > 0.5 ? -0.25 : 0;
    };
  },
};
