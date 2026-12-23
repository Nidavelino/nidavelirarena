import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { belt, boots, eyes, glow, hair, ward } from "./helpers";

const SKIN = 0xf1d9c5;
const SHIRT = 0x121214;

/** John: short black hair, blue crystal earrings, a tight black gym shirt, tattooed arms and elemental rings on the hands. */
export const johnLook: LookDef = {
  frame: "balanced",
  scale: 0.88,
  skin: SKIN,
  torso: SHIRT,
  arms: SKIN,
  legs: 0x1a2a4a,
  face(ctx, s) { eyes(ctx, s, "#3b82f6"); },
  chest(ctx, s) {
    // A tight shirt: only the lines of the chest and stomach show.
    ctx.strokeStyle = "#26262b";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.36); ctx.quadraticCurveTo(s * 0.32, s * 0.46, s * 0.5, s * 0.36); ctx.quadraticCurveTo(s * 0.68, s * 0.46, s * 0.86, s * 0.36);
    ctx.moveTo(s * 0.5, s * 0.36); ctx.lineTo(s * 0.5, s * 0.9);
    for (const y of [0.56, 0.7, 0.84]) { ctx.moveTo(s * 0.32, s * y); ctx.lineTo(s * 0.68, s * y); }
    ctx.stroke();
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath(); ctx.moveTo(s * 0.36, 0); ctx.quadraticCurveTo(s * 0.5, s * 0.14, s * 0.64, 0); ctx.fill();
  },
  sleeve(ctx, s) {
    // Black tattoos: bands and angular marks down the arm.
    ctx.fillStyle = "#101014";
    ctx.fillRect(0, s * 0.3, s, s * 0.05);
    ctx.fillRect(0, s * 0.38, s, s * 0.02);
    ctx.fillRect(0, s * 0.78, s, s * 0.04);
    ctx.strokeStyle = "#101014";
    ctx.lineWidth = s * 0.03;
    for (let i = 0; i < 4; i++) {
      const x = s * (0.12 + i * 0.25);
      ctx.beginPath(); ctx.moveTo(x, s * 0.46); ctx.lineTo(x + s * 0.09, s * 0.58); ctx.lineTo(x, s * 0.7); ctx.stroke();
    }
  },
  build(rig) {
    hair(rig, 0x15151a, 0.26);
    belt(rig, 0x0c1524);
    boots(rig, 0x0c1524);
    const shirt = plastic(SHIRT);
    // Short sleeves over the shoulders.
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.46, 0.32, 0.46, shirt, 0, -0.13, 0));
    const crystal = glow(0x3b82f6);
    for (const side of [-1, 1]) {
      const earring = box(0.1, 0.2, 0.1, crystal, side * 0.38, 0.17, 0.02);
      earring.rotation.z = side * 0.15;
      rig.head.add(earring);
    }
    // Elemental rings: a band on each hand and a cube that turns over it, in the color of the current element.
    const handMat = glow(0x7dd3fc);
    const handFx: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 5, 14), handMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.02;
      hand.add(ring);
      const cube = box(0.13, 0.13, 0.13, handMat, 0, -0.06, 0.2);
      hand.add(cube);
      handFx.push(cube);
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
    ward(rig, "pane", 0x9be7ff, 0xbfefff);
    return (f, time) => {
      const elem = elementOf(f);
      handMat.emissive.set((ELEMENTS[elem] ?? ELEMENTS[0]).color);
      handMat.emissiveIntensity = 1.5 + Math.sin(time * 5) * 0.4;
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
