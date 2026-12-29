import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, belt, blade, boots, eyes, glow, hair } from "./helpers";

const SKIN = 0xeccfb6;
const SHIRT_KHAKI = 0xc2b28f;
const PANTS_BROWN = 0x5c4028;
const LEATHER = 0x4a3220;
const LEATHER_DARK = 0x2e1f14;
const HAIR_BROWN = 0x3b2416;
const SILVER = 0x9ca3af;

export const bruceLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: SKIN,
  torso: SHIRT_KHAKI,
  arms: SHIRT_KHAKI,
  legs: PANTS_BROWN,

  face(ctx, s) {
    ctx.fillStyle = "#eccfb6";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas grossas castanhas
    ctx.fillStyle = "#2e1b10";
    ctx.fillRect(s * 0.14, s * 0.35, s * 0.26, s * 0.055);
    ctx.fillRect(s * 0.6, s * 0.35, s * 0.26, s * 0.055);

    // Olhos castanhos sérios
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#1c1410";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.08);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.05);
      ctx.fillStyle = "#4a2e1b";
      ctx.fillRect(s * (x - 0.03), s * 0.43, s * 0.06, s * 0.05);
      ctx.fillStyle = "#141010";
      ctx.fillRect(s * (x - 0.015), s * 0.43, s * 0.03, s * 0.05);
    }

    // Nariz
    ctx.fillStyle = "#c9a68a";
    ctx.fillRect(s * 0.47, s * 0.52, s * 0.06, s * 0.1);

    // Barba cheia e bigode castanho-escuro
    ctx.fillStyle = "#332014";
    ctx.fillRect(0, s * 0.62, s * 0.18, s * 0.38); // Costeleta/lado esq
    ctx.fillRect(s * 0.82, s * 0.62, s * 0.18, s * 0.38); // Costeleta/lado dir
    ctx.fillRect(s * 0.14, s * 0.76, s * 0.72, s * 0.24); // Barba inferior cheia
    ctx.fillRect(s * 0.24, s * 0.66, s * 0.52, s * 0.09); // Bigode grosso
    ctx.fillRect(s * 0.32, s * 0.58, s * 0.36, s * 0.08); // Ligação com costeletas

    // Boca séria no meio da barba
    ctx.fillStyle = "#6b4430";
    ctx.fillRect(s * 0.4, s * 0.75, s * 0.2, s * 0.035);

    // Cabelo castanho volumoso na testa e laterais
    ctx.fillStyle = "#3b2416";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.06 + i * 0.155), 0, s * 0.13, s * (0.22 + (i % 2) * 0.09));
    }
    ctx.fillRect(0, 0, s * 0.14, s * 0.58);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.58);
  },

  chest(ctx, s) {
    // Camisa caqui/bege de explorador
    ctx.fillStyle = "#c2b28f";
    ctx.fillRect(0, 0, s, s);

    // Decote em V aberto mostrando pele e pelos no peito
    ctx.fillStyle = "#eccfb6";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.26);
    ctx.lineTo(s * 0.66, 0);
    ctx.fill();

    // Pelos sutis no decote
    ctx.strokeStyle = "#5c3d28";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.44, s * 0.14);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.moveTo(s * 0.56, s * 0.14);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.stroke();

    // Gola da camisa
    ctx.fillStyle = "#a89874";
    ctx.fillRect(s * 0.24, 0, s * 0.1, s * 0.22);
    ctx.fillRect(s * 0.66, 0, s * 0.1, s * 0.22);

    // Fechamento central com botões metálicos
    ctx.fillStyle = "#8c7d5c";
    ctx.fillRect(s * 0.48, s * 0.24, s * 0.04, s * 0.76);
    ctx.fillStyle = "#7c8591";
    for (const y of [0.34, 0.5, 0.66, 0.82]) {
      ctx.fillRect(s * 0.46, s * y, s * 0.08, s * 0.04);
    }

    // Dois bolsos frontais no peito com abas
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 0.16 : 0.6;
      ctx.fillStyle = "#b0a07c";
      ctx.fillRect(s * bx, s * 0.36, s * 0.24, s * 0.24);
      ctx.fillStyle = "#a1916d";
      ctx.fillRect(s * bx, s * 0.36, s * 0.24, s * 0.08); // Aba do bolso
      ctx.strokeStyle = "#8c7d5c";
      ctx.lineWidth = s * 0.02;
      ctx.strokeRect(s * bx, s * 0.36, s * 0.24, s * 0.24);
    }
  },

  sleeve(ctx, s) {
    // Manga caqui dobrada/arregaçada
    ctx.fillStyle = "#c2b28f";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#a89874";
    ctx.fillRect(0, s * 0.55, s, s * 0.45);
  },

  build(rig) {
    costume(rig, "bruce", SHIRT_KHAKI, LEATHER);

    const skinMat = plastic(SKIN);
    const shirtMat = plastic(SHIRT_KHAKI, { roughness: 0.9 });
    const shirtDark = plastic(0xa89874, { roughness: 0.9 });
    const pantsMat = plastic(PANTS_BROWN, { roughness: 0.85 });
    const leatherMat = plastic(LEATHER, { roughness: 0.85 });
    const leatherDark = plastic(LEATHER_DARK, { roughness: 0.85 });
    const silverMat = plastic(SILVER, { metalness: 0.75, roughness: 0.3 });
    const hairMat = plastic(HAIR_BROWN, { roughness: 0.9 });
    const goldMat = plastic(0xd4a437, { metalness: 0.7, roughness: 0.3 });

    // --- CABELO CASTANHO VOLUMOSO E BARBA 3D ---
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.8, 0.24, 0.8, hairMat, 0, 0.66, -0.02));
    locks.add(box(0.76, 0.52, 0.22, hairMat, 0, 0.34, -0.34));

    // Cachos/ondas no topo
    for (let i = -2; i <= 2; i++) {
      const tuft = box(0.16, 0.26, 0.18, hairMat, i * 0.14, 0.8, 0.02);
      tuft.rotation.z = -i * 0.18;
      locks.add(tuft);
    }
    // Franja caindo sobre a testa
    for (const [fx, len] of [
      [-0.24, 0.22],
      [-0.08, 0.26],
      [0.1, 0.24],
      [0.26, 0.2],
    ] as const) {
      locks.add(box(0.12, len, 0.11, hairMat, fx, 0.58 - len * 0.3, 0.34));
    }
    // Cabelo lateral descendo até o maxilar
    for (const side of [-1, 1]) {
      locks.add(box(0.16, 0.62, 0.3, hairMat, side * 0.42, 0.24, -0.1));
      locks.add(box(0.14, 0.42, 0.2, hairMat, side * 0.4, 0.0, 0.08));
    }

    // Barba cheia 3D
    rig.head.add(box(0.64, 0.16, 0.12, hairMat, 0, 0.05, 0.32)); // Barba inferior
    rig.head.add(box(0.44, 0.08, 0.1, hairMat, 0, 0.15, 0.34)); // Bigode
    for (const side of [-1, 1]) {
      rig.head.add(box(0.12, 0.3, 0.16, hairMat, side * 0.33, 0.14, 0.24)); // Costeletas
    }

    // --- CAMISA CAQUI COM BOLSOS E GOLA ---
    rig.body.add(box(0.94, 0.8, 0.56, shirtMat, 0, 1.48, 0));
    // Gola aberta em V
    for (const side of [-1, 1]) {
      const collar = box(0.18, 0.22, 0.1, shirtDark, side * 0.22, 1.84, 0.26);
      collar.rotation.z = -side * 0.35;
      rig.body.add(collar);
    }
    // Pele do decote
    rig.body.add(box(0.24, 0.22, 0.1, skinMat, 0, 1.82, 0.25));

    // Dois bolsos frontais com abas
    for (const side of [-1, 1]) {
      rig.body.add(box(0.26, 0.24, 0.08, shirtDark, side * 0.24, 1.6, 0.28));
      rig.body.add(box(0.26, 0.08, 0.09, shirtMat, side * 0.24, 1.68, 0.29));
    }

    // Mangas arregaçadas nos braços
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.52, 0.32, 0.52, shirtMat, 0, -0.12, 0));
      arm.add(box(0.54, 0.08, 0.54, shirtDark, 0, -0.26, 0));
    }

    // --- BRAÇADEIRAS DE COURO NOS ANTEBRAÇOS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.5, 0.28, 0.5, leatherMat, 0, -0.56, 0));
      arm.add(box(0.52, 0.06, 0.52, leatherDark, 0, -0.44, 0));
      arm.add(box(0.52, 0.06, 0.52, leatherDark, 0, -0.56, 0));
      arm.add(box(0.52, 0.06, 0.52, leatherDark, 0, -0.68, 0));
    }
    // Pulseira dourada no pulso esquerdo
    rig.handL.add(box(0.46, 0.06, 0.46, goldMat, 0, 0.02, 0));

    // --- CINTO, FIVELA E COLDRE/CALÇA CARGO ---
    rig.body.add(box(1.0, 0.16, 0.6, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.22, 0.18, 0.62, silverMat, 0, 1.06, 0.01));

    // Alças/fivelas penduradas na cintura
    for (const side of [-1, 1]) {
      rig.body.add(box(0.12, 0.14, 0.06, silverMat, side * 0.24, 0.94, 0.3));
    }

    // Coldre/bolsa lateral de couro
    rig.body.add(box(0.22, 0.34, 0.22, leatherMat, -0.44, 0.82, 0.14));
    rig.body.add(box(0.24, 0.1, 0.24, leatherDark, -0.44, 0.94, 0.14));

    // --- PERNAS: CALÇA CARGO COM BOLSOS, TIRAS E JOELHEIRAS ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.66, 0.52, pantsMat, 0, -0.3, 0));

      // Tira com fivela prateada na coxa
      leg.add(box(0.52, 0.1, 0.54, leatherMat, 0, -0.28, 0));
      leg.add(box(0.12, 0.12, 0.06, silverMat, 0, -0.28, 0.28));

      // Bolso lateral cargo
      leg.add(box(0.14, 0.26, 0.24, leatherDark, 0.26, -0.38, 0.04));
      leg.add(box(0.14, 0.26, 0.24, leatherDark, -0.26, -0.38, 0.04));

      // Joelheira acolchoada de couro
      leg.add(box(0.28, 0.24, 0.1, leatherMat, 0, -0.56, 0.27));

      // Bota marrom robusta com detalhes/fivelas
      leg.add(box(0.54, 0.44, 0.58, leatherDark, 0, -0.82, 0.02));
      leg.add(box(0.56, 0.1, 0.62, leatherMat, 0, -0.96, 0.04));
      leg.add(box(0.12, 0.14, 0.06, silverMat, 0.26, -0.72, 0.1));
      // Detalhe frontal da bota
      leg.add(box(0.28, 0.16, 0.06, leatherMat, 0, -0.78, 0.3));
    }

    // --- ARMAS: ESPADA, ESCUDO E PISTOLAS (mantidos com visibilidade controlada) ---
    const sword = blade(0xcbd5e1, 1.8, 0.2);
    rig.handR.add(sword);

    const shield = new THREE.Group();
    shield.add(box(0.7, 0.85, 0.12, silverMat, 0.15, 0, 0.18));
    shield.add(box(0.58, 0.7, 0.04, plastic(0x25384e), 0.15, 0, 0.26));
    shield.add(box(0.2, 0.2, 0.06, plastic(0xfbbf24), 0.15, 0, 0.31));
    rig.handL.add(shield);

    const pistols: THREE.Group[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const gun = new THREE.Group();
      gun.add(box(0.14, 0.18, 0.62, silverMat, 0, 0.04, 0.3));
      gun.add(box(0.13, 0.32, 0.15, plastic(0x231c1c), 0, -0.1, 0.04));
      hand.add(aimed(gun));
      pistols.push(gun);
    }

    // --- CHIFRES DO PACTO ---
    const horns = new THREE.Group();
    const red = glow(0xef4444);
    for (const side of [-1, 1]) {
      const horn = box(0.18, 0.52, 0.18, red, side * 0.27, 0.78, 0);
      horn.rotation.z = -side * 0.4;
      horns.add(horn);
    }
    rig.head.add(horns);

    return (f, time) => {
      const shoot = f.anim.name === "shoot";
      sword.visible = !shoot;
      shield.visible = !shoot;
      for (const gun of pistols) gun.visible = shoot;

      const pact = f.statuses.some((s) => s.kind === "pacto");
      horns.visible = pact;
      red.emissiveIntensity = 2 + Math.sin(time * 9) * 0.7;

      for (const m of rig.skinMats) {
        m.color.set(pact ? 0xd76a6a : m.map ? 0xffffff : SKIN);
      }

      locks.rotation.z = Math.sin(time * 2.2) * 0.02;
    };
  },
};
