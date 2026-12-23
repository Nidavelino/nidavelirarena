import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, blade, eyes, hair } from "./helpers";

/** The exact same crimson as Claire. */
const CRIMSON = 0xdc143c;
export const zahirLook: LookDef = {
  frame: "balanced",
  scale: 0.92,
  skin: 0xd9a273,
  torso: 0xd9a273,
  arms: 0xd9a273,
  legs: 0x1f9bb3,
  face(ctx, s) {
    eyes(ctx, s, "#111111", true);
    ctx.fillStyle = "#06080b";
    ctx.fillRect(s * 0.08, s * 0.36, s * 0.35, s * 0.2);
    ctx.fillRect(s * 0.57, s * 0.36, s * 0.35, s * 0.2);
    ctx.fillRect(s * 0.41, s * 0.4, s * 0.18, s * 0.06);
    ctx.fillStyle = "#475569";
    ctx.fillRect(s * 0.14, s * 0.39, s * 0.17, s * 0.04);
    ctx.fillRect(s * 0.63, s * 0.39, s * 0.17, s * 0.04);
  },
  chest(ctx, s) {
    ctx.strokeStyle = "#874938";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.15);
    ctx.lineTo(s * 0.8, s * 0.65);
    ctx.moveTo(s * 0.8, s * 0.15);
    ctx.lineTo(s * 0.2, s * 0.65);
    ctx.stroke();
    ctx.fillStyle = "#14b8a6";
    ctx.fillRect(0, s * 0.9, s, s * 0.1);
  },
  build(rig) {
    costume(rig,"zahir",0x195d67,0xb8a078);
    const locks = hair(rig, CRIMSON, 0.6);
    const shades = plastic(0x090b11, { metalness: 0.4, roughness: 0.18 });
    for (const x of [-0.19, 0.19]) rig.head.add(box(0.24, 0.14, 0.05, shades, x, 0.33, 0.34));
    rig.head.add(box(0.15, 0.04, 0.05, shades, 0, 0.34, 0.34));
    // Rolled joint and its tiny ember, always at the corner of the smile.
    const paper = plastic(0xf7e7c1);
    rig.head.add(box(0.06, 0.06, 0.32, paper, 0.15, 0.17, 0.46));
    const ember = plastic(0x6c2410, { emissive: 0xff5a16, emissiveIntensity: 1.5 });
    rig.head.add(box(0.065, 0.065, 0.05, ember, 0.15, 0.17, 0.63));
    const smokeMat = plastic(0xe5e7eb, { transparent: true, opacity: 0.15, depthWrite: false });
    const puffs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const puff = box(0.14, 0.14, 0.14, smokeMat);
      rig.head.add(puff);
      puffs.push(puff);
    }
    rig.handL.add(blade(0xe2e8f0, 0.75, 0.16));
    rig.handR.add(blade(0xe2e8f0, 0.75, 0.16));
    const board = new THREE.Group();
    const teal = plastic(0x17a9bb);
    board.add(box(0.8, 0.12, 2.3, teal));
    board.add(box(0.13, 0.14, 2.4, plastic(0xffe7b8), 0, 0.03, 0));
    const tip = box(0.55, 0.12, 0.4, teal, 0, 0.08, 1.3);
    tip.rotation.x = -0.3;
    board.add(tip);
    rig.root.add(board);
    return (f, time) => {
      const surf = f.anim.name === "surf";
      board.visible = surf;
      board.position.set(0, 0.08, 0);
      locks.rotation.z = Math.sin(time * 3) * 0.035;
      ember.emissiveIntensity = 1.6 + Math.sin(time * 4) * 0.4;
      for (let i = 0; i < puffs.length; i++) {
        const puff = puffs[i];
        if (!puff) continue;
        const t = (time * 0.5 + i / 3) % 1;
        puff.position.set(0.15 + Math.sin(t * 5 + i) * 0.1, 0.2 + t * 0.75, 0.65);
        puff.scale.setScalar(0.4 + t * 1.3);
      }
    };
  },
};
