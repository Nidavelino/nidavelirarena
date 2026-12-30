import { plastic, type LookDef } from "../../rig";
import { B, G, hide, legsOf, pix, rope, slat, tether, smoother, type O, type M, type V } from "./kit";

/** Vigia do Campanário: máscara vermelha, sol de penas, correntes com cadeados, foice e gancho. */
export const vigia: LookDef = {
  scale: 1.4, frame: "slender", skin: 0x2b1f1f, torso: 0x2b1f1f, arms: 0x2b1f1f, legs: 0x2b1f1f,
  face() {},
  build(rig) {
    const white = pix(["#e9e4d8", "#d5cebd", "#f6f3ea", "#bcb4a2"], 13);
    const wrap = pix(["#e2dac6", "#c8bda2", "#f0eadb"], 27, 1);
    const redCloth = pix(["#a5161c", "#7e0e14", "#bf2a2c"], 33);
    const red = plastic(0xb51e22), deep = plastic(0x7b0f14), black = plastic(0x140a0a);
    const cord = plastic(0x8d744e), iron = plastic(0x6c7078, { metalness: 0.8 });
    const bone = plastic(0xe4d8bc), steel = plastic(0xb4bac2, { metalness: 0.75 });

    // máscara vermelha com orelhas e olhos em anéis
    hide(rig.head);
    B(rig.head, 0.36, 0.56, 0.4, red, 0, 0.3, 0.02);
    B(rig.head, 0.48, 0.38, 0.38, red, 0, 0.34, 0.02);
    for (const s of [-1, 1]) {
      [[0.16, white], [0.11, red], [0.07, white], [0.03, deep]].forEach(([size, m], i) =>
        B(rig.head, size as number, (size as number) * 1.15, 0.012, m as M, s * 0.115, 0.34, 0.215 + i * 0.008));
      B(rig.head, 0.12, 0.2, 0.08, red, s * 0.2, 0.6, 0.1).rotation.z = -s * 0.45;
      B(rig.head, 0.06, 0.12, 0.06, red, s * 0.26, 0.73, 0.1).rotation.z = -s * 0.6;
    }
    B(rig.head, 0.07, 0.3, 0.06, deep, 0, 0.22, 0.24);

    // sol de penas atrás da máscara (duas camadas)
    const mane = G(rig.head, 0, 0.3, -0.1);
    [[20, 0.62, 0.2, 0], [15, 0.46, 0.16, 0.06]].forEach(([n, len, r, z]) => {
      for (let i = 0; i < n!; i++) {
        const a = (i / n!) * Math.PI * 2;
        slat(mane, len!, 0.14, white, [Math.sin(a) * r!, -Math.cos(a) * r!, z! + (i % 2) * 0.02], a);
      }
    });
    for (let i = -3; i <= 3; i++) slat(rig.body, 1.2 - Math.abs(i) * 0.08, 0.13, white, [i * 0.11, 2.3, -0.32], i * 0.07, 0.1);

    // colar de dentes e cordas cruzadas
    rope(rig.body, [[-0.36, 2.38, 0.2], [0, 2.02, 0.34], [0.36, 2.38, 0.2]], 0.022, cord);
    for (let i = -3; i <= 3; i++) B(rig.body, 0.045, 0.14, 0.04, bone, i * 0.08, 2.03 + i * i * 0.025 - 0.06, 0.34).rotation.z = i * 0.12;
    rope(rig.body, [[-0.42, 2.38, 0.22], [-0.2, 1.8, 0.33], [0.12, 1.55, 0.34], [0.46, 1.75, 0.25]], 0.03, cord);

    // correntes com cadeados, do ombro à cintura
    const chains = [-1, 1].map((s) => {
      const g = G(rig.body, s * 0.45, 2.3, 0.06);
      const link = (x: number, y: number, i: number) =>
        B(g, i % 2 ? 0.03 : 0.08, 0.11, i % 2 ? 0.08 : 0.03, iron, x, y, 0);
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const x = s * (Math.sin(t * Math.PI) * 0.42 - t * 0.12), y = -t * 1.1;
        link(x, y, i);
        if (i % 3 === 2) {
          B(g, 0.16, 0.14, 0.08, redCloth, x + s * 0.08, y - 0.07, 0.03);
          B(g, 0.1, 0.07, 0.03, iron, x + s * 0.08, y + 0.02, 0.03);
          B(g, 0.03, 0.06, 0.01, black, x + s * 0.08, y - 0.07, 0.076);
        }
      }
      return g;
    });

    // cinto, tanga e cabeça-troféu
    B(rig.body, 0.66, 0.18, 0.46, wrap, 0, 1.22);
    for (let i = -1; i <= 1; i++) slat(rig.body, i ? 0.46 : 0.68, 0.13, wrap, [i * 0.1, 1.18, 0.25], i * 0.03);
    const trophy = G(rig.body, 0.45, 1.18, 0.12);
    rope(trophy, [[0, 0, 0], [0.03, -0.2, 0.02], [0, -0.34, 0]], 0.02, cord);
    const skin = pix(["#d8b7a6", "#c59f8f", "#e8cfc0"], 41, 4);
    B(trophy, 0.25, 0.3, 0.25, skin, 0, -0.48);
    B(trophy, 0.29, 0.1, 0.29, black, 0, -0.32, -0.01);
    B(trophy, 0.29, 0.28, 0.07, black, 0, -0.46, -0.13);
    for (const s of [-1, 1]) B(trophy, 0.055, 0.025, 0.01, white, s * 0.06, -0.45, 0.13);
    B(trophy, 0.1, 0.07, 0.01, deep, 0, -0.57, 0.13);
    B(trophy, 0.2, 0.08, 0.2, deep, 0, -0.66);

    // braços: faixas vermelhas e brancas
    for (const s of [-1, 1]) {
      const arm = (s < 0 ? rig.handR : rig.handL).parent!;
      for (let i = 0; i < 5; i++) B(arm, 0.33, 0.085, 0.33, redCloth, 0, -0.56 - i * 0.095).rotation.y = (i % 3) * 0.09 - 0.09;
      B(arm, 0.34, 0.11, 0.34, wrap, 0, -0.34);
    }
    // pernas: coxas enfaixadas, canelas vermelhas, pés com cadeado
    for (const leg of legsOf(rig.body)) {
      for (let i = 0; i < 3; i++) B(leg, 0.34, 0.09, 0.34, wrap, 0, -0.18 - i * 0.1).rotation.y = i * 0.07 - 0.07;
      for (let i = 0; i < 4; i++) B(leg, 0.33, 0.09, 0.33, i === 1 ? wrap : redCloth, 0, -0.68 - i * 0.095);
      const foot: V = [0, -1.07, 0.1];
      B(leg, 0.34, 0.11, 0.44, redCloth, ...foot);
      for (let t = -2; t <= 2; t++) B(leg, 0.05, 0.07, 0.11, black, t * 0.065, -1.09, 0.37);
      B(leg, 0.11, 0.1, 0.07, red, Math.sign(leg.position.x) * 0.23, -0.96);
    }

    // foice de osso cravejada (mão direita)
    B(rig.handR, 0.12, 0.12, 0.6, bone, 0, 0, 0.2);
    B(rig.handR, 0.2, 0.2, 0.18, bone, 0, 0, 0.52);
    for (const s of [-1, 1]) for (const z of [0.46, 0.58]) B(rig.handR, 0.2, 0.035, 0.035, iron, s * 0.14, s * 0.04, z);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.19;
      B(rig.handR, 0.045, 0.17 - i * 0.017, 0.17, steel, 0, -Math.sin(a) * i * 0.09 - 0.04, 0.68 + i * 0.12).rotation.x = a;
    }

    // rolo de corda com gancho (mão esquerda)
    const coil = G(rig.handL, 0, -0.18, 0);
    for (let k = 0; k < 3; k++) {
      const pts: V[] = [];
      for (let i = 0; i <= 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        pts.push([k * 0.035, Math.cos(a) * 0.22, Math.sin(a) * (0.16 + k * 0.02)]);
      }
      rope(coil, pts, 0.022, cord);
    }
    const hook = G(rig.handL, 0, -0.38, 0);
    rope(hook, [[0, 0, 0], [0, -0.42, 0]], 0.022, cord);
    rope(hook, [[0, -0.42, 0], [0, -0.62, 0], [0, -0.68, 0.1], [0, -0.57, 0.15]], 0.04, bone);
    const lasso = tether(rig.body, G(rig.body, -0.4, 2.3, 0.3), coil, cord, 0.04);

    const attack = smoother(10);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      const run = Math.min(1, f.speedNow / 5);
      const sway = 0.04 + run * 0.14 + atk * 0.25;
      chains.forEach((c, i) => (c.rotation.x = Math.sin(time * 3.5 + i * 2) * sway));
      trophy.rotation.z = Math.sin(time * 3) * sway;
      hook.rotation.x = Math.sin(time * 4) * sway * 2 - atk * 1.6;
      mane.scale.setScalar(1 + atk * 0.18 + Math.sin(time * 2) * 0.015); // eriça ao atacar
      rig.head.rotation.z = Math.sin(time * 0.8) * 0.22;
      lasso();
    };
  },
};