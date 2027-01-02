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
const glow = (color: number) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2 });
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
  for (const [x, y] of [[0.25, 0.6], [0.3, 0.63], [0.7, 0.6], [0.75, 0.63]] as const) ctx.fillRect(s * x, s * y, s * 0.02, s * 0.02);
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

/** Draella Arqueóloga: exploradora de regata turquesa, shorts de couro e pistolas duplas. */
export const draellaArqueologaLook: LookDef = {
  frame: "slender", scale: 0.95, skin: 0xe8bfa0, torso: 0x1e8a8a, arms: 0xe8bfa0, legs: 0xe8bfa0,
  face(ctx, s) {
    ctx.fillStyle="#e8bfa0";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#362012";ctx.fillRect(s*.20,s*.36,s*.18,s*.03);ctx.fillRect(s*.62,s*.36,s*.18,s*.03);
    for(const x of [.31,.69]){ctx.fillStyle="#241c18";ctx.fillRect(s*(x-.10),s*.41,s*.20,s*.085);ctx.fillStyle="#fff";ctx.fillRect(s*(x-.08),s*.43,s*.16,s*.055);ctx.fillStyle="#4a2e1b";ctx.fillRect(s*(x-.045),s*.43,s*.09,s*.055);ctx.fillStyle="#1c1008";ctx.fillRect(s*(x-.02),s*.43,s*.04,s*.055);}
    ctx.fillStyle="#d1a586";ctx.fillRect(s*.48,s*.54,s*.04,s*.08);ctx.fillStyle="#b87468";ctx.fillRect(s*.42,s*.70,s*.16,s*.025);
    ctx.fillStyle="#4a2c18";ctx.fillRect(0,0,s,s*.20);ctx.fillRect(0,0,s*.14,s*.65);ctx.fillRect(s*.86,0,s*.14,s*.65);
    ctx.fillStyle="#301b0e";ctx.fillRect(s*.16,s*.06,s*.38,s*.12);ctx.fillRect(s*.46,s*.04,s*.22,s*.08);
  },
  chest(ctx,s){ctx.fillStyle="#e8bfa0";ctx.fillRect(0,0,s,s);ctx.fillStyle="#f5f5f0";ctx.fillRect(s*.18,0,s*.64,s*.52);ctx.beginPath();ctx.moveTo(s*.18,0);ctx.lineTo(s*.34,s*.48);ctx.lineTo(s*.50,s*.58);ctx.lineTo(s*.66,s*.48);ctx.lineTo(s*.82,0);ctx.closePath();ctx.fill();ctx.fillStyle="#deded8";ctx.fillRect(s*.16,s*.48,s*.68,s*.07);ctx.fillStyle="#4a3220";ctx.fillRect(s*.22,s*.64,s*.07,s*.36);ctx.fillRect(s*.72,s*.64,s*.07,s*.36);},
  sleeve(ctx,s){ctx.fillStyle="#e8bfa0";ctx.fillRect(0,0,s,s);ctx.fillStyle="#1c1816";ctx.fillRect(0,s*.62,s,s*.38);},
  build(rig){
    costume(rig,"lara",0xf5f5f0,0x4a3220);
    const skin=plastic(0xe8bfa0),hair=plastic(0x4a2c18,{roughness:.88}),hairDark=plastic(0x301b0e,{roughness:.88});
    const white=plastic(0xf5f5f0,{roughness:0.82}),whiteTrim=plastic(0xd8d8d0),shorts=plastic(0x5c4028),shortsDark=plastic(0x3e2a18);
    const leather=plastic(0x4a3220),leatherDark=plastic(0x2e1f14),glove=plastic(0x1c1816);
    const metal=plastic(0x9ca3af,{metalness:.75,roughness:.3}),gunMetal=plastic(0x525866,{metalness:.8,roughness:.25}),gunDark=plastic(0x23262c);
    const muzzle=glow(0xffaa00);
    const locks=new THREE.Group();rig.head.add(locks);
    locks.add(box(.78,.22,.78,hair,0,.66,-.02),box(.72,.42,.22,hairDark,0,.36,-.34));
    locks.add(box(.24,.16,.12,hair,-.16,.56,.34),box(.14,.24,.12,hairDark,-.28,.46,.34),box(.16,.14,.12,hair,.20,.58,.34));
    for(const side of [-1,1]){locks.add(box(.12,.42,.16,hair,side*.40,.36,-.08),box(.10,.30,.12,hairDark,side*.38,.20,.08));}
    const pony= new THREE.Group();pony.position.set(0,.52,-.38);locks.add(pony);
    pony.add(box(.22,.22,.22,hairDark,0,.02,-.04));
    for(let i=0;i<6;i++)pony.add(box(.26-i*.02,.26,.26,i%2===0?hair:hairDark,0,-.16-i*.22,-.06-Math.sin(i*.6)*.06));
    rig.body.add(box(.84,.68,.52,skin,0,1.62,0));
    // Cropped branco: cobre o busto e termina acima da cintura, deixando o abdômen à mostra.
    rig.body.add(box(.82,.36,.55,white,0,1.79,.01),box(.84,.07,.56,whiteTrim,0,1.60,.01));
    for(const side of [-1,1])rig.body.add(box(.11,.34,.54,white,side*.32,1.80,.01));
    rig.body.add(box(.10,.10,.04,plastic(0xd49d82),0,1.43,.29));
    for(const hand of [rig.handL,rig.handR])hand.add(box(.44,.24,.44,glove,0,.02,0));
    rig.body.add(box(.94,.16,.56,leather,0,1.06,0),box(.18,.16,.58,metal,0,1.06,.01),box(.90,.30,.54,shorts,0,.84,0));
    for(const side of [-1,1])rig.body.add(box(.08,.22,.24,shortsDark,side*.46,.82,.04));
    for(const leg of [rig.legL,rig.legR]){
      leg.add(box(.46,.18,.50,shorts,0,-.08,0),box(.42,.40,.44,skin,0,-.37,0),box(.40,.28,.42,skin,0,-.68,0));
      leg.add(box(.48,.045,.52,shortsDark,0,-.18,.01));
      leg.add(box(.48,.09,.52,leather,0,-.26,0),box(.48,.09,.52,leather,0,-.46,0),box(.14,.32,.20,leatherDark,.26,-.36,.04),box(.10,.10,.06,metal,0,-.36,.27));
      leg.add(box(.46,.40,.50,leather,0,-.88,.02),box(.48,.10,.56,leatherDark,0,-1.04,.04),box(.48,.06,.52,leatherDark,0,-.78,.03),box(.12,.12,.06,metal,.24,-.86,.10));
    }
    const flashes:THREE.Mesh[]=[];
    for(const hand of [rig.handL,rig.handR]){
      const gun=new THREE.Group();gun.add(box(.10,.12,.52,gunMetal,0,.05,.28),box(.08,.06,.46,gunDark,0,.11,.26),box(.09,.26,.12,gunDark,0,-.10,.05),box(.06,.06,.10,gunMetal,0,-.02,.14));
      const flash=box(.14,.14,.16,muzzle,0,.05,.60);flash.visible=false;gun.add(flash);flashes.push(flash);hand.add(aimed(gun));
    }
    rig.body.add(box(.20,.24,.18,leather,-.48,1.05,.12),box(.22,.08,.20,shorts,-.48,1.18,.12),box(.18,.20,.16,leather,.48,1.02,.1));
    return(f,time)=>{
      rig.root.visible=!f.dead;pony.rotation.x=.1+Math.min(.6,f.speedNow*.05)+Math.sin(time*3)*.05;pony.rotation.z=Math.sin(time*2.2)*.04;locks.rotation.z=Math.sin(time*2.4)*.02;
      const shooting=["shoot","tiro","pistol"].includes(f.anim.name);for(const flash of flashes)flash.visible=shooting&&Math.sin(time*45)>0;muzzle.emissiveIntensity=shooting?3.5+Math.sin(time*40)*1.2:1.2;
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


/** Claire Médica da Peste: sobretudo escuro, máscara de bico e cicatrizes alquímicas verdes. */
export const clairePesteLook: LookDef = {
  frame: "slender",
  scale: 0.8,
  skin: 0x2e2420,
  torso: 0x1d191c,
  arms: 0x1d191c,
  legs: 0x1d191c,
  face(ctx, s) {
    ctx.fillStyle = "#2e2420";
    ctx.fillRect(0, 0, s, s);
  },
  build(rig) {
    const coat = plastic(0x1d191c), leather = plastic(0x2e2420), mask = plastic(0xd8c9a8);
    const wine = plastic(0x6d1a30), black = plastic(0x0c0a0c);
    const brass = plastic(0xb8914a, { metalness: 0.7 });
    const glass = new THREE.MeshStandardMaterial({ color: 0x300008, emissive: 0xff1a3c, emissiveIntensity: 1.2 });
    const green = new THREE.MeshStandardMaterial({ color: 0x0a3010, emissive: 0x39ff5a, emissiveIntensity: 2 });
    const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    };

    rig.head.add(
      box(0.66, 0.64, 0.6, leather, 0, 0.34, -0.02),
      box(0.5, 0.1, 0.48, leather, 0, 0.68, -0.02),
      box(0.56, 0.14, 0.52, leather, 0, 0, -0.02),
      box(0.92, 0.07, 0.88, black, 0, 0.7, -0.02),
      box(0.54, 0.3, 0.52, black, 0, 0.87, -0.02),
      box(0.56, 0.07, 0.54, wine, 0, 0.76, -0.02),
      box(0.46, 0.42, 0.05, mask, 0, 0.34, 0.3),
    );
    for (const [w, h, z, y] of [[0.24, 0.22, 0.42, 0.3], [0.17, 0.16, 0.62, 0.22], [0.09, 0.1, 0.78, 0.12]] as const) {
      const part = box(w, h, 0.24, mask, 0, y, z);
      part.rotation.x = 0.3;
      rig.head.add(part);
    }
    for (const side of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.05, 10), brass);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 10), glass);
      for (const m of [rim, lens]) {
        m.rotation.x = Math.PI / 2;
        m.position.set(side * 0.14, 0.44, 0.34);
        rig.head.add(m);
      }
    }

    rig.body.add(box(0.8, 0.22, 0.6, leather, 0, 2.02, 0), box(0.98, 0.11, 0.57, leather, 0, 1.1, 0), box(0.15, 0.14, 0.6, brass, 0, 1.1, 0));
    for (let i = 0; i < 3; i++) rig.body.add(box(0.09, 0.2, 0.09, glass, 0.18 + i * 0.12, 0.95, 0.31));
    const tails = group(rig.body, 0, 1.08, -0.3);
    tails.add(box(1.0, 0.8, 0.08, coat, 0, -0.4, 0), box(0.04, 0.8, 0.09, wine, 0, -0.4, 0));
    for (const side of [-1, 1]) rig.body.add(box(0.1, 0.72, 0.56, coat, side * 0.46, 0.73, 0));
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.36, 0.2, 0.36, leather, 0, -0.7, 0));
    for (const hand of [rig.handL, rig.handR]) hand.add(box(0.29, 0.27, 0.29, leather));

    for (const leg of [rig.legL, rig.legR]) leg.add(box(0.46, 0.46, 0.5, leather, 0, -0.84, 0.02));

    const scars: THREE.Group[] = [];
    const scar = (p: THREE.Object3D, x: number, y: number, z: number, len: number, angle: number) => {
      const g = group(p, x, y, z);
      g.rotation.z = angle;
      g.add(box(len, 0.035, 0.025, green));
      for (let i = -1; i <= 1; i++) g.add(box(0.03, 0.14, 0.025, green, i * len * 0.32, 0, 0));
      scars.push(g);
    };
    scar(rig.head, -0.04, 0.55, 0.34, 0.42, 0.35);
    scar(rig.body, -0.1, 1.72, 0.32, 0.65, 0.7);
    scar(rig.body, 0.18, 1.38, 0.32, 0.4, -0.45);
    scar(rig.armL, 0, -0.42, 0.2, 0.36, 0.6);
    scar(rig.armR, 0, -0.3, 0.2, 0.36, -0.7);
    scar(rig.legL, 0, -0.4, 0.23, 0.34, -0.5);
    scar(rig.legR, 0, -0.55, 0.23, 0.34, 0.45);

    const tool = group(rig.handR, 0, 0, 0.25);
    tool.add(box(0.12, 0.12, 0.4, glass), box(0.18, 0.18, 0.04, brass, 0, 0, -0.21), box(0.03, 0.03, 0.4, brass, 0, 0, 0.38));

    let mix = 0, small = 0;
    return (f, time, dt) => {
      tool.visible = !rig.showingFlask && !f.dead && !["cast","throw","slash2","inject"].includes(f.anim.name);
      const big = !rig.showingFlask && f.statuses.some((st) => st.kind === "wolf");
      const child = f.statuses.some((st) => st.kind === "child");
      mix += ((big ? 1 : 0) - mix) * (1 - Math.exp(-9 * dt));
      small += ((child ? 1 : 0) - small) * (1 - Math.exp(-10 * dt));
      for (const g of scars) {
        g.visible = mix > 0.05;
        g.scale.setScalar(Math.max(0.001, mix));
      }
      green.emissiveIntensity = 2 + Math.sin(time * 6) * 0.6;
      tails.rotation.x = 0.05 + f.speedNow * 0.06 + Math.sin(time * 2) * 0.04;
      rig.grow = (1 + mix * 0.8) * (1 - small * 0.42);
      rig.head.scale.setScalar(1 + small * 0.35);
      tool.scale.setScalar(1 - small * 0.5);
      rig.torso.scale.set(1 + mix * 0.3, 1 + mix * 0.06, 1 + mix * 0.22);
      rig.armL.scale.set(1 + mix * 0.4, 1 + mix * 0.18, 1 + mix * 0.4);
      rig.armR.scale.copy(rig.armL.scale);
    };
  },
};
