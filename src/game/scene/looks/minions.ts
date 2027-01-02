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

export const magentaLook:LookDef={
 ...blank,scale:1,build(rig){
 const g=creature(rig), stem=plastic(0x100b16), petal=plastic(0x9d27b8), light=glow(0xe879f9);
 g.add(box(.12,1.15,.12,stem,0,.57,0));
 for(const side of [-1,1]){const leaf=box(.42,.09,.23,stem,side*.19,.45,0);leaf.rotation.z=side*.45;g.add(leaf);}
 const bloom=new THREE.Group();bloom.position.y=1.18;g.add(bloom);
 const petals:THREE.Mesh[]=[];
 for(let i=0;i<8;i++){const a=i*Math.PI/4;const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.26,1),petal);p.scale.set(.75,.38,1.35);p.position.set(Math.sin(a)*.28,.05,Math.cos(a)*.28);p.rotation.y=a;bloom.add(p);petals.push(p);}
 bloom.add(new THREE.Mesh(new THREE.OctahedronGeometry(.17),light));
 return(f,time)=>{g.visible=!f.dead;bloom.rotation.y=time*.7;petals.forEach((p,i)=>{p.rotation.x=Math.sin(time*3+i)*.17;});bloom.scale.setScalar(.9+Math.sin(time*4)*.1);};
 }
};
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
    const mane=plastic(0x24212c), fang=plastic(0xd8d2c5);
    g.add(box(.65,.58,.48,mane,0,.92,.38));
    for(let i=0;i<5;i++){const spike=new THREE.Mesh(new THREE.ConeGeometry(.09,.28,4),mane);spike.position.set(0,1.15,.45-i*.22);g.add(spike);}
    for(const side of [-1,1]){head.add(box(.045,.13,.045,fang,side*.09,-.15,.53));head.add(box(.11,.16,.23,mane,side*.22,.01,.04));}
    const paws = legs(g, fur, 0.16, 0.62, 0.17, 0.48, -0.48);
    let phase = 0;
    return (f, time, dt) => {
      phase += dt * (3 + f.speedNow * 1.6);
      const run = Math.min(1, f.speedNow / 5);
      paws.forEach((p, i) => { p.rotation.x = Math.sin(phase + (i % 3 === 0 ? 0 : Math.PI)) * 0.9 * run; });
      const bite = (f.anim.name === "slash" || f.anim.name === "heavy") ? Math.sin(Math.min(1, f.anim.t / f.anim.dur) * Math.PI) : 0;
      head.position.z = 0.75 + bite * 0.45;
      jaw.rotation.x = 0.15 + bite * 0.6 + Math.sin(time * 6) * 0.04;
      tail.rotation.y = Math.sin(time * 9) * 0.4;
      g.position.y=Math.abs(Math.sin(phase))*run*.09;
      eye.emissiveIntensity=f.anim.name==='heavy'?3:1.5;
    };
  },
};

/** The laughing demon: all black, a dress, no head, no arms, covered in mouths. */
export const bocasLook: LookDef = {
  ...blank,
  scale: 1,
  build(rig) {
    const g = creature(rig);
    const black = plastic(0xa30c29,{roughness:.22,metalness:.15});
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
      const firing=f.anim.name==="shoot";
      bodice.scale.set(1+Math.sin(time*4)*.06,1,1+Math.sin(time*4)*.06);
      gum.emissiveIntensity=firing?3:.8;
      // The mouths open and close out of step: it laughs as it runs and as it bites.
      const wild = firing ? 1 : 0.5;
      mouths.forEach((m, i) => { m.scale.y = 0.5 + Math.abs(Math.sin(time * (7 + (i % 4)) + i)) * 1.6 * wild; });
      g.rotation.z = Math.sin(time * 9) * 0.05 * wild;
      g.position.y = 0;
      skirt.scale.x = 1 + Math.sin(time * 5) * 0.04;
    };
  },
};

/** Cylinder that joins two points: one segment of an insect limb. */
function segment(parent: THREE.Object3D, a: [number, number, number], b: [number, number, number], ra: number, rb: number, mat: THREE.Material) {
  const va = new THREE.Vector3(...a);
  const dir = new THREE.Vector3(...b).sub(va);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rb, ra, dir.length(), 6), mat);
  m.position.copy(va).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  parent.add(m);
}

/** The fire ant: tall, upright, red carapace, four arms. */
export const formigaLook: LookDef = {
  ...blank,
  scale: 0.95,
  build(rig) {
    const g = creature(rig);
    const red = plastic(0xa3162b, { metalness: 0.45, emissive: 0x3a0308, emissiveIntensity: 0.6 });
    const dark = plastic(0x1a0b0f);
    const eye = plastic(0xb8b8a8, { metalness: 0.6 });
    const wingMat = plastic(0xf3e6b3);

    const ball = (p: THREE.Object3D, r: number, mat: THREE.Material, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      p.add(m);
      return m;
    };

    // Upper body: thin waist, segmented belly, wide chest.
    const torso = new THREE.Group();
    g.add(torso);
    ball(torso, 0.23, red, 0, 1.5, 0, 1.15, 0.8, 0.85);
    ball(torso, 0.15, dark, 0, 1.68, 0);
    for (let i = 0; i < 3; i++) ball(torso, 0.16 + i * 0.025, red, 0, 1.76 + i * 0.13, 0.02, 1.15, 0.55, 0.9);
    ball(torso, 0.33, red, 0, 2.22, 0, 1.3, 0.95, 0.75);
    for (const x of [-0.14, 0.14]) ball(torso, 0.17, red, x, 2.27, 0.16, 1, 0.8, 0.55);
    segment(torso, [0, 2.4, 0], [0, 2.62, 0.05], 0.12, 0.09, dark);

    // Head: compound eyes, mandibles and bent antennae.
    const head = new THREE.Group();
    head.position.set(0, 2.75, 0.08);
    ball(head, 0.22, red, 0, 0, 0, 1, 1.1, 0.95);
    ball(head, 0.12, red, 0, -0.14, 0.13, 1.1, 0.9, 1);
    for (const s of [-1, 1]) {
      ball(head, 0.09, eye, s * 0.18, 0.04, 0.12, 0.8, 1.2, 0.8);
      segment(head, [s * 0.08, -0.2, 0.2], [s * 0.13, -0.31, 0.27], 0.04, 0.03, dark);
      segment(head, [s * 0.13, -0.31, 0.27], [s * 0.02, -0.37, 0.3], 0.03, 0.005, dark);
      segment(head, [s * 0.09, 0.18, 0.08], [s * 0.3, 0.6, 0.05], 0.03, 0.022, red);
      segment(head, [s * 0.3, 0.6, 0.05], [s * 0.52, 0.3, 0.14], 0.022, 0.01, red);
    }
    torso.add(head);

    // Four arms: big ones on the shoulders, smaller ones from the ribs.
    const arm = (s: number, y: number, x: number, k: number) => {
      const p = new THREE.Group();
      p.position.set(s * x, y, 0);
      const elbow: [number, number, number] = [s * 0.2 * k, -0.6 * k, -0.04];
      const wrist: [number, number, number] = [s * 0.26 * k, -1.22 * k, 0.14];
      segment(p, [0, 0, 0], elbow, 0.1 * k, 0.07 * k, red);
      ball(p, 0.095 * k, dark, ...elbow);
      segment(p, elbow, wrist, 0.09 * k, 0.055 * k, red);
      ball(p, 0.08 * k, red, ...wrist);
      for (const c of [-1, 0, 1]) {
        const tip: [number, number, number] = [wrist[0] + c * 0.09 * k, wrist[1] - 0.17 * k, wrist[2] + 0.06];
        segment(p, wrist, tip, 0.035 * k, 0.022 * k, red);
        segment(p, tip, [tip[0] - c * 0.03, tip[1] - 0.11 * k, tip[2] + 0.07], 0.022 * k, 0.003, dark);
      }
      torso.add(p);
      return p;
    };
    const upper: THREE.Group[] = [];
    const lower: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      // Pointed shoulder plates.
      ball(torso, 0.2, red, s * 0.46, 2.38, 0, 1.15, 0.8, 0.95);
      segment(torso, [s * 0.5, 2.44, 0], [s * 0.78, 2.54, -0.02], 0.1, 0.005, red);
      upper.push(arm(s, 2.32, 0.5, 1));
      lower.push(arm(s, 1.96, 0.26, 0.78));
    }

    // Long pale wings hanging down the back like a cape.
    const wings: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.set(s * 0.14, 2.3, -0.25);
      const w = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), wingMat);
      w.scale.set(0.45, 1.8, 0.05);
      w.position.y = -0.85;
      p.add(w);
      p.rotation.set(0.14, 0, s * 0.16);
      torso.add(p);
      wings.push(p);
    }

    // Two long legs.
    const legsUp: THREE.Group[] = [];
    for (const s of [-1, 1]) {
      const p = new THREE.Group();
      p.position.set(s * 0.17, 1.45, 0);
      segment(p, [0, 0, 0], [s * 0.07, -0.66, 0.08], 0.17, 0.08, red);
      ball(p, 0.1, dark, s * 0.07, -0.66, 0.08);
      segment(p, [s * 0.07, -0.66, 0.08], [s * 0.09, -1.34, -0.04], 0.1, 0.05, red);
      for (const c of [-1, 1]) segment(p, [s * 0.09, -1.34, -0.04], [s * 0.09 + c * 0.09, -1.43, 0.22], 0.05, 0.008, dark);
      g.add(p);
      legsUp.push(p);
    }

    let phase = 0;
    return (f, time, dt) => {
      phase += dt * (2 + f.speedNow * 1.5);
      const run = Math.min(1, f.speedNow / 5);
      const swing = Math.sin(phase) * run;
      // Attacks: arms go up overhead, chop down, then recover. The dash holds them raised.
      const name = f.anim.name;
      const k = Math.min(1, f.anim.t / Math.max(0.001, f.anim.dur));
      let lift = 0;
      let lean = 0;
      if (name === "slash" || name === "slash2" || name === "heavy") {
        lift = k < 0.3 ? 2.9 * (k / 0.3) : k < 0.55 ? 2.9 - 1.9 * ((k - 0.3) / 0.25) : 1 - (k - 0.55) / 0.45;
        lean = k < 0.3 ? -0.15 * (k / 0.3) : 0.3 * Math.sin(((k - 0.3) / 0.7) * Math.PI);
      } else if (name === "dash") {
        const hold = Math.min(1, k * 5, (1 - k) * 5);
        lift = 2.5 * hold;
        lean = 0.45 * hold;
      }
      // Odd hits of the combo lead with the small arms instead of the big ones.
      const big = name === "slash2" ? 0.65 : 1;
      const small = name === "slash2" ? 1 : 0.7;
      const still = lift > 0 ? 0 : 1;
      legsUp.forEach((p, i) => { p.rotation.x = swing * (i ? -0.7 : 0.7); });
      upper.forEach((p, i) => { p.rotation.x = swing * still * (i ? 0.5 : -0.5) - lift * big; });
      lower.forEach((p, i) => { p.rotation.x = swing * still * (i ? -0.3 : 0.3) - lift * small; });
      const flying=f.statuses.some(s=>s.kind==="voo");
      wings.forEach((p,i)=>{p.rotation.x=flying?1.15+Math.sin(time*36)*.5:.14+run*.35;p.rotation.z=(i===0?-1:1)*(flying?1.1+Math.sin(time*36)*.55:.16);});
      if(flying){legsUp.forEach((p,i)=>{p.rotation.x=-.35+i*.12;});torso.rotation.x=.16+lean;}
      torso.rotation.x = 0.08 + run * 0.12 + lean;
      head.rotation.y = Math.sin(time * 1.7 + f.id) * 0.15;
      red.emissiveIntensity = 0.6 + Math.sin(time * 6 + f.id) * 0.2;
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
    const hull = plastic(0x526682);
    const dark = plastic(0x19223c);
    const light = glow(0xff882d);
    const canopy = glow(0x29bddc);
    const ship = new THREE.Group();
    ship.position.y = 1.1;
    ship.add(box(0.9, 0.42, 2.2, hull), box(0.58, 0.27, 1.05, dark, 0, 0.29, 0.16));
    const glass = box(0.44, 0.19, 0.78, canopy, 0, 0.41, 0.23);
    glass.rotation.x = 0.14;
    ship.add(glass);
    // Pirâmide de base retangular alinhada com a proa (+Z).
    const prow = new THREE.ConeGeometry(Math.SQRT2, 0.9, 4, 1, false, Math.PI / 4);
    prow.rotateX(Math.PI / 2).scale(0.45, 0.21, 1);
    const nose = new THREE.Mesh(prow, hull);
    nose.position.z = 1.55;
    ship.add(nose);
    for (const side of [-1, 1]) {
      const wing = box(1.3, 0.10, 0.88, hull, side * 1.0, -0.05, -0.3);
      wing.rotation.set(0, side * 0.33, -side * 0.18);
      ship.add(wing);
      ship.add(box(0.18, 0.20, 1.24, dark, side * 1.52, -0.14, -0.27),
        box(0.13, 0.13, 0.14, light, side * 1.52, -0.14, 0.39),
        box(0.29, 0.29, 0.25, light, side * 0.26, 0, -1.18));
    }
    g.add(ship);
    return (f, time) => {
      ship.position.y = 1.1 + Math.sin(time * 3 + f.id) * 0.12;
      ship.rotation.z = Math.sin(time * 2) * 0.08 + Math.min(0.3, f.speedNow * 0.03) * Math.sin(time * 1.3);
      light.emissiveIntensity = 1.4 + Math.sin(time * 16) * 0.5;
    };
  },
};
