import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, belt, blade, boots, eyes, hair } from "./helpers";

export const draellaLook: LookDef = {
  frame: "slender",
  scale: 1.02,
  skin: 0xf3dcc8,
  torso: 0x3f5a36,
  arms: 0xf3dcc8,
  legs: 0x2d3928,
  face(ctx, s) { eyes(ctx, s, "#166534"); },
  chest(ctx, s) {
    ctx.fillStyle = "#f3dcc8";
    for (const [x, y] of [[0.1, 0.18], [0.7, 0.46], [0.3, 0.73]] as const) {
      ctx.beginPath(); ctx.moveTo(s * x, s * y); ctx.lineTo(s * (x + 0.22), s * (y + 0.05)); ctx.lineTo(s * (x + 0.1), s * (y + 0.15)); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = "#947448";
    ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.lineTo(s, s * 0.8); ctx.stroke();
  },
  build(rig) {
    costume(rig,"draella",0x35402d,0x968064);
    const locks = hair(rig, 0xc2410c, 2.3);
    belt(rig, 0x60452c);
    boots(rig, 0x514232);
    const skin = plastic(0xf3dcc8);
    for (const side of [-1, 1]) {
      const ear = box(0.32, 0.13, 0.12, skin, side * 0.45, 0.36, 0.05);
      ear.rotation.z = side * 0.4;
      rig.head.add(ear);
    }
    const wood = plastic(0x79532a);
    const bow = new THREE.Group();
    const upper = box(0.12, 0.75, 0.12, wood, 0, 0.4, 0.18);
    const lower = box(0.12, 0.75, 0.12, wood, 0, -0.4, 0.18);
    upper.rotation.x = -0.4; lower.rotation.x = 0.4;
    bow.add(upper, lower, box(0.04, 1.35, 0.04, plastic(0xe5dcc6), 0, 0, -0.07));
    bow.add(box(0.1, 0.3, 0.1, wood, 0, 0, 0.28));
    rig.handL.add(bow);
    rig.handR.add(blade(0xcbd5e1, 0.7, 0.14));
    // Ragged cloak and a quiver of arrows.
    const cloak = box(0.82, 1.3, 0.07, plastic(0x354b2e), 0, 1.25, -0.35);
    rig.body.add(cloak);
    const quiver = box(0.25, 0.8, 0.25, plastic(0x664127), 0.38, 1.6, -0.48);
    quiver.rotation.z = -0.2;
    rig.body.add(quiver);
    for (const x of [0.28, 0.38, 0.48]) rig.body.add(box(0.03, 0.7, 0.03, plastic(0xbda47a), x, 1.98, -0.48));
    const ice = plastic(0xc5f0ff, { emissive: 0x38bdf8, emissiveIntensity: 1.3 });
    const spear = box(0.1, 0.2, 2.6, ice, 0, 0, 1.1);
    rig.handR.add(spear);
    return (f, time) => {
      spear.visible = f.anim.name === "shoot" && (f.cds[3] ?? 0) > 9;
      locks.rotation.z = Math.sin(time * 2) * 0.025;
      cloak.rotation.x = 0.12 + f.speedNow * 0.055;
      ice.emissiveIntensity = 1.2 + Math.sin(time * 5) * 0.3;
    };
  },
};
