import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, blade, hair, ward } from "./helpers";

const SKIN = 0xe8d6c8;
const HAIR_WHITE = 0xf0f4f8;
const HAIR_SHADOW = 0xcbd5e1;
const ROBE_WHITE = 0xf5f7fa;
const ROBE_IVORY = 0xe2e8f0;
const ROBE_DARK = 0x94a3b8;
const SILVER = 0xcbd5e1;
const GOLD = 0xd4af37;
const GEM_GLOW = 0x7dd3fc;

export const darkkanoVelhoMestreLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: SKIN,
  torso: ROBE_WHITE,
  arms: ROBE_WHITE,
  legs: ROBE_WHITE,
  face(ctx, s) {
    ctx.fillStyle = "#e8d6c8";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#f0f4f8";
    ctx.fillRect(s * 0.12, s * 0.33, s * 0.28, s * 0.06);
    ctx.fillRect(s * 0.60, s * 0.33, s * 0.28, s * 0.06);
    ctx.fillRect(s * 0.06, s * 0.37, s * 0.12, s * 0.05);
    ctx.fillRect(s * 0.82, s * 0.37, s * 0.12, s * 0.05);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(s * (x - 0.11), s * 0.42, s * 0.22, s * 0.09);
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(s * (x - 0.08), s * 0.44, s * 0.16, s * 0.06);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.03), s * 0.45, s * 0.06, s * 0.04);
      ctx.fillStyle = "#0c4a6e";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }
    ctx.fillStyle = "rgba(150, 120, 105, 0.45)";
    ctx.fillRect(s * 0.18, s * 0.52, s * 0.14, s * 0.025);
    ctx.fillRect(s * 0.68, s * 0.52, s * 0.14, s * 0.025);
    ctx.fillRect(s * 0.30, s * 0.27, s * 0.40, s * 0.025);
    ctx.fillStyle = "#c9b2a0";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.10);
    ctx.fillStyle = "#f0f4f8";
    ctx.fillRect(s * 0.32, s * 0.67, s * 0.36, s * 0.06);
    ctx.fillRect(s * 0.40, s * 0.73, s * 0.20, s * 0.04);
    ctx.fillRect(s * 0.42, s * 0.77, s * 0.16, s * 0.20);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.46, s * 0.88, s * 0.08, s * 0.12);
    ctx.fillStyle = "#f0f4f8";
    for (let i = 0; i < 6; i++) ctx.fillRect(s * (0.08 + i * 0.15), 0, s * 0.12, s * (0.20 + (i % 2) * 0.08));
    ctx.fillRect(0, 0, s * 0.16, s * 0.68);
    ctx.fillRect(s * 0.84, 0, s * 0.16, s * 0.68);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.42, s * 0.90);
    ctx.lineTo(s * 0.5, s * 0.98);
    ctx.lineTo(s * 0.58, s * 0.90);
    ctx.stroke();
  },
  chest(ctx, s) {
    ctx.fillStyle = "#e8d6c8";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#f5f7fa";
    ctx.fillRect(0, s * 0.22, s, s * 0.78);
    ctx.fillRect(s * 0.08, 0, s * 0.18, s * 0.5);
    ctx.fillRect(s * 0.74, 0, s * 0.18, s * 0.5);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.055;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, 0); ctx.lineTo(s * 0.52, s * 0.42);
    ctx.moveTo(s * 0.76, 0); ctx.lineTo(s * 0.48, s * 0.42);
    ctx.stroke();
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.moveTo(s * 0.20, 0); ctx.lineTo(s * 0.50, s * 0.46);
    ctx.moveTo(s * 0.80, 0); ctx.lineTo(s * 0.52, s * 0.46);
    ctx.stroke();
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, 0); ctx.lineTo(s * 0.5, s * 0.28); ctx.lineTo(s * 0.76, 0);
    ctx.stroke();
    ctx.fillStyle = "#7dd3fc";
    ctx.fillRect(s * 0.46, s * 0.26, s * 0.08, s * 0.12);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(s * 0.48, s * 0.29, s * 0.04, s * 0.06);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.42, s * 0.87, s * 0.16, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#f5f7fa";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#e2e8f0";
    for (let i = 0; i < 3; i++) ctx.fillRect(s * (0.16 + i * 0.26), 0, s * 0.08, s);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, s * 0.80, s, s * 0.20);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(0, s * 0.76, s, s * 0.04);
  },
  build(rig) {
    costume(rig, "darkkano_velho", ROBE_WHITE, SILVER);
    const robeWhite = plastic(ROBE_WHITE, { roughness: 0.88 });
    const robeIvory = plastic(ROBE_IVORY, { roughness: 0.9 });
    const robeDark = plastic(ROBE_DARK, { roughness: 0.85 });
    const silverMat = plastic(SILVER, { metalness: 0.8, roughness: 0.25 });
    const goldMat = plastic(GOLD, { metalness: 0.72, roughness: 0.3 });
    const hairWhite = plastic(HAIR_WHITE, { roughness: 0.85 });
    const hairShadow = plastic(HAIR_SHADOW, { roughness: 0.88 });
    const iceGem = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: GEM_GLOW, emissiveIntensity: 1.8, roughness: 0.15 });

    const locks = hair(rig, HAIR_WHITE, 2.25, true);
    rig.head.add(box(0.78, 0.24, 0.78, hairWhite, 0, 0.64, -0.02));
    rig.head.add(box(0.76, 1.05, 0.26, hairShadow, 0, 0.04, -0.34));
    for (const side of [-1, 1]) rig.head.add(box(0.18, 0.98, 0.28, hairWhite, side * 0.42, 0.06, -0.16));
    rig.head.add(box(0.10, 0.82, 0.10, hairWhite, -0.30, -0.12, 0.26));
    rig.head.add(box(0.10, 0.82, 0.10, hairWhite, 0.30, -0.12, 0.26));
    rig.head.add(box(0.36, 0.24, 0.36, hairWhite, -0.08, 0.82, -0.08));
    const pin = box(0.06, 0.06, 0.58, silverMat, -0.26, 0.8, -0.06);
    pin.rotation.z = 1.15;
    rig.head.add(pin);
    rig.head.add(box(0.03, 0.30, 0.03, silverMat, -0.47, 0.64, -0.06));
    const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.16, 4), silverMat);
    pinTip.position.set(-0.47, 0.45, -0.06);
    pinTip.rotation.z = Math.PI;
    rig.head.add(pinTip);
    for (const side of [-1, 1]) {
      rig.head.add(box(0.04, 0.18, 0.04, silverMat, side * 0.39, 0.18, 0.14));
      rig.head.add(box(0.06, 0.08, 0.06, iceGem, side * 0.39, 0.06, 0.14));
    }

    rig.body.add(box(0.94, 0.78, 0.54, robeWhite, 0, 1.48, 0));
    rig.body.add(box(0.14, 0.58, 0.56, robeIvory, -0.16, 1.62, 0.01));
    rig.body.add(box(0.14, 0.58, 0.56, robeWhite, 0.16, 1.62, 0.01));
    rig.body.add(box(0.42, 0.06, 0.06, silverMat, 0, 1.88, 0.29));
    rig.body.add(box(0.10, 0.14, 0.06, iceGem, 0, 1.78, 0.31));
    const chestChain = box(0.04, 0.85, 0.05, silverMat, 0.04, 1.5, 0.30);
    chestChain.rotation.z = -0.65;
    rig.body.add(chestChain);

    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      const hand = side < 0 ? rig.handR : rig.handL;
      arm.add(box(0.56, 0.44, 0.56, robeWhite, 0, -0.16, 0));
      arm.add(box(0.54, 0.26, 0.54, robeIvory, 0, -0.46, 0));
      arm.add(box(0.50, 0.10, 0.50, robeDark, 0, -0.60, 0));
      arm.add(box(0.52, 0.04, 0.52, goldMat, 0, -0.54, 0));
      hand.add(box(0.18, 0.08, 0.44, silverMat, side * 0.14, 0.04, 0.08));
    }

    rig.body.add(box(0.98, 0.16, 0.58, robeDark, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.18, 0.60, silverMat, 0, 1.06, 0.01));
    for (const x of [-0.28, 0.0, 0.26]) rig.body.add(box(0.035, 0.34, 0.035, silverMat, x, 0.86, 0.30));
    rig.body.add(box(0.08, 0.12, 0.06, iceGem, -0.18, 0.66, 0.30));
    rig.body.add(box(0.07, 0.12, 0.06, silverMat, 0.12, 0.68, 0.30));
    rig.body.add(box(0.14, 0.78, 0.06, robeWhite, 0.34, 0.64, 0.28));
    rig.body.add(box(0.15, 0.08, 0.07, goldMat, 0.34, 0.26, 0.28));
    rig.body.add(box(0.96, 0.72, 0.60, robeWhite, 0, 0.66, 0));
    rig.body.add(box(0.98, 0.36, 0.62, robeIvory, 0, 0.28, 0));
    for (let i = -2; i <= 2; i++) {
      rig.body.add(box(0.13, 0.86, 0.64, i % 2 === 0 ? robeIvory : robeWhite, i * 0.18, 0.52, 0));
      rig.body.add(box(0.05, 0.88, 0.65, robeDark, i * 0.18, 0.50, 0));
    }

    const haoriTails = new THREE.Group();
    haoriTails.position.set(0, 1.42, -0.30);
    rig.body.add(haoriTails);
    for (const side of [-1, 1]) {
      const tail = box(0.32, 1.05, 0.07, robeWhite, side * 0.32, -0.48, 0);
      tail.rotation.z = side * 0.05;
      haoriTails.add(tail);
      haoriTails.add(box(0.34, 0.08, 0.08, goldMat, side * 0.32, -1.00, 0));
    }
    haoriTails.add(box(0.36, 1.12, 0.07, robeIvory, 0, -0.52, -0.02));

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.50, 0.46, 0.52, robeWhite, 0, -0.70, 0.02));
      for (let s = 0; s < 3; s++) leg.add(box(0.52, 0.08, 0.54, robeDark, 0, -0.56 - s * 0.15, 0.02));
      leg.add(box(0.52, 0.10, 0.56, silverMat, 0, -0.92, 0.03));
    }

    const sheathGroup = new THREE.Group();
    sheathGroup.position.set(0.48, 1.02, -0.12);
    sheathGroup.rotation.x = 0.45;
    sheathGroup.rotation.z = -0.25;
    sheathGroup.add(box(0.10, 0.12, 1.38, robeWhite, 0, 0, -0.45));
    sheathGroup.add(box(0.11, 0.05, 1.34, silverMat, 0, 0.04, -0.45));
    sheathGroup.add(box(0.09, 0.11, 0.55, robeIvory, 0, 0, 0.50));
    sheathGroup.add(box(0.12, 0.14, 0.08, goldMat, 0, 0, 0.22));
    sheathGroup.add(box(0.11, 0.13, 0.06, silverMat, 0, 0, 0.78));
    rig.body.add(sheathGroup);
    rig.handR.add(blade(0xf1f5f9, 2.25, 0.13));

    const lash = new THREE.Group();
    lash.position.set(0, 2.8, -0.3);
    const whipMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xcbd5e1, emissiveIntensity: 1.1, roughness: 0.6 });
    const whip: THREE.Group[] = [];
    let anchor: THREE.Object3D = lash;
    for (let i = 0; i < 8; i++) {
      const segment = new THREE.Group();
      if (i > 0) segment.position.z = 0.7;
      segment.add(box(0.22 - i * 0.022, 0.10, 0.75, whipMat, 0, 0, 0.35));
      segment.add(box(0.10, 0.11, 0.45, iceGem, 0, 0, 0.35));
      anchor.add(segment);
      whip.push(segment);
      anchor = segment;
    }
    rig.root.add(lash);
    ward(rig, "wall", 0xe2e8f0, 0x7dd3fc);

    return (f, time) => {
      const isWhip = f.anim.name === "whip";
      const isDash = f.anim.name === "hairdash";
      lash.visible = isWhip;
      lash.rotation.y = Math.sin(f.anim.t * 12) * 0.9;
      for (let i = 0; i < whip.length; i++) {
        const piece = whip[i];
        if (piece) {
          piece.rotation.y = Math.sin(f.anim.t * 14 - i * 0.65) * 0.22;
          piece.rotation.x = Math.cos(f.anim.t * 12 - i * 0.5) * 0.12;
        }
      }
      locks.rotation.x = isDash ? 0.35 : 0;
      locks.rotation.z = Math.sin(time * 2) * 0.04;
      haoriTails.rotation.x = 0.06 + Math.min(0.55, f.speedNow * 0.05) + Math.sin(time * 2.1) * 0.03;
      iceGem.emissiveIntensity = 1.6 + Math.sin(time * 4) * 0.4 + (isWhip ? 1.2 : 0);
    };
  },
};
