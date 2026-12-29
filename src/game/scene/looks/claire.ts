import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { costume } from "./helpers";

const SKIN = 0xf3dcd4;
const COAT = 0x3b162e;       // Roxo escuro do vestido
const HAIR = 0xb81d3a;       // Vermelho mais profundo
const BLOOD = 0xff1e3c;
const CRYSTAL = 0xe6193e;    // Vermelho cristalino

function veins(ctx: CanvasRenderingContext2D, s: number, seed: number, count: number): void {
  let a = seed;
  const rnd = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    let x = rnd() * s;
    let y = rnd() * s * 0.25;
    ctx.strokeStyle = i % 2 ? "rgba(210,20,40,0.9)" : "rgba(130,10,50,0.75)";
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 8; j++) {
      x += (rnd() - 0.5) * s * 0.24;
      y += s * 0.11;
      ctx.lineTo(x, y);
      if (rnd() < 0.45) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - 0.5) * s * 0.22, y + s * 0.07);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }
}

function runeTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    const c = s / 2;
    ctx.strokeStyle = "#f5d77f";
    ctx.fillStyle = "#f5d77f";
    ctx.lineWidth = 8;
    for (const r of [0.46, 0.34]) {
      ctx.beginPath();
      ctx.arc(c, c, s * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (const rot of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const an = rot + (i * Math.PI * 2) / 3;
        const x = c + Math.cos(an) * s * 0.35;
        const y = c + Math.sin(an) * s * 0.35;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(c, c, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  });
}

export const claireLook: LookDef = {
  frame: "slender",
  scale: 0.8,
  skin: SKIN,
  torso: COAT,
  arms: SKIN, // Braços nus como na imagem
  legs: 0x1c1420,
  face(ctx, s) {
    // Rosto normal (sem veias na forma base)
    ctx.fillStyle = "#f3dcd4";
    ctx.fillRect(0, 0, s, s);
    // Sobrancelhas sérias
    ctx.fillStyle = "#6e111e";
    ctx.fillRect(s * 0.2, s * 0.34, s * 0.22, s * 0.05);
    ctx.fillRect(s * 0.58, s * 0.34, s * 0.22, s * 0.05);
    // Olhos âmbar
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#1a0a10";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.14);
      ctx.fillStyle = "#f5a623";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.10);
      ctx.fillStyle = "#1a0a10";
      ctx.fillRect(s * (x - 0.02), s * 0.44, s * 0.04, s * 0.08);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.06), s * 0.44, s * 0.03, s * 0.03);
    }
    // Boca neutra
    ctx.strokeStyle = "#9e4b4b";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.4, s * 0.72);
    ctx.lineTo(s * 0.6, s * 0.72);
    ctx.stroke();
    // Cabelo frontal
    ctx.fillStyle = "#b81d3a";
    ctx.fillRect(0, 0, s, s * 0.26);
    ctx.fillRect(0, 0, s * 0.15, s * 0.62);
    ctx.fillRect(s * 0.85, 0, s * 0.15, s * 0.62);
  },
  chest(ctx, s) {
    // Decote do vestido roxo
    ctx.fillStyle = "#3b162e";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#f3dcd4";
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.5, s * 0.26);
    ctx.lineTo(s * 0.68, 0);
    ctx.fill();
    // Pele das laterais/ombros
    ctx.fillStyle = "#f3dcd4";
    ctx.fillRect(0, 0, s * 0.14, s * 0.35);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.35);
  },
  sleeve(ctx, s) {
    // Na forma Ultimate as veias aparecem nos braços
    veins(ctx, s, 5, 6);
  },
  build(rig) {
    costume(rig, "claire", COAT, 0x9f6c58);

    const hairMat = plastic(HAIR);
    const whiteHairMat = plastic(0xf0eef2); // Mechas brancas na Ultimate
    const coatMat = plastic(COAT);
    const leatherMat = plastic(0x5c3a21, { roughness: 0.8 });
    const gold = plastic(0xe6c25a, { metalness: 0.7, roughness: 0.25 });
    const glassMat = plastic(0xffffff, { transparent: true, opacity: 0.45, roughness: 0.1 });
    const glowRed = new THREE.MeshStandardMaterial({
      color: 0x400008,
      emissive: 0xff1a3c,
      emissiveIntensity: 2.4,
      roughness: 0.2,
    });
    const glowYellow = new THREE.MeshStandardMaterial({
      color: 0x403000,
      emissive: 0xffc400,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    // --- CABELO BASE (Curto / Bob) ---
    const hairGroup = new THREE.Group();
    rig.head.add(hairGroup);
    hairGroup.add(box(0.72, 0.18, 0.72, hairMat, 0, 0.65, 0));
    hairGroup.add(box(0.72, 0.58, 0.15, hairMat, 0, 0.34, -0.3));
    hairGroup.add(box(0.12, 0.52, 0.58, hairMat, -0.34, 0.36, -0.02));
    hairGroup.add(box(0.12, 0.52, 0.58, hairMat, 0.34, 0.36, -0.02));
    // Franja
    const fringe = box(0.52, 0.14, 0.08, hairMat, 0, 0.54, 0.26);
    hairGroup.add(fringe);

    // --- ELEMENTOS EXCLUSIVOS DA ULTIMATE ---
    const ultimateGroup = new THREE.Group();
    rig.head.add(ultimateGroup);

    // Cabelo selvagem + mechas brancas
    const wildHair = plastic(0xa8132e);
    ultimateGroup.add(box(0.82, 0.24, 0.82, wildHair, 0, 0.72, -0.04));
    ultimateGroup.add(box(0.80, 0.75, 0.2, wildHair, 0, 0.28, -0.34));
    for (const side of [-1, 1]) {
      // Mechas brancas laterais
      const whiteStreak = box(0.14, 0.52, 0.64, whiteHairMat, side * 0.36, 0.32, 0.02);
      ultimateGroup.add(whiteStreak);
      // Espetos de cabelo
      for (let i = 0; i < 3; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.36, 4), wildHair);
        spike.position.set(side * (0.34 + i * 0.04), 0.45 - i * 0.12, -0.22);
        spike.rotation.z = side * (0.5 + i * 0.25);
        spike.rotation.x = -0.3;
        ultimateGroup.add(spike);
      }
    }

    // Presas e boca monstruosa
    const boneMat = plastic(0xf5ebe6);
    const teethGroup = new THREE.Group();
    rig.head.add(teethGroup);
    // Fileira de dentes superiores e inferiores
    for (const x of [-0.12, -0.04, 0.04, 0.12]) {
      const upperTooth = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.09, 4), boneMat);
      upperTooth.position.set(x, 0.16, 0.255);
      upperTooth.rotation.z = Math.PI;
      teethGroup.add(upperTooth);

      const lowerTooth = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.08, 4), boneMat);
      lowerTooth.position.set(x, 0.07, 0.255);
      teethGroup.add(lowerTooth);
    }
    // Presas caninas maiores
    for (const x of [-0.09, 0.09]) {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 4), boneMat);
      fang.position.set(x, 0.14, 0.265);
      fang.rotation.z = Math.PI;
      teethGroup.add(fang);
    }

    // Boca escura atrás dos dentes
    const mouthBg = box(0.34, 0.16, 0.04, plastic(0x1f0508), 0, 0.11, 0.245);
    teethGroup.add(mouthBg);

    // --- GARRAS DE CRISTAL VERMELHO (Ultimate) ---
    const crystalMat = new THREE.MeshStandardMaterial({
      color: CRYSTAL,
      emissive: 0x800018,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.3,
    });

    const clawsGroup = new THREE.Group();
    rig.body.add(clawsGroup);

    function buildCrystalArm(side: number, hand: THREE.Object3D, arm: THREE.Object3D) {
      const g = new THREE.Group();
      arm.add(g);

      // Placas de cristal subindo pelo antebraço
      for (let i = 0; i < 4; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 4), crystalMat);
        spike.position.set(side * (0.08 + (i % 2) * 0.06), -0.18 - i * 0.12, -0.04);
        spike.rotation.z = -side * 1.1;
        spike.rotation.x = -0.4;
        g.add(spike);
      }

      // Garras principais nos dedos (4 garras grandes curvadas)
      for (let f = 0; f < 4; f++) {
        const zOff = -0.12 + f * 0.09;
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.38, 4), crystalMat);
        claw.position.set(side * 0.04, -0.26, zOff);
        claw.rotation.x = Math.PI * 0.62; // Curvatura para frente
        claw.rotation.z = -side * 0.25;
        g.add(claw);

        // Fragmento menor na base do dedo
        const knuckle = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 4), crystalMat);
        knuckle.position.set(side * 0.12, -0.14, zOff);
        knuckle.rotation.z = -side * 1.3;
        g.add(knuckle);
      }
      // Poça/cristal no dorso da mão
      const backCrystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), crystalMat);
      backCrystal.position.set(0, -0.05, 0.05);
      backCrystal.scale.set(1, 1.2, 0.8);
      g.add(backCrystal);

      return g;
    }

    const clawArmL = buildCrystalArm(-1, rig.handL, rig.armL);
    const clawArmR = buildCrystalArm(1, rig.handR, rig.armR);

    // --- CAUDA DE CRISTAL SEGMENTADA (Ultimate) ---
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 0.95, -0.28); // Base na lombar
    rig.body.add(tailGroup);

    let currentParent: THREE.Object3D = tailGroup;
    for (let i = 0; i < 7; i++) {
      const seg = new THREE.Group();
      seg.position.set(0, 0, -0.16);
      if (i > 0) {
        seg.rotation.x = 0.18; // Curva natural para baixo
        seg.rotation.y = 0.15; // Curva lateral em S
      }
      const size = 0.14 - i * 0.012;
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(size, 0), crystalMat);
      core.scale.set(1, 0.9, 1.5);
      seg.add(core);

      // Espinhos de cristal na cauda
      if (i % 2 === 0) {
        const tSpike = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 4), crystalMat);
        tSpike.position.set(0, 0.08, -0.05);
        tSpike.rotation.x = -0.5;
        seg.add(tSpike);
      }
      currentParent.add(seg);
      currentParent = seg;
    }
    // Ferrão na ponta da cauda
    const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 4), crystalMat);
    tailTip.position.set(0, 0.02, -0.16);
    tailTip.rotation.x = -Math.PI / 2;
    currentParent.add(tailTip);

    // --- ACESSÓRIOS DO CINTO (Sempre visíveis) ---
    // Cinto de couro
    rig.body.add(box(1.08, 0.12, 0.58, leatherMat, 0, 1.1, 0));
    // Fivela
    rig.body.add(box(0.16, 0.14, 0.6, gold, 0, 1.1, 0));
    // Bolsa lateral esquerda
    rig.body.add(box(0.22, 0.26, 0.16, leatherMat, -0.44, 1.0, 0.18));
    // Pingente estrela de 6 pontas (Hexagrama) + frasco pequeno
    const runeMat = plastic(0xf5d77f, {
      map: runeTexture(),
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide,
    });
    const runePendant = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.22), runeMat);
    runePendant.position.set(-0.14, 0.92, 0.31);
    rig.body.add(runePendant);
    rig.body.add(box(0.05, 0.14, 0.05, glowRed, -0.14, 0.74, 0.31));

    // Frascos de poção brilhantes na direita (Vermelho, Laranja, Amarelo)
    const vialColors = [glowRed, glowYellow, glowYellow];
    vialColors.forEach((mat, idx) => {
      const vx = 0.16 + idx * 0.11;
      rig.body.add(box(0.09, 0.18, 0.09, mat, vx, 0.96, 0.31));
      rig.body.add(box(0.06, 0.08, 0.06, glassMat, vx, 1.09, 0.31)); // Gargalo
      rig.body.add(box(0.08, 0.04, 0.08, leatherMat, vx, 1.14, 0.31)); // Tampa
    });

    // Faixa vermelha pendurada na cintura (lado direito)
    rig.body.add(box(0.18, 0.68, 0.06, plastic(0x7a1222), 0.42, 0.72, 0.24));
    rig.body.add(box(0.18, 0.68, 0.06, plastic(0x7a1222), 0.42, 0.72, -0.24));

    // --- MEIAS E BOTAS ---
    for (const leg of [rig.legL, rig.legR]) {
      // Meia arrastão/rendada
      leg.add(box(0.54, 0.45, 0.54, plastic(0x3a2e35), 0, -0.55, 0));
      // Bota preta alta com fivelas
      leg.add(box(0.56, 0.48, 0.58, plastic(0x18141c), 0, -0.82, 0.02));
      leg.add(box(0.6, 0.08, 0.62, plastic(0x221c28), 0, -0.62, 0.02));
      leg.add(box(0.6, 0.08, 0.62, plastic(0x221c28), 0, -0.82, 0.02));
      leg.add(box(0.16, 0.1, 0.06, gold, 0, -0.72, 0.3));
    }

    // --- FERRAMENTAS DE MÃO (Forma Humana) ---
    const runeHandMat = plastic(0x9f102d, {
      map: runeTexture(),
      transparent: true,
      alphaTest: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const handRune = new THREE.Mesh(new THREE.PlaneGeometry(0.20, 0.20), runeHandMat);
    handRune.position.set(0, -0.06, 0.11);
    rig.handL.add(handRune);

    const tool = new THREE.Group();
    tool.add(box(0.12, 0.12, 0.5, plastic(0xdfe7ee, { metalness: 0.5, roughness: 0.2 }), 0, 0, 0.2));
    tool.add(box(0.08, 0.08, 0.3, glowRed, 0, 0, 0.2));
    tool.add(box(0.04, 0.1, 0.5, plastic(0xffffff, { metalness: 0.9, roughness: 0.15 }), 0, 0, 0.68));
    rig.handR.add(tool);

    const flask = new THREE.Group();
    flask.add(
      box(0.2, 0.26, 0.2, glowRed, 0, -0.14, 0.1),
      box(0.09, 0.12, 0.09, plastic(0xdfe7ee), 0, 0.05, 0.1),
      box(0.11, 0.05, 0.11, plastic(0x7a5230), 0, 0.13, 0.1)
    );
    rig.handR.add(flask);

    // --- CONTROLE DE ANIMAÇÃO / TRANSIÇÃO ---
    const baseSkin = new THREE.Color(SKIN);
    const ultSkin = new THREE.Color(0xd9384a);
    const baseHairColor = new THREE.Color(HAIR);

    let mix = 0;   // 0 = Humana, 1 = Ultimate (Chimera)
    let small = 0; // Estado criança

    return (f, time, dt) => {
      const isWolf = f.statuses.some((s) => s.kind === "wolf"); // Status da Ultimate
      const isChild = f.statuses.some((s) => s.kind === "child");

      mix += ((isWolf ? 1 : 0) - mix) * (1 - Math.exp(-9 * dt));
      small += ((isChild ? 1 : 0) - small) * (1 - Math.exp(-10 * dt));

      const ultActive = mix > 0.05;
      const posing = f.vars["versus"] === 1;

      // Escala suave dos elementos da Ultimate (crescem em vez de piscar)
      const ultScale = Math.max(0.001, mix);
      teethGroup.visible = ultActive;
      teethGroup.scale.setScalar(ultScale);

      ultimateGroup.visible = ultActive;
      ultimateGroup.scale.setScalar(ultScale);

      clawArmL.visible = ultActive;
      clawArmL.scale.setScalar(ultScale);
      clawArmR.visible = ultActive;
      clawArmR.scale.setScalar(ultScale);

      tailGroup.visible = ultActive;
      tailGroup.scale.setScalar(ultScale);

      // Balanço orgânico da cauda e pulso do brilho
      tailGroup.rotation.y = Math.sin(time * 3.5) * 0.18 * mix;
      tailGroup.rotation.x = Math.sin(time * 2.0) * 0.1 * mix;
      crystalMat.emissiveIntensity = 1.3 + Math.sin(time * 5) * 0.45;

      // Ferramentas somem na Ultimate
      tool.visible = mix < 0.25 && !posing;
      flask.visible = posing && mix < 0.25;

      // Proporções corporais na Ultimate (mais alta, ombros e braços mais largos)
      rig.grow = (1 + mix * 0.42) * (1 - small * 0.42);
      rig.head.scale.setScalar(1 + small * 0.35);
      tool.scale.setScalar(1 - small * 0.5);

      // Tórax mais definido na Ultimate
      rig.torso.scale.set(1 + mix * 0.24, 1 + mix * 0.06, 1 + mix * 0.18);
      rig.armL.scale.set(1 + mix * 0.38, 1 + mix * 0.08, 1 + mix * 0.38);
      rig.armR.scale.copy(rig.armL.scale);

      // Gradiente de cor da pele para o tom avermelhado da Ultimate
      for (const m of rig.skinMats) {
        if (m.map) {
          m.color.setHex(0xffffff).lerp(new THREE.Color(0xffb8c0), mix * 0.55);
        } else {
          m.color.copy(baseSkin).lerp(ultSkin, mix);
        }
      }

      // Cabelo transita para um tom mais escuro/sangue na Ultimate
      hairMat.color.copy(baseHairColor).lerp(new THREE.Color(0x7a0c22), mix);
    };
  },
};
