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
    rig.armL.add(box(.72,.10,.72,silverMat,.10,.17,0));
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
    const profile=new THREE.Shape();
    profile.moveTo(.16,-.34); profile.lineTo(2.65,-.34); profile.lineTo(3.12,.48); profile.lineTo(.16,.48); profile.closePath();
    const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(profile,{depth:.14,bevelEnabled:true,bevelThickness:.035,bevelSize:.035,bevelSegments:2,steps:1}),[bladeMat,edgeMat]);
    blade.rotation.y=-Math.PI/2; blade.position.x=.07; sword.add(blade);
    sword.add(box(.17,.12,2.49,edgeMat,0,-.31,1.405));
    const bevel=box(.17,.12,.94,edgeMat,0,.07,2.885); bevel.rotation.x=-1.05; sword.add(bevel);
    const materia=glow(0x53ffae), materiaBlue=glow(0x53bfff);
    for(const side of [-1,1]) for(const [i,y] of [.28,-.02].entries()){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.105,.035,8,20),silverMat);
      ring.position.set(side*.12,y,.47); ring.rotation.y=Math.PI/2; sword.add(ring);
      const gem=new THREE.Mesh(new THREE.SphereGeometry(.08,12,8),i?materiaBlue:materia);
      gem.scale.x=.45; gem.position.set(side*.125,y,.47); sword.add(gem);
    }
    rig.body.add(sword);
    const desired=new THREE.Quaternion(), angles=new THREE.Euler(0,0,0,"YXZ");
    const target=new THREE.Vector3(), down=new THREE.Vector3(0,-1,0);
    let initialized=false;
    function grip(arm:THREE.Group,hand:THREE.Group,z:number){
      target.set(0,0,z).applyQuaternion(sword.quaternion).add(sword.position).sub(arm.position);
      arm.scale.y=Math.max(.1,target.length()/.95);
      hand.scale.y=1/arm.scale.y;
      arm.quaternion.setFromUnitVectors(down,target.normalize());
    }
    const harness=new THREE.Group(); harness.position.set(0,1.66,-0.30);
    harness.add(box(0.14,0.86,0.08,leatherMat,-0.16,0,0),box(0.14,0.86,0.08,leatherMat,0.16,0,0)); rig.body.add(harness);
    const energy=new THREE.Group(); sword.add(energy);
    const mako=new THREE.MeshBasicMaterial({color:0x64ffd0,transparent:true,opacity:.6,depthWrite:false});
    for(let i=0;i<4;i++){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.44+i*.04,.024,6,40,Math.PI*1.45),mako);
      ring.position.z=.65+i*.62; energy.add(ring);
    }
    const charge=new THREE.Mesh(new THREE.IcosahedronGeometry(1,2),mako); charge.position.z=3.1; sword.add(charge);
    return (f,time,dt)=>{
      const on=f.statuses.some(s=>s.kind==="dragonpower");
      const {name,t,dur}=f.anim;
      const step=(mid:number,width:number)=>THREE.MathUtils.smoothstep(t,mid-width,mid+width);
      let yaw=-.94,pitch=-.51,roll=.29,height=1.845,reach=.696;
      if(f.dead){pitch=.26;yaw=-1.26;height=1.55;}
      else if(f.vars["victory"]===1 || f.vars["versus"]===1){pitch=-1.07;yaw=-1.21;height=2.036;}
      else if(name==="slash" || name==="slash2"){const dir=name==="slash"?1:-1,u=step(.25,.158);yaw=dir*(u*2.52-1.26);pitch=dir*(u-.53);roll=dir*1.07;reach=.72+.18*Math.sin(Math.PI*u);}
      else if(name==="heavy"){const u=step(Math.abs(dur-.75)<.001?.42:.25,.121);pitch=-1.83+u*2.02;yaw=-.22+.36*u;height=2.68-1.04*u;reach=.52+.32*u;}
      else if(name==="spin"){pitch=.037;yaw=.04;roll=1.57;reach=.87;}
      else if(name==="dash"){pitch=-.49;yaw=-.12;reach=.897;}
      else if(name==="guard"){yaw=-1.49;pitch=-.47;roll=1.44;height=1.75;}
      else if(name==="cast" || name==="ult"){const fire=name==="ult"?step(.55,.132):0;pitch=-1.27+fire*1.42;yaw=-.43*(1-fire);height=2.41-.63*fire;}
      const follow=initialized && dt>0?1-Math.exp(-32*dt):1; initialized=true;
      sword.position.lerp(target.set(-.112,height,reach),follow);
      desired.setFromEuler(angles.set(pitch,yaw,roll,"YXZ")); sword.quaternion.slerp(desired,follow);
      grip(rig.armR,rig.handR,.186); grip(rig.armL,rig.handL,-.213);
      energy.visible=!f.dead && (on || ["slash","slash2","heavy","spin","cast","ult"].includes(name));
      energy.rotation.z=time*5; mako.opacity=on?.75:.45;
      materia.emissiveIntensity=on?2.8+.5*Math.sin(time*12):.6;
      materiaBlue.emissiveIntensity=materia.emissiveIntensity;
      charge.visible=!f.dead && name==="ult" && t<.55 && f.vars["victory"]!==1;
      charge.scale.setScalar(.08+.55*Math.min(1,t/.55));
      locks.rotation.z=Math.sin(time*2.2)*.02;
    };
  }
};
