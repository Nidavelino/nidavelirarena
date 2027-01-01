import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

/** Straw-and-burlap practice dummy. Its fighter body remains physics-enabled. */
export const trainingDummyLook: LookDef = {
  frame: "strong",
  scale: 1,
  skin: 0xb58a56,
  torso: 0x8b623c,
  arms: 0xa17a4e,
  legs: 0x68482f,
  face(ctx, s) {
    ctx.fillStyle = "#b58a56";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#3d2c1c";
    ctx.lineWidth = s * 0.045;
    ctx.lineCap = "square";
    for (const x of [0.34, 0.66]) {
      ctx.beginPath();
      ctx.moveTo((x - 0.045) * s, 0.39 * s);
      ctx.lineTo((x + 0.045) * s, 0.48 * s);
      ctx.moveTo((x + 0.045) * s, 0.39 * s);
      ctx.lineTo((x - 0.045) * s, 0.48 * s);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0.35 * s, 0.67 * s);
    ctx.lineTo(0.43 * s, 0.72 * s);
    ctx.lineTo(0.5 * s, 0.68 * s);
    ctx.lineTo(0.57 * s, 0.72 * s);
    ctx.lineTo(0.65 * s, 0.67 * s);
    ctx.stroke();
  },
  chest(ctx, s) {
    ctx.fillStyle = "#8b623c";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#d7b77b";
    ctx.lineWidth = s * 0.075;
    ctx.beginPath();
    ctx.moveTo(0.12 * s, 0.1 * s);
    ctx.lineTo(0.88 * s, 0.9 * s);
    ctx.moveTo(0.88 * s, 0.1 * s);
    ctx.lineTo(0.12 * s, 0.9 * s);
    ctx.stroke();
    ctx.strokeStyle = "#493322";
    ctx.lineWidth = s * 0.018;
    for (let y = 0.18; y < 0.9; y += 0.13) {
      ctx.beginPath();
      ctx.moveTo(0.16 * s, y * s);
      ctx.lineTo(0.84 * s, y * s);
      ctx.stroke();
    }
  },
  sleeve(ctx, s) {
    ctx.strokeStyle = "#d7b77b";
    ctx.lineWidth = s * 0.055;
    for (const y of [0.25, 0.72]) {
      ctx.beginPath();
      ctx.moveTo(0.08 * s, y * s);
      ctx.lineTo(0.92 * s, y * s);
      ctx.stroke();
    }
  },
  build(rig) {
    const rope = plastic(0xd2b27b);
    const darkRope = plastic(0x5b3e29);
    const straw = plastic(0xd9b968);
    const wood = plastic(0x67472e);

    // Head cap and visible straw tufts.
    rig.head.add(
      box(0.58, 0.12, 0.54, straw, 0, 0.62, 0),
      box(0.12, 0.42, 0.1, straw, -0.2, 0.52, 0.02),
      box(0.1, 0.34, 0.1, straw, 0.18, 0.55, 0.02),
    );

    // Crossed cloth straps and a rope belt.
    const strapLeft = box(0.13, 0.95, 0.08, rope, -0.19, 1.65, 0.25);
    strapLeft.rotation.z = Math.PI / 7;
    const strapRight = box(0.13, 0.95, 0.08, rope, 0.19, 1.65, 0.25);
    strapRight.rotation.z = -Math.PI / 7;
    rig.body.add(
      strapLeft,
      strapRight,
      box(0.98, 0.13, 0.5, darkRope, 0, 1.12, 0),
      box(0.2, 0.18, 0.08, rope, 0, 1.12, 0.29),
      box(0.1, 0.12, 0.1, wood, 0, 2.26, -0.02),
    );

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(
        box(0.43, 0.11, 0.43, rope, 0, -0.43, 0),
        box(0.38, 0.1, 0.38, darkRope, 0, -0.87, 0),
      );
    }
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(
        box(0.42, 0.1, 0.42, rope, 0, -0.52, 0.02),
      );
    }

    // A small wooden crossbar makes the silhouette read as a practice target.
    rig.body.add(
      box(1.62, 0.1, 0.12, wood, 0, 2.06, -0.34),
      box(0.12, 2.25, 0.12, wood, 0, 1.1, -0.34),
    );
  },
};
