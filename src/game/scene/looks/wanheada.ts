import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, eyes, hair, boots, belt, glow } from "./helpers";

/** Wanheada, a Capeituda: a red-skinned demon woman with a slim pointed sword and a pistol. */
export const wanheadaLook: LookDef = {
  frame: "balanced",
  scale: 0.98,
  skin: 0x704228,
  torso: 0x321a30,
  arms: 0x704228,
  legs: 0x261725,
  face(ctx, s) {
    eyes(ctx, s, "#ffb15d");
    ctx.fillStyle = "#704228";
    for (const x of [0.17, 0.63]) ctx.fillRect(s * x, s * 0.36, s * 0.2, s * 0.035);
    ctx.fillStyle = "#63152e";
    ctx.fillRect(s * 0.38, s * 0.73, s * 0.24, s * 0.055);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#cf3c4e";
    ctx.beginPath();
    ctx.moveTo(s * 0.2, 0);
    ctx.lineTo(s * 0.8, 0);
    ctx.lineTo(s * 0.5, s * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#efaa69";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.55);
    ctx.lineTo(s * 0.5, s * 0.75);
    ctx.lineTo(s * 0.8, s * 0.55);
    ctx.stroke();
  },
  build(rig) {
    costume(rig, "wanheada", 0x321a30, 0xd29a63);
    // Busto estilizado no estilo bloco/Roblox do jogo
    const chestMat = plastic(0xcf3c4e);
    const bustL = box(0.38, 0.34, 0.24, chestMat, -0.2, 1.84, 0.28);
    const bustR = box(0.38, 0.34, 0.24, chestMat, 0.2, 1.84, 0.28);
    bustL.rotation.x = 0.14;
    bustR.rotation.x = 0.14;
    rig.body.add(bustL, bustR);
    // Very long, curly, purple-black.
    const locks = hair(rig, 0x800000, 2.2, { curly: true });
    boots(rig, 0x321a30);
    belt(rig, 0x5e2835);
    const bone = plastic(0xe6b382);
    const wings: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.7, 5), bone);
      horn.position.set(side * 0.3, 0.86, -0.06);
      horn.rotation.z = -side * 0.4;
      rig.head.add(horn);
      const wing = new THREE.Group();
      wing.position.set(side * 0.3, 1.95, -0.3);
      const web = plastic(0x6c253e, { side: THREE.DoubleSide });
      for (let i = 0; i < 3; i++) {
        const finger = box(0.9 - i * 0.2, 0.07, 0.07, bone, side * (0.45 - i * 0.1), 0.25 - i * 0.3, 0);
        finger.rotation.z = side * (0.5 - i * 0.35);
        wing.add(finger);
        const skin = box(0.8 - i * 0.18, 0.34, 0.03, web, side * (0.42 - i * 0.1), 0.08 - i * 0.3, 0);
        skin.rotation.z = side * (0.4 - i * 0.3);
        wing.add(skin);
      }
      rig.body.add(wing);
      wings.push(wing);
    }
    // A slim pointed sword: narrow blade, cup guard, needle tip.
    const sword = new THREE.Group();
    const steel = plastic(0xd9dde4, { metalness: 0.8 });
    sword.add(box(0.08, 0.08, 0.3, plastic(0x2b1c16), 0, 0, 0.06));
    sword.add(box(0.26, 0.26, 0.06, plastic(0xd6ad5c, { metalness: 0.6 }), 0, 0, 0.24));
    sword.add(box(0.05, 0.09, 1.5, steel, 0, 0, 1.02));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.4, 4), steel);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = 1.95;
    sword.add(tip);
    const heat = glow(0xff652d);
    sword.add(box(0.02, 0.1, 1.4, heat, 0, 0, 1.02));
    rig.handR.add(sword);
    // The pistol, drawn only to shoot.
    const pistol = new THREE.Group();
    const iron = plastic(0x2b2d33, { metalness: 0.7 });
    pistol.add(box(0.1, 0.16, 0.5, iron, 0, 0.02, 0.3));
    pistol.add(box(0.09, 0.24, 0.12, plastic(0x4a2a1c), 0, -0.1, 0.08));
    pistol.add(box(0.06, 0.06, 0.04, heat, 0, 0.03, 0.56));
    rig.handL.add(aimed(pistol));
    const tail = new THREE.Group();
    tail.position.set(0, 1, -0.25);
    for (let i = 0; i < 5; i++)
      tail.add(box(0.16 - i * 0.02, 0.16 - i * 0.02, 0.34, plastic(0xa82d45), 0, -i * 0.1, -i * 0.28));
    rig.body.add(tail);
    return (f, time) => {
      const fly = f.statuses.some((s) => s.kind === "voo");
      pistol.visible = f.anim.name === "shoot";
      heat.emissiveIntensity = (fly ? 2.6 : 1.1) + Math.sin(time * 9) * 0.3;
      locks.rotation.x = Math.min(0.5, f.speedNow * 0.05);
      tail.rotation.y = Math.sin(time * 2) * 0.2;
      for (let i = 0; i < wings.length; i++) {
        const w = wings[i];
        if (!w) continue;
        const side = i === 0 ? -1 : 1;
        // Folded on the ground, spread and beating in the air.
        const open = fly ? 1.5 + Math.sin(time * 14) * 0.35 : 0.75 + Math.sin(time * 1.6) * 0.05;
        w.scale.setScalar(open);
        w.rotation.y = side * (fly ? -0.2 + Math.sin(time * 14) * 0.5 : 0.5);
      }
    };
  },
};
