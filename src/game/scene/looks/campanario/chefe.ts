import { plastic, type LookDef } from "../../rig";
import { glow } from "../helpers";
import { B, G, collar, pix, slat, smoother, wing, type O, type M } from "./kit";

/** Chefe do Campanário: coruja bípede colossal, coberta de penas, ensanguentada, olhos em brasa. */
export const chefe: LookDef = {
  scale: 2.1, frame: "strong", skin: 0xeeeae0, torso: 0xeeeae0, arms: 0xeeeae0, legs: 0xeeeae0,
  face() {},
  build(rig) {
    rig.body.visible = rig.head.visible = false;
    const white = pix(["#eae5da", "#d6cfbf", "#f7f4ec", "#c2baa8"], 7);
    const stain = pix(["#eae5da", "#d6cfbf", "#f7f4ec"], 19, 4);
    const soaked = pix(["#eae5da", "#d6cfbf", "#f7f4ec"], 29, 2, true);
    const gore = pix(["#8a1a1c", "#a53a36", "#62090e", "#c98f84"], 37, 4);
    const blood = plastic(0x7a080e), beak = plastic(0x3b3335), claw = plastic(0x1b1012);
    const eye = glow(0xff1a12), core = glow(0xffb4a0);

    /** tufos de penas cobrindo a frente e os lados de um bloco */
    const shag = (p: O, w: number, h: number, d: number, y: number, m: M, rows: number) => {
      for (let r = 0; r < rows; r++) {
        const top = y + h / 2 - (r * h) / rows;
        for (let i = 0; i < 6; i++) {
          const x = (i / 5 - 0.5) * w + (r % 2) * 0.05;
          slat(p, (h / rows) * 1.6, w / 6, m, [x, top, d / 2 + 0.02 + r * 0.004], x * 0.15, -0.18);
        }
        for (const s of [-1, 1])
          for (let i = 0; i < 4; i++)
            slat(p, (h / rows) * 1.6, d / 4, m, [s * (w / 2 + 0.02), top, (i / 3 - 0.5) * d], 0, 0).rotation.set(0, Math.PI / 2, s * 0.2);
      }
    };

    const beast = G(rig.root);
    const torso = G(beast, 0, 1.7);
    torso.rotation.x = 0.25;
    B(torso, 1.05, 1.15, 0.85, white);
    B(torso, 0.8, 0.45, 0.65, white, 0, -0.68, -0.08);
    shag(torso, 1.05, 1.15, 0.85, 0, stain, 4);
    B(torso, 0.6, 0.3, 0.03, blood, 0.08, 0.02, 0.5);
    const drops = [-0.24, 0.02, 0.27].map((x) => B(torso, 0.04, 0.14, 0.04, blood, x, -0.3, 0.52));

    // cabeça
    const head = G(beast, 0, 2.55, 0.5);
    B(head, 0.82, 0.7, 0.62, white);
    collar(head, 24, 0.42, 0.5, 0.11, white, [0, -0.16, -0.06], 0.65);
    for (let i = 0; i < 16; i++) // crista eriçada para trás
      slat(head, 0.42 + (i % 3) * 0.12, 0.09, white,
        [((i % 4) - 1.5) * 0.22, 0.32, 0.1 - Math.floor(i / 4) * 0.17], Math.PI + ((i % 4) - 1.5) * 0.35, -0.9);
    for (const s of [-1, 1]) {
      B(head, 0.27, 0.21, 0.03, blood, s * 0.21, 0.02, 0.32);
      B(head, 0.14, 0.12, 0.03, eye, s * 0.2, 0.02, 0.34);
      B(head, 0.05, 0.05, 0.01, core, s * 0.19, 0.025, 0.362);
      B(head, 0.44, 0.13, 0.16, white, s * 0.21, 0.18, 0.34).rotation.z = s * 0.45;
      B(head, 0.14, 0.34, 0.1, white, s * 0.43, 0.42, 0.22).rotation.z = -s * 0.55;
      B(head, 0.025, 0.3, 0.02, blood, s * 0.25, -0.22, 0.33).rotation.z = s * 0.4;
    }
    B(head, 0.05, 0.3, 0.02, blood, 0.07, 0.27, 0.43).rotation.z = -0.35;
    B(head, 0.2, 0.2, 0.2, beak, 0, -0.07, 0.4);
    B(head, 0.13, 0.2, 0.13, beak, 0, -0.22, 0.46).rotation.x = -0.4;
    const jaw = G(head, 0, -0.22, 0.28);
    B(jaw, 0.18, 0.07, 0.24, beak, 0, -0.03, 0.08);
    B(jaw, 0.14, 0.24, 0.04, blood, 0, -0.17, 0.18);

    // asas enormes com pontas encharcadas e garras no "pulso"
    const wings = [-1, 1].map((s) => {
      const move = wing(beast, s, [0.55, 2.18, 0], 1.7, white, white, soaked);
      const talon = G(beast, s * 1.6, 2.2, 0.16);
      return { move, talon, s };
    });

    // cauda
    const tail = G(beast, 0, 1.2, -0.42);
    for (let i = -4; i <= 4; i++) slat(tail, 1.05 - Math.abs(i) * 0.05, 0.14, soaked, [i * 0.07, 0, i * 0.005], i * 0.13, 0.75);

    // pernas: coxa emplumada, joelho, tarso ensanguentado e 4 garras
    const legs = [-1, 1].map((s) => {
      const hip = G(beast, s * 0.38, 1.2, -0.04);
      B(hip, 0.4, 0.58, 0.44, stain, 0, -0.2, 0.1).rotation.x = -0.4;
      shag(G(hip, 0, -0.2, 0.1), 0.4, 0.55, 0.44, 0, stain, 2);
      B(hip, 0.24, 0.6, 0.26, white, 0, -0.68, 0.08).rotation.x = 0.3;
      B(hip, 0.17, 0.34, 0.19, gore, 0, -1.0, 0.0);
      for (const [x, z, a] of [[-0.18, 0.2, -0.45], [0, 0.27, 0], [0.18, 0.2, 0.45], [0, -0.19, Math.PI]] as const) {
        const toe = G(hip, x * 0.5, -1.12, 0);
        toe.rotation.y = a;
        const len = Math.abs(z) + 0.14;
        B(toe, 0.11, 0.11, len, gore, 0, 0, len / 2);
        B(toe, 0.075, 0.11, 0.14, claw, 0, -0.01, len + 0.05).rotation.x = 0.35;
        B(toe, 0.05, 0.08, 0.08, claw, 0, -0.07, len + 0.12).rotation.x = 0.8;
      }
      return hip;
    });

    // garras das asas
    for (const { talon, s } of wings) {
      B(talon, 0.24, 0.2, 0.22, gore);
      B(talon, 0.13, 0.42, 0.13, gore, s * 0.06, -0.26, 0.05).rotation.z = s * 0.2;
      B(talon, 0.09, 0.28, 0.09, claw, s * 0.08, -0.57, 0.1).rotation.x = -0.45;
    }

    const attack = smoother(8);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      const run = Math.min(1, f.speedNow / 5);
      const step = time * 8;
      legs.forEach((l, i) => {
        const phase = step + i * Math.PI;
        l.rotation.x = Math.sin(phase) * 0.45 * run;
        l.position.y = 1.2 + Math.max(0, Math.cos(phase)) * 0.14 * run;
      });
      const breath = Math.sin(time * 2.2);
      torso.scale.set(1 + breath * 0.025, 1 + breath * 0.02, 1 + breath * 0.035);
      torso.rotation.x = 0.25 + atk * 0.3;
      head.position.set(0, 2.55 + breath * 0.035 - atk * 0.3, 0.5 + atk * 0.45);
      head.rotation.z = Math.sin(time * 0.7) * 0.18 * (1 - atk);
      head.rotation.y = Math.sin(time * 31) * 0.05 * atk; // grito
      jaw.rotation.x = 0.1 + atk * 0.75;
      drops.forEach((d, i) => (d.position.y = -0.25 - ((time * 0.6 + i * 0.37) % 1) * 0.55));
      tail.rotation.x = Math.sin(time * 2.2 - 1) * 0.08 - run * 0.2;

      const amp = 0.13 + atk * 0.2;
      const lift = 0.08 + atk * 0.6;
      for (const { move, talon, s } of wings) {
        move(time, 2.4 + atk * 4, amp, lift);
        // a garra acompanha a ponta do osso do braço (ombro + cotovelo)
        const a = lift + Math.sin(time * (2.4 + atk * 4)) * amp;
        const b = a + Math.sin(time * (2.4 + atk * 4) - 0.7) * amp * 0.6;
        talon.position.set(s * (0.55 + 0.94 * (Math.cos(a) + Math.cos(b))), 2.18 + 0.94 * (Math.sin(a) + Math.sin(b)), 0.16);
        talon.rotation.z = s * b;
      }
    };
  },
};