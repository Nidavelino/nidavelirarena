import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, belt, blade, boots, eyes, glow, hair } from "./helpers";

export const darkkanoLook: LookDef = {
  frame: "balanced",
  scale: 0.94,
  skin: 0xe3c7b0,
  torso: 0x0c0c10,
  arms: 0x0c0c10,
  legs: 0x08080c,
  face(ctx, s) {
    eyes(ctx, s, "#a855f7");

  },
  chest(ctx, s) {
    ctx.strokeStyle = "#3a3044";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.15, 0);
    ctx.lineTo(s * 0.65, s * 0.8);
    ctx.moveTo(s * 0.85, 0);
    ctx.lineTo(s * 0.35, s * 0.8);
    ctx.stroke();
    ctx.fillStyle = "#6b21a8";
    ctx.fillRect(0, s * 0.86, s, s * 0.08);
  },
  build(rig) {
    costume(rig,"darkkano",0x15131d,0x655370);
    const locks = hair(rig, 0x0c0c10, 2.15, true);
    belt(rig, 0x271338);
    boots(rig, 0x090910);
    rig.handR.add(blade(0xc4b5fd, 2.2, 0.13));
    // Scabbard on the hip and black armored shoulder panels.
    const black = plastic(0x15131d, { metalness: 0.4 });
    const sheath = box(0.12, 0.18, 2.2, black, 0.55, 1.02, -0.4);
    sheath.rotation.x = -0.4;
    rig.body.add(sheath);
    for (const arm of [rig.armL, rig.armR]) arm.add(box(0.61, 0.24, 0.61, black, 0, -0.1, 0));
    const runeMat = glow(0xa855f7);
    const runes: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const m = box(0.16, 0.16, 0.06, runeMat);
      rig.root.add(m);
      runes.push(m);
    }
    const lash = new THREE.Group();lash.position.set(0,2.8,-.3);
    const whipMat=plastic(0x15091c);
    const whip:THREE.Group[]=[];let anchor=lash;
    for(let i=0;i<8;i++) {
      const segment=new THREE.Group();if(i>0)segment.position.z=.7;
      segment.add(box(.22-i*.022,.10,.75,whipMat,0,0,.35));anchor.add(segment);whip.push(segment);anchor=segment;
    }
    rig.root.add(lash);
    return (f, time) => {
      const n = f.statuses.find((s) => s.kind === "runa")?.stacks ?? 0;
      for (let i = 0; i < runes.length; i++) {
        const r = runes[i];
        if (!r) continue;
        const a = time + (i / 5) * Math.PI * 2;
        r.visible = i < n;
        r.position.set(Math.sin(a) * 1.25, 1.2 + Math.sin(time * 3 + i) * 0.2, Math.cos(a) * 1.25);
        r.rotation.set(0, -a, Math.PI / 4);
      }
      lash.visible = f.anim.name === "slash2" && (f.cds[0] ?? 0) > 4;
      lash.rotation.y = Math.sin(f.anim.t * 12) * 0.9;
      for(let i=0;i<whip.length;i++){const piece=whip[i];if(piece){piece.rotation.y=Math.sin(f.anim.t*14-i*.65)*.22;piece.rotation.x=Math.cos(f.anim.t*12-i*.5)*.12;}}
      locks.rotation.x = f.anim.name === "hairdash" ? 0.35 : 0;
      locks.rotation.z = Math.sin(time * 2) * 0.04;
    };
  },
};
