import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, glow } from "./helpers";

const SKIN = 0xf6e0d2;
const HAIR_COPPER = 0xb84214;
const HAIR_LIGHT = 0xd65a22;
const HAIR_DARK = 0x8c2c0c;
const TUNIC_DARK = 0x2f2924;
const TUNIC_SHADOW = 0x1e1a17;
const CLOTH_CLOAK = 0x26211d;
const PANTS_DARK = 0x28221e;
const LEATHER = 0x523722;
const LEATHER_DARK = 0x332014;
const BRASS = 0xc79b3c;
const SILVER = 0xb0b7c3;

/** Draella minimalista: arqueira élfica delicada, ruiva cacheada, traje escuro de batedora. */
export const draellaLook: LookDef = {
  frame: "slender",
  scale: 0.95,
  skin: SKIN,
  torso: TUNIC_DARK,
  arms: TUNIC_DARK,
  legs: PANTS_DARK,

  face(ctx, s) {
    ctx.fillStyle = "#f6e0d2";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#8f3210";
    ctx.fillRect(s * 0.20, s * 0.35, s * 0.18, s * 0.028);
    ctx.fillRect(s * 0.62, s * 0.35, s * 0.18, s * 0.028);
    for (const x of [0.30, 0.70]) {
      ctx.fillStyle = "#2a1d17";
      ctx.fillRect(s * (x - 0.11), s * 0.395, s * 0.22, s * 0.032);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.095), s * 0.425, s * 0.19, s * 0.085);
      ctx.fillStyle = "#58728c";
      ctx.fillRect(s * (x - 0.055), s * 0.425, s * 0.11, s * 0.085);
      ctx.fillStyle = "#84a2be";
      ctx.fillRect(s * (x - 0.035), s * 0.45, s * 0.07, s * 0.045);
      ctx.fillStyle = "#161d26";
      ctx.fillRect(s * (x - 0.02), s * 0.43, s * 0.04, s * 0.07);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.045), s * 0.435, s * 0.025, s * 0.025);
      ctx.fillStyle = "rgba(42, 29, 23, 0.45)";
      ctx.fillRect(s * (x - 0.08), s * 0.512, s * 0.16, s * 0.012);
    }
    ctx.fillStyle = "#dfbca6";
    ctx.fillRect(s * 0.48, s * 0.54, s * 0.035, s * 0.095);
    ctx.fillStyle = "#cfa68e";
    ctx.fillRect(s * 0.47, s * 0.63, s * 0.06, s * 0.018);
    ctx.fillStyle = "#b87468";
    ctx.fillRect(s * 0.43, s * 0.72, s * 0.14, s * 0.022);
    ctx.fillStyle = "#c98a7e";
    ctx.fillRect(s * 0.45, s * 0.742, s * 0.10, s * 0.022);
    ctx.fillStyle = "#c98f73";
    for (const [fx, fy] of [[0.20, 0.58], [0.24, 0.61], [0.28, 0.59], [0.32, 0.615], [0.41, 0.595], [0.47, 0.585], [0.53, 0.585], [0.59, 0.595], [0.68, 0.615], [0.72, 0.59], [0.76, 0.61], [0.80, 0.58]] as const) {
      ctx.fillRect(s * fx, s * fy, s * 0.018, s * 0.018);
    }
    ctx.fillStyle = "#b84214";
    ctx.fillRect(0, 0, s, s * 0.20);
    ctx.fillRect(0, 0, s * 0.13, s * 0.72);
    ctx.fillRect(s * 0.87, 0, s * 0.13, s * 0.72);
    ctx.fillStyle = "#d65a22";
    ctx.fillRect(s * 0.44, s * 0.02, s * 0.10, s * 0.14);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#2f2924";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#211d1a";
    ctx.fillRect(0, 0, s, s * 0.30);
    ctx.strokeStyle = "#523722";
    ctx.lineWidth = s * 0.075;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.28);
    ctx.lineTo(s * 0.84, s * 0.78);
    ctx.moveTo(s * 0.86, s * 0.28);
    ctx.lineTo(s * 0.16, s * 0.78);
    ctx.stroke();
    ctx.fillStyle = "#b0b7c3";
    ctx.fillRect(s * 0.43, s * 0.45, s * 0.14, s * 0.12);
    ctx.fillStyle = "#2f2924";
    ctx.fillRect(s * 0.47, s * 0.49, s * 0.06, s * 0.04);
    ctx.fillStyle = "#1e1a17";
    ctx.fillRect(s * 0.47, s * 0.30, s * 0.06, s * 0.56);
    ctx.fillStyle = "#9ca3af";
    for (let i = 0; i < 3; i++) ctx.fillRect(s * 0.475, s * (0.36 + i * 0.12), s * 0.05, s * 0.035);
    ctx.fillStyle = "#523722";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#b0b7c3";
    ctx.fillRect(s * 0.42, s * 0.87, s * 0.16, s * 0.12);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#332d28";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#221e1b";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * (0.12 + i * 0.22), s * 0.35, s * 0.08, s * 0.65);
    ctx.fillStyle = "#1c1815";
    ctx.fillRect(0, s * 0.80, s, s * 0.20);
  },

  build(rig) {
    costume(rig, "draella_minimal", TUNIC_DARK, LEATHER);
    const skinMat = plastic(SKIN);
    const hairMat = plastic(HAIR_COPPER, { roughness: 0.86 });
    const hairLight = plastic(HAIR_LIGHT, { roughness: 0.85 });
    const hairDark = plastic(HAIR_DARK, { roughness: 0.88 });
    const tunicMat = plastic(TUNIC_DARK, { roughness: 0.88 });
    const tunicShadow = plastic(TUNIC_SHADOW, { roughness: 0.9 });
    const cloakMat = plastic(CLOTH_CLOAK, { roughness: 0.94 });
    const leatherMat = plastic(LEATHER, { roughness: 0.84 });
    const leatherDark = plastic(LEATHER_DARK, { roughness: 0.88 });
    const silverMat = plastic(SILVER, { metalness: 0.78, roughness: 0.28 });
    const brassMat = plastic(BRASS, { metalness: 0.75, roughness: 0.3 });

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.38, 4), skinMat);
      ear.position.set(side * 0.40, 0.42, 0.01);
      ear.rotation.z = -side * Math.PI * 0.46;
      ear.rotation.y = side * 0.16;
      rig.head.add(ear);
    }
    rig.head.add(box(0.035, 0.12, 0.035, silverMat, 0.39, 0.20, 0.12));
    rig.head.add(box(0.055, 0.065, 0.055, silverMat, 0.39, 0.11, 0.12));

    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.76, 0.22, 0.76, hairMat, 0, 0.65, -0.02));
    locks.add(box(0.72, 0.70, 0.22, hairDark, 0, 0.20, -0.34));
    for (const side of [-1, 1]) {
      locks.add(box(0.15, 0.72, 0.26, hairMat, side * 0.40, 0.16, -0.10));
      locks.add(box(0.13, 0.56, 0.16, hairLight, side * 0.36, -0.04, 0.18));
      locks.add(box(0.12, 0.36, 0.14, hairDark, side * 0.39, -0.26, 0.15));
    }
    locks.add(box(0.16, 0.20, 0.12, hairLight, -0.22, 0.56, 0.32));
    locks.add(box(0.12, 0.16, 0.12, hairMat, -0.06, 0.58, 0.34));
    locks.add(box(0.14, 0.18, 0.12, hairMat, 0.12, 0.58, 0.34));
    locks.add(box(0.15, 0.22, 0.12, hairLight, 0.26, 0.55, 0.31));

    rig.body.add(box(0.86, 0.24, 0.68, tunicShadow, 0, 2.08, 0.02));
    rig.body.add(box(0.94, 0.12, 0.72, cloakMat, 0, 1.98, 0));
    for (const dir of [-1, 1]) {
      const strap = box(0.11, 0.82, 0.06, leatherMat, dir * 0.08, 1.64, 0.28);
      strap.rotation.z = dir * 0.55;
      rig.body.add(strap);
    }
    rig.body.add(box(0.16, 0.16, 0.08, silverMat, 0, 1.64, 0.30));
    rig.body.add(box(0.08, 0.08, 0.09, tunicShadow, 0, 1.64, 0.31));

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.52, 0.42, 0.52, tunicMat, 0, -0.18, 0));
      arm.add(box(0.53, 0.08, 0.53, tunicShadow, 0, -0.40, 0));
    }

    rig.body.add(box(0.98, 0.14, 0.58, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.16, 0.60, silverMat, 0, 1.06, 0.01));
    const belt2 = box(0.94, 0.08, 0.58, leatherDark, 0, 0.96, 0);
    belt2.rotation.z = 0.14;
    rig.body.add(belt2);
    rig.body.add(box(0.26, 0.34, 0.20, leatherMat, -0.42, 0.82, 0.14));
    rig.body.add(box(0.27, 0.10, 0.22, leatherDark, -0.42, 0.94, 0.14));
    rig.body.add(box(0.05, 0.06, 0.05, silverMat, -0.42, 0.86, 0.26));
    rig.body.add(box(0.12, 0.26, 0.12, brassMat, -0.16, 0.78, 0.28));
    rig.body.add(box(0.14, 0.04, 0.14, leatherDark, -0.16, 0.92, 0.28));
    rig.body.add(box(0.14, 0.04, 0.14, leatherDark, -0.16, 0.64, 0.28));
    rig.body.add(box(0.36, 0.42, 0.08, tunicShadow, 0, 0.78, 0.26));
    for (const side of [-1, 1]) rig.body.add(box(0.18, 0.38, 0.52, tunicMat, side * 0.30, 0.80, 0));

    const cape = new THREE.Group();
    cape.position.set(0, 1.96, -0.32);
    rig.body.add(cape);
    cape.add(box(0.86, 1.15, 0.06, cloakMat, -0.10, -0.52, 0));
    for (const [x, len] of [[-0.36, 0.36], [-0.18, 0.26], [0.04, 0.30], [0.24, 0.34]] as const) {
      cape.add(box(0.14, len, 0.05, cloakMat, x, -1.08 - len * 0.35, 0));
    }

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.54, 0.44, 0.54, plastic(PANTS_DARK, { roughness: 0.9 }), 0, -0.18, 0));
      leg.add(box(0.50, 0.26, 0.52, tunicShadow, 0, -0.46, 0.01));
      leg.add(box(0.50, 0.44, 0.54, leatherMat, 0, -0.78, 0.02));
      leg.add(box(0.52, 0.10, 0.58, leatherDark, 0, -0.98, 0.04));
      leg.add(box(0.54, 0.08, 0.56, leatherDark, 0, -0.62, 0.02));
      for (let i = 0; i < 2; i++) {
        const y = -0.70 - i * 0.12;
        const laceA = box(0.24, 0.035, 0.03, leatherDark, 0, y, 0.29);
        laceA.rotation.z = 0.42;
        const laceB = box(0.24, 0.035, 0.03, leatherDark, 0, y, 0.29);
        laceB.rotation.z = -0.42;
        leg.add(laceA, laceB);
      }
      leg.add(box(0.07, 0.08, 0.08, silverMat, 0.25, -0.74, 0.10));
    }

    const backQuiver = new THREE.Group();
    backQuiver.position.set(-0.18, 1.74, -0.40);
    backQuiver.rotation.z = 0.38;
    rig.body.add(backQuiver);
    backQuiver.add(box(0.18, 0.62, 0.18, leatherMat, 0.08, 0.05, 0));
    backQuiver.add(box(0.20, 0.06, 0.20, leatherDark, 0.08, 0.32, 0));
    for (const fx of [-0.02, 0.05, 0.12]) {
      backQuiver.add(box(0.025, 0.42, 0.025, plastic(0xd6c29e), fx, 0.46, 0));
      backQuiver.add(box(0.06, 0.12, 0.04, plastic(0xcab896), fx, 0.66, 0));
    }

    const bowWood = plastic(0x593a22, { roughness: 0.8 });
    const bow = new THREE.Group();
    const upper = box(0.09, 0.68, 0.09, bowWood, 0, 0.36, 0.16);
    const lower = box(0.09, 0.68, 0.09, bowWood, 0, -0.36, 0.16);
    upper.rotation.x = -0.4;
    lower.rotation.x = 0.4;
    bow.add(upper, lower);
    bow.add(box(0.03, 1.26, 0.03, plastic(0xe5dcc6), 0, 0, -0.08));
    bow.add(box(0.09, 0.26, 0.09, leatherDark, 0, 0, 0.25));
    bow.add(box(0.07, 0.08, 0.07, leatherDark, 0, 0.68, 0.02));
    bow.add(box(0.07, 0.08, 0.07, leatherDark, 0, -0.68, 0.02));
    rig.handL.add(aimed(bow));

    const glowArrow = glow(0x7dd3fc);
    const arrowShot = new THREE.Group();
    const shaft = box(0.05, 0.08, 2.1, glowArrow, 0, -0.8, 0);
    shaft.rotation.x = Math.PI / 2;
    arrowShot.add(shaft);
    rig.handR.add(aimed(arrowShot));

    return (f, time) => {
      arrowShot.visible = f.anim.name === "shoot" && (f.cds[3] ?? 0) > 9;
      locks.rotation.z = Math.sin(time * 1.8) * 0.025;
      locks.rotation.x = Math.min(0.18, f.speedNow * 0.02);
      cape.rotation.x = 0.06 + Math.min(0.45, f.speedNow * 0.045) + Math.sin(time * 1.6) * 0.025;
      glowArrow.emissiveIntensity = 1.6 + Math.sin(time * 6) * 0.4;
    };
  },
};

export const draellaMinimalLook = draellaLook;
