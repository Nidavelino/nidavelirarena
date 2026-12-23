import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { costume, belt, boots, eyes, glow, hair } from "./helpers";

export const johnLook: LookDef = {
  frame: "balanced",
  scale: 0.88,
  skin: 0xf1d9c5,
  torso: 0x2f5f8f,
  arms: 0x2f5f8f,
  legs: 0x182c49,
  face(ctx, s) { eyes(ctx, s, "#3b82f6"); },
  chest(ctx, s) {
    ctx.fillStyle = "#e4e8ed";
    ctx.beginPath();
    ctx.moveTo(s * 0.16, 0);
    ctx.lineTo(s * 0.5, s * 0.38);
    ctx.lineTo(s * 0.84, 0);
    ctx.lineTo(s * 0.72, 0);
    ctx.lineTo(s * 0.5, s * 0.2);
    ctx.lineTo(s * 0.28, 0);
    ctx.fill();
    ctx.fillStyle = "#164268";
    ctx.fillRect(s * 0.45, s * 0.32, s * 0.1, s * 0.5);
  },
  build(rig) {
    costume(rig,"john",0x233f59,0x9aaeb4);
    hair(rig, 0x15151a, 0.4);
    belt(rig, 0x295375);
    boots(rig, 0x142a41);
    const crystal = glow(0x3b82f6);
    for (const side of [-1, 1]) {
      const earring = box(0.1, 0.2, 0.1, crystal, side * 0.38, 0.17, 0.02);
      earring.rotation.z = side * 0.15;
      rig.head.add(earring);
    }
    const handMat = glow(0x7dd3fc);
    const handFx: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const m = box(0.28, 0.28, 0.28, handMat, 0, 0.06, 0.08);
      hand.add(m);
      handFx.push(m);
    }
    const animals: THREE.Group[] = [];
    // Ice bison: broad horns and a heavy brow.
    const bison = new THREE.Group();
    for (const side of [-1, 1]) bison.add(box(0.55, 0.17, 0.18, plastic(0xdfd4ba), side * 0.5, 0.6, 0.1));
    bison.add(box(0.7, 0.2, 0.2, plastic(0x604831), 0, 0.48, 0.35));
    // Fire wolf: ears, muzzle.
    const wolf = new THREE.Group();
    for (const side of [-1, 1]) wolf.add(box(0.17, 0.35, 0.16, plastic(0x713c20), side * 0.23, 0.78, 0));
    wolf.add(box(0.3, 0.2, 0.23, plastic(0xa86a3b), 0, 0.2, 0.37));
    // Water snake: green jaw and twin fangs.
    const snake = new THREE.Group();
    snake.add(box(0.5, 0.2, 0.22, plastic(0x27875a), 0, 0.2, 0.35));
    for (const side of [-1, 1]) snake.add(box(0.06, 0.16, 0.05, plastic(0xf4f4df), side * 0.15, 0.08, 0.47));
    for (const g of [bison, wolf, snake]) { rig.head.add(g); animals.push(g); }
    const wings = new THREE.Group();
    for (const side of [-1, 1]) {
      const wing = box(1.4, 0.7, 0.08, plastic(0x141723), side * 0.85, 1.8, -0.3);
      wing.rotation.z = side * 0.25;
      wings.add(wing);
    }
    rig.body.add(wings);
    return (f, time) => {
      const elem = elementOf(f);
      handMat.emissive.set((ELEMENTS[elem] ?? ELEMENTS[0]).color);
      handMat.emissiveIntensity = 1.3 + Math.sin(time * 5) * 0.4;
      const active = (f.cds[1] ?? 0) > 7.4;
      for (let i = 0; i < animals.length; i++) {
        const g = animals[i];
        if (g) g.visible = active && i === elem;
      }
      wings.visible = f.statuses.some((s) => s.kind === "voo");
      wings.rotation.x = Math.sin(time * 12) * 0.3;
      for (const m of handFx) m.rotation.set(time * 2, time, time * 1.5);
    };
  },
};
