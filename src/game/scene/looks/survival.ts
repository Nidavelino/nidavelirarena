import * as THREE from "three";
import { ROLE_STYLE, type EnemyRole } from "../../../data/survivalStories";
import { box, plastic, type LookDef } from "../rig";
import { eyes, glow } from "./helpers";

const hex = (c: string) => parseInt(c.slice(1), 16);

/** Base visual de cada função do Survival (mantém compatibilidade com outros mapas). */
function roleLook(role: EnemyRole, eye: string, strong: boolean, extra?: LookDef["build"]): LookDef {
  const style = ROLE_STYLE[role];
  const color = hex(style.color);
  return {
    scale: style.scale,
    frame: strong ? "strong" : "balanced",
    skin: 0x2a2a30,
    torso: color,
    arms: color,
    legs: 0x1a1a1f,
    face(ctx, s) {
      eyes(ctx, s, eye);
    },
    build(rig) {
      return extra?.(rig);
    },
  };
}

export const SURVIVAL_LOOKS: Record<string, LookDef> = {
  // --- FALLBACKS POR FUNÇÃO ---
  "surv-basico": roleLook("basico", "#d9c27a", false, (rig) => {
    const hood = plastic(0x3f3f46);
    rig.head.add(box(0.56, 0.18, 0.54, hood, 0, 0.56, -0.02));
    rig.handR.add(box(0.06, 0.08, 0.7, plastic(0x94a3b8, { metalness: 0.5 }), 0, 0, 0.38));
  }),
  "surv-atirador": roleLook("atirador", "#7fd4ff", false, (rig) => {
    const bow = plastic(0x4a3524);
    rig.handR.add(box(0.08, 0.95, 0.08, bow, 0, 0, 0.36));
    rig.handR.add(box(0.04, 0.04, 0.85, glow(0x7fd4ff), 0, 0, 0.45));
  }),
  "surv-suporte": roleLook("suporte", "#9dffb0", false, (rig) => {
    rig.handR.add(
      box(0.07, 0.07, 1.6, plastic(0x4a3524), 0, 0, 0.3),
      box(0.24, 0.24, 0.24, glow(0x4ade80), 0, 0, 1.15),
    );
  }),
  "surv-assassino": roleLook("assassino", "#e9b3ff", false, (rig) => {
    const blade = plastic(0xd4d4d8, { metalness: 0.6 });
    const cloak = plastic(0x2e1065, { side: THREE.DoubleSide });
    rig.body.add(box(0.88, 1.2, 0.06, cloak, 0, 1.45, -0.28));
    rig.handR.add(box(0.05, 0.12, 0.75, blade, 0, 0, 0.4));
    rig.handL.add(box(0.05, 0.12, 0.75, blade, 0, 0, 0.4));
  }),
  "surv-tanque": roleLook("tanque", "#ffb36b", true, (rig) => {
    const plate = plastic(0x3a3a40, { metalness: 0.55 });
    for (const side of [-1, 1]) {
      rig.body.add(box(0.55, 0.28, 0.64, plate, side * 0.74, 2.3, 0));
    }
    rig.handR.add(box(0.24, 0.24, 1.1, plate, 0, 0, 0.55));
  }),

  // --- NORTE: OPERAÇÃO GEADA VERMELHA ---
  "surv-caveirinha-atiradora": {
    scale: 0.86, frame: "balanced", skin: 0xf1f5f9, torso: 0xf8fafc, arms: 0xe5e7eb, legs: 0x1f2937,
    face() {},
    build(rig) {
      const white = plastic(0xf8fafc), cloth = plastic(0xe5e7eb), black = plastic(0x171717), red = plastic(0xff1a1a), steel = plastic(0x27272a);
      rig.body.add(box(1.02, 0.62, 0.62, white, 0, 1.95, 0), box(1.12, 0.22, 0.58, cloth, 0, 1.55, 0.02));
      rig.body.add(box(0.38, 0.46, 0.48, white, -0.34, 1.3, 0), box(0.38, 0.46, 0.48, white, 0.34, 1.3, 0));
      const skull = new THREE.Group();
      skull.position.set(0, 2.55, 0.02);
      skull.add(box(0.58, 0.58, 0.5, white), box(0.46, 0.18, 0.12, cloth, 0, 0.27, 0.28));
      skull.add(box(0.14, 0.14, 0.05, black, -0.15, 0.02, 0.27), box(0.14, 0.14, 0.05, black, 0.15, 0.02, 0.27));
      skull.add(box(0.12, 0.12, 0.05, black, 0, -0.16, 0.28));
      skull.add(box(0.62, 0.09, 0.08, red, 0, 0.22, 0.32), box(0.08, 0.34, 0.08, red, 0, 0.22, 0.32));
      // Bandagens em camadas e mandíbula exposta, como na referência.
      skull.add(box(0.48, 0.18, 0.16, white, 0, -0.24, 0.25));
      skull.add(box(0.4, 0.1, 0.08, black, 0, -0.28, 0.34));
      for (let i = 0; i < 5; i++) skull.add(box(0.045, 0.1, 0.06, white, -0.16 + i * 0.08, -0.23, 0.4));
      for (const side of [-1, 1]) {
        const wrap = box(0.1, 0.56, 0.48, cloth, side * 0.29, 0.04, -0.02);
        wrap.rotation.z = side * -0.12;
        skull.add(wrap);
      }
      skull.add(box(0.58, 0.12, 0.52, white, 0, 0.34, -0.02));
      rig.root.add(skull);
      const rifle = new THREE.Group();
      rifle.add(box(0.16, 0.18, 1.3, steel, 0, 0, 0.42), box(0.08, 0.08, 0.85, black, 0, 0.02, 1.25), box(0.24, 0.2, 0.35, black, 0, 0, -0.32));
      rifle.add(box(0.08, 0.08, 0.95, red, -0.18, 0.08, 0.25));
      rig.handR.add(rifle);
      const tube = box(0.08, 0.08, 0.78, red, -0.24, 0.45, 0.02);
      tube.rotation.x = -0.45;
      rig.body.add(tube);
      // Calça larga e bandoleiras de munição.
      rig.body.add(box(0.22, 0.7, 0.5, white, -0.3, 0.55, 0), box(0.22, 0.7, 0.5, white, 0.3, 0.55, 0));
      rig.body.add(box(0.08, 0.65, 0.05, red, -0.46, 1.68, 0.31));
    },
  },
  "surv-zumbi-da-tela-vermelha": {
    scale: 0.96, frame: "strong", skin: 0xf8fafc, torso: 0xf1f5f9, arms: 0xe5e7eb, legs: 0x27272a,
    face() {},
    build(rig) {
      const white = plastic(0xf8fafc), dark = plastic(0x18181b), blood = plastic(0x991b1b), red = glow(0xff1a1a), steel = plastic(0x292524);
      rig.body.add(box(1.0, 0.72, 0.62, white, 0, 1.65, 0), box(0.88, 0.1, 0.04, blood, 0, 1.82, 0.34));
      const head = new THREE.Group();
      head.position.set(0, 2.55, 0.04);
      head.add(box(0.68, 0.6, 0.56, white), box(0.76, 0.42, 0.1, red, 0, 0.03, 0.31));
      head.add(box(0.76, 0.09, 0.12, dark, 0, 0.29, 0.29), box(0.76, 0.08, 0.12, dark, 0, -0.22, 0.29));
      head.add(box(0.66, 0.035, 0.025, glow(0xff8a8a), 0, 0.12, 0.37));
      head.add(box(0.07, 0.07, 0.03, plastic(0xffffff), -0.23, 0.04, 0.38), box(0.07, 0.07, 0.03, plastic(0xffffff), 0.23, 0.04, 0.38));
      head.add(box(0.78, 0.12, 0.5, white, 0, 0.34, -0.02)); // topo do capacete
      // Boca monstruosa aberta, fileiras de dentes serrilhados.
      head.add(box(0.5, 0.3, 0.18, dark, 0, -0.38, 0.28));
      for (let i = 0; i < 5; i++) {
        head.add(box(0.07, 0.14, 0.08, white, -0.2 + i * 0.1, -0.31, 0.39));
        head.add(box(0.07, 0.12, 0.08, white, -0.2 + i * 0.1, -0.46, 0.39));
      }
      rig.root.add(head);
      const hammer = new THREE.Group();
      hammer.add(box(0.13, 0.13, 1.25, steel, 0, 0, 0.45), box(0.72, 0.42, 0.42, dark, 0, 0, 1.12));
      hammer.add(box(0.66, 0.08, 0.44, blood, 0, 0.22, 1.12));
      rig.handR.add(hammer);
      rig.body.add(box(0.14, 0.38, 0.08, blood, -0.38, 1.38, 0.34), box(0.2, 0.24, 0.08, blood, 0.25, 1.15, 0.34));
      return (_f, time) => { red.emissiveIntensity = 1.3 + Math.max(0, Math.sin(time * 13)) * 3.8; };
    },
  },
  "surv-stalker": {
    scale: 0.94, frame: "slender", skin: 0xf8fafc, torso: 0xe5e7eb, arms: 0xd1d5db, legs: 0x1f2937,
    face() {},
    build(rig) {
      // Silhueta própria agachada: a pose não depende dos pivôs humanos do Rig.
      rig.body.visible = false;
      const white = plastic(0xf8fafc), pale = plastic(0xe5e7eb), dark = plastic(0x111318);
      const red = glow(0xff1717), steel = plastic(0x27272a, { metalness: 0.6 });
      const stalker = new THREE.Group();
      stalker.position.y = -0.02;
      const torso = new THREE.Group();
      torso.position.set(0, 1.22, -0.04);
      torso.rotation.x = -0.2;
      torso.add(box(0.82, 0.62, 0.58, white), box(0.88, 0.16, 0.62, pale, 0, 0.24, 0));
      stalker.add(torso);
      // Coxas dobradas e canelas recuadas, mantendo o centro de gravidade baixo.
      for (const side of [-1, 1]) {
        const thigh = box(0.3, 0.58, 0.48, dark, side * 0.28, 0.68, 0.24);
        thigh.rotation.x = -0.78;
        const shin = box(0.24, 0.56, 0.28, white, side * 0.29, 0.32, -0.22);
        shin.rotation.x = 0.5;
        const boot = box(0.3, 0.18, 0.52, dark, side * 0.29, 0.12, 0.08);
        stalker.add(thigh, shin, boot);
      }
      // Ombros e braços baixos apoiados na arma.
      for (const side of [-1, 1]) {
        const shoulder = box(0.3, 0.32, 0.36, white, side * 0.58, 1.48, 0.12);
        const forearm = box(0.22, 0.58, 0.24, pale, side * 0.48, 1.02, 0.48);
        forearm.rotation.x = -0.55;
        stalker.add(shoulder, forearm);
      }
      // Máscara de gás com lentes circulares vermelhas e respirador central.
      const mask = new THREE.Group();
      mask.position.set(0, 1.94, 0.34);
      mask.add(box(0.58, 0.48, 0.42, white));
      for (const side of [-1, 1]) {
        const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.075, 12), red);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(side * 0.17, 0.06, 0.24);
        mask.add(lens, box(0.2, 0.06, 0.08, dark, side * 0.17, 0.2, 0.22));
      }
      mask.add(box(0.16, 0.2, 0.18, dark, 0, -0.16, 0.25));
      stalker.add(mask);
      // Mochila alta e tubo vermelho conectado ao respirador.
      const pack = box(0.78, 0.8, 0.38, white, 0, 1.35, -0.48);
      pack.add(box(0.58, 0.12, 0.08, pale, 0, 0.22, -0.22));
      stalker.add(pack);
      const tubeA = box(0.09, 0.09, 0.42, red, 0.28, 1.62, 0.15);
      tubeA.rotation.z = -0.65;
      const tubeB = box(0.09, 0.09, 0.42, red, 0.12, 1.42, 0.34);
      tubeB.rotation.x = -0.5;
      stalker.add(tubeA, tubeB);
      // Rifle de precisão colossal, deliberadamente maior que o tronco.
      const sniper = new THREE.Group();
      sniper.position.set(-0.12, 0.92, 0.66);
      sniper.rotation.x = -0.06;
      sniper.add(box(0.2, 0.22, 2.7, steel, 0, 0, 0.72));
      sniper.add(box(0.1, 0.1, 1.6, dark, 0, 0.02, 2.1));
      sniper.add(box(0.48, 0.34, 0.62, dark, 0, 0, -0.55));
      sniper.add(box(0.28, 0.18, 0.44, white, 0, 0.22, 0.42));
      sniper.add(box(0.08, 0.34, 0.1, red, 0, 0.22, 0.42));
      stalker.add(sniper);
      rig.root.add(stalker);
      return (_f, time) => {
        stalker.position.y = -0.02 + Math.sin(time * 2.4) * 0.018;
        mask.rotation.y = Math.sin(time * 0.8) * 0.035;
        red.emissiveIntensity = 1.7 + Math.max(0, Math.sin(time * 5)) * 1.5;
      };
    },
  },
  "surv-cao-de-guerra": {
    scale: 1.12, frame: "strong", skin: 0xe5e7eb, torso: 0xf8fafc, arms: 0xe5e7eb, legs: 0xf1f5f9,
    face() {},
    build(rig) {
      rig.body.visible = false; rig.head.visible = false;
      const white = plastic(0xf8fafc), bone = plastic(0xe5e7eb), dark = plastic(0x171717), red = plastic(0xff1a1a), steel = plastic(0x27272a);
      const dog = new THREE.Group();
      dog.add(box(0.95, 0.72, 1.65, white, 0, 0.9, -0.12), box(0.76, 0.58, 0.8, bone, 0, 1.38, 0.72));
      const skull = new THREE.Group();
      skull.position.set(0, 1.62, 1.05);
      skull.add(box(0.68, 0.58, 0.72, bone), box(0.18, 0.18, 0.08, dark, -0.19, 0.05, 0.38), box(0.18, 0.18, 0.08, dark, 0.19, 0.05, 0.38));
      skull.add(box(0.42, 0.18, 0.34, red, 0, -0.24, 0.38));
      skull.add(box(0.12, 0.1, 0.78, red, 0, -0.52, 1.0));
      dog.add(skull);
      const legs: THREE.Group[] = [];
      for (const x of [-0.38, 0.38]) for (const z of [-0.62, 0.62]) {
        const leg = new THREE.Group(); leg.position.set(x, 0.68, z);
        leg.add(box(0.22, 0.68, 0.24, white, 0, -0.28, 0), box(0.3, 0.16, 0.42, dark, 0, -0.62, 0.12));
        dog.add(leg); legs.push(leg);
      }
      const rider = new THREE.Group();
      rider.position.set(0, 1.35, -0.2);
      rider.add(box(0.52, 0.65, 0.38, dark, 0, 0.1, 0), box(0.42, 0.4, 0.38, bone, 0, 0.58, 0.02));
      rider.add(box(0.14, 0.12, 0.05, red, -0.12, 0.62, 0.22), box(0.14, 0.12, 0.05, red, 0.12, 0.62, 0.22));
      rider.add(box(0.46, 0.12, 0.1, bone, 0, 0.34, 0.22));
      for (let rib = 0; rib < 3; rib++) {
        rider.add(box(0.5, 0.055, 0.08, bone, 0, 0.18 - rib * 0.12, 0.22));
      }
      const shotgun = new THREE.Group();
      shotgun.add(box(0.16, 0.16, 1.2, steel, 0, 0, 0.4), box(0.1, 0.1, 0.8, dark, 0, 0.03, 1.15));
      rider.add(shotgun); dog.add(rider); rig.root.add(dog);
      return (f, time) => {
        const gait = Math.sin(time * 11) * Math.min(1, f.speedNow / 4) * 0.48;
        legs.forEach((leg, i) => { leg.rotation.x = (i % 2 ? -1 : 1) * gait; });
        dog.rotation.z = Math.sin(time * 4) * 0.025;
      };
    },
  },
  "surv-cabeca-de-chumbo": {
    scale: 1.38, frame: "strong", skin: 0xf8fafc, torso: 0xe5e7eb, arms: 0xd1d5db, legs: 0x27272a,
    face() {},
    build(rig) {
      rig.body.visible = false; rig.head.visible = false;
      const white = plastic(0xf8fafc), plate = plastic(0xe5e7eb), dark = plastic(0x171717), red = glow(0xff1a1a), steel = plastic(0x374151, { metalness: 0.55 });
      const jug = new THREE.Group();
      jug.add(box(1.65, 1.25, 0.82, white, 0, 1.55, 0), box(1.85, 0.42, 0.92, plate, 0, 2.05, 0.02));
      jug.add(box(0.72, 0.65, 0.58, white, 0, 2.55, 0.08));
      jug.add(box(0.14, 0.13, 0.06, red, -0.18, 2.6, 0.39), box(0.14, 0.13, 0.06, red, 0.18, 2.6, 0.39));
      // Ombreiras e placas modulares sobre braços largos.
      for (const side of [-1, 1]) {
        jug.add(box(0.62, 0.58, 0.72, white, side * 1.0, 2.05, 0), box(0.42, 0.85, 0.48, plate, side * 0.66, 1.18, 0));
        jug.add(box(0.16, 0.9, 0.12, dark, side * 0.72, 1.2, 0.3));
      }
      // Lançador de quatro foguetes quadrados no ombro esquerdo.
      const pod = new THREE.Group(); pod.position.set(-1.12, 2.52, -0.05);
      pod.add(box(0.72, 0.68, 0.9, steel));
      for (const x of [-0.2, 0.2]) for (const y of [-0.18, 0.18]) pod.add(box(0.16, 0.16, 0.08, red, x, y, 0.48));
      jug.add(pod);
      // Placas modulares extras, rebites e caixas de munição no peitoral.
      for (const side of [-1, 1]) {
        jug.add(box(0.34, 0.28, 0.12, plate, side * 0.48, 1.72, 0.47));
        jug.add(box(0.12, 0.34, 0.08, dark, side * 0.82, 1.72, 0.34));
      }
      jug.add(box(0.52, 0.18, 0.16, steel, 0, 1.28, 0.49));
      // Metralhadora pesada e armas reservas nas costas.
      const mg = new THREE.Group(); mg.add(box(0.24, 0.25, 1.55, steel, 0, 0, 0.55), box(0.1, 0.1, 1.0, dark, 0, 0.02, 1.35));
      jug.add(mg);
      jug.add(box(0.12, 0.12, 1.35, steel, -0.48, 1.85, -0.62), box(0.12, 0.12, 1.35, steel, 0.48, 1.85, -0.62));
      // Crânio risonho com dentes quadrados.
      jug.add(box(0.64, 0.52, 0.52, white, 0, 2.58, 0.35), box(0.5, 0.2, 0.12, dark, 0, 2.42, 0.64));
      for (let i = 0; i < 5; i++) jug.add(box(0.07, 0.12, 0.06, white, -0.2 + i * 0.1, 2.42, 0.72));
      jug.add(box(0.13, 0.12, 0.06, red, -0.17, 2.65, 0.64), box(0.13, 0.12, 0.06, red, 0.17, 2.65, 0.64));
      rig.root.add(jug);
      return (_f, time) => { red.emissiveIntensity = 1.2 + Math.max(0, Math.sin(time * 4)) * 2.2; };
    },
  },
  "surv-chefe-operacao-geada-vermelha": {
    scale: 1.55, frame: "slender", skin: 0x171717, torso: 0xf8fafc, arms: 0xf1f5f9, legs: 0x171717,
    face() {},
    build(rig) {
      rig.body.visible = false; rig.head.visible = false;
      const black = plastic(0x09090b), white = plastic(0xf8fafc), red = glow(0xff1010), steel = plastic(0x171717, { metalness: 0.5 });
      const baba = new THREE.Group();
      baba.add(box(0.72, 1.25, 0.52, black, 0, 1.55, 0), box(1.08, 1.48, 0.12, white, 0, 1.55, -0.32));
      // Sobretudo branco rasgado e tiras pendentes.
      for (const side of [-1, 1]) {
        baba.add(box(0.38, 1.3, 0.1, white, side * 0.48, 1.45, -0.26));
        baba.add(box(0.16, 0.62, 0.08, white, side * 0.56, 0.55, -0.28));
      }
      // Runas em X brilhante nas costas.
      const runeA = box(0.12, 1.35, 0.08, red, 0, 1.62, -0.405);
      const runeB = box(0.12, 1.35, 0.08, red, 0, 1.62, -0.41);
      runeA.rotation.z = Math.PI / 4; runeB.rotation.z = -Math.PI / 4;
      baba.add(runeA, runeB);
      const head = new THREE.Group(); head.position.set(0, 2.55, 0.03);
      head.add(box(0.5, 0.62, 0.48, black), box(0.14, 0.08, 0.05, red, -0.14, 0.04, 0.25), box(0.14, 0.08, 0.05, red, 0.14, 0.04, 0.25));
      // Cabelos negros desgrenhados em mechas retangulares.
      for (let i = 0; i < 7; i++) {
        const lock = box(0.12, 0.9 + (i % 3) * 0.18, 0.14, black, (i - 3) * 0.12, 0.08, -0.28);
        lock.rotation.z = (i - 3) * 0.12; head.add(lock);
      }
      baba.add(head);
      const machete = new THREE.Group(); machete.add(box(0.08, 0.1, 1.15, steel, 0, 0, 0.5), box(0.12, 0.08, 0.72, white, 0, 0.02, 1.1));
      const shotgun = new THREE.Group(); shotgun.add(box(0.18, 0.18, 1.3, steel, 0, 0, 0.45), box(0.12, 0.12, 0.9, black, 0, 0, 1.35), box(0.18, 0.18, 0.22, red, 0, 0.03, -0.3));
      const rifle = new THREE.Group(); rifle.add(box(0.16, 0.16, 1.7, steel, 0, 0, 0.55), box(0.08, 0.08, 1.2, black, 0, 0.02, 1.55));
      // Barras rasgadas do sobretudo e costuras vermelhas nas mangas.
      for (const side of [-1, 1]) {
        const torn = box(0.22, 0.72, 0.08, white, side * 0.38, 0.42, -0.2);
        torn.rotation.z = side * 0.12;
        baba.add(torn);
        baba.add(box(0.07, 0.48, 0.07, red, side * 0.62, 1.22, 0.12));
      }
      baba.add(machete, shotgun, rifle);
      rig.root.add(baba);
      return (f, time) => {
        const shooting = f.anim.name === "shoot";
        machete.visible = !shooting;
        shotgun.visible = shooting && Math.floor(time * 2) % 2 === 0;
        rifle.visible = shooting && !shotgun.visible;
        const empowered = f.vars["babaUltActive"] === 1;
        red.emissiveIntensity = empowered ? 5.5 + Math.sin(time * 16) * 1.5 : 1.7 + Math.sin(time * 4) * 0.35;
        baba.scale.setScalar(empowered ? 1.08 + Math.sin(time * 7) * 0.025 : 1);
      };
    },
  },

  // --- LESTE: O CAMPANÁRIO DAS CORUJAS (MONSTRUOSOS SEM RIG HUMANA) ---

  "surv-cultista-de-mascara-de-coruja": {
    scale: 0.88,
    frame: "balanced",
    skin: 0xd6c7b2,
    torso: 0xe5dcc5,
    arms: 0xd6c7b2,
    legs: 0xc2b299,
    face(ctx, s) {
      ctx.fillStyle = "#f5efe0";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#b91c1c";
      ctx.fillRect(s * 0.18, s * 0.34, s * 0.22, s * 0.2);
      ctx.fillRect(s * 0.6, s * 0.34, s * 0.22, s * 0.2);
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.26, s * 0.4, s * 0.08, s * 0.08);
      ctx.fillRect(s * 0.66, s * 0.4, s * 0.08, s * 0.08);
    },
    build(rig) {
      const bone = plastic(0xe5dcc5);
      const feather = plastic(0x78716c);
      const blood = plastic(0x991b1b);
      for (const side of [-1, 1]) {
        const h = box(0.08, 0.48, 0.08, bone, side * 0.24, 0.78, 0);
        h.rotation.z = side * -0.45;
        rig.head.add(h);
      }
      rig.body.add(box(0.95, 0.26, 0.56, feather, 0, 2.15, 0), box(0.14, 0.85, 0.04, blood, 0, 1.55, 0.24));
      rig.handR.add(box(0.06, 0.06, 1.65, bone, 0, 0, 0.35), box(0.36, 0.36, 0.06, bone, 0, 0, 1.2));
    },
  },

  "surv-coruja-carniceira": {
    scale: 0.95,
    frame: "balanced",
    skin: 0x5c3d28,
    torso: 0x6b4a32,
    arms: 0x4a3221,
    legs: 0x2e1e13,
    face() {},
    build(rig) {
      // Monstro puramente aviário voador (sem corpo humano)
      rig.body.visible = false;
      rig.head.visible = false;

      const owl = new THREE.Group();
      const feather = plastic(0x4a3221, { side: THREE.DoubleSide });
      const beak = plastic(0x1c1917);
      const glowEye = glow(0xfacc15);

      // Corpo compacto aviário
      owl.add(box(0.55, 0.48, 0.72, feather, 0, 0.75, 0));

      // Cabeça com olhos amarelos brilhantes e tufos
      const head = box(0.44, 0.38, 0.42, feather, 0, 1.05, 0.18);
      head.add(
        box(0.12, 0.14, 0.14, beak, 0, -0.06, 0.22),
        box(0.1, 0.1, 0.04, glowEye, -0.11, 0.06, 0.2),
        box(0.1, 0.1, 0.04, glowEye, 0.11, 0.06, 0.2),
      );
      for (const side of [-1, 1]) {
        const tuft = box(0.08, 0.22, 0.08, feather, side * 0.16, 0.24, 0.02);
        tuft.rotation.z = side * -0.22;
        head.add(tuft);
      }
      owl.add(head);

      // Asas abertas em leque
      const wingL = box(1.25, 0.42, 0.06, feather, -0.75, 0.92, -0.05);
      const wingR = box(1.25, 0.42, 0.06, feather, 0.75, 0.92, -0.05);
      owl.add(wingL, wingR);

      // Garras encolhidas embaixo
      owl.add(box(0.12, 0.16, 0.22, beak, -0.12, 0.38, 0.05), box(0.12, 0.16, 0.22, beak, 0.12, 0.38, 0.05));

      rig.root.add(owl);

      return (_f, time) => {
        owl.position.y = 0.65 + Math.sin(time * 5.2) * 0.16;
        const flap = Math.sin(time * 11) * 0.34;
        wingL.rotation.z = 0.18 + flap;
        wingR.rotation.z = -0.18 - flap;
        wingL.rotation.y = Math.sin(time * 11) * 0.15;
        wingR.rotation.y = -Math.sin(time * 11) * 0.15;
      };
    },
  },

  "surv-carrasco-de-plumas": {
    scale: 1.15,
    frame: "slender",
    skin: 0xf1f5f9,
    torso: 0x0b0b0e,
    arms: 0x18181b,
    legs: 0x0b0b0e,
    face() {},
    build(rig) {
      // Monstro Perna de Pau (id-8442-5-image.jpg) - Quadrupedal vertical
      rig.body.visible = false;
      rig.head.visible = false;

      const monster = new THREE.Group();
      const cloth = plastic(0x0e0e12, { side: THREE.DoubleSide });
      const wood = plastic(0x422a1d);
      const bone = plastic(0xf8fafc);

      // Torso suspenso corcunda
      const body = box(0.72, 0.65, 0.95, cloth, 0, 1.85, -0.1);
      monster.add(body);

      // Cabeça de máscara branca projetada à frente
      const faceGroup = box(0.34, 0.45, 0.32, cloth, 0, 1.88, 0.42);
      faceGroup.add(box(0.24, 0.32, 0.04, bone, 0, 0, 0.16)); // Máscara branca
      monster.add(faceGroup);

      // 4 Pernas de pau articuladas descendo até o chão
      const stilts: THREE.Mesh[] = [];
      const offsets: [number, number][] = [
        [-0.32, 0.38],
        [0.32, 0.38], // frente
        [-0.34, -0.38],
        [0.34, -0.38], // trás
      ];
      for (let i = 0; i < 4; i++) {
        const [x, z] = offsets[i]!;
        const leg = new THREE.Group();
        leg.position.set(x, 1.6, z);
        const thigh = box(0.18, 0.72, 0.18, cloth, 0, -0.32, 0);
        const pole = box(0.08, 1.35, 0.08, wood, 0, -1.05, 0);
        leg.add(thigh, pole);
        monster.add(leg);
        stilts.push(thigh);
      }

      rig.root.add(monster);

      return (f, time) => {
        const run = Math.min(1, f.speedNow / 5);
        const cycle = time * 10;
        if (stilts[0]) stilts[0].rotation.x = Math.sin(cycle) * 0.4 * run;
        if (stilts[3]) stilts[3].rotation.x = Math.sin(cycle) * 0.4 * run;
        if (stilts[1]) stilts[1].rotation.x = -Math.sin(cycle) * 0.4 * run;
        if (stilts[2]) stilts[2].rotation.x = -Math.sin(cycle) * 0.4 * run;
        body.rotation.z = Math.sin(time * 3) * 0.04;
      };
    },
  },

  "surv-pregador-do-sino": {
    scale: 1.05,
    frame: "slender",
    skin: 0xe5e7eb,
    torso: 0x4a3221,
    arms: 0x3b2618,
    legs: 0x2a1b12,
    face() {},
    build(rig) {
      // Harpia (15174962070160808450.jpg) - Corpo aviário com cabeça de mulher
      rig.body.visible = false;
      rig.head.visible = false;

      const harpy = new THREE.Group();
      const feather = plastic(0x4a3221, { side: THREE.DoubleSide });
      const flesh = plastic(0xd6c4b2);
      const darkHair = plastic(0x1c1917);
      const bone = plastic(0xe5e7eb);

      // Corpo de ave inclinado para frente
      const body = box(0.62, 0.55, 1.05, feather, 0, 0.95, -0.15);
      body.rotation.x = 0.22;
      harpy.add(body);

      // Pescoço e cabeça humana que se projeta para frente
      const neck = box(0.18, 0.38, 0.18, flesh, 0, 1.25, 0.28);
      neck.rotation.x = -0.35;
      const head = box(0.36, 0.38, 0.34, flesh, 0, 1.48, 0.42);
      head.add(
        box(0.38, 0.42, 0.28, darkHair, 0, 0.05, -0.08), // Cabelo comprido
        box(0.06, 0.06, 0.03, bone, -0.09, 0.05, 0.17), // Olho E
        box(0.06, 0.06, 0.03, bone, 0.09, 0.05, 0.17), // Olho D
      );
      harpy.add(neck, head);

      // Asas grandes e caóticas
      const wingL = box(1.35, 0.65, 0.08, feather, -0.85, 1.05, -0.2);
      const wingR = box(1.35, 0.65, 0.08, feather, 0.85, 1.05, -0.2);
      harpy.add(wingL, wingR);

      // Pernas de ave apoiadas
      const legL = box(0.14, 0.52, 0.14, feather, -0.2, 0.32, -0.1);
      const legR = box(0.14, 0.52, 0.14, feather, 0.2, 0.32, -0.1);
      harpy.add(legL, legR);

      rig.root.add(harpy);

      return (_f, time) => {
        harpy.position.y = 0.48 + Math.sin(time * 3) * 0.1;
        const flap = Math.sin(time * 7) * 0.22;
        wingL.rotation.z = 0.2 + flap;
        wingR.rotation.z = -0.2 - flap;
        head.rotation.y = Math.sin(time * 1.5) * 0.1;
      };
    },
  },

  "surv-o-vigia-do-campanario": {
    scale: 1.35,
    frame: "strong",
    skin: 0x52525b,
    torso: 0x3f3f46,
    arms: 0xdc2626,
    legs: 0x27272a,
    face() {},
    build(rig) {
      // Haruspex (Xt0zPB8Nl2.png) - Hunched, coroa de penas, máscara de coruja
      const red = plastic(0xdc2626);
      const dark = plastic(0x18181b);
      const bone = plastic(0xf5efe0);
      const steel = plastic(0x94a3b8, { metalness: 0.6 });

      // Cabeça com máscara de coruja com orelhas pontudas
      const mask = box(0.48, 0.48, 0.28, red, 0, 0.4, 0.14);
      mask.add(
        box(0.1, 0.24, 0.08, red, -0.18, 0.26, 0.02),
        box(0.1, 0.24, 0.08, red, 0.18, 0.26, 0.02),
        box(0.12, 0.12, 0.04, bone, -0.1, 0.02, 0.14),
        box(0.12, 0.12, 0.04, bone, 0.1, 0.02, 0.14),
      );
      rig.head.add(mask);

      // Juba monstruosa de penas brancas em volta do pescoço e costas
      const mane = box(1.15, 0.85, 0.65, bone, 0, 1.88, -0.2);
      rig.body.add(mane);

      // Correntes e cabeças/ossos pendurados
      rig.body.add(box(0.62, 0.12, 0.62, red, 0, 2.3, 0), box(0.18, 0.34, 0.14, dark, -0.34, 1.35, 0.35));

      // Foice/gancho na mão direita
      rig.handR.add(box(0.07, 0.07, 1.45, bone, 0, 0, 0.45), box(0.08, 0.14, 0.62, steel, 0.2, 0, 1.15));
    },
  },

  "surv-chefe-campanario-das-corujas": {
    scale: 1.9,
    frame: "strong",
    skin: 0xe5e7eb,
    torso: 0xf3f4f6,
    arms: 0xe5e7eb,
    legs: 0x991b1b,
    face() {},
    build(rig) {
      // Dragão-Coruja Carnifágico (sem rig humana)
      rig.body.visible = false;
      rig.head.visible = false;

      const beast = new THREE.Group();
      const white = plastic(0xebeae4, { side: THREE.DoubleSide });
      const silver = plastic(0xc7c3b8, { side: THREE.DoubleSide });
      const bone = plastic(0xa89f91);
      const hornMat = plastic(0x4a3b32);
      const blood = plastic(0x8a1c1c);
      const talon = plastic(0x7f1d1d);
      const dark = plastic(0x1f1916);
      const eyeGlow = glow(0xff4d1a);

      // Tronco robusto e inclinado + espinhos dorsais de dragão
      const torso = new THREE.Group();
      torso.position.set(0, 1.12, -0.05);
      torso.add(
        box(1.18, 0.96, 1.55, white, 0, 0, 0),
        box(1.34, 0.68, 0.85, silver, 0, 0.16, 0.36), // peitoral peludo/emplumado
        box(0.55, 0.12, 0.45, blood, 0, -0.22, 0.72), // mancha de sangue no peito
      );
      for (let i = 0; i < 4; i++) {
        const spike = box(0.14, 0.28 + (i === 1 ? 0.08 : 0), 0.18, bone, 0, 0.56, 0.38 - i * 0.34);
        spike.rotation.x = -0.35;
        torso.add(spike);
      }
      beast.add(torso);

      // Cabeça feroz de coruja-dragão com juba, chifres, bico e olhos incandescentes
      const head = new THREE.Group();
      head.position.set(0, 1.38, 0.92);
      head.add(
        box(0.82, 0.66, 0.68, white, 0, 0, 0), // crânio
        box(1.06, 0.78, 0.36, silver, 0, -0.02, -0.22), // juba de penas atrás
        box(0.24, 0.22, 0.28, dark, 0, -0.08, 0.36), // bico superior
        box(0.18, 0.1, 0.22, blood, 0, -0.22, 0.32), // mandíbula/sangue
        box(0.14, 0.1, 0.04, eyeGlow, -0.22, 0.08, 0.34), // olho E
        box(0.14, 0.1, 0.04, eyeGlow, 0.22, 0.08, 0.34), // olho D
      );
      for (const side of [-1, 1]) {
        // Sobrancelhas grossas raivosas
        const brow = box(0.24, 0.08, 0.12, dark, side * 0.22, 0.18, 0.34);
        brow.rotation.z = side * -0.28;
        head.add(brow);
        // Chifres curvados de dragão
        const h1 = box(0.12, 0.34, 0.12, hornMat, side * 0.28, 0.42, -0.02);
        h1.rotation.z = side * -0.35;
        h1.rotation.x = -0.25;
        const h2 = box(0.08, 0.28, 0.08, dark, side * 0.4, 0.64, -0.14);
        h2.rotation.z = side * -0.18;
        h2.rotation.x = -0.4;
        head.add(h1, h2);
        // Penas arrepiadas laterais do rosto
        const cheek = box(0.24, 0.16, 0.22, white, side * 0.46, -0.06, 0.08);
        cheek.rotation.z = side * 0.35;
        head.add(cheek);
      }
      beast.add(head);

      // Asas enormes de dragão-coruja (com ossos, garras vermelhas e penas)
      const makeWing = (side: number) => {
        const wing = new THREE.Group();
        wing.position.set(side * 0.56, 1.48, 0.18);
        // Braço da asa subindo e abrindo
        const arm1 = box(0.26, 0.85, 0.26, white, side * 0.35, 0.45, -0.1);
        arm1.rotation.z = side * -0.65;
        // Articulação superior com garra vermelha
        const knuckle = box(0.28, 0.28, 0.28, silver, side * 0.78, 0.86, -0.06);
        const clawTop = box(0.1, 0.28, 0.1, talon, side * 0.82, 1.08, 0.06);
        clawTop.rotation.x = 0.5;
        // Membrana/leque de penas
        const fan = box(1.65, 0.95, 0.08, silver, side * 1.38, 0.52, -0.24);
        fan.rotation.z = side * -0.18;
        // Ponta das asas mais escura e rasgada
        const tips = box(1.15, 0.14, 0.1, bone, side * 1.55, 0.98, -0.2);
        tips.rotation.z = side * -0.12;
        wing.add(arm1, knuckle, clawTop, fan, tips);
        return wing;
      };
      const wingL = makeWing(-1);
      const wingR = makeWing(1);
      beast.add(wingL, wingR);

      // Cauda de dragão com espinhos e tufo de penas na ponta
      const tail = new THREE.Group();
      tail.position.set(0, 0.95, -0.82);
      tail.add(
        box(0.36, 0.32, 0.65, silver, 0, -0.05, -0.28),
        box(0.26, 0.24, 0.65, white, 0, -0.1, -0.82),
        box(0.46, 0.42, 0.42, white, 0, -0.04, -1.25), // tufo de penas na ponta
      );
      beast.add(tail);

      // 4 Patas musculosas com garras vermelhas manchadas de sangue
      const legs: THREE.Group[] = [];
      const offsets: [number, number, boolean][] = [
        [-0.58, 0.52, true],
        [0.58, 0.52, true],
        [-0.56, -0.56, false],
        [0.56, -0.56, false],
      ];
      for (const [x, z, front] of offsets) {
        const leg = new THREE.Group();
        leg.position.set(x, 0.95, z);
        leg.add(
          box(front ? 0.38 : 0.34, 0.68, front ? 0.38 : 0.34, front ? white : silver, 0, -0.32, 0),
          box(front ? 0.32 : 0.28, 0.45, front ? 0.32 : 0.28, front ? blood : bone, 0, -0.74, 0.04),
          // 3 garras grandes voltadas para frente
          box(0.1, 0.14, 0.34, talon, -0.1, -0.9, 0.24),
          box(0.1, 0.14, 0.38, talon, 0, -0.9, 0.28),
          box(0.1, 0.14, 0.34, talon, 0.1, -0.9, 0.24),
        );
        beast.add(leg);
        legs.push(leg);
      }

      rig.root.add(beast);

      return (f, time) => {
        const run = Math.min(1, f.speedNow / 5);
        const phase = time * 10;
        if (legs[0]) legs[0].rotation.x = Math.sin(phase) * 0.42 * run;
        if (legs[3]) legs[3].rotation.x = Math.sin(phase) * 0.42 * run;
        if (legs[1]) legs[1].rotation.x = -Math.sin(phase) * 0.42 * run;
        if (legs[2]) legs[2].rotation.x = -Math.sin(phase) * 0.42 * run;

        const flap = Math.sin(time * 2.8) * 0.14;
        wingL.rotation.z = 0.08 + flap;
        wingR.rotation.z = -0.08 - flap;
        tail.rotation.y = Math.sin(time * 2.4) * 0.22;
        head.rotation.y = Math.sin(time * 1.4) * 0.08;
      };
    },
  },
  // --- NORTE: OPERAÇÃO GEADA VERMELHA ---
  "surv-caveirinha-atiradora": roleLook("basico", "#f8fafc", false),
  "surv-zumbi-da-tela-vermelha": roleLook("basico", "#ff3030", false),
  "surv-stalker": roleLook("atirador", "#d7e6ff", false),
  "surv-cao-de-guerra": roleLook("assassino", "#a52c32", false),
  "surv-cabeca-de-chumbo": roleLook("tanque", "#94a3b8", true),

  // --- SUL: DESCONHECIDO / FALLBACKS ---
  "surv-chefe": roleLook("chefe", "#ffd27a", true),
  "surv-chefe-fosso-infernal": roleLook("chefe", "#ffd27a", true),
  "surv-chefe-templo-submarino": roleLook("chefe", "#8fa0ff", true),
};
