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

/** B.R.U.C.3 — plataforma robótica de combate pesado com lasers carmesins. */
export const bruceCavaleiroLook: LookDef = {
  scale: 1.1, frame: "strong", skin: 0x252932, torso: 0x343a44, arms: 0x252a33, legs: 0x171b23,
  face(ctx, s) {
    ctx.fillStyle = "#151922";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#343b46";
    ctx.fillRect(s * 0.08, s * 0.12, s * 0.84, s * 0.42);
    ctx.fillStyle = "#ef1b32";
    ctx.fillRect(s * 0.13, s * 0.42, s * 0.32, s * 0.075);
    ctx.fillRect(s * 0.55, s * 0.42, s * 0.32, s * 0.075);
    ctx.fillStyle = "#ff8790";
    ctx.fillRect(s * 0.2, s * 0.43, s * 0.12, s * 0.025);
    ctx.fillRect(s * 0.62, s * 0.43, s * 0.12, s * 0.025);
    ctx.fillStyle = "#090b10";
    ctx.fillRect(s * 0.2, s * 0.62, s * 0.6, s * 0.16);
    ctx.fillStyle = "#aeb7c5";
    for (let i = 0; i < 5; i++) ctx.fillRect(s * (0.25 + i * 0.11), s * 0.65, s * 0.055, s * 0.07);
  },
  build(rig) {
    const armor = plastic(0x343b46, { metalness: 0.9 });
    const dark = plastic(0x171b23, { metalness: 0.8 });
    const edge = plastic(0x697482, { metalness: 0.9 });
    const steel = plastic(0xaeb8c5, { metalness: 0.95 });
    const black = plastic(0x090d14, { metalness: 0.65 });
    const redMetal = plastic(0x651421, { metalness: 0.8 });
    const red = new THREE.MeshBasicMaterial({ color: 0xff102e, toneMapped: false });
    const redHot = new THREE.MeshBasicMaterial({ color: 0xff6675, toneMapped: false });
    const sparks: THREE.Mesh[] = [];
    const beams: THREE.Mesh[] = [];

    // Crânio mecânico, mandíbula segmentada e visor de leitura vermelha.
    add(rig.head, 0.62, 0.56, 0.58, armor, 0, 0.31, 0);
    add(rig.head, 0.66, 0.12, 0.6, dark, 0, 0.58, 0);
    add(rig.head, 0.56, 0.18, 0.08, black, 0, 0.08, 0.3);
    add(rig.head, 0.5, 0.055, 0.035, red, 0, 0.3, 0.31);
    for (const side of [-1, 1]) {
      add(rig.head, 0.1, 0.28, 0.48, dark, side * 0.32, 0.24, 0);
      add(rig.head, 0.08, 0.12, 0.08, steel, side * 0.29, 0.32, 0.29);
      add(rig.head, 0.13, 0.1, 0.16, redMetal, side * 0.25, -0.02, 0.23);
    }
    for (let i = 0; i < 5; i++) add(rig.head, 0.055, 0.1, 0.04, steel, -0.22 + i * 0.11, -0.08, 0.34);

    // Colar blindado e peitoral em camadas com núcleo de energia.
    add(rig.body, 0.46, 0.2, 0.44, dark, 0, 2.43, 0);
    add(rig.body, 0.86, 0.72, 0.48, armor, 0, 1.98, 0);
    add(rig.body, 0.72, 0.52, 0.09, dark, 0, 1.98, 0.27);
    add(rig.body, 0.58, 0.38, 0.07, edge, 0, 2.0, 0.33);
    add(rig.body, 0.24, 0.24, 0.08, black, 0, 2.03, 0.38);
    add(rig.body, 0.14, 0.14, 0.09, red, 0, 2.03, 0.43);
    for (const side of [-1, 1]) {
      add(rig.body, 0.12, 0.5, 0.08, steel, side * 0.34, 1.98, 0.29);
      add(rig.body, 0.18, 0.38, 0.08, redMetal, side * 0.22, 1.98, 0.35);
      add(rig.body, 0.06, 0.3, 0.04, red, side * 0.22, 1.98, 0.4);
    }
    add(rig.body, 0.94, 0.2, 0.58, dark, 0, 1.48, 0);
    add(rig.body, 0.88, 0.08, 0.6, steel, 0, 1.36, 0);
    add(rig.body, 0.18, 0.16, 0.06, redMetal, 0, 1.36, 0.32);

    // Ombreiras de tanque, com placas sobrepostas e emissores vermelhos.
    for (const side of [-1, 1]) {
      const pad = group(rig.body, side * 0.52, 2.3, 0);
      pad.rotation.z = -side * 0.16;
      add(pad, 0.48, 0.25, 0.5, dark, 0, 0.04, 0);
      add(pad, 0.43, 0.16, 0.48, armor, 0, -0.08, 0.04);
      add(pad, 0.32, 0.08, 0.4, edge, 0, -0.18, 0.06);
      add(pad, 0.2, 0.08, 0.05, red, 0, -0.04, 0.28);
      for (let i = 0; i < 3; i++) add(pad, 0.035, 0.12, 0.035, steel, -0.12 + i * 0.12, 0.13, 0.23);
    }

    // Mochila de reator e placas dorsais.
    const pack = group(rig.body, 0, 2.0, -0.34);
    add(pack, 0.58, 0.72, 0.24, dark);
    add(pack, 0.42, 0.5, 0.12, armor, 0, 0, -0.16);
    add(pack, 0.12, 0.42, 0.08, redMetal, 0, 0, -0.24);
    for (const side of [-1, 1]) add(pack, 0.1, 0.48, 0.12, steel, side * 0.27, 0, -0.08);

    // Braços articulados e manoplas de artilharia.
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!;
      const side = hand === rig.handR ? -1 : 1;
      const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.5, 0.34, 0.5, armor, 0, -len * 0.28);
      add(arm, 0.54, 0.12, 0.54, edge, 0, -len * 0.46);
      add(arm, 0.44, 0.34, 0.46, dark, 0, -len * 0.7);
      add(arm, 0.5, 0.1, 0.5, redMetal, 0, -len * 0.88);
      add(hand, 0.34, 0.3, 0.36, armor);
      add(hand, 0.24, 0.1, 0.08, steel, 0, 0.08, 0.2);
      add(hand, 0.12, 0.12, 0.08, red, 0, 0.08, 0.25);
      const beam = add(hand, 0.045, 0.045, 1.35, red, 0, 0.08, 0.94);
      beam.visible = true;
      beams.push(beam);
      add(hand, 0.16, 0.12, 0.12, dark, side * 0.12, -0.1, 0.12);
    }

    // Coxas, joelheiras, grevas e botas de blindagem pesada.
    const legs = rig.body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);
    for (const leg of legs) {
      add(leg, 0.5, 0.56, 0.52, armor, 0, -0.3, 0);
      add(leg, 0.42, 0.24, 0.1, dark, 0, -0.56, 0.25);
      add(leg, 0.32, 0.2, 0.08, steel, 0, -0.56, 0.31);
      add(leg, 0.48, 0.38, 0.5, dark, 0, -0.84, 0);
      add(leg, 0.54, 0.16, 0.62, black, 0, -1.06, 0.06);
      add(leg, 0.36, 0.06, 0.04, redMetal, 0, -0.8, 0.27);
    }

    // Pequenas partículas geométricas: só aparecem enquanto o Pacto está ativo.
    for (let i = 0; i < 18; i++) {
      const spark = box(0.025 + (i % 3) * 0.009, 0.07 + (i % 4) * 0.018, 0.025, i % 3 ? red : redHot);
      rig.root.add(spark);
      spark.visible = false;
      sparks.push(spark);
    }

    return (f, time) => {
      rig.root.visible = !f.dead;
      const pact = f.statuses.some((s) => s.kind === "pacto");
      const pulse = 1.4 + Math.sin(time * 12) * 0.45;
      (red as THREE.MeshBasicMaterial).opacity = pact ? 1 : 0.9;
      beams.forEach((beam, i) => {
        beam.visible = pact || i === 0 || i === 1;
        beam.scale.z = pact ? 1.2 + Math.sin(time * 18 + i) * 0.15 : 0.72;
      });
      for (let i = 0; i < sparks.length; i++) {
        const spark = sparks[i]!;
        const phase = time * (5.5 + (i % 5) * 0.8) + i * 2.17;
        const rise = (phase % (Math.PI * 2)) / (Math.PI * 2);
        spark.visible = pact;
        spark.position.set(
          Math.sin(phase * 1.7) * (0.32 + (i % 4) * 0.09),
          1.35 + rise * 1.45,
          Math.cos(phase * 1.3) * (0.25 + (i % 3) * 0.1),
        );
        spark.rotation.set(phase, phase * 0.7, phase * 0.4);
        spark.scale.setScalar(pact ? 0.7 + Math.sin(phase * 2) * 0.3 : 0);
      }
      rig.head.rotation.y = Math.sin(time * 1.3) * 0.025;
      if (pact) {
        (red as THREE.MeshBasicMaterial).opacity = 0.85 + Math.sin(time * 20) * 0.15;
      }
      void pulse;
    };
  },
};
