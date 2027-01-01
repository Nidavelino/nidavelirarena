import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed } from "./helpers";

/** Bruce — skin "Caçador de Monstros". */
export const bruceCacadorLook: LookDef = {
  scale: 1.04, frame: "strong", skin: 0xd8a887, torso: 0x22242a, arms: 0x2a2c33, legs: 0x1d1c20,
  face(ctx, s) {
    const r = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    for (const x of [0.18, 0.61]) {
      r("#77777c", x - 0.01, 0.32, 0.23, 0.065);
      r("#3a2418", x, 0.41, 0.21, 0.12);
      r("#ffc400", x + 0.02, 0.425, 0.17, 0.09);
      r("#fff0a0", x + 0.04, 0.435, 0.04, 0.03);
      r("#1a1008", x + 0.09, 0.425, 0.035, 0.09);
    }
    for (let i = 0; i < 9; i++) r("#8e4a42", 0.7 + i * 0.018, 0.24 + i * 0.04, 0.035, 0.045);
    for (let i = 0; i < 4; i++) r("#8e4a42", 0.1 + i * 0.035, 0.6 - i * 0.012, 0.035, 0.025);
  },
  build(rig) {
    const iron = plastic(0x34373f, { metalness: 0.8 }), deep = plastic(0x1f2127, { metalness: 0.7 });
    const edge = plastic(0x565b66, { metalness: 0.85 }), scratch = plastic(0xb4bac4, { metalness: 0.9 });
    const leather = plastic(0x3b2517), cloth = plastic(0x1b1a1e), claw = plastic(0x5c1014);
    const grey = plastic(0xb8bbc0), light = plastic(0xe0e2e5), dark = plastic(0x858990);
    const bronze = plastic(0xb08a4a, { metalness: 0.75 }), steel = plastic(0xd0d5dc, { metalness: 0.9 });
    const add = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const b = box(w, h, d, m, x, y, z);
      p.add(b);
      return b;
    };
    const group = (p: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      p.add(g);
      return g;
    };

    // ---------- cabelo e barba grisalhos ----------
    add(rig.head, 0.56, 0.11, 0.54, grey, 0, 0.57, -0.02);
    add(rig.head, 0.54, 0.42, 0.11, grey, 0, 0.34, -0.29);
    for (let i = -3; i <= 3; i++) {
      const m = [grey, light, dark][(i + 3) % 3]!;
      add(rig.head, 0.075, 0.06, 0.5, m, i * 0.077, 0.63, -0.04).rotation.x = 0.1;
      add(rig.head, 0.085, 0.27 + (i % 2 ? 0.08 : 0), 0.07, m, i * 0.075, 0.1, -0.31);
    }
    for (const s of [-1, 1]) {
      add(rig.head, 0.06, 0.3, 0.36, grey, s * 0.28, 0.4, -0.09);
      add(rig.head, 0.05, 0.22, 0.13, grey, s * 0.275, 0.2, 0.16);
      add(rig.head, 0.17, 0.05, 0.06, light, s * 0.09, 0.19, 0.29).rotation.z = -s * 0.3;
      add(rig.head, 0.11, 0.15, 0.09, grey, s * 0.2, 0.08, 0.23);
    }
    add(rig.head, 0.36, 0.13, 0.11, grey, 0, 0.05, 0.25);
    add(rig.head, 0.24, 0.11, 0.09, light, 0, -0.05, 0.25);
    add(rig.head, 0.12, 0.08, 0.07, grey, 0, -0.13, 0.25);

    // ---------- armadura ----------
    for (const s of [-1, 1]) {
      add(rig.body, 0.4, 0.44, 0.1, iron, s * 0.2, 2.06, 0.27).rotation.z = s * 0.05;
      add(rig.body, 0.4, 0.03, 0.11, edge, s * 0.2, 1.83, 0.28);
      for (const y of [1.9, 2.22]) add(rig.body, 0.04, 0.04, 0.02, bronze, s * 0.35, y, 0.33);
      add(rig.body, 0.12, 0.2, 0.3, deep, s * 0.22, 2.4, 0);
    }
    add(rig.body, 0.03, 0.46, 0.02, edge, 0, 2.05, 0.325);
    for (let i = 0; i < 3; i++) add(rig.body, 0.62 - i * 0.05, 0.13, 0.54, i % 2 ? deep : iron, 0, 1.72 - i * 0.14, 0);
    add(rig.body, 0.7, 0.74, 0.08, iron, 0, 1.98, -0.27);
    for (let i = 0; i < 3; i++) add(rig.body, 0.025, 0.3, 0.012, claw, -0.27 + i * 0.075, 2.08, 0.327).rotation.z = -0.55;
    for (const [x, y, len, a] of [[0.2, 1.98, 0.2, 1.1], [0.25, 2.14, 0.11, -0.7], [-0.14, 1.72, 0.14, 0.9]] as const)
      add(rig.body, 0.015, len, 0.012, scratch, x, y, 0.33).rotation.z = a;

    for (const s of [-1, 1]) {
      const big = s > 0 ? 1.15 : 0.95;
      const pad = group(rig.body, s * 0.49, 2.32, 0);
      pad.scale.setScalar(big);
      pad.rotation.z = -s * 0.2;
      for (let i = 0; i < 3; i++) {
        add(pad, 0.36 - i * 0.03, 0.1, 0.55 - i * 0.04, iron, s * i * 0.04, 0.08 - i * 0.1, 0);
        add(pad, 0.37 - i * 0.03, 0.022, 0.56 - i * 0.04, edge, s * i * 0.04, 0.03 - i * 0.1, 0);
      }
      add(pad, 0.14, 0.015, 0.012, scratch, 0, 0.09, 0.28).rotation.z = 0.4;
    }

    // ---------- cinto, saiote e pingente de urso ----------
    add(rig.body, 0.94, 0.12, 0.58, leather, 0, 1.3, 0);
    add(rig.body, 0.15, 0.13, 0.04, bronze, 0, 1.3, 0.3);
    for (const x of [-0.33, 0.33]) add(rig.body, 0.17, 0.2, 0.12, leather, x, 1.2, 0.3);
    const tabard = group(rig.body, 0, 1.24, 0.3);
    add(tabard, 0.3, 0.5, 0.04, cloth, 0, -0.25, 0);
    for (const x of [-0.09, 0.09]) add(tabard, 0.1, 0.12, 0.04, cloth, x, -0.54, 0);

    const pendant = group(rig.body, 0, 2.38, 0.34);
    for (const s of [-1, 1]) add(pendant, 0.022, 0.36, 0.015, leather, s * 0.1, -0.13, 0).rotation.z = s * 0.6;
    add(pendant, 0.14, 0.12, 0.05, bronze, 0, -0.32, 0.01);
    for (const s of [-1, 1]) {
      add(pendant, 0.05, 0.05, 0.04, bronze, s * 0.062, -0.245, 0.01);
      add(pendant, 0.022, 0.022, 0.01, cloth, s * 0.035, -0.3, 0.04);
    }
    add(pendant, 0.075, 0.05, 0.035, bronze, 0, -0.355, 0.045);
    add(pendant, 0.032, 0.022, 0.01, cloth, 0, -0.34, 0.066);

    // ---------- bainha nas costas e espada de caça na mão ----------
    const scabbard = group(rig.body, 0, 1.85, -0.38);
    scabbard.rotation.z = -0.6;
    add(scabbard, 0.17, 1.2, 0.08, leather, 0, -0.2, 0);
    for (const y of [0.34, -0.25, -0.78]) add(scabbard, 0.19, 0.06, 0.095, bronze, 0, y, 0);
    add(scabbard, 0.4, 0.07, 0.1, steel, 0, 0.44, 0);
    add(scabbard, 0.085, 0.3, 0.08, leather, 0, 0.62, 0);
    for (let i = 0; i < 4; i++) add(scabbard, 0.095, 0.022, 0.09, cloth, 0, 0.52 + i * 0.07, 0);
    add(scabbard, 0.13, 0.12, 0.1, bronze, 0, 0.82, 0);
    add(rig.body, 0.1, 1.05, 0.03, leather, 0, 1.85, 0.335).rotation.z = -0.6;

    const handSword = group(rig.handR, 0, 0, 0);
    add(handSword, 0.11, 0.12, 0.42, leather, 0, 0, 0.06);
    for (let i = 0; i < 4; i++) add(handSword, 0.125, 0.135, 0.025, bronze, 0, 0, -0.08 + i * 0.09);
    add(handSword, 0.5, 0.1, 0.12, bronze, 0, 0, 0.34);
    add(handSword, 0.16, 0.15, 0.16, steel, 0, 0, -0.19);
    add(handSword, 0.075, 0.2, 1.55, steel, 0, 0, 1.16);
    add(handSword, 0.082, 0.035, 1.48, scratch, 0, 0, 1.18);
    const swordTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 4), steel);
    swordTip.position.set(0, 0, 2.08);
    swordTip.rotation.x = Math.PI / 2;
    swordTip.scale.set(0.32, 1, 0.72);
    handSword.add(swordTip);

    // Pistolas invocadas: os círculos ficam à frente dos canos, não no corpo.
    const pistols: THREE.Group[] = [];
    const runes: THREE.Group[] = [];
    const runeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(0xffc86a).multiplyScalar(1.7),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    for (const hand of [rig.handL, rig.handR]) {
      const gun = new THREE.Group();
      add(gun, 0.15, 0.18, 0.66, deep, 0, 0.04, 0.32);
      add(gun, 0.11, 0.1, 0.7, steel, 0, 0.08, 0.36);
      add(gun, 0.17, 0.2, 0.2, iron, 0, 0.02, 0.04);
      add(gun, 0.13, 0.32, 0.16, leather, 0, -0.15, 0.02).rotation.x = -0.18;
      add(gun, 0.18, 0.06, 0.12, bronze, 0, 0.11, 0.08);
      hand.add(aimed(gun));
      pistols.push(gun);

      const anchor = group(hand, 0, -0.86, 0);
      anchor.rotation.x = Math.PI / 2;
      const face = new THREE.Group();
      anchor.add(face);
      const ring = (radius: number, tube: number) => {
        const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 4, 32), runeMat);
        mesh.renderOrder = 4;
        face.add(mesh);
      };
      ring(0.31, 0.012);
      ring(0.23, 0.007);
      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 0.1), runeMat);
        tick.position.set(Math.sin(angle) * 0.27, Math.cos(angle) * 0.27, 0);
        tick.rotation.z = -angle;
        tick.renderOrder = 4;
        face.add(tick);
        const glyph = new THREE.Mesh(new THREE.PlaneGeometry(0.045, 0.045), runeMat);
        glyph.position.set(Math.sin(angle) * 0.18, Math.cos(angle) * 0.18, 0);
        glyph.rotation.z = Math.PI / 4 + angle;
        glyph.renderOrder = 4;
        face.add(glyph);
      }
      for (let i = 0; i < 3; i++) {
        const stroke = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.012), runeMat);
        stroke.rotation.z = i * Math.PI / 3;
        stroke.renderOrder = 4;
        face.add(stroke);
      }
      anchor.visible = false;
      runes.push(anchor);
      anchor.userData["face"] = face;
    }

    // ---------- braços e pernas (seguem as animações do rig) ----------
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!;
      const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.45, 0.2, 0.45, iron, 0, -len * 0.42, 0);
      add(arm, 0.46, 0.32, 0.46, deep, 0, -len * 0.74, 0);
      for (const y of [0.58, 0.9]) add(arm, 0.47, 0.035, 0.47, edge, 0, -len * y, 0);
      add(arm, 0.015, 0.2, 0.012, scratch, 0.07, -len * 0.73, 0.235).rotation.z = 0.7;
    }
    const legs = rig.body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);
    for (const leg of legs) {
      add(leg, 0.45, 0.3, 0.48, iron, 0, -0.3, 0);
      add(leg, 0.25, 0.17, 0.1, edge, 0, -0.55, 0.23);
      add(leg, 0.43, 0.36, 0.46, deep, 0, -0.84, 0);
      add(leg, 0.46, 0.14, 0.58, leather, 0, -1.04, 0.06);
      add(leg, 0.015, 0.22, 0.012, scratch, -0.06, -0.82, 0.235).rotation.z = -0.5;
    }

    return (f, time) => {
      rig.root.visible = !f.dead;
      const run = Math.min(1, f.speedNow / 5);
      tabard.rotation.x = -run * 0.45 - Math.abs(Math.sin(time * 8)) * 0.1 * run;
      pendant.rotation.z = Math.sin(time * 4) * (0.03 + run * 0.12);

      const shoot = f.anim.name === "shoot";
      const summon = shoot ? Math.min(1, f.anim.t / 0.09) : 0;
      handSword.visible = !shoot;
      for (const gun of pistols) gun.visible = shoot;
      runes.forEach((rune, i) => {
        rune.visible = shoot;
        if (!shoot) return;
        const face = rune.userData["face"] as THREE.Group;
        face.rotation.z = time * (i === 0 ? 3.8 : -3.8);
        face.scale.setScalar((0.35 + summon * 0.65) * (0.96 + Math.sin(time * 18 + i) * 0.04));
      });
      runeMat.opacity = 0.78 + Math.sin(time * 16) * 0.12;
    };
  },
};
