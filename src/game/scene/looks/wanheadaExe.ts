import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, hair, glow } from "./helpers";

const SKIN = 0x5c1f28, SUIT = 0x0e0f14, METAL = 0x2a2d38;
const SILVER = 0xb8c2d1, CYAN = 0x00f0ff, MAGENTA = 0xff007f;
const HAIR = 0x14111c, HAIR_TIP = 0xc8006e;

export const wanheadaExeLook: LookDef = {
  frame: "balanced", scale: 0.98, skin: SKIN, torso: SUIT, arms: SKIN, legs: SKIN,
  face(ctx, s) {
    ctx.fillStyle = "#5c1f28"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#120a10";
    ctx.fillRect(s*.16,s*.34,s*.24,s*.045); ctx.fillRect(s*.60,s*.34,s*.24,s*.045);
    for (const x of [.31,.69]) {
      ctx.fillStyle="#0a0810"; ctx.fillRect(s*(x-.11),s*.40,s*.22,s*.10);
      ctx.fillStyle="#00f0ff"; ctx.fillRect(s*(x-.08),s*.42,s*.16,s*.07);
      ctx.fillStyle="#ff007f"; ctx.fillRect(s*(x-.04),s*.43,s*.08,s*.05);
      ctx.fillStyle="#fff"; ctx.fillRect(s*(x-.015),s*.44,s*.03,s*.04);
    }
    ctx.strokeStyle="#00f0ff"; ctx.lineWidth=s*.02; ctx.beginPath();
    ctx.moveTo(s*.14,s*.54); ctx.lineTo(s*.24,s*.54); ctx.lineTo(s*.28,s*.60); ctx.lineTo(s*.22,s*.66); ctx.stroke();
    ctx.fillStyle="#42141b"; ctx.fillRect(s*.47,s*.53,s*.06,s*.09);
    ctx.strokeStyle="#22090e"; ctx.lineWidth=s*.035; ctx.beginPath();
    ctx.moveTo(s*.36,s*.72); ctx.quadraticCurveTo(s*.50,s*.77,s*.64,s*.70); ctx.stroke();
    ctx.fillStyle="#222530"; ctx.fillRect(s*.18,s*.16,s*.64,s*.07);
    ctx.fillStyle="#00f0ff"; ctx.fillRect(s*.38,s*.08,s*.24,s*.16);
    ctx.fillStyle="#ff007f"; ctx.fillRect(s*.44,s*.12,s*.12,s*.08);
    ctx.fillStyle="#14111c"; ctx.fillRect(0,0,s,s*.22); ctx.fillRect(0,0,s*.14,s*.85); ctx.fillRect(s*.86,0,s*.14,s*.85);
    ctx.fillStyle="#ff007f"; ctx.fillRect(s*.04,s*.60,s*.06,s*.25); ctx.fillRect(s*.90,s*.60,s*.06,s*.25);
  },
  chest(ctx,s) {
    ctx.fillStyle="#5c1f28"; ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#0e0f14"; ctx.fillRect(0,s*.35,s,s*.65);
    ctx.strokeStyle="#00f0ff"; ctx.lineWidth=s*.028; ctx.beginPath();
    ctx.moveTo(s*.20,s*.12);ctx.lineTo(s*.34,s*.28);ctx.lineTo(s*.5,s*.18);ctx.lineTo(s*.66,s*.28);ctx.lineTo(s*.8,s*.12);ctx.stroke();
    ctx.strokeStyle="#ff007f";ctx.beginPath();ctx.moveTo(s*.24,s*.24);ctx.lineTo(s*.5,s*.42);ctx.lineTo(s*.76,s*.24);ctx.stroke();
    ctx.fillStyle="#00f0ff";ctx.fillRect(s*.44,s*.34,s*.12,s*.12);
    ctx.fillStyle="#fff";ctx.fillRect(s*.47,s*.37,s*.06,s*.06);
    ctx.fillStyle="#222530";ctx.fillRect(0,s*.86,s,s*.14);
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#5c1f28";ctx.fillRect(0,0,s,s);
    ctx.strokeStyle="#00f0ff";ctx.lineWidth=s*.035;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(s*.12,s*(.16+i*.18));ctx.lineTo(s*.5,s*(.24+i*.18));ctx.lineTo(s*.88,s*(.16+i*.18));ctx.stroke();}
    ctx.fillStyle="#1a1d26";ctx.fillRect(0,s*.68,s,s*.20);
    ctx.fillStyle="#00f0ff";ctx.fillRect(0,s*.75,s,s*.05);
  },
  build(rig) {
    costume(rig,"wanheada_exe",SUIT,SILVER);
    const skin=plastic(SKIN), suit=plastic(SUIT,{roughness:.6,metalness:.2});
    const metal=plastic(METAL,{metalness:.8,roughness:.25}), silver=plastic(SILVER,{metalness:.85,roughness:.2});
    const hairMat=plastic(HAIR,{roughness:.8}), tipMat=plastic(HAIR_TIP,{roughness:.7});
    const cyan=glow(CYAN), magenta=glow(MAGENTA);
    const add=(parent:THREE.Object3D,w:number,h:number,d:number,mat:THREE.Material,x:number,y:number,z:number)=>parent.add(box(w,h,d,mat,x,y,z));
    add(rig.body,.42,.38,.3,suit,-.22,1.82,.28); add(rig.body,.42,.38,.3,suit,.22,1.82,.28);
    add(rig.body,.28,.22,.16,skin,0,1.96,.24); add(rig.body,.14,.14,.08,cyan,0,1.88,.32); add(rig.body,.06,.06,.09,magenta,0,1.88,.33);
    for(const side of [-1,1]){
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.09,.32,4),skin);ear.position.set(side*.42,.38,0);ear.rotation.z=-side*Math.PI*.45;rig.head.add(ear);
      add(rig.head,.05,.16,.05,metal,side*.38,.22,.16);add(rig.head,.07,.10,.07,side<0?cyan:magenta,side*.38,.10,.16);
    }
    add(rig.head,.68,.08,.62,metal,0,.60,.04);add(rig.head,.16,.14,.08,metal,0,.58,.35);add(rig.head,.09,.09,.09,cyan,0,.58,.37);add(rig.head,.04,.04,.10,magenta,0,.58,.38);
    for(const side of [-1,1]){
      const horn=new THREE.Group();horn.position.set(side*.28,.72,-.04);rig.head.add(horn);let parent:THREE.Object3D=horn;
      for(let i=0;i<7;i++){const seg=new THREE.Group();seg.position.set(side*(i===0?.08:.12),i<4?.08:-.04,0);seg.rotation.z=side*(.25-i*.16);seg.rotation.x=.08;const size=.2-i*.016;seg.add(box(size,.14,size,i===1||i===4?cyan:i===2||i===5?magenta:metal,0,0,0));parent.add(seg);parent=seg;}
    }
    const locks=hair(rig,HAIR,2.2,{curly:true});
    add(rig.head,.78,.22,.78,hairMat,0,.65,-.04);add(rig.head,.8,.85,.24,hairMat,0,.15,-.36);
    for(const side of [-1,1]){add(rig.head,.18,.95,.3,hairMat,side*.44,.05,-.18);add(rig.head,.16,.45,.26,side<0?tipMat:cyan,side*.46,-.42,-.16);}
    add(rig.body,.92,.75,.52,suit,0,1.38,0);
    for(const side of [-1,1])add(rig.body,.05,.62,.54,cyan,side*.24,1.44,0);
    add(rig.body,.06,.64,.54,magenta,0,1.42,0);
    add(rig.body,.98,.16,.58,metal,0,1.06,0);add(rig.body,.20,.18,.60,silver,0,1.06,.01);add(rig.body,.10,.10,.61,magenta,0,1.06,.02);
    add(rig.body,.10,.24,.10,cyan,-.36,1.02,.28);add(rig.body,.10,.24,.10,magenta,.36,1.02,.28);
    add(rig.body,.48,.88,.54,suit,-.22,.50,0);add(rig.body,.30,.64,.54,suit,.28,.62,0);add(rig.body,.24,.84,.30,metal,.30,.28,-.16);
    add(rig.body,.06,.78,.08,cyan,-.44,.52,.26);add(rig.body,.06,.56,.08,magenta,.28,.64,.26);
    for(const side of [-1,1]){const arm=side<0?rig.armR:rig.armL;add(arm,.49,.16,.49,metal,0,-.08,0);add(arm,.50,.04,.50,cyan,0,-.08,0);add(arm,.49,.16,.49,metal,0,-.58,0);add(arm,.50,.05,.50,magenta,0,-.58,0);}
    for(const leg of [rig.legL,rig.legR]){add(leg,.46,.54,.46,skin,0,-.30,0);add(leg,.48,.08,.48,metal,0,-.26,0);add(leg,.49,.04,.49,cyan,0,-.26,0);add(leg,.49,.44,.52,suit,0,-.76,.02);add(leg,.51,.08,.54,metal,0,-.62,.02);add(leg,.52,.06,.56,magenta,0,-.90,.03);add(leg,.52,.08,.56,suit,0,-.98,.04);}
    const frame=plastic(0x1a1c24,{metalness:.8,roughness:.3});
    const holoC=plastic(CYAN,{side:THREE.DoubleSide,transparent:true,opacity:.65,emissive:CYAN,emissiveIntensity:1.6});
    const holoM=plastic(MAGENTA,{side:THREE.DoubleSide,transparent:true,opacity:.65,emissive:MAGENTA,emissiveIntensity:1.6});
    const wings:THREE.Group[]=[];
    for(const side of [-1,1]){const wing=new THREE.Group();wing.position.set(side*.26,1.92,-.32);const bone=box(.85,.1,.1,frame,side*.42,.16,0);bone.rotation.z=side*.35;wing.add(bone);
      for(let i=0;i<3;i++){const finger=box(.75-i*.16,.08,.08,frame,side*(.42-i*.08),.08-i*.28,.02);finger.rotation.z=side*(.32-i*.28);wing.add(finger);
        const membrane=box(.68-i*.14,.32,.04,i%2===0?holoC:holoM,side*(.38-i*.08),-.02-i*.28,0);membrane.rotation.z=side*(.28-i*.25);wing.add(membrane);
        const claw=new THREE.Mesh(new THREE.ConeGeometry(.05,.18,4),frame);claw.position.set(side*(.66-i*.14),-.18-i*.28,0);claw.rotation.z=Math.PI;wing.add(claw);}
      rig.body.add(wing);wings.push(wing);}
    const sword=new THREE.Group(), steel=plastic(0x1e222c,{metalness:.85,roughness:.2});
    add(sword,.08,.08,.3,metal,0,0,.06);add(sword,.28,.28,.06,silver,0,0,.24);add(sword,.05,.09,1.5,steel,0,0,1.02);
    const swordTip=new THREE.Mesh(new THREE.ConeGeometry(.06,.4,4),cyan);swordTip.rotation.x=Math.PI/2;swordTip.position.z=1.95;sword.add(swordTip);
    const heat=glow(CYAN), core=glow(MAGENTA);add(sword,.03,.11,1.4,heat,0,0,1.02);add(sword,.015,.05,1.3,core,0,0,1.02);rig.handR.add(sword);
    const pistol=new THREE.Group(), gun=plastic(0x2a2e3a,{metalness:.85,roughness:.2});
    add(pistol,.11,.16,.52,gun,0,.02,.30);add(pistol,.09,.24,.12,suit,0,-.10,.08);add(pistol,.13,.06,.28,magenta,0,.03,.28);add(pistol,.06,.06,.12,cyan,0,.03,.58);rig.handL.add(aimed(pistol));
    const tail=new THREE.Group();tail.position.set(0,1,-.26);
    for(let i=0;i<5;i++){const sz=.16-i*.02;add(tail,sz,sz,.34,metal,0,-i*.1,-i*.28);add(tail,sz*.85,.04,.06,i%2===0?cyan:magenta,0,-i*.1+.05,-i*.28);}
    const tailTip=new THREE.Mesh(new THREE.ConeGeometry(.08,.32,4),magenta);tailTip.position.set(0,-.42,-1.36);tailTip.rotation.x=-Math.PI/2;tail.add(tailTip);rig.body.add(tail);
    return(f,time)=>{
      const fly=f.statuses.some(s=>s.kind==="voo");pistol.visible=f.anim.name==="shoot";
      const pulse=Math.sin(time*8)*.45;
      (cyan as THREE.MeshStandardMaterial).emissiveIntensity=2.2+pulse;(magenta as THREE.MeshStandardMaterial).emissiveIntensity=2.2+pulse;
      (heat as THREE.MeshStandardMaterial).emissiveIntensity=(fly?3.2:1.8)+pulse;(core as THREE.MeshStandardMaterial).emissiveIntensity=(fly?2.8:1.6)-pulse*.5;
      locks.rotation.x=Math.min(.5,f.speedNow*.05);tail.rotation.y=Math.sin(time*2.4)*.22;tail.rotation.x=Math.sin(time*1.8)*.08;
      for(let i=0;i<wings.length;i++){const w=wings[i];if(!w)continue;const side=i===0?-1:1;const open=fly?1.55+Math.sin(time*15)*.35:.88+Math.sin(time*1.8)*.05;w.scale.setScalar(open);w.rotation.y=side*(fly?-.2+Math.sin(time*15)*.5:.45);}
    };
  },
};
