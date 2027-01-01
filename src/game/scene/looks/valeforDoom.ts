import * as THREE from "three";
import { formOf } from "../../sim/characters/valefor";
import { box, plastic, type LookDef } from "../rig";
import { blade, costume, glow, ward } from "./helpers";

const TUNIC_GREEN = 0x1b4d2e;
const TUNIC_DARK = 0x102e1b;
const CAPE_GREEN = 0x143a22;
const CAPE_SHADOW = 0x0a1f12;
const STEEL_LIGHT = 0xc2cad6;
const STEEL_MID = 0x8c96a6;
const STEEL_DARK = 0x4b5360;
const GOLD = 0xd4af37;
const LEATHER = 0x2b2118;
const GREEN_GLOW = 0x22c55e;
const GREEN_LIGHT = 0x86efac;

/** Valefor — Doutor Destino: capuz verde, máscara de ferro, armadura de aço e magia esmeralda. */
export const valeforDoomLook: LookDef = {
  frame: "balanced",
  scale: 1.03,
  skin: STEEL_MID,
  torso: TUNIC_GREEN,
  arms: TUNIC_GREEN,
  legs: STEEL_DARK,

  face(ctx, s) {
    ctx.fillStyle = "#08130c";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#aeb7c4";
    ctx.beginPath();
    ctx.moveTo(s * 0.20, s * 0.16);
    ctx.lineTo(s * 0.80, s * 0.16);
    ctx.lineTo(s * 0.76, s * 0.68);
    ctx.lineTo(s * 0.50, s * 0.86);
    ctx.lineTo(s * 0.24, s * 0.68);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#7f8998";
    ctx.fillRect(s * 0.20, s * 0.16, s * 0.12, s * 0.54);
    ctx.fillRect(s * 0.68, s * 0.16, s * 0.12, s * 0.54);
    ctx.fillStyle = "#d5dce6";
    ctx.fillRect(s * 0.24, s * 0.18, s * 0.52, s * 0.10);
    ctx.fillStyle = "#4b5360";
    ctx.beginPath();
    ctx.moveTo(s * 0.24, s * 0.34);
    ctx.lineTo(s * 0.48, s * 0.40);
    ctx.lineTo(s * 0.48, s * 0.44);
    ctx.lineTo(s * 0.24, s * 0.39);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.76, s * 0.34);
    ctx.lineTo(s * 0.52, s * 0.40);
    ctx.lineTo(s * 0.52, s * 0.44);
    ctx.lineTo(s * 0.76, s * 0.39);
    ctx.fill();
    for (const side of [-1, 1]) {
      const cx = s * (0.5 + side * 0.14);
      ctx.fillStyle = "#0c1f12";
      ctx.fillRect(cx - s * 0.07, s * 0.41, s * 0.14, s * 0.065);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(cx - s * 0.045, s * 0.425, s * 0.09, s * 0.04);
      ctx.fillStyle = "#dcfce7";
      ctx.fillRect(cx - s * 0.015, s * 0.435, s * 0.03, s * 0.02);
    }
    ctx.fillStyle = "#8c96a6";
    ctx.fillRect(s * 0.47, s * 0.46, s * 0.06, s * 0.16);
    ctx.fillStyle = "#4b5360";
    ctx.fillRect(s * 0.485, s * 0.60, s * 0.03, s * 0.04);
    ctx.fillStyle = "#3a404b";
    ctx.fillRect(s * 0.38, s * 0.68, s * 0.24, s * 0.09);
    ctx.fillStyle = "#1a1e24";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * 0.40, s * (0.695 + i * 0.018), s * 0.20, s * 0.008);
    ctx.fillStyle = "#e2e8f0";
    for (const [rx, ry] of [[0.26, 0.24], [0.74, 0.24], [0.28, 0.60], [0.72, 0.60], [0.50, 0.24]] as const) {
      ctx.fillRect(s * rx, s * ry, s * 0.03, s * 0.03);
    }
  },

  chest(ctx, s) {
    ctx.fillStyle = "#1b4d2e";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#8c96a6";
    ctx.fillRect(s * 0.24, 0, s * 0.52, s * 0.18);
    ctx.fillStyle = "#c2cad6";
    ctx.fillRect(s * 0.28, 0, s * 0.44, s * 0.08);
    ctx.fillStyle = "#aeb7c4";
    ctx.fillRect(s * 0.26, s * 0.18, s * 0.48, s * 0.44);
    ctx.fillStyle = "#7f8998";
    ctx.fillRect(s * 0.28, s * 0.48, s * 0.44, s * 0.12);
    ctx.fillStyle = "#4b5360";
    ctx.fillRect(s * 0.49, s * 0.18, s * 0.02, s * 0.42);
    ctx.fillStyle = "#e2e8f0";
    for (const [bx, by] of [[0.31, 0.24], [0.67, 0.24], [0.31, 0.42], [0.67, 0.42]] as const) {
      ctx.fillRect(s * bx, s * by, s * 0.04, s * 0.04);
    }
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(s * 0.43, s * 0.30, s * 0.14, s * 0.10);
    ctx.fillStyle = "#102e1b";
    ctx.fillRect(s * 0.46, s * 0.33, s * 0.08, s * 0.04);
    ctx.fillStyle = "#102e1b";
    ctx.fillRect(0, s * 0.62, s * 0.28, s * 0.38);
    ctx.fillRect(s * 0.72, s * 0.62, s * 0.28, s * 0.38);
    ctx.fillStyle = "#2b2118";
    ctx.fillRect(0, s * 0.84, s, s * 0.16);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(s * 0.42, s * 0.86, s * 0.16, s * 0.11);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#1b4d2e";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#8c96a6";
    ctx.fillRect(0, s * 0.46, s, s * 0.36);
    ctx.fillStyle = "#c2cad6";
    ctx.fillRect(0, s * 0.52, s, s * 0.10);
    ctx.fillStyle = "#4b5360";
    ctx.fillRect(0, s * 0.74, s, s * 0.08);
    ctx.fillStyle = "#aeb7c4";
    ctx.fillRect(0, s * 0.82, s, s * 0.18);
  },

  build(rig) {
    costume(rig, "valefor_doom", TUNIC_GREEN, STEEL_MID);
    const greenMat = plastic(TUNIC_GREEN, { roughness: 0.85 });
    const greenDark = plastic(TUNIC_DARK, { roughness: 0.88 });
    const capeMat = plastic(CAPE_GREEN, { side: THREE.DoubleSide, roughness: 0.9 });
    const capeDark = plastic(CAPE_SHADOW, { side: THREE.DoubleSide, roughness: 0.92 });
    const steelLight = plastic(STEEL_LIGHT, { metalness: 0.82, roughness: 0.25 });
    const steelMid = plastic(STEEL_MID, { metalness: 0.78, roughness: 0.3 });
    const steelDark = plastic(STEEL_DARK, { metalness: 0.7, roughness: 0.4 });
    const goldMat = plastic(GOLD, { metalness: 0.75, roughness: 0.28 });
    const leatherMat = plastic(LEATHER, { roughness: 0.85 });
    const greenGlow = glow(GREEN_GLOW);
    const greenLightGlow = glow(GREEN_LIGHT);
    const eyeGlow = new THREE.MeshStandardMaterial({ color: 0x14532d, emissive: GREEN_GLOW, emissiveIntensity: 2.6, roughness: 0.15 });

    const hood = new THREE.Group();
    rig.head.add(hood);
    hood.add(
      box(0.84, 0.24, 0.84, greenMat, 0, 0.68, -0.04),
      box(0.80, 0.72, 0.20, greenDark, 0, 0.30, -0.36),
      box(0.84, 0.18, 0.26, greenMat, 0, 0.78, -0.18)
    );
    for (const side of [-1, 1]) hood.add(
      box(0.16, 0.74, 0.72, greenMat, side * 0.40, 0.32, -0.04),
      box(0.12, 0.64, 0.14, greenDark, side * 0.34, 0.30, 0.28)
    );
    hood.add(box(0.68, 0.52, 0.10, plastic(0x060d08), 0, 0.34, 0.27));

    const mask = new THREE.Group();
    rig.head.add(mask);
    mask.add(
      box(0.56, 0.16, 0.08, steelLight, 0, 0.52, 0.34),
      box(0.48, 0.34, 0.08, steelMid, 0, 0.28, 0.35),
      box(0.16, 0.34, 0.06, steelDark, 0, 0.28, 0.36),
      box(0.24, 0.10, 0.07, steelDark, 0, 0.12, 0.37),
      box(0.42, 0.08, 0.06, steelLight, 0, 0.05, 0.35)
    );
    for (const side of [-1, 1]) {
      const eye = box(0.15, 0.06, 0.06, eyeGlow, side * 0.14, 0.40, 0.37);
      eye.rotation.z = side * -0.18;
      mask.add(eye, box(0.08, 0.28, 0.08, steelLight, side * 0.27, 0.26, 0.33), box(0.04, 0.04, 0.05, goldMat, side * 0.25, 0.46, 0.36));
    }
    for (let i = 0; i < 3; i++) mask.add(box(0.20, 0.014, 0.08, plastic(0x101318), 0, 0.10 + i * 0.025, 0.38));

    rig.body.add(
      box(0.70, 0.20, 0.54, steelMid, 0, 1.94, 0),
      box(0.64, 0.10, 0.56, steelLight, 0, 2.02, 0),
      box(0.88, 0.74, 0.52, greenMat, 0, 1.50, 0),
      box(0.62, 0.42, 0.56, steelMid, 0, 1.64, 0),
      box(0.56, 0.14, 0.58, steelLight, 0, 1.82, 0),
      box(0.58, 0.12, 0.57, steelDark, 0, 1.42, 0),
      box(0.18, 0.14, 0.60, goldMat, 0, 1.60, 0.01),
      box(0.94, 0.16, 0.62, greenDark, 0, 1.92, -0.02),
      box(0.16, 0.12, 0.60, goldMat, -0.26, 1.88, 0.22),
      box(0.16, 0.12, 0.60, goldMat, 0.26, 1.88, 0.22)
    );
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      arm.add(box(0.58, 0.20, 0.60, steelMid, side * 0.05, 0.12, 0), box(0.54, 0.12, 0.56, steelLight, side * 0.08, 0.24, 0), box(0.60, 0.06, 0.62, goldMat, side * 0.05, 0.01, 0));
    }
    for (const arm of [rig.armL, rig.armR]) arm.add(
      box(0.50, 0.34, 0.50, greenMat, 0, -0.18, 0),
      box(0.48, 0.28, 0.48, steelMid, 0, -0.46, 0),
      box(0.50, 0.07, 0.50, steelLight, 0, -0.34, 0),
      box(0.50, 0.07, 0.50, steelDark, 0, -0.58, 0)
    );
    for (const hand of [rig.handL, rig.handR]) hand.add(box(0.42, 0.22, 0.42, steelLight, 0, 0.02, 0));

    rig.body.add(
      box(0.96, 0.14, 0.58, leatherMat, 0, 1.06, 0),
      box(0.18, 0.16, 0.60, goldMat, 0, 1.06, 0.01),
      box(0.16, 0.24, 0.18, leatherMat, -0.42, 0.88, 0.14),
      box(0.14, 0.22, 0.16, leatherMat, 0.42, 0.88, 0.14),
      box(0.94, 0.58, 0.58, greenMat, 0, 0.72, 0),
      box(0.96, 0.06, 0.60, goldMat, 0, 0.44, 0),
      box(0.60, 0.62, 0.08, greenDark, 0, 0.70, 0.27)
    );
    for (const leg of [rig.legL, rig.legR]) leg.add(
      box(0.48, 0.44, 0.50, greenDark, 0, -0.24, 0),
      box(0.34, 0.20, 0.12, steelLight, 0, -0.52, 0.26),
      box(0.50, 0.42, 0.54, steelMid, 0, -0.80, 0.02),
      box(0.52, 0.10, 0.58, steelDark, 0, -0.98, 0.04),
      box(0.52, 0.06, 0.56, goldMat, 0, -0.68, 0.03)
    );

    const cape = new THREE.Group();
    cape.position.set(0, 1.94, -0.34);
    rig.body.add(cape);
    cape.add(box(1.04, 1.32, 0.07, capeMat, 0, -0.64, 0), box(0.86, 1.18, 0.03, capeDark, 0, -0.60, 0.04));
    const wings: THREE.Group[] = [];
    [-1, 1].forEach((side) => {
      const panel = new THREE.Group();
      panel.position.set(side * 0.22, 0, 0);
      panel.add(box(0.38, 1.36, 0.07, capeMat, side * 0.38, -0.66, -0.02), box(0.12, 1.12, 0.06, capeDark, side * 0.58, -0.54, -0.04));
      cape.add(panel);
      wings.push(panel);
    });

    const dusk = glow(GREEN_GLOW);
    const dawn = glow(GREEN_LIGHT);
    const emeraldBlade = blade(0x111c16, 1.7, 0.17);
    emeraldBlade.add(box(0.025, 0.19, 1.6, dusk, 0, 0, 1.17));
    rig.handR.add(emeraldBlade);
    const silverBlade = blade(STEEL_LIGHT, 1.7, 0.17);
    silverBlade.add(box(0.025, 0.19, 1.6, dawn, 0, 0, 1.17));
    rig.handL.add(silverBlade);
    ward(rig, "pane", 0x143a22, 0x22c55e);

    const greenDarkColor = new THREE.Color(0x0a1f12);
    const greenPaleColor = new THREE.Color(0x86efac);
    return (f, time) => {
      const form = formOf(f);
      if (form === "luz") {
        eyeGlow.emissive.setHex(0x86efac);
        dusk.emissive.setHex(0x4ade80);
        dawn.emissive.setHex(0xdcfce7);
      } else {
        eyeGlow.emissive.setHex(GREEN_GLOW);
        dusk.emissive.setHex(GREEN_GLOW);
        dawn.emissive.setHex(GREEN_LIGHT);
      }
      eyeGlow.emissiveIntensity = (form === "shiva" ? 3.6 : 2.4) + Math.sin(time * 6) * 0.35;
      dusk.emissiveIntensity = (form === "luz" ? 0.4 : 2.2) + Math.sin(time * 6) * 0.3;
      dawn.emissiveIntensity = (form === "sombra" ? 0.4 : 2.2) + Math.sin(time * 6 + 2) * 0.3;
      cape.rotation.x = 0.08 + Math.min(0.55, f.speedNow * 0.05) + Math.sin(time * 2.1) * 0.03;
      const open = form === "shiva" ? 1.45 : 1;
      wings.forEach((w, i) => {
        const side = i === 0 ? -1 : 1;
        w.scale.setScalar(open);
        w.rotation.y = side * (0.06 + Math.sin(time * (form === "shiva" ? 9 : 1.8)) * (form === "shiva" ? 0.3 : 0.05));
      });
      greenDark.color.copy(greenDarkColor).lerp(greenPaleColor, form === "luz" ? 0.15 : 0);
    };
  },
};
