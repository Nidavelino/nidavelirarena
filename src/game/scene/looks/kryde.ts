import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, belt, boots, costume, eyes, glow, hair } from "./helpers";

/** Kryde "Ghost": dark overcoat, eyepatch, a sword of black sand and a revolver. */
export const krydeLook: LookDef = {
  frame: "balanced",
  scale: 1.03,
  skin: 0xe6cdb8,
  torso: 0x1f1b1a,
  arms: 0x1f1b1a,
  legs: 0x151314,
  face(ctx, s) {
    eyes(ctx, s, "#c9a66b");
    // The eyepatch and its strap.
    ctx.fillStyle = "#0b0a0a";
    ctx.fillRect(s * 0.58, s * 0.36, s * 0.26, s * 0.22);
    ctx.save();
    ctx.translate(s * 0.5, s * 0.36);
    ctx.rotate(-0.22);
    ctx.fillRect(-s * 0.6, -s * 0.025, s * 1.2, s * 0.05);
    ctx.restore();
  },
  chest(ctx, s) {
    ctx.fillStyle = "#3a3330";
    ctx.beginPath(); ctx.moveTo(s * 0.34, 0); ctx.lineTo(s * 0.66, 0); ctx.lineTo(s * 0.5, s * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c9a66b";
    for (const y of [0.56, 0.7, 0.84]) ctx.fillRect(s * 0.47, s * y, s * 0.06, s * 0.05);
  },
  build(rig) {
    costume(rig, "severino", 0x1c1817, 0x6b5a3c);
    hair(rig, 0x0d0d10, 0.5);
    belt(rig, 0x2a211a);
    boots(rig, 0x0f0e0e);
    // A high collar.
    for (const side of [-1, 1]) {
      const collar = box(0.1, 0.34, 0.4, plastic(0x1c1817), side * 0.3, 2.34, -0.04);
      collar.rotation.z = side * -0.25;
      rig.body.add(collar);
    }
    // The sword of black sand: a dark blade with grains that drift off it.
    const sword = new THREE.Group();
    const sand = glow(0xc9a66b);
    sword.add(box(0.09, 0.09, 0.32, plastic(0x2b1c16), 0, 0, 0.06));
    sword.add(box(0.1, 0.4, 0.08, plastic(0x6b5a3c, { metalness: 0.6 }), 0, 0, 0.26));
    sword.add(box(0.07, 0.2, 1.6, plastic(0x0c0a09), 0, 0, 1.1));
    sword.add(box(0.02, 0.22, 1.5, sand, 0, 0, 1.1));
    const grains: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const grain = box(0.05, 0.05, 0.05, sand, 0, 0, 0.5 + i * 0.25);
      sword.add(grain);
      grains.push(grain);
    }
    rig.handR.add(sword);
    const revolver = new THREE.Group();
    const iron = plastic(0x3f3f46, { metalness: 0.8 });
    revolver.add(box(0.09, 0.12, 0.55, iron, 0, 0.03, 0.32), box(0.16, 0.16, 0.16, iron, 0, 0.02, 0.16), box(0.09, 0.26, 0.11, plastic(0x4a2a1c), 0, -0.11, 0.06));
    rig.handL.add(aimed(revolver));
    return (f, time) => {
      revolver.visible = f.anim.name === "shoot";
      const guard = f.statuses.some((s) => s.kind === "guarda");
      sand.emissiveIntensity = (guard ? 3 : 1.4) + Math.sin(time * 6) * 0.3;
      grains.forEach((gr, i) => {
        const k = (time * 0.8 + i * 0.17) % 1;
        gr.position.y = k * 0.5;
        gr.scale.setScalar(1 - k);
      });
    };
  },
};
