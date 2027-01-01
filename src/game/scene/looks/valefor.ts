import * as THREE from "three";
import { formOf } from "../../sim/characters/valefor";
import { box, plastic, type LookDef } from "../rig";
import { belt, blade, boots, costume, eyes, glow, ward } from "./helpers";

const SKIN = 0x9c6b43;
const COAT_RED = 0x6b1a1f;
const COAT_DARK = 0x4a1014;
const HAIR_WHITE = 0xeef2f6;
const HAIR_SHADOW = 0xb8c4d0;
const HAIR_BUZZ = 0x2b282b;

/** Valefor: pele bronzeada, cabelo branco volumoso espetado, chifres vermelhos, sobretudo carmesim rasgado. */
export const valeforLook: LookDef = {
  frame: "balanced",
  scale: 1,
  skin: SKIN,
  torso: 0x161414,
  arms: 0x181515,
  legs: 0x141212,

  face(ctx, s) {
    ctx.fillStyle = "#9c6b43";
    ctx.fillRect(0, 0, s, s);

    ctx.fillStyle = "rgba(15,10,12,0.75)";
    ctx.fillRect(s * 0.12, s * 0.36, s * 0.76, s * 0.22);
    ctx.fillStyle = "#181014";
    for (const x of [0.16, 0.24, 0.32, 0.64, 0.72, 0.8]) {
      ctx.fillRect(s * x, s * 0.46, s * 0.03, s * 0.18);
    }

    eyes(ctx, s, "#f8fafc");

    ctx.fillStyle = "#2b282b";
    ctx.fillRect(s * 0.16, s * 0.34, s * 0.24, s * 0.045);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.24, s * 0.045);

    ctx.fillStyle = "#7a5030";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.10);
    ctx.fillStyle = "#3f2418";
    ctx.fillRect(s * 0.38, s * 0.72, s * 0.24, s * 0.035);

    ctx.fillStyle = "#2b282b";
    ctx.fillRect(0, s * 0.24, s * 0.10, s * 0.44);
    ctx.fillRect(s * 0.90, s * 0.24, s * 0.10, s * 0.44);

    ctx.fillStyle = "#eef2f6";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.08 + i * 0.145), 0, s * 0.125, s * (0.16 + (i % 2) * 0.07));
    }
    ctx.fillStyle = "#d8e0e8";
    ctx.fillRect(s * 0.42, s * 0.05, s * 0.14, s * 0.16);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#141212";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#9c6b43";
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.5, s * 0.38);
    ctx.lineTo(s * 0.68, 0);
    ctx.fill();

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.34);
    ctx.lineTo(s * 0.66, 0);
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(s * 0.44, s * 0.31, s * 0.12, s * 0.03);
    ctx.fillRect(s * 0.485, s * 0.265, s * 0.03, s * 0.12);

    ctx.fillStyle = "#52525b";
    for (const y of [0.46, 0.62, 0.78]) ctx.fillRect(s * 0.48, s * y, s * 0.04, s * 0.04);

    ctx.fillStyle = "#6b1a1f";
    ctx.fillRect(0, 0, s * 0.22, s);
    ctx.fillRect(s * 0.78, 0, s * 0.22, s);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.2, 0, s * 0.025, s * 0.65);
    ctx.fillRect(s * 0.775, 0, s * 0.025, s * 0.65);
  },

  build(rig) {
    costume(rig, "valefor", 0x161414, 0x94a3b8);
    belt(rig, 0x3b2a1e);
    boots(rig, 0x261a14);

    const coatMat = plastic(COAT_RED, { side: THREE.DoubleSide });
    const coatDark = plastic(COAT_DARK, { side: THREE.DoubleSide });
    const silver = plastic(0xb8c0cc);
    const leather = plastic(0x3b2a1e);
    const hairWhite = plastic(HAIR_WHITE, { roughness: 0.85 });
    const hairShadow = plastic(HAIR_SHADOW, { roughness: 0.88 });
    const buzz = plastic(HAIR_BUZZ, { roughness: 0.92 });
    const hornMat = plastic(0x991b1b, { roughness: 0.68 });
    const hornDark = plastic(0x6b1010, { roughness: 0.75 });

    // CABELO BRANCO VOLUMOSO, ESPETADO/JOGADO PARA TRÁS E LATERAIS RASPADAS
    const hairGroup = new THREE.Group();
    rig.head.add(hairGroup);

    hairGroup.add(box(0.76, 0.18, 0.76, hairWhite, 0, 0.68, -0.02));
    hairGroup.add(box(0.72, 0.20, 0.72, hairShadow, 0, 0.60, -0.06));

    for (const side of [-1, 1]) {
      hairGroup.add(
        box(0.08, 0.34, 0.56, buzz, side * 0.37, 0.38, -0.02),
        box(0.06, 0.22, 0.46, hairShadow, side * 0.34, 0.54, -0.04)
      );
    }

    hairGroup.add(
      box(0.66, 0.38, 0.16, hairShadow, 0, 0.48, -0.34),
      box(0.58, 0.18, 0.14, hairWhite, 0, 0.66, -0.28)
    );

    const topSpikes: Array<[number, number, number, number, number, number]> = [
      [0.0, 0.86, -0.02, 0.20, 0.36, -0.25],
      [-0.20, 0.84, -0.04, 0.18, 0.34, -0.28],
      [0.20, 0.84, -0.04, 0.18, 0.34, -0.28],
      [-0.34, 0.72, -0.10, 0.16, 0.32, -0.42],
      [0.34, 0.72, -0.10, 0.16, 0.32, -0.42],
      [-0.12, 0.82, -0.22, 0.18, 0.32, -0.65],
      [0.14, 0.82, -0.22, 0.18, 0.32, -0.65],
      [0.0, 0.72, -0.34, 0.17, 0.30, -0.92],
    ];
    for (const [x, y, z, w, h, rx] of topSpikes) {
      const spike = box(w, h, w, hairWhite, x, y, z);
      spike.rotation.x = rx;
      spike.rotation.z = -x * 0.45;
      hairGroup.add(spike);
      hairGroup.add(box(w * 0.85, h * 0.45, w * 0.85, hairShadow, x * 0.85, y - h * 0.25, z + 0.02));
    }

    const bangCenter = box(0.16, 0.26, 0.10, hairWhite, -0.04, 0.58, 0.34);
    bangCenter.rotation.z = 0.14;
    const bangLeft = box(0.15, 0.30, 0.10, hairWhite, -0.24, 0.52, 0.32);
    bangLeft.rotation.z = 0.26;
    const bangRight = box(0.14, 0.22, 0.10, hairShadow, 0.22, 0.56, 0.33);
    bangRight.rotation.z = -0.22;
    hairGroup.add(bangCenter, bangLeft, bangRight);

    for (const side of [-1, 1]) {
      const sideburn = box(0.08, 0.26, 0.10, hairShadow, side * 0.35, 0.44, 0.24);
      sideburn.rotation.z = -side * 0.12;
      hairGroup.add(sideburn);
    }

    // CHIFRES VERMELHOS SEGMENTADOS
    for (const side of [-1, 1]) {
      const hornGroup = new THREE.Group();
      hornGroup.position.set(side * 0.24, 0.72, 0.02);
      rig.head.add(hornGroup);

      const base = box(0.16, 0.16, 0.16, hornDark, side * 0.02, 0.06, 0);
      base.rotation.z = -side * 0.25;
      const mid = box(0.13, 0.18, 0.13, hornMat, side * 0.07, 0.22, 0.04);
      mid.rotation.z = -side * 0.18;
      mid.rotation.x = 0.12;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.24, 4), hornMat);
      tip.position.set(side * 0.11, 0.40, 0.08);
      tip.rotation.z = -side * 0.14;
      tip.rotation.x = 0.18;
      hornGroup.add(base, mid, tip);
    }

    // SOBRETUDO CARMESIM, GOLA ALTA E OMBREIRA COM ESTRELA
    rig.body.add(box(0.22, 0.36, 0.46, coatMat, -0.5, 2.38, -0.02));
    rig.body.add(box(0.22, 0.36, 0.46, coatMat, 0.5, 2.38, -0.02));
    rig.body.add(box(0.98, 0.34, 0.14, coatMat, 0, 2.38, -0.26));

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.48, 0.28, 0.48, coatMat, 0, 0.08, 0));
    }
    rig.armL.add(box(0.08, 0.22, 0.22, silver, 0.24, 0.08, 0));
    const starDiag = box(0.08, 0.22, 0.22, silver, 0.24, 0.08, 0);
    starDiag.rotation.x = Math.PI / 4;
    rig.armL.add(starDiag);

    const backCoat = box(1.06, 1.32, 0.1, coatMat, 0, 1.02, -0.34);
    backCoat.rotation.x = 0.08;
    rig.body.add(backCoat);

    for (let i = 0; i < 4; i++) {
      const h = 0.32 + (i % 2) * 0.18;
      const tail = box(0.24, h, 0.08, coatDark, -0.36 + i * 0.24, 0.34 - h * 0.2, -0.38);
      tail.rotation.x = 0.12;
      rig.body.add(tail);
    }
    for (const side of [-1, 1]) {
      const panel = box(0.14, 1.24, 0.44, coatMat, side * 0.52, 1.0, -0.08);
      panel.rotation.z = side * 0.08;
      rig.body.add(panel);
      const tip = box(0.12, 0.42, 0.3, coatDark, side * 0.56, 0.34, -0.1);
      tip.rotation.z = side * 0.14;
      rig.body.add(tip);
    }

    rig.body.add(box(0.06, 0.42, 0.06, silver, -0.44, 1.04, 0.28));
    rig.body.add(box(0.06, 0.46, 0.06, silver, 0.44, 1.02, 0.28));
    rig.body.add(box(0.16, 0.14, 0.08, silver, 0, 1.24, 0.29));

    rig.legR.add(box(0.46, 0.07, 0.46, leather, 0, -0.18, 0));
    rig.legR.add(box(0.46, 0.07, 0.46, leather, 0, -0.34, 0));
    rig.legR.add(box(0.12, 0.28, 0.2, leather, -0.25, -0.26, 0));

    // ESPADAS GÊMEAS: CREPÚSCULO E AURORA
    const dusk = glow(0x7c3aed);
    const dawn = glow(0xfff3b0);

    const black = blade(0x111114, 1.7, 0.17);
    black.add(box(0.02, 0.19, 1.6, dusk, 0, 0, 1.17));
    rig.handR.add(black);

    const white = blade(0xf8fafc, 1.7, 0.17);
    white.add(box(0.02, 0.19, 1.6, dawn, 0, 0, 1.17));
    rig.handL.add(white);

    // ASAS QUE MUDAM DE COR CONFORME A FORMA
    const wingMats = [
      plastic(0x0c0a10, { side: THREE.DoubleSide }),
      plastic(0x0c0a10, { side: THREE.DoubleSide }),
    ];
    const wings: THREE.Group[] = [];

    [-1, 1].forEach((side, n) => {
      const wing = new THREE.Group();
      wing.position.set(side * 0.24, 1.95, -0.36);
      const mat = wingMats[n] ?? wingMats[0]!;
      for (let i = 0; i < 3; i++) {
        const feather = box(
          0.2,
          0.72 - i * 0.14,
          0.05,
          mat,
          side * (0.16 + i * 0.2),
          0.08 - i * 0.12,
          -i * 0.03
        );
        feather.rotation.z = side * (-0.3 - i * 0.28);
        wing.add(feather);
      }
      rig.body.add(wing);
      wings.push(wing);
    });

    ward(rig, "pane", 0x7c3aed, 0x1a0b2e);

    const dark = new THREE.Color(0x0c0a10);
    const pale = new THREE.Color(0xf4f1ea);

    return (f, time) => {
      const form = formOf(f);
      wingMats[0]?.color.copy(form === "luz" ? pale : dark);
      wingMats[1]?.color.copy(form === "sombra" ? dark : pale);

      dusk.emissiveIntensity = (form === "luz" ? 0.3 : 2.2) + Math.sin(time * 6) * 0.3;
      dawn.emissiveIntensity = (form === "sombra" ? 0.3 : 2.2) + Math.sin(time * 6 + 2) * 0.3;

      const open = form === "shiva" ? 1.5 : 1;
      wings.forEach((w, i) => {
        const side = i === 0 ? -1 : 1;
        w.scale.setScalar(open);
        w.rotation.y =
          side *
          (0.45 +
            Math.sin(time * (form === "shiva" ? 9 : 1.8)) *
              (form === "shiva" ? 0.3 : 0.06));
      });

      hairGroup.rotation.z = Math.sin(time * 2.2) * 0.015;
    };
  },
};
