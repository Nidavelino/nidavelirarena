import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { belt, costume, eyes, glow, hair, ward } from "./helpers";

const SKIN = 0xf4e6dc;
const BLUE = 0x38bdf8;
const TROUSER_DARK = 0x1a181c;

function drawArmTattoos(ctx: CanvasRenderingContext2D, s: number): void {
  ctx.clearRect(0, 0, s, s);
  ctx.strokeStyle = "#38bdf8";
  ctx.fillStyle = "#38bdf8";
  ctx.lineCap = "round";
  ctx.lineWidth = s * 0.06;

  // Espirais e faixas de energia azul
  for (let i = 0; i < 4; i++) {
    const y = s * (0.2 + i * 0.2);
    ctx.beginPath();
    ctx.moveTo(s * 0.08, y + s * 0.05);
    ctx.quadraticCurveTo(s * 0.5, y - s * 0.09, s * 0.92, y + s * 0.05);
    ctx.stroke();
  }
  // Zigue-zague de chama
  ctx.lineWidth = s * 0.045;
  ctx.beginPath();
  ctx.moveTo(s * 0.25, s * 0.1);
  ctx.lineTo(s * 0.75, s * 0.32);
  ctx.lineTo(s * 0.3, s * 0.56);
  ctx.lineTo(s * 0.7, s * 0.86);
  ctx.stroke();
}

export const yukioLook: LookDef = {
  frame: "strong",
  scale: 0.95,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: TROUSER_DARK,

  face(ctx, s) {
    ctx.fillStyle = "#f4e6dc";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas brancas/prateadas sérias
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.16, s * 0.34, s * 0.24, s * 0.045);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.24, s * 0.045);

    // Olhos azuis brilhantes
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#181c24";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.09);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.06);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.06, s * 0.04);
      ctx.fillStyle = "#0c4a6e";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e boca séria
    ctx.fillStyle = "#d4b8a6";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.fillStyle = "#9c7262";
    ctx.fillRect(s * 0.4, s * 0.72, s * 0.2, s * 0.035);

    // Cabelo branco espetado na franja e laterais
    ctx.fillStyle = "#e5e7eb";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.08 + i * 0.15), 0, s * 0.13, s * (0.22 + (i % 2) * 0.08));
    }
    ctx.fillRect(0, 0, s * 0.14, s * 0.72);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.72);
  },

  chest(ctx, s) {
    // Pele clara
    ctx.fillStyle = "#f4e6dc";
    ctx.fillRect(0, 0, s, s);

    // Definição muscular do peitoral e abdômen
    ctx.strokeStyle = "#d4b8a6";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.34);
    ctx.quadraticCurveTo(s * 0.32, s * 0.44, s * 0.5, s * 0.34);
    ctx.quadraticCurveTo(s * 0.68, s * 0.44, s * 0.86, s * 0.34);
    ctx.moveTo(s * 0.5, s * 0.34);
    ctx.lineTo(s * 0.5, s * 0.92);
    for (const y of [0.54, 0.68, 0.82]) {
      ctx.moveTo(s * 0.3, s * y);
      ctx.lineTo(s * 0.7, s * y);
    }
    ctx.stroke();

    // Tatuagens: espirais de fogo azul nos dois peitorais
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = s * 0.045;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      const cx = s * (0.5 + side * 0.21);
      const cy = s * 0.25;
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.11, 0.3, Math.PI * 1.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, s * 0.055, Math.PI, Math.PI * 2.4);
      ctx.stroke();
    }

    // Tatuagens: chamas em zigue-zague nas laterais do abdômen e cintura
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = s * 0.042;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = s * (0.5 + side * (0.14 + i * 0.07));
        const y = s * (0.48 + i * 0.16);
        ctx.beginPath();
        ctx.moveTo(x - side * s * 0.03, y);
        ctx.lineTo(x + side * s * 0.04, y + s * 0.06);
        ctx.lineTo(x - side * s * 0.02, y + s * 0.12);
        ctx.stroke();
      }
    }
  },

  sleeve(ctx, s) {
    // Braço com faixas/veias de energia azul
    ctx.fillStyle = "#f4e6dc";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = s * 0.045;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const y = s * (0.18 + i * 0.22);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s * 0.35, y + s * 0.06);
      ctx.lineTo(s * 0.65, y - s * 0.04);
      ctx.lineTo(s, y + s * 0.05);
      ctx.stroke();
    }
  },

  build(rig) {
    costume(rig, "yukio", SKIN, 0x1f2937);
    belt(rig, 0x18181b);

    const skinMat = plastic(SKIN);
    const whiteHair = plastic(0xe5e7eb, { roughness: 0.85 });
    const blackCloth = plastic(0x18171c, { roughness: 0.9 });
    const whiteTrim = plastic(0xf1f5f9);
    const fire = glow(BLUE);

    // Material específico para as tatuagens brilharem forte na Ultimate
    const tattooGlowMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });

    // --- CABELO BRANCO VOLUMOSO E ESPETADO ---
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.8, 0.24, 0.8, whiteHair, 0, 0.66, -0.02));
    locks.add(box(0.76, 0.48, 0.2, whiteHair, 0, 0.36, -0.34));

    // Espetos brancos no topo
    for (let i = -2; i <= 2; i++) {
      const spike = box(0.16, 0.26, 0.18, whiteHair, i * 0.14, 0.8, 0.02);
      spike.rotation.z = -i * 0.18;
      spike.rotation.x = -0.15;
      locks.add(spike);
    }
    // Franja branca caindo sobre a testa
    for (const [fx, len] of [
      [-0.24, 0.24],
      [-0.08, 0.28],
      [0.1, 0.26],
      [0.26, 0.22],
    ] as const) {
      locks.add(box(0.12, len, 0.11, whiteHair, fx, 0.58 - len * 0.3, 0.34));
    }
    // Mechas longas caindo pelos lados do rosto/ombro
    for (const side of [-1, 1]) {
      locks.add(box(0.15, 0.86, 0.28, whiteHair, side * 0.42, 0.16, -0.1));
      locks.add(box(0.13, 0.56, 0.16, whiteHair, side * 0.38, -0.06, 0.22));
    }

    // --- CHIFRES AZUIS DE ENERGIA COM FRAGMENTOS ---
    for (const side of [-1, 1]) {
      const hornGroup = new THREE.Group();
      hornGroup.position.set(side * 0.2, 0.68, 0.12);
      rig.head.add(hornGroup);

      // Base e ponta do chifre
      hornGroup.add(box(0.14, 0.24, 0.14, fire, 0, 0.12, 0));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 4), fire);
      tip.position.set(side * 0.03, 0.34, 0.02);
      tip.rotation.z = -side * 0.25;
      hornGroup.add(tip);

      // Fragmentos/fagulhas de fogo azul flutuando ao redor do chifre
      for (let f = 0; f < 3; f++) {
        hornGroup.add(box(0.06, 0.06, 0.06, tattooGlowMat, side * (0.1 + f * 0.04), 0.26 + f * 0.1, -0.04));
      }
    }

    // --- PEITORAL E ABDÔMEN: TATUAGENS 3D EM relevo/brilho ---
    // Espirais azuis nos dois peitorais (com material que acende na ultimate)
    for (const side of [-1, 1]) {
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 5, 12, Math.PI * 1.5), tattooGlowMat);
      ring1.position.set(side * 0.22, 1.76, 0.3);
      ring1.rotation.z = side * 0.4;
      rig.body.add(ring1);
    }
    // Faixas/chamas laterais no abdômen
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const mark = box(0.06, 0.22, 0.04, tattooGlowMat, side * (0.3 - i * 0.04), 1.44 - i * 0.16, 0.29);
        mark.rotation.z = side * 0.45;
        rig.body.add(mark);
      }
    }
    // Tatuagens também nas costas
    for (const x of [-0.22, -0.08, 0.08, 0.22]) {
      rig.body.add(box(0.05, 0.7, 0.04, tattooGlowMat, x, 1.65, -0.28));
    }

    // --- PUNHOS/ANTEBRAÇOS PRETOS ENROLADOS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.52, 0.32, 0.52, blackCloth, 0, -0.58, 0));
      arm.add(box(0.54, 0.06, 0.54, plastic(0x26242b), 0, -0.48, 0));
      arm.add(box(0.54, 0.06, 0.54, plastic(0x26242b), 0, -0.68, 0));
      // Faixa/veia de energia azul saindo do braço
      const armGlow = box(0.54, 0.05, 0.54, tattooGlowMat, 0, -0.4, 0);
      arm.add(armGlow);
    }

    // --- CALÇA PRETA LARGA COM CORDÃO BRANCO ---
    rig.body.add(box(0.98, 0.16, 0.58, blackCloth, 0, 1.06, 0));
    // Cordão branco e pontas na cintura
    rig.body.add(box(0.1, 0.22, 0.06, whiteTrim, -0.14, 1.0, 0.3));
    rig.body.add(box(0.1, 0.22, 0.06, whiteTrim, 0.14, 1.0, 0.3));
    // Faixa/cordão comprido caindo no centro
    rig.body.add(box(0.14, 0.46, 0.06, blackCloth, 0, 0.82, 0.3));

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.52, 0.74, 0.54, blackCloth, 0, -0.46, 0));
      // Barra da calça presa no tornozelo
      leg.add(box(0.46, 0.14, 0.48, plastic(0x121116), 0, -0.86, 0));
      // Pés descalços
      leg.add(box(0.4, 0.14, 0.5, skinMat, 0, -1.0, 0.06));
      for (let t = -1; t <= 1; t++) {
        leg.add(box(0.1, 0.1, 0.14, skinMat, t * 0.13, -1.0, 0.33));
      }
    }

    // --- CHAMAS DE FOGO AZUL NAS MÃOS ---
    const flames: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 5), fire);
      flame.position.set(0, -0.22, 0.04);
      flame.rotation.x = Math.PI;
      hand.add(flame);
      flames.push(flame);
    }

    // --- PRANCHA DE FOGO AZUL (status "prancha") ---
    const board = new THREE.Group();
    board.add(
      box(0.75, 0.08, 2.1, plastic(0x0f172a)),
      box(0.6, 0.05, 1.9, fire, 0, -0.06, 0),
      box(0.3, 0.3, 0.5, fire, 0, -0.1, -1.15),
    );
    board.visible = false;
    rig.root.add(board);

    ward(rig, "pane", BLUE, 0x0ea5e9);

    const torsoMats = (
      Array.isArray(rig.torso.material) ? rig.torso.material : [rig.torso.material]
    ) as THREE.MeshToonMaterial[];
    const headMesh = rig.head.children[0] as THREE.Mesh;
    const headMats = (
      Array.isArray(headMesh.material) ? headMesh.material : [headMesh.material]
    ) as THREE.MeshToonMaterial[];
    const bodyMats = [...new Set([...rig.skinMats, ...torsoMats, ...headMats, skinMat])];
    const base = bodyMats.map((m) => m.color.clone());
    const black = new THREE.Color(0x121216);
    let dark = 0;

    return (f, time, dt) => {
      const excalibur = f.statuses.some((s) => s.kind === "excalibur");
      const weak = f.statuses.some((s) => s.kind === "exausto");
      dark += ((excalibur ? 1 : 0) - dark) * (1 - Math.exp(-8 * dt));

      // Excalibur (Ultimate): o corpo escurece e TODAS as tatuagens brilham intensamente
      bodyMats.forEach((m, i) => {
        const b = base[i];
        if (b) m.color.copy(b).lerp(black, dark);
      });

      // Intensidade de todas as tatuagens/chifres/chamas conforme a ultimate
      const pulse = Math.sin(time * 8) * 0.35;
      tattooGlowMat.emissiveIntensity = weak ? 0.3 : 1.8 + dark * 3.2 + pulse;
      fire.emissiveIntensity = weak ? 0.35 : 1.5 + dark * 2.6 + pulse * 0.7;

      const fly = f.statuses.some((s) => s.kind === "prancha");
      board.visible = fly;
      board.position.y = -0.12 + Math.sin(time * 6) * 0.04;
      board.rotation.z = Math.sin(time * 3) * 0.08;

      sashHang(f, time);
      for (const fl of flames) {
        fl.scale.set(1, 0.8 + Math.sin(time * 16 + fl.id) * 0.25 + dark * 0.6, 1);
      }

      locks.rotation.z = Math.sin(time * 2.4) * 0.025;
    };

    function sashHang(f: { speedNow: number }, _time: number) {
      // Pequena animação da ponta do cordão da calça com a velocidade
      const sash = rig.body.children[rig.body.children.length - 1];
      if (sash) sash.rotation.x = -Math.min(0.5, f.speedNow * 0.04);
    }
  },
};
