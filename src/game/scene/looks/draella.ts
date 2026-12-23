import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, belt, blade, boots, eyes, hair } from "./helpers";

const SKIN = 0xf3dcc8;
const MOSS = 0x2f4a2a;

/** Draella: a tall elf, very long burnt-orange hair, a dark moss dress with a leather strap, a torn cape and a quiver. */
export const draellaLook: LookDef = {
  frame: "slender",
  scale: 1.02,
  skin: SKIN,
  torso: MOSS,
  arms: SKIN,
  legs: 0x243320,
  face(ctx, s) { eyes(ctx, s, "#166534"); },
  chest(ctx, s) {
    ctx.fillStyle = "#f3dcc8";
    ctx.beginPath(); ctx.moveTo(s * 0.3, 0); ctx.lineTo(s * 0.5, s * 0.2); ctx.lineTo(s * 0.7, 0); ctx.fill();
    // Tears in the cloth.
    for (const [x, y] of [[0.1, 0.3], [0.68, 0.52], [0.3, 0.76]] as const) {
      ctx.beginPath(); ctx.moveTo(s * x, s * y); ctx.lineTo(s * (x + 0.2), s * (y + 0.04)); ctx.lineTo(s * (x + 0.09), s * (y + 0.13)); ctx.closePath(); ctx.fill();
    }
    // The leather strap across the chest, with its buckle.
    ctx.strokeStyle = "#6b4a2c";
    ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(0, s * 0.08); ctx.lineTo(s, s * 0.82); ctx.stroke();
    ctx.fillStyle = "#c9a56a";
    ctx.fillRect(s * 0.44, s * 0.38, s * 0.1, s * 0.1);
  },
  build(rig) {
    costume(rig, "draella", 0x29402a, 0x968064);
    const locks = hair(rig, 0xc2410c, 2.6);
    belt(rig, 0x60452c);
    boots(rig, 0x514232);
    const skin = plastic(SKIN);
    const dress = plastic(MOSS);
    // Long elf ears.
    for (const side of [-1, 1]) {
      const ear = box(0.42, 0.12, 0.1, skin, side * 0.48, 0.38, 0.03);
      ear.rotation.z = side * 0.45;
      rig.head.add(ear);
    }
    // The skirt of the dress: uneven panels, torn at the hem.
    const skirt: THREE.Mesh[] = [];
    for (const [x, z, h, r] of [[-0.2, 0.25, 0.62, 0.06], [0.2, 0.25, 0.48, -0.08], [-0.22, -0.25, 0.56, -0.05], [0.2, -0.25, 0.66, 0.07]] as const) {
      const panel = box(0.42, h, 0.07, dress, x, 1.06 - h / 2, z);
      panel.rotation.z = r;
      rig.body.add(panel);
      skirt.push(panel);
    }
    for (const side of [-1, 1]) rig.body.add(box(0.07, 0.5, 0.44, dress, side * 0.4, 0.82, 0));
    // The bow, gripped at the middle and held upright when the arm comes up.
    const wood = plastic(0x79532a);
    const bow = new THREE.Group();
    const upper = box(0.12, 0.75, 0.12, wood, 0, 0.4, 0.18);
    const lower = box(0.12, 0.75, 0.12, wood, 0, -0.4, 0.18);
    upper.rotation.x = -0.4; lower.rotation.x = 0.4;
    bow.add(upper, lower, box(0.04, 1.35, 0.04, plastic(0xe5dcc6), 0, 0, -0.07));
    bow.add(box(0.1, 0.3, 0.1, wood, 0, 0, 0.28));
    rig.handL.add(aimed(bow));
    rig.handR.add(blade(0xcbd5e1, 0.7, 0.14));
    // A torn green cape in three strips and a quiver of arrows on the back.
    const cape = new THREE.Group();
    cape.position.set(0, 1.95, -0.34);
    const cloth = plastic(0x2c4a2b);
    cape.add(box(0.34, 1.35, 0.06, cloth, -0.26, -0.68, 0), box(0.3, 1.05, 0.06, cloth, 0.04, -0.53, 0), box(0.26, 1.25, 0.06, cloth, 0.3, -0.63, 0), box(0.86, 0.16, 0.08, cloth, 0, -0.04, 0));
    rig.body.add(cape);
    const quiver = box(0.25, 0.8, 0.25, plastic(0x664127), 0.38, 1.6, -0.48);
    quiver.rotation.z = -0.2;
    rig.body.add(quiver);
    for (const x of [0.28, 0.38, 0.48]) rig.body.add(box(0.03, 0.7, 0.03, plastic(0xbda47a), x, 1.98, -0.48), box(0.07, 0.1, 0.07, plastic(0xc2410c), x, 2.32, -0.48));
    const ice = plastic(0xc5f0ff, { emissive: 0x38bdf8, emissiveIntensity: 1.3 });
    // The ice spear lies along the arm, so it points at the target.
    const spear = box(0.1, 0.2, 2.6, ice, 0, -1.1, 0);
    spear.rotation.x = Math.PI / 2;
    rig.handR.add(spear);
    return (f, time) => {
      spear.visible = f.anim.name === "shoot" && (f.cds[3] ?? 0) > 9;
      locks.rotation.z = Math.sin(time * 2) * 0.025;
      cape.rotation.x = 0.1 + Math.min(0.8, f.speedNow * 0.06) + Math.sin(time * 1.7) * 0.03;
      skirt.forEach((p, i) => { p.rotation.x = (i < 2 ? -1 : 1) * Math.min(0.5, f.speedNow * 0.05); });
      ice.emissiveIntensity = 1.2 + Math.sin(time * 5) * 0.3;
    };
  },
};
