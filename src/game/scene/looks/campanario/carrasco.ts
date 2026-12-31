import * as THREE from "three";
import { plastic, type LookDef } from "../../rig";
import { B, G, collar, legsOf, pix, slat, tether, smoother, type O, type M, type V } from "./kit";

/** -1 ou 1: lado esfolado. 1 = direita de quem olha (igual à imagem). */
const LADO: 1 | -1 = 1;
/* false = só a venda, sem o elmo de ferro. */
const ELMO = true;

const paint = (draw: (c: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 32;
  const ctx = cv.getContext("2d");
  if (!ctx) return plastic(0x8a7770);
  draw(ctx);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  return plastic(0xffffff, { map });
};

/** Fibras musculares verticais, com tendões claros. */
const muscleTex = () =>
  paint((c) => {
    const tones = ["#6e1519", "#96262a", "#b23c3b", "#c9615a", "#7f1c20", "#e3b9a8"];
    for (let x = 0; x < 32; x += 2)
      for (let y = 0; y < 32; y += 2) {
        const wave = Math.round(Math.sin(y / 6 + x / 9) * 2);
        c.fillStyle = tones[Math.abs((x / 2 + wave) * 5 + (y > 24 ? 1 : 0)) % tones.length]!;
        c.fillRect(x, y, 2, 2);
      }
  });

/** Pena de coruja: branca com listras marrom-acinzentadas. */
const barredTex = (base: string, bar: string) =>
  paint((c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 32, 32);
    c.fillStyle = bar;
    for (let y = 3; y < 32; y += 7)
      for (let x = 0; x < 32; x += 2) c.fillRect(x, y + Math.floor(Math.abs((x % 16) - 8) / 3) * 2, 2, 2);
    c.fillStyle = "#f8f5ec";
    c.fillRect(15, 0, 2, 32); // haste
  });

/** Esconde as malhas padrão do rig, mantendo os grupos que são animados. */
const strip = (o: O) =>
  o.children.forEach((c) => {
    if (c instanceof THREE.Mesh) c.visible = false;
  });

const fang = (p: O, h: number, m: M, x: number, y: number, z: number, down: boolean) => {
  const t = new THREE.Mesh(new THREE.ConeGeometry(0.022, h, 4), m);
  t.position.set(x, y + (down ? -h / 2 : h / 2), z);
  if (down) t.rotation.x = Math.PI;
  p.add(t);
};

export const carrasco: LookDef = {
  scale: 1.18,
  frame: "slender",
  skin: 0xd9cdbd,
  torso: 0xd9cdbd,
  arms: 0xd9cdbd,
  legs: 0xd9cdbd,
  face() {},
  build(rig) {
    const skin = pix(["#ddd2c4", "#cdbdad", "#eae3d8", "#b7a295", "#d2b8ae"], 3, 2);
    const gory = pix(["#ddd2c4", "#cdbdad", "#eae3d8", "#b7a295"], 8, 6, true);
    const flesh = muscleTex();
    const rag = pix(["#d0c2a4", "#b9a988", "#e0d5bd", "#a8987a"], 17, 2);
    const soaked = pix(["#d0c2a4", "#b9a988", "#e0d5bd"], 21, 4, true);
    const wraps = pix(["#c9b894", "#a9966f", "#ddd0b0"], 23, 1);
    const rust = pix(["#5d5a58", "#7a4a2c", "#94603a", "#48464a", "#6b5142"], 31);
    const steel = pix(["#c4c6c8", "#a7abb0", "#dcdde0", "#8d9196"], 41, 3);
    const spikeA = pix(["#8f8e86", "#a9a89e", "#6d6c66"], 37);
    const spikeB = pix(["#b9b7ad", "#d3d1c6", "#96948a"], 39, 1);
    const owlA = barredTex("#e8e4d8", "#8a7d6b");
    const owlB = barredTex("#c9c3b3", "#5f5446");
    const twig = plastic(0x4a382a),
      dark = plastic(0x140405),
      tooth = plastic(0xece3ca);
    const gum = plastic(0x8e2a2c),
      blood = plastic(0x7a070d),
      wet = plastic(0x9d1219, { roughness: 0.2 });

    strip(rig.body);
    strip(rig.head);

    // ---------- CABEÇA: sorriso macabro + venda ----------
    const head = G(rig.head);
    B(head, 0.5, 0.33, 0.46, skin, 0, 0.365);
    B(head, 0.46, 0.2, 0.36, dark, 0, 0.11, -0.01); // interior da boca
    B(head, 0.4, 0.035, 0.05, gum, 0, 0.205, 0.23);
    for (let i = -4; i <= 4; i++)
      fang(head, Math.abs(i) === 2 ? 0.11 : 0.06 + (i & 1) * 0.015, tooth, i * 0.044, 0.195, 0.25, true);
    for (const s of [-1, 1]) {
      // cantos do sorriso subindo pelas bochechas
      B(head, 0.07, 0.19, 0.44, skin, s * 0.245, 0.12, -0.02);
      for (let k = 0; k < 3; k++) B(head, 0.045, 0.05, 0.03, gum, s * (0.19 + k * 0.03), 0.17 + k * 0.035, 0.235);
      B(head, 0.015, 0.11, 0.01, blood, s * 0.15, 0.22, 0.237);
    }
    const jaw = G(head, 0, 0.12, -0.05);
    B(jaw, 0.5, 0.09, 0.48, skin, 0, -0.15, 0.06);
    B(jaw, 0.42, 0.035, 0.05, gum, 0, -0.095, 0.285);
    B(jaw, 0.24, 0.025, 0.26, gum, 0, -0.095, 0.12); // língua
    for (let i = -4; i <= 4; i++)
      fang(jaw, Math.abs(i) === 3 ? 0.095 : 0.045 + (i & 1) * 0.015, tooth, i * 0.045, -0.09, 0.305, false);
    for (const [x, h] of [
      [-0.14, 0.09],
      [-0.03, 0.14],
      [0.09, 0.07],
      [0.17, 0.11],
    ] as const)
      B(jaw, 0.025, h, 0.012, blood, x, -0.11 - h / 2, 0.306);

    // venda: tecido enrolado, com nó, pontas soltas e manchas nos olhos
    B(head, 0.54, 0.075, 0.5, wraps, 0, 0.385).rotation.z = 0.05;
    B(head, 0.535, 0.07, 0.495, soaked, 0, 0.33).rotation.z = -0.04;
    for (const s of [-1, 1]) {
      B(head, 0.09, 0.055, 0.008, blood, s * 0.11, 0.345, 0.253);
      B(head, 0.022, 0.09, 0.008, wet, s * 0.12, 0.28, 0.254);
    }
    B(head, 0.13, 0.11, 0.08, wraps, 0, 0.35, -0.27);
    const ties = [-1, 1].map((s) => {
      const t = G(head, s * 0.04, 0.34, -0.3);
      slat(t, 0.46, 0.08, rag, [0, 0, 0], s * 0.3, 0.3);
      return t;
    });

    // elmo rebitado + galhos de arame
    const anchors = [-1, 1].map((s) => {
      const t = G(head, s * 0.34, 0.54);
      t.rotation.z = -s * (s === LADO ? 0.7 : 1.25);
      B(t, 0.04, 0.5, 0.04, twig, 0, 0.23);
      for (const [y, a, l] of [
        [0.14, 1, 0.2],
        [0.26, -1, 0.26],
        [0.38, 1, 0.22],
        [0.46, -1, 0.14],
      ] as const) {
        B(t, l, 0.03, 0.03, twig, a * l * 0.4, y).rotation.z = a * 0.4;
        B(t, 0.03, 0.08, 0.03, twig, a * l * 0.82, y + 0.08);
      }
      return G(t, 0, 0.34);
    });
    if (ELMO) {
      B(head, 0.68, 0.08, 0.64, rust, 0, 0.46);
      B(head, 0.62, 0.24, 0.58, rust, 0, 0.61);
      B(head, 0.5, 0.07, 0.48, rust, 0, 0.755);
      B(head, 0.14, 0.06, 0.52, rust, 0, 0.81);
      for (const x of [-0.24, 0, 0.24]) {
        B(head, 0.13, 0.27, 0.025, rust, x, 0.62, 0.3);
        for (const dx of [-0.035, 0.035])
          for (const y of [0.52, 0.71]) B(head, 0.03, 0.03, 0.02, spikeA, x + dx, y, 0.32);
      }
      for (const s of [-1, 1]) {
        B(head, 0.07, 0.2, 0.34, rust, s * 0.33, 0.35, -0.06).rotation.z = s * 0.2;
        for (const x of [0.12, 0.28]) B(head, 0.03, 0.03, 0.02, spikeA, s * x, 0.46, 0.33);
      }
    }
    B(rig.body, 0.2, 0.2, 0.2, skin, 0, 2.43); // pescoço

    // ---------- TRONCO: metade pele, metade músculo ----------
    const slices: [number, number, number, number][] = [
      // y, altura, largura, profundidade
      [2.26, 0.2, 0.66, 0.4],
      [2.05, 0.24, 0.64, 0.42],
      [1.82, 0.24, 0.58, 0.4],
      [1.6, 0.22, 0.44, 0.32],
      [1.42, 0.16, 0.4, 0.3],
      [1.27, 0.16, 0.46, 0.34],
    ];
    slices.forEach(([y, h, w, d], i) => {
      for (const s of [-1, 1]) B(rig.body, w / 2, h, d, s === LADO ? flesh : i > 2 ? gory : skin, (s * w) / 4, y);
      B(rig.body, 0.05 + (i % 3) * 0.03, h * 0.7, 0.012, flesh, LADO * -0.02, y, d / 2 + 0.004); // borda rasgada
    });
    for (let r = 0; r < 4; r++)
      for (const s of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const rib = B(
            rig.body,
            0.11,
            0.042,
            0.05,
            s === LADO ? flesh : skin,
            s * (0.07 + k * 0.095),
            2.08 - r * 0.115 - k * k * 0.014,
            0.225 - k * 0.012,
          );
          rib.rotation.z = -s * k * 0.2;
        }
    B(rig.body, 0.03, 0.5, 0.02, dark, 0, 1.91, 0.215); // esterno
    B(rig.body, 0.045, 0.055, 0.02, dark, 0, 1.45, 0.155); // umbigo
    for (let i = 0; i < 3; i++) B(rig.body, 0.02, 0.13 + i * 0.05, 0.012, wet, LADO * (0.05 + i * 0.07), 1.52, 0.175);

    // ---------- GOLA E CAPA DE PENAS DE CORUJA ----------
    collar(rig.body, 34, 0.26, 0.5, 0.05, spikeB, [0, 2.42, 0], 1.3);
    collar(rig.body, 30, 0.3, 0.56, 0.055, spikeA, [0, 2.36, 0], 0.95);
    collar(rig.body, 22, 0.31, 0.4, 0.09, owlA, [0, 2.38, 0], 0.8);
    const cape = [0, 1, 2, 3].map((row) => {
      const g = G(rig.body, 0, 2.3 - row * 0.3, -0.25 - row * 0.012);
      const n = 7 + row;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1) - 0.5; // -0.5 .. 0.5
        const len = 0.55 + (row === 3 ? 0.18 : 0) + (i % 2) * 0.09;
        const f = slat(
          g,
          len,
          0.16,
          (row + i) % 3 ? owlA : owlB,
          [u * (0.72 + row * 0.14), Math.abs(u) * -0.08, Math.abs(u) * 0.12 - (i % 2) * 0.012],
          u * 0.45,
          0.06,
        );
        f.rotation.y = -u * 0.7; // abraça as costas
      }
      return g;
    });

    // ---------- BRAÇOS, MÃOS E AS DUAS FACAS ----------
    const wrists: O[] = [];
    const drips: O[] = [];
    for (const s of [-1, 1] as const) {
      const hand = s < 0 ? rig.handR : rig.handL;
      const arm = hand.parent!;
      strip(arm);
      strip(hand);
      const raw = s === LADO;
      const len = Math.abs(hand.position.y) || 0.95;
      for (let i = 0; i < 8; i++) {
        const t = i / 8;
        const w = 0.23 - t * 0.07 + (i === 1 || i === 5 ? 0.025 : 0);
        B(arm, w, len / 8 + 0.01, w, raw ? flesh : i > 4 ? gory : skin, 0, -len * (t + 1 / 16));
      }
      if (raw)
        for (let i = 0; i < 12; i++) {
          // feixes de músculo em relevo
          const a = (i % 6) * 1.05 + (i > 5 ? 0.5 : 0);
          const r = i > 5 ? 0.085 : 0.11;
          const fiber = B(
            arm,
            0.045,
            len * 0.4,
            0.045,
            i % 4 === 3 ? tooth : flesh,
            Math.sin(a) * r,
            -len * (i > 5 ? 0.73 : 0.27),
            Math.cos(a) * r,
          );
          fiber.rotation.set(Math.cos(a) * 0.08, 0.3, -Math.sin(a) * 0.08);
        }
      else
        for (let i = 0; i < 6; i++)
          B(arm, 0.21, 0.04, 0.21, wraps, 0, -len * 0.66 - i * 0.043).rotation.y = (i % 3) * 0.12 - 0.12;

      const flank = raw ? flesh : gory;
      B(hand, 0.17, 0.16, 0.17, flank);
      for (let i = 0; i < 4; i++) {
        // dedos fechados no cabo
        const z = -0.075 + i * 0.05;
        B(hand, 0.17, 0.042, 0.042, flank, 0, -0.095, z);
        B(hand, 0.042, 0.13, 0.042, flank, s * 0.085, -0.035, z);
        B(hand, 0.075, 0.038, 0.042, gum, s * 0.04, 0.045, z);
      }
      B(hand, 0.055, 0.06, 0.12, flank, -s * 0.085, 0.04, 0.07);

      const knife = G(hand);
      B(knife, 0.075, 0.085, 0.34, twig, 0, 0, -0.02);
      for (let i = 0; i < 4; i++) B(knife, 0.09, 0.1, 0.022, dark, 0, 0, -0.13 + i * 0.075);
      for (const [y, h, z, d] of [
        [0.065, 0.03, -0.25, 0.13],
        [-0.065, 0.03, -0.25, 0.13],
        [0, 0.16, -0.305, 0.03],
        [0, 0.16, -0.2, 0.03],
      ] as const)
        B(knife, 0.05, h, d, rust, 0, y, z); // argola do pomo
      B(knife, 0.09, 0.32, 0.055, rust, 0, 0, 0.18);
      B(knife, 0.038, 0.19, 0.66, steel, 0, 0, 0.54);
      B(knife, 0.036, 0.15, 0.13, steel, 0, -0.02, 0.93);
      B(knife, 0.034, 0.09, 0.1, steel, 0, -0.05, 1.04);
      B(knife, 0.032, 0.04, 0.07, steel, 0, -0.07, 1.12);
      for (let i = 0; i < 6; i++) B(knife, 0.036, 0.05, 0.04, steel, 0, 0.115, 0.28 + i * 0.065); // serrilha
      B(knife, 0.044, 0.018, 0.4, dark, 0, 0.035, 0.42);
      for (const [y, z, h, d] of [
        [0.02, 0.74, 0.05, 0.22],
        [-0.04, 0.9, 0.04, 0.18],
        [-0.07, 0.6, 0.03, 0.3],
        [0.05, 0.62, 0.1, 0.03],
      ] as const)
        B(knife, 0.043, h, d, blood, 0, y, z);
      drips.push(B(knife, 0.028, 0.07, 0.028, wet, 0, -0.14, 0.82));
      wrists.push(G(hand, 0, 0.09, -0.07));
    }

    // ---------- CINTO E SAIA ----------
    for (const [y, h, w] of [
      [1.23, 0.075, 0.6],
      [1.165, 0.06, 0.62],
    ] as const)
      B(rig.body, w, h, 0.46, rag, 0, y);
    B(rig.body, 0.63, 0.022, 0.47, twig, 0, 1.2);
    const flaps = [-1, 1].map((s) => {
      const g = G(rig.body, s * 0.15, 1.16, 0.22);
      for (let i = 0; i < 4; i++)
        slat(
          g,
          0.72 + ((i * 3 + s + 4) % 4) * 0.08,
          0.09,
          i % 2 ? rag : soaked,
          [(i - 1.5) * 0.078, 0, (i % 2) * 0.015],
          (i - 1.5) * 0.04 + s * 0.02,
        );
      return g;
    });
    for (let i = -4; i <= 4; i++)
      slat(rig.body, 0.82 + (i & 1) * 0.1, 0.09, i % 3 ? rag : soaked, [i * 0.07, 1.16, -0.225], i * 0.035, 0.04);
    for (const s of [-1, 1])
      for (let i = -1; i <= 1; i++)
        slat(rig.body, 0.76 + i * 0.09, 0.15, soaked, [s * 0.31, 1.16, i * 0.13], s * 0.09).rotation.y = Math.PI / 2;
    for (let i = 0; i < 4; i++)
      // dobras em V na frente
      for (const s of [-1, 1])
        B(rig.body, 0.16, 0.03, 0.02, rag, s * 0.07, 1.04 - i * 0.12, 0.265).rotation.z = s * 0.5;

    // ---------- PERNAS E PÉS ----------
    for (const leg of legsOf(rig.body)) {
      strip(leg);
      const wrapped = Math.sign(leg.position.x) === LADO;
      for (let i = 0; i < 8; i++) {
        const w = i === 4 ? 0.23 : 0.2 - i * 0.008; // joelho marcado
        B(leg, w, 0.14, w, i > 3 ? gory : skin, 0, -0.07 - i * 0.132);
      }
      if (wrapped)
        for (let i = 0; i < 10; i++)
          B(leg, 0.215, 0.047, 0.215, wraps, 0, -0.57 - i * 0.048).rotation.set(
            0,
            (i % 3) * 0.1 - 0.1,
            (i % 2) * 0.07 - 0.035,
          );
      else
        for (const [x, y, h] of [
          [-0.05, -0.6, 0.4],
          [0.04, -0.85, 0.3],
        ] as const)
          B(leg, 0.04, h, 0.02, wet, x, y, 0.095);
      const foot: V = [0, -1.07, 0.07];
      B(leg, 0.24, 0.1, 0.32, wrapped ? wraps : gory, ...foot);
      for (let t = -2; t <= 2; t++)
        B(leg, 0.04, 0.06, 0.11 - Math.abs(t) * 0.012, wrapped ? skin : flesh, t * 0.047, -1.09, 0.27);
    }

    const wires = anchors.map((a, i) => tether(rig.body, a, wrists[i]!, twig, 0.022));
    const attack = smoother(12);
    return (f, time) => {
      rig.root.visible = !f.dead;
      const atk = attack(f.busy > 0 ? 1 : 0, time);
      const run = Math.min(1, f.speedNow / 5);
      // risada: a mandíbula treme parada e escancara no ataque
      jaw.rotation.x = 0.05 + Math.max(0, Math.sin(time * 9)) * 0.05 + atk * 0.4;
      head.rotation.z = Math.sin(time * 1.5) * 0.12 + Math.sin(time * 37) * 0.05 * atk;
      head.rotation.x = -0.18 * atk;
      ties.forEach((t, i) => (t.rotation.x = run * 0.7 + Math.sin(time * 5 + i * 2) * 0.15));
      cape.forEach((row, i) => {
        row.rotation.x = run * (0.12 + i * 0.13) + atk * i * 0.07 + Math.sin(time * (2.4 + run * 5) - i * 0.8) * 0.05;
      });
      flaps.forEach((g, i) => (g.rotation.x = -Math.abs(Math.sin(time * 9 + i * Math.PI)) * 0.35 * run));
      drips.forEach((d, i) => (d.position.y = -0.12 - ((time * 0.8 + i * 0.5) % 1) * 0.35));
      wires.forEach((update) => update());
    };
  },
};
