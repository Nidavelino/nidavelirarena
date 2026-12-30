import { plastic, type LookDef } from "../../rig";
import { glow } from "../helpers";
import { B, G, collar, pix, slat, smoother, wing } from "./kit";

/** Pregador do Sino: harpia voadora de cabelo branco, costelas expostas e asas escuras. */
export const pregador: LookDef = {
  scale: 1.1, frame: "slender", skin: 0xe9d6cb, torso: 0x2e2423, arms: 0xece5d6, legs: 0xece5d6,
  face() {},
  build(rig) {
    rig.body.visible = rig.head.visible = false;
    const white = pix(["#ece5d6", "#d8ceba", "#f7f2e8", "#bfb29c"], 11, 3);
    const tips = pix(["#e6ddcb", "#cbbfa8", "#f2ecdf"], 17, 2, true);
    const dark = pix(["#3d302d", "#2a201f", "#52433e"], 23, 2, true);
    const skin = pix(["#e9d6cb", "#dcc4b8", "#f3e4da"], 31, 1);
    const black = plastic(0x100708), blood = plastic(0x850f15), tooth = plastic(0xf0e8d4);
    const claw = plastic(0x35191a), eye = glow(0xff3b24);

    const harpy = G(rig.root, 0, 0.6);

    // tronco com costelas
    B(harpy, 0.4, 0.75, 0.3, dark, 0, 1.22);
    B(harpy, 0.07, 0.6, 0.04, skin, 0, 1.3, 0.17);
    for (let i = 0; i < 5; i++)
      for (const s of [-1, 1])
        B(harpy, 0.2 - i * 0.015, 0.045, 0.05, skin, s * 0.12, 1.5 - i * 0.11, 0.17).rotation.z = s * 0.28;
    collar(harpy, 24, 0.2, 0.46, 0.09, tips, [0, 1.68, 0], 0.7);

    // cabeça
    const head = G(harpy, 0, 1.98, 0.04);
    B(head, 0.48, 0.5, 0.42, skin);
    for (const s of [-1, 1]) {
      B(head, 0.14, 0.13, 0.02, black, s * 0.12, 0.03, 0.215);
      B(head, 0.035, 0.035, 0.01, eye, s * 0.11, 0.025, 0.232);
      B(head, 0.035, 0.14, 0.01, blood, s * 0.12, -0.1, 0.215);
    }
    B(head, 0.05, 0.06, 0.04, skin, 0, -0.045, 0.23);
    B(head, 0.36, 0.13, 0.02, blood, 0, -0.16, 0.215);
    B(head, 0.3, 0.08, 0.01, black, 0, -0.16, 0.23);
    for (let i = -3; i <= 3; i++) {
      B(head, 0.025, 0.045, 0.02, tooth, i * 0.043, -0.138, 0.24);
      B(head, 0.022, 0.035, 0.02, tooth, i * 0.04 + 0.01, -0.188, 0.24);
    }
    // cabelo: franja, laterais, coques e mecha longa
    B(head, 0.56, 0.16, 0.5, white, 0, 0.29, -0.02);
    B(head, 0.54, 0.5, 0.12, white, 0, 0.04, -0.23);
    for (let i = -3; i <= 3; i++)
      slat(head, 0.2 + (Math.abs(i) % 2) * 0.09 + (Math.abs(i) === 3 ? 0.2 : 0), 0.1, white, [i * 0.075, 0.33, 0.25], i * 0.08, -0.05);
    const locks = [-1, 1].map((s) => {
      B(head, 0.22, 0.24, 0.24, white, s * 0.36, 0.2, -0.04);
      B(head, 0.14, 0.14, 0.28, tips, s * 0.38, 0.22, -0.04).rotation.z = 0.78;
      const g = G(head, s * 0.27, 0.16, 0.02);
      for (let i = 0; i < 3; i++) slat(g, 0.62 + i * 0.12, 0.09, white, [s * i * 0.025, 0, -i * 0.09], s * 0.06);
      return g;
    });

    // asas: braço claro, penas claras por cima e escuras por baixo
    const wings = [-1, 1].map((s) => {
      const move = wing(harpy, s, [0.22, 1.55, -0.04], 1.15, white, tips, dark);
      return move;
    });

    // saia de penas e tiras que arrastam
    const skirt = G(harpy, 0, 0.92);
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 12; i++) {
        const p = G(skirt, 0, -row * 0.24);
        p.rotation.y = (i / 12) * Math.PI * 2 + row * 0.26;
        slat(p, 0.52 + ((i + row) % 3) * 0.08, 0.14, dark, [0, 0, 0.2 + row * 0.015], 0, -0.14);
      }
    const tails = [-0.3, -0.1, 0.1, 0.3].map((x) => {
      const t = G(harpy, x, 0.7, -0.2);
      slat(t, 1.15, 0.13, dark, [0, 0, 0], x * 0.6, 0.35);
      return t;
    });

    // pernas de ave
    const feet = [-1, 1].map((s) => {
      const leg = G(harpy, s * 0.13, 0.75, 0.04);
      B(leg, 0.19, 0.4, 0.2, white, 0, -0.2);
      B(leg, 0.11, 0.35, 0.11, skin, 0, -0.56);
      B(leg, 0.17, 0.07, 0.17, white, 0, -0.55);
      for (const t of [-1, 0, 1]) {
        B(leg, 0.065, 0.08, 0.2, skin, t * 0.09, -0.75, 0.1).rotation.y = t * 0.3;
        B(leg, 0.045, 0.11, 0.07, claw, t * 0.12, -0.79, 0.22).rotation.x = -0.35;
      }
      return leg;
    });

    const attack = smoother(9);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      const run = Math.min(1, f.speedNow / 5);
      harpy.position.y = 0.65 + Math.sin(time * 4.5 - 1.1) * 0.13;
      harpy.rotation.x = run * 0.3 + atk * 0.2;
      wings.forEach((w) => w(time, 4.5 + run * 2 + atk * 4, 0.42, 0.05 + atk * 0.4));
      head.rotation.z = Math.sin(time * 1.1) * 0.2;
      head.rotation.x = -harpy.rotation.x * 0.6 - atk * 0.25;
      locks.forEach((l, i) => (l.rotation.x = 0.1 + run * 0.4 + Math.sin(time * 3 + i) * 0.08));
      tails.forEach((t, i) => (t.rotation.x = run * 0.5 + Math.sin(time * 4.5 - 2 + i) * 0.12));
      feet.forEach((l) => (l.rotation.x = 0.15 + Math.sin(time * 4.5 - 2) * 0.08 - atk * 1.1));
    };
  },
};