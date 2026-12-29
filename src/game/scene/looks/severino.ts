import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, boots, eyes, glow, hair } from "./helpers";

export const severinoLook: LookDef = {
  frame: "slender",
  scale: 1,
  skin: 0xf1d9c5,
  torso: 0x121215,
  arms: 0x121215,
  legs: 0x0c0c0f,

  face(ctx, s) {
    eyes(ctx, s, "#b3121f");
    const r = (color: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    // Heavy, frowning brows.
    r("#8a7040", 0.16, 0.29, 0.14, 0.05);
    r("#8a7040", 0.28, 0.32, 0.14, 0.05);
    r("#8a7040", 0.58, 0.32, 0.14, 0.05);
    r("#8a7040", 0.70, 0.29, 0.14, 0.05);
    // Nose, beard, moustache, mouth and goatee.
    r("#d8b49c", 0.46, 0.44, 0.08, 0.2);
    r("#b99a62", 0.06, 0.62, 0.12, 0.3);
    r("#b99a62", 0.82, 0.62, 0.12, 0.3);
    r("#b99a62", 0.14, 0.82, 0.72, 0.18);
    r("#8f7443", 0.32, 0.68, 0.36, 0.07);
    r("#8f7443", 0.30, 0.72, 0.07, 0.18);
    r("#8f7443", 0.63, 0.72, 0.07, 0.18);
    r("#9c6a62", 0.40, 0.76, 0.20, 0.04);
    r("#a88950", 0.40, 0.84, 0.20, 0.16);
  },

  chest(ctx, s) {
    // Open collar showing the neck, and the shirt seam.
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.38, 0);
    ctx.lineTo(s * 0.62, 0);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.fill();
    ctx.fillStyle = "#1c1c21";
    ctx.fillRect(s * 0.42, s * 0.22, s * 0.16, s * 0.78);
    // Blue lapels.
    ctx.strokeStyle = "#1f3a6e";
    ctx.lineWidth = s * 0.06;
    for (const [a, b, c] of [[0.3, 0.14, 0.3], [0.7, 0.86, 0.7]] as [number, number, number][]) {
      ctx.beginPath();
      ctx.moveTo(s * a, 0);
      ctx.lineTo(s * b, s * 0.3);
      ctx.lineTo(s * c, s);
      ctx.stroke();
    }
  },

  build(rig) {
    const locks = hair(rig, 0xe3cf8f, 2);
    boots(rig, 0x0b0b0d);

    const coat = plastic(0x121215);
    const blue = plastic(0x1f3a6e);
    const metal = plastic(0x8a8d96, { metalness: 0.8 });
    const blond = plastic(0xe3cf8f);

    // Long coat, open in the middle, with blue edges.
    for (const side of [-1, 1]) {
      const tail = box(0.42, 0.85, 0.58, coat, side * 0.31, 0.72, 0);
      tail.rotation.z = side * 0.05;
      tail.add(box(0.05, 0.85, 0.02, blue, -side * 0.19, 0, 0.3));
      rig.body.add(tail);
    }

    // Belt with a square buckle.
    rig.body.add(
      box(0.94, 0.12, 0.6, plastic(0x222227), 0, 1.15, 0),
      box(0.2, 0.18, 0.04, metal, 0, 1.15, 0.32),
      box(0.12, 0.1, 0.05, coat, 0, 1.15, 0.33)
    );

    // Shirt buttons.
    for (const y of [1.32, 1.5, 1.68]) {
      rig.body.add(box(0.07, 0.07, 0.04, metal, 0, y, 0.3));
    }

    // Long blond strands falling over the chest.
    for (const side of [-1, 1]) {
      rig.body.add(
        box(0.1, 0.75, 0.06, blond, side * 0.25, 1.72, 0.32),
        box(0.06, 0.3, 0.05, blond, side * 0.29, 1.3, 0.33)
      );
    }

    // Blue cuffs with a metal stud.
    for (const hand of [rig.handL, rig.handR]) {
      hand.add(
        box(0.31, 0.2, 0.31, blue, 0, 0.16, 0),
        box(0.33, 0.12, 0.33, coat, 0, 0.16, 0),
        box(0.06, 0.06, 0.03, metal, 0, 0.16, 0.18)
      );
    }

    // Sniper rifle.
    const sniper = new THREE.Group();
    const steel = plastic(0x33343e, { metalness: 0.7 });
    sniper.add(box(0.14, 0.24, 1.4, steel, 0, 0, 0.5));
    sniper.add(box(0.1, 0.1, 1, steel, 0, 0, 1.6));
    sniper.add(box(0.25, 0.32, 0.45, plastic(0x291616), 0, -0.12, -0.2));
    sniper.add(box(0.16, 0.16, 0.55, plastic(0x080a0f), 0, 0.25, 0.45));
    sniper.add(box(0.12, 0.12, 0.04, glow(0xef4444), 0, 0.25, 0.75));
    rig.handR.add(aimed(sniper));

    // The Watcher: hooded shadow with moth wings and four hands.
    const watcher = new THREE.Group();
    const shadow = plastic(0x1a1030, { transparent: true, opacity: 0.8 });
    const white = glow(0xe0f2fe);
    const part = (w: number, h: number, d: number, x: number, y: number, z = 0, tilt = 0) => {
      const m = box(w, h, d, shadow, x, y, z);
      m.rotation.z = tilt;
      watcher.add(m);
      return m;
    };

    part(0.55, 0.55, 0.4, 0, 1.85);
    part(0.66, 0.14, 0.44, 0, 2.15);
    part(0.45, 0.75, 0.2, 0, 1.2);
    part(0.34, 0.45, 0.16, 0, 0.62);
    part(0.16, 0.35, 0.1, 0.06, 0.25, 0, 0.2);

    for (const side of [-1, 1]) {
      watcher.add(box(0.09, 0.08, 0.04, white, side * 0.13, 1.88, 0.22));
      // Wings: two lobes on each side of the head.
      part(0.3, 0.75, 0.08, side * 0.5, 2.38, -0.1, -side * 0.7);
      part(0.26, 0.55, 0.08, side * 0.62, 1.98, -0.12, -side * 1.15);
      // Antennae.
      part(0.05, 0.4, 0.05, side * 0.14, 2.38, 0, -side * 0.25);
      // Two pairs of thin arms with open hands.
      for (const [y, reach, tilt] of [[1.5, 0.62, 0.55], [1.05, 0.55, -0.5]] as [number, number, number][]) {
        part(0.55, 0.09, 0.09, side * 0.4, y, 0.05, side * tilt);
        const hx = side * reach;
        const hy = y + tilt * 0.28;
        part(0.16, 0.14, 0.08, hx, hy, 0.08);
        for (const c of [-1, 0, 1]) {
          part(0.04, 0.18, 0.04, hx + side * 0.09 + c * 0.04, hy + c * 0.08, 0.1, -side * (1.1 + c * 0.4));
        }
      }
    }

    // Glitch pixels breaking off the shadow.
    const pixels = [0x67e8f9, 0xdb2777, 0x6d28d9, 0x67e8f9, 0xdb2777, 0x6d28d9].map((c, i) => {
      const m = box(0.09, 0.04, 0.04, glow(c), (i % 2 ? 1 : -1) * (0.35 + i * 0.06), 0.3 + i * 0.35, 0);
      watcher.add(m);
      return m;
    });

    watcher.position.set(0.65, 0.65, -0.65);
    rig.body.add(watcher);

    return (f, time) => {
      locks.rotation.z = Math.sin(time * 2) * 0.04;

      watcher.position.x = 0.65 + Math.sin(time * 7) * 0.035;
      watcher.position.y = 0.65 + Math.sin(time * 3) * 0.08;
      watcher.rotation.y = Math.sin(time * 5) * 0.07;
      shadow.opacity = 0.7 + Math.sin(time * 11) * 0.12;
      pixels.forEach((p, i) => { p.visible = Math.sin(time * (9 + i) + i * 2) > 0.2; });

      sniper.visible =
        f.anim.name === "shoot" ||
        f.vars["versus"] === 1 ||
        (f.summon && f.anim.name !== "slash");

      if (f.summon) {
        for (const m of rig.skinMats) {
          m.color.set(0xa78bfa);
        }
        white.emissiveIntensity = 2.5;
      }
    };
  },
};
