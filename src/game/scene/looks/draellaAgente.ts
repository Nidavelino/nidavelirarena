import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, glow } from "./helpers";

const SKIN = 0xf3dcc8;
const HAIR_RED = 0xe11d1d;
const HAIR_DARK = 0xa60f0f;
const OLIVE = 0x52612c;
const OLIVE_DARK = 0x3a451e;
const BEIGE = 0xcdb891;
const BEIGE_DARK = 0xb39e79;
const LEATHER = 0x5c3a21;
const LEATHER_DARK = 0x3a2312;
const GUN_METAL = 0x3f4652;
const GUN_DARK = 0x23272e;
const GUN_WOOD = 0x6b4226;
const SILVER = 0x9ca3af;

export const draellaBatedoraLook: LookDef = {
  frame: "slender", scale: 0.96, skin: SKIN, torso: OLIVE, arms: OLIVE, legs: BEIGE,
  face(ctx, s) {
    ctx.fillStyle = "#f3dcc8"; ctx.fillRect(0, 0, s, s);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#2a1d17"; ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.06);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(s * (x - 0.09), s * 0.45, s * 0.18, s * 0.08);
      ctx.fillStyle = "#4b6b88"; ctx.fillRect(s * (x - 0.05), s * 0.45, s * 0.1, s * 0.08);
      ctx.fillStyle = "#141820"; ctx.fillRect(s * (x - 0.015), s * 0.46, s * 0.03, s * 0.06);
    }
    ctx.fillStyle = "#8c140c"; ctx.fillRect(s * 0.18, s * 0.35, s * 0.22, s * 0.04); ctx.fillRect(s * 0.6, s * 0.35, s * 0.22, s * 0.04);
    ctx.fillStyle = "#d4b39c"; ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.09);
    ctx.fillStyle = "#a86e62"; ctx.fillRect(s * 0.41, s * 0.72, s * 0.18, s * 0.03);
    ctx.fillStyle = "#bd8a6e";
    for (const [fx, fy] of [[0.22, 0.58], [0.28, 0.61], [0.72, 0.58], [0.78, 0.61]] as const) ctx.fillRect(s * fx, s * fy, s * 0.025, s * 0.025);
    ctx.fillStyle = "#e11d1d"; ctx.fillRect(0, 0, s, s * 0.22); ctx.fillRect(0, 0, s * 0.13, s * 0.55); ctx.fillRect(s * 0.87, 0, s * 0.13, s * 0.55);
    ctx.fillStyle = "#a60f0f"; ctx.fillRect(s * 0.06, s * 0.45, s * 0.07, s * 0.32); ctx.fillRect(s * 0.87, s * 0.45, s * 0.07, s * 0.32);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#52612c"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#f3dcc8"; ctx.beginPath(); ctx.moveTo(s * 0.38, 0); ctx.lineTo(s * 0.5, s * 0.22); ctx.lineTo(s * 0.62, 0); ctx.fill();
    ctx.strokeStyle = "#5c3a21"; ctx.lineWidth = s * 0.07; ctx.beginPath(); ctx.moveTo(s * 0.18, s * 0.08); ctx.lineTo(s * 0.82, s * 0.82); ctx.stroke();
    ctx.fillStyle = "#3a451e"; ctx.fillRect(s * 0.47, s * 0.24, s * 0.06, s * 0.76);
    ctx.fillStyle = "#5c3a21"; ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#9ca3af"; ctx.fillRect(s * 0.44, s * 0.87, s * 0.12, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#52612c"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#3a451e"; ctx.fillRect(0, s * 0.65, s, s * 0.12);
  },
  build(rig) {
    costume(rig, "draella_batedora", OLIVE, LEATHER);
    const skin = plastic(SKIN), olive = plastic(OLIVE, { roughness: 0.88 }), oliveDark = plastic(OLIVE_DARK, { roughness: 0.9 });
    const beige = plastic(BEIGE, { roughness: 0.9 }), beigeDark = plastic(BEIGE_DARK, { roughness: 0.9 });
    const leather = plastic(LEATHER, { roughness: 0.85 }), leatherDark = plastic(LEATHER_DARK, { roughness: 0.9 });
    const metal = plastic(SILVER, { metalness: 0.75, roughness: 0.3 });
    const hairRed = plastic(HAIR_RED, { roughness: 0.85 }), hairDark = plastic(HAIR_DARK, { roughness: 0.85 });
    const gunMetal = plastic(GUN_METAL, { metalness: 0.8, roughness: 0.25 }), gunDark = plastic(GUN_DARK, { roughness: 0.6 }), gunWood = plastic(GUN_WOOD, { roughness: 0.75 });
    const muzzleGlow = glow(0xffaa00);
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 4), skin);
      ear.position.set(side * 0.42, 0.4, 0.02); ear.rotation.z = -side * Math.PI * 0.48; ear.rotation.y = side * 0.18; rig.head.add(ear);
      rig.head.add(box(0.04, 0.12, 0.04, metal, side * 0.39, 0.2, 0.12));
    }
    const locks = new THREE.Group(); rig.head.add(locks);
    locks.add(box(0.76, 0.22, 0.76, hairRed, 0, 0.66, -0.02), box(0.70, 0.42, 0.20, hairDark, 0, 0.36, -0.34));
    locks.add(box(0.20, 0.18, 0.12, hairRed, -0.18, 0.56, 0.34), box(0.14, 0.26, 0.12, hairDark, -0.28, 0.46, 0.34), box(0.14, 0.14, 0.12, hairRed, 0.20, 0.58, 0.34));
    for (const side of [-1, 1]) {
      locks.add(box(0.11, 0.48, 0.14, hairRed, side * 0.40, 0.34, -0.04));
      locks.add(box(0.10, 0.36, 0.12, hairRed, side * 0.38, 0.16, 0.12));
      locks.add(box(0.09, 0.26, 0.10, hairDark, side * 0.36, 0.02, 0.22));
    }
    const ponytail = new THREE.Group(); ponytail.position.set(0, 0.54, -0.38); locks.add(ponytail);
    ponytail.add(box(0.20, 0.14, 0.20, leatherDark, 0, 0, 0), box(0.22, 0.30, 0.22, hairRed, 0, -0.18, -0.06), box(0.20, 0.30, 0.20, hairDark, 0, -0.44, -0.10), box(0.18, 0.28, 0.18, hairRed, 0, -0.68, -0.08));
    rig.body.add(box(0.86, 0.74, 0.52, olive, 0, 1.60, 0), box(0.22, 0.18, 0.08, skin, 0, 1.86, 0.25), box(0.06, 0.70, 0.54, oliveDark, 0, 1.60, 0.01));
    const strap = box(0.10, 0.76, 0.06, leather, 0.02, 1.62, 0.27); strap.rotation.z = 0.52; rig.body.add(strap);
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.50, 0.40, 0.50, olive, 0, -0.16, 0), box(0.52, 0.08, 0.52, oliveDark, 0, -0.34, 0));
    rig.body.add(box(0.92, 0.14, 0.56, leather, 0, 1.06, 0), box(0.18, 0.16, 0.58, metal, 0, 1.06, 0.01));
    rig.body.add(box(0.20, 0.26, 0.18, leather, -0.42, 0.84, 0.12), box(0.22, 0.08, 0.20, leatherDark, -0.42, 0.94, 0.12));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.54, 0.34, 0.56, beige, 0, -0.14, 0), box(0.56, 0.28, 0.58, beigeDark, 0, -0.40, 0), box(0.58, 0.08, 0.60, beige, 0, -0.54, 0.01));
      leg.add(box(0.50, 0.36, 0.52, leather, 0, -0.76, 0.02), box(0.52, 0.10, 0.56, leatherDark, 0, -0.94, 0.04));
      for (let i = 0; i < 2; i++) {
        const laceA = box(0.24, 0.04, 0.04, leatherDark, 0, -0.68 - i * 0.12, 0.30); laceA.rotation.z = 0.4;
        const laceB = box(0.24, 0.04, 0.04, leatherDark, 0, -0.68 - i * 0.12, 0.30); laceB.rotation.z = -0.4; leg.add(laceA, laceB);
      }
      leg.add(box(0.10, 0.08, 0.06, metal, 0.26, -0.74, 0.10));
    }
    const rifle = new THREE.Group();
    rifle.add(box(0.10, 0.16, 0.42, gunWood, 0, -0.02, -0.10), box(0.11, 0.14, 0.48, gunMetal, 0, 0.04, 0.22), box(0.09, 0.06, 0.34, gunDark, 0, 0.13, 0.18), box(0.06, 0.06, 0.68, gunDark, 0, 0.06, 0.72), box(0.08, 0.08, 0.10, gunMetal, 0, 0.06, 1.06));
    const mag = box(0.08, 0.22, 0.12, gunDark, 0, -0.11, 0.26); mag.rotation.x = 0.22; rifle.add(mag);
    rifle.add(box(0.07, 0.07, 0.16, gunMetal, 0, 0.17, 0.26), box(0.04, 0.06, 0.04, gunDark, 0, 0.15, 0.86));
    const muzzleFlash = box(0.16, 0.16, 0.22, muzzleGlow, 0, 0.06, 1.18); muzzleFlash.visible = false; rifle.add(muzzleFlash);
    rig.handR.add(aimed(rifle));
    return (f, time) => {
      const shooting = f.anim.name === "shoot" || f.anim.name === "tiro";
      muzzleFlash.visible = shooting && Math.sin(time * 45) > 0;
      muzzleGlow.emissiveIntensity = shooting ? 3.5 + Math.sin(time * 40) * 1.2 : 1.2;
      ponytail.rotation.x = 0.12 + Math.min(0.55, f.speedNow * 0.05) + Math.sin(time * 2.8) * 0.05;
      ponytail.rotation.z = Math.sin(time * 2.2) * 0.04;
      locks.rotation.z = Math.sin(time * 2.2) * 0.02;
    };
  },
};
