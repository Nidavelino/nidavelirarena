import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

const STEEL = 0x2b3140;
const STEEL_LIGHT = 0x596378;
const STORM = 0x4cc9ff;

export const gutsLook: LookDef = {
  scale: 0.92,
  skin: 0x23283a,
  torso: STEEL,
  arms: STEEL,
  legs: 0x1b1f2b,
  // The head is a closed helmet: a visor slit with two lit eyes.
  face(ctx, s) {
    ctx.fillStyle = "#2b3140";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#596378";
    ctx.fillRect(s * 0.44, 0, s * 0.12, s);
    ctx.fillRect(0, s * 0.3, s, s * 0.07);
    ctx.fillStyle = "#05070c";
    ctx.fillRect(s * 0.1, s * 0.4, s * 0.8, s * 0.17);
    ctx.fillStyle = "#9be7ff";
    ctx.fillRect(s * 0.2, s * 0.44, s * 0.2, s * 0.08);
    ctx.fillRect(s * 0.6, s * 0.44, s * 0.2, s * 0.08);
    ctx.fillStyle = "#05070c";
    for (let i = 0; i < 5; i++) ctx.fillRect(s * (0.2 + i * 0.14), s * 0.68, s * 0.05, s * 0.2);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#3a4256";
    ctx.beginPath();
    ctx.moveTo(s * 0.08, s * 0.06);
    ctx.lineTo(s * 0.92, s * 0.06);
    ctx.lineTo(s * 0.74, s * 0.66);
    ctx.lineTo(s * 0.5, s * 0.8);
    ctx.lineTo(s * 0.26, s * 0.66);
    ctx.closePath();
    ctx.fill();
    // Dragon sigil.
    ctx.strokeStyle = "#7fdcff";
    ctx.lineWidth = s * 0.045;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.2);
    ctx.lineTo(s * 0.5, s * 0.42);
    ctx.lineTo(s * 0.7, s * 0.2);
    ctx.moveTo(s * 0.5, s * 0.42);
    ctx.lineTo(s * 0.5, s * 0.64);
    ctx.moveTo(s * 0.38, s * 0.5);
    ctx.lineTo(s * 0.5, s * 0.58);
    ctx.lineTo(s * 0.62, s * 0.5);
    ctx.stroke();
    ctx.fillStyle = "#11141c";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(s * 0.42, s * 0.86, s * 0.16, s * 0.14);
  },
  build(rig) {
    const steel = plastic(STEEL, { metalness: 0.75, roughness: 0.35 });
    const light = plastic(STEEL_LIGHT, { metalness: 0.8, roughness: 0.3 });
    const cloth = plastic(0x7a1220, { roughness: 0.9 });
    const glow = new THREE.MeshStandardMaterial({ color: 0x06202c, emissive: STORM, emissiveIntensity: 1.2 });

    // Helmet: brow, crest and two dragon horns.
    rig.head.add(box(0.7, 0.14, 0.7, light, 0, 0.62, 0));
    rig.head.add(box(0.1, 0.24, 0.6, glow, 0, 0.76, -0.02));
    for (const side of [-1, 1]) {
      const horn = box(0.14, 0.5, 0.14, light, side * 0.36, 0.72, -0.12);
      horn.rotation.set(-0.5, 0, -side * 0.55);
      rig.head.add(horn);
      const tip = box(0.09, 0.3, 0.09, plastic(0xe8e2d0), side * 0.52, 1.02, -0.3);
      tip.rotation.set(-0.8, 0, -side * 0.3);
      rig.head.add(tip);
    }

    // Pauldrons, gauntlets, greaves.
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.7, 0.34, 0.7, light, 0, -0.06, 0));
      arm.add(box(0.2, 0.2, 0.74, glow, 0, 0.1, 0));
      arm.add(box(0.58, 0.36, 0.58, steel, 0, -0.76, 0));
    }
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.58, 0.4, 0.58, steel, 0, -0.8, 0));
      leg.add(box(0.3, 0.2, 0.1, light, 0, -0.4, 0.28));
    }
    rig.body.add(box(1.1, 0.22, 0.6, light, 0, 1.92, 0));

    // Cape.
    const cape = new THREE.Group();
    cape.position.set(0, 1.95, -0.3);
    cape.add(box(0.96, 1.5, 0.06, cloth, 0, -0.75, 0));
    rig.body.add(cape);

    // The greatsword, held along +Z.
    const sword = new THREE.Group();
    const bladeMat = plastic(0xb9c4d6, { metalness: 0.9, roughness: 0.22 });
    sword.add(box(0.12, 0.12, 0.6, plastic(0x3b2a1e), 0, 0, 0.1));
    sword.add(box(0.14, 0.7, 0.16, light, 0, 0, 0.45));
    sword.add(box(0.09, 0.44, 2.4, bladeMat, 0, 0, 1.7));
    const tip = box(0.09, 0.3, 0.3, bladeMat, 0, 0, 2.98);
    sword.add(tip);
    const runeLine = box(0.11, 0.1, 2.1, glow, 0, 0, 1.7);
    sword.add(runeLine);
    rig.handR.add(sword);

    let charge = 0;
    return (f, time, dt) => {
      const on = f.statuses.some((s) => s.kind === "thunder");
      charge += ((on ? 1 : 0) - charge) * (1 - Math.exp(-8 * dt));
      glow.emissiveIntensity = 1.2 + charge * (4 + Math.sin(time * 30) * 1.5);
      runeLine.scale.set(1 + charge * 0.6, 1 + charge * 2.2, 1);
      cape.rotation.x = 0.12 + Math.min(0.9, f.speedNow * 0.07) + Math.sin(time * 3 + f.id) * 0.05;
    };
  },
};
