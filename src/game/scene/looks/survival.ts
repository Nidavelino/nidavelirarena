import * as THREE from "three";
import { ROLE_STYLE, type EnemyRole } from "../../../data/survivalStories";
import { box, plastic, type LookDef } from "../rig";
import { eyes, glow } from "./helpers";

const hex = (c: string) => parseInt(c.slice(1), 16);

/** Base visual de cada função do Survival (mantém compatibilidade com sim/survival.ts). */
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

/** Delírio — Mulher Fantasma de Gelo (Norte: O Círculo do Delírio). */
function delirioLook(): LookDef {
  return {
    scale: ROLE_STYLE.chefe.scale,
    frame: "slender",
    skin: 0xe8f6ff,
    torso: 0x7fd4ff,
    arms: 0xc9ecff,
    legs: 0x5ab4e0,
    face(ctx, s) {
      eyes(ctx, s, "#0ea5e9");
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(s * 0.36, s * 0.72, s * 0.28, s * 0.035);
    },
    build(rig) {
      const ice = glow(0x7fd4ff);
      const mist = plastic(0xbfe6f5, { transparent: true, opacity: 0.85, side: THREE.DoubleSide });
      const pale = plastic(0xdbeafe);

      // Cabelo branco/azul longo flutuante
      rig.head.add(
        box(0.58, 0.22, 0.56, pale, 0, 0.56, -0.02),
        box(0.62, 1.0, 0.16, mist, 0, 0.02, -0.28),
        box(0.14, 0.72, 0.42, pale, -0.32, 0.2, 0),
        box(0.14, 0.72, 0.42, pale, 0.32, 0.2, 0),
      );

      // Coroa de cristais de gelo
      for (const side of [-1, 1]) {
        const shard = box(0.08, 0.48, 0.08, ice, side * 0.24, 0.82, 0.04);
        shard.rotation.z = side * -0.3;
        rig.head.add(shard);
      }
      rig.head.add(box(0.09, 0.56, 0.09, ice, 0, 0.88, 0.08));

      // Saia/manto fantasmagórico esfarrapado
      const skirt = box(1.06, 1.25, 0.62, mist, 0, 0.72, 0);
      rig.body.add(skirt);

      // Cristais orbitando nas costas
      const halo = new THREE.Group();
      halo.position.set(0, 1.75, -0.45);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const c = box(0.12, 0.42, 0.12, ice, Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0);
        c.rotation.z = a;
        halo.add(c);
      }
      rig.body.add(halo);

      // Flutuação sutil
      return (_f, time) => {
        rig.body.position.y += 0.25 + Math.sin(time * 2.5) * 0.1;
        halo.rotation.z = time * 1.1;
      };
    },
  };
}

/** Arquidêmonio Krylian — Chefe do Fosso Infernal (Sul). */
function krylianLook(): LookDef {
  return {
    scale: 1.7,
    frame: "strong",
    skin: 0x6e1410,
    torso: 0x260908,
    arms: 0x5c110d,
    legs: 0x1e0807,
    face(ctx, s) {
      eyes(ctx, s, "#ffd27a");
      ctx.fillStyle = "#ff6a1a";
      ctx.fillRect(s * 0.2, s * 0.32, s * 0.24, s * 0.05);
      ctx.fillRect(s * 0.56, s * 0.32, s * 0.24, s * 0.05);
    },
    build(rig) {
      const lava = glow(0xff6a1a);
      const dark = plastic(0x1a0806, { side: THREE.DoubleSide });
      const metal = plastic(0x3a2a24, { metalness: 0.6 });

      // Chifres curvos de demônio + marca na testa
      for (const side of [-1, 1]) {
        const h1 = box(0.14, 0.52, 0.14, dark, side * 0.26, 0.78, 0);
        h1.rotation.z = side * -0.4;
        const h2 = box(0.1, 0.36, 0.1, lava, side * 0.44, 1.05, 0.06);
        h2.rotation.z = side * -0.15;
        rig.head.add(h1, h2);
      }
      // Veias de lava no peito e ombreiras
      rig.body.add(box(0.32, 0.42, 0.06, lava, 0, 1.75, 0.25));
      for (const side of [-1, 1]) {
        rig.body.add(box(0.55, 0.22, 0.6, metal, side * 0.72, 2.25, 0));
      }

      // Asas grandes rasgadas nas costas
      const wingL = box(1.35, 0.95, 0.08, dark, -1.05, 1.95, -0.35);
      wingL.rotation.z = 0.32;
      wingL.add(box(1.25, 0.08, 0.09, lava, 0, 0.45, 0));
      const wingR = box(1.35, 0.95, 0.08, dark, 1.05, 1.95, -0.35);
      wingR.rotation.z = -0.32;
      wingR.add(box(1.25, 0.08, 0.09, lava, 0, 0.45, 0));
      rig.body.add(wingL, wingR);

      // Espada longa flamejante na mão direita
      rig.handR.add(
        box(0.08, 0.12, 0.4, metal, 0, 0, 0.12),
        box(0.45, 0.08, 0.08, metal, 0, 0, 0.34),
        box(0.14, 0.06, 2.1, lava, 0, 0, 1.42),
      );

      return (_f, time) => {
        const flap = Math.sin(time * 2.8) * 0.12;
        wingL.rotation.y = 0.25 + flap;
        wingR.rotation.y = -0.25 - flap;
      };
    },
  };
}

/** Umibozu — Gigante de Sombras do Templo Submarino (Oeste). */
function umibozuLook(): LookDef {
  return {
    scale: 1.95,
    frame: "strong",
    skin: 0x05070c,
    torso: 0x070a12,
    arms: 0x070a12,
    legs: 0x04060a,
    face(ctx, s) {
      eyes(ctx, s, "#8fa0ff");
    },
    build(rig) {
      const abyss = glow(0x5a6cff);
      const dark = plastic(0x05080f);
      const water = plastic(0x1e3a8a, { transparent: true, opacity: 0.65 });

      // Ombros colossais e crista sombria
      for (const side of [-1, 1]) {
        const hump = box(0.75, 0.65, 0.68, dark, side * 0.72, 2.25, -0.05);
        hump.add(box(0.14, 0.5, 0.12, abyss, 0, 0.15, 0.35));
        rig.body.add(hump);
      }
      // Núcleo azul-abissal no peito
      rig.body.add(box(0.42, 0.42, 0.08, abyss, 0, 1.75, 0.25));

      // Tentáculos/ondas na base
      const ring = new THREE.Group();
      ring.position.set(0, 0.25, 0);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const w = box(0.45, 0.55, 0.22, water, Math.cos(a) * 0.85, 0, Math.sin(a) * 0.85);
        w.rotation.y = -a;
        ring.add(w);
      }
      rig.root.add(ring);

      return (_f, time) => {
        ring.rotation.y = time * 1.4;
      };
    },
  };
}

/** A Grande Coruja Devoradora — Chefe do Campanário das Corujas (Leste). */
/** Coruja Carnifágica — Chefe do Campanário das Corujas (Leste). */ function greatOwlLook(): LookDef {
  return {
    scale: 2.0,
    frame: "strong",
    skin: 0xe5e7eb,
    torso: 0xf3f4f6,
    arms: 0xe5e7eb,
    legs: 0x991b1b,
    face(ctx, s) {
      // Rosto humanoide pálido com olhos vermelhos fundos*//
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#991b1b";
      ctx.fillRect(s * 0.16, s * 0.34, s * 0.24, s * 0.22);
      ctx.fillRect(s * 0.6, s * 0.34, s * 0.24, s * 0.22);
      ctx.fillStyle = "#fef2f2";
      ctx.fillRect(s * 0.22, s * 0.39, s * 0.12, s * 0.12);
      ctx.fillRect(s * 0.66, s * 0.39, s * 0.12, s * 0.12);
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.26, s * 0.43, s * 0.05, s * 0.05);
      ctx.fillRect(s * 0.7, s * 0.43, s * 0.05, s * 0.05);
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(s * 0.38, s * 0.72, s * 0.24, s * 0.04);
    },
    build(rig) {
      const white = plastic(0xf3f4f6, { side: THREE.DoubleSide });
      const silver = plastic(0xd1d5db, { side: THREE.DoubleSide });
      const talon = plastic(0xb91c1c);

      // Juba arredondada de penas brancas em volta do rosto
      rig.body.add(box(1.28, 0.55, 0.85, white, 0, 2.15, -0.05), box(1.1, 0.45, 0.75, silver, 0, 1.5, -0.25));
      // Garras vermelhas enormes
      rig.handR.add(box(0.28, 0.18, 0.45, talon, 0, -0.05, 0.22));
      rig.handL.add(box(0.28, 0.18, 0.45, talon, 0, -0.05, 0.22)); // Asas brancas gigantes
      const wingL = box(1.7, 1.1, 0.12, white, -1.25, 1.85, -0.3);
      wingL.rotation.z = 0.25;
      const wingR = box(1.7, 1.1, 0.12, white, 1.25, 1.85, -0.3);
      wingR.rotation.z = -0.25;
      rig.body.add(wingL, wingR);
      return (_f, time) => {
        const flap = Math.sin(time * 2.8) * 0.18;
        wingL.rotation.y = 0.22 + flap;
        wingR.rotation.y = -0.22 - flap;
      };
    },
  };
}
/** One look per survival enemy id made in sim/survival.ts. */
export const SURVIVAL_LOOKS: Record<string, LookDef> = {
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
  // --- NORTE: O CÍRCULO DO DELÍRIO ---
  "surv-lobos-da-neve": {
    scale: 0.9,
    frame: "balanced",
    skin: 0xf1f5f9,
    torso: 0xe2e8f0,
    arms: 0xcbd5e1,
    legs: 0x94a3b8,
    face() {},
    build(rig) {
      // Esconde o corpo humanoide e monta o lobo quadrúpede no rig.root
      rig.body.visible = false;

      const fur = plastic(0xf1f5f9);
      const furLight = plastic(0xe2e8f0);
      const furDark = plastic(0x94a3b8);
      const nose = plastic(0x1e293b);
      const eyeMat = glow(0x38bdf8);

      const wolf = new THREE.Group();
      // Tronco + peito peludo
      wolf.add(box(0.56, 0.48, 1.15, fur, 0, 0.68, 0), box(0.62, 0.52, 0.46, furLight, 0, 0.72, 0.42));

      // Cabeça, focinho, nariz, olhos e orelhas pontudas
      const head = new THREE.Group();
      head.position.set(0, 0.92, 0.68);
      head.add(
        box(0.42, 0.36, 0.42, fur, 0, 0, 0.08), // crânio
        box(0.22, 0.16, 0.3, furLight, 0, -0.07, 0.38), // focinho
        box(0.1, 0.08, 0.08, nose, 0, -0.03, 0.53), // nariz
        box(0.08, 0.06, 0.04, eyeMat, -0.12, 0.06, 0.29), // olho E
        box(0.08, 0.06, 0.04, eyeMat, 0.12, 0.06, 0.29), // olho D
      );
      for (const side of [-1, 1]) {
        const ear = box(0.12, 0.24, 0.08, furDark, side * 0.14, 0.26, 0.02);
        ear.rotation.z = side * -0.15;
        head.add(ear);
      }
      wolf.add(head);

      // 4 patas em pivô para animar a corrida
      const legs: THREE.Mesh[] = [];
      const legPos: [number, number][] = [
        [-0.2, 0.42],
        [0.2, 0.42],
        [-0.2, -0.42],
        [0.2, -0.42],
      ];
      for (const [x, z] of legPos) {
        const leg = box(0.16, 0.48, 0.16, furDark, x, 0.26, z);
        wolf.add(leg);
        legs.push(leg);
      }

      // Cauda felpuda
      const tail = box(0.16, 0.16, 0.62, furDark, 0, 0.82, -0.78);
      tail.rotation.x = 0.35;
      wolf.add(tail);

      rig.root.add(wolf);

      return (f, time) => {
        const run = Math.min(1, f.speedNow / 5);
        const phase = time * 12;
        if (legs[0]) legs[0].rotation.x = Math.sin(phase) * 0.65 * run;
        if (legs[3]) legs[3].rotation.x = Math.sin(phase) * 0.65 * run;
        if (legs[1]) legs[1].rotation.x = -Math.sin(phase) * 0.65 * run;
        if (legs[2]) legs[2].rotation.x = -Math.sin(phase) * 0.65 * run;
        tail.rotation.y = Math.sin(time * (run > 0.1 ? 10 : 4)) * 0.28;
        head.rotation.x = f.anim.name === "dash" ? -0.25 : 0;
      };
    },
  },

  "surv-bandidos-da-montanha": {
    scale: 0.84,
    frame: "balanced",
    skin: 0xc89b7b,
    torso: 0x5c3d2e,
    arms: 0x4a3023,
    legs: 0x2a2421,
    face(ctx, s) {
      eyes(ctx, s, "#e2e8f0");
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, s * 0.6, s, s * 0.4); // máscara de pano contra o frio
    },
    build(rig) {
      const hood = plastic(0x3b261c);
      const scarf = plastic(0x38bdf8);
      const steel = plastic(0x94a3b8, { metalness: 0.6 });
      const wood = plastic(0x4a3524);
      // Capuz + cachecol azul-gelo
      rig.head.add(box(0.58, 0.24, 0.56, hood, 0, 0.55, -0.02));
      rig.body.add(box(0.92, 0.18, 0.52, scarf, 0, 2.18, 0.02));
      // Machadinha na mão direita
      rig.handR.add(box(0.07, 0.07, 0.9, wood, 0, 0, 0.35), box(0.08, 0.32, 0.26, steel, 0, 0.08, 0.72));
    },
  },

  "surv-druida-da-nevasca": {
    scale: 0.88,
    frame: "slender",
    skin: 0xcbd5e1,
    torso: 0x1e3a34,
    arms: 0x164e45,
    legs: 0x0f2924,
    face(ctx, s) {
      eyes(ctx, s, "#7fd4ff");
    },
    build(rig) {
      const branch = plastic(0x4a3524);
      const ice = glow(0x7fd4ff);
      // Galhos de alce na cabeça (chifres de druida)
      for (const side of [-1, 1]) {
        const antler = box(0.08, 0.56, 0.08, branch, side * 0.26, 0.8, 0);
        antler.rotation.z = side * -0.42;
        const twig = box(0.06, 0.28, 0.06, branch, side * 0.42, 0.96, 0);
        twig.rotation.z = side * 0.2;
        rig.head.add(antler, twig);
      }
      // Cajado com cristal de gelo
      rig.handR.add(box(0.07, 0.07, 1.75, branch, 0, 0, 0.35), box(0.24, 0.32, 0.24, ice, 0, 0, 1.28));
    },
  },

  "surv-cacador-espectral": {
    scale: 0.86,
    frame: "slender",
    skin: 0x93c5fd,
    torso: 0x1e3a8a,
    arms: 0x3b82f6,
    legs: 0x172554,
    face(ctx, s) {
      eyes(ctx, s, "#e0f2fe");
    },
    build(rig) {
      const cloak = plastic(0x1d4ed8, { transparent: true, opacity: 0.78, side: THREE.DoubleSide });
      const bow = glow(0x7fd4ff);
      // Capa fantasmagórica e arco de gelo
      rig.body.add(box(0.84, 1.35, 0.06, cloak, 0, 1.38, -0.28));
      rig.head.add(box(0.56, 0.22, 0.54, cloak, 0, 0.56, -0.02));
      rig.handR.add(box(0.08, 1.05, 0.08, bow, 0, 0, 0.38), box(0.04, 0.04, 0.9, glow(0xe0f2fe), 0, 0, 0.5));
    },
  },

  "surv-yeti-ancestral": {
    scale: 1.38,
    frame: "strong",
    skin: 0xdbeafe,
    torso: 0xf1f5f9,
    arms: 0xe2e8f0,
    legs: 0xcbd5e1,
    face(ctx, s) {
      eyes(ctx, s, "#38bdf8");
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(s * 0.28, s * 0.64, s * 0.44, s * 0.14); // boca/presa
    },
    build(rig) {
      const ice = glow(0x7fd4ff);
      const horn = plastic(0x64748b);
      const fur = plastic(0xe2e8f0);
      // Chifres curvados + ombros enormes + punhos de gelo
      for (const side of [-1, 1]) {
        const h = box(0.14, 0.44, 0.14, horn, side * 0.28, 0.72, 0.04);
        h.rotation.z = side * -0.5;
        rig.head.add(h);
        rig.body.add(box(0.56, 0.46, 0.62, fur, side * 0.72, 2.25, 0));
      }
      rig.handR.add(box(0.36, 0.36, 0.36, ice, 0, 0, 0.12));
      rig.handL.add(box(0.36, 0.36, 0.36, ice, 0, 0, 0.12));
    },
  },
  // --- LESTE: O CAMPANÁRIO DAS CORUJAS ---
  "surv-cultista-de-mascara-de-coruja": {
    scale: 0.86,
    frame: "balanced",
    skin: 0xd6c7b2,
    torso: 0xe5dcc5,
    arms: 0xd6c7b2,
    legs: 0xc2b299,
    face(ctx, s) {
      // Máscara creme de coruja com olhos vermelhos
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
      // Galhos/chifres na cabeça
      for (const side of [-1, 1]) {
        const h = box(0.08, 0.48, 0.08, bone, side * 0.24, 0.78, 0);
        h.rotation.z = side * -0.45;
        rig.head.add(h);
      }
      // Gola de penas + sangue no peito
      rig.body.add(box(0.95, 0.26, 0.56, feather, 0, 2.15, 0), box(0.14, 0.85, 0.04, blood, 0, 1.55, 0.24));
      // Cajado ritual com aro de osso
      rig.handR.add(box(0.06, 0.06, 1.65, bone, 0, 0, 0.35), box(0.36, 0.36, 0.06, bone, 0, 0, 1.2));
    },
  },

  "surv-coruja-carniceira": {
    scale: 0.78,
    frame: "balanced",
    skin: 0x5c3d28,
    torso: 0x6b4a32,
    arms: 0x4a3221,
    legs: 0x2e1e13,
    face(ctx, s) {
      // Olhos amarelos brilhantes + bico
      ctx.fillStyle = "#facc15";
      ctx.fillRect(s * 0.18, s * 0.36, s * 0.22, s * 0.2);
      ctx.fillRect(s * 0.6, s * 0.36, s * 0.22, s * 0.2);
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(s * 0.44, s * 0.52, s * 0.12, s * 0.22);
    },
    build(rig) {
      const feather = plastic(0x4a3221, { side: THREE.DoubleSide });
      const beak = plastic(0xd4a64a);
      // Orelhas pontudas + bico
      for (const side of [-1, 1]) {
        const ear = box(0.1, 0.32, 0.1, feather, side * 0.22, 0.7, 0);
        ear.rotation.z = side * -0.25;
        rig.head.add(ear);
      }
      rig.head.add(box(0.12, 0.16, 0.22, beak, 0, 0.24, 0.3));
      // Asas abertas (voando o tempo todo)
      const wingL = box(1.1, 0.65, 0.08, feather, -0.82, 1.75, -0.2);
      const wingR = box(1.1, 0.65, 0.08, feather, 0.82, 1.75, -0.2);
      rig.body.add(wingL, wingR);
      return (_f, time) => {
        rig.body.position.y += 0.65 + Math.sin(time * 4) * 0.12;
        const flap = Math.sin(time * 9) * 0.28;
        wingL.rotation.z = 0.25 + flap;
        wingR.rotation.z = -0.25 - flap;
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
    face(ctx, s) {
      // Máscara branca lisa e assustadora
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.26, s * 0.38, s * 0.1, s * 0.1);
      ctx.fillRect(s * 0.64, s * 0.38, s * 0.1, s * 0.1);
    },
    build(rig) {
      const cloth = plastic(0x0b0b0e, { side: THREE.DoubleSide });
      const wood = plastic(0x5c4033);
      // Manto preto longo + pernas de pau compridas nas mãos/braços
      rig.body.add(box(0.85, 1.9, 0.48, cloth, 0, 1.15, 0));
      rig.handR.add(box(0.08, 0.08, 2.2, wood, 0, 0, 0.95));
      rig.handL.add(box(0.08, 0.08, 2.2, wood, 0, 0, 0.95));
    },
  },

  "surv-pregador-do-sino": {
    scale: 0.92,
    frame: "slender",
    skin: 0xe5e7eb,
    torso: 0x4a3221,
    arms: 0x3b2618,
    legs: 0x2a1b12,
    face(ctx, s) {
      // Rosto pálido de mulher (Harpia)
      ctx.fillStyle = "#e5e7eb";
      ctx.fillRect(0, 0, s, s);
      eyes(ctx, s, "#111111");
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(s * 0.34, s * 0.72, s * 0.32, s * 0.05);
    },
    build(rig) {
      const feather = plastic(0x4a3221, { side: THREE.DoubleSide });
      const wingL = box(1.2, 0.85, 0.08, feather, -0.9, 1.75, -0.25);
      const wingR = box(1.2, 0.85, 0.08, feather, 0.9, 1.75, -0.25);
      rig.body.add(wingL, wingR);
      return (_f, time) => {
        rig.body.position.y += 0.55 + Math.sin(time * 2.5) * 0.1;
        const flap = Math.sin(time * 5) * 0.18;
        wingL.rotation.z = 0.18 + flap;
        wingR.rotation.z = -0.18 - flap;
      };
    },
  },

  "surv-o-vigia-do-campanario": {
    scale: 1.28,
    frame: "strong",
    skin: 0x52525b,
    torso: 0x3f3f46,
    arms: 0xdc2626,
    legs: 0x27272a,
    face(ctx, s) {
      // Máscara vermelha de coruja do Haruspex
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(0, 0, s, s);
      ctx.fillStyle = "#fef2f2";
      ctx.fillRect(s * 0.18, s * 0.34, s * 0.22, s * 0.2);
      ctx.fillRect(s * 0.6, s * 0.34, s * 0.22, s * 0.2);
      ctx.fillStyle = "#111111";
      ctx.fillRect(s * 0.26, s * 0.4, s * 0.08, s * 0.08);
      ctx.fillRect(s * 0.66, s * 0.4, s * 0.08, s * 0.08);
    },
    build(rig) {
      const white = plastic(0xf1f5f9, { side: THREE.DoubleSide });
      const red = plastic(0xdc2626);
      const iron = plastic(0xd4d4d8, { metalness: 0.7 });
      // Orelhas vermelhas da máscara
      for (const side of [-1, 1]) {
        rig.head.add(box(0.12, 0.26, 0.1, red, side * 0.22, 0.66, 0.04));
      }
      // Juba enorme de penas brancas nas costas/ombros
      rig.body.add(box(1.18, 0.95, 0.45, white, 0, 2.05, -0.25), box(0.95, 0.35, 0.55, white, 0, 2.25, 0.05));
      // Foice/gancho de osso na mão direita + corda vermelha
      rig.handR.add(box(0.07, 0.07, 1.35, white, 0, 0, 0.45), box(0.06, 0.12, 0.55, iron, 0.18, 0, 1.05));
    },
  },
  "surv-chefe": krylianLook(),
  "surv-chefe-circulo-do-delirio": delirioLook(),
  "surv-chefe-fosso-infernal": krylianLook(),
  "surv-chefe-templo-submarino": umibozuLook(),
  "surv-chefe-campanario-das-corujas": greatOwlLook(),
};
