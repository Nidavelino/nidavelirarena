import * as THREE from "three";
import { ROLE_STYLE, type EnemyRole } from "../../../data/survivalStories";
import { box, plastic, type LookDef } from "../rig";
import { aimed, eyes, glow } from "./helpers";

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

  // --- NORTE: OPERAÇÃO GEADA VERMELHA (MILÍCIA MORTA-VIVA — VERSÃO MAX) ---

  "surv-caveirinha-atiradora": {
    scale: 0.88,
    frame: "balanced",
    skin: 0xe5e0d5,
    torso: 0xf1f5f9,
    arms: 0xf8fafc,
    legs: 0xe2e8f0,
    face(ctx, s) {
      ctx.fillStyle = "#e5e0d5";
      ctx.fillRect(0, 0, s, s);
      // Bandagem branca grossa + X vermelho ensanguentado
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, s, s * 0.36);
      ctx.strokeStyle = "#dc2626";
      ctx.lineWidth = s * 0.09;
      ctx.beginPath();
      ctx.moveTo(s * 0.2, s * 0.06);
      ctx.lineTo(s * 0.8, s * 0.3);
      ctx.moveTo(s * 0.8, s * 0.06);
      ctx.lineTo(s * 0.2, s * 0.3);
      ctx.stroke();
      // Órbitas fundas + nariz + dentes
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.18, s * 0.44, s * 0.22, s * 0.22);
      ctx.fillRect(s * 0.6, s * 0.44, s * 0.22, s * 0.22);
      ctx.fillRect(s * 0.45, s * 0.66, s * 0.1, s * 0.1);
      ctx.fillRect(s * 0.26, s * 0.82, s * 0.48, s * 0.09);
    },
    build(rig) {
      const white = plastic(0xf1f5f9);
      const vest = plastic(0x27272a);
      const gun = plastic(0x18181b, { metalness: 0.72 });
      const tube = glow(0xff1744);
      const blood = plastic(0xb00024);

      // Crânio com maxilar, maçãs do rosto e bandagem marcada.
      const skullJaw = box(0.42, 0.18, 0.34, plastic(0xc8c0b5), 0, 0.12, 0.2);
      skullJaw.add(
        box(0.34, 0.055, 0.035, plastic(0xf8f3e8), 0, 0.02, 0.19),
        box(0.055, 0.09, 0.035, plastic(0x3b1118), -0.1, -0.01, 0.2),
        box(0.055, 0.09, 0.035, plastic(0x3b1118), 0.1, -0.01, 0.2),
      );
      rig.head.add(
        box(0.56, 0.2, 0.56, white, 0, 0.46, 0),
        box(0.08, 0.08, 0.14, blood, 0.22, 0.42, 0.26),
        skullJaw,
      );

      // Jaqueta puffer bem estufada + colete tático + gola alta
      rig.body.add(
        box(0.92, 0.74, 0.52, vest, 0, 1.62, 0.02),
        box(1.06, 0.58, 0.38, white, 0, 1.64, -0.06),
        box(0.76, 0.18, 0.48, white, 0, 2.02, -0.04), // gola alta
        box(0.2, 0.52, 0.08, white, 0, 1.12, 0.27), // faixa do cinto
      );

      // Tubo vermelho de sangue ligando o crânio ao fuzil
      const cable = box(0.08, 0.76, 0.08, tube, 0.38, 1.96, 0.08);
      cable.rotation.z = -0.3;
      rig.body.add(cable);

      // Fuzil ZK58 detalhado: corpo, guarda-mão, cano, mira e carregador curvo.
      const rifle = new THREE.Group();
      const mag = box(0.12, 0.42, 0.2, gun, 0, -0.22, 0.58);
      mag.rotation.x = 0.28;
      rifle.add(
        box(0.18, 0.22, 1.68, gun, 0, 0, 0.62),
        box(0.14, 0.16, 0.68, plastic(0x292d35, { metalness: 0.82 }), 0, 0.02, 1.62),
        box(0.08, 0.1, 0.24, gun, 0, 0.16, 0.15),
        box(0.1, 0.12, 0.34, gun, 0, 0.18, 0.92),
        box(0.1, 0.16, 0.42, gun, 0, -0.16, 0.08),
        box(0.12, 0.12, 0.16, plastic(0x64748b, { metalness: 0.8 }), 0, 0.12, 1.92),
        mag,
      );
      rig.handR.add(rifle);
      // Apoio frontal: a mão esquerda fecha no guarda-mão.
      rig.handL.add(
        box(0.2, 0.18, 0.24, white, 0, -0.02, 0.42),
        box(0.12, 0.14, 0.36, gun, 0, 0.02, 0.48),
      );

      return (f) => {
        rig.root.visible = !f.dead;
      };
    },
  },

  "surv-zumbi-da-tela-vermelha": {
    scale: 0.96,
    frame: "balanced",
    skin: 0xd6cfc2,
    torso: 0xf8fafc,
    arms: 0xf1f5f9,
    legs: 0xe2e8f0,
    face(ctx, s) {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 0, s, s);
      // Tela LED vermelha enorme com 2 pontos brancos
      ctx.fillStyle = "#ff003c";
      ctx.fillRect(s * 0.06, s * 0.18, s * 0.88, s * 0.38);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * 0.22, s * 0.32, s * 0.1, s * 0.1);
      ctx.fillRect(s * 0.68, s * 0.32, s * 0.1, s * 0.1);
      // Boca escancarada + dentes + sangue escorrendo
      ctx.fillStyle = "#2e0d0d";
      ctx.fillRect(s * 0.14, s * 0.62, s * 0.72, s * 0.28);
      ctx.fillStyle = "#e5e0d5";
      ctx.fillRect(s * 0.18, s * 0.62, s * 0.64, s * 0.07);
      ctx.fillRect(s * 0.18, s * 0.83, s * 0.64, s * 0.07);
    },
    build(rig) {
      const helmet = plastic(0xf8fafc);
      const visor = glow(0xff003c);
      const blood = plastic(0xb00024);
      const wood = plastic(0x5c4033);
      const steel = plastic(0x64748b, { metalness: 0.75 });

      // Capacete tático pesado + tela LED saltada para frente
      const screen = box(0.62, 0.26, 0.1, visor, 0, 0.36, 0.29);
      rig.head.add(
        box(0.64, 0.24, 0.6, helmet, 0, 0.56, 0),
        box(0.14, 0.22, 0.22, helmet, -0.34, 0.36, 0), // fone E
        box(0.14, 0.22, 0.22, helmet, 0.34, 0.36, 0), // fone D
        screen,
      );

      // Tiras no peito + tubos vermelhos + barra ensanguentada
      rig.body.add(
        box(0.07, 0.52, 0.07, visor, -0.38, 2.02, 0.12),
        box(0.07, 0.52, 0.07, visor, 0.38, 2.02, 0.12),
        box(0.84, 0.24, 0.5, blood, 0, 0.18, 0),
      );

      // Martelo pesado e manchado de sangue
      rig.handR.add(
        box(0.08, 0.08, 1.25, wood, 0, 0, 0.44),
        box(0.42, 0.22, 0.22, steel, 0, 0, 1.0),
        box(0.44, 0.12, 0.16, blood, 0, 0.06, 1.04),
      );

      return (f, time) => {
        rig.root.visible = !f.dead;
        // Tela pisca mais forte quando está em investida ou gritando
        const alert = f.anim.name === "dash" || f.anim.name === "cast";
        const pulse = alert ? 1.08 + Math.sin(time * 24) * 0.1 : 1;
        screen.scale.set(pulse, pulse, 1);
      };
    },
  },

  "surv-stalker": {
    scale: 0.92,
    frame: "slender",
    skin: 0xf1f5f9,
    torso: 0xf8fafc,
    arms: 0xe2e8f0,
    legs: 0x0b0b0e,
    face(ctx, s) {
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(0, 0, s, s);
      // Máscara de gás + lentes vermelhas gigantes
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.12, s * 0.22, s * 0.32, s * 0.34);
      ctx.fillRect(s * 0.56, s * 0.22, s * 0.32, s * 0.34);
      ctx.fillStyle = "#ff003c";
      ctx.fillRect(s * 0.16, s * 0.26, s * 0.24, s * 0.26);
      ctx.fillRect(s * 0.6, s * 0.26, s * 0.24, s * 0.26);
      ctx.fillStyle = "#27272a";
      ctx.fillRect(s * 0.34, s * 0.62, s * 0.32, s * 0.28);
    },
    build(rig) {
      const white = plastic(0xf1f5f9);
      const gun = plastic(0x18181b, { metalness: 0.78 });
      const red = glow(0xff003c);

      // Mochila tática grande + rolo de lona em cima + cruz vermelha
      rig.body.add(
        box(0.76, 0.82, 0.42, white, 0, 1.72, -0.36),
        box(0.78, 0.22, 0.26, plastic(0xd1d5db), 0, 2.24, -0.34), // rolo
        box(0.22, 0.06, 0.04, red, 0, 1.78, -0.58),
        box(0.06, 0.22, 0.04, red, 0, 1.78, -0.58),
      );
      // Tubo vermelho da máscara + antena no capacete
      rig.body.add(box(0.1, 0.68, 0.1, red, 0, 1.88, 0.28));
      rig.head.add(box(0.06, 0.36, 0.06, plastic(0x64748b), 0.28, 0.64, -0.08));

      // Fuzil de precisão modular: coronha, corpo, guarda-mão, cano, bipé e luneta.
      const rifle = new THREE.Group();
      const scope = plastic(0x252a34, { metalness: 0.88 });
      const lens = glow(0xff003c);
      const laser = box(0.035, 0.035, 18, red, 0, 0.04, 10.6);
      laser.visible = false;
      rifle.add(
        box(0.2, 0.22, 1.95, gun, 0, 0, 0.7),
        box(0.16, 0.18, 0.72, scope, 0, 0.02, 1.9),
        box(0.1, 0.1, 0.48, scope, 0, 0.16, 0.56),
        box(0.26, 0.18, 0.48, gun, 0, -0.03, -0.34),
        box(0.08, 0.12, 0.22, gun, 0, -0.17, 0.3),
        box(0.12, 0.12, 0.12, lens, 0, 0.16, 1.88),
        box(0.07, 0.32, 0.07, gun, -0.09, -0.2, 1.25),
        box(0.07, 0.32, 0.07, gun, 0.09, -0.2, 1.25),
        laser,
      );
      rig.handR.add(rifle);
      // A mão de apoio esquerda fecha no guarda-mão dianteiro.
      rig.handL.add(
        box(0.2, 0.18, 0.24, white, 0, -0.02, 0.42),
        box(0.12, 0.14, 0.36, gun, 0, 0.02, 0.48),
      );

      return (f) => {
        rig.root.visible = !f.dead;
        // Mostra o laser vermelho enquanto mira o Tiro Thanatos
        laser.visible = f.anim.name === "shoot" && f.busy > 0.6;
      };
    },
  },

  "surv-cao-de-guerra": {
    scale: 1.12,
    frame: "balanced",
    skin: 0xf8fafc,
    torso: 0xf1f5f9,
    arms: 0x18181b,
    legs: 0x0b0b0e,
    face() {},
    build(rig) {
      // Cão monstruoso quadrúpede (sem rig humana) + soldado caveira montado
      rig.body.visible = false;
      rig.head.visible = false;

      const group = new THREE.Group();
      const white = plastic(0xf1f5f9);
      const fur = plastic(0xcbd5e1);
      const bone = plastic(0xe5e0d5);
      const dark = plastic(0x18181b, { metalness: 0.7 });
      const blood = plastic(0xb00024);
      const redGlow = glow(0xff003c);

      // Tronco musculoso + juba peluda branca + listras de sangue
      group.add(
        box(0.86, 0.72, 1.62, white, 0, 0.82, 0),
        box(1.04, 0.78, 0.74, fur, 0, 0.92, 0.44),
        box(0.9, 0.24, 0.62, blood, 0, 0.68, 0.14),
      );
      // Cabeça: crânio de fera alongado + língua vermelha enorme
      const skull = new THREE.Group();
      skull.position.set(0, 0.92, 1.04);
      skull.add(
        box(0.52, 0.42, 0.76, bone, 0, 0, 0),
        box(0.16, 0.14, 0.16, dark, -0.15, 0.05, 0.22),
        box(0.16, 0.14, 0.16, dark, 0.15, 0.05, 0.22),
        box(0.18, 0.08, 0.76, redGlow, 0, -0.24, 0.4), // língua gigante
      );
      group.add(skull);

      // Cauda
      const tail = box(0.18, 0.18, 0.66, white, 0, 0.98, -1.0);
      tail.rotation.x = 0.28;
      group.add(tail);

      // 4 patas fortes
      const legs: THREE.Mesh[] = [];
      for (const [x, z] of [
        [-0.34, 0.56],
        [0.34, 0.56],
        [-0.34, -0.56],
        [0.34, -0.56],
      ] as [number, number][]) {
        const leg = box(0.24, 0.6, 0.24, white, x, 0.3, z);
        group.add(leg);
        legs.push(leg);
      }

      // Soldado caveira montado com óculos vermelhos e escopeta preta
      const rider = new THREE.Group();
      rider.position.set(0, 1.46, -0.02);
      rider.add(
        box(0.64, 0.58, 0.78, white, 0, 0, 0),
        box(0.42, 0.4, 0.4, bone, 0, 0.46, 0.24),
        box(0.46, 0.2, 0.44, fur, 0, 0.64, 0.22),
        box(0.4, 0.14, 0.1, redGlow, 0, 0.48, 0.46),
        box(0.16, 0.16, 1.32, dark, 0.38, 0.08, 0.64),
      );
      group.add(rider);

      rig.root.add(group);

      return (f, time) => {
        rig.root.visible = !f.dead;
        group.visible = !f.dead;
        const run = Math.min(1, f.speedNow / 5);
        const phase = time * 13;
        if (legs[0]) legs[0].rotation.x = Math.sin(phase) * 0.65 * run;
        if (legs[3]) legs[3].rotation.x = Math.sin(phase) * 0.65 * run;
        if (legs[1]) legs[1].rotation.x = -Math.sin(phase) * 0.65 * run;
        if (legs[2]) legs[2].rotation.x = -Math.sin(phase) * 0.65 * run;
        tail.rotation.y = Math.sin(time * 9) * 0.25;
        skull.rotation.x = f.anim.name === "dash" ? -0.22 : 0;
      };
    },
  },

  "surv-cabeca-de-chumbo": {
    scale: 1.5,
    frame: "strong",
    skin: 0xd6cfc2,
    torso: 0xe2e8f0,
    arms: 0xcbd5e1,
    legs: 0x18181b,
    face(ctx, s) {
      ctx.fillStyle = "#d6cfc2";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.16, s * 0.26, s * 0.26, s * 0.22);
      ctx.fillRect(s * 0.58, s * 0.26, s * 0.26, s * 0.22);
      ctx.fillStyle = "#ff003c";
      ctx.fillRect(s * 0.25, s * 0.33, s * 0.09, s * 0.09);
      ctx.fillRect(s * 0.67, s * 0.33, s * 0.09, s * 0.09);
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.2, s * 0.58, s * 0.6, s * 0.26);
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(s * 0.24, s * 0.6, s * 0.52, s * 0.08);
      ctx.fillRect(s * 0.24, s * 0.74, s * 0.52, s * 0.08);
    },
    build(rig) {
      const gun = plastic(0x27272a, { metalness: 0.78 });
      const armor = plastic(0x94a3b8, { metalness: 0.55 });
      const white = plastic(0xf1f5f9);
      const red = glow(0xff003c);

      // Ombreiras gigantes + gola blindada
      rig.body.add(
        box(0.54, 0.42, 0.68, white, -0.78, 2.18, 0),
        box(0.54, 0.42, 0.68, white, 0.78, 2.18, 0),
        box(0.92, 0.26, 0.62, white, 0, 2.38, 0.04),
      );

      // Lança-mísseis quádruplo gigante no ombro direito
      const pod = new THREE.Group();
      pod.position.set(0.72, 2.58, 0.12);
      pod.add(
        box(0.74, 0.74, 1.65, armor, 0, 0, 0),
        box(0.22, 0.22, 0.06, red, -0.18, 0.18, 0.83),
        box(0.22, 0.22, 0.06, red, 0.18, 0.18, 0.83),
        box(0.22, 0.22, 0.06, red, -0.18, -0.18, 0.83),
        box(0.22, 0.22, 0.06, red, 0.18, -0.18, 0.83),
      );
      rig.body.add(pod);

      // Metralhadora pesada com caixa de munição enorme
      rig.handR.add(
        box(0.28, 0.3, 1.92, gun, 0, 0, 0.68),
        box(0.28, 0.28, 0.34, plastic(0x3f4a3c), -0.22, -0.14, 0.46),
      );
      // A mão esquerda sustenta a frente da metralhadora pesada.
      rig.handL.add(
        box(0.24, 0.2, 0.26, white, 0, -0.02, 0.42),
        box(0.16, 0.14, 0.42, gun, 0, 0.02, 0.5),
      );

      // Arsenal exagerado espetado nas costas
      const r1 = box(0.12, 1.32, 0.12, gun, -0.46, 2.32, -0.36);
      r1.rotation.z = 0.38;
      const r2 = box(0.12, 1.2, 0.12, gun, -0.12, 2.38, -0.4);
      r2.rotation.z = 0.12;
      const r3 = box(0.12, 1.08, 0.12, gun, 0.42, 1.72, -0.38);
      r3.rotation.z = -0.62;
      rig.body.add(r1, r2, r3);

      return (f) => {
        rig.root.visible = !f.dead;
      };
    },
  },

  "surv-chefe-operacao-geada-vermelha": {
    scale: 1.48,
    frame: "balanced",
    skin: 0x080709,
    torso: 0xf1eee9,
    arms: 0xe8e4df,
    legs: 0x171419,
    face(ctx, s) {
      ctx.fillStyle = "#080709";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#ff1738";
      ctx.fillRect(s * 0.19, s * 0.39, s * 0.2, s * 0.13);
      ctx.fillRect(s * 0.61, s * 0.39, s * 0.2, s * 0.13);
      ctx.fillStyle = "#ffb3bd";
      ctx.fillRect(s * 0.24, s * 0.42, s * 0.07, s * 0.05);
      ctx.fillRect(s * 0.66, s * 0.42, s * 0.07, s * 0.05);
    },
    build(rig) {
      rig.body.visible = true;
      rig.head.visible = true;
      rig.handR.visible = true;
      rig.handL.visible = true;

      const coat = plastic(0xe8e4df, { side: THREE.DoubleSide });
      const coatShadow = plastic(0xbcb5b0, { side: THREE.DoubleSide });
      const blood = plastic(0x65101b);
      const hairMat = plastic(0x111014);
      const darkMetal = plastic(0x15171d, { metalness: 0.78 });
      const steel = plastic(0x858b96, { metalness: 0.82 });
      const redGlow = glow(0xff1744);
      const vialGlow = new THREE.MeshStandardMaterial({
        color: 0x300008,
        emissive: 0xff2d55,
        emissiveIntensity: 2.2,
      });

      // Deterministic pixel-blood texture: the same seed always gives the same stains.
      const bloody = (seed: number, splats = 3, hem = false) => {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 32;
        const ctx = canvas.getContext("2d");
        if (!ctx) return coat;
        let state = seed;
        const rnd = () => ((state = (state * 16807) % 2147483647) / 2147483647);
        ctx.fillStyle = "#eeebe8";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#74151b";
        for (let s = 0; s < splats; s++) {
          const x = 4 + rnd() * 24;
          const y = 4 + rnd() * 24;
          ctx.fillRect(x | 0, y | 0, 3, 3);
          for (let i = 0; i < 28; i++) {
            const a = rnd() * Math.PI * 2;
            const radius = rnd() * rnd() * 10;
            ctx.fillRect((x + Math.cos(a) * radius) | 0, (y + Math.sin(a) * radius) | 0, radius < 4 ? 2 : 1, radius < 4 ? 2 : 1);
          }
        }
        if (hem) {
          for (let x = 0; x < 32; x += 2) ctx.fillRect(x, 28 - ((rnd() * 4) | 0), 2, 8);
        }
        const map = new THREE.CanvasTexture(canvas);
        map.colorSpace = THREE.SRGBColorSpace;
        map.magFilter = THREE.NearestFilter;
        return plastic(0xffffff, { map });
      };

      // Long, irregular black hair framing the face and trailing behind the coat.
      rig.head.add(
        box(0.72, 0.32, 0.62, hairMat, 0, 0.58, -0.04),
        box(0.58, 0.58, 0.24, hairMat, 0, 0.16, -0.3),
      );
      for (let i = 0; i < 9; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const lock = box(0.13, 0.5 + (i % 3) * 0.16, 0.16, hairMat, side * (0.17 + (i % 4) * 0.085), 0.08, -0.2);
        lock.rotation.z = side * (0.12 + (i % 3) * 0.08);
        rig.head.add(lock);
      }

      // White, blood-spattered long coat with lapels, collar, pockets and a dark inner shirt.
      rig.body.add(
        box(0.72, 0.88, 0.48, bloody(7, 4), 0, 1.68, 0.015),
        box(0.16, 0.34, 0.035, darkMetal, 0, 2.04, 0.25),
        box(0.18, 0.26, 0.08, coat, -0.2, 2.2, 0.19),
        box(0.18, 0.26, 0.08, coat, 0.2, 2.2, 0.19),
        box(0.36, 1.34, 0.1, bloody(60, 6, true), 0, 0.75, -0.25),
      );
      for (const side of [-1, 1]) {
        const lapel = box(0.18, 0.68, 0.07, bloody(20 + side, 3), side * 0.2, 1.87, 0.27);
        lapel.rotation.z = -side * 0.28;
        rig.body.add(
          lapel,
          box(0.36, 1.25, 0.1, bloody(40 + side, 5, true), side * 0.34, 0.77, 0.22),
          box(0.08, 1.2, 0.38, bloody(50 + side, 3, true), side * 0.55, 0.77, -0.015),
          box(0.2, 0.2, 0.04, coatShadow, side * 0.43, 0.9, 0.29),
          box(0.22, 0.06, 0.05, coat, side * 0.43, 1.02, 0.3),
        );
      }
      for (const y of [1.75, 1.92, 2.09]) {
        rig.body.add(box(0.045, 0.045, 0.035, steel, -0.08, y, 0.25));
        rig.body.add(box(0.045, 0.045, 0.035, steel, 0.08, y, 0.25));
      }

      // Claire-style belt with a dark leather band and four vivid blood vials.
      rig.body.add(
        box(1.08, 0.12, 0.54, plastic(0x2b2224), 0, 1.12, 0),
        box(0.2, 0.15, 0.05, steel, 0, 1.12, 0.3),
      );
      for (const x of [-0.34, -0.12, 0.12, 0.34]) {
        rig.body.add(
          box(0.1, 0.2, 0.1, vialGlow, x, 1.06, 0.3),
          box(0.065, 0.045, 0.065, plastic(0x6b442d), x, 1.185, 0.3),
        );
      }

      // Bright, narrow red eyes; the black face stays mostly hidden in shadow.
      const eyeL = box(0.17, 0.12, 0.08, redGlow, -0.14, 0.43, 0.26);
      const eyeR = box(0.17, 0.12, 0.08, redGlow, 0.14, 0.43, 0.26);
      rig.head.add(eyeL, eyeR);

      // A bloody ampoule held in the off-hand when she is not bracing a firearm.
      const bloodAmpoule = new THREE.Group();
      bloodAmpoule.add(
        box(0.14, 0.24, 0.14, vialGlow, 0, 0, 0.08),
        box(0.1, 0.07, 0.1, plastic(0x6b442d), 0, 0.15, 0.08),
      );
      rig.handL.add(bloodAmpoule);

      // More substantial shotgun: receiver, twin barrels, rib, front sight, pump and stock.
      const shotgun = new THREE.Group();
      shotgun.add(
        box(0.22, 0.24, 0.52, darkMetal, 0, 0.02, 0.18),
        box(0.075, 0.075, 1.08, darkMetal, -0.055, 0.08, 0.86),
        box(0.075, 0.075, 1.08, darkMetal, 0.055, 0.08, 0.86),
        box(0.16, 0.045, 0.86, steel, 0, 0.14, 0.82),
        box(0.24, 0.16, 0.34, plastic(0x38251e), 0, -0.01, 0.48),
        box(0.17, 0.18, 0.48, plastic(0x38251e), 0, -0.02, -0.34),
        box(0.09, 0.12, 0.22, darkMetal, 0, -0.17, 0.12),
        box(0.07, 0.12, 0.12, steel, 0, 0.18, 1.38),
      );

      // Detailed rifle with optic, magazine, handguard and muzzle.
      const rifle = new THREE.Group();
      rifle.add(
        box(0.18, 0.2, 0.7, darkMetal, 0, 0.02, 0.18),
        box(0.13, 0.15, 0.82, darkMetal, 0, 0.04, 0.88),
        box(0.08, 0.08, 0.68, steel, 0, 0.08, 1.58),
        box(0.1, 0.12, 0.14, redGlow, 0, 0.15, 1.98),
        box(0.12, 0.34, 0.2, darkMetal, 0, -0.22, 0.46),
        box(0.22, 0.16, 0.44, plastic(0x38251e), 0, 0.02, -0.38),
        box(0.14, 0.16, 0.34, darkMetal, 0, 0.24, 0.36),
        box(0.2, 0.12, 0.18, steel, 0, 0.24, 0.36),
      );

      // Facão with a broad, slightly tapered blade and wrapped grip.
      const machete = new THREE.Group();
      machete.add(
        box(0.1, 0.12, 0.28, plastic(0x4a3026), 0, 0, 0.02),
        box(0.08, 0.16, 0.16, steel, 0, 0, 0.23),
        box(0.1, 0.16, 1.12, steel, 0, 0.02, 0.86),
        box(0.12, 0.05, 0.82, plastic(0xb7c0cc, { metalness: 0.82 }), 0, 0.1, 0.92),
      );

      // The rifle and shotgun are aligned with the right arm; left hand is kept on the fore-end.
      rig.handR.add(aimed(shotgun), aimed(rifle), machete);
      const supportHand = new THREE.Group();
      supportHand.add(
        box(0.2, 0.18, 0.22, coat, 0, -0.02, 0.38),
        box(0.13, 0.13, 0.3, darkMetal, 0, 0.02, 0.48),
      );
      rig.handL.add(supportHand);

      // Red aura with a faint vertical shell, two rings and a backlight.
      const aura = new THREE.Group();
      const shellMat = new THREE.MeshBasicMaterial({
        color: 0xff1738,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff1738,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 1.12, 2.7, 12, 1, true), shellMat);
      shell.position.y = 1.42;
      const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.05, 6, 32), ringMat);
      lowerRing.rotation.x = Math.PI / 2;
      lowerRing.position.y = 0.1;
      const upperRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.035, 6, 32), ringMat);
      upperRing.rotation.x = Math.PI / 2;
      upperRing.position.y = 2.65;
      const backlight = new THREE.PointLight(0xff1738, 3.2, 8, 2);
      backlight.position.set(0, 1.8, -0.8);
      aura.add(shell, lowerRing, upperRing, backlight);
      rig.root.add(aura);

      return (f, time) => {
        rig.root.visible = !f.dead;
        const weapon = f.vars["babaWeapon"] ?? 0;
        const melee = weapon === 1 || f.anim.name === "slash";
        machete.visible = melee;
        shotgun.visible = !melee && (weapon === 0 || weapon === 2);
        rifle.visible = !melee && weapon === 3;
        supportHand.visible = !melee && (shotgun.visible || rifle.visible);
        bloodAmpoule.visible = !supportHand.visible;

        const empowered = f.vars["babaBuff"] === 1 || f.vars["babaUltActive"] === 1;
        const pulse = empowered ? 1.45 + Math.sin(time * 12) * 0.3 : 1;
        eyeL.scale.set(pulse, pulse, 1);
        eyeR.scale.set(pulse, pulse, 1);
        aura.rotation.y = time * 0.2;
        shellMat.opacity = empowered ? 0.15 : 0.09;
        ringMat.opacity = empowered ? 0.95 : 0.72;
        backlight.intensity = empowered ? 5.2 + Math.sin(time * 15) * 0.35 : 3.2;
        aura.scale.setScalar(empowered ? 1.08 : 1);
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
      const blood = plastic(0xb00024);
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
  // --- SUL: DESCONHECIDO / FALLBACKS ---
  "surv-chefe": roleLook("chefe", "#ffd27a", true),
  "surv-chefe-fosso-infernal": roleLook("chefe", "#ffd27a", true),
  "surv-chefe-templo-submarino": roleLook("chefe", "#8fa0ff", true),
};
