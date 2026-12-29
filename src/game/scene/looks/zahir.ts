import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { costume, blade, eyes, hair } from "./helpers";

/** O mesmo carmesim exato da Claire. */
const CRIMSON = 0xdc143c;
const SKIN = 0xd9a273;
const TATTOO_INK = "#2b1c16";

function drawTattoos(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.strokeStyle = TATTOO_INK;
  ctx.fillStyle = TATTOO_INK;
  ctx.lineCap = "round";
  ctx.lineWidth = s * 0.03;

  // Padrões tribais/geométricos nos braços
  for (let i = 0; i < 5; i++) {
    const y = s * (0.12 + i * 0.19);
    ctx.beginPath();
    ctx.moveTo(s * 0.08, y);
    ctx.lineTo(s * 0.3, y + s * 0.08);
    ctx.lineTo(s * 0.18, y + s * 0.14);
    ctx.stroke();
  }
  // Losango central
  ctx.beginPath();
  ctx.moveTo(s * 0.62, s * 0.22);
  ctx.lineTo(s * 0.8, s * 0.36);
  ctx.lineTo(s * 0.62, s * 0.5);
  ctx.lineTo(s * 0.44, s * 0.36);
  ctx.closePath();
  ctx.stroke();
  ctx.fillRect(s * 0.59, s * 0.33, s * 0.06, s * 0.06);

  // Runas/linhas verticais
  ctx.beginPath();
  ctx.moveTo(s * 0.86, s * 0.1);
  ctx.lineTo(s * 0.86, s * 0.44);
  ctx.moveTo(s * 0.8, s * 0.18);
  ctx.lineTo(s * 0.92, s * 0.18);
  ctx.moveTo(s * 0.8, s * 0.32);
  ctx.lineTo(s * 0.92, s * 0.32);
  ctx.stroke();
}

export const zahirLook: LookDef = {
  frame: "strong",
  scale: 0.92,
  skin: SKIN,
  torso: SKIN, // Sem camisa
  arms: SKIN,
  legs: 0x1f9bb3, // Bermuda/sunga azul-petróleo

  face(ctx, s) {
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);

    // Olhos escuros atrás dos óculos
    eyes(ctx, s, "#111111", true);

    // Óculos escuros (Ray-Ban)
    ctx.fillStyle = "#06080b";
    ctx.fillRect(s * 0.08, s * 0.36, s * 0.35, s * 0.2);
    ctx.fillRect(s * 0.57, s * 0.36, s * 0.35, s * 0.2);
    ctx.fillRect(s * 0.41, s * 0.4, s * 0.18, s * 0.06);
    // Reflexo nas lentes
    ctx.fillStyle = "#475569";
    ctx.fillRect(s * 0.14, s * 0.39, s * 0.17, s * 0.04);
    ctx.fillRect(s * 0.63, s * 0.39, s * 0.17, s * 0.04);

    // Nariz
    ctx.fillStyle = "#b07c50";
    ctx.fillRect(s * 0.46, s * 0.56, s * 0.08, s * 0.1);

    // Baseado na boca
    ctx.fillStyle = "#f7e7c1";
    ctx.fillRect(s * 0.44, s * 0.72, s * 0.22, s * 0.06);
    ctx.fillStyle = "#ff5a16";
    ctx.fillRect(s * 0.62, s * 0.72, s * 0.07, s * 0.06);

    // Dreads vermelhos emoldurando o rosto
    ctx.fillStyle = "#c81028";
    ctx.fillRect(0, 0, s, s * 0.24);
    ctx.fillRect(0, 0, s * 0.15, s * 0.9);
    ctx.fillRect(s * 0.85, 0, s * 0.15, s * 0.9);
  },

  chest(ctx, s) {
    // Peito nu bronzeado
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);

    // Definição muscular do peitoral e abdômen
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

    // Tatuagens rúnicas/tribais nas laterais do peito
    ctx.strokeStyle = TATTOO_INK;
    ctx.lineWidth = s * 0.022;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * (0.1 + i * 0.06), s * 0.12);
      ctx.lineTo(s * (0.14 + i * 0.06), s * 0.38);
      ctx.moveTo(s * (0.9 - i * 0.06), s * 0.12);
      ctx.lineTo(s * (0.86 - i * 0.06), s * 0.38);
      ctx.stroke();
    }

    // CICATRIZ EM X NO PEITO
    ctx.strokeStyle = "#6b2618";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.32, s * 0.1);
    ctx.lineTo(s * 0.68, s * 0.42);
    ctx.moveTo(s * 0.68, s * 0.1);
    ctx.lineTo(s * 0.32, s * 0.42);
    ctx.stroke();
    // Centro da cicatriz mais claro
    ctx.strokeStyle = "#e0a890";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.35, s * 0.13);
    ctx.lineTo(s * 0.65, s * 0.39);
    ctx.moveTo(s * 0.65, s * 0.13);
    ctx.lineTo(s * 0.35, s * 0.39);
    ctx.stroke();

    // Barra da bermuda/sunga na base do tronco
    ctx.fillStyle = "#14b8a6";
    ctx.fillRect(0, s * 0.9, s, s * 0.1);
  },

  sleeve(ctx, s) {
    // Braços tatuados
    ctx.fillStyle = "#d9a273";
    ctx.fillRect(0, 0, s, s);
    drawTattoos(ctx, s);
  },

  build(rig) {
    costume(rig, "zahir", 0x195d67, 0xb8a078);

    const dreadMat = plastic(CRIMSON, { roughness: 0.85 });
    const darkDread = plastic(0xa80e24, { roughness: 0.85 });
    const blackMat = plastic(0x090b11, { metalness: 0.4, roughness: 0.18 });
    const shortsMat = plastic(0x1f9bb3, { roughness: 0.85 });

    // --- CABELO DREADLOCK VERMELHO ---
    const locks = new THREE.Group();
    rig.head.add(locks);
    // Topo volumoso
    locks.add(box(0.8, 0.26, 0.8, dreadMat, 0, 0.66, -0.02));
    locks.add(box(0.74, 0.18, 0.74, darkDread, 0, 0.78, -0.06));

    // Dreads na franja
    for (let i = -3; i <= 3; i++) {
      const x = i * 0.125;
      const len = 0.46 + (Math.abs(i) % 2) * 0.16;
      const strand = box(0.11, len, 0.12, i % 2 === 0 ? dreadMat : darkDread, x, 0.5 - len * 0.42, 0.32);
      strand.rotation.z = -i * 0.05;
      locks.add(strand);
    }
    // Dreads laterais e atrás
    for (const side of [-1, 1]) {
      locks.add(box(0.15, 0.72, 0.28, dreadMat, side * 0.42, 0.18, -0.1));
      locks.add(box(0.13, 0.58, 0.2, darkDread, side * 0.46, -0.14, 0.06));
      locks.add(box(0.11, 0.48, 0.11, dreadMat, side * 0.34, 0.04, 0.26));
    }
    locks.add(box(0.76, 0.62, 0.24, darkDread, 0, 0.22, -0.34));

    // --- ÓCULOS ESCUROS 3D ---
    const shades = plastic(0x090b11, { metalness: 0.4, roughness: 0.18 });
    for (const x of [-0.19, 0.19]) rig.head.add(box(0.24, 0.14, 0.05, shades, x, 0.33, 0.34));
    rig.head.add(box(0.15, 0.04, 0.05, shades, 0, 0.34, 0.34));

    // --- BASEADO + BRASA + FUMAÇA ---
    const paper = plastic(0xf7e7c1);
    rig.head.add(box(0.06, 0.06, 0.32, paper, 0.15, 0.17, 0.46));
    const ember = plastic(0x6c2410, { emissive: 0xff5a16, emissiveIntensity: 1.5 });
    rig.head.add(box(0.065, 0.065, 0.05, ember, 0.15, 0.17, 0.63));

    const smokeMat = plastic(0xe5e7eb, { transparent: true, opacity: 0.22, depthWrite: false });
    const puffs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const puff = box(0.14, 0.14, 0.14, smokeMat);
      rig.head.add(puff);
      puffs.push(puff);
    }

    // --- CORRENTE/COLAR DE CONTAS E BERMUDA ---
    rig.body.add(box(0.5, 0.06, 0.08, plastic(0xf0eadc), 0, 1.96, 0.26));
    rig.body.add(box(0.96, 0.36, 0.56, shortsMat, 0, 0.92, 0));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.5, 0.54, shortsMat, 0, -0.16, 0));
      // Pés descalços
      leg.add(box(0.46, 0.16, 0.52, plastic(SKIN), 0, -0.98, 0.04));
    }

    // --- LÂMINAS DUPLAS NAS MÃOS ---
    rig.handL.add(blade(0xe2e8f0, 0.75, 0.16));
    rig.handR.add(blade(0xe2e8f0, 0.75, 0.16));

    // --- PRANCHA DE SURF ---
    const board = new THREE.Group();
    const teal = plastic(0x17a9bb);
    board.add(box(0.8, 0.12, 2.3, teal));
    board.add(box(0.13, 0.14, 2.4, plastic(0xffe7b8), 0, 0.03, 0));
    const tip = box(0.55, 0.12, 0.4, teal, 0, 0.08, 1.3);
    tip.rotation.x = -0.3;
    board.add(tip);
    rig.root.add(board);

    // =========================================================
    // INVOCAÇÕES MARINHAS MELHORADAS (TUBARÃO, ÁGUA-VIVA, TOTODILE, BALEIA)
    // =========================================================
    const summons = new THREE.Group();
    rig.root.add(summons);

    // 1. TUBARÃO (Shark)
    const shark = new THREE.Group();
    const sharkMat = plastic(0x607d8b, { roughness: 0.5 });
    const sharkBelly = plastic(0xcfd8dc, { roughness: 0.6 });
    shark.add(box(0.56, 0.52, 1.4, sharkMat)); // Corpo
    shark.add(box(0.48, 0.2, 1.2, sharkBelly, 0, -0.2, 0)); // Barriga clara
    // Focinho alongado
    shark.add(box(0.4, 0.34, 0.44, sharkMat, 0, 0.02, 0.82));
    // Boca aberta + dentes brancos
    shark.add(box(0.36, 0.14, 0.2, plastic(0x2b1216), 0, -0.1, 0.84));
    for (let i = -2; i <= 2; i++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), plastic(0xffffff));
      tooth.position.set(i * 0.07, -0.04, 0.94);
      tooth.rotation.x = Math.PI;
      shark.add(tooth);
    }
    // Barbatana dorsal icônica
    const dorsalFin = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 4), sharkMat);
    dorsalFin.position.set(0, 0.46, -0.08);
    dorsalFin.rotation.x = -0.25;
    dorsalFin.scale.set(0.35, 1, 1);
    shark.add(dorsalFin);
    // Barbatanas peitorais laterais
    for (const side of [-1, 1]) {
      const fin = box(0.52, 0.08, 0.28, sharkMat, side * 0.46, -0.12, 0.24);
      fin.rotation.z = -side * 0.35;
      shark.add(fin);
      // Guelras
      shark.add(box(0.04, 0.24, 0.06, plastic(0x37474f), side * 0.29, -0.04, 0.42));
    }
    // Cauda (barbatana caudal)
    const tailShark = new THREE.Group();
    tailShark.position.set(0, 0, -0.7);
    tailShark.add(box(0.16, 0.52, 0.38, sharkMat, 0, 0.18, -0.15));
    tailShark.add(box(0.16, 0.34, 0.3, sharkMat, 0, -0.14, -0.1));
    shark.add(tailShark);
    shark.visible = false;
    summons.add(shark);

    // 2. ÁGUA-VIVA (Jellyfish)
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
    // Campânula principal
    jelly.add(box(0.78, 0.34, 0.78, jellyDomeMat, 0, 0.2, 0));
    jelly.add(box(0.64, 0.18, 0.64, jellyDomeMat, 0, 0.42, 0));
    jelly.add(box(0.44, 0.14, 0.44, jellyDomeMat, 0, 0.55, 0));
    // Núcleo interno luminoso
    jelly.add(box(0.32, 0.16, 0.32, plastic(0xf472b6, { emissive: 0xf472b6, emissiveIntensity: 1.6 }), 0, 0.22, 0));
    // Tentáculos ondulantes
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
        const piece = box(0.08, 0.26, 0.08, tentacleMat, 0, -0.2 - seg * 0.22, 0);
        tGroup.add(piece);
      }
      jelly.add(tGroup);
      tentacles.push(tGroup);
    }
    jelly.visible = false;
    summons.add(jelly);

    // 3. JACARÉ TOTODILE (Crocodile azul estilo Totodile)
    const croc = new THREE.Group();
    const crocBlue = plastic(0x2589d6, { roughness: 0.65 });
    const crocJaw = plastic(0xf5d76e, { roughness: 0.7 }); // Mandíbula amarela
    const crocCrest = plastic(0xd92b2b); // Crista vermelha
    // Corpo atarracado
    croc.add(box(0.68, 0.62, 1.15, crocBlue, 0, 0.15, 0));
    // Barriga/mandíbula amarela
    croc.add(box(0.58, 0.24, 1.0, crocJaw, 0, -0.1, 0.08));
    // Cabeça grande com focinho comprido
    croc.add(box(0.64, 0.42, 0.56, crocBlue, 0, 0.42, 0.7));
    croc.add(box(0.52, 0.24, 0.52, crocBlue, 0, 0.28, 1.06)); // Focinho superior
    croc.add(box(0.48, 0.14, 0.5, crocJaw, 0, 0.1, 1.04)); // Mandíbula inferior
    // Olhos amarelos e dentes
    for (const side of [-1, 1]) {
      croc.add(box(0.16, 0.16, 0.14, plastic(0xffe600), side * 0.24, 0.58, 0.62));
      croc.add(box(0.08, 0.1, 0.08, plastic(0x111111), side * 0.24, 0.58, 0.7));
      // Dentes salientes
      for (let d = 0; d < 3; d++) {
        const tooth = box(0.06, 0.08, 0.06, plastic(0xffffff), side * 0.22, 0.2, 0.86 + d * 0.12);
        croc.add(tooth);
      }
    }
    // Crista dorsal vermelha (estilo Totodile)
    for (let i = 0; i < 4; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 4), crocCrest);
      spike.position.set(0, 0.54, 0.25 - i * 0.34);
      spike.rotation.x = -0.2;
      croc.add(spike);
    }
    // Braços curtos e pernas
    for (const side of [-1, 1]) {
      croc.add(box(0.22, 0.26, 0.3, crocBlue, side * 0.44, 0.12, 0.54));
      croc.add(box(0.26, 0.3, 0.34, crocBlue, side * 0.42, -0.08, -0.18));
      croc.add(box(0.28, 0.12, 0.38, crocBlue, side * 0.42, -0.24, -0.12));
    }
    // Cauda longa e grossa
    const crocTail = new THREE.Group();
    crocTail.position.set(0, 0.06, -0.58);
    crocTail.add(box(0.46, 0.38, 0.65, crocBlue, 0, 0, -0.25));
    crocTail.add(box(0.28, 0.24, 0.55, crocBlue, 0, -0.04, -0.75));
    crocTail.rotation.x = 0.14;
    croc.add(crocTail);
    croc.visible = false;
    summons.add(croc);

    // 4. BALEIA (Whale)
    const whale = new THREE.Group();
    const whaleMat = plastic(0x3b6e8c, { roughness: 0.55 });
    const whaleBelly = plastic(0xd9e6ec, { roughness: 0.65 });
    // Corpo colossal
    whale.add(box(1.1, 0.82, 1.95, whaleMat, 0, 0.15, 0));
    whale.add(box(0.94, 0.34, 1.85, whaleBelly, 0, -0.26, 0.04)); // Barriga clara
    // Cabeça arredondada e testa protuberante
    whale.add(box(1.0, 0.72, 0.62, whaleMat, 0, 0.22, 1.18));
    whale.add(box(0.86, 0.32, 0.56, whaleBelly, 0, -0.18, 1.18));
    // Sulcos na barriga (listras da baleia)
    for (let i = 0; i < 4; i++) {
      whale.add(box(0.9, 0.04, 0.04, plastic(0x90a4ae), 0, -0.14 - i * 0.06, 1.45));
    }
    // Olhos pequenos
    for (const side of [-1, 1]) {
      whale.add(box(0.08, 0.08, 0.1, plastic(0x111518), side * 0.54, 0.12, 1.05));
      // Nadadeiras peitorais enormes
      const flipper = box(0.78, 0.1, 0.46, whaleMat, side * 0.84, -0.14, 0.46);
      flipper.rotation.z = -side * 0.38;
      whale.add(flipper);
    }
    // Nadadeira dorsal pequena
    whale.add(box(0.12, 0.26, 0.34, whaleMat, 0, 0.64, -0.35));
    // Cauda larga com duas abas
    const whaleTail = new THREE.Group();
    whaleTail.position.set(0, 0, -0.98);
    for (const side of [-1, 1]) {
      const fluke = box(0.58, 0.1, 0.42, whaleMat, side * 0.28, 0.04, -0.22);
      fluke.rotation.y = side * 0.45;
      whaleTail.add(fluke);
    }
    whale.add(whaleTail);

    // Borrifo/Jato d'água no topo da baleia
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
      const surf = f.anim.name === "surf";
      board.visible = surf;
      board.position.set(0, 0.08, 0);
      locks.rotation.z = Math.sin(time * 3) * 0.035;
      ember.emissiveIntensity = 1.6 + Math.sin(time * 4) * 0.4;

      // Fumaça do baseado
      for (let i = 0; i < puffs.length; i++) {
        const puff = puffs[i];
        if (!puff) continue;
        const t = (time * 0.5 + i / 3) % 1;
        puff.position.set(0.15 + Math.sin(t * 5 + i) * 0.1, 0.2 + t * 0.75, 0.65);
        puff.scale.setScalar(0.4 + t * 1.3);
      }

      // --- SELEÇÃO DAS INVOCAÇÕES MARINHAS ---
      const anim = f.anim.name;
      const isShark = anim === "shark" || anim === "mordida" || anim === "bite";
      const isJelly =
        anim === "jelly" || anim === "agua_viva" || anim === "stun" || f.statuses.some((s) => s.kind === "voo");
      const isCroc = anim === "croc" || anim === "jacare" || anim === "totodile" || anim === "hairdash";
      const isWhale = anim === "whale" || anim === "baleia" || anim === "summon" || anim === "ultimate";

      shark.visible = isShark;
      jelly.visible = isJelly;
      croc.visible = isCroc;
      whale.visible = isWhale;

      // Animação do Tubarão: circula e avança com a mandíbula
      if (shark.visible) {
        const ang = time * 3.5;
        shark.position.set(Math.cos(ang) * 1.6, 1.4 + Math.sin(time * 4) * 0.18, Math.sin(ang) * 1.4 + 0.6);
        shark.rotation.y = -ang + Math.PI / 2;
        shark.rotation.z = Math.sin(time * 6) * 0.08;
        tailShark.rotation.y = Math.sin(time * 12) * 0.35;
        const lunge = (Math.sin(time * 5) + 1) * 0.25;
        shark.position.z += lunge;
      }

      // Animação da Água-Viva: flutua e pulsa a campânula + tentáculos ondulam
      if (jelly.visible) {
        jelly.position.set(0, 2.3 + Math.sin(time * 2.5) * 0.25, 0.8);
        const pulse = 1 + Math.sin(time * 6) * 0.1;
        jelly.scale.set(pulse, 2 - pulse, pulse);
        jelly.rotation.y = time * 0.8;
        for (let i = 0; i < tentacles.length; i++) {
          const tGroup = tentacles[i];
          if (!tGroup) continue;
          tGroup.rotation.x = Math.sin(time * 5 + i * 0.9) * 0.22;
          tGroup.rotation.z = Math.cos(time * 4 + i * 0.7) * 0.22;
        }
      }

      // Animação do Jacaré Totodile: pula e morde com a cauda balançando
      if (croc.visible) {
        const hop = Math.abs(Math.sin(time * 4.5)) * 0.35;
        croc.position.set(0, 0.5 + hop, 0.9);
        croc.rotation.y = Math.sin(time * 2.5) * 0.25;
        croc.rotation.x = -0.15 + Math.sin(time * 4.5) * 0.12;
        crocTail.rotation.y = Math.sin(time * 8) * 0.42;
      }

      // Animação da Baleia: nada majestosamente e solta o jato d'água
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
          drop.position.set(Math.cos(angle) * life * 0.45, 0.8 + life * 0.75, 0.85 + Math.sin(angle) * life * 0.2);
          drop.scale.setScalar(1 - life * 0.6);
        }
      }
    };
  },
};
