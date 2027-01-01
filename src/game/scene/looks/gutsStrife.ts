import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, glow } from "./helpers";

const SKIN = 0xe8c4a6;
const HAIR_BLONDE = 0xf5d76e;
const HAIR_SHADOW = 0xc9a13b;
const UNIFORM_DARK = 0x1e1b2e;
const UNIFORM_SHADOW = 0x12101f;
const LEATHER = 0x4a3220;
const LEATHER_DARK = 0x2b1c12;
const SILVER = 0xcbd5e1;
const PAULDRON = 0x8b929e;
const PAULDRON_DARK = 0x525864;
const GOLD = 0xd4a437;
const BLADE_DARK = 0x3b4048;
const BLADE_EDGE = 0x9ca3af;

export const gutsStrifeLook: LookDef = {
  frame: "strong", scale: 1.08, skin: SKIN, torso: UNIFORM_DARK, arms: SKIN, legs: UNIFORM_DARK,
  face(ctx, s) {
    ctx.fillStyle = "#e8c4a6"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#8c6b22";
    ctx.fillRect(s * 0.15, s * 0.36, s * 0.25, s * 0.05);
    ctx.fillRect(s * 0.60, s * 0.36, s * 0.25, s * 0.05);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#141c24"; ctx.fillRect(s * (x - 0.105), s * 0.42, s * 0.21, s * 0.085);
      ctx.fillStyle = "#38bdf8"; ctx.fillRect(s * (x - 0.08), s * 0.44, s * 0.16, s * 0.055);
      ctx.fillStyle = "#e0f2fe"; ctx.fillRect(s * (x - 0.035), s * 0.45, s * 0.06, s * 0.035);
      ctx.fillStyle = "#0c4a6e"; ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.055);
    }
    ctx.fillStyle = "#c79e80"; ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.11);
    ctx.fillStyle = "#7d5442"; ctx.fillRect(s * 0.40, s * 0.73, s * 0.20, s * 0.032);
    ctx.fillStyle = "#f5d76e";
    for (let i = 0; i < 6; i++) ctx.fillRect(s * (0.06 + i * 0.155), 0, s * 0.13, s * (0.20 + (i % 2) * 0.09));
    ctx.fillStyle = "#d9b143";
    ctx.fillRect(0, 0, s * 0.13, s * 0.50); ctx.fillRect(s * 0.87, 0, s * 0.13, s * 0.50);
    ctx.fillStyle = "#f5d76e"; ctx.fillRect(s * 0.44, s * 0.06, s * 0.12, s * 0.20);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#1e1b2e"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#12101f"; ctx.fillRect(s * 0.28, 0, s * 0.44, s * 0.16);
    ctx.fillStyle = "#e8c4a6"; ctx.fillRect(0, 0, s * 0.14, s * 0.36); ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.36);
    ctx.strokeStyle = "#4a3220"; ctx.lineWidth = s * 0.08; ctx.beginPath();
    ctx.moveTo(s * 0.20, s * 0.12); ctx.lineTo(s * 0.80, s * 0.86); ctx.stroke();
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(s * 0.43, s * 0.40, s * 0.12, s * 0.12);
    ctx.fillStyle = "#1e1b2e"; ctx.fillRect(s * 0.46, s * 0.43, s * 0.06, s * 0.06);
    ctx.fillStyle = "#12101f"; ctx.fillRect(s * 0.42, s * 0.16, s * 0.05, s * 0.70); ctx.fillRect(s * 0.53, s * 0.16, s * 0.05, s * 0.70);
    ctx.fillStyle = "#4a3220"; ctx.fillRect(0, s * 0.84, s, s * 0.16);
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(s * 0.42, s * 0.86, s * 0.16, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#e8c4a6"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#2b1c12"; ctx.fillRect(0, s * 0.68, s, s * 0.32);
    ctx.fillStyle = "#cbd5e1"; ctx.fillRect(s * 0.35, s * 0.76, s * 0.30, s * 0.12);
  },
  build(rig) {
    costume(rig, "cloud", UNIFORM_DARK, LEATHER);
    const skinMat = plastic(SKIN);
    const uniformMat = plastic(UNIFORM_DARK, { roughness: 0.85 });
    const uniformShadow = plastic(UNIFORM_SHADOW, { roughness: 0.9 });
    const leatherMat = plastic(LEATHER, { roughness: 0.82 });
    const leatherDark = plastic(LEATHER_DARK, { roughness: 0.85 });
    const silverMat = plastic(SILVER, { metalness: 0.82, roughness: 0.25 });
    const pauldronMat = plastic(PAULDRON, { metalness: 0.78, roughness: 0.32 });
    const pauldronDark = plastic(PAULDRON_DARK, { metalness: 0.72, roughness: 0.4 });
    const goldMat = plastic(GOLD, { metalness: 0.75, roughness: 0.28 });
    const hairMat = plastic(HAIR_BLONDE, { roughness: 0.85 });
    const hairShadow = plastic(HAIR_SHADOW, { roughness: 0.88 });
    const locks = new THREE.Group(); rig.head.add(locks);
    locks.add(box(0.74, 0.22, 0.74, hairMat, 0, 0.66, -0.02));
    locks.add(box(0.72, 0.50, 0.16, hairShadow, 0, 0.36, -0.32));
    for (const side of [-1, 1]) locks.add(box(0.14, 0.42, 0.34, hairMat, side * 0.38, 0.38, -0.06));
    const spikes: Array<[number, number, number, number, number, number, number]> = [
      [0,0.90,-0.04,0.15,0.46,0,-0.25],[-0.20,0.86,-0.06,0.14,0.42,0.35,-0.25],
      [0.20,0.86,-0.06,0.14,0.42,-0.35,-0.25],[-0.34,0.74,-0.12,0.13,0.38,0.65,-0.35],
      [0.34,0.74,-0.12,0.13,0.38,-0.65,-0.35],[-0.14,0.88,-0.26,0.14,0.44,0.20,-0.65],
      [0.14,0.88,-0.26,0.14,0.44,-0.20,-0.65],[0,0.78,-0.38,0.14,0.40,0,-0.95]
    ];
    for (const [x,y,z,r,h,rz,rx] of spikes) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(r,h,4), hairMat);
      spike.position.set(x,y,z); spike.rotation.set(rx,0,rz); locks.add(spike);
    }
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.10,0.32,4), hairMat);
    bang.position.set(-0.04,0.62,0.34); bang.rotation.x=2.85; bang.rotation.z=0.15; locks.add(bang);
    const bangL=box(0.12,0.22,0.10,hairShadow,-0.22,0.58,0.34); bangL.rotation.z=0.22;
    const bangR=box(0.12,0.20,0.10,hairMat,0.18,0.58,0.34); bangR.rotation.z=-0.22; locks.add(bangL,bangR);
    rig.body.add(box(0.54,0.18,0.52,uniformShadow,0,1.94,-0.02));
    rig.body.add(box(0.86,0.76,0.54,uniformMat,0,1.52,0));
    rig.body.add(box(0.08,0.72,0.56,uniformShadow,-0.12,1.52,0.01),box(0.08,0.72,0.56,uniformShadow,0.12,1.52,0.01));
    const strap=box(0.11,0.88,0.08,leatherMat,-0.02,1.64,0.29); strap.rotation.z=-0.55; rig.body.add(strap);
    const buckle=box(0.16,0.16,0.10,silverMat,-0.04,1.64,0.31); buckle.rotation.z=-0.55; rig.body.add(buckle);
    rig.body.add(box(0.98,0.16,0.58,leatherMat,0,1.08,0),box(0.22,0.18,0.60,silverMat,0,1.08,0.01),box(0.22,0.30,0.22,leatherMat,-0.44,0.90,0.16));
    rig.armL.add(box(0.64,0.28,0.66,pauldronMat,0.08,0.08,0),box(0.56,0.14,0.58,pauldronDark,0.12,0.22,0),box(0.62,0.08,0.64,silverMat,0.08,-0.06,0));
    for (const z of [-0.22,0,0.22]) rig.armL.add(box(0.08,0.08,0.08,silverMat,0.34,0.08,z));
    rig.armR.add(box(0.50,0.16,0.52,uniformMat,-0.04,0.06,0),box(0.52,0.06,0.54,leatherMat,-0.04,-0.03,0));
    rig.armL.add(box(0.50,0.34,0.50,leatherDark,0,-0.58,0),box(0.52,0.10,0.52,pauldronMat,0,-0.50,0),box(0.52,0.08,0.52,silverMat,0,-0.66,0),box(0.08,0.08,0.08,silverMat,0.26,-0.58,0.16));
    rig.armR.add(box(0.48,0.30,0.48,leatherDark,0,-0.58,0),box(0.50,0.08,0.50,leatherMat,0,-0.48,0),box(0.50,0.08,0.50,silverMat,0,-0.64,0));
    rig.handL.add(box(0.42,0.20,0.42,leatherDark,0,0.04,0)); rig.handR.add(box(0.42,0.20,0.42,leatherDark,0,0.04,0));
    for (const leg of [rig.legL,rig.legR]) {
      leg.add(box(0.50,0.62,0.52,uniformMat,0,-0.26,0),box(0.52,0.14,0.54,uniformShadow,0,-0.52,0));
      leg.add(box(0.12,0.22,0.20,leatherMat,0.26,-0.34,0.04));
      leg.add(box(0.52,0.42,0.56,leatherDark,0,-0.80,0.02),box(0.54,0.12,0.62,uniformShadow,0,-0.98,0.05),box(0.50,0.08,0.20,silverMat,0,-0.96,0.26),box(0.54,0.07,0.58,silverMat,0,-0.70,0.03));
    }
    const sword = new THREE.Group();
    const bladeMat=plastic(BLADE_DARK,{metalness:0.82,roughness:0.35});
    const edgeMat=plastic(BLADE_EDGE,{metalness:0.88,roughness:0.22});
    sword.add(box(0.12,0.12,0.82,leatherDark,0,0,-0.34));
    for(let i=0;i<5;i++) sword.add(box(0.14,0.14,0.06,leatherMat,0,0,-0.68+i*0.15));
    sword.add(box(0.16,0.16,0.12,goldMat,0,0,-0.78),box(0.24,0.68,0.16,goldMat,0,0.24,0.08),box(0.28,0.18,0.12,silverMat,0,-0.12,0.08));
    sword.add(box(0.12,0.72,2.18,bladeMat,0,0.26,1.22));
    sword.add(box(0.14,0.12,2.22,plastic(0x252930,{metalness:0.8,roughness:0.45}),0,0.58,1.24));
    sword.add(box(0.08,0.16,2.18,edgeMat,0,-0.10,1.22));
    const tip=box(0.12,0.42,0.54,bladeMat,0,0.32,2.48); tip.rotation.x=0.48; sword.add(tip);
    const tipEdge=box(0.08,0.18,0.52,edgeMat,0,0.06,2.44); tipEdge.rotation.x=0.48; sword.add(tipEdge);
    for(const y of [0.42,0.14]) {
      const ring=new THREE.Mesh(new THREE.TorusGeometry(0.10,0.035,6,12),silverMat);
      ring.position.set(0,y,0.42); ring.rotation.y=Math.PI/2; sword.add(ring);
      sword.add(box(0.14,0.12,0.12,plastic(0x11161e),0,y,0.42));
    }
    rig.handR.add(sword); rig.handL.visible=false;
    const support=new THREE.Group(); support.position.set(0,0,-0.44); support.rotation.x=-0.18;
    support.add(box(0.25,0.24,0.23,skinMat,0,-0.02,0),box(0.29,0.10,0.25,leatherDark,0,-0.12,0)); sword.add(support);
    const harness=new THREE.Group(); harness.position.set(0,1.66,-0.30);
    harness.add(box(0.14,0.86,0.08,leatherMat,-0.16,0,0),box(0.14,0.86,0.08,leatherMat,0.16,0,0)); rig.body.add(harness);
    const spark=glow(0x38bdf8); sword.add(box(0.07,0.12,2.1,spark,0,-0.10,1.24));
    const arcs: THREE.Mesh[]=[];
    for(let i=0;i<4;i++){const a=box(0.06,0.36,0.06,spark,0,0.22,0.65+i*0.52); sword.add(a); arcs.push(a);}
    const materia=glow(0x22d3ee); sword.add(box(0.08,0.08,0.08,materia,0,0.42,0.43));
    return (f,time)=>{
      const on=f.statuses.some(s=>s.kind==="dragonpower");
      spark.emissiveIntensity=on?3.4+Math.sin(time*32)*0.9:0.25;
      materia.emissiveIntensity=on?3.6+Math.cos(time*24)*0.8:0.4;
      for(let i=0;i<arcs.length;i++){const a=arcs[i]; if(!a) continue; a.visible=on; a.position.y=0.26+Math.sin(time*42+i*1.8)*0.32; a.rotation.x=time*22+i; a.rotation.z=Math.cos(time*28+i)*0.6;}
      locks.rotation.z=Math.sin(time*2.2)*0.02;
    };
  }
};
