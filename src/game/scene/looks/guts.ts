import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, eyes, hair, boots, belt, blade, glow } from "./helpers";

/** Guts, the Dragon of the East: tall, pale, black hair, black clothes under heavy armor, a lightning greatsword. */
export const gutsLook: LookDef = {
  frame: "strong",
  scale: 1.1, skin: 0xf1ddcc, torso: 0x17181d, arms: 0x17181d, legs: 0x101116,
  face(ctx, s) {
    eyes(ctx, s, "#4cc9ff");
    ctx.fillStyle = "#101014";
    for (const x of [0.17, 0.63]) ctx.fillRect(s * x, s * 0.35, s * 0.2, s * 0.04);
    // An old scar across the nose.
    ctx.strokeStyle = "#b98a7a"; ctx.lineWidth = s * 0.02;
    ctx.beginPath(); ctx.moveTo(s * 0.36, s * 0.56); ctx.lineTo(s * 0.64, s * 0.62); ctx.stroke();
  },
  chest(ctx, s) {
    ctx.fillStyle = "#2a2c33";
    ctx.fillRect(s * 0.08, s * 0.06, s * 0.84, s * 0.5);
    ctx.strokeStyle = "#4cc9ff"; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.1); ctx.lineTo(s * 0.4, s * 0.3); ctx.lineTo(s * 0.58, s * 0.3); ctx.lineTo(s * 0.46, s * 0.52); ctx.stroke();
    ctx.fillStyle = "#0c0d10";
    for (let i = 0; i < 3; i++) ctx.fillRect(s * 0.1, s * (0.62 + i * 0.12), s * 0.8, s * 0.05);
  },
  build(rig) {
    costume(rig, "guts", 0x17181d, 0x3a3d46);
    hair(rig, 0x101014, 0.5);
    boots(rig, 0x1f2026); belt(rig, 0x24262c);
    const plate = plastic(0x3a3d46, { metalness: 0.7 });
    const dark = plastic(0x1f2026, { metalness: 0.6 });
    // Heavy pauldrons, a gorget, tassets and greaves.
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      arm.add(box(0.62, 0.34, 0.62, plate, side * 0.06, -0.02, 0));
      arm.add(box(0.44, 0.12, 0.5, dark, side * 0.1, 0.2, 0));
      arm.add(box(0.36, 0.42, 0.36, plate, 0, -0.72, 0));
      rig.body.add(box(0.36, 0.5, 0.14, plate, side * 0.3, 0.86, 0.22));
    }
    for (const leg of [rig.legL, rig.legR]) leg.add(box(0.4, 0.5, 0.42, plate, 0, -0.62, 0.04));
    rig.body.add(box(0.7, 0.2, 0.56, plate, 0, 2.22, 0));
    rig.body.add(box(0.8, 0.5, 0.12, plate, 0, 1.78, -0.27));
    rig.body.add(box(0.12, 0.9, 0.08, dark, 0, 1.6, -0.3));
    // A torn half-cape over one shoulder, so the armor on his back still shows.
    const cape = new THREE.Group();
    cape.position.set(0.24, 2.1, -0.3);
    const cloth = plastic(0x0c0c10);
    cape.add(box(0.46, 1.0, 0.05, cloth, 0, -0.5, 0), box(0.2, 0.45, 0.05, cloth, -0.1, -1.2, 0), box(0.14, 0.3, 0.05, cloth, 0.14, -1.12, 0));
    rig.body.add(cape);
    const sword = blade(0xaeb6c2, 2.9, 0.46); rig.handR.add(sword);
    const spark = glow(0x4cc9ff);
    const edge = box(0.09, 0.07, 2.5, spark, 0, 0.2, 1.8); sword.add(edge);
    const arcs: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) { const a = box(0.05, 0.3, 0.05, spark, 0, 0, 0.9 + i * 0.75); sword.add(a); arcs.push(a); }
    return (f, time) => {
      const on = f.statuses.some((s) => s.kind === "dragonpower");
      spark.emissiveIntensity = on ? 3 + Math.sin(time * 30) * 0.8 : 0.9;
      for (let i = 0; i < arcs.length; i++) {
        const a = arcs[i];
        if (!a) continue;
        a.visible = on;
        a.position.y = Math.sin(time * 40 + i * 2) * 0.3;
        a.rotation.x = time * 20 + i;
      }
      cape.rotation.x = 0.1 + Math.min(0.7, f.speedNow * 0.06) + Math.sin(time * 2) * 0.03;
    };
  },
};
