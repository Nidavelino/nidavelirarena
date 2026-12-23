import * as THREE from "three";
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

export function hair(rig: Rig, color: number, length = 0.55): THREE.Group {
  const g = new THREE.Group();
  const mat = plastic(color);
  g.add(box(0.69, 0.16, 0.69, mat, 0, 0.65, 0));
  // Tapered locks replace the rectangular curtain; the silhouette stays readable.
  for (const side of [-1, 0, 1]) {
    const geo = new THREE.CylinderGeometry(0.16, 0.045, length, 4);
    const lock = new THREE.Mesh(geo, mat);
    lock.position.set(side * 0.22, 0.5 - length / 2, -0.33);
    lock.scale.z = 0.65;
    lock.rotation.z = side * 0.06;
    g.add(lock);
  }
  for (const side of [-1, 1]) {
    const fringe = box(0.19, 0.22, 0.1, mat, side * 0.22, 0.52, 0.33);
    fringe.rotation.z = side * 0.18;
    g.add(fringe);
  }
  rig.head.add(g);
  return g;
}

export function blade(color = 0xdce5ef, length = 1.7, width = 0.17): THREE.Group {
  const g = new THREE.Group();
  const metal = plastic(color, { metalness: 0.8, roughness: 0.25 });
  g.add(box(0.1, 0.1, 0.35, plastic(0x2b1c16), 0, 0, 0.08));
  g.add(box(0.1, 0.45, 0.12, plastic(0xd6ad5c), 0, 0, 0.3));
  g.add(box(0.065, width, length, metal, 0, 0, 0.32 + length / 2));
  return g;
}

export function glow(color: number): THREE.MeshStandardMaterial {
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
