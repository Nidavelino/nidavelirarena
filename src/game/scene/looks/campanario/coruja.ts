import { plastic, type LookDef } from "../../rig";
import { B, G, pix, slat, smoother, wing } from "./kit";

const SANGUE = 0; // aumente (ex.: 3) para manchar de sangue

/** Coruja Carniceira: branca, tufos altos, sobrancelhas, olhos vermelhos e asas largas. */
export const coruja: LookDef = {
  scale: 1, frame: "balanced", skin: 0xeeeae0, torso: 0xeeeae0, arms: 0xeeeae0, legs: 0xeeeae0,
  face() {},
  build(rig) {
    rig.body.visible = rig.head.visible = false;
    const white = pix(["#eeeae0", "#dcd7ca", "#f8f6f0", "#c9c3b4"], 5, SANGUE);
    const shade = pix(["#d3cdbf", "#bdb6a6", "#e4dfd3"], 13, SANGUE);
    const eye = plastic(0x9c1712, { emissive: 0x5a0500 });
    const black = plastic(0x17161a), pink = plastic(0xd9a39c), claw = plastic(0x3a2026);

    const bird = G(rig.root, 0, 0.8);
    const body = G(bird);
    body.rotation.x = 0.45;
    B(body, 0.6, 0.5, 0.55, white, 0, 0.08, 0.06);
    B(body, 0.5, 0.42, 0.45, white, 0, -0.26, -0.04);
    B(body, 0.54, 0.34, 0.1, shade, 0, 0.08, 0.34);
    B(body, 0.4, 0.14, 0.08, shade, 0, -0.14, 0.27);

    const head = G(bird, 0, 0.55, 0.24);
    B(head, 0.56, 0.52, 0.46, white);
    B(head, 0.5, 0.14, 0.05, shade, 0, -0.19, 0.23);
    for (const s of [-1, 1]) {
      B(head, 0.16, 0.11, 0.02, pink, s * 0.14, 0.03, 0.235);
      B(head, 0.11, 0.09, 0.02, eye, s * 0.135, 0.035, 0.248);
      B(head, 0.035, 0.035, 0.01, black, s * 0.13, 0.035, 0.262);
      // sobrancelha que sobe e vira tufo
      B(head, 0.27, 0.065, 0.07, white, s * 0.13, 0.14, 0.25).rotation.z = s * 0.55;
      B(head, 0.09, 0.3, 0.08, white, s * 0.25, 0.33, 0.18).rotation.z = -s * 0.3;
      B(head, 0.06, 0.18, 0.06, white, s * 0.31, 0.5, 0.17).rotation.z = -s * 0.55;
    }
    B(head, 0.11, 0.17, 0.11, black, 0, -0.04, 0.27);
    B(head, 0.07, 0.09, 0.07, black, 0, -0.15, 0.27).rotation.x = -0.35;

    const wings = [-1, 1].map((s) => wing(bird, s, [0.3, 0.16, 0], 1.05, white, white, shade));

    const tail = G(body, 0, -0.42, -0.2);
    for (let i = -3; i <= 3; i++) slat(tail, 0.62 - Math.abs(i) * 0.04, 0.12, shade, [i * 0.05, 0, i * 0.004], i * 0.2, 0.55);

    const feet = [-1, 1].map((s) => {
      const leg = G(bird, s * 0.16, -0.3, 0.04);
      B(leg, 0.2, 0.24, 0.22, shade, 0, -0.04);
      B(leg, 0.09, 0.2, 0.09, white, 0, -0.22, 0.02);
      for (const t of [-1, 0, 1]) {
        B(leg, 0.05, 0.06, 0.18, white, t * 0.07, -0.33, 0.09).rotation.y = t * 0.3;
        B(leg, 0.04, 0.09, 0.05, claw, t * 0.095, -0.37, 0.18);
      }
      return leg;
    });

    const attack = smoother(9);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      const run = Math.min(1, f.speedNow / 5);
      bird.position.y = 0.8 + Math.sin(time * 7 - 1.2) * 0.1 - atk * 0.3;
      bird.rotation.x = run * 0.25 + atk * 0.35;
      head.rotation.x = -bird.rotation.x * 0.7; // coruja mantém o olhar firme
      head.rotation.z = Math.sin(time * 1.4) * 0.2 * (1 - atk);
      wings.forEach((w) => w(time, 7 + run * 3, 0.45, 0.08 + atk * 0.5));
      feet.forEach((l) => (l.rotation.x = 0.35 - atk * 1.4));
      tail.rotation.x = Math.sin(time * 7 - 2) * 0.1;
    };
  },
};