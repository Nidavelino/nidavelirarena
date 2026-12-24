import { box, metal, plastic, type LookDef } from "../rig";
import { belt, boots, costume, eyes, glow, hair } from "./helpers";

export const emberLook: LookDef = {
  frame: "slender",
  scale: 0.84,
  skin: 0xf1d9c5,
  torso: 0x16161b,
  arms: 0xf1d9c5,
  legs: 0x141418,
  face(ctx, s) {
    eyes(ctx, s, "#22c55e");
    ctx.fillStyle = "#111111";
    for (const x of [0.3, 0.7]) ctx.fillRect(s * (x - 0.06), s * 0.58, s * 0.12, s * 0.08);
  },
  chest(ctx, s) {
    // Decote em V da túnica preta com pele à mostra
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.66, 0);
    ctx.fill();

    // Amarração (cordões cruzados) na frente da túnica
    ctx.strokeStyle = "#4b3629";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.38, s * 0.08);
    ctx.lineTo(s * 0.62, s * 0.18);
    ctx.moveTo(s * 0.62, s * 0.08);
    ctx.lineTo(s * 0.38, s * 0.18);
    ctx.moveTo(s * 0.41, s * 0.18);
    ctx.lineTo(s * 0.59, s * 0.28);
    ctx.moveTo(s * 0.59, s * 0.18);
    ctx.lineTo(s * 0.41, s * 0.28);
    ctx.stroke();

    // Correia de couro cruzada no peito
    ctx.strokeStyle = "#3f2718";
    ctx.lineWidth = s * 0.09;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.04);
    ctx.lineTo(s * 0.82, s * 0.88);
    ctx.stroke();

    // Fivela metálica na correia
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.44, s * 0.4, s * 0.12, s * 0.12);
    ctx.fillStyle = "#16161b";
    ctx.fillRect(s * 0.47, s * 0.43, s * 0.06, s * 0.06);
  },
  build(rig) {
    // Túnica preta com acabamento discreto em couro escuro
    costume(rig, "ember", 0x16161b, 0x3f2718);

    // Cabelo preto espetado
    hair(rig, 0x121216, 0.38);
    const blackHair = plastic(0x121216);
    const spikes: Array<[number, number, number, number, number, number]> = [
      [0, 0.82, -0.02, -0.25, 0, 0],
      [-0.24, 0.78, -0.04, -0.3, 0, 0.25],
      [0.24, 0.78, -0.04, -0.3, 0, -0.25],
      [-0.36, 0.64, -0.18, -0.45, 0, 0.45],
      [0.36, 0.64, -0.18, -0.45, 0, -0.45],
      [0, 0.68, -0.34, -0.7, 0, 0],
    ];
    for (const [x, y, z, rx, ry, rz] of spikes) {
      const spike = box(0.18, 0.34, 0.2, blackHair, x, y, z);
      spike.rotation.set(rx, ry, rz);
      rig.head.add(spike);
    }

    // Correia cruzada 3D e cinto
    const leather = plastic(0x3b2416);
    const steel = metal(0x8e95a2);
    const strap = box(0.16, 1.15, 0.56, leather, 0, 0.1, 0);
    strap.rotation.z = 0.68;
    rig.torso.add(strap);
    const buckle = box(0.22, 0.2, 0.6, steel, 0.02, 0.12, 0);
    rig.torso.add(buckle);
    belt(rig, 0x2b1a10);

    // Braçadeiras escuras com tiras
    const bracer = plastic(0x1d1d22);
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.56, 0.34, 0.56, bracer, 0, -0.24, 0));
      arm.add(box(0.58, 0.06, 0.58, leather, 0, -0.14, 0));
      arm.add(box(0.58, 0.06, 0.58, leather, 0, -0.34, 0));
    }

    // Calça preta com tiras e botas altas
    boots(rig, 0x121216);
    const legL = (rig as unknown as { legL?: { add: (o: unknown) => void } }).legL;
    const legR = (rig as unknown as { legR?: { add: (o: unknown) => void } }).legR;
    for (const leg of [legL, legR]) {
      if (!leg) continue;
      leg.add(box(0.56, 0.08, 0.56, leather, 0, 0.08, 0));
      leg.add(box(0.56, 0.08, 0.56, leather, 0, -0.12, 0));
      leg.add(box(0.58, 0.07, 0.58, steel, 0, -0.02, 0));
    }

    // Brilho de fogo nas mãos
    const fire = glow(0xf97316);
    for (const hand of [rig.handL, rig.handR]) hand.add(box(0.46, 0.22, 0.46, fire, 0, 0.06, 0));

    // Espada Preta na mão direita
    const bladeMat = metal(0x0f0f14);
    const edgeGlow = glow(0x3f3f46);
    const hiltMat = plastic(0x271a14);
    const swordHandle = box(0.1, 0.42, 0.1, hiltMat, 0, 0.02, 0.12);
    const swordGuard = box(0.44, 0.1, 0.14, steel, 0, 0.2, 0.12);
    const swordBlade = box(0.14, 1.85, 0.06, bladeMat, 0, 1.12, 0.12);
    const swordTip = box(0.1, 0.28, 0.05, edgeGlow, 0, 2.08, 0.12);
    swordHandle.rotation.x = Math.PI / 2;
    swordGuard.rotation.x = Math.PI / 2;
    swordBlade.rotation.x = Math.PI / 2;
    swordTip.rotation.x = Math.PI / 2;
    rig.handR.add(swordHandle, swordGuard, swordBlade, swordTip);

    // Jatos do Voo de Fogo
    const jets = [box(0.22, 0.75, 0.22, fire, -0.25, -0.15, 0), box(0.22, 0.75, 0.22, fire, 0.25, -0.15, 0)];
    rig.root.add(...jets);

    return (f, time) => {
      // Charging builds the glow; the stronger the Superaquecimento, the hotter he burns.
      const level = f.statuses.find((s) => s.kind === "overheat")?.stacks ?? 0;
      const charging = f.charging?.index === 3 ? f.charging.t : 0;
      fire.emissiveIntensity = 1.2 + level * 1.1 + charging * 1.6 + Math.sin(time * 14) * 0.35;
      edgeGlow.emissiveIntensity = 0.25 + level * 0.65 + charging * 0.9;
      edgeGlow.emissive.setHex(level > 0 || charging > 0 ? 0xf97316 : 0x3f3f46);
      const hot = level > 0 || charging > 0 ? Math.min(1, level / 3 + charging / 2) : 0;
      for (const m of rig.skinMats) m.emissive.setRGB(hot * 0.5, hot * 0.14, 0);
      const fly = f.statuses.some((s) => s.kind === "voo");
      for (const j of jets) {
        j.visible = fly;
        j.scale.y = 0.7 + Math.sin(time * 22) * 0.25;
      }
    };
  },
};
