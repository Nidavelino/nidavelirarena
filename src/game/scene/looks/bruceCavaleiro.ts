import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";

type O = THREE.Object3D;
type M = THREE.Material;
const add = (p: O, w: number, h: number, d: number, m: M, x = 0, y = 0, z = 0) => {
  const b = box(w, h, d, m, x, y, z);
  p.add(b);
  return b;
};
const group = (p: O, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};

/** Balestra em blocos: coronha de madeira, arco de aço, corda e virote, apontando para +Z. */
const crossbow = (p: O, m: { wood: M; steel: M; cord: M; bolt: M; iron: M }) => {
  const g = group(p);
  add(g, 0.12, 0.16, 0.7, m.wood, 0, 0, 0.2);
  add(g, 0.1, 0.1, 0.3, m.iron, 0, 0.02, 0.5);
  add(g, 0.75, 0.07, 0.09, m.steel, 0, 0.02, 0.62);
  add(g, 0.12, 0.05, 0.07, m.steel, -0.36, 0.02, 0.6).rotation.z = 0.4;
  add(g, 0.12, 0.05, 0.07, m.steel, 0.36, 0.02, 0.6).rotation.z = -0.4;
  add(g, 0.02, 0.02, 0.7, m.cord, -0.3, 0.02, 0.22);
  add(g, 0.02, 0.02, 0.7, m.cord, 0.3, 0.02, 0.22);
  add(g, 0.04, 0.04, 0.5, m.bolt, 0, 0.07, 0.45);
  add(g, 0.07, 0.07, 0.07, m.iron, 0, 0.07, 0.72);
  return g;
};

/** Bruce — skin "Cavaleiro Medieval": armadura de placas, capa vermelha e duas balestras. */
export const bruceCavaleiroLook: LookDef = {
  scale: 1.06, frame: "strong", skin: 0xd8a887, torso: 0x9aa0aa, arms: 0x9aa0aa, legs: 0x7a7f88,
  face(ctx, s) {
    const r = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    for (const x of [0.18, 0.61]) {
      r("#8a8a90", x - 0.01, 0.32, 0.23, 0.06);
      r("#2e3b4a", x, 0.41, 0.21, 0.1);
      r("#ffc400", x + 0.02, 0.42, 0.17, 0.08);
      r("#1a1008", x + 0.09, 0.42, 0.035, 0.08);
    }
    r("#8e4a42", 0.72, 0.26, 0.035, 0.2);
    r("#8e4a42", 0.1, 0.6, 0.12, 0.025);
  },
  build(rig) {
    const steel = plastic(0xb9bfc9, { metalness: 0.9 });
    const dark = plastic(0x4b5058, { metalness: 0.8 });
    const gold = plastic(0xc9a24a, { metalness: 0.8 });
    const red = plastic(0x8e1d24), leather = plastic(0x3b2517), cloth = plastic(0x6a2026);
    const grey = plastic(0x9b9ba0), light = plastic(0xd0cfcc), chain = plastic(0x7d848e, { metalness: 0.7 });
    const wood = plastic(0x5a3a22), cord = plastic(0xd9cfb4), bolt = plastic(0x6b4a2e), iron = plastic(0x3a3d44, { metalness: 0.8 });
    const crossM = { wood, steel, cord, bolt, iron };

    add(rig.head, 0.56, 0.11, 0.54, grey, 0, 0.57, -0.02);
    add(rig.head, 0.54, 0.42, 0.11, dark, 0, 0.34, -0.28);
    for (const s of [-1, 1]) add(rig.head, 0.06, 0.3, 0.36, grey, s * 0.28, 0.4, -0.09);
    add(rig.head, 0.36, 0.13, 0.11, grey, 0, 0.05, 0.25);
    add(rig.head, 0.24, 0.11, 0.09, light, 0, -0.05, 0.25);
    add(rig.head, 0.12, 0.08, 0.07, dark, 0, -0.13, 0.25);

    add(rig.head, 0.62, 0.1, 0.6, chain, 0, 0.25, -0.02);
    add(rig.body, 0.42, 0.18, 0.38, chain, 0, 2.42, 0);
    for (const s of [-1, 1]) add(rig.body, 0.14, 0.26, 0.3, chain, s * 0.25, 2.36, 0.04);

    add(rig.body, 0.72, 0.84, 0.36, steel, 0, 1.92, 0);
    add(rig.body, 0.06, 0.8, 0.03, dark, 0, 1.92, 0.19);
    for (const s of [-1, 1]) add(rig.body, 0.3, 0.5, 0.04, steel, s * 0.18, 1.9, 0.2).rotation.z = -s * 0.15;
    add(rig.body, 0.7, 0.2, 0.38, dark, 0, 1.46, 0);
    add(rig.body, 0.7, 0.04, 0.4, gold, 0, 1.36, 0);
    for (const x of [-0.24, 0, 0.24]) add(rig.body, 0.1, 0.08, 0.03, gold, x, 1.92, 0.205);
    add(rig.body, 0.06, 0.5, 0.02, gold, 0, 1.9, 0.205);
    add(rig.body, 0.14, 0.14, 0.06, gold, 0, 2.2, 0.2);

    const tabard = group(rig.body, 0, 2.3, -0.2);
    add(tabard, 0.8, 0.9, 0.04, red, 0, -0.55, 0);
    add(tabard, 0.84, 0.05, 0.05, gold, 0, -1.02, 0);
    add(rig.body, 0.2, 0.2, 0.02, gold, 0, 1.73, 0.21);

    for (const s of [-1, 1]) {
      const pad = group(rig.body, s * 0.5, 2.3, 0);
      pad.rotation.z = -s * 0.2;
      add(pad, 0.34, 0.18, 0.42, steel, 0, 0.05);
      add(pad, 0.36, 0.05, 0.44, gold, 0, -0.04);
      for (let i = 0; i < 3; i++) add(pad, 0.36 - i * 0.04, 0.06, 0.4 - i * 0.04, dark, 0, -0.12 - i * 0.07);
    }

    add(rig.body, 0.8, 0.1, 0.44, leather, 0, 1.2);
    add(rig.body, 0.14, 0.12, 0.04, gold, 0, 1.2, 0.23);

    const shield = group(rig.body, 0, 1.9, -0.36);
    shield.rotation.y = Math.PI;
    add(shield, 0.66, 0.84, 0.08, red);
    add(shield, 0.1, 0.8, 0.09, gold);
    add(shield, 0.6, 0.1, 0.09, gold);
    for (let i = 0; i < 3; i++) add(shield, 0.18, 0.04, 0.1, steel, 0, 0.3 - i * 0.2, 0.0);

    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!;
      const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.4, 0.3, 0.4, steel, 0, -len * 0.4);
      add(arm, 0.42, 0.14, 0.42, dark, 0, -len * 0.62);
      add(arm, 0.38, 0.1, 0.38, leather, 0, -len * 0.9);
      add(hand, 0.26, 0.24, 0.28, dark);
      add(hand, 0.18, 0.06, 0.3, gold, 0, 0.1, 0);
    }

    const cbR = crossbow(rig.handR, crossM);
    cbR.position.set(0, -0.05, 0.1);
    const cbL = crossbow(rig.handL, crossM);
    cbL.position.set(0, -0.05, 0.1);

    const legs = rig.body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);
    for (const leg of legs) {
      add(leg, 0.46, 0.5, 0.48, steel, 0, -0.3);
      add(leg, 0.26, 0.2, 0.12, gold, 0, -0.56, 0.25);
      add(leg, 0.44, 0.4, 0.46, dark, 0, -0.84);
      add(leg, 0.5, 0.16, 0.6, leather, 0, -1.06, 0.06);
    }

    return (f, time) => {
      rig.root.visible = !f.dead;
      const run = Math.min(1, f.speedNow / 5);
      tabard.rotation.x = -run * 0.4 - Math.abs(Math.sin(time * 8)) * 0.08 * run;
      shield.rotation.z = Math.sin(time * 2) * 0.02;
      const fire = f.busy > 0.6 ? Math.sin(time * 60) * 0.02 : 0;
      cbR.position.y = -0.05 + fire;
      cbL.position.y = -0.05 - fire;
    };
  },
};
