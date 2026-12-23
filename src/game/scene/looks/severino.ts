import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, belt, boots, eyes, glow, hair } from "./helpers";

export const severinoLook: LookDef = {
  frame: "slender",
  scale: 0.9,
  skin: 0xf1d9c5,
  torso: 0x1a1024,
  arms: 0x1a1024,
  legs: 0x130b1b,
  face(ctx, s) {
    eyes(ctx, s, "#ef233c");
    ctx.strokeStyle = "#6b304e";
    ctx.lineWidth = s * 0.025;
    for (const side of [0.08, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(s * side, s * 0.2);
      ctx.lineTo(s * (side + 0.04), s * 0.6);
      ctx.lineTo(s * (side - 0.03), s * 0.85);
      ctx.stroke();
    }
  },
  chest(ctx, s) {
    ctx.fillStyle = "#3e173b";
    ctx.fillRect(s * 0.12, 0, s * 0.18, s);
    ctx.fillRect(s * 0.7, 0, s * 0.18, s);
    ctx.strokeStyle = "#b99752";
    ctx.lineWidth = s * 0.025;
    ctx.strokeRect(s * 0.35, s * 0.25, s * 0.3, s * 0.35);
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.2);
    ctx.lineTo(s * 0.66, s * 0.62);
    ctx.lineTo(s * 0.32, s * 0.45);
    ctx.lineTo(s * 0.68, s * 0.45);
    ctx.lineTo(s * 0.34, s * 0.62);
    ctx.closePath();
    ctx.stroke();
  },
  build(rig) {
    costume(rig,"severino",0x160f21,0x987247);
    const locks = hair(rig, 0xf2d675, 1.65);
    belt(rig);
    boots(rig, 0x120a19);
    const robe = plastic(0x1a1024);
    for (const side of [-1, 1]) rig.body.add(box(0.49, 0.75, 0.55, robe, side * 0.27, 0.74, 0));
    rig.body.add(box(1.08, 0.16, 0.65, plastic(0x3e173b), 0, 1.98, -0.02));
    const sniper = new THREE.Group();
    const steel = plastic(0x33343e, { metalness: 0.7 });
    sniper.add(box(0.14, 0.24, 1.4, steel, 0, 0, 0.5));
    sniper.add(box(0.1, 0.1, 1, steel, 0, 0, 1.6));
    sniper.add(box(0.25, 0.32, 0.45, plastic(0x291616), 0, -0.12, -0.2));
    sniper.add(box(0.16, 0.16, 0.55, plastic(0x080a0f), 0, 0.25, 0.45));
    sniper.add(box(0.12, 0.12, 0.04, glow(0xef4444), 0, 0.25, 0.75));
    rig.handR.add(sniper);
    // The living shadow, the Espreitadora: a broken silhouette behind his shoulder.
    const watcher = new THREE.Group();
    const shadow = plastic(0x090412, { transparent: true, opacity: 0.7 });
    const violet = glow(0xa855f7);
    watcher.add(box(0.65, 1.6, 0.12, shadow, 0, 0.75, 0));
    watcher.add(box(0.45, 0.5, 0.18, shadow, 0, 1.75, 0));
    watcher.add(box(0.55, 0.18, 0.12, shadow, 0.07, 1.03, 0.08));
    for (const x of [-0.12, 0.12]) watcher.add(box(0.1, 0.06, 0.06, violet, x, 1.78, 0.12));
    watcher.position.set(0.6, 0.8, -0.55);
    rig.body.add(watcher);
    return (f, time) => {
      locks.rotation.z = Math.sin(time * 2) * 0.04;
      watcher.position.x = 0.6 + Math.sin(time * 7) * 0.035;
      watcher.position.y = 0.8 + Math.sin(time * 3) * 0.08;
      watcher.rotation.y = Math.sin(time * 5) * 0.07;
      shadow.opacity = 0.55 + Math.sin(time * 11) * 0.15;
      sniper.visible = f.anim.name === "shoot" || (f.summon && f.anim.name !== "slash");
      if (f.summon) {
        for (const m of rig.skinMats) m.color.set(0xa78bfa);
        violet.emissiveIntensity = 2.5;
      }
    };
  },
};

export const impLook: LookDef = {
  scale: 0.52,
  skin: 0x7f1522,
  torso: 0x381021,
  arms: 0x7f1522,
  legs: 0x190a16,
  face(ctx, s) { eyes(ctx, s, "#fde047", true); },
  build(rig) {
    const horn = plastic(0xf0d9ab);
    for (const side of [-1, 1]) {
      const h = box(0.14, 0.4, 0.14, horn, side * 0.25, 0.75, 0);
      h.rotation.z = -side * 0.4;
      rig.head.add(h);
      for (const hand of [rig.handL, rig.handR]) hand.add(box(0.07, 0.15, 0.35, horn, side * 0.14, 0, 0.15));
    }
    rig.body.add(box(0.14, 0.14, 0.7, plastic(0x7f1522), 0, 1, -0.5));
  },
};
