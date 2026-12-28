import { ROLE_STYLE, type EnemyRole } from "../../../data/survivalStories";
import { box, plastic, type LookDef } from "../rig";
import { eyes, glow } from "./helpers";

const hex = (c: string) => parseInt(c.slice(1), 16);

/** Placeholder look of a survival role: its color and size from ROLE_STYLE, plus one mark that tells the roles apart. */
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

/** A boss: the boss role in its own colors, with horns. */
function bossLook(body: number, skin: number, eye: string, horn: number, scale = ROLE_STYLE.chefe.scale): LookDef {
  return {
    scale,
    frame: "strong",
    skin,
    torso: body,
    arms: body,
    legs: body,
    face(ctx, s) {
      eyes(ctx, s, eye);
    },
    build(rig) {
      const m = glow(horn);
      for (const side of [-1, 1]) {
        const h = box(0.12, 0.5, 0.12, m, side * 0.24, 0.85, 0);
        h.rotation.z = side * -0.35;
        rig.head.add(h);
      }
      rig.body.add(box(0.3, 0.3, 0.06, m, 0, 1.75, 0.24));
    },
  };
}

/** One look per survival enemy id made in sim/survival.ts. */
export const SURVIVAL_LOOKS: Record<string, LookDef> = {
  "surv-basico": roleLook("basico", "#d9c27a", false),
  "surv-atirador": roleLook("atirador", "#7fd4ff", false, (rig) => {
    rig.handR.add(box(0.08, 0.1, 0.9, plastic(0x3f3f46), 0, 0, 0.4));
  }),
  "surv-suporte": roleLook("suporte", "#9dffb0", false, (rig) => {
    rig.handR.add(box(0.07, 0.07, 1.6, plastic(0x4a3524), 0, 0, 0.3), box(0.22, 0.22, 0.22, glow(0x4ade80), 0, 0, 1.15));
  }),
  "surv-assassino": roleLook("assassino", "#e9b3ff", false, (rig) => {
    const blade = plastic(0xd4d4d8, { metalness: 0.6 });
    rig.handR.add(box(0.05, 0.12, 0.6, blade, 0, 0, 0.35));
    rig.handL.add(box(0.05, 0.12, 0.6, blade, 0, 0, 0.35));
  }),
  "surv-tanque": roleLook("tanque", "#ffb36b", true, (rig) => {
    const plate = plastic(0x3a3a40, { metalness: 0.5 });
    for (const side of [-1, 1]) rig.body.add(box(0.5, 0.22, 0.6, plate, side * 0.72, 2.3, 0));
  }),
  "surv-chefe": bossLook(hex(ROLE_STYLE.chefe.color), 0x2a2a30, "#ffd27a", 0xff5a3c),
  "surv-chefe-circulo-do-delirio": bossLook(0xbfe6f5, 0xe8f6ff, "#7fd4ff", 0x9be7ff),
  "surv-chefe-fosso-infernal": bossLook(0x5a1410, 0x8a1c14, "#ffd27a", 0xff6a1a),
  "surv-chefe-templo-submarino": bossLook(0x07090d, 0x07090d, "#8fa0ff", 0x5a6cff, 1.9),
  "surv-chefe-campanario-das-corujas": bossLook(0x4a3f33, 0x6b5a46, "#ffd23a", 0xc9a25a),
};
