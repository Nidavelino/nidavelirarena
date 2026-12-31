import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, blade } from "./helpers";

const SKIN = 0xcf8e56;
const HAIR_BLONDE = 0xd9a441;
const HAIR_DARK = 0xa67622;
const SLIME = 0x65a30d;
const SLIME_DARK = 0x3f6212;
const STARFISH = 0xe84a27;
const TRASH_WHITE = 0xcbd5e1;
const TRASH_BLUE = 0x94a3b8;
const CLOTH_DIRTY = 0x4a4d3a;
const TRUNKS_BLACK = 0x121216;
const BOTTLE_GREEN = 0x16a34a;

/** Zahir — Mendigo dos Mares. Skin alternativa; não substitui o visual padrão. */
export const zahirMendigoLook: LookDef = {
  frame: "strong",
  scale: 0.92,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: TRUNKS_BLACK,

  face(ctx, s) {
    ctx.fillStyle = "#cf8e56";
    ctx.fillRect(0, 0, s, s);

    // Olho esquerdo visível; o direito fica escondido pela estrela-do-mar.
    ctx.fillStyle = "#18181c";
    ctx.fillRect(s * 0.58, s * 0.36, s * 0.28, s * 0.12);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(s * 0.60, s * 0.39, s * 0.22, s * 0.06);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(s * 0.68, s * 0.39, s * 0.10, s * 0.06);
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(s * 0.72, s * 0.39, s * 0.03, s * 0.06);

    ctx.fillStyle = "#4a3218";
    ctx.fillRect(s * 0.58, s * 0.31, s * 0.28, s * 0.05);
    ctx.fillRect(s * 0.14, s * 0.31, s * 0.24, s * 0.05);

    // Estrela-do-mar cobrindo o olho direito.
    ctx.fillStyle = "#c83e1e";
    ctx.fillRect(s * 0.14, s * 0.34, s * 0.32, s * 0.24);
    ctx.fillStyle = "#e84a27";
    ctx.fillRect(s * 0.20, s * 0.38, s * 0.20, s * 0.16);
    ctx.fillRect(s * 0.26, s * 0.24, s * 0.08, s * 0.14);
    ctx.fillRect(s * 0.26, s * 0.54, s * 0.08, s * 0.14);
    ctx.fillRect(s * 0.06, s * 0.40, s * 0.14, s * 0.08);
    ctx.fillRect(s * 0.40, s * 0.40, s * 0.14, s * 0.08);
    ctx.fillStyle = "#ff7a59";
    ctx.fillRect(s * 0.27, s * 0.43, s * 0.06, s * 0.06);

    ctx.fillStyle = "#a66c3e";
    ctx.fillRect(s * 0.46, s * 0.52, s * 0.08, s * 0.12);
    ctx.strokeStyle = "#4a2818";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.36, s * 0.72);
    ctx.quadraticCurveTo(s * 0.50, s * 0.77, s * 0.64, s * 0.70);
    ctx.stroke();
    ctx.fillStyle = "#f5f5f4";
    ctx.fillRect(s * 0.42, s * 0.72, s * 0.14, s * 0.03);

    ctx.fillStyle = "rgba(40, 28, 20, 0.55)";
    ctx.fillRect(s * 0.36, s * 0.78, s * 0.28, s * 0.18);
    ctx.fillStyle = "#2e1e14";
    ctx.fillRect(s * 0.42, s * 0.86, s * 0.16, s * 0.10);

    // Dreads loiros emoldurando o rosto.
    ctx.fillStyle = "#d9a441";
    ctx.fillRect(0, 0, s, s * 0.22);
    ctx.fillRect(0, 0, s * 0.12, s * 0.88);
    ctx.fillRect(s * 0.88, 0, s * 0.12, s * 0.88);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#cf8e56";
    ctx.fillRect(0, 0, s, s);

    ctx.strokeStyle = "#9e6538";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.15, s * 0.42);
    ctx.quadraticCurveTo(s * 0.32, s * 0.54, s * 0.5, s * 0.44);
    ctx.quadraticCurveTo(s * 0.68, s * 0.54, s * 0.85, s * 0.42);
    ctx.moveTo(s * 0.5, s * 0.44);
    ctx.lineTo(s * 0.5, s * 0.90);
    ctx.moveTo(s * 0.30, s * 0.66);
    ctx.lineTo(s * 0.70, s * 0.66);
    ctx.moveTo(s * 0.30, s * 0.78);
    ctx.lineTo(s * 0.70, s * 0.78);
    ctx.stroke();

    ctx.fillStyle = "#65a30d";
    ctx.fillRect(s * 0.20, s * 0.56, s * 0.14, s * 0.08);
    ctx.fillRect(s * 0.68, s * 0.62, s * 0.16, s * 0.10);
    ctx.fillRect(s * 0.44, s * 0.82, s * 0.12, s * 0.08);

    ctx.fillStyle = "#121216";
    ctx.fillRect(0, s * 0.90, s, s * 0.10);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#cf8e56";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#65a30d";
    ctx.fillRect(s * 0.20, s * 0.52, s * 0.34, s * 0.16);
    ctx.fillRect(s * 0.50, s * 0.56, s * 0.18, s * 0.10);

    ctx.strokeStyle = "#8c542b";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.20);
    ctx.lineTo(s * 0.28, s * 0.40);
    ctx.moveTo(s * 0.60, s * 0.22);
    ctx.lineTo(s * 0.52, s * 0.38);
    ctx.stroke();
  },

  build(rig) {
    costume(rig, "zahir_mendigo", 0x2f3326, 0x8a6f4d);

    const skinMat = plastic(SKIN);
    const dreadMat = plastic(HAIR_BLONDE, { roughness: 0.9 });
    const darkDread = plastic(HAIR_DARK, { roughness: 0.9 });
    const slimeMat = plastic(SLIME, {
      roughness: 0.4,
      emissive: SLIME_DARK,
      emissiveIntensity: 0.4,
    });
    const starMat = plastic(STARFISH, { roughness: 0.7 });
    const trashWhite = plastic(TRASH_WHITE, { roughness: 0.8 });
    const trashBlue = plastic(TRASH_BLUE, { roughness: 0.8 });
    const cloakMat = plastic(CLOTH_DIRTY, { roughness: 0.95 });
    const trunksMat = plastic(TRUNKS_BLACK, { roughness: 0.85 });
    const woodBead = plastic(0x5c3820, { roughness: 0.8 });
    const mGreen = plastic(0x16a34a, {
      roughness: 0.5,
      emissive: 0x14532d,
      emissiveIntensity: 0.3,
    });

    // Dreads loiro-sujos volumosos.
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.82, 0.26, 0.82, dreadMat, 0, 0.66, -0.02));
    locks.add(box(0.76, 0.18, 0.76, darkDread, 0, 0.79, -0.06));
    for (let i = -2; i <= 2; i++) {
      locks.add(box(0.15, 0.20, 0.16, i % 2 === 0 ? dreadMat : darkDread, i * 0.14, 0.86, 0.02));
    }
    for (const side of [-1, 1]) {
      locks.add(box(0.16, 0.78, 0.28, dreadMat, side * 0.42, 0.16, -0.10));
      locks.add(box(0.14, 0.62, 0.22, darkDread, side * 0.46, -0.14, 0.06));
      locks.add(box(0.12, 0.48, 0.12, dreadMat, side * 0.36, 0.02, 0.20));
    }
    locks.add(box(0.78, 0.68, 0.24, darkDread, 0, 0.22, -0.34));

    // Estrela-do-mar 3D sobre o olho direito.
    const eyeStar = new THREE.Group();
    eyeStar.position.set(-0.17, 0.36, 0.35);
    eyeStar.add(box(0.24, 0.24, 0.06, starMat));
    eyeStar.add(box(0.08, 0.14, 0.06, starMat, 0, 0.14, 0));
    eyeStar.add(box(0.08, 0.14, 0.06, starMat, 0, -0.14, 0));
    eyeStar.add(box(0.14, 0.08, 0.06, starMat, -0.14, 0, 0));
    eyeStar.add(box(0.14, 0.08, 0.06, starMat, 0.14, 0, 0));
    eyeStar.add(box(0.10, 0.10, 0.07, plastic(0xff8a65), 0, 0, 0.01));
    rig.head.add(eyeStar);
    rig.armL.add(box(0.14, 0.14, 0.06, starMat, 0.24, -0.18, 0.16));

    // Colar de sacolas/conchas e medalhão verde em formato de M.
    const leiColors = [trashWhite, trashBlue, trashWhite, plastic(0xe2e8f0)];
    for (let i = 0; i < 9; i++) {
      const ang = (i / 8) * Math.PI;
      const lx = Math.cos(ang) * 0.36;
      const ly = 1.98 - Math.sin(ang) * 0.24;
      const lz = 0.26 + Math.sin(ang) * 0.08;
      rig.body.add(box(0.14, 0.14, 0.14, leiColors[i % leiColors.length]!, lx, ly, lz));
    }
    rig.body.add(box(0.10, 0.26, 0.08, mGreen, -0.09, 1.76, 0.33));
    rig.body.add(box(0.10, 0.26, 0.08, mGreen, 0.09, 1.76, 0.33));
    rig.body.add(box(0.10, 0.10, 0.08, mGreen, -0.04, 1.82, 0.335));
    rig.body.add(box(0.10, 0.10, 0.08, mGreen, 0.04, 1.82, 0.335));
    rig.body.add(box(0.06, 0.08, 0.08, mGreen, 0, 1.79, 0.34));

    // Garrafão verde no ombro e limo escorrendo.
    const bottle = new THREE.Group();
    bottle.position.set(0.42, 2.02, -0.08);
    bottle.rotation.z = -0.25;
    bottle.add(box(0.18, 0.38, 0.18, plastic(BOTTLE_GREEN, { roughness: 0.25, metalness: 0.1 })));
    bottle.add(box(0.12, 0.12, 0.12, plastic(0x22c55e, { roughness: 0.25 }), 0, 0.24, 0));
    bottle.add(box(0.10, 0.06, 0.10, plastic(0xe5e7eb, { roughness: 0.6 }), 0, 0.32, 0));
    rig.body.add(bottle);
    rig.armL.add(box(0.36, 0.16, 0.36, slimeMat, 0.05, 0.08, 0.02));
    rig.body.add(box(0.24, 0.22, 0.20, slimeMat, 0.36, 1.92, 0.08));
    rig.body.add(box(0.16, 0.18, 0.10, slimeMat, 0.28, 1.82, 0.26));

    // Capa rasgada nas costas.
    const cloak = new THREE.Group();
    cloak.position.set(0, 1.96, -0.32);
    cloak.add(box(1.06, 1.15, 0.10, cloakMat, -0.08, -0.55, 0));
    for (let i = -2; i <= 2; i++) {
      const len = 0.35 + (Math.abs(i) % 2) * 0.22;
      cloak.add(box(0.18, len, 0.08, cloakMat, i * 0.20 - 0.08, -1.12 - len * 0.3, 0));
    }
    cloak.add(box(0.14, 0.18, 0.12, plastic(0xc2410c), -0.46, -0.78, 0.02));
    rig.body.add(cloak);

    // Pulseira de contas no pulso esquerdo.
    rig.armL.add(box(0.52, 0.08, 0.52, woodBead, 0, -0.62, 0));

    // Baseado e fumaça esverdeada.
    const paper = plastic(0xf7e7c1);
    rig.head.add(box(0.06, 0.06, 0.30, paper, 0.15, 0.16, 0.44));
    const ember = plastic(0x365314, { emissive: 0x84cc16, emissiveIntensity: 2.0 });
    rig.head.add(box(0.065, 0.065, 0.05, ember, 0.15, 0.16, 0.60));
    const smokeMat = plastic(0x84cc16, { transparent: true, opacity: 0.26, depthWrite: false });
    const puffs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const puff = box(0.14, 0.14, 0.14, smokeMat);
      rig.head.add(puff);
      puffs.push(puff);
    }

    // Bermuda curta, pernas retangulares e pés descalços.
    rig.body.add(box(0.96, 0.32, 0.54, trunksMat, 0, 0.94, 0));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.50, 0.44, 0.52, trunksMat, 0, -0.16, 0));
      leg.add(box(0.44, 0.40, 0.44, skinMat, 0, -0.58, 0));
      leg.add(box(0.46, 0.14, 0.52, skinMat, 0, -0.98, 0.04));
    }

    // Lâminas duplas sucateadas.
    rig.handL.add(blade(0x94a3b8, 0.75, 0.16));
    rig.handR.add(blade(0x94a3b8, 0.75, 0.16));

    // Prancha suja/remendada: começa escondida e só aparece durante o surfe.
    const board = new THREE.Group();
    const dirtyTeal = plastic(0x3f6212, { roughness: 0.9 });
    board.add(box(0.8, 0.12, 2.3, dirtyTeal));
    board.add(box(0.13, 0.14, 2.4, plastic(0xa3a386), 0, 0.03, 0));
    const tip = box(0.55, 0.12, 0.4, dirtyTeal, 0, 0.08, 1.3);
    tip.rotation.x = -0.3;
    board.add(tip);
    board.add(box(0.3, 0.14, 0.3, plastic(0xc2410c), 0.1, 0.03, 0.2));
    board.visible = false;
    rig.root.add(board);

    // Invocações marinhas.
    const summons = new THREE.Group();
    rig.root.add(summons);

    // 1. Tubarão.
    const shark = new THREE.Group();
    const sharkMat = plastic(0x607d8b, { roughness: 0.5 });
    const sharkBelly = plastic(0xcfd8dc, { roughness: 0.6 });
    shark.add(box(0.56, 0.52, 1.4, sharkMat));
    shark.add(box(0.48, 0.2, 1.2, sharkBelly, 0, -0.2, 0));
    shark.add(box(0.4, 0.34, 0.44, sharkMat, 0, 0.02, 0.82));
    shark.add(box(0.36, 0.14, 0.2, plastic(0x2b1216), 0, -0.1, 0.84));
    for (let i = -2; i <= 2; i++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), plastic(0xffffff));
      tooth.position.set(i * 0.07, -0.04, 0.94);
      tooth.rotation.x = Math.PI;
      shark.add(tooth);
    }
    const dorsalFin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 4), sharkMat);
    dorsalFin.position.set(0, 0.46, -0.08);
    dorsalFin.rotation.x = -0.25;
    dorsalFin.scale.set(0.35, 1, 1);
    shark.add(dorsalFin);
    for (const side of [-1, 1]) {
      const fin = box(0.52, 0.08, 0.28, sharkMat, side * 0.46, -0.12, 0.24);
      fin.rotation.z = -side * 0.35;
      shark.add(fin);
      shark.add(box(0.04, 0.24, 0.06, plastic(0x37474f), side * 0.29, -0.04, 0.42));
    }
    const tailShark = new THREE.Group();
    tailShark.position.set(0, 0, -0.7);
    tailShark.add(box(0.16, 0.52, 0.38, sharkMat, 0, 0.18, -0.15));
    tailShark.add(box(0.16, 0.34, 0.3, sharkMat, 0, -0.14, -0.1));
    shark.add(tailShark);
    shark.visible = false;
    summons.add(shark);

    // 2. Água-viva.
    const jelly = new THREE.Group();
    const jellyDomeMat = plastic(0x7dd3fc, {
      transparent: true,
      opacity: 0.75,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.6,
    });
    const tentacleMat = plastic(0xbae6fd, {
      transparent: true,
      opacity: 0.8,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.5,
    });
    jelly.add(box(0.78, 0.34, 0.78, jellyDomeMat, 0, 0.2, 0));
    jelly.add(box(0.64, 0.18, 0.64, jellyDomeMat, 0, 0.42, 0));
    jelly.add(box(0.44, 0.14, 0.44, jellyDomeMat, 0, 0.55, 0));
    jelly.add(box(0.32, 0.16, 0.32, plastic(0xf472b6, { emissive: 0xf472b6, emissiveIntensity: 1.6 }), 0, 0.22, 0));
    const tentacles: THREE.Object3D[] = [];
    for (const [tx, tz] of [
      [-0.26, -0.26],
      [-0.08, -0.26],
      [0.1, -0.26],
      [0.26, -0.26],
      [-0.26, 0.26],
      [0, 0.26],
      [0.26, 0.26],
    ] as const) {
      const tGroup = new THREE.Group();
      tGroup.position.set(tx, 0.05, tz);
      for (let seg = 0; seg < 4; seg++) {
        tGroup.add(box(0.08, 0.26, 0.08, tentacleMat, 0, -0.2 - seg * 0.22, 0));
      }
      jelly.add(tGroup);
      tentacles.push(tGroup);
    }
    jelly.visible = false;
    summons.add(jelly);

    // 3. Jacaré azul inspirado no Totodile.
    const croc = new THREE.Group();
    const crocBlue = plastic(0x2589d6, { roughness: 0.65 });
    const crocJaw = plastic(0xf5d76e, { roughness: 0.7 });
    const crocCrest = plastic(0xd92b2b);
    croc.add(box(0.68, 0.62, 1.15, crocBlue, 0, 0.15, 0));
    croc.add(box(0.58, 0.24, 1.0, crocJaw, 0, -0.1, 0.08));
    croc.add(box(0.64, 0.42, 0.56, crocBlue, 0, 0.42, 0.7));
    croc.add(box(0.52, 0.24, 0.52, crocBlue, 0, 0.28, 1.06));
    croc.add(box(0.48, 0.14, 0.5, crocJaw, 0, 0.1, 1.04));
    for (const side of [-1, 1]) {
      croc.add(box(0.16, 0.16, 0.14, plastic(0xffe600), side * 0.24, 0.58, 0.62));
      croc.add(box(0.08, 0.1, 0.08, plastic(0x111111), side * 0.24, 0.58, 0.7));
      for (let d = 0; d < 3; d++) {
        croc.add(box(0.06, 0.08, 0.06, plastic(0xffffff), side * 0.22, 0.2, 0.86 + d * 0.12));
      }
    }
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), crocCrest);
      spike.position.set(0, 0.54, 0.25 - i * 0.34);
      spike.rotation.x = -0.2;
      croc.add(spike);
    }
    for (const side of [-1, 1]) {
      croc.add(box(0.22, 0.26, 0.3, crocBlue, side * 0.44, 0.12, 0.54));
      croc.add(box(0.26, 0.3, 0.34, crocBlue, side * 0.42, -0.08, -0.18));
      croc.add(box(0.28, 0.12, 0.38, crocBlue, side * 0.42, -0.24, -0.12));
    }
    const crocTail = new THREE.Group();
    crocTail.position.set(0, 0.06, -0.58);
    crocTail.add(box(0.46, 0.38, 0.65, crocBlue, 0, 0, -0.25));
    crocTail.add(box(0.28, 0.24, 0.55, crocBlue, 0, -0.04, -0.75));
    crocTail.rotation.x = 0.14;
    croc.add(crocTail);
    croc.visible = false;
    summons.add(croc);

    // 4. Baleia.
    const whale = new THREE.Group();
    const whaleMat = plastic(0x3b6e8c, { roughness: 0.55 });
    const whaleBelly = plastic(0xd9e6ec, { roughness: 0.65 });
    whale.add(box(1.1, 0.82, 1.95, whaleMat, 0, 0.15, 0));
    whale.add(box(0.94, 0.34, 1.85, whaleBelly, 0, -0.26, 0.04));
    whale.add(box(1.0, 0.72, 0.62, whaleMat, 0, 0.22, 1.18));
    whale.add(box(0.86, 0.32, 0.56, whaleBelly, 0, -0.18, 1.18));
    for (let i = 0; i < 4; i++) {
      whale.add(box(0.9, 0.04, 0.04, plastic(0x90a4ae), 0, -0.14 - i * 0.06, 1.45));
    }
    for (const side of [-1, 1]) {
      whale.add(box(0.08, 0.08, 0.1, plastic(0x111518), side * 0.54, 0.12, 1.05));
      const flipper = box(0.78, 0.1, 0.46, whaleMat, side * 0.84, -0.14, 0.46);
      flipper.rotation.z = -side * 0.38;
      whale.add(flipper);
    }
    whale.add(box(0.12, 0.26, 0.34, whaleMat, 0, 0.64, -0.35));
    const whaleTail = new THREE.Group();
    whaleTail.position.set(0, 0, -0.98);
    for (const side of [-1, 1]) {
      const fluke = box(0.58, 0.1, 0.42, whaleMat, side * 0.28, 0.04, -0.22);
      fluke.rotation.y = side * 0.45;
      whaleTail.add(fluke);
    }
    whale.add(whaleTail);

    const spoutMat = plastic(0x7dd3fc, {
      transparent: true,
      opacity: 0.75,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.9,
    });
    const spoutMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const drop = box(0.14, 0.18, 0.14, spoutMat);
      whale.add(drop);
      spoutMeshes.push(drop);
    }
    whale.visible = false;
    summons.add(whale);

    return (f, time) => {
      const alive = !f.dead;
      const surf = alive && f.anim.name === "surf";
      board.visible = surf;
      board.position.set(0, 0.08, 0);
      locks.rotation.z = Math.sin(time * 3) * 0.035;
      ember.emissiveIntensity = 1.8 + Math.sin(time * 4) * 0.5;

      for (let i = 0; i < puffs.length; i++) {
        const puff = puffs[i];
        if (!puff) continue;
        const t = (time * 0.5 + i / 3) % 1;
        puff.position.set(0.15 + Math.sin(t * 5 + i) * 0.1, 0.2 + t * 0.75, 0.65);
        puff.scale.setScalar(0.4 + t * 1.3);
      }

      const anim = f.anim.name;
      const isShark = alive && (anim === "shark" || anim === "mordida" || anim === "bite");
      const isJelly = alive && (
        anim === "jelly" ||
        anim === "agua_viva" ||
        anim === "stun" ||
        f.statuses.some((status) => status.kind === "voo")
      );
      const isCroc = alive && (
        anim === "croc" ||
        anim === "jacare" ||
        anim === "totodile" ||
        anim === "hairdash"
      );
      const isWhale = alive && (
        anim === "whale" ||
        anim === "baleia" ||
        anim === "summon" ||
        anim === "ultimate"
      );

      shark.visible = isShark;
      jelly.visible = isJelly;
      croc.visible = isCroc;
      whale.visible = isWhale;

      if (shark.visible) {
        const ang = time * 3.5;
        shark.position.set(
          Math.cos(ang) * 1.6,
          1.4 + Math.sin(time * 4) * 0.18,
          Math.sin(ang) * 1.4 + 0.6,
        );
        shark.rotation.y = -ang + Math.PI / 2;
        shark.rotation.z = Math.sin(time * 6) * 0.08;
        tailShark.rotation.y = Math.sin(time * 12) * 0.35;
        shark.position.z += (Math.sin(time * 5) + 1) * 0.25;
      }

      if (jelly.visible) {
        jelly.position.set(0, 2.3 + Math.sin(time * 2.5) * 0.25, 0.8);
        const pulse = 1 + Math.sin(time * 6) * 0.1;
        jelly.scale.set(pulse, 2 - pulse, pulse);
        jelly.rotation.y = time * 0.8;
        for (let i = 0; i < tentacles.length; i++) {
          const tentacle = tentacles[i];
          if (!tentacle) continue;
          tentacle.rotation.x = Math.sin(time * 5 + i * 0.9) * 0.22;
          tentacle.rotation.z = Math.cos(time * 4 + i * 0.7) * 0.22;
        }
      }

      if (croc.visible) {
        const hop = Math.abs(Math.sin(time * 4.5)) * 0.35;
        croc.position.set(0, 0.5 + hop, 0.9);
        croc.rotation.y = Math.sin(time * 2.5) * 0.25;
        croc.rotation.x = -0.15 + Math.sin(time * 4.5) * 0.12;
        crocTail.rotation.y = Math.sin(time * 8) * 0.42;
      }

      if (whale.visible) {
        whale.position.set(-0.5 + Math.sin(time * 1.2) * 0.4, 2.1 + Math.sin(time * 2) * 0.18, 0.4);
        whale.rotation.y = 0.35 + Math.sin(time * 1.2) * 0.15;
        whale.rotation.z = Math.sin(time * 1.8) * 0.06;
        whaleTail.rotation.x = Math.sin(time * 3.5) * 0.28;

        for (let i = 0; i < spoutMeshes.length; i++) {
          const drop = spoutMeshes[i];
          if (!drop) continue;
          const life = (time * 1.6 + i * 0.2) % 1;
          const angle = (i / spoutMeshes.length) * Math.PI;
          drop.position.set(
            Math.cos(angle) * life * 0.45,
            0.8 + life * 0.75,
            0.85 + Math.sin(angle) * life * 0.2,
          );
          drop.scale.setScalar(1 - life * 0.6);
        }
      }
    };
  },
};
