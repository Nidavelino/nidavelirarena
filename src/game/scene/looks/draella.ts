import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, belt, blade, boots, eyes, hair } from "./helpers";

const SKIN = 0xf3dcc8;
const LEATHER_DARK = 0x362b22;
const LEATHER_MID = 0x5c432e;
const LEATHER_LIGHT = 0x7a5a3c;
const HAIR_ORANGE = 0xb83b10;

export const draellaLook: LookDef = {
  frame: "slender",
  scale: 0.96, // Estatura élfica esguia e ágil
  skin: SKIN,
  torso: LEATHER_DARK,
  arms: LEATHER_DARK,
  legs: 0x2b2119,

  face(ctx, s) {
    ctx.fillStyle = "#f3dcc8";
    ctx.fillRect(0, 0, s, s);

    // Olhos azuis/acinzentados calmos e expressão séria
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#2a1d17";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.06); // Cílios/sobrancelha
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.09), s * 0.45, s * 0.18, s * 0.08);
      ctx.fillStyle = "#4b6b88"; // Íris azulada
      ctx.fillRect(s * (x - 0.05), s * 0.45, s * 0.1, s * 0.08);
      ctx.fillStyle = "#141820";
      ctx.fillRect(s * (x - 0.015), s * 0.46, s * 0.03, s * 0.06);
    }

    // Sobrancelhas ruivas
    ctx.fillStyle = "#8c2d0c";
    ctx.fillRect(s * 0.18, s * 0.35, s * 0.22, s * 0.04);
    ctx.fillRect(s * 0.6, s * 0.35, s * 0.22, s * 0.04);

    // Nariz e boca neutra
    ctx.fillStyle = "#d4b39c";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.09);
    ctx.fillStyle = "#a86e62";
    ctx.fillRect(s * 0.41, s * 0.72, s * 0.18, s * 0.03);

    // Sardinhas (freckles) nas bochechas
    ctx.fillStyle = "#bd8a6e";
    for (const [fx, fy] of [
      [0.22, 0.58],
      [0.28, 0.61],
      [0.72, 0.58],
      [0.78, 0.61],
    ] as const) {
      ctx.fillRect(s * fx, s * fy, s * 0.025, s * 0.025);
    }

    // Cabelo ruivo ondulado emoldurando o rosto
    ctx.fillStyle = "#b83b10";
    ctx.fillRect(0, 0, s, s * 0.25);
    ctx.fillRect(0, 0, s * 0.14, s * 0.85);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.85);
  },

  chest(ctx, s) {
    // Túnica/colete de couro marrom escuro com capuz/lenço grosso no pescoço
    ctx.fillStyle = "#3b2f26";
    ctx.fillRect(0, 0, s, s);

    // Gola/lenço escuro enrolado no pescoço
    ctx.fillStyle = "#26201c";
    ctx.fillRect(0, 0, s, s * 0.34);

    // Tiras de couro cruzadas no peito com fivela metálica
    ctx.strokeStyle = "#6b4c32";
    ctx.lineWidth = s * 0.085;
    ctx.beginPath();
    ctx.moveTo(s * 0.12, s * 0.32);
    ctx.lineTo(s * 0.85, s * 0.88);
    ctx.moveTo(s * 0.88, s * 0.32);
    ctx.lineTo(s * 0.15, s * 0.88);
    ctx.stroke();

    // Fivela central
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.42, s * 0.48, s * 0.16, s * 0.14);
    ctx.fillStyle = "#3b2f26";
    ctx.fillRect(s * 0.46, s * 0.52, s * 0.08, s * 0.06);

    // Fivelas/botões verticais na túnica
    ctx.fillStyle = "#7c828c";
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(s * 0.47, s * (0.66 + i * 0.1), s * 0.06, s * 0.04);
    }
  },

  sleeve(ctx, s) {
    // Mangas de couro/couro com faixas listradas
    ctx.fillStyle = "#4a382b";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#2d221a";
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(0, s * (0.15 + i * 0.22), s, s * 0.08);
    }
  },

  build(rig) {
    costume(rig, "draella", 0x362b22, 0x5c432e);

    const skin = plastic(SKIN);
    const darkCloth = plastic(0x332922, { roughness: 0.9 });
    const leather = plastic(0x5c432e, { roughness: 0.8 });
    const lightLeather = plastic(0x7a5a3c, { roughness: 0.8 });
    const metal = plastic(0x9ba1ab, { metalness: 0.75, roughness: 0.35 });
    const hairMat = plastic(HAIR_ORANGE, { roughness: 0.85 });
    const hairDark = plastic(0x8c280a, { roughness: 0.85 });

    // --- ORELHAS ÉLFICAS LONGAS E PONTUDAS ---
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 4), skin);
      ear.position.set(side * 0.42, 0.4, 0.02);
      ear.rotation.z = -side * Math.PI * 0.48;
      ear.rotation.y = side * 0.18;
      rig.head.add(ear);
      // Brinco de metal na orelha esquerda/direita
      rig.head.add(box(0.04, 0.14, 0.04, metal, side * 0.39, 0.2, 0.12));
    }

    // --- CABELO RUIVO ONDULADO E VOLUMOSO ---
    const locks = hair(rig, HAIR_ORANGE, 2.2, { curly: true });
    // Topo volumoso e bagunçado de cachos ruivos
    rig.head.add(box(0.76, 0.24, 0.76, hairMat, 0, 0.66, -0.02));
    rig.head.add(box(0.7, 0.18, 0.7, hairDark, 0, 0.78, -0.06));
    // Cachos caindo pela testa e laterais
    for (let i = -2; i <= 2; i++) {
      rig.head.add(box(0.14, 0.28 + (i % 2) * 0.12, 0.14, hairMat, i * 0.14, 0.54, 0.34));
    }
    // Cabelo longo descendo pelos ombros e peito
    for (const side of [-1, 1]) {
      rig.head.add(box(0.18, 0.95, 0.28, hairMat, side * 0.4, 0.12, -0.12));
      rig.head.add(box(0.16, 0.65, 0.18, hairMat, side * 0.36, -0.2, 0.22));
      rig.head.add(box(0.14, 0.48, 0.16, hairDark, side * 0.4, -0.42, 0.18));
    }
    // Volume de cabelo nas costas
    rig.head.add(box(0.72, 0.85, 0.24, hairDark, 0, 0.15, -0.34));

    // --- MANTO/CAPUZ ESCURO NO PESCOÇO ---
    rig.body.add(box(0.86, 0.26, 0.68, plastic(0x26201c), 0, 2.12, 0.02));
    rig.body.add(box(0.94, 0.12, 0.72, darkCloth, 0, 2.02, 0));

    // --- TIRAS CRUZADAS NO PEITO E FIVELA ---
    for (const dir of [-1, 1]) {
      const strap = box(0.11, 0.82, 0.06, leather, dir * 0.08, 1.66, 0.28);
      strap.rotation.z = dir * 0.55;
      rig.body.add(strap);
    }
    rig.body.add(box(0.18, 0.18, 0.08, metal, 0, 1.66, 0.3));
    rig.body.add(box(0.08, 0.08, 0.09, darkCloth, 0, 1.66, 0.31));

    // --- SAIA/TÚNICA ESFARRAPADA E CALÇAS ---
    const skirt: THREE.Mesh[] = [];
    for (const [x, z, h, r] of [
      [-0.22, 0.25, 0.62, 0.05],
      [0.22, 0.25, 0.54, -0.06],
      [-0.24, -0.25, 0.58, -0.04],
      [0.22, -0.25, 0.64, 0.05],
    ] as const) {
      const panel = box(0.4, h, 0.08, darkCloth, x, 0.96 - h / 2, z);
      panel.rotation.z = r;
      rig.body.add(panel);
      skirt.push(panel);
    }
    // Calças escuras largas
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.62, 0.5, plastic(0x2b2119), 0, -0.24, 0));
    }

    // --- CINTO DUPLO, BOLSAS E CANTIL DOURADO ---
    rig.body.add(box(0.98, 0.14, 0.58, leather, 0, 1.06, 0));
    rig.body.add(box(0.16, 0.16, 0.6, metal, 0, 1.06, 0.01));
    // Cinto secundário inclinado
    const belt2 = box(0.96, 0.1, 0.58, lightLeather, 0, 0.94, 0);
    belt2.rotation.z = 0.12;
    rig.body.add(belt2);

    // Bolsa grande de couro na lateral esquerda
    rig.body.add(box(0.28, 0.36, 0.22, lightLeather, -0.42, 0.84, 0.18));
    rig.body.add(box(0.3, 0.12, 0.24, leather, -0.42, 0.96, 0.18));
    rig.body.add(box(0.08, 0.08, 0.04, metal, -0.42, 0.88, 0.3));

    // Cantil cilíndrico dourado/madeira no cinto
    rig.body.add(box(0.14, 0.28, 0.14, plastic(0xd4a437, { metalness: 0.6, roughness: 0.4 }), -0.16, 0.78, 0.28));
    rig.body.add(box(0.16, 0.05, 0.16, metal, -0.16, 0.94, 0.28));
    rig.body.add(box(0.16, 0.05, 0.16, metal, -0.16, 0.64, 0.28));

    // Bainha de adaga/arco curto na lateral direita
    rig.body.add(box(0.08, 0.42, 0.08, lightLeather, 0.4, 0.8, 0.2));

    // --- BOTAS DE COURO ALTAS COM CADARÇO ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.52, 0.46, 0.56, leather, 0, -0.76, 0.04));
      leg.add(box(0.54, 0.1, 0.6, darkCloth, 0, -0.96, 0.06));
      // Cadarço cruzado em X na frente da bota
      for (let i = 0; i < 3; i++) {
        const laceA = box(0.26, 0.04, 0.04, lightLeather, 0, -0.62 - i * 0.12, 0.32);
        laceA.rotation.z = 0.45;
        const laceB = box(0.26, 0.04, 0.04, lightLeather, 0, -0.62 - i * 0.12, 0.32);
        laceB.rotation.z = -0.45;
        leg.add(laceA, laceB);
      }
      // Fivela lateral da bota
      leg.add(box(0.06, 0.1, 0.1, metal, 0.27, -0.7, 0.12));
    }

    // --- CAPA ESCURA LONGA E ESFARRAPADA ---
    const cape = new THREE.Group();
    cape.position.set(0, 2.02, -0.34);
    const capeMat = plastic(0x2b241f, { roughness: 0.95 });
    cape.add(box(0.86, 0.24, 0.08, capeMat, 0, -0.06, 0));
    // Tiras longas e rasgadas da capa
    cape.add(box(0.28, 1.35, 0.06, capeMat, -0.28, -0.72, 0));
    cape.add(box(0.26, 1.05, 0.06, capeMat, 0.02, -0.58, 0));
    cape.add(box(0.28, 1.25, 0.06, capeMat, 0.3, -0.68, 0));
    rig.body.add(cape);

    // --- ARCO E ALJAVA DE FLECHAS NAS COSTAS ---
    const wood = plastic(0x6e4b26, { roughness: 0.75 });
    const bow = new THREE.Group();
    const upper = box(0.11, 0.72, 0.11, wood, 0, 0.38, 0.16);
    const lower = box(0.11, 0.72, 0.11, wood, 0, -0.38, 0.16);
    upper.rotation.x = -0.4;
    lower.rotation.x = 0.4;
    bow.add(upper, lower, box(0.035, 1.32, 0.035, plastic(0xe5dcc6), 0, 0, -0.08));
    bow.add(box(0.09, 0.28, 0.09, wood, 0, 0, 0.25));
    rig.handL.add(aimed(bow));

    rig.handR.add(blade(0xcbd5e1, 0.7, 0.14));

    // Aljava (quiver) nas costas
    const quiver = new THREE.Group();
    quiver.position.set(0.22, 1.68, -0.44);
    quiver.rotation.z = -0.28;
    quiver.add(box(0.26, 0.85, 0.24, plastic(0x5c432e), 0, 0, 0));
    quiver.add(box(0.28, 0.1, 0.26, lightLeather, 0, 0.34, 0));
    // Flechas com penas ruivas saindo da aljava
    for (const x of [-0.07, 0.0, 0.07]) {
      quiver.add(box(0.03, 0.65, 0.03, plastic(0xd6c29e), x, 0.48, 0));
      quiver.add(box(0.08, 0.16, 0.05, hairMat, x, 0.8, 0));
    }
    rig.body.add(quiver);

    // --- LANÇA DE GELO (Animação de disparo) ---
    const ice = plastic(0xc5f0ff, { emissive: 0x38bdf8, emissiveIntensity: 1.4 });
    const spear = box(0.1, 0.2, 2.6, ice, 0, -1.1, 0);
    spear.rotation.x = Math.PI / 2;
    rig.handR.add(spear);

    return (f, time) => {
      spear.visible = f.anim.name === "shoot" && (f.cds[3] ?? 0) > 9;
      locks.rotation.z = Math.sin(time * 2) * 0.025;
      cape.rotation.x = 0.1 + Math.min(0.8, f.speedNow * 0.06) + Math.sin(time * 1.7) * 0.03;
      skirt.forEach((p, i) => {
        p.rotation.x = (i < 2 ? -1 : 1) * Math.min(0.5, f.speedNow * 0.05);
      });
      ice.emissiveIntensity = 1.2 + Math.sin(time * 5) * 0.3;
    };
  },
};
