import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { boots } from "./helpers";

const SKIN = 0xe8c9a8;

/** A serrated sword: a chipped blade with a row of teeth along the edge. */
function serrated(): THREE.Group {
  const g = new THREE.Group();
  const steel = plastic(0x8fa3b8, { metalness: 0.8 });
  g.add(box(0.09, 0.09, 0.32, plastic(0x3b2a1e), 0, 0, 0.06));
  g.add(box(0.1, 0.3, 0.08, plastic(0x57534e), 0, 0, 0.25));
  g.add(box(0.06, 0.2, 1.5, steel, 0, 0, 1.05));
  for (let i = 0; i < 7; i++) {
    const tooth = box(0.05, 0.14, 0.14, steel, 0, 0.12, 0.42 + i * 0.2);
    tooth.rotation.x = Math.PI / 4;
    g.add(tooth);
  }
  return g;
}

/** Inosuke: bare chest, fur trousers, two serrated swords and a white boar mask with blue eyes. */
export const inosukeLook: LookDef = {
  frame: "balanced",
  scale: 0.93,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: 0x6b4a2f,
  face(ctx, s) {
    // The mask: white hide, wide blue eyes, dark tear marks.
    ctx.fillStyle = "#efebe2";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#cfc8ba";
    for (let i = 0; i < 7; i++) ctx.fillRect(s * (0.06 + i * 0.13), 0, s * 0.05, s * (0.12 + (i % 3) * 0.05));
    for (const x of [0.27, 0.73]) {
      ctx.fillStyle = "#1c1917";
      ctx.beginPath(); ctx.ellipse(s * x, s * 0.4, s * 0.15, s * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.ellipse(s * x, s * 0.4, s * 0.1, s * 0.085, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0c4a6e";
      ctx.beginPath(); ctx.arc(s * x, s * 0.4, s * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.06), s * 0.34, s * 0.035, s * 0.035);
      ctx.fillStyle = "#57534e";
      ctx.fillRect(s * (x - 0.015), s * 0.52, s * 0.03, s * 0.14);
    }
  },
  chest(ctx, s) {
    ctx.strokeStyle = "#c9a886";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.08); ctx.lineTo(s * 0.5, s * 0.8); ctx.stroke();
    for (const y of [0.3, 0.5, 0.64, 0.78]) { ctx.beginPath(); ctx.moveTo(s * 0.26, s * y); ctx.lineTo(s * 0.74, s * y); ctx.stroke(); }
    // Old scars.
    ctx.strokeStyle = "#b07a66";
    ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.16); ctx.lineTo(s * 0.4, s * 0.34); ctx.moveTo(s * 0.62, s * 0.55); ctx.lineTo(s * 0.8, s * 0.42); ctx.stroke();
  },
  build(rig) {
    boots(rig, 0x4a3423);
    const hide = plastic(0xe7e2d6);
    const bristle = plastic(0xb8b0a2);
    const fur = plastic(0x6b4a2f);
    const darkFur = plastic(0x4a3423);
    // The boar mask covers the whole head: hide on every side, a snout, tusks and ears.
    rig.head.add(box(0.58, 0.12, 0.56, hide, 0, 0.64, 0), box(0.58, 0.62, 0.08, hide, 0, 0.31, -0.27));
    for (const side of [-1, 1]) {
      rig.head.add(box(0.06, 0.62, 0.52, hide, side * 0.28, 0.31, 0));
      const ear = box(0.16, 0.3, 0.08, hide, side * 0.26, 0.82, -0.04);
      ear.rotation.z = -side * 0.45;
      rig.head.add(ear);
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 5), plastic(0xfffbeb));
      tusk.position.set(side * 0.15, 0.2, 0.36);
      tusk.rotation.z = -side * 0.25;
      rig.head.add(tusk);
    }
    rig.head.add(box(0.28, 0.2, 0.18, plastic(0xe6b8b0), 0, 0.15, 0.31));
    for (const x of [-0.06, 0.06]) rig.head.add(box(0.05, 0.07, 0.02, plastic(0x7a4b47), x, 0.15, 0.405));
    // A ridge of bristles from the brow down the back of the neck.
    const mane: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const tuft = box(0.1, 0.2, 0.14, bristle, 0, 0.74 - Math.max(0, i - 2) * 0.2, 0.16 - i * 0.12);
      tuft.rotation.x = -0.4 - i * 0.2;
      rig.head.add(tuft);
      mane.push(tuft);
    }
    // Fur at the waist and down the legs, wraps on the wrists.
    rig.body.add(box(0.84, 0.3, 0.52, fur, 0, 1.12, 0));
    for (let i = 0; i < 6; i++) {
      const tuft = box(0.16, 0.24, 0.08, i % 2 ? fur : darkFur, -0.33 + i * 0.132, 0.94, 0.25);
      tuft.rotation.z = (i % 2 ? 1 : -1) * 0.2;
      rig.body.add(tuft);
    }
    for (const leg of [rig.legL, rig.legR]) leg.add(box(0.5, 0.62, 0.5, fur, 0, -0.38, 0), box(0.44, 0.2, 0.46, darkFur, 0, -0.74, 0));
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.3, 0.18, 0.3, plastic(0xd9d4c8), 0, -0.82, 0));
    rig.handR.add(serrated());
    rig.handL.add(serrated());
    return (f, time) => {
      const wild = f.statuses.some((s) => s.kind === "tornado" || s.kind === "instinto");
      mane.forEach((t, i) => { t.scale.y = 1 + (wild ? 0.6 : 0) + Math.sin(time * (wild ? 18 : 3) + i) * 0.08; });
    };
  },
};
