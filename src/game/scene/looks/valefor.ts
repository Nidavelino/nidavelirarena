import * as THREE from "three";
import { formOf } from "../../sim/characters/valefor";
import { box, plastic, type LookDef } from "../rig";
import { blade, boots, costume, eyes, glow, hair, ward } from "./helpers";

/** Valefor: dark skin, short red hair and horns, a black sword and a white one, small wings that follow the form. */
export const valeforLook: LookDef = {
  frame: "balanced",
  scale: 1,
  skin: 0x3b241c,
  torso: 0x1c1917,
  arms: 0x1c1917,
  legs: 0x141210,
  face(ctx, s) {
    // Black shadow around red eyes.
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.fillRect(s * 0.12, s * 0.34, s * 0.76, s * 0.26);
    eyes(ctx, s, "#ef4444");
    ctx.fillStyle = "#dc2626";
    for (const x of [0.17, 0.63]) ctx.fillRect(s * x, s * 0.34, s * 0.2, s * 0.03);
  },
  chest(ctx, s) {
    // Half light, half dark, split down the middle.
    ctx.fillStyle = "#e7e2d6";
    ctx.fillRect(s * 0.5, 0, s * 0.5, s);
    ctx.fillStyle = "#c9a227";
    ctx.fillRect(s * 0.485, 0, s * 0.03, s);
    for (const y of [0.2, 0.4, 0.6]) ctx.fillRect(s * 0.44, s * y, s * 0.12, s * 0.035);
    ctx.fillStyle = "#3b241c";
    ctx.beginPath(); ctx.moveTo(s * 0.36, 0); ctx.lineTo(s * 0.5, s * 0.18); ctx.lineTo(s * 0.64, 0); ctx.fill();
  },
  build(rig) {
    costume(rig, "valefor", 0x1c1917, 0xc9a227);
    hair(rig, 0xdc2626, 0.28);
    boots(rig, 0x0c0a09);
    // The left sleeve is the light half.
    rig.armL.add(box(0.44, 0.5, 0.44, plastic(0xe7e2d6), 0, -0.26, 0));
    const red = plastic(0xdc2626);
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 5), red);
      horn.position.set(side * 0.2, 0.74, 0.08);
      horn.rotation.set(0.25, 0, -side * 0.35);
      rig.head.add(horn);
    }
    // The black sword in the right hand, the white one in the left.
    const dusk = glow(0x7c3aed);
    const dawn = glow(0xfff3b0);
    const black = blade(0x111114, 1.7, 0.17);
    black.add(box(0.02, 0.19, 1.6, dusk, 0, 0, 1.17));
    rig.handR.add(black);
    const white = blade(0xf8fafc, 1.7, 0.17);
    white.add(box(0.02, 0.19, 1.6, dawn, 0, 0, 1.17));
    rig.handL.add(white);
    // Small wings: one material each, so the hybrid form can wear one of each.
    const wingMats = [plastic(0x0c0a10, { side: THREE.DoubleSide }), plastic(0x0c0a10, { side: THREE.DoubleSide })];
    const wings: THREE.Group[] = [];
    [-1, 1].forEach((side, n) => {
      const wing = new THREE.Group();
      wing.position.set(side * 0.24, 1.95, -0.28);
      const mat = wingMats[n] ?? wingMats[0]!;
      for (let i = 0; i < 3; i++) {
        const feather = box(0.2, 0.72 - i * 0.14, 0.05, mat, side * (0.16 + i * 0.2), 0.08 - i * 0.12, -i * 0.03);
        feather.rotation.z = side * (-0.3 - i * 0.28);
        wing.add(feather);
      }
      rig.body.add(wing);
      wings.push(wing);
    });
    ward(rig, "pane", 0x7c3aed, 0x1a0b2e);
    const dark = new THREE.Color(0x0c0a10);
    const pale = new THREE.Color(0xf4f1ea);
    return (f, time) => {
      const form = formOf(f);
      // Right wing and left wing: black in shadow, white in light, one of each in the hybrid form.
      wingMats[0]?.color.copy(form === "luz" ? pale : dark);
      wingMats[1]?.color.copy(form === "sombra" ? dark : pale);
      dusk.emissiveIntensity = (form === "luz" ? 0.3 : 2.2) + Math.sin(time * 6) * 0.3;
      dawn.emissiveIntensity = (form === "sombra" ? 0.3 : 2.2) + Math.sin(time * 6 + 2) * 0.3;
      const open = form === "shiva" ? 1.5 : 1;
      wings.forEach((w, i) => {
        const side = i === 0 ? -1 : 1;
        w.scale.setScalar(open);
        w.rotation.y = side * (0.45 + Math.sin(time * (form === "shiva" ? 9 : 1.8)) * (form === "shiva" ? 0.3 : 0.06));
      });
    };
  },
};
