import * as THREE from "three";
import { formOf } from "../../sim/characters/valefor";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, glow, ward } from "./helpers";

const SUIT = 0x0d0d10;
const SHADOW = 0x070709;
const ARMOR = 0x16161b;
const RED = 0xff1e2d;
const BLUE = 0x7dd3fc;

/** Valefor — Darth Vader: capacete Sith, respirador, armadura, painel peitoral, capa e sabre vermelho. */
export const valeforVaderLook: LookDef = {
  frame: "balanced",
  scale: 1.02,
  skin: SUIT,
  torso: SUIT,
  arms: SUIT,
  legs: SHADOW,

  face(ctx, s) {
    ctx.fillStyle = "#111116";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#08080b";
    ctx.fillRect(0, 0, s, s * 0.18);
    ctx.fillRect(0, s * 0.82, s, s * 0.18);
    for (const side of [-1, 1]) {
      const cx = s * (0.5 + side * 0.18);
      const cy = s * 0.42;
      ctx.fillStyle = "#1c0709";
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.10, cy);
      ctx.lineTo(cx + s * 0.10 * side, cy - s * 0.06);
      ctx.lineTo(cx + s * 0.09 * side, cy + s * 0.09);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#b91c1c";
      ctx.beginPath();
      ctx.moveTo(cx - s * 0.055, cy + s * 0.015);
      ctx.lineTo(cx + s * 0.06 * side, cy - s * 0.025);
      ctx.lineTo(cx + s * 0.055 * side, cy + s * 0.055);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fecaca";
      ctx.fillRect(cx - s * 0.025, cy - s * 0.015, s * 0.035, s * 0.018);
    }
    ctx.fillStyle = "#1e1f25";
    ctx.beginPath();
    ctx.moveTo(s * 0.43, s * 0.52);
    ctx.lineTo(s * 0.57, s * 0.52);
    ctx.lineTo(s * 0.5, s * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#555b66";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * 0.455, s * (0.555 + i * 0.028), s * 0.09, s * 0.014);
    ctx.fillStyle = "#3b4048";
    ctx.fillRect(s * 0.24, s * 0.58, s * 0.07, s * 0.12);
    ctx.fillRect(s * 0.69, s * 0.58, s * 0.07, s * 0.12);
    ctx.strokeStyle = "#2a2c33";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    ctx.moveTo(s * 0.20, s * 0.50);
    ctx.lineTo(s * 0.36, s * 0.72);
    ctx.moveTo(s * 0.80, s * 0.50);
    ctx.lineTo(s * 0.64, s * 0.72);
    ctx.stroke();
  },

  chest(ctx, s) {
    ctx.fillStyle = "#0d0d10";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#16161b";
    ctx.fillRect(s * 0.12, s * 0.10, s * 0.76, s * 0.32);
    ctx.strokeStyle = "#2a2c33";
    ctx.lineWidth = s * 0.02;
    ctx.strokeRect(s * 0.14, s * 0.12, s * 0.72, s * 0.28);
    ctx.fillStyle = "#070709";
    ctx.fillRect(s * 0.34, s * 0.42, s * 0.32, s * 0.24);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(s * 0.37, s * 0.45, s * 0.05, s * 0.05);
    ctx.fillRect(s * 0.37, s * 0.53, s * 0.05, s * 0.05);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(s * 0.45, s * 0.45, s * 0.05, s * 0.05);
    ctx.fillStyle = "#cbd5e1";
    for (let i = 0; i < 3; i++) ctx.fillRect(s * 0.53, s * (0.45 + i * 0.06), s * 0.10, s * 0.035);
    ctx.fillStyle = "#16161b";
    ctx.fillRect(s * 0.14, s * 0.70, s * 0.72, s * 0.10);
    ctx.fillStyle = "#070709";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#0f0f13";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#18191f";
    for (let i = 0; i < 4; i++) ctx.fillRect(0, s * (0.16 + i * 0.15), s, s * 0.045);
    ctx.fillStyle = "#070709";
    ctx.fillRect(0, s * 0.72, s, s * 0.28);
    ctx.fillStyle = "#23252c";
    ctx.fillRect(s * 0.30, s * 0.78, s * 0.40, s * 0.05);
  },

  build(rig) {
    costume(rig, "valefor_vader", SUIT, SHADOW);
    belt(rig, SHADOW);
    boots(rig, 0x08080b);

    const suit = plastic(SUIT, { roughness: 0.82 });
    const armor = plastic(ARMOR, { roughness: 0.65, metalness: 0.25 });
    const helmetMat = plastic(0x131318, { roughness: 0.5, metalness: 0.3 });
    const helmetDark = plastic(0x09090c, { roughness: 0.6, metalness: 0.35 });
    const metal = plastic(0xb8c0cc, { metalness: 0.85, roughness: 0.25 });
    const gunmetal = plastic(0x4b5059, { metalness: 0.8, roughness: 0.3 });
    const glove = plastic(SHADOW, { roughness: 0.75 });
    const lens = new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0xef4444, emissiveIntensity: 2.4, roughness: 0.15 });
    const redPanel = glow(0xef4444);
    const greenPanel = glow(0x22c55e);
    const whitePanel = glow(0xcbd5e1);

    const helmet = new THREE.Group();
    rig.head.add(helmet);
    helmet.add(
      box(0.72, 0.22, 0.72, helmetMat, 0, 0.68, -0.02),
      box(0.64, 0.20, 0.66, helmetDark, 0, 0.82, -0.04),
      box(0.46, 0.12, 0.48, helmetMat, 0, 0.94, -0.06),
      box(0.74, 0.34, 0.64, helmetMat, 0, 0.46, -0.12),
      box(0.66, 0.10, 0.16, helmetDark, 0, 0.54, 0.32),
      box(0.56, 0.08, 0.10, helmetMat, 0, 0.44, 0.35),
      box(0.58, 0.44, 0.10, glove, 0, 0.24, 0.30),
      box(0.18, 0.16, 0.12, armor, 0, 0.18, 0.37),
      box(0.12, 0.12, 0.13, gunmetal, 0, 0.15, 0.38)
    );
    for (const side of [-1, 1]) {
      const flange = box(0.16, 0.34, 0.52, helmetMat, side * 0.42, 0.24, -0.06);
      flange.rotation.z = -side * 0.22;
      helmet.add(flange, box(0.18, 0.06, 0.54, helmetDark, side * 0.45, 0.08, -0.06));
      const eye = box(0.20, 0.13, 0.08, lens, side * 0.15, 0.34, 0.36);
      eye.rotation.z = side * -0.14;
      helmet.add(eye, box(0.22, 0.04, 0.09, helmetDark, side * 0.15, 0.41, 0.365));
      helmet.add(box(0.09, 0.14, 0.10, gunmetal, side * 0.26, 0.16, 0.34));
      const cheek = box(0.08, 0.18, 0.08, armor, side * 0.22, 0.26, 0.33);
      cheek.rotation.z = side * -0.25;
      helmet.add(cheek);
    }
    for (let i = 0; i < 3; i++) helmet.add(box(0.10, 0.022, 0.14, helmetDark, 0, 0.12 + i * 0.035, 0.385));
    helmet.add(box(0.84, 0.28, 0.12, helmetMat, 0, 0.26, -0.34));

    rig.body.add(
      box(0.92, 0.76, 0.52, suit, 0, 1.48, 0),
      box(0.84, 0.26, 0.56, armor, 0, 1.74, 0),
      box(0.74, 0.08, 0.58, helmetDark, 0, 1.62, 0.01),
      box(0.82, 0.05, 0.54, armor, 0, 1.24, 0),
      box(0.82, 0.05, 0.54, armor, 0, 1.17, 0),
      box(0.82, 0.05, 0.54, armor, 0, 1.10, 0)
    );
    const chestBox = new THREE.Group();
    chestBox.position.set(0, 1.40, 0.28);
    rig.body.add(chestBox);
    chestBox.add(box(0.30, 0.22, 0.08, helmetDark, 0, 0, 0));
    chestBox.add(
      box(0.05, 0.05, 0.05, redPanel, -0.09, 0.05, 0.04),
      box(0.05, 0.05, 0.05, redPanel, -0.09, -0.02, 0.04),
      box(0.05, 0.05, 0.05, greenPanel, -0.01, 0.05, 0.04),
      box(0.09, 0.03, 0.05, whitePanel, 0.08, 0.05, 0.04),
      box(0.09, 0.03, 0.05, whitePanel, 0.08, 0, 0.04),
      box(0.09, 0.03, 0.05, whitePanel, 0.08, -0.05, 0.04)
    );

    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      arm.add(box(0.52, 0.20, 0.54, armor, 0, 0.08, 0), box(0.54, 0.06, 0.56, helmetDark, 0, -0.03, 0));
    }
    rig.body.add(
      box(1.04, 0.16, 0.64, glove, 0, 1.92, -0.02),
      box(0.98, 0.08, 0.62, helmetDark, 0, 1.84, -0.02),
      box(0.20, 0.07, 0.06, metal, 0, 1.90, 0.30),
      box(0.10, 0.10, 0.07, gunmetal, 0, 1.90, 0.31),
      box(0.96, 0.14, 0.56, helmetDark, 0, 1.06, 0),
      box(0.18, 0.16, 0.58, metal, 0, 1.06, 0.01)
    );
    for (const side of [-1, 1]) rig.body.add(box(0.16, 0.14, 0.10, armor, side * 0.34, 1.06, 0.28), box(0.10, 0.05, 0.11, redPanel, side * 0.34, 1.08, 0.29));

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(
        box(0.50, 0.38, 0.50, suit, 0, -0.18, 0),
        box(0.52, 0.06, 0.52, armor, 0, -0.06, 0),
        box(0.52, 0.06, 0.52, armor, 0, -0.34, 0),
        box(0.47, 0.20, 0.47, glove, 0, -0.56, 0)
      );
    }
    for (const hand of [rig.handL, rig.handR]) hand.add(box(0.42, 0.24, 0.42, glove, 0, 0.02, 0));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(
        box(0.50, 0.62, 0.50, suit, 0, -0.28, 0),
        box(0.52, 0.46, 0.54, helmetDark, 0, -0.78, 0.02),
        box(0.54, 0.10, 0.58, armor, 0, -0.96, 0.04),
        box(0.52, 0.06, 0.54, gunmetal, 0, -0.66, 0.03)
      );
    }

    const cape = new THREE.Group();
    cape.position.set(0, 1.94, -0.34);
    rig.body.add(cape);
    const capeMat = plastic(0x08080b, { side: THREE.DoubleSide, roughness: 0.92 });
    const capeInner = plastic(0x121218, { side: THREE.DoubleSide, roughness: 0.9 });
    cape.add(box(0.98, 1.38, 0.07, capeMat, 0, -0.68, 0), box(0.78, 1.22, 0.03, capeInner, 0, -0.64, 0.04));
    const panels: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const panel = new THREE.Group();
      panel.position.set(side * 0.22, 0, 0);
      panel.add(box(0.36, 1.44, 0.07, capeMat, side * 0.38, -0.70, -0.02));
      panel.add(box(0.12, 1.20, 0.06, capeMat, side * 0.58, -0.60, -0.04));
      cape.add(panel);
      panels.push(panel);
    }

    const saber = new THREE.Group();
    saber.add(
      box(0.11, 0.11, 0.42, metal, 0, 0, 0.10),
      box(0.13, 0.13, 0.08, helmetDark, 0, 0, 0.34),
      box(0.12, 0.12, 0.12, gunmetal, 0, 0, -0.08),
      box(0.13, 0.13, 0.04, helmetDark, 0, 0, 0.02),
      box(0.13, 0.13, 0.04, helmetDark, 0, 0, 0.16),
      box(0.045, 0.045, 2.05, glow(RED), 0, 0, 1.38),
      box(0.022, 0.022, 1.95, plastic(0xfff1f2, { emissive: 0xffffff, emissiveIntensity: 1.5 }), 0, 0, 1.38)
    );
    rig.handR.add(saber);

    const forceGlow = glow(0x7c3aed);
    const forceAura = box(0.30, 0.30, 0.30, forceGlow, 0, 0.02, 0.18);
    forceAura.visible = false;
    rig.handL.add(forceAura);
    ward(rig, "pane", 0x1a0608, 0xef4444);

    return (f, time) => {
      const form = formOf(f);
      const saberGlow = saber.children[5];
      const bladeMaterial = (saberGlow as THREE.Mesh).material as THREE.MeshStandardMaterial;
      const saberColor = form === "luz" ? BLUE : RED;
      bladeMaterial.color.setHex(saberColor);
      bladeMaterial.emissive.setHex(saberColor);
      bladeMaterial.emissiveIntensity = (form === "shiva" ? 3.4 : 2.4) + Math.sin(time * 8) * 0.35;
      lens.emissive.setHex(form === "luz" ? BLUE : 0xef4444);
      lens.emissiveIntensity = (form === "shiva" ? 3.2 : 2.2) + Math.sin(time * 7) * 0.35;
      redPanel.emissiveIntensity = 1.8 + Math.sin(time * 7) * 0.7;
      greenPanel.emissiveIntensity = 1.8 + Math.cos(time * 5) * 0.6;
      whitePanel.emissiveIntensity = 1.4 + Math.sin(time * 4) * 0.3;
      forceAura.visible = form === "shiva" || f.anim.name === "whip";
      forceGlow.emissive.setHex(form === "luz" ? BLUE : 0x7c3aed);
      forceAura.scale.setScalar(0.9 + Math.sin(time * 10) * 0.25);
      cape.rotation.x = 0.08 + Math.min(0.55, f.speedNow * 0.05) + Math.sin(time * 2.1) * 0.03;
      const open = form === "shiva" ? 1.35 : 1;
      panels.forEach((panel, i) => {
        const side = i === 0 ? -1 : 1;
        panel.rotation.y = side * (0.06 + Math.sin(time * (form === "shiva" ? 8 : 2)) * (form === "shiva" ? 0.25 : 0.04));
        panel.scale.setScalar(open);
      });
    };
  },
};
