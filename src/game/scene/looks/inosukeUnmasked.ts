import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { glow } from "./helpers";

const SKIN = 0xe8c9a8;
const HAIR_BLACK = 0x1c1e26;
const HAIR_BLUE = 0x256fa0;
const HAIR_BLUE_DARK = 0x164466;
const PELT_LIGHT = 0xc7bfae;
const PELT_DARK = 0x8f8778;
const BOAR_HIDE = 0xd4cdbf;
const BOAR_SNOUT = 0xe6b8b0;
const WAIST_FUR = 0xa8622e;
const WAIST_FUR_DARK = 0x7a4520;
const PANTS_BLACK = 0x15161c;
const PANTS_BLUE = 0x1d4ed8;
const EYE_CYAN = "#2dd4bf";

/** Espada serrilhada do Inosuke (lâmina com dentes e cabo escuro). */
function serrated(): THREE.Group {
  const g = new THREE.Group();
  const steel = plastic(0x8fa3b8, { metalness: 0.82, roughness: 0.25 });
  const darkSteel = plastic(0x525b66, { metalness: 0.75, roughness: 0.35 });
  g.add(box(0.09, 0.09, 0.32, plastic(0x3b2a1e), 0, 0, 0.06));
  g.add(box(0.10, 0.30, 0.08, plastic(0x57534e), 0, 0, 0.25));
  g.add(box(0.06, 0.20, 1.50, steel, 0, 0, 1.05));
  g.add(box(0.05, 0.04, 1.46, darkSteel, 0, -0.08, 1.05));
  for (let i = 0; i < 7; i++) {
    const tooth = box(0.055, 0.14, 0.14, steel, 0, 0.12, 0.42 + i * 0.20);
    tooth.rotation.x = Math.PI / 4;
    g.add(tooth);
  }
  return g;
}

/** Inosuke desmascarado: cabelo preto de pontas azuis, pelego de javali, máscara pendurada e duas serrilhadas. */
export const inosukeUnmaskedLook: LookDef = {
  frame: "balanced",
  scale: 0.93,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: PANTS_BLACK,
  face(ctx, s) {
    ctx.fillStyle = "#e8c9a8";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "rgba(150, 105, 75, 0.22)";
    ctx.fillRect(0, s * 0.88, s, s * 0.12);
    ctx.fillStyle = "#12141c";
    ctx.fillRect(s * 0.14, s * 0.34, s * 0.25, s * 0.05);
    ctx.fillRect(s * 0.61, s * 0.34, s * 0.25, s * 0.05);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#101820";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.085);
      ctx.fillStyle = "#f0fdfa";
      ctx.fillRect(s * (x - 0.09), s * 0.425, s * 0.18, s * 0.06);
      ctx.fillStyle = "#2dd4bf";
      ctx.fillRect(s * (x - 0.06), s * 0.425, s * 0.12, s * 0.06);
      ctx.fillStyle = "#115e59";
      ctx.fillRect(s * (x - 0.025), s * 0.425, s * 0.05, s * 0.06);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.05), s * 0.43, s * 0.028, s * 0.025);
      ctx.fillStyle = "#12141c";
      ctx.fillRect(s * (x - 0.12), s * 0.40, s * 0.24, s * 0.022);
    }
    ctx.fillStyle = "#cfa07e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.10);
    ctx.fillStyle = "#6b3e2e";
    ctx.fillRect(s * 0.36, s * 0.72, s * 0.28, s * 0.045);
    ctx.fillStyle = "#fff7ed";
    ctx.fillRect(s * 0.40, s * 0.72, s * 0.20, s * 0.025);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(s * 0.58, s * 0.73, s * 0.025, s * 0.025);
    ctx.fillStyle = "#1c1e26";
    for (let i = 0; i < 7; i++) ctx.fillRect(s * (0.04 + i * 0.135), 0, s * 0.13, s * (0.22 + (i % 2) * 0.09));
    ctx.fillStyle = "#256fa0";
    ctx.fillRect(0, s * 0.42, s * 0.13, s * 0.36);
    ctx.fillRect(s * 0.87, s * 0.42, s * 0.13, s * 0.36);
    ctx.fillStyle = "#164466";
    ctx.fillRect(0, s * 0.68, s * 0.11, s * 0.14);
    ctx.fillRect(s * 0.89, s * 0.68, s * 0.11, s * 0.14);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#e8c9a8";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#c9a07c";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.34);
    ctx.quadraticCurveTo(s * 0.32, s * 0.44, s * 0.5, s * 0.34);
    ctx.quadraticCurveTo(s * 0.68, s * 0.44, s * 0.86, s * 0.34);
    ctx.moveTo(s * 0.5, s * 0.34);
    ctx.lineTo(s * 0.5, s * 0.80);
    for (const y of [0.52, 0.65, 0.78]) {
      ctx.moveTo(s * 0.30, s * y);
      ctx.lineTo(s * 0.70, s * y);
    }
    ctx.stroke();
    ctx.strokeStyle = "#a8665a";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    ctx.moveTo(s * 0.20, s * 0.20);
    ctx.lineTo(s * 0.38, s * 0.32);
    ctx.moveTo(s * 0.66, s * 0.50);
    ctx.lineTo(s * 0.82, s * 0.38);
    ctx.moveTo(s * 0.26, s * 0.60);
    ctx.lineTo(s * 0.42, s * 0.68);
    ctx.stroke();
    ctx.fillStyle = "#c7bfae";
    ctx.fillRect(0, 0, s * 0.16, s * 0.72);
    ctx.fillRect(s * 0.84, 0, s * 0.16, s * 0.72);
    ctx.fillStyle = "#8f8778";
    ctx.fillRect(0, s * 0.56, s * 0.14, s * 0.18);
    ctx.fillRect(s * 0.86, s * 0.56, s * 0.14, s * 0.18);
    ctx.fillStyle = "#a8622e";
    ctx.fillRect(0, s * 0.80, s, s * 0.20);
    ctx.fillStyle = "#7a4520";
    for (let i = 0; i < 6; i++) ctx.fillRect(s * (0.06 + i * 0.16), s * 0.82, s * 0.05, s * 0.18);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#e8c9a8";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#b07a66";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.22);
    ctx.lineTo(s * 0.42, s * 0.42);
    ctx.moveTo(s * 0.62, s * 0.56);
    ctx.lineTo(s * 0.82, s * 0.68);
    ctx.stroke();
  },
  build(rig) {
    const skinMat = plastic(SKIN);
    const hairBlack = plastic(HAIR_BLACK, { roughness: 0.88 });
    const hairBlue = plastic(HAIR_BLUE, { roughness: 0.85 });
    const hairBlueDark = plastic(HAIR_BLUE_DARK, { roughness: 0.88 });
    const peltLight = plastic(PELT_LIGHT, { roughness: 0.94 });
    const peltDark = plastic(PELT_DARK, { roughness: 0.95 });
    const boarHide = plastic(BOAR_HIDE, { roughness: 0.88 });
    const boarSnout = plastic(BOAR_SNOUT, { roughness: 0.82 });
    const waistFur = plastic(WAIST_FUR, { roughness: 0.94 });
    const waistFurDark = plastic(WAIST_FUR_DARK, { roughness: 0.95 });
    const pantsBlack = plastic(PANTS_BLACK, { roughness: 0.88 });
    const pantsBlue = plastic(PANTS_BLUE, { roughness: 0.82 });
    const tuskMat = plastic(0xfffbeb, { roughness: 0.6 });
    const boarEyeGlow = glow(0x38bdf8);
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.70, 0.22, 0.68, hairBlack, 0, 0.68, -0.02));
    locks.add(box(0.64, 0.42, 0.20, hairBlack, 0, 0.42, -0.30));
    for (let i = -2; i <= 2; i++) {
      const spike = box(0.15, 0.24, 0.17, hairBlack, i * 0.13, 0.82, 0.02);
      spike.rotation.z = -i * 0.22;
      spike.rotation.x = -0.15;
      locks.add(spike);
    }
    for (const [fx, len] of [[-0.24, 0.26], [-0.08, 0.30], [0.10, 0.28], [0.26, 0.24]] as const) {
      locks.add(box(0.13, len, 0.12, hairBlack, fx, 0.58 - len * 0.3, 0.32));
    }
    for (const side of [-1, 1]) {
      locks.add(
        box(0.15, 0.52, 0.26, hairBlack, side * 0.36, 0.32, -0.02),
        box(0.14, 0.34, 0.18, hairBlue, side * 0.38, 0.06, 0.10),
        box(0.11, 0.20, 0.14, hairBlueDark, side * 0.40, -0.10, 0.14)
      );
    }
    const pelt = new THREE.Group();
    rig.body.add(pelt);
    pelt.add(
      box(1.06, 0.28, 0.72, peltLight, 0, 1.92, -0.04),
      box(1.14, 0.18, 0.64, peltDark, 0, 1.76, 0.02),
      box(0.98, 0.86, 0.20, peltLight, 0, 1.34, -0.38),
      box(0.88, 0.58, 0.16, peltDark, 0, 0.86, -0.40)
    );
    for (const side of [-1, 1]) {
      pelt.add(
        box(0.24, 0.68, 0.44, peltLight, side * 0.48, 1.56, 0.04),
        box(0.18, 0.40, 0.30, peltDark, side * 0.50, 1.14, 0.08)
      );
      for (let i = 0; i < 3; i++) {
        const tuft = box(0.20, 0.22, 0.18, i % 2 === 0 ? peltLight : peltDark, side * 0.42, 1.66 - i * 0.24, 0.24);
        tuft.rotation.z = side * 0.25;
        pelt.add(tuft);
      }
    }
    pelt.add(
      box(0.22, 0.62, 0.16, peltLight, -0.26, 1.56, 0.28),
      box(0.16, 0.36, 0.14, peltDark, -0.28, 1.14, 0.29)
    );
    const boarMask = new THREE.Group();
    boarMask.position.set(0.44, 1.62, -0.20);
    boarMask.rotation.set(0.22, -0.55, -0.25);
    rig.body.add(boarMask);
    boarMask.add(
      box(0.46, 0.42, 0.44, boarHide, 0, 0, 0),
      box(0.28, 0.22, 0.24, boarHide, 0, -0.08, 0.28),
      box(0.22, 0.16, 0.10, boarSnout, 0, -0.10, 0.42)
    );
    for (const side of [-1, 1]) {
      boarMask.add(
        box(0.13, 0.11, 0.06, plastic(0x18222e), side * 0.14, 0.10, 0.22),
        box(0.09, 0.07, 0.07, boarEyeGlow, side * 0.14, 0.10, 0.23)
      );
      const ear = box(0.14, 0.22, 0.08, boarHide, side * 0.18, 0.30, -0.04);
      ear.rotation.z = -side * 0.45;
      boarMask.add(ear);
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.20, 5), tuskMat);
      tusk.position.set(side * 0.13, -0.22, 0.34);
      tusk.rotation.z = -side * 0.25;
      boarMask.add(tusk);
    }
    boarMask.add(
      box(0.05, 0.06, 0.04, plastic(0x7a4b47), -0.06, -0.10, 0.47),
      box(0.05, 0.06, 0.04, plastic(0x7a4b47), 0.06, -0.10, 0.47)
    );
    rig.body.add(box(0.86, 0.26, 0.54, waistFur, 0, 1.04, 0.02));
    for (let i = 0; i < 6; i++) {
      const tuft = box(0.16, 0.26, 0.10, i % 2 ? waistFur : waistFurDark, -0.33 + i * 0.132, 0.86, 0.26);
      tuft.rotation.z = (i % 2 ? 1 : -1) * 0.18;
      rig.body.add(tuft);
    }
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(
        box(0.52, 0.66, 0.54, pantsBlack, 0, -0.34, 0),
        box(0.54, 0.18, 0.56, pantsBlue, 0, -0.70, 0.01),
        box(0.50, 0.08, 0.52, pantsBlack, 0, -0.80, 0.01),
        box(0.42, 0.14, 0.50, skinMat, 0, -0.96, 0.06)
      );
      for (let t = -1; t <= 1; t++) leg.add(box(0.10, 0.10, 0.14, skinMat, t * 0.12, -0.96, 0.32));
      leg.add(box(0.44, 0.14, 0.46, peltDark, 0, -0.86, 0.02));
    }
    rig.handR.add(serrated());
    rig.handL.add(serrated());
    const maneTufts: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const tuft = box(0.14, 0.26, 0.16, i % 2 === 0 ? hairBlack : hairBlue, (i - 1.5) * 0.13, 0.86, -0.06);
      tuft.rotation.x = -0.35;
      locks.add(tuft);
      maneTufts.push(tuft);
    }
    const wildAuraGroup = new THREE.Group();
    rig.root.add(wildAuraGroup);
    const wildMat = new THREE.MeshBasicMaterial({
      color: 0x256fa0, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const wildSphere = new THREE.Mesh(new THREE.IcosahedronGeometry(1.15, 1), wildMat);
    wildSphere.position.set(0, 1.2, 0);
    wildAuraGroup.add(wildSphere);
    return (f, time) => {
      const wild = f.statuses.some((s) => s.kind === "tornado" || s.kind === "instinto");
      const pulse = Math.sin(time * (wild ? 14 : 3)) * 0.35;
      locks.rotation.z = Math.sin(time * 2.2) * 0.025;
      pelt.rotation.x = 0.04 + Math.min(0.35, f.speedNow * 0.035) + Math.sin(time * 2) * 0.025;
      for (let i = 0; i < maneTufts.length; i++) {
        const t = maneTufts[i];
        if (!t) continue;
        t.scale.y = 1 + (wild ? 0.65 : 0) + Math.sin(time * (wild ? 18 : 4) + i) * 0.08;
        t.rotation.x = -0.35 - (wild ? 0.25 : 0);
      }
      wildMat.opacity = wild ? 0.28 + Math.sin(time * 8) * 0.07 : 0;
      wildSphere.scale.setScalar(wild ? 1 + Math.sin(time * 6) * 0.08 : 0.01);
      wildSphere.rotation.y = time * 1.3;
      boarEyeGlow.emissiveIntensity = (wild ? 3.2 : 1.6) + pulse;
      for (const m of rig.skinMats) {
        m.emissive.setRGB(wild ? 0.02 : 0, wild ? 0.07 + pulse * 0.02 : 0, wild ? 0.11 + pulse * 0.03 : 0);
      }
    };
  },
};
