import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, belt, blade, boots, eyes, hair, ward } from "./helpers";

/** Darkkano: samurai sombrio que controla os próprios fios de cabelo como armas. */
export const darkkanoLook: LookDef = {
  frame: "strong", // Ombros e braços mais musculosos como na imagem
  scale: 0.96,
  skin: 0xe3c7b0,
  torso: 0x141218,
  arms: 0xe3c7b0, // Braços nus com tatuagens
  legs: 0x0e0d12,

  face(ctx, s) {
    ctx.fillStyle = "#e3c7b0";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas grossas e sérias
    ctx.fillStyle = "#18151c";
    ctx.fillRect(s * 0.14, s * 0.34, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.34, s * 0.24, s * 0.055);

    // Olhos roxos brilhantes / Sharingan sombrio
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#17091f";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.11);
      ctx.fillStyle = "#c084fc";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.07);
      ctx.fillStyle = "#f3e8ff";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.06, s * 0.05);
      ctx.fillStyle = "#2e1065";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e boca séria
    ctx.fillStyle = "#b8977e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.fillStyle = "#8a6654";
    ctx.fillRect(s * 0.39, s * 0.72, s * 0.22, s * 0.035);

    // Cabelo cacheado caindo sobre a testa e laterais
    ctx.fillStyle = "#141218";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.08 + i * 0.15), 0, s * 0.12, s * (0.2 + (i % 2) * 0.09));
    }
    ctx.fillRect(0, 0, s * 0.16, s * 0.65);
    ctx.fillRect(s * 0.84, 0, s * 0.16, s * 0.65);

    // Tatuagem/pintura escura no pescoço
    ctx.strokeStyle = "#2b2633";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.42, s * 0.88);
    ctx.lineTo(s * 0.5, s * 0.98);
    ctx.lineTo(s * 0.58, s * 0.88);
    ctx.stroke();
  },

  chest(ctx, s) {
    // Regata preta com decote
    ctx.fillStyle = "#e3c7b0";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#16141b";
    ctx.fillRect(0, s * 0.22, s, s * 0.78);
    // Alças da regata
    ctx.fillRect(s * 0.12, 0, s * 0.16, s * 0.5);
    ctx.fillRect(s * 0.72, 0, s * 0.16, s * 0.5);
    // Colar de corrente prateada com pingente roxo
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, 0);
    ctx.lineTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.76, 0);
    ctx.stroke();
    // Pingente losango roxo
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(s * 0.46, s * 0.26, s * 0.08, s * 0.12);
    ctx.fillStyle = "#e9d5ff";
    ctx.fillRect(s * 0.48, s * 0.29, s * 0.04, s * 0.06);
    // Corrente diagonal no peito
    ctx.strokeStyle = "#6b7280";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.35);
    ctx.lineTo(s * 0.85, s * 0.88);
    ctx.stroke();
  },

  sleeve(ctx, s) {
    // Braço nu com tatuagem tribal escura no ombro/bíceps
    ctx.fillStyle = "#e3c7b0";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#2e2833";
    ctx.lineWidth = s * 0.03;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * (0.18 + i * 0.16), s * 0.15);
      ctx.lineTo(s * (0.28 + i * 0.16), s * 0.45);
      ctx.lineTo(s * (0.18 + i * 0.16), s * 0.75);
      ctx.stroke();
    }
  },

  build(rig) {
    costume(rig, "darkkano", 0x141218, 0x655370);

    const skinMat = plastic(0xe3c7b0);
    const blackCloth = plastic(0x15131c, { roughness: 0.9 });
    const darkLeather = plastic(0x1e1a24, { roughness: 0.8 });
    const steel = plastic(0x8c929e, { metalness: 0.8, roughness: 0.3 });
    const goldMat = plastic(0xc79b46, { metalness: 0.7, roughness: 0.3 });
    const purpleGem = new THREE.MeshStandardMaterial({
      color: 0x4a1275,
      emissive: 0xa855f7,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    const hairMat = plastic(0x121016);

    // --- CABELO LONGO E VOLUMOSO + COQUE + HASTE (KANZASHI) ---
    const locks = hair(rig, 0x121016, 2.15, true);

    // Volume extra de cabelo cacheado descendo pelas costas
    rig.head.add(box(0.78, 0.24, 0.78, hairMat, 0, 0.64, -0.02));
    rig.head.add(box(0.76, 0.95, 0.26, hairMat, 0, 0.08, -0.34));
    for (const side of [-1, 1]) {
      rig.head.add(box(0.18, 0.88, 0.28, hairMat, side * 0.42, 0.1, -0.16));
    }
    // Mechas caindo na frente dos ombros
    rig.head.add(box(0.1, 0.72, 0.1, hairMat, -0.3, -0.08, 0.26));
    rig.head.add(box(0.1, 0.72, 0.1, hairMat, 0.3, -0.08, 0.26));

    // Coque no topo e haste metálica com fio/pingente caindo do lado esquerdo
    rig.head.add(box(0.36, 0.22, 0.36, hairMat, -0.08, 0.82, -0.08));
    const pin = box(0.06, 0.06, 0.56, steel, -0.26, 0.8, -0.06);
    pin.rotation.z = 1.15;
    rig.head.add(pin);
    rig.head.add(box(0.03, 0.28, 0.03, steel, -0.46, 0.64, -0.06));
    const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), steel);
    pinTip.position.set(-0.46, 0.46, -0.06);
    pinTip.rotation.z = Math.PI;
    rig.head.add(pinTip);

    // Brincos de gema roxa
    for (const side of [-1, 1]) {
      rig.head.add(box(0.04, 0.18, 0.04, steel, side * 0.39, 0.18, 0.14));
      rig.head.add(box(0.06, 0.08, 0.06, purpleGem, side * 0.39, 0.06, 0.14));
    }

    // --- REGATA PRETA, COLAR E CORRENTE PEITORAL ---
    rig.body.add(box(0.92, 0.76, 0.52, blackCloth, 0, 1.48, 0));
    // Colar com pingente roxo
    rig.body.add(box(0.42, 0.06, 0.06, steel, 0, 1.88, 0.28));
    rig.body.add(box(0.1, 0.14, 0.06, purpleGem, 0, 1.78, 0.3));
    // Corrente diagonal no peito
    const chestChain = box(0.04, 0.85, 0.05, steel, 0.04, 1.5, 0.29);
    chestChain.rotation.z = -0.65;
    rig.body.add(chestChain);

    // --- BRAÇOS MUSCULOSOS, FAIXAS E ANÉIS ---
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      const hand = side < 0 ? rig.handR : rig.handL;
      // Faixas pretas enroladas no antebraço
      arm.add(box(0.52, 0.24, 0.52, blackCloth, 0, -0.52, 0));
      arm.add(box(0.5, 0.08, 0.5, darkLeather, 0, -0.46, 0));
      // Anel/armadura de metal nas mãos
      hand.add(box(0.2, 0.08, 0.46, steel, side * 0.14, 0.04, 0.08));
    }

    // --- CINTO, CORRENTES E HAKAMA (SAIA PLISSADA) ---
    rig.body.add(box(0.98, 0.16, 0.58, darkLeather, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.18, 0.6, steel, 0, 1.06, 0.01)); // Fivela central

    // Correntes penduradas na cintura com pingentes
    for (const x of [-0.28, 0.0, 0.26]) {
      rig.body.add(box(0.04, 0.34, 0.04, steel, x, 0.86, 0.3));
    }
    rig.body.add(box(0.08, 0.12, 0.06, purpleGem, -0.18, 0.66, 0.3));
    rig.body.add(box(0.07, 0.12, 0.06, steel, 0.12, 0.68, 0.3));

    // Faixa roxa comprida caindo pela perna direita
    rig.body.add(box(0.14, 0.72, 0.06, plastic(0x5b1d8a), 0.34, 0.66, 0.28));

    // Saia/Hakama preto plissado até os joelhos
    rig.body.add(box(0.94, 0.58, 0.58, blackCloth, 0, 0.72, 0));
    for (let i = -2; i <= 2; i++) {
      rig.body.add(box(0.14, 0.62, 0.62, darkLeather, i * 0.18, 0.7, 0));
    }

    // --- BOTAS PRETAS ALTAS COM TIRAS ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.52, 0.52, blackCloth, 0, -0.64, 0.02));
      for (let s = 0; s < 3; s++) {
        leg.add(box(0.53, 0.08, 0.55, darkLeather, 0, -0.52 - s * 0.16, 0.02));
      }
    }

    // --- KATANA NA CINTURA (BAINHA ROXA/PRETA COM DETALHES DOURADOS) ---
    const sheathGroup = new THREE.Group();
    sheathGroup.position.set(0.48, 1.02, -0.12);
    sheathGroup.rotation.x = 0.45;
    sheathGroup.rotation.z = -0.25;
    // Bainha
    sheathGroup.add(box(0.1, 0.12, 1.35, plastic(0x281838), 0, 0, -0.45));
    // Cabo enrolado em roxo/ouro
    sheathGroup.add(box(0.09, 0.11, 0.55, plastic(0x4c1d95), 0, 0, 0.5));
    sheathGroup.add(box(0.12, 0.14, 0.08, goldMat, 0, 0, 0.22)); // Guarda (Tsuba)
    sheathGroup.add(box(0.11, 0.13, 0.06, goldMat, 0, 0, 0.78)); // Pomo
    rig.body.add(sheathGroup);

    // Katana na mão direita (quando desembainhada)
    rig.handR.add(blade(0xc4b5fd, 2.2, 0.13));

    // --- CABELO-CHICOTE (Animação "whip") ---
    const lash = new THREE.Group();
    lash.position.set(0, 2.8, -0.3);
    const whipMat = plastic(0x180d22);
    const whip: THREE.Group[] = [];
    let anchor: THREE.Object3D = lash;
    for (let i = 0; i < 8; i++) {
      const segment = new THREE.Group();
      if (i > 0) segment.position.z = 0.7;
      segment.add(box(0.22 - i * 0.022, 0.1, 0.75, whipMat, 0, 0, 0.35));
      anchor.add(segment);
      whip.push(segment);
      anchor = segment;
    }
    rig.root.add(lash);

    // --- ESCUDO/PAREDE DE CABELO (Ward "wall") ---
    ward(rig, "wall", 0x2a1838, 0x0c0c10);

    return (f, time) => {
      const isWhip = f.anim.name === "whip";
      const isDash = f.anim.name === "hairdash";

      lash.visible = isWhip;
      lash.rotation.y = Math.sin(f.anim.t * 12) * 0.9;
      for (let i = 0; i < whip.length; i++) {
        const piece = whip[i];
        if (piece) {
          piece.rotation.y = Math.sin(f.anim.t * 14 - i * 0.65) * 0.22;
          piece.rotation.x = Math.cos(f.anim.t * 12 - i * 0.5) * 0.12;
        }
      }

      locks.rotation.x = isDash ? 0.35 : 0;
      locks.rotation.z = Math.sin(time * 2) * 0.04;
      purpleGem.emissiveIntensity = 1.4 + Math.sin(time * 4) * 0.3;
    };
  },
};
