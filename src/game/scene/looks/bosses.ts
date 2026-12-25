import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, belt, blade, blocking, boots, costume, eyes, glow, hair, ward } from "./helpers";

/** Brunj: a tall green orc with white hair combed back, round gold glasses, a white pirate coat and a moonlight greatsword. */
export const brunjLook: LookDef = {
  frame: "strong",
  scale: 1.26,
  skin: 0x4f8f3d,
  torso: 0xf1ede4,
  arms: 0xf1ede4,
  legs: 0x3b2a1e,
  face(ctx, s) {
    eyes(ctx, s, "#fde68a", true);
    // Round gold glasses.
    ctx.strokeStyle = "#d6ad5c";
    ctx.lineWidth = s * 0.035;
    for (const x of [0.3, 0.7]) {
      ctx.beginPath();
      ctx.arc(s * x, s * 0.47, s * 0.15, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(s * 0.45, s * 0.47);
    ctx.lineTo(s * 0.55, s * 0.47);
    ctx.stroke();
    // Tusks over the laugh.
    ctx.fillStyle = "#f5f0dc";
    for (const x of [0.27, 0.65]) ctx.fillRect(s * x, s * 0.6, s * 0.08, s * 0.16);
  },
  chest(ctx, s) {
    // The coat hangs open over a pale shirt; gold buttons down both edges.
    ctx.fillStyle = "#d9d2c2";
    ctx.beginPath();
    ctx.moveTo(s * 0.26, 0);
    ctx.lineTo(s * 0.74, 0);
    ctx.lineTo(s * 0.62, s);
    ctx.lineTo(s * 0.38, s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4f8f3d";
    ctx.beginPath();
    ctx.moveTo(s * 0.38, 0);
    ctx.lineTo(s * 0.5, s * 0.2);
    ctx.lineTo(s * 0.62, 0);
    ctx.fill();
    ctx.fillStyle = "#d6ad5c";
    for (const y of [0.16, 0.34, 0.52, 0.7, 0.88]) {
      ctx.fillRect(s * 0.15, s * y, s * 0.07, s * 0.07);
      ctx.fillRect(s * 0.78, s * y, s * 0.07, s * 0.07);
    }
    ctx.fillRect(s * 0.24, 0, s * 0.03, s);
    ctx.fillRect(s * 0.73, 0, s * 0.03, s);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#d6ad5c";
    ctx.fillRect(0, s * 0.8, s, s * 0.12);
    ctx.fillRect(0, s * 0.06, s, s * 0.04);
  },
  build(rig) {
    // Long white tails.
    costume(rig, "severino", 0xe7e2d6, 0xd6ad5c);
    hair(rig, 0xf1f5f9, 0.5, { slick: true });
    belt(rig, 0x1c1917);
    boots(rig, 0x1a120d);
    const gold = plastic(0xd6ad5c, { metalness: 0.6 });
    const white = plastic(0xf1ede4);
    // A high collar and gold epaulettes.
    rig.body.add(box(1.0, 0.18, 0.5, white, 0, 2.22, -0.04));
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.5, 0.1, 0.5, gold, 0, 0.04, 0));
    // Tusks and the glasses' rims, standing out from the face.
    for (const side of [-1, 1]) {
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 5), plastic(0xf5f0dc));
      tusk.position.set(side * 0.13, 0.2, 0.26);
      rig.head.add(tusk);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.015, 4, 12), gold);
      rim.position.set(side * 0.12, 0.34, 0.25);
      rig.head.add(rim);
    }
    // The moonlight greatsword.
    const sword = blade(0x93c5fd, 2.5, 0.36);
    const moon = glow(0x60a5fa);
    sword.add(box(0.03, 0.4, 2.4, moon, 0, 0, 1.55));
    rig.handR.add(sword);
    // His block: a portal that swallows what flies at him.
    ward(rig, "portal", 0x60a5fa, 0x070b1f);
    return (f, time) => {
      // He sinks out of sight while he crosses his portal.
      rig.body.visible = !(f.anim.name === "vanish" && f.anim.t > 0.3);
      moon.emissiveIntensity = 1.5 + Math.sin(time * 4) * 0.5;
    };
  },
};

/** Misty: Draella's mirror with very long black hair and all-black eyes, in night blue with a pale yellow V and a dark cape. */
export const mistyLook: LookDef = {
  frame: "slender",
  scale: 1.02,
  skin: 0xf1e2d6,
  torso: 0x2b2a3a,
  arms: 0xf1e2d6,
  legs: 0x1d1c28,
  face(ctx, s) {
    // Eyes that are black all the way through: no iris, no shine.
    ctx.fillStyle = "#050507";
    for (const x of [0.3, 0.7]) ctx.fillRect(s * (x - 0.11), s * 0.39, s * 0.22, s * 0.16);
    ctx.fillStyle = "#7a4141";
    ctx.fillRect(s * 0.39, s * 0.74, s * 0.22, s * 0.035);
  },
  chest(ctx, s) {
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.15, s * 0.1);
    ctx.lineTo(s * 0.5, s * 0.55);
    ctx.lineTo(s * 0.85, s * 0.1);
    ctx.stroke();
  },
  build(rig) {
    costume(rig, "draella", 0x24233a, 0xe8d98a);
    const locks = hair(rig, 0x0b0b10, 2.6);
    belt(rig, 0x3a3550);
    boots(rig, 0x24233a);
    const skin = plastic(0xf1e2d6);
    for (const side of [-1, 1]) {
      const ear = box(0.32, 0.13, 0.12, skin, side * 0.45, 0.36, 0.05);
      ear.rotation.z = side * 0.4;
      rig.head.add(ear);
    }
    // A bow of light.
    const light = glow(0xfef08a);
    const bow = new THREE.Group();
    const upper = box(0.1, 0.75, 0.1, light, 0, 0.4, 0.18);
    const lower = box(0.1, 0.75, 0.1, light, 0, -0.4, 0.18);
    upper.rotation.x = -0.4;
    lower.rotation.x = 0.4;
    bow.add(upper, lower, box(0.03, 1.35, 0.03, plastic(0xffffff), 0, 0, -0.07));
    rig.handL.add(aimed(bow));
    rig.handR.add(blade(0xe5e7eb, 0.7, 0.14));
    const cloak = box(0.82, 1.3, 0.07, plastic(0x1b1a2b), 0, 1.25, -0.35);
    rig.body.add(cloak);
    // Pale gold cuffs on bare arms.
    for (const arm of [rig.armL, rig.armR])
      arm.add(box(0.32, 0.12, 0.32, plastic(0xe8d98a, { metalness: 0.6 }), 0, -0.66, 0));
    ward(rig, "pane", 0xfde68a, 0xfbbf24);
    return (f, time) => {
      locks.rotation.z = Math.sin(time * 2) * 0.025;
      cloak.rotation.x = 0.12 + f.speedNow * 0.055;
      light.emissiveIntensity = 1.4 + Math.sin(time * 5) * 0.4;
    };
  },
};

/** Lúcifer: 1ª fase com sobretudo branco longo, pele carmesim, rabo de cavalo, sem auréola e sem espada; 2ª fase sem camisa, cabelo solto e asas abertas. */
export const luciferLook: LookDef = {
  frame: "balanced",
  scale: 1.14,
  skin: 0xf1ddcc,
  torso: 0xf1ddcc,
  arms: 0xf1ddcc,
  legs: 0xe8e4dc,
  face(ctx, s) {
    eyes(ctx, s, "#fbbf24");
    // Sobrancelhas fechadas
    ctx.fillStyle = "#6e0d1e";
    ctx.save();
    ctx.translate(s * 0.27, s * 0.35);
    ctx.rotate(0.18);
    ctx.fillRect(-s * 0.1, -s * 0.02, s * 0.22, s * 0.032);
    ctx.restore();
    ctx.save();
    ctx.translate(s * 0.73, s * 0.35);
    ctx.rotate(-0.18);
    ctx.fillRect(-s * 0.12, -s * 0.02, s * 0.22, s * 0.032);
    ctx.restore();
    // Marca vermelha fina sob o olho direito
    ctx.fillStyle = "#9b111e";
    ctx.fillRect(s * 0.69, s * 0.54, s * 0.026, s * 0.13);
    ctx.fillRect(s * 0.66, s * 0.61, s * 0.08, s * 0.02);
  },
  chest(ctx, s) {
    // Peitoral exposto na 2ª fase com a cruz carmesim brilhante
    ctx.strokeStyle = "#dc143c";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.1);
    ctx.lineTo(s * 0.5, s * 0.8);
    ctx.moveTo(s * 0.25, s * 0.3);
    ctx.lineTo(s * 0.75, s * 0.3);
    ctx.stroke();
    ctx.strokeStyle = "#c9b3a1";
    ctx.lineWidth = s * 0.02;
    for (const y of [0.55, 0.68, 0.81]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.34, s * y);
      ctx.lineTo(s * 0.66, s * y);
      ctx.stroke();
    }
  },
  build(rig) {
    const hairColor = 0xa61024;
    const tiedHair = hair(rig, hairColor, 1.85, { ponytail: true, slick: true });
    const looseHair = hair(rig, hairColor, 2.0, { slick: true });
    looseHair.visible = false;

    boots(rig, 0x261c1a);

    const white = plastic(0xf1ede6);
    const lining = plastic(0x6e0d1e, { side: THREE.DoubleSide });
    const fur = plastic(0x7d0d22);
    const gold = plastic(0xc9a24b, { metalness: 0.6 });
    const darkLeather = plastic(0x181316);
    const chainMat = plastic(0x9ca3af, { metalness: 0.7 });
    const gem = glow(0xdc143c);

    // 1ª fase: sobretudo longo branco com forro carmesim, gola/punhos de pele, gemas e cintos duplos
    const coat = new THREE.Group();

    // Terno interno branco com gola alta e bordado frontal em vermelho/dourado
    coat.add(
      box(0.92, 1.02, 0.48, white, 0, 1.72, 0),
      box(0.42, 0.16, 0.42, white, 0, 2.26, 0.01),
      box(0.14, 0.86, 0.03, lining, 0, 1.74, 0.25),
      box(0.05, 0.86, 0.035, gold, -0.09, 1.74, 0.252),
      box(0.05, 0.86, 0.035, gold, 0.09, 1.74, 0.252),
    );

    // Ombreiras e gola de pele vermelha escura
    coat.add(
      box(1.12, 0.18, 0.56, fur, 0, 2.22, -0.04),
      box(0.2, 0.55, 0.14, fur, -0.38, 1.98, 0.21),
      box(0.2, 0.55, 0.14, fur, 0.38, 1.98, 0.21),
    );

    // Abas longas do sobretudo aberto (frente esquerda/direita e costas)
    const backTail = box(1.04, 1.48, 0.06, white, 0, 0.92, -0.29);
    const backLining = box(0.98, 1.44, 0.03, lining, 0, 0.92, -0.255);
    const backGold = box(1.0, 0.08, 0.07, gold, 0, 0.26, -0.29);
    const backRed = box(0.86, 0.16, 0.07, lining, 0, 0.38, -0.29);
    coat.add(backTail, backLining, backGold, backRed);

    for (const side of [-1, 1]) {
      const flap = box(0.42, 1.38, 0.06, white, side * 0.34, 0.88, 0.24);
      flap.rotation.y = side * 0.18;
      const flapLining = box(0.38, 1.34, 0.03, lining, side * 0.31, 0.88, 0.205);
      flapLining.rotation.y = side * 0.18;
      const hemGold = box(0.4, 0.08, 0.07, gold, side * 0.34, 0.27, 0.24);
      hemGold.rotation.y = side * 0.18;
      const hemRed = box(0.26, 0.24, 0.07, lining, side * 0.34, 0.44, 0.24);
      hemRed.rotation.y = side * 0.18;
      coat.add(flap, flapLining, hemGold, hemRed);

      // Capa lateral do sobretudo
      const sidePanel = box(0.06, 1.36, 0.56, white, side * 0.52, 0.89, -0.02);
      const sideInner = box(0.03, 1.32, 0.5, lining, side * 0.485, 0.89, -0.02);
      coat.add(sidePanel, sideInner);

      // Gema vermelha em losango no ombro/peito
      const diamond = box(0.11, 0.11, 0.05, gem, side * 0.3, 1.72, 0.265);
      diamond.rotation.z = Math.PI / 4;
      const frame = box(0.15, 0.15, 0.04, gold, side * 0.3, 1.72, 0.258);
      frame.rotation.z = Math.PI / 4;
      coat.add(frame, diamond);
    }

    // Dois cintos pretos com fivela vermelha e corrente lateral
    for (const y of [1.26, 1.1]) {
      coat.add(box(0.96, 0.09, 0.52, darkLeather, 0, y, 0));
      const buckle = box(0.12, 0.12, 0.05, gem, 0, y, 0.275);
      buckle.rotation.z = Math.PI / 4;
      coat.add(buckle);
    }
    coat.add(box(0.04, 0.42, 0.04, chainMat, -0.44, 0.96, 0.22), box(0.32, 0.04, 0.04, chainMat, -0.28, 0.78, 0.25));

    rig.body.add(coat);

    // Mangas largas brancas com punho de pele vermelha e detalhe dourado
    const sleeves: THREE.Object3D[] = [];
    for (const arm of [rig.armL, rig.armR]) {
      const upper = box(0.46, 0.58, 0.46, white, 0, -0.27, 0);
      const lower = box(0.4, 0.46, 0.4, white, 0, -0.7, 0);
      const cuff = box(0.46, 0.16, 0.46, fur, 0, -0.88, 0);
      const trim = box(0.44, 0.05, 0.44, gold, 0, -0.78, 0);
      arm.add(upper, lower, cuff, trim);
      sleeves.push(upper, lower, cuff, trim);
    }

    // 2ª fase: trapos da roupa rasgada e marca brilhante no peito
    const rags = new THREE.Group();
    for (const [x, r] of [
      [-0.3, 0.3],
      [0.05, -0.2],
      [0.32, 0.25],
    ] as const) {
      const rag = box(0.2, 0.4, 0.04, white, x, 1.22, 0.24);
      rag.rotation.z = r;
      rags.add(rag);
    }
    rags.visible = false;
    rig.body.add(rags);

    // Asas carmesim (presentes nas duas fases e usadas para bloquear)
    const feather = plastic(0xdc143c, { side: THREE.DoubleSide });
    const dark = plastic(0x8f0f28, { side: THREE.DoubleSide });
    const wings: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.28, 2.0, -0.3);
      for (let i = 0; i < 5; i++) {
        const f1 = box(
          0.26,
          1.25 - i * 0.14,
          0.05,
          i % 2 ? dark : feather,
          side * (0.2 + i * 0.26),
          0.2 - i * 0.16,
          -i * 0.03,
        );
        f1.rotation.z = side * (-0.25 - i * 0.22);
        wing.add(f1);
      }
      rig.body.add(wing);
      wings.push(wing);
    }

    // Espada de luz (oculta na 1ª fase, aparece na 2ª fase)
    const light = glow(0xfff3b0);
    const sword = new THREE.Group();
    sword.add(
      box(0.08, 0.08, 0.3, gold, 0, 0, 0.06),
      box(0.08, 0.36, 0.07, gold, 0, 0, 0.24),
      box(0.06, 0.16, 1.8, light, 0, 0, 1.18),
    );
    sword.visible = false;
    rig.handR.add(sword);

    const fury = glow(0xdc143c);
    const aura = box(0.5, 0.06, 0.03, fury, 0, 1.95, 0.235);
    aura.visible = false;
    rig.body.add(aura);

    return (f, time) => {
      const risen = f.vars["phase"] === 2;
      const fly = !f.grounded && f.statuses.some((s) => s.hover !== undefined);
      coat.visible = !risen;
      for (const sl of sleeves) sl.visible = !risen;
      tiedHair.visible = !risen;
      looseHair.visible = risen;
      rags.visible = risen;
      aura.visible = risen;
      sword.visible = risen;
      gem.emissiveIntensity = 1.2 + Math.sin(time * 3) * 0.25;
      light.emissiveIntensity = 1.6 + Math.sin(time * 5) * 0.4;
      fury.emissiveIntensity = 2 + Math.sin(time * 9) * 0.8;
      for (let i = 0; i < wings.length; i++) {
        const w = wings[i];
        if (!w) continue;
        const side = i === 0 ? -1 : 1;
        const beat = fly ? Math.sin(time * 11) * 0.45 : Math.sin(time * 1.4) * 0.05;
        w.scale.setScalar((risen ? 1.35 : 1) * (fly ? 1.15 : 0.9));
        // Bloqueio: as asas fecham à frente do corpo.
        const shut = blocking(f);
        w.rotation.y = side * (shut ? -1.75 : fly ? -0.15 + beat : 0.55 + beat);
        w.rotation.z = side * (fly ? -0.2 : 0.15);
      }
    };
  },
};
