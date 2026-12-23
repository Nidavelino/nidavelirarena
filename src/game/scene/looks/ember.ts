import { box, plastic, type LookDef } from "../rig";
import { costume, belt, boots, eyes, glow, hair } from "./helpers";

export const emberLook: LookDef = {
  frame: "slender",
  scale: 0.84,
  skin: 0xf1d9c5,
  torso: 0xc2410c,
  arms: 0xf1d9c5,
  legs: 0x321c18,
  face(ctx, s) {
    eyes(ctx, s, "#22c55e");
    ctx.fillStyle = "#111111";
    for (const x of [0.3, 0.7]) ctx.fillRect(s * (x - 0.06), s * 0.58, s * 0.12, s * 0.08);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.28, 0); ctx.lineTo(s * 0.5, s * 0.22); ctx.lineTo(s * 0.72, 0); ctx.fill();
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.25); ctx.lineTo(s * 0.67, s * 0.55); ctx.lineTo(s * 0.5, s * 0.72); ctx.lineTo(s * 0.33, s * 0.55); ctx.closePath(); ctx.stroke();
  },
  build(rig) {
    costume(rig,"ember",0x532516,0xad7135);
    hair(rig, 0x15151a, 0.4);
    // A swept-up crown of black hair.
    const black = plastic(0x15151a);
    for (const x of [-0.22, 0, 0.22]) {
      const spike = box(0.18, 0.3, 0.2, black, x, 0.78, -0.05);
      spike.rotation.x = -0.3;
      rig.head.add(spike);
    }
    belt(rig, 0x5a2012);
    boots(rig, 0x271818);
    const fire = glow(0xf97316);
    for (const hand of [rig.handL, rig.handR]) hand.add(box(0.52, 0.25, 0.52, fire, 0, 0.06, 0));
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.54, 0.16, 0.54, plastic(0x9a3412), 0, -0.2, 0));
    const jets = [box(0.22, 0.75, 0.22, fire, -0.25, -0.15, 0), box(0.22, 0.75, 0.22, fire, 0.25, -0.15, 0)];
    rig.root.add(...jets);
    return (f, time) => {
      // Charging builds the glow; the stronger the Superaquecimento, the hotter he burns.
      const level = f.statuses.find((s) => s.kind === "overheat")?.stacks ?? 0;
      const charging = f.charging?.index === 3 ? f.charging.t : 0;
      fire.emissiveIntensity = 1.2 + level * 1.1 + charging * 1.6 + Math.sin(time * 14) * 0.35;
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
