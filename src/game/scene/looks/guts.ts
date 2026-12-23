import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, eyes, hair, boots, belt, blade } from "./helpers";

/** Internal id kept for existing match links; on screen she is Wanheada. */
export const gutsLook: LookDef = {
  frame: "strong",
  scale: 1.02, skin: 0xcf3c4e, torso: 0x321a30, arms: 0xcf3c4e, legs: 0x261725,
  face(ctx, s) {
    eyes(ctx, s, "#ffb15d");
    ctx.fillStyle = "#261021";
    for (const x of [0.17, 0.63]) ctx.fillRect(s*x, s*.36, s*.2, s*.035);
    ctx.fillStyle = "#63152e"; ctx.fillRect(s*.38,s*.73,s*.24,s*.055);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#cf3c4e";
    ctx.beginPath();ctx.moveTo(s*.2,0);ctx.lineTo(s*.8,0);ctx.lineTo(s*.5,s*.4);ctx.closePath();ctx.fill();
    ctx.strokeStyle = "#efaa69"; ctx.lineWidth = s*.04;
    ctx.beginPath();ctx.moveTo(s*.2,s*.55);ctx.lineTo(s*.5,s*.75);ctx.lineTo(s*.8,s*.55);ctx.stroke();
  },
  build(rig) {
    costume(rig,"guts",0x321a30,0xd29a63);
    const locks = hair(rig, 0x20101e, 2.1);
    boots(rig, 0x321a30); belt(rig, 0x5e2835);
    const bone = plastic(0xe6b382);
    for (const side of [-1,1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(.16,.75,5), bone);
      horn.position.set(side*.36,.9,-.06);horn.rotation.z=-side*.4;rig.head.add(horn);
      const wing = new THREE.Mesh(new THREE.ConeGeometry(.55,1.4,3), plastic(0x6c253e));
      wing.position.set(side*.75,1.75,-.4); wing.rotation.z=side*.8;rig.body.add(wing);
      rig.body.add(box(.45,.18,.55,bone,side*.58,2,0));
    }
    const sword = blade(0xcab7a3,2.8,.44); rig.handR.add(sword);
    const flameMat = plastic(0x7e2519,{emissive:0xff652d,emissiveIntensity:.6});
    const edge = box(.09,.07,2.4,flameMat,0,.2,1.75);sword.add(edge);
    const tail = new THREE.Group();tail.position.set(0,1,-.25);
    for(let i=0;i<5;i++) tail.add(box(.16-i*.02,.16-i*.02,.34,plastic(0xa82d45),0,-i*.1,-i*.28));
    rig.body.add(tail);
    return (f,time) => {
      const on=f.statuses.some(s=>s.kind==="dragonpower");
      flameMat.emissiveIntensity=on ? 2+Math.sin(time*8)*.3 : .35;
      locks.rotation.x=Math.min(.5,f.speedNow*.05);tail.rotation.y=Math.sin(time*2)*.2;
    };
  },
};
