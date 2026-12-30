import { plastic, type LookDef } from "../../rig";
import { B, G, collar, hide, legsOf, pix, slat, tether, smoother, type O, type V } from "./kit";

/** Carrasco de Plumas: elmo enferrujado, bocarra, gola cinza, meio corpo esfolado e duas facas. */
export const carrasco: LookDef = {
  scale: 1.15, frame: "slender", skin: 0xd9cdbd, torso: 0xd6cbbb, arms: 0xd6cbbb, legs: 0xcfc2ae,
  face() {},
  build(rig) {
    const skin = pix(["#d9cdbd", "#cbbba9", "#e6ddd0", "#b9a696"], 3, 2);
    const flesh = pix(["#a8393a", "#c25a55", "#7f2226", "#e0b4a4"], 9, 3);
    const rag = pix(["#cdbfa3", "#b8a789", "#ddd2ba"], 17, 4, true);
    const bandage = pix(["#c9b894", "#a9966f", "#ddd0b0"], 23, 1);
    const rust = pix(["#5d5a58", "#7a4a2c", "#8d5a35", "#48464a"], 31);
    const grey = pix(["#8f8e86", "#a9a89e", "#6d6c66"], 37);
    const steel = pix(["#c4c6c8", "#a7abb0", "#dcdde0"], 41, 3);
    const twig = plastic(0x4a382a), dark = plastic(0x170607), tooth = plastic(0xe9e0c8);
    const lip = plastic(0x8e2a2c);

    // cabeça + bocarra
    hide(rig.head);
    B(rig.head, 0.56, 0.44, 0.48, skin, 0, 0.2);
    B(rig.head, 0.44, 0.24, 0.04, lip, 0, 0.14, 0.245);
    B(rig.head, 0.38, 0.17, 0.02, dark, 0, 0.14, 0.27);
    for (let i = -3; i <= 3; i++) {
      const fang = Math.abs(i) === 2 ? 0.1 : 0.065;
      B(rig.head, 0.035, fang, 0.03, tooth, i * 0.053, 0.225 - fang / 2, 0.29);
      B(rig.head, 0.03, fang * 0.7, 0.03, tooth, i * 0.05 + 0.02, 0.055 + fang * 0.35, 0.29);
    }
    // elmo rebitado
    B(rig.head, 0.7, 0.32, 0.62, rust, 0, 0.55);
    B(rig.head, 0.76, 0.09, 0.68, rust, 0, 0.39);
    B(rig.head, 0.58, 0.08, 0.5, rust, 0, 0.74);
    for (const x of [-0.22, 0, 0.22]) {
      B(rig.head, 0.11, 0.34, 0.03, rust, x, 0.56, 0.32);
      for (const y of [0.44, 0.66]) B(rig.head, 0.035, 0.035, 0.03, grey, x, y, 0.345);
    }
    // galhos de arame onde as cordas prendem
    const anchors = [-1, 1].map((s) => {
      const t = G(rig.head, s * 0.36, 0.5);
      t.rotation.z = -s * (s > 0 ? 0.75 : 1.2);
      B(t, 0.04, 0.48, 0.04, twig, 0, 0.22);
      for (const [y, a] of [[0.2, 1], [0.32, -1], [0.42, 0.8]] as const)
        B(t, 0.22, 0.03, 0.03, twig, a * 0.08, y).rotation.z = a * 0.35;
      return G(t, 0, 0.34);
    });

    collar(rig.body, 30, 0.3, 0.52, 0.055, grey, [0, 2.36, 0], 1.15);
    collar(rig.body, 22, 0.3, 0.62, 0.05, grey, [0, 2.32, -0.04], 0.6);

    // tronco: esquerdo (+x) esfolado, costelas dos dois lados
    B(rig.body, 0.3, 1.0, 0.5, flesh, 0.24, 1.74);
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        B(rig.body, 0.32, 0.055, 0.06, s > 0 ? flesh : skin, s * 0.2, 1.72 + i * 0.12, 0.27).rotation.z = s * 0.2;
    B(rig.body, 0.04, 0.05, 0.02, dark, 0, 1.45, 0.26);

    // cinto e saia em tiras rasgadas
    B(rig.body, 0.84, 0.13, 0.58, rag, 0, 1.24);
    for (let i = -3; i <= 3; i++) {
      slat(rig.body, 0.82 + ((i * 5 + 15) % 4) * 0.07, 0.16, rag, [i * 0.115, 1.22, 0.29 - Math.abs(i) * 0.008], i * 0.03, -0.05);
      slat(rig.body, 0.86, 0.16, rag, [i * 0.115, 1.22, -0.28], i * 0.03, 0.05);
    }
    for (const s of [-1, 1]) slat(rig.body, 0.95, 0.3, rag, [s * 0.42, 1.22, 0], s * 0.08).rotation.y = Math.PI / 2;

    // braços, facas serrilhadas
    const wrists: O[] = [];
    for (const s of [-1, 1]) {
      const hand = s < 0 ? rig.handR : rig.handL;
      const arm = hand.parent!;
      if (s > 0) for (let i = 0; i < 4; i++) B(arm, 0.34, 0.2, 0.34, flesh, 0, -0.14 - i * 0.21);
      else for (let i = 0; i < 4; i++) B(arm, 0.35, 0.07, 0.35, bandage, 0, -0.56 - i * 0.085).rotation.y = i * 0.07;
      B(hand, 0.28, 0.22, 0.26, s > 0 ? flesh : skin);
      B(hand, 0.08, 0.09, 0.3, twig, 0, 0, 0.1);
      B(hand, 0.07, 0.3, 0.07, rust, 0, 0, 0.27);
      B(hand, 0.04, 0.2, 0.68, steel, 0, 0.01, 0.64);
      B(hand, 0.035, 0.11, 0.16, steel, 0, 0.05, 1.05);
      for (let i = 0; i < 5; i++) B(hand, 0.04, 0.05, 0.04, steel, 0, -0.11, 0.42 + i * 0.09);
      wrists.push(G(hand, 0, 0, -0.06));
    }

    // pernas: esquerda enfaixada, direita ensanguentada
    for (const leg of legsOf(rig.body)) {
      const wrapped = leg.position.x > 0;
      if (wrapped) for (let i = 0; i < 6; i++) B(leg, 0.37, 0.08, 0.37, bandage, 0, -0.56 - i * 0.085).rotation.y = (i % 3) * 0.08 - 0.08;
      else B(leg, 0.34, 0.55, 0.34, flesh, 0, -0.78);
      const foot: V = [0, -1.06, 0.1];
      B(leg, 0.36, 0.13, 0.42, wrapped ? bandage : flesh, ...foot);
      for (let t = -2; t <= 2; t++) B(leg, 0.055, 0.08, 0.14, flesh, t * 0.07, -1.085, 0.36);
    }

    const ropes = anchors.map((a, i) => tether(rig.body, a, wrists[i]!, twig, 0.025));
    const attack = smoother(12);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      // cabeça treme como marionete; treme mais atacando
      rig.head.rotation.z = Math.sin(time * 1.6) * 0.1 + Math.sin(time * 37) * 0.04 * atk;
      rig.head.rotation.x = -0.18 * atk;
      ropes.forEach((update) => update());
    };
  },
};