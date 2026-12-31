import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume } from "./helpers";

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

/** Aventureira: arqueira élfica com armadura verde em camadas, capa, tranças e arco ornamentado. */
export const draellaAventureiraLook: LookDef = {
  frame: "slender",
  scale: 0.95,
  skin: 0xf5dfd0,
  torso: 0x356b35,
  arms: 0x356b35,
  legs: 0x3b3624,
  face(ctx, s) {
    ctx.fillStyle = "#f5dfd0";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#a84218";
    ctx.fillRect(s * 0.20, s * 0.36, s * 0.18, s * 0.03);
    ctx.fillRect(s * 0.62, s * 0.36, s * 0.18, s * 0.03);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#241c18";
      ctx.fillRect(s * (x - 0.10), s * 0.41, s * 0.20, s * 0.085);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.055);
      ctx.fillStyle = "#2e8b57";
      ctx.fillRect(s * (x - 0.045), s * 0.43, s * 0.09, s * 0.055);
      ctx.fillStyle = "#14532d";
      ctx.fillRect(s * (x - 0.02), s * 0.43, s * 0.04, s * 0.055);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.05), s * 0.44, s * 0.025, s * 0.025);
    }
    ctx.fillStyle = "#e0bfa8";
    ctx.fillRect(s * 0.48, s * 0.54, s * 0.04, s * 0.08);
    ctx.fillStyle = "#c47e72";
    ctx.fillRect(s * 0.42, s * 0.70, s * 0.16, s * 0.025);
    ctx.fillStyle = "#c94a1a";
    ctx.fillRect(0, 0, s, s * 0.20);
    ctx.fillRect(0, 0, s * 0.14, s * 0.72);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.72);
    ctx.fillStyle = "#b03e14";
    ctx.fillRect(s * 0.44, 0, s * 0.12, s * 0.14);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#356b35";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#244a24";
    ctx.fillRect(0, 0, s, s * 0.24);
    ctx.fillStyle = "#4e8c46";
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.24);
    ctx.lineTo(s * 0.82, s * 0.24);
    ctx.lineTo(s * 0.5, s * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.24);
    ctx.lineTo(s * 0.5, s * 0.62);
    ctx.lineTo(s * 0.82, s * 0.24);
    ctx.stroke();
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(s * 0.46, s * 0.32, s * 0.08, s * 0.22);
    ctx.fillRect(s * 0.38, s * 0.24, s * 0.24, s * 0.06);
    ctx.fillStyle = "#244a24";
    ctx.fillRect(s * 0.24, s * 0.64, s * 0.52, s * 0.36);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.035;
    ctx.strokeRect(s * 0.28, s * 0.68, s * 0.44, s * 0.28);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#356b35";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#4e8c46";
    ctx.fillRect(0, 0, s, s * 0.4);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(0, s * 0.40, s, s * 0.12);
    ctx.fillRect(0, s * 0.78, s, s * 0.10);
  },
  build(rig) {
    costume(rig, "elven_archer", 0x356b35, 0xd4af37);
    const skinMat = plastic(0xf5dfd0);
    const hairMat = plastic(0xc94a1a, { roughness: 0.85 });
    const hairDark = plastic(0x9c3410, { roughness: 0.85 });
    const armorMat = plastic(0x356b35, { roughness: 0.75 });
    const armorLight = plastic(0x4e8c46, { roughness: 0.75 });
    const armorDark = plastic(0x244a24, { roughness: 0.85 });
    const goldMat = plastic(0xd4af37, { metalness: 0.75, roughness: 0.25 });
    const leatherMat = plastic(0x5c3c22, { roughness: 0.85 });
    const trouserMat = plastic(0x3b3624, { roughness: 0.9 });

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.40, 4), skinMat);
      ear.position.set(side * 0.42, 0.42, 0);
      ear.rotation.z = -side * Math.PI * 0.46;
      ear.rotation.y = side * 0.15;
      rig.head.add(ear);
      rig.head.add(box(0.04, 0.08, 0.04, goldMat, side * 0.40, 0.26, 0.08));
    }

    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.78, 0.22, 0.78, hairMat, 0, 0.66, -0.02));
    locks.add(box(0.72, 0.48, 0.22, hairDark, 0, 0.36, -0.34));
    for (const side of [-1, 1]) {
      locks.add(box(0.14, 0.52, 0.16, hairMat, side * 0.22, 0.44, 0.32));
      locks.add(box(0.16, 0.95, 0.26, hairMat, side * 0.40, 0.14, -0.10));
      for (let i = 0; i < 4; i++) {
        const braidSeg = box(0.11, 0.18, 0.11, i % 2 === 0 ? hairMat : hairDark, side * 0.34, 0.28 - i * 0.17, 0.26);
        braidSeg.rotation.z = side * 0.05;
        locks.add(braidSeg);
      }
    }
    locks.add(box(0.74, 0.65, 0.22, hairDark, 0, 0.22, -0.32));

    rig.body.add(box(0.84, 0.22, 0.62, armorDark, 0, 2.06, 0.02));
    rig.body.add(box(0.86, 0.68, 0.54, armorMat, 0, 1.62, 0));
    rig.body.add(box(0.38, 0.32, 0.16, armorLight, -0.20, 1.74, 0.28));
    rig.body.add(box(0.38, 0.32, 0.16, armorLight, 0.20, 1.74, 0.28));
    for (const side of [-1, 1]) {
      const vTrim = box(0.05, 0.56, 0.06, goldMat, side * 0.18, 1.66, 0.29);
      vTrim.rotation.z = side * 0.52;
      rig.body.add(vTrim);
    }
    rig.body.add(box(0.10, 0.24, 0.08, goldMat, 0, 1.66, 0.31));
    rig.body.add(box(0.18, 0.08, 0.08, goldMat, 0, 1.78, 0.30));
    rig.body.add(box(0.72, 0.36, 0.56, armorDark, 0, 1.22, 0));
    rig.body.add(box(0.56, 0.26, 0.58, armorMat, 0, 1.22, 0.01));
    rig.body.add(box(0.08, 0.26, 0.60, goldMat, 0, 1.22, 0.02));

    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      arm.add(box(0.56, 0.22, 0.58, armorMat, side * 0.04, 0.12, 0));
      arm.add(box(0.60, 0.08, 0.62, goldMat, side * 0.06, 0.02, 0));
      arm.add(box(0.54, 0.16, 0.54, armorLight, side * 0.12, -0.04, 0));
      arm.add(box(0.56, 0.06, 0.56, goldMat, side * 0.14, -0.12, 0));
      arm.add(box(0.48, 0.28, 0.48, armorDark, 0, -0.38, 0));
      arm.add(box(0.50, 0.26, 0.50, armorMat, 0, -0.62, 0));
      arm.add(box(0.52, 0.06, 0.52, goldMat, 0, -0.50, 0));
      arm.add(box(0.52, 0.06, 0.52, goldMat, 0, -0.74, 0));
    }

    rig.body.add(box(0.96, 0.14, 0.58, leatherMat, 0, 1.04, 0));
    rig.body.add(box(0.20, 0.16, 0.60, goldMat, 0, 1.04, 0.01));
    rig.body.add(box(0.10, 0.10, 0.62, armorDark, 0, 1.04, 0.02));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.28, 0.28, 0.58, armorMat, side * 0.34, 0.86, 0));
      rig.body.add(box(0.30, 0.05, 0.60, goldMat, side * 0.34, 0.72, 0));
      rig.body.add(box(0.26, 0.28, 0.58, armorLight, side * 0.36, 0.58, 0));
      rig.body.add(box(0.28, 0.05, 0.60, goldMat, side * 0.36, 0.44, 0));
      rig.body.add(box(0.24, 0.24, 0.56, armorMat, side * 0.38, 0.32, 0));
    }
    rig.body.add(box(0.28, 0.68, 0.08, armorDark, 0, 0.72, 0.29));
    rig.body.add(box(0.22, 0.56, 0.09, armorMat, 0, 0.74, 0.30));
    rig.body.add(box(0.12, 0.14, 0.10, goldMat, 0, 0.44, 0.30));

    const cape = new THREE.Group();
    cape.position.set(0, 2.02, -0.32);
    cape.add(box(0.92, 1.55, 0.07, armorDark, 0, -0.76, 0));
    for (const x of [-0.32, -0.1, 0.12, 0.34]) {
      const len = 0.35 + (Math.abs(x * 10) % 2) * 0.2;
      cape.add(box(0.20, len, 0.06, armorDark, x, -1.55 - len * 0.3, 0));
    }
    rig.body.add(cape);

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.46, 0.52, 0.48, trouserMat, 0, -0.24, 0));
      leg.add(box(0.34, 0.30, 0.10, armorMat, 0, -0.52, 0.25));
      leg.add(box(0.24, 0.22, 0.12, armorLight, 0, -0.52, 0.26));
      leg.add(box(0.38, 0.05, 0.10, goldMat, 0, -0.38, 0.25));
      const kneeTip = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.18, 4), goldMat);
      kneeTip.position.set(0, -0.70, 0.26);
      kneeTip.rotation.x = Math.PI;
      leg.add(kneeTip);
      leg.add(box(0.48, 0.44, 0.50, armorDark, 0, -0.80, 0.02));
      leg.add(box(0.50, 0.06, 0.52, goldMat, 0, -0.64, 0.03));
      leg.add(box(0.50, 0.06, 0.52, goldMat, 0, -0.86, 0.03));
      leg.add(box(0.52, 0.12, 0.58, armorMat, 0, -0.98, 0.04));
    }

    const woodMat = plastic(0x9c6b2f, { roughness: 0.7 });
    const bow = new THREE.Group();
    const upper = box(0.10, 0.78, 0.10, woodMat, 0, 0.42, 0.16);
    const lower = box(0.10, 0.78, 0.10, woodMat, 0, -0.42, 0.16);
    upper.rotation.x = -0.42;
    lower.rotation.x = 0.42;
    bow.add(upper, lower);
    for (const y of [0.36, -0.36]) {
      bow.add(box(0.16, 0.24, 0.14, armorLight, 0, y, 0.24));
      bow.add(box(0.18, 0.06, 0.16, goldMat, 0, y + 0.12, 0.24));
      bow.add(box(0.18, 0.06, 0.16, goldMat, 0, y - 0.12, 0.24));
    }
    bow.add(box(0.08, 0.14, 0.08, goldMat, 0, 0.80, 0));
    bow.add(box(0.08, 0.14, 0.08, goldMat, 0, -0.80, 0));
    bow.add(box(0.03, 1.60, 0.03, plastic(0xe5dcc6), 0, 0, 0));
    bow.add(box(0.10, 0.26, 0.10, leatherMat, 0, 0, 0.28));
    rig.handR.add(aimed(bow));

    const quiver = new THREE.Group();
    quiver.position.set(-0.42, 0.92, 0.08);
    quiver.rotation.z = 0.45;
    quiver.rotation.x = -0.25;
    quiver.add(box(0.20, 0.56, 0.20, armorDark, 0, 0, 0));
    quiver.add(box(0.22, 0.08, 0.22, goldMat, 0, 0.24, 0));
    quiver.add(box(0.22, 0.08, 0.22, goldMat, 0, -0.24, 0));
    for (const fx of [-0.05, 0, 0.05]) {
      quiver.add(box(0.03, 0.45, 0.03, plastic(0xd6c29e), fx, 0.40, 0));
      quiver.add(box(0.08, 0.14, 0.05, armorLight, fx, 0.64, 0));
    }
    rig.body.add(quiver);

    return (f, time) => {
      rig.root.visible = !f.dead;
      const run = Math.min(1, f.speedNow * 0.05);
      cape.rotation.x = 0.08 + Math.min(0.65, f.speedNow * 0.05) + Math.sin(time * 1.8) * 0.03;
      locks.rotation.z = Math.sin(time * 2.2) * 0.025 * (1 + run);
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


/** Draella Valente: vestido verde-água, cachos ruivos volumosos e arco de madeira. */
export const draellaValenteLook: LookDef = {
  frame: "slender", scale: 0.95, skin: 0xf5dfd0, torso: 0x0f8f86, arms: 0x0f8f86, legs: 0xf5dfd0,
  face(ctx, s) {
    ctx.fillStyle = "#f5dfd0"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#a84218";
    ctx.fillRect(s * 0.20, s * 0.36, s * 0.18, s * 0.03);
    ctx.fillRect(s * 0.62, s * 0.36, s * 0.18, s * 0.03);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#241c18"; ctx.fillRect(s * (x - 0.10), s * 0.41, s * 0.20, s * 0.085);
      ctx.fillStyle = "#fff"; ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.055);
      ctx.fillStyle = "#2e8b57"; ctx.fillRect(s * (x - 0.045), s * 0.43, s * 0.09, s * 0.055);
      ctx.fillStyle = "#14532d"; ctx.fillRect(s * (x - 0.02), s * 0.43, s * 0.04, s * 0.055);
    }
    ctx.fillStyle = "#e0bfa8"; ctx.fillRect(s * 0.48, s * 0.54, s * 0.04, s * 0.08);
    ctx.fillStyle = "#c47e72"; ctx.fillRect(s * 0.42, s * 0.70, s * 0.16, s * 0.025);
    ctx.fillStyle = "#c83b12";
    ctx.fillRect(0, 0, s, s * 0.22); ctx.fillRect(0, 0, s * 0.14, s * 0.78); ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.78);
    ctx.fillStyle = "#e25a1c";
    for (const x of [0.18, 0.42, 0.68]) ctx.fillRect(s * x, s * 0.04, s * 0.14, s * 0.12);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#0f8f86"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#f5dfd0"; ctx.beginPath(); ctx.moveTo(s * 0.32, 0); ctx.lineTo(s * 0.5, s * 0.24); ctx.lineTo(s * 0.68, 0); ctx.fill();
    ctx.strokeStyle = "#22b8ac"; ctx.lineWidth = s * 0.045; ctx.beginPath(); ctx.moveTo(s * 0.30, 0); ctx.lineTo(s * 0.5, s * 0.26); ctx.lineTo(s * 0.70, 0); ctx.stroke();
    ctx.fillStyle = "#5c3a21"; ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#d4af37"; ctx.fillRect(s * 0.44, s * 0.87, s * 0.12, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#0f8f86"; ctx.fillRect(0, 0, s, s * 0.50);
    ctx.fillStyle = "#22b8ac"; ctx.fillRect(0, s * 0.44, s, s * 0.08);
    ctx.fillStyle = "#f5dfd0"; ctx.fillRect(0, s * 0.52, s, s * 0.48);
  },
  build(rig) {
    costume(rig, "elven_dress", 0x0f8f86, 0x5c3a21);
    const skin = plastic(0xf5dfd0), copper = plastic(0xc83b12, { roughness: 0.88 });
    const light = plastic(0xe25a1c, { roughness: 0.88 }), dark = plastic(0x942608, { roughness: 0.88 });
    const teal = plastic(0x0f8f86, { roughness: 0.85 }), tealDark = plastic(0x0b6660);
    const tealLight = plastic(0x22b8ac), leather = plastic(0x5c3a21), leatherDark = plastic(0x3e2412);
    const wood = plastic(0x6b4226), woodDark = plastic(0x4a2c18);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.40, 4), skin);
      ear.position.set(side * 0.42, 0.42, 0); ear.rotation.z = -side * Math.PI * 0.46; ear.rotation.y = side * 0.15; rig.head.add(ear);
    }
    const locks = new THREE.Group(); rig.head.add(locks);
    locks.add(box(0.86, 0.28, 0.86, copper, 0, 0.68, -0.02));
    locks.add(box(0.92, 0.34, 0.88, dark, 0, 0.54, -0.08));
    locks.add(box(0.84, 0.55, 0.42, copper, 0, 0.28, -0.36));
    const curls: Array<[number, number, number, number]> = [[0,0.88,0.06,0.28],[-0.26,0.86,0.02,0.26],[0.26,0.86,0.02,0.26],[-0.42,0.76,-0.04,0.24],[0.42,0.76,-0.04,0.24],[-0.14,0.90,-0.12,0.24],[0.16,0.90,-0.12,0.24],[0,0.82,-0.28,0.28]];
    curls.forEach(([x,y,z,size],i)=>locks.add(box(size,size,size,i%2===0?light:copper,x,y,z)));
    for(let i=-2;i<=2;i++) locks.add(box(0.16,0.16,0.14,i%2===0?copper:light,i*0.15,0.56-Math.abs(i)*0.03,0.36));
    for(const side of [-1,1]) {
      locks.add(box(0.28,0.38,0.32,copper,side*0.46,0.44,-0.06));
      locks.add(box(0.26,0.34,0.30,light,side*0.50,0.22,-0.10));
      locks.add(box(0.24,0.32,0.28,dark,side*0.48,0,-0.14));
      locks.add(box(0.22,0.30,0.26,copper,side*0.44,-0.20,-0.18));
      locks.add(box(0.18,0.26,0.18,light,side*0.34,0.26,0.26));
      locks.add(box(0.18,0.26,0.18,copper,side*0.38,0.02,0.22));
      locks.add(box(0.18,0.24,0.18,dark,side*0.40,-0.22,0.16));
    }
    for(let row=0;row<4;row++){
      const y=0.20-row*0.26,w=0.90-row*0.08,z=-0.36-(row%2)*0.08;
      locks.add(box(w,0.30,0.32,row%2===0?copper:dark,0,y,z));
      for(const side of [-1,1]) locks.add(box(0.24,0.24,0.26,row%2===0?light:copper,side*w*0.45,y-0.06,z+0.04));
    }
    rig.body.add(box(0.84,0.68,0.52,teal,0,1.62,0));
    rig.body.add(box(0.34,0.28,0.14,tealLight,-0.19,1.74,0.26));
    rig.body.add(box(0.34,0.28,0.14,tealLight,0.19,1.74,0.26));
    rig.body.add(box(0.22,0.18,0.08,skin,0,1.86,0.25));
    rig.body.add(box(0.06,0.58,0.54,tealDark,0,1.60,0.01));
    for(const arm of [rig.armL,rig.armR]) {
      arm.add(box(0.52,0.28,0.52,teal,0,-0.12,0));
      arm.add(box(0.54,0.06,0.54,tealLight,0,-0.26,0));
    }
    rig.body.add(box(0.96,0.14,0.56,leather,0,1.04,0));
    rig.body.add(box(0.18,0.16,0.58,plastic(0xd4af37,{metalness:0.7}),0,1.04,0.01));
    const skirt: THREE.Mesh[] = [];
    const panels: Array<[number,number,number,number,number,number,number]> = [[0,0.54,0.26,0.34,0.96,0.08,0],[-0.32,0.56,0.16,0.30,0.90,0.12,0.08],[0.32,0.56,0.16,0.30,0.90,0.12,-0.08],[-0.34,0.58,-0.18,0.30,0.92,0.12,0.06],[0.34,0.58,-0.18,0.30,0.92,0.12,-0.06],[0,0.52,-0.28,0.56,0.98,0.08,0]];
    for(const [x,y,z,w,h,d,rz] of panels){const panel=box(w,h,d,teal,x,y,z);panel.rotation.z=rz;rig.body.add(panel);skirt.push(panel);}
    rig.body.add(box(0.36,0.08,0.10,tealLight,0,0.12,0.27));
    rig.body.add(box(0.60,0.08,0.10,tealDark,0,0.12,-0.28));
    for(const leg of [rig.legL,rig.legR]){
      leg.add(box(0.44,0.56,0.46,skin,0,-0.44,0));
      leg.add(box(0.46,0.14,0.54,leather,0,-0.82,0.04));
      leg.add(box(0.48,0.05,0.56,leatherDark,0,-0.88,0.04));
      leg.add(box(0.44,0.06,0.20,leatherDark,0,-0.74,0.20));
    }
    const bow=new THREE.Group();
    const upper=box(0.10,0.80,0.10,wood,0,0.44,0.16),lower=box(0.10,0.80,0.10,wood,0,-0.44,0.16);
    upper.rotation.x=-0.42;lower.rotation.x=0.42;bow.add(upper,lower);
    bow.add(box(0.08,0.14,0.08,woodDark,0,0.82,0),box(0.08,0.14,0.08,woodDark,0,-0.82,0));
    bow.add(box(0.12,0.28,0.12,woodDark,0,0,0.28));
    bow.add(box(0.025,1.64,0.025,plastic(0xe5dcc6),0,0,0));
    rig.handR.add(aimed(bow));
    const quiver=new THREE.Group();quiver.position.set(-0.42,0.92,0.08);quiver.rotation.z=0.45;quiver.rotation.x=-0.25;
    quiver.add(box(0.20,0.56,0.20,leather,0,0,0),box(0.22,0.07,0.22,leatherDark,0,0.24,0),box(0.22,0.07,0.22,leatherDark,0,-0.24,0));
    for(const x of [-0.05,0,0.05]){quiver.add(box(0.03,0.44,0.03,wood,x,0.38,0),box(0.08,0.14,0.05,tealLight,x,0.62,0));}
    rig.body.add(quiver);
    return (f,time)=>{
      rig.root.visible=!f.dead;
      locks.rotation.z=Math.sin(time*2.4)*0.025;
      locks.rotation.x=Math.min(0.15,f.speedNow*0.02);
      skirt.forEach((panel,i)=>{panel.rotation.x=(i%2===0?1:-1)*Math.min(0.28,f.speedNow*0.03);});
    };
  },
};
