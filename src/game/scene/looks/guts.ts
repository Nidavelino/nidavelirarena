import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, eyes, hair, boots, belt, blade, glow } from "./helpers";

/** Espadashin: espadachim medieval sombrio, cabelo espetado com mecha branca, armadura pesada e capa rasgada. */
export const gutsLook: LookDef = {
  frame: "strong",
  scale: 1.1,
  skin: 0xdfb99f,
  torso: 0x222329,
  arms: 0xdfb99f,
  legs: 0x1c1d22,
  face(ctx, s) {
    ctx.fillStyle = "#dfb99f"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#18181c";
    ctx.fillRect(s * 0.16, s * 0.40, s * 0.24, s * 0.08);
    ctx.fillRect(s * 0.60, s * 0.40, s * 0.24, s * 0.08);
    for (const x of [0.28, 0.72]) {
      ctx.fillStyle = "#1a1412"; ctx.fillRect(s * (x - 0.10), s * 0.48, s * 0.20, s * 0.08);
      ctx.fillStyle = "#e8eef2"; ctx.fillRect(s * (x - 0.07), s * 0.50, s * 0.14, s * 0.05);
      ctx.fillStyle = "#2b2628"; ctx.fillRect(s * (x - 0.02), s * 0.50, s * 0.04, s * 0.05);
    }
    ctx.fillStyle = "#b8896e"; ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.12);
    ctx.fillStyle = "#7a4f3f"; ctx.fillRect(s * 0.38, s * 0.72, s * 0.24, s * 0.04);
    ctx.strokeStyle = "#8f4338"; ctx.lineWidth = s * 0.022;
    ctx.beginPath(); ctx.moveTo(s * 0.32, s * 0.53); ctx.lineTo(s * 0.40, s * 0.57);
    ctx.moveTo(s * 0.84, s * 0.52); ctx.lineTo(s * 0.76, s * 0.60); ctx.stroke();
    ctx.strokeStyle = "#9e1b24"; ctx.lineWidth = s * 0.018;
    ctx.beginPath(); ctx.moveTo(s * 0.11, s * 0.48); ctx.lineTo(s * 0.15, s * 0.58);
    ctx.lineTo(s * 0.11, s * 0.68); ctx.lineTo(s * 0.07, s * 0.58); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "#17161a";
    for (let i = 0; i < 7; i++) ctx.fillRect(s * (0.05 + i * 0.13), 0, s * 0.11, s * (0.22 + (i % 2) * 0.08));
    ctx.fillStyle = "#e2e4e8";
    ctx.fillRect(s * 0.42, 0, s * 0.1, s * 0.34);
    ctx.fillRect(0, 0, s * 0.12, s * 0.46);
    ctx.fillRect(s * 0.88, 0, s * 0.12, s * 0.46);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#2c2e36"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1d1e24";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * 0.12, s * (0.12 + i * 0.2), s * 0.76, s * 0.05);
    ctx.strokeStyle = "#5c3d26"; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(s * 0.15, s * 0.1); ctx.lineTo(s * 0.85, s * 0.9);
    ctx.moveTo(s * 0.85, s * 0.1); ctx.lineTo(s * 0.15, s * 0.9); ctx.stroke();
    ctx.fillStyle = "#9ba2ae"; ctx.fillRect(s * 0.44, s * 0.42, s * 0.12, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#dfb99f"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#c9c0b1"; ctx.fillRect(0, s * 0.32, s, s * 0.36);
  },
  build(rig) {
    costume(rig, "guts", 0x222329, 0x5c3d26);
    const skinMat = plastic(0xdfb99f);
    const plateMat = plastic(0x464954, { metalness: 0.65, roughness: 0.45 });
    const darkPlate = plastic(0x262830, { metalness: 0.6, roughness: 0.5 });
    const leatherMat = plastic(0x5c3d26, { roughness: 0.85 });
    const darkLeather = plastic(0x3a2618, { roughness: 0.9 });
    const clothMat = plastic(0x141419, { roughness: 0.95 });
    const bandageMat = plastic(0xc9c0b1, { roughness: 0.9 });
    const metalTrim = plastic(0x8f96a3, { metalness: 0.8, roughness: 0.3 });
    const hairBlack = plastic(0x151419);
    const hairWhite = plastic(0xe6e8ed);
    rig.head.add(box(0.74, 0.22, 0.74, hairBlack, 0, 0.66, -0.02));
    rig.head.add(box(0.74, 0.54, 0.16, hairBlack, 0, 0.36, -0.32));
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 4), hairBlack);
      spike.position.set(i * 0.14, 0.86, -0.04 + Math.abs(i) * 0.03);
      spike.rotation.z = -i * 0.18; spike.rotation.x = -0.15; rig.head.add(spike);
    }
    rig.head.add(box(0.12, 0.28, 0.1, hairWhite, 0.08, 0.58, 0.32));
    rig.head.add(box(0.08, 0.12, 0.1, hairWhite, 0.12, 0.44, 0.33));
    rig.body.add(box(0.86, 0.22, 0.72, clothMat, 0, 2.16, 0.02));
    rig.body.add(box(0.12, 0.12, 0.1, metalTrim, 0, 2.18, 0.36));
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      arm.add(box(0.44, 0.34, 0.44, bandageMat, 0, -0.25, 0));
      arm.add(box(0.58, 0.26, 0.62, plateMat, side * 0.06, 0.04, 0));
      arm.add(box(0.50, 0.14, 0.54, darkPlate, side * 0.08, 0.20, 0));
      arm.add(box(0.42, 0.14, 0.48, plateMat, side * 0.12, 0.32, 0));
      for (let r = -1; r <= 1; r++) arm.add(box(0.08, 0.08, 0.08, metalTrim, side * 0.32, 0.08, r * 0.18));
      arm.add(box(0.47, 0.06, 0.47, leatherMat, 0, -0.08, 0));
      arm.add(box(0.47, 0.06, 0.47, leatherMat, 0, -0.38, 0));
    }
    rig.armL.add(box(0.48, 0.38, 0.48, plateMat, 0, -0.68, 0));
    rig.armL.add(box(0.50, 0.08, 0.50, metalTrim, 0, -0.52, 0));
    rig.handL.add(box(0.42, 0.36, 0.42, darkPlate, 0, -0.02, 0));
    rig.armR.add(box(0.46, 0.14, 0.46, darkLeather, 0, -0.62, 0));
    rig.handR.add(box(0.44, 0.34, 0.44, darkLeather, 0, -0.02, 0));
    rig.body.add(box(0.98, 0.72, 0.56, darkPlate, 0, 1.66, 0));
    for (let i = 0; i < 3; i++) rig.body.add(box(0.84, 0.14, 0.58, plateMat, 0, 1.42 - i * 0.16, 0.02));
    for (const dir of [-1, 1]) {
      const strap = box(0.11, 0.88, 0.08, leatherMat, dir * 0.08, 1.72, 0.30);
      strap.rotation.z = dir * 0.42; rig.body.add(strap);
    }
    rig.body.add(box(0.18, 0.18, 0.1, metalTrim, 0, 1.72, 0.32));
    rig.body.add(box(1.04, 0.14, 0.60, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.16, 0.62, metalTrim, 0, 1.06, 0.01));
    rig.body.add(box(0.24, 0.30, 0.22, leatherMat, -0.44, 0.92, 0.22));
    rig.body.add(box(0.22, 0.28, 0.20, darkLeather, 0.46, 0.92, 0.20));
    rig.body.add(box(0.34, 0.44, 0.10, darkLeather, 0, 0.80, 0.28));
    for (let i = 0; i < 3; i++) {
      const lace1 = box(0.22, 0.04, 0.03, leatherMat, 0, 0.94 - i * 0.11, 0.34);
      lace1.rotation.z = 0.35;
      const lace2 = box(0.22, 0.04, 0.03, leatherMat, 0, 0.94 - i * 0.11, 0.34);
      lace2.rotation.z = -0.35; rig.body.add(lace1, lace2);
    }
    rig.body.add(box(0.07, 0.26, 0.07, metalTrim, -0.22, 0.86, 0.26));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.48, 0.36, 0.50, darkPlate, 0, -0.22, 0.02));
      leg.add(box(0.50, 0.14, 0.52, plateMat, 0, -0.34, 0.03));
      leg.add(box(0.50, 0.22, 0.54, plateMat, 0, -0.56, 0.04));
      leg.add(box(0.48, 0.28, 0.50, darkPlate, 0, -0.74, 0.03));
      leg.add(box(0.52, 0.12, 0.54, leatherMat, 0, -0.86, 0.02));
      leg.add(box(0.52, 0.24, 0.60, plateMat, 0, -1.00, 0.06));
      leg.add(box(0.54, 0.10, 0.62, metalTrim, 0, -1.06, 0.07));
    }
    const cape = new THREE.Group();
    cape.position.set(0, 2.12, -0.32);
    cape.add(box(1.04, 1.25, 0.07, clothMat, 0, -0.62, 0));
    for (let i = -3; i <= 3; i++) {
      const len = 0.35 + ((i + 3) % 2) * 0.26;
      cape.add(box(0.12, len, 0.06, clothMat, i * 0.14, -1.24 - len * 0.35, 0));
    }
    rig.body.add(cape);
    const sword = blade(0x868c96, 2.7, 0.52);
    rig.handR.add(sword);
    // Alongamento do cabo e segunda mão: as duas mãos ficam presas ao mesmo punho.
    sword.add(box(0.12, 0.12, 0.62, darkLeather, 0, 0, -0.30));
    sword.add(box(0.18, 0.22, 0.16, plateMat, 0, 0, -0.62));
    rig.handL.visible = false;
    const supportHand = new THREE.Group();
    supportHand.position.set(0, 0, -0.48);
    supportHand.rotation.x = -0.18;
    supportHand.add(box(0.25, 0.24, 0.23, skinMat, 0, -0.02, 0));
    supportHand.add(box(0.29, 0.10, 0.25, plateMat, 0, -0.12, 0));
    sword.add(supportHand);
    const backHilt = new THREE.Group();
    backHilt.position.set(-0.26, 2.06, -0.36); backHilt.rotation.z = -0.42;
    backHilt.add(box(0.12, 0.85, 0.12, bandageMat, 0, 0.2, 0));
    backHilt.add(box(0.18, 0.22, 0.18, plateMat, 0, 0.72, 0));
    rig.body.add(backHilt);
    const spark = glow(0x9fd8ff);
    const edge = box(0.11, 0.08, 2.4, spark, 0, 0.18, 1.7); sword.add(edge);
    const arcs: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const a = box(0.06, 0.34, 0.06, spark, 0, 0, 0.7 + i * 0.55);
      sword.add(a); arcs.push(a);
    }
    return (f, time) => {
      const on = f.statuses.some((s) => s.kind === "dragonpower");
      spark.emissiveIntensity = on ? 3.2 + Math.sin(time * 32) * 0.9 : 0.25;
      for (let i = 0; i < arcs.length; i++) {
        const a = arcs[i]; if (!a) continue;
        a.visible = on;
        a.position.y = Math.sin(time * 42 + i * 1.8) * 0.32;
        a.rotation.x = time * 22 + i;
        a.rotation.z = Math.cos(time * 28 + i) * 0.6;
      }
      cape.rotation.x = 0.08 + Math.min(0.65, f.speedNow * 0.055) + Math.sin(time * 2.2) * 0.03;
    };
  },
};
