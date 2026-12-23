import * as THREE from "three";
import type { Fighter } from "../../sim/types";
import { box, plastic, type Rig } from "../rig";

/** Shared block-face details; each look chooses its own markings and smile. */
export function eyes(ctx: CanvasRenderingContext2D, s: number, color: string, smile = false): void {
  for (const x of [0.3, 0.7]) {
    ctx.fillStyle = "#141018";
    ctx.fillRect(s * (x - 0.1), s * 0.4, s * 0.2, s * 0.14);
    ctx.fillStyle = color;
    ctx.fillRect(s * (x - 0.065), s * 0.43, s * 0.13, s * 0.09);
    ctx.fillStyle = "#fff";
    ctx.fillRect(s * (x - 0.06), s * 0.43, s * 0.035, s * 0.035);
  }
  ctx.fillStyle = "#7a4141";
  if (smile) {
    ctx.fillRect(s * 0.28, s * 0.69, s * 0.44, s * 0.14);
    ctx.fillStyle = "#fff6e5";
    ctx.fillRect(s * 0.3, s * 0.7, s * 0.4, s * 0.075);
  } else ctx.fillRect(s * 0.39, s * 0.74, s * 0.22, s * 0.035);
}

export interface HairStyle {
  /** A high samurai tail instead of loose hair. */
  ponytail?: boolean;
  /** Locks that zigzag and bounce. */
  curly?: boolean;
  /** Combed straight back: no fringe on the forehead. */
  slick?: boolean;
}

/**
 * A head of hair in layers: a crown, a fringe, locks by the ears and hinged
 * strands down the back in two shades, so it reads as hair from every side.
 */
export function hair(rig: Rig, color: number, length = 0.55, style: boolean | HairStyle = false): THREE.Group {
  const st: HairStyle = typeof style === "boolean" ? { ponytail: style } : style;
  const ponytail = st.ponytail === true;
  const curly = st.curly === true;
  const g = new THREE.Group();
  const mat = plastic(color);
  const shade = plastic(new THREE.Color(color).multiplyScalar(0.7).getHex());
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.57), mat);
  crown.position.set(0, 0.47, -0.01); crown.scale.set(1, 0.82, 0.9); g.add(crown);
  // The back of the head is covered before the strands start.
  g.add(box(0.56, 0.36, 0.1, shade, 0, 0.38, -0.27));
  const joints: { pivot: THREE.Group; bend: number; row: number; depth: number }[] = [];
  const long = length > 1;
  const chain = (x: number, y: number, z: number, len: number, segments: number, width: number, row: number, m: THREE.Material) => {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    g.add(root);
    let parent = root;
    const step = len / segments;
    for (let j = 0; j < segments; j++) {
      const pivot = new THREE.Group();
      if (j > 0) pivot.position.y = -step;
      parent.add(pivot);
      const w = width * (1 - (j / (segments + 1)) * 0.6) * (curly ? 1.25 : 1);
      pivot.add(box(w, step * 1.1, curly ? 0.14 : 0.1, m, 0, -step / 2, 0));
      joints.push({ pivot, bend: curly ? (j % 2 === 0 ? 0.42 : -0.42) : 0, row, depth: j });
      parent = pivot;
    }
  };
  const strands = ponytail ? 3 : long ? 7 : 5;
  const segments = long ? 5 : 3;
  for (let i = 0; i < strands; i++) {
    const u = strands === 1 ? 0 : i / (strands - 1) - 0.5;
    // The strands wrap around the back of the head instead of hanging in one flat row.
    const x = u * (ponytail ? 0.14 : 0.6);
    const z = ponytail ? -0.31 : -0.27 + Math.abs(u) * 0.22;
    const len = length * (ponytail ? 1 : 1 - Math.abs(u) * 0.25);
    chain(x, ponytail ? 0.57 : 0.52, z, len, segments, ponytail ? 0.16 : 0.2, i, i % 2 === 0 ? mat : shade);
  }
  if (ponytail) g.add(box(0.27, 0.08, 0.12, plastic(0x6a4b73), 0, 0.55, -0.32));
  // Locks in front of the ears.
  if (!ponytail && length > 0.45) {
    for (const side of [-1, 1]) chain(side * 0.3, 0.5, 0.1, Math.min(length, 1.1) * 0.75, long ? 3 : 2, 0.12, 20 + side, mat);
  }
  if (st.slick !== true) {
    for (const [x, h, r] of [[-0.19, 0.24, 0.22], [0, 0.17, 0], [0.19, 0.22, -0.22]] as const) {
      const fringe = box(0.17, h, 0.08, x === 0 ? shade : mat, x, 0.62 - h / 2, 0.245);
      fringe.rotation.z = r;
      g.add(fringe);
    }
  }
  rig.head.add(g);
  rig.details.push((f, time, dt) => {
    const k = 1 - Math.exp(-9 * dt);
    const dash = f.anim.name === "hairdash";
    for (const j of joints) {
      const front = j.row >= 19;
      const back = front ? -Math.min(0.5, f.speedNow * 0.04) : j.depth === 0 ? 0.16 + Math.min(0.9, f.speedNow * 0.07) + (dash ? 0.85 : 0) : 0.05;
      const wind = Math.sin(time * 2.5 - j.depth * 0.65 + j.row * 0.7) * 0.055;
      const bounce = curly ? Math.sin(time * 4 + j.depth + j.row) * 0.06 : 0;
      j.pivot.rotation.x += (back + wind - j.pivot.rotation.x) * k;
      j.pivot.rotation.z += (j.bend + bounce + Math.sin(time * 2 - j.depth * 0.8 + j.row) * 0.06 - j.pivot.rotation.z) * k;
    }
  });
  return g;
}

/** Turns a gun or a bow so it lines up with the arm: it points where the arm points. */
export function aimed<T extends THREE.Object3D>(object: T): T {
  object.rotation.x = Math.PI / 2;
  return object;
}

export function blocking(f: Fighter): boolean {
  return f.statuses.some((s) => s.block === true);
}

/**
 * What a block looks like: a pane of light, a portal ring or a wall of strips
 * in front of the body, shown only while the fighter guards.
 */
export function ward(rig: Rig, shape: "pane" | "portal" | "wall", color: number, tint = color): void {
  const g = new THREE.Group();
  g.position.set(0, 1.55, 0.78);
  g.visible = false;
  const bright = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(1.8), toneMapped: false });
  const parts: THREE.Object3D[] = [];
  if (shape === "wall") {
    const strip = plastic(tint);
    const edge = plastic(color);
    for (let i = 0; i < 5; i++) {
      const m = box(0.3, 2.1 - Math.abs(i - 2) * 0.25, 0.1, i % 2 === 0 ? strip : edge, (i - 2) * 0.3, -0.25, Math.abs(i - 2) * -0.12);
      m.castShadow = false;
      g.add(m);
      parts.push(m);
    }
  } else {
    const sheet = new THREE.MeshBasicMaterial({ color: tint, transparent: true, opacity: shape === "portal" ? 0.85 : 0.4, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const pane = new THREE.Mesh(new THREE.CircleGeometry(shape === "portal" ? 0.95 : 0.9, shape === "portal" ? 24 : 6), sheet);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(shape === "portal" ? 1 : 0.92, 0.05, 4, shape === "portal" ? 24 : 6), bright);
    g.add(pane, rim);
    parts.push(rim);
  }
  rig.body.add(g);
  rig.details.push((f, time) => {
    const on = blocking(f);
    g.visible = on;
    if (!on) return;
    if (shape === "wall") parts.forEach((p, i) => { p.rotation.z = Math.sin(time * 5 + i) * 0.04; });
    else for (const p of parts) p.rotation.z = time * (shape === "portal" ? 2.4 : 0.6);
    g.scale.setScalar(1 + Math.sin(time * 9) * 0.03);
  });
}

/** Tailored layers keep each silhouette distinct in the same dark-fantasy style. */
export function costume(rig: Rig, id: string, color: number, trim: number): void {
  const cloth=plastic(color);const edge=plastic(trim,{metalness:.35});
  const strong=id==="guts"||id==="bruce";
  if(id==="severino"||id==="darkkano"||id==="draella"||id==="john") {
    const panels:THREE.Mesh[]=[];
    for(const side of [-1,1]) {
      const panel=box(.34,.96,.10,cloth,side*.27,1.01,-.25);
      panel.rotation.z=side*.12;rig.body.add(panel);panels.push(panel);
    }
    rig.details.push((f,time)=>{for(let i=0;i<panels.length;i++){const p=panels[i];if(p)p.rotation.x=.08+f.speedNow*.045+Math.sin(time*2+i)*.035;}});
  }
  for(const arm of [rig.armL,rig.armR]) {
    const cuff=box(strong?.40:.30,.22,.30,edge,0,-.83,0);arm.add(cuff);
    if(strong)arm.add(box(.48,.23,.40,cloth,0,-.1,0));
  }
  const sash=box(.69,.11,.49,edge,0,1.12,.02);rig.body.add(sash);
  if(id==="zahir"||id==="ember") {
    const strap=box(.075,.88,.055,edge,id==="zahir"?-.18:.18,1.7,.235);
    strap.rotation.z=id==="zahir"?-.45:.45;rig.body.add(strap);
  }
}

export function blade(color = 0xdce5ef, length = 1.7, width = 0.17): THREE.Group {
  const g = new THREE.Group();
  const metal = plastic(color, { metalness: 0.8, roughness: 0.25 });
  g.add(box(0.1, 0.1, 0.35, plastic(0x2b1c16), 0, 0, 0.08));
  g.add(box(0.1, 0.45, 0.12, plastic(0xd6ad5c), 0, 0, 0.3));
  g.add(box(0.065, width, length, metal, 0, 0, 0.32 + length / 2));
  return g;
}

export function glow(color: number): THREE.MeshToonMaterial {
  return plastic(0x15101a, { emissive: color, emissiveIntensity: 1.6 });
}

export function belt(rig: Rig, color = 0x342519): void {
  const m = plastic(color);
  rig.body.add(box(1.04, 0.12, 0.56, m, 0, 1.12, 0));
  rig.body.add(box(0.22, 0.14, 0.04, plastic(0xcbb477, { metalness: 0.7 }), 0, 1.12, 0.3));
}

export function boots(rig: Rig, color: number): void {
  const m = plastic(color);
  for (const leg of [rig.legL, rig.legR]) leg.add(box(0.54, 0.3, 0.58, m, 0, -0.85, 0.025));
}
