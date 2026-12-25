import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, glow, hair } from "./helpers";

export const glandoLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: 0x6d4b94,
  torso: 0x111116,
  arms: 0x111116,
  legs: 0x0f0f14,
  face(ctx, s) {
    eyes(ctx, s, "#7dd3fc");
    ctx.fillStyle = "#181024";
    // Sobrancelhas frias e marcadas
    ctx.fillRect(s * 0.22, s * 0.34, s * 0.18, s * 0.045);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.18, s * 0.045);
    // Expressão serena/fria
    ctx.fillRect(s * 0.38, s * 0.68, s * 0.24, s * 0.04);
  },
  chest(ctx, s) {
    // Decote elegante em V com pele roxa e gola dourada
    ctx.fillStyle = "#6d4b94";
    ctx.beginPath();
    ctx.moveTo(s * 0.36, 0);
    ctx.lineTo(s * 0.5, s * 0.24);
    ctx.lineTo(s * 0.64, 0);
    ctx.fill();

    // Bordado dourado no peito (estilo nobre)
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.66, 0);
    ctx.stroke();

    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.5, s * 0.96);
    ctx.moveTo(s * 0.26, s * 0.38);
    ctx.lineTo(s * 0.44, s * 0.5);
    ctx.moveTo(s * 0.74, s * 0.38);
    ctx.lineTo(s * 0.56, s * 0.5);
    ctx.stroke();

    // Broche de gelo no centro
    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.32);
    ctx.lineTo(s * 0.56, s * 0.42);
    ctx.lineTo(s * 0.5, s * 0.52);
    ctx.lineTo(s * 0.44, s * 0.42);
    ctx.closePath();
    ctx.fill();
  },
  build(rig) {
    costume(rig, "glando", 0x111116, 0xd4af37);
    hair(rig, 0x1b1526, 0.34);

    // Chifres de Tiefling curvados para trás
    const hornDark = plastic(0x23192e);
    const gold = plastic(0xd4af37);
    for (const side of [-1, 1]) {
      const base = box(0.14, 0.32, 0.14, hornDark, side * 0.28, 0.68, -0.05);
      base.rotation.set(-0.45, 0, side * -0.25);
      const mid = box(0.11, 0.34, 0.11, hornDark, side * 0.34, 0.88, -0.22);
      mid.rotation.set(-0.85, 0, side * -0.18);
      const tip = box(0.08, 0.2, 0.08, gold, side * 0.36, 0.98, -0.4);
      tip.rotation.set(-1.1, 0, side * -0.1);
      rig.head.add(base, mid, tip);
    }

    // Ombreiras pretas com friso dourado
    const blackCloth = plastic(0x14141b);
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.58, 0.18, 0.58, blackCloth, 0, 0.22, 0));
      arm.add(box(0.6, 0.06, 0.6, gold, 0, 0.14, 0));
      arm.add(box(0.56, 0.06, 0.56, gold, 0, -0.34, 0));
    }

    // Cinto dourado e botas pretas elegantes
    belt(rig, 0xd4af37);
    boots(rig, 0x0d0d12);

    // Aura/detalhe de gelo e Espada de Gelo fixa na mão direita
    const ice = glow(0x7dd3fc);
    const bladeMat = plastic(0xe0f2fe);
    const hiltMat = plastic(0xd4af37);

    const swordPommel = box(0.12, 0.12, 0.1, hiltMat, 0, 0.02, -0.2);
    const swordHandle = box(0.09, 0.09, 0.44, plastic(0x1c1917), 0, 0.02, 0.04);
    const swordGuard = box(0.46, 0.12, 0.09, hiltMat, 0, 0.02, 0.28);
    const swordBlade = box(0.12, 0.05, 1.9, bladeMat, 0, 0.02, 1.24);
    const swordCore = box(0.05, 0.07, 1.65, ice, 0, 0.02, 1.22);
    const swordTip = box(0.08, 0.04, 0.28, ice, 0, 0.02, 2.28);

    rig.handR.add(swordPommel, swordHandle, swordGuard, swordBlade, swordCore, swordTip);

    // Pequeno cristal flutuante de gelo no ombro esquerdo
    const shard = box(0.16, 0.34, 0.16, ice, -0.68, 0.55, 0);
    shard.rotation.z = 0.25;
    rig.torso.add(shard);

    // Praga stays beside Glando in the pre-fight pose, not a combat summon.
    const praga = new THREE.Group();
    praga.name = "Praga";
    praga.position.set(1.05, 0, 0.35);
    const fur = plastic(0x754526);
    const cream = plastic(0xd6b88b);
    const dark = plastic(0x241710);
    praga.add(box(0.3, 0.28, 0.8, fur, 0, 0.3, 0));
    praga.add(box(0.25, 0.1, 0.7, cream, 0, 0.2, 0.03));
    const head = new THREE.Group();
    head.position.set(0, 0.41, 0.45);
    head.add(box(0.3, 0.27, 0.28, cream), box(0.2, 0.14, 0.2, cream, 0, -0.04, 0.17));
    head.add(box(0.08, 0.07, 0.06, dark, 0, -0.02, 0.29));
    for (const side of [-1, 1]) {
      head.add(box(0.1, 0.13, 0.08, fur, side * 0.12, 0.17, -0.03));
      head.add(box(0.1, 0.08, 0.04, dark, side * 0.09, 0.04, 0.15));
      head.add(box(0.035, 0.035, 0.025, plastic(0x080808), side * 0.09, 0.04, 0.177));
      for (const z of [-0.25, 0.25]) praga.add(box(0.09, 0.19, 0.14, dark, side * 0.1, 0.095, z));
    }
    const tail = box(0.12, 0.12, 0.55, fur, 0, 0.27, -0.62);
    praga.add(head, tail);
    praga.visible = false;
    rig.root.add(praga);

    return (f, time) => {
      // Se o Glando entrar no modo furioso (após perder o furão), o gelo brilha muito mais forte.
      const enraged = f.statuses.some((s) => s.kind === "praga" || s.kind === "furia-furao" || s.kind === "overheat");
      praga.visible = f.vars["versus"] === 1;
      head.rotation.y = Math.sin(time * 1.8) * 0.2;
      tail.rotation.y = Math.sin(time * 4) * 0.22;
      ice.emissiveIntensity = (enraged ? 2.4 : 1.0) + Math.sin(time * (enraged ? 12 : 5)) * 0.3;
      shard.position.y = 0.55 + Math.sin(time * 3.5) * 0.08;
      shard.rotation.y = time * (enraged ? 3.2 : 1.1);
      for (const m of rig.skinMats) {
        m.emissive.setRGB(enraged ? 0.15 : 0, enraged ? 0.28 : 0, enraged ? 0.45 : 0);
      }
    };
  },
};
