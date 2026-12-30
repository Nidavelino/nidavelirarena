import { plastic, type LookDef } from "../../rig";
import { B, G, collar, hide, legsOf, pix, slat, rope, smoother, type O, type V } from "./kit";

/** Cultista: máscara de coruja com galhada, gola de penas, torso costurado e cajado de espinhos. */
export const cultista: LookDef = {
  scale: 0.95, frame: "slender", skin: 0xe8dfcb, torso: 0xe8dfcb, arms: 0xe8dfcb, legs: 0xe8dfcb,
  face() {},
  build(rig) {
    const flesh = pix(["#e8dfcb", "#d8ccb4", "#f2ebda"], 7, 4);
    const cloth = pix(["#e3d8bd", "#cfc2a4", "#efe6d0"], 19, 1);
    const plume = pix(["#d9d6cc", "#bdb9ae", "#f0ede4", "#a19d93"], 29);
    const bone = pix(["#e6dcc2", "#c9bd9e"], 43, 2);
    const blood = plastic(0x93141c), ink = plastic(0x2a2422), red = plastic(0xb81f2a);

    // máscara oval
    hide(rig.head);
    B(rig.head, 0.4, 0.56, 0.44, bone, 0, 0.32);
    B(rig.head, 0.52, 0.4, 0.4, bone, 0, 0.34);
    for (const s of [-1, 1]) {
      const e = G(rig.head, s * 0.12, 0.34 - s * 0.02, 0.23);
      e.rotation.z = s * 0.28;
      B(e, 0.17, 0.13, 0.01, ink);
      B(e, 0.14, 0.1, 0.01, bone, 0, 0, 0.008);
      B(e, 0.08, 0.08, 0.01, red, 0, 0, 0.016);
      B(e, 0.03, 0.03, 0.01, ink, 0, 0, 0.024);
      // galhada
      const antler = G(rig.head, s * 0.22, 0.52);
      antler.rotation.z = -s * 0.75;
      B(antler, 0.08, 0.5, 0.08, bone, 0, 0.24);
      B(antler, 0.055, 0.34, 0.055, bone, -s * 0.05, 0.61).rotation.z = s * 0.28;
      for (const [y, len, a] of [[0.22, 0.22, 1], [0.42, 0.26, -0.9], [0.62, 0.16, 0.9]] as const)
        B(antler, 0.045, len, 0.045, bone, s * a * len * 0.32, y + len * 0.3).rotation.z = -s * a * 0.85;
    }
    B(rig.head, 0.03, 0.2, 0.02, blood, 0, 0.12, 0.235);

    // gola em escamas
    collar(rig.body, 24, 0.3, 0.3, 0.1, plume, [0, 2.38, 0], 0.95);
    collar(rig.body, 26, 0.36, 0.34, 0.1, plume, [0, 2.24, 0], 0.55);
    collar(rig.body, 22, 0.38, 0.3, 0.1, plume, [0, 2.07, -0.04], 0.25);

    // costura no peito
    B(rig.body, 0.025, 0.66, 0.02, ink, 0, 1.6, 0.27);
    for (let i = 0; i < 6; i++) B(rig.body, 0.14, 0.02, 0.025, ink, 0, 1.35 + i * 0.11, 0.275);
    for (const x of [-0.26, -0.07, 0.11, 0.29]) B(rig.body, 0.03, 0.2 + Math.abs(x), 0.02, blood, x, 1.62, 0.262);

    // saia longa e faixa
    B(rig.body, 0.8, 0.1, 0.56, plume, 0, 1.27);
    B(rig.body, 0.84, 0.05, 0.6, cloth, 0, 1.18);
    const skirt = G(rig.body, 0, 1.2);
    B(skirt, 0.82, 0.4, 0.58, cloth, 0, -0.2);
    B(skirt, 0.9, 0.42, 0.64, cloth, 0, -0.58);

    // adaga de osso e amuletos na cintura
    const dagger = G(rig.body, 0.5, 1.22, 0.1);
    dagger.rotation.z = -0.35;
    B(dagger, 0.09, 0.26, 0.09, bone, 0, 0.12);
    B(dagger, 0.16, 0.05, 0.12, ink, 0, -0.02);
    B(dagger, 0.07, 0.42, 0.04, bone, 0, -0.25);
    B(dagger, 0.075, 0.18, 0.045, blood, 0, -0.38);
    const charms = [0.24, 0.36].map((x, i) => {
      const g = G(rig.body, x, 1.18, 0.33);
      B(g, 0.02, 0.3 + i * 0.14, 0.02, ink, 0, -0.17 - i * 0.07);
      B(g, 0.09, 0.09, 0.04, bone, 0, -0.34 - i * 0.14);
      B(g, 0.03, 0.16, 0.03, bone, 0, -0.45 - i * 0.14);
      return g;
    });

    // cajado com coroa de espinhos
    const staff = G(rig.handR);
    staff.rotation.x = -0.45;
    B(staff, 0.075, 0.075, 2.1, bone, 0, 0, 0.45);
    for (const z of [-0.3, 0.05, 1.2]) B(staff, 0.11, 0.11, 0.09, ink, 0, 0, z);
    const ring = G(staff, 0, 0, 1.85);
    for (let i = 1; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2; // i = 0 fica aberto, onde entra o cabo
      const seg = G(ring, Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36);
      seg.rotation.y = -a;
      B(seg, 0.2, 0.065, 0.065, bone);
      B(seg, 0.035, 0.035, 0.15, i % 2 ? blood : bone, 0, 0, i % 3 ? 0.09 : -0.09);
    }
    B(staff, 0.06, 0.06, 0.2, blood, 0, 0, 1.52);

    // mão decepada pendurada no pulso
    const trophy = G(rig.handL, 0, -0.05, 0);
    rope(trophy, [[0, 0, 0], [0.04, -0.18, 0], [0, -0.34, 0]], 0.012, ink);
    B(trophy, 0.18, 0.24, 0.09, flesh, 0, -0.45);
    B(trophy, 0.19, 0.05, 0.1, blood, 0, -0.34);
    for (let i = 0; i < 4; i++) B(trophy, 0.035, 0.17 - Math.abs(i - 1.5) * 0.025, 0.04, flesh, -0.066 + i * 0.044, -0.64);
    B(trophy, 0.04, 0.12, 0.05, flesh, 0.12, -0.5).rotation.z = 0.5;

    for (const s of [-1, 1]) {
      const hand: O = s < 0 ? rig.handR : rig.handL;
      const arm = hand.parent!;
      for (let i = 0; i < 3; i++) slat(arm, 0.2 + i * 0.05, 0.03, blood, [s * (0.02 + i * 0.05), -0.2 - i * 0.22, 0.175]);
    }
    for (const leg of legsOf(rig.body)) {
      const foot: V = [0, -1.06, 0.12];
      B(leg, 0.3, 0.12, 0.48, flesh, ...foot);
      B(leg, 0.04, 0.3, 0.02, blood, 0.05, -0.82, 0.19);
      for (let t = -2; t <= 2; t++) B(leg, 0.05, 0.07, 0.09, flesh, t * 0.058, -1.085, 0.4);
    }

    const attack = smoother(10);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      const run = Math.min(1, f.speedNow / 5);
      rig.head.rotation.z = 0.2 + Math.sin(time * 0.9) * 0.16; // cabeça inclinada, curiosa
      staff.rotation.x = -0.45 + atk * 0.75;
      ring.rotation.z = Math.sin(time * 12) * 0.25 * atk;
      skirt.rotation.x = Math.sin(time * 9) * 0.05 * run;
      trophy.rotation.z = Math.sin(time * 3.2) * (0.15 + run * 0.35);
      charms.forEach((c, i) => (c.rotation.z = Math.sin(time * 4 + i) * (0.08 + run * 0.25)));
    };
  },
};