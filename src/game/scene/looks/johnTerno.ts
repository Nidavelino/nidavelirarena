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
const legsOf = (body: O) =>
  body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);
const armOf = (hand: O) => ({ arm: hand.parent!, len: Math.abs(hand.position.y) || 0.95 });

/** Rosto do John: sem barba, olhos azuis, sobrancelhas pretas. */
const johnFace = (ctx: CanvasRenderingContext2D, s: number) => {
  const r = (c: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = c;
    ctx.fillRect(s * x, s * y, s * w, s * h);
  };
  for (const x of [0.19, 0.61]) {
    r("#17171c", x, 0.33, 0.2, 0.05);
    r("#ffffff", x, 0.42, 0.2, 0.11);
    r("#2f7fe0", x + 0.055, 0.42, 0.1, 0.11);
  }
  r("#8a4f3d", 0.37, 0.75, 0.26, 0.045);
};

/** Cabelo preto e os brincos de cristal azul. */
const johnHead = (head: O, slick = false) => {
  const hair = plastic(0x14141a);
  add(head, 0.56, 0.13, 0.54, hair, 0, 0.57, -0.02);
  add(head, 0.54, 0.36, 0.1, hair, 0, 0.37, -0.28);
  for (const s of [-1, 1]) add(head, 0.07, 0.22, 0.4, hair, s * 0.28, 0.43, -0.06);
  if (slick) {
    for (let i = -2; i <= 2; i++) add(head, 0.085, 0.07, 0.5, hair, i * 0.105, 0.66, -0.03).rotation.x = 0.07;
  } else {
    for (let i = -2; i <= 2; i++) add(head, 0.12, 0.13, 0.12, hair, i * 0.1, 0.63, 0.19).rotation.z = i * 0.18 - 0.15;
  }
  const crystal = plastic(0x6fd6ff, { emissive: 0x1a78b0, metalness: 0.4 });
  for (const s of [-1, 1]) add(head, 0.07, 0.11, 0.07, crystal, s * 0.31, 0.16, 0).rotation.z = Math.PI / 12;
};

/** John — skin de terno preto, camisa branca e gravata azul. */
export const johnTernoLook: LookDef = {
  scale: 1, frame: "balanced", skin: 0xe8bf9f, torso: 0x1a1b22, arms: 0x1a1b22, legs: 0x16171d,
  face: johnFace,
  build(rig) {
    const suit = plastic(0x1a1b22), lapel = plastic(0x2b2d37), white = plastic(0xf4f5f7);
    const blue = plastic(0x2461c8), shoe = plastic(0x0b0b0e, { metalness: 0.5 });
    const silver = plastic(0xc3cad5, { metalness: 0.85 });
    johnHead(rig.head, true);

    add(rig.body, 0.3, 0.72, 0.03, white, 0, 2.0, 0.262);
    for (const s of [-1, 1]) {
      add(rig.body, 0.13, 0.62, 0.04, lapel, s * 0.17, 2.03, 0.283).rotation.z = -s * 0.2;
      add(rig.body, 0.12, 0.13, 0.04, lapel, s * 0.23, 2.3, 0.29).rotation.z = s * 0.55;
      add(rig.body, 0.12, 0.09, 0.05, white, s * 0.08, 2.35, 0.285).rotation.z = -s * 0.45;
      add(rig.body, 0.17, 0.035, 0.03, lapel, s * 0.27, 1.45, 0.27);
    }
    const tie = group(rig.body, 0, 2.3, 0.315);
    add(tie, 0.09, 0.08, 0.04, blue, 0, 0, 0);
    add(tie, 0.075, 0.36, 0.022, blue, 0, -0.22, 0);
    add(tie, 0.11, 0.2, 0.022, blue, 0, -0.48, 0);
    add(tie, 0.078, 0.078, 0.022, blue, 0, -0.58, 0).rotation.z = Math.PI / 4;
    add(tie, 0.12, 0.022, 0.01, silver, 0, -0.34, 0.018);
    add(rig.body, 0.1, 0.06, 0.03, white, 0.27, 2.04, 0.275);
    for (const y of [1.52, 1.34]) add(rig.body, 0.05, 0.05, 0.03, silver, 0.04, y, 0.28);
    add(rig.body, 0.86, 0.36, 0.52, suit, 0, 1.3, 0);

    for (const hand of [rig.handR, rig.handL]) {
      const { arm, len } = armOf(hand);
      add(arm, 0.39, 0.07, 0.39, white, 0, -len * 0.86, 0);
      if (hand === rig.handL) {
        add(arm, 0.4, 0.05, 0.4, silver, 0, -len * 0.93, 0);
        add(arm, 0.14, 0.11, 0.03, blue, 0, -len * 0.93, 0.21);
      }
    }
    for (const leg of legsOf(rig.body)) {
      add(leg, 0.025, 0.88, 0.02, lapel, 0, -0.52, 0.21);
      add(leg, 0.39, 0.13, 0.56, shoe, 0, -1.05, 0.08);
      add(leg, 0.3, 0.03, 0.14, lapel, 0, -0.98, 0.26);
    }

    return (f, time) => {
      rig.root.visible = !f.dead;
      const run = Math.min(1, f.speedNow / 5);
      tie.rotation.x = -run * 0.35 - Math.abs(Math.sin(time * 8)) * 0.15 * run;
    };
  },
};
