import * as THREE from "three";
import { box, plastic, type LookDef, type Rig } from "../rig";
import { eyes, glow } from "./helpers";

/** Hides the humanoid figure so a look can stand a creature of its own on the rig. */
function creature(rig: Rig): THREE.Group {
  for (const part of rig.body.children) part.visible = false;
  const g = new THREE.Group();
  rig.body.add(g);
  return g;
}

/** Four legs that trot with the speed of the fighter. */
function legs(g: THREE.Group, mat: THREE.Material, w: number, h: number, x: number, front: number, back: number): THREE.Group[] {
  const out: THREE.Group[] = [];
  for (const [sx, z] of [[-1, front], [1, front], [-1, back], [1, back]] as const) {
    const pivot = new THREE.Group();
    pivot.position.set(sx * x, h, z);
    pivot.add(box(w, h, w, mat, 0, -h / 2, 0));
    g.add(pivot);
    out.push(pivot);
  }
  return out;
}

const blank = { skin: 0x111111, torso: 0x111111, arms: 0x111111, legs: 0x111111, face() {} };

/** Severino's black dog. */
export const houndLook: LookDef = {
  ...blank,
  scale: 0.9,
  build(rig) {
    const g = creature(rig);
    const fur = plastic(0x121214);
    const eye = glow(0xef4444);
    g.add(box(0.5, 0.5, 1.3, fur, 0, 0.85, 0));
    const head = new THREE.Group();
    head.position.set(0, 1.05, 0.75);
    head.add(box(0.42, 0.4, 0.45, fur), box(0.26, 0.2, 0.4, fur, 0, -0.08, 0.38));
    for (const x of [-0.13, 0.13]) {
      head.add(box(0.07, 0.05, 0.03, eye, x, 0.06, 0.23));
      const ear = box(0.1, 0.22, 0.08, fur, x * 1.2, 0.28, -0.1);
      head.add(ear);
    }
    const jaw = box(0.22, 0.06, 0.36, plastic(0x3a0d0d), 0, -0.2, 0.36);
    head.add(jaw);
    g.add(head);
    const tail = box(0.1, 0.1, 0.6, fur, 0, 1.0, -0.9);
    tail.rotation.x = 0.6;
    g.add(tail);
    const paws = legs(g, fur, 0.16, 0.62, 0.17, 0.48, -0.48);
    let phase = 0;
    return (f, time, dt) => {
      phase += dt * (3 + f.speedNow * 1.6);
      const run = Math.min(1, f.speedNow / 5);
      paws.forEach((p, i) => { p.rotation.x = Math.sin(phase + (i % 3 === 0 ? 0 : Math.PI)) * 0.9 * run; });
      const bite = f.anim.name === "slash" ? Math.sin(Math.min(1, f.anim.t / f.anim.dur) * Math.PI) : 0;
      head.position.z = 0.75 + bite * 0.45;
      jaw.rotation.x = 0.15 + bite * 0.6 + Math.sin(time * 6) * 0.04;
      tail.rotation.y = Math.sin(time * 9) * 0.4;
    };
  },
};

/** The laughing demon: all black, a dress, no head, no arms, covered in mouths. */
export const bocasLook: LookDef = {
  ...blank,
  scale: 1,
  build(rig) {
    const g = creature(rig);
    const black = plastic(0x070608);
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.7, 10, 1, true), black);
    skirt.position.y = 0.85;
    const bodice = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.9, 10), black);
    bodice.position.y = 1.95;
    // A stump where the neck ends, and bare shoulders: no head, no arms.
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.14, 10), black);
    stump.position.y = 2.45;
    g.add(skirt, bodice, stump);
    const gum = plastic(0x5a0f14, { emissive: 0x7f1d1d, emissiveIntensity: 0.8 });
    const tooth = plastic(0xe8dcc6);
    const mouths: THREE.Group[] = [];
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4;
      const y = 0.35 + (i / 14) * 2;
      const r = y < 1.6 ? 0.82 * (1 - y / 1.75) + 0.08 : 0.33;
      const m = new THREE.Group();
      m.position.set(Math.sin(a) * r, y, Math.cos(a) * r);
      m.rotation.y = a;
      const w = 0.2 + (i % 3) * 0.06;
      m.add(box(w, 0.1, 0.05, gum, 0, 0, 0.02), box(w * 0.85, 0.035, 0.06, tooth, 0, 0.045, 0.03), box(w * 0.85, 0.035, 0.06, tooth, 0, -0.045, 0.03));
      g.add(m);
      mouths.push(m);
    }
    return (f, time) => {
      // The mouths open and close out of step: it laughs as it runs and as it bites.
      const wild = f.speedNow > 1 || f.anim.name === "slash" ? 1 : 0.5;
      mouths.forEach((m, i) => { m.scale.y = 0.5 + Math.abs(Math.sin(time * (7 + (i % 4)) + i)) * 1.6 * wild; });
      g.rotation.z = Math.sin(time * 9) * 0.05 * wild;
      g.position.y = Math.abs(Math.sin(time * 9)) * 0.08 * wild;
      skirt.scale.x = 1 + Math.sin(time * 5) * 0.04;
    };
  },
};

/** The fire ant: a low, aggressive six-legged infernal insect with ember seams. */
export const formigaFogoLook: LookDef = {
  ...blank,
  scale: 0.92,
  build(rig) {
    const g = creature(rig);
    const shell = plastic(0x741b12, { metalness: 0.28, roughness: 0.48 });
    const abdomenMat = plastic(0xb52a12, { emissive: 0x8f2108, emissiveIntensity: 0.75 });
    const ember = glow(0xff6a1a);
    const dark = plastic(0x210b0b);
    const mandibleMat = plastic(0x3a1110, { metalness: 0.35 });
    const abdomen = new THREE.Group();
    abdomen.position.set(0, 0.9, -0.62);
    abdomen.add(new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 6), abdomenMat));
    abdomen.add(box(0.52, 0.12, 0.5, ember, 0, 0.02, 0.03));
    g.add(abdomen);
    g.add(
      new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), shell).translateY(0.92),
      new THREE.Mesh(new THREE.SphereGeometry(0.25, 8, 6), dark).translateZ(0.55).translateY(0.96),
    );
    const head = new THREE.Group();
    head.position.set(0, 0.98, 0.82);
    head.add(new THREE.Mesh(new THREE.SphereGeometry(0.29, 8, 6), shell));
    const mandibles: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      head.add(box(0.09, 0.08, 0.05, ember, side * 0.14, 0.08, 0.24));
      const antenna = new THREE.Group();
      antenna.position.set(side * 0.12, 0.23, 0.05);
      antenna.add(box(0.045, 0.28, 0.045, dark, 0, 0.12, 0));
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 5), ember);
      tip.position.set(side * 0.05, 0.27, 0.02);
      antenna.add(tip);
      head.add(antenna);
      const jaw = new THREE.Group();
      jaw.position.set(side * 0.13, -0.13, 0.22);
      const claw = box(0.09, 0.08, 0.32, mandibleMat, side * 0.04, 0, 0.13);
      claw.rotation.x = -0.25;
      claw.rotation.y = side * -0.22;
      jaw.add(claw);
      const point = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 5), ember);
      point.position.set(side * 0.09, -0.03, 0.32);
      point.rotation.x = Math.PI / 2;
      jaw.add(point);
      head.add(jaw);
      mandibles.push(jaw);
    }
    g.add(head);
    const legs: THREE.Group[] = [];
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.25, 0.78, 0.42 - i * 0.48);
      const upper = box(0.11, 0.42, 0.11, shell, side * 0.13, -0.12, 0);
      upper.rotation.z = side * -0.55;
      const lower = box(0.075, 0.42, 0.075, dark, side * 0.29, -0.38, side * (i - 1) * 0.1);
      lower.rotation.z = side * 0.48;
      pivot.add(upper, lower);
      g.add(pivot);
      legs.push(pivot);
    }
    const tail = box(0.08, 0.08, 0.45, dark, 0, 0.93, -1.02);
    tail.rotation.x = -0.35;
    g.add(tail);
    return (f, time) => {
      const running = Math.min(1, f.speedNow / 5);
      legs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(time * (9 + f.speedNow) + (i % 3) * Math.PI) * 0.42 * running;
        leg.rotation.z = Math.sin(time * 7 + i) * 0.08;
      });
      mandibles.forEach((jaw, i) => { jaw.rotation.y = (i === 0 ? -1 : 1) * (0.12 + Math.abs(Math.sin(time * 12)) * 0.22); });
      abdomen.rotation.z = Math.sin(time * 5) * 0.06;
      abdomenMat.emissiveIntensity = 0.55 + Math.sin(time * 8) * 0.3;
      g.position.y = Math.abs(Math.sin(time * 12)) * 0.045 * (running || f.anim.name === "slash" ? 1 : 0.35);
      head.rotation.x = f.anim.name === "slash" ? Math.sin(time * 25) * 0.12 : 0;
    };
  },
};

/** Totodile, Zahir's green crocodile. */
export const totodileLook: LookDef = {
  ...blank,
  scale: 0.95,
  build(rig) {
    const g = creature(rig);
    const green = plastic(0x2f9e44);
    const belly = plastic(0xd9e6a3);
    const ridge = plastic(0x1b6b2c);
    g.add(box(0.75, 0.42, 1.6, green, 0, 0.5, 0), box(0.6, 0.1, 1.5, belly, 0, 0.27, 0));
    for (let i = 0; i < 5; i++) g.add(box(0.14, 0.14, 0.18, ridge, 0, 0.76, 0.6 - i * 0.3));
    const head = new THREE.Group();
    head.position.set(0, 0.56, 0.85);
    head.add(box(0.6, 0.3, 0.5, green), box(0.46, 0.16, 0.8, green, 0, 0.02, 0.6));
    for (const x of [-0.2, 0.2]) head.add(box(0.14, 0.14, 0.14, green, x, 0.2, 0.05), box(0.07, 0.07, 0.03, plastic(0xfde047), x, 0.2, 0.13));
    const jaw = new THREE.Group();
    jaw.position.set(0, -0.1, 0.2);
    jaw.add(box(0.42, 0.1, 0.8, belly, 0, 0, 0.4));
    for (let i = 0; i < 4; i++) jaw.add(box(0.05, 0.1, 0.05, plastic(0xf5f5f4), i % 2 ? 0.17 : -0.17, 0.08, 0.2 + i * 0.16));
    head.add(jaw);
    g.add(head);
    const tail = new THREE.Group();
    tail.position.set(0, 0.5, -0.8);
    for (let i = 0; i < 4; i++) tail.add(box(0.5 - i * 0.11, 0.3 - i * 0.06, 0.42, green, 0, 0, -0.2 - i * 0.38));
    g.add(tail);
    const paws = legs(g, green, 0.2, 0.3, 0.42, 0.5, -0.5);
    let phase = 0;
    return (f, time, dt) => {
      phase += dt * (3 + f.speedNow * 1.5);
      const run = Math.min(1, f.speedNow / 5);
      paws.forEach((p, i) => { p.rotation.x = Math.sin(phase + (i % 3 === 0 ? 0 : Math.PI)) * 0.8 * run; });
      const bite = f.anim.name === "slash" || f.anim.name === "dash" ? 1 : 0;
      jaw.rotation.x = 0.1 + bite * 0.55 + Math.sin(time * (bite ? 22 : 3)) * (bite ? 0.25 : 0.05);
      tail.rotation.y = Math.sin(phase * 0.6) * 0.35;
      g.rotation.y = Math.sin(phase * 0.6) * 0.06 * run;
    };
  },
};

/** Misty's ship: a small hull of light that hovers and shoots. */
export const naveLook: LookDef = {
  ...blank,
  scale: 1,
  build(rig) {
    const g = creature(rig);
    const hull = plastic(0xe7e5e4, { metalness: 0.7 });
    const dark = plastic(0x27272a);
    const light = glow(0xfef08a);
    const ship = new THREE.Group();
    ship.position.y = 1.1;
    ship.add(box(0.9, 0.42, 2.2, hull), box(0.5, 0.3, 0.9, dark, 0, 0.3, 0.2), box(0.3, 0.1, 0.5, light, 0, 0.42, 0.45));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9, 4), hull);
    nose.rotation.x = Math.PI / 2; nose.rotation.z = Math.PI / 4; nose.position.z = 1.5; ship.add(nose);
    for (const side of [-1, 1]) {
      const wing = box(1.3, 0.08, 0.9, hull, side * 1.0, -0.05, -0.3);
      wing.rotation.z = side * -0.18; ship.add(wing);
      ship.add(box(0.12, 0.12, 0.9, dark, side * 1.55, -0.16, 0.1), box(0.08, 0.08, 0.1, light, side * 1.55, -0.16, 0.6));
      ship.add(box(0.28, 0.28, 0.2, light, side * 0.3, 0, -1.15));
    }
    g.add(ship);
    return (f, time) => {
      ship.position.y = 1.1 + Math.sin(time * 3 + f.id) * 0.12;
      ship.rotation.z = Math.sin(time * 2) * 0.08 + Math.min(0.3, f.speedNow * 0.03) * Math.sin(time * 1.3);
      light.emissiveIntensity = 1.4 + Math.sin(time * 16) * 0.5;
    };
  },
};
