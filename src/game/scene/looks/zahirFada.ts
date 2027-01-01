import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { glow } from "./helpers";
import { zahirLook } from "./zahir";

const CRIMSON = 0xdc143c;
const SKIN = 0xd9a273;
const PINK_MAIN = 0xf472b6;
const PINK_LIGHT = 0xfbcfe8;
const PINK_HOT = 0xec4899;
const PINK_WHITE = 0xfff1f5;
const GOLD = 0xfde047;

/** Zahir — Fada Bailarina. Visual lendário independente do Zahir padrão. */
export const zahirFadaLook: LookDef = {
  frame: "strong",
  scale: 0.92,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: 0xffd6e7,

  face(ctx, s) {
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#111111";
    ctx.fillRect(s * 0.08, s * 0.36, s * 0.35, s * 0.2);
    ctx.fillRect(s * 0.57, s * 0.36, s * 0.35, s * 0.2);
    ctx.fillRect(s * 0.41, s * 0.4, s * 0.18, s * 0.06);
    ctx.fillStyle = "#475569";
    ctx.fillRect(s * 0.14, s * 0.39, s * 0.17, s * 0.04);
    ctx.fillRect(s * 0.63, s * 0.39, s * 0.17, s * 0.04);
    ctx.fillStyle = "#b07c50";
    ctx.fillRect(s * 0.46, s * 0.56, s * 0.08, s * 0.1);
    ctx.fillStyle = "#f7e7c1";
    ctx.fillRect(s * 0.44, s * 0.72, s * 0.22, s * 0.06);
    ctx.fillStyle = "#ff5a16";
    ctx.fillRect(s * 0.62, s * 0.72, s * 0.07, s * 0.06);
    ctx.fillStyle = "#c81028";
    ctx.fillRect(0, 0, s, s * 0.20);
    ctx.fillRect(0, 0, s * 0.10, s * 0.42);
    ctx.fillRect(s * 0.90, 0, s * 0.10, s * 0.42);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#ab764a";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.15, s * 0.44);
    ctx.quadraticCurveTo(s * 0.32, s * 0.56, s * 0.5, s * 0.46);
    ctx.quadraticCurveTo(s * 0.68, s * 0.56, s * 0.85, s * 0.44);
    ctx.moveTo(s * 0.5, s * 0.46);
    ctx.lineTo(s * 0.5, s * 0.92);
    ctx.moveTo(s * 0.28, s * 0.68);
    ctx.lineTo(s * 0.72, s * 0.68);
    ctx.moveTo(s * 0.28, s * 0.8);
    ctx.lineTo(s * 0.72, s * 0.8);
    ctx.stroke();

    ctx.strokeStyle = "#6b2618";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.32, s * 0.1);
    ctx.lineTo(s * 0.68, s * 0.42);
    ctx.moveTo(s * 0.68, s * 0.1);
    ctx.lineTo(s * 0.32, s * 0.42);
    ctx.stroke();
    ctx.strokeStyle = "#e0a890";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.35, s * 0.13);
    ctx.lineTo(s * 0.65, s * 0.39);
    ctx.moveTo(s * 0.65, s * 0.13);
    ctx.lineTo(s * 0.35, s * 0.39);
    ctx.stroke();

    ctx.fillStyle = "#f472b6";
    ctx.fillRect(0, 0, s * 0.24, s * 0.75);
    ctx.fillRect(s * 0.76, 0, s * 0.24, s * 0.75);
    ctx.fillStyle = "#fbcfe8";
    ctx.fillRect(s * 0.20, 0, s * 0.05, s * 0.75);
    ctx.fillRect(s * 0.75, 0, s * 0.05, s * 0.75);
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#fbcfe8";
    ctx.fillRect(0, s * 0.90, s, s * 0.10);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(0, s * 0.12, s, s * 0.14);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(s * 0.42, s * 0.15, s * 0.16, s * 0.08);
    ctx.fillStyle = "#ec4899";
    ctx.fillRect(0, s * 0.74, s, s * 0.12);
  },

  build(rig) {
    // Reutiliza o conjunto marinho já validado, sem alterar o visual-base do personagem.
    const updateBase = zahirLook.build(rig);
    const pinkMat = plastic(PINK_MAIN, { roughness: 0.75 });
    const pinkLightMat = plastic(PINK_LIGHT, { roughness: 0.8 });
    const pinkHotMat = plastic(PINK_HOT, { roughness: 0.75 });
    const pinkWhiteMat = plastic(PINK_WHITE, { roughness: 0.8 });
    const goldMat = plastic(GOLD, { metalness: 0.6, roughness: 0.3 });
    const hairMat = plastic(CRIMSON, { roughness: 0.85 });
    const darkHair = plastic(0xa80e24, { roughness: 0.85 });
    const shades = plastic(0x090b11, { metalness: 0.4, roughness: 0.18 });

    // Cabelo vermelho curto e espetado.
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.78, 0.20, 0.78, hairMat, 0, 0.66, -0.02));
    locks.add(box(0.72, 0.14, 0.72, darkHair, 0, 0.76, -0.04));
    for (let i = -2; i <= 2; i++) {
      const tuft = box(0.13, 0.18, 0.14, i % 2 === 0 ? hairMat : darkHair, i * 0.14, 0.82, -0.02);
      tuft.rotation.z = -i * 0.22;
      locks.add(tuft);
    }
    for (const side of [-1, 1]) {
      locks.add(box(0.12, 0.22, 0.38, darkHair, side * 0.39, 0.48, -0.04));
      locks.add(box(0.10, 0.16, 0.28, hairMat, side * 0.37, 0.36, 0.06));
    }
    locks.add(box(0.68, 0.22, 0.14, darkHair, 0, 0.44, -0.34));

    // Óculos escuros 3D.
    for (const x of [-0.19, 0.19]) rig.head.add(box(0.24, 0.14, 0.05, shades, x, 0.33, 0.34));
    rig.head.add(box(0.15, 0.04, 0.05, shades, 0, 0.34, 0.34));

    // Colete rosa aberto e detalhes dourados.
    rig.body.add(box(0.24, 0.68, 0.54, pinkMat, -0.36, 1.56, 0));
    rig.body.add(box(0.24, 0.68, 0.54, pinkMat, 0.36, 1.56, 0));
    rig.body.add(box(0.04, 0.68, 0.56, pinkLightMat, -0.24, 1.56, 0.01));
    rig.body.add(box(0.04, 0.68, 0.56, pinkLightMat, 0.24, 1.56, 0.01));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.09, 0.09, 0.06, goldMat, side * 0.36, 1.76, 0.28));
      rig.body.add(box(0.09, 0.09, 0.06, goldMat, side * 0.36, 1.48, 0.28));
    }

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.54, 0.16, 0.54, pinkMat, 0, 0.06, 0));
      arm.add(box(0.56, 0.06, 0.56, pinkLightMat, 0, -0.02, 0));
      arm.add(box(0.52, 0.10, 0.52, pinkHotMat, 0, -0.26, 0));
      arm.add(box(0.10, 0.10, 0.08, goldMat, 0, -0.26, 0.27));
    }

    // Tutu em quatro camadas e babados.
    const tutu = new THREE.Group();
    tutu.position.set(0, 1.02, 0);
    rig.body.add(tutu);
    tutu.add(box(1.12, 0.12, 1.12, pinkHotMat));
    tutu.add(box(1.26, 0.11, 1.26, pinkMat, 0, 0.05, 0));
    tutu.add(box(1.34, 0.10, 1.34, pinkLightMat, 0, 0.10, 0));
    tutu.add(box(1.40, 0.07, 1.40, pinkWhiteMat, 0, 0.15, 0));
    for (const [tx, tz] of [[0.64, 0], [-0.64, 0], [0, 0.64], [0, -0.64], [0.46, 0.46], [-0.46, 0.46], [0.46, -0.46], [-0.46, -0.46]] as const) {
      const ruffle = box(0.28, 0.14, 0.28, pinkLightMat, tx, 0.14, tz);
      ruffle.rotation.y = Math.atan2(tx, tz);
      tutu.add(ruffle);
    }
    rig.body.add(box(0.18, 0.14, 0.08, goldMat, 0, 1.12, 0.42));
    rig.body.add(box(0.10, 0.10, 0.09, pinkWhiteMat, 0, 1.12, 0.43));

    // Sapatilhas e fitas cruzadas.
    const shoeGroups: THREE.Group[] = [];
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.44, 0.42, 0.44, plastic(SKIN), 0, -0.36, 0));
      leg.add(box(0.42, 0.34, 0.42, plastic(SKIN), 0, -0.68, 0));
      for (let i = 0; i < 3; i++) {
        const y = -0.54 - i * 0.13;
        const a = box(0.45, 0.05, 0.45, pinkHotMat, 0, y, 0);
        const b = box(0.45, 0.05, 0.45, pinkHotMat, 0, y, 0);
        a.rotation.z = 0.3;
        b.rotation.z = -0.3;
        leg.add(a, b);
      }
      leg.add(box(0.46, 0.14, 0.52, pinkMat, 0, -0.92, 0.04));
      leg.add(box(0.48, 0.06, 0.56, pinkLightMat, 0, -0.98, 0.04));
      leg.add(box(0.16, 0.08, 0.08, pinkWhiteMat, 0, -0.84, 0.24));
      leg.add(box(0.06, 0.06, 0.09, goldMat, 0, -0.84, 0.25));
    }

    // Asas translúcidas com animação.
    const wingMat = plastic(PINK_LIGHT, { side: THREE.DoubleSide, transparent: true, opacity: 0.72, emissive: PINK_MAIN, emissiveIntensity: 1.2 });
    const wingEdgeMat = plastic(PINK_WHITE, { side: THREE.DoubleSide, transparent: true, opacity: 0.85, emissive: PINK_LIGHT, emissiveIntensity: 1.4 });
    const wings: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.18, 1.86, -0.32);
      rig.body.add(wing);
      wings.push(wing);
      const upper = box(0.52, 0.62, 0.04, wingMat, side * 0.30, 0.24, 0);
      upper.rotation.z = side * 0.35;
      wing.add(upper);
      const upperEdge = box(0.56, 0.08, 0.05, wingEdgeMat, side * 0.36, 0.52, 0);
      upperEdge.rotation.z = side * 0.35;
      wing.add(upperEdge);
      const lower = box(0.40, 0.44, 0.04, wingMat, side * 0.24, -0.20, 0);
      lower.rotation.z = -side * 0.25;
      wing.add(lower);
      const lowerEdge = box(0.44, 0.07, 0.05, wingEdgeMat, side * 0.28, -0.40, 0);
      lowerEdge.rotation.z = -side * 0.25;
      wing.add(lowerEdge);
    }

    // Varinhas e brilhos.
    const wandGlowPink = glow(PINK_HOT);
    const wandGlowGold = glow(GOLD);
    const wandSparkles: THREE.Mesh[] = [];
    const buildWand = () => {
      const wand = new THREE.Group();
      wand.add(box(0.05, 0.05, 0.52, pinkWhiteMat, 0, 0, 0.24));
      wand.add(box(0.07, 0.07, 0.08, goldMat, 0, 0, 0.04));
      wand.add(box(0.065, 0.065, 0.05, goldMat, 0, 0, 0.46));
      wand.add(box(0.20, 0.07, 0.07, wandGlowPink, 0, 0, 0.60));
      wand.add(box(0.07, 0.20, 0.07, wandGlowPink, 0, 0, 0.60));
      wand.add(box(0.11, 0.11, 0.09, wandGlowGold, 0, 0, 0.60));
      for (let i = 0; i < 4; i++) {
        const sparkle = box(0.05, 0.05, 0.05, i % 2 === 0 ? wandGlowGold : wandGlowPink);
        wand.add(sparkle);
        wandSparkles.push(sparkle);
      }
      return wand;
    };
    rig.handL.add(buildWand());
    rig.handR.add(buildWand());

    const board = new THREE.Group();
    board.visible = false;
    rig.root.add(board);

    return (f, time) => {
      updateBase?.(f, time, 0);
      board.visible = f.anim.name === "surf";
      board.position.set(0, 0.08, 0);
      wandGlowPink.emissiveIntensity = 2.2 + Math.sin(time * 8) * 0.5;
      wandGlowGold.emissiveIntensity = 2.5 + Math.cos(time * 9) * 0.5;
      for (let i = 0; i < wandSparkles.length; i++) {
        const sparkle = wandSparkles[i];
        if (!sparkle) continue;
        const angle = time * 4 + i * 1.57;
        sparkle.position.set(Math.cos(angle) * 0.16, Math.sin(angle) * 0.16, 0.60 + Math.sin(time * 5 + i) * 0.06);
        sparkle.scale.setScalar(0.7 + Math.sin(time * 10 + i) * 0.35);
      }
      const flying = f.statuses.some((status) => status.kind === "voo");
      const flap = flying ? Math.sin(time * 18) * 0.35 : Math.sin(time * 4) * 0.10;
      wings.forEach((wing, i) => {
        const side = i === 0 ? -1 : 1;
        wing.rotation.y = side * (0.42 + flap);
        wing.scale.setScalar(flying ? 1.15 : 1);
      });
    };
  },
};
