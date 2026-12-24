import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, belt, blade, boots, eyes, glow, hair } from "./helpers";

export const bruceLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: 0xeccfb6,
  torso: 0x4b5563,
  arms: 0x4b5563,
  legs: 0x28313e,
  face(ctx, s) {
    eyes(ctx, s, "#3f2a1a");
    ctx.fillStyle = "#6b4226";
    ctx.fillRect(0, s * 0.6, s * 0.18, s * 0.4);
    ctx.fillRect(s * 0.82, s * 0.6, s * 0.18, s * 0.4);
    ctx.fillRect(s * 0.18, s * 0.8, s * 0.64, s * 0.2);
    ctx.fillRect(s * 0.3, s * 0.63, s * 0.4, s * 0.045);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#293440";
    ctx.fillRect(s * 0.08, s * 0.1, s * 0.84, s * 0.72);
    ctx.fillStyle = "#7e8997";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * 0.12, s * (0.18 + i * 0.15), s * 0.76, s * 0.08);
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(s * 0.18, s * 0.28, s * 0.12, s * 0.12);
  },
  build(rig) {
    costume(rig, "bruce", 0x303941, 0x828385);
    hair(rig, 0x6b4226, 0.3);
    belt(rig);
    boots(rig, 0x1f252e);
    const steel = plastic(0x8290a1, { metalness: 0.75, roughness: 0.3 });
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.6, 0.28, 0.6, steel, 0, -0.06, 0));
    const sword = blade(0xcbd5e1, 1.8, 0.2);
    rig.handR.add(sword);
    const shield = new THREE.Group();
    shield.add(box(0.7, 0.85, 0.12, steel, 0.15, 0, 0.18));
    shield.add(box(0.58, 0.7, 0.04, plastic(0x25384e), 0.15, 0, 0.26));
    shield.add(box(0.2, 0.2, 0.06, plastic(0xfbbf24), 0.15, 0, 0.31));
    rig.handL.add(shield);
    const pistols: THREE.Group[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const gun = new THREE.Group();
      gun.add(box(0.14, 0.18, 0.62, steel, 0, 0.04, 0.3));
      gun.add(box(0.13, 0.32, 0.15, plastic(0x231c1c), 0, -0.1, 0.04));
      hand.add(aimed(gun));
      pistols.push(gun);
    }
    const horns = new THREE.Group();
    const red = glow(0xef4444);
    for (const side of [-1, 1]) {
      const horn = box(0.18, 0.52, 0.18, red, side * 0.27, 0.78, 0);
      horn.rotation.z = -side * 0.4;
      horns.add(horn);
    }
    rig.head.add(horns);
    return (f, time) => {
      const shoot = f.anim.name === "shoot";
      sword.visible = !shoot;
      shield.visible = !shoot;
      for (const gun of pistols) gun.visible = shoot;
      const pact = f.statuses.some((s) => s.kind === "pacto");
      horns.visible = pact;
      red.emissiveIntensity = 2 + Math.sin(time * 9) * 0.7;
      for (const m of rig.skinMats) m.color.set(pact ? 0xd76a6a : m.map ? 0xffffff : 0xeccfb6);
    };
  },
};
