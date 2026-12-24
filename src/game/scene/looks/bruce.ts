import { box, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, hair } from "./helpers";

export const bruceLook: LookDef = {
  frame: "strong",
  scale: 0.94,
  skin: 0xe6c3a5,
  torso: 0x1e293b,
  arms: 0xe6c3a5,
  legs: 0x111827,
  face(ctx, s) {
    eyes(ctx, s, "#38bdf8");
    ctx.fillStyle = "#1f2937";
    // Sobrancelhas marcadas
    ctx.fillRect(s * 0.22, s * 0.34, s * 0.18, s * 0.05);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.18, s * 0.05);
    // Expressão séria
    ctx.fillRect(s * 0.36, s * 0.68, s * 0.28, s * 0.05);
  },
  chest(ctx, s) {
    // Gola da jaqueta / colete de combate
    ctx.fillStyle = "#e6c3a5";
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.lineTo(s * 0.68, 0);
    ctx.fill();

    // Detalhe central do peito
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.22);
    ctx.lineTo(s * 0.5, s * 0.95);
    ctx.stroke();
  },
  build(rig) {
    costume(rig, "bruce", 0x1e293b, 0x334155);
    hair(rig, 0x1c1917, 0.32);
    belt(rig, 0x292524);
    boots(rig, 0x0f172a);

    // Bandagens / luvas de combate nos antebraços e mãos
    const wrap = plastic(0xe5e7eb);
    const guard = plastic(0x334155);
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.55, 0.26, 0.55, wrap, 0, -0.26, 0));
      arm.add(box(0.58, 0.08, 0.58, guard, 0, -0.1, 0));
    }
    for (const hand of [rig.handL, rig.handR]) {
      hand.add(box(0.48, 0.24, 0.48, wrap, 0, 0.04, 0));
    }

    // Retorna função vazia para o loop de animação (sem erro de tipo)
    return () => {};
  },
};
