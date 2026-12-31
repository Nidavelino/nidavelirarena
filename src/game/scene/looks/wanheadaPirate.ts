import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, hair, glow } from "./helpers";

const SKIN = 0xb5452d, COAT_DARK = 0x1a171c, COAT_TRIM = 0x7a1f24;
const LEATHER_DARK = 0x2e1e14, LEATHER_MID = 0x4a3120, WOOD_STOCK = 0x5c381e;
const GOLD = 0xe6b94c, HAIR_RED = 0x5c1d16;

export const wanheadaPirateLook: LookDef = {
  frame: "balanced", scale: 0.98, skin: SKIN, torso: COAT_DARK, arms: COAT_DARK, legs: LEATHER_DARK,
  face(ctx, s) {
    ctx.fillStyle="#b5452d"; ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#2e0c08"; ctx.fillRect(s*.16,s*.35,s*.22,s*.045); ctx.fillRect(s*.62,s*.35,s*.22,s*.045);
    for (const x of [.31,.69]) {
      ctx.fillStyle="#2b0c06"; ctx.fillRect(s*(x-.11),s*.41,s*.22,s*.11);
      ctx.fillStyle="#ff9d1c"; ctx.fillRect(s*(x-.08),s*.43,s*.16,s*.08);
      ctx.fillStyle="#fff3b0"; ctx.fillRect(s*(x-.04),s*.44,s*.08,s*.05);
      ctx.fillStyle="#2b0c06"; ctx.fillRect(s*(x-.015),s*.44,s*.03,s*.07);
    }
    ctx.fillStyle="#8c2e1c"; ctx.fillRect(s*.47,s*.53,s*.06,s*.1);
    ctx.strokeStyle="#4a130e"; ctx.lineWidth=s*.035; ctx.beginPath();
    ctx.moveTo(s*.36,s*.72); ctx.quadraticCurveTo(s*.5,s*.78,s*.64,s*.69); ctx.stroke();
    ctx.fillStyle="#1c181e"; ctx.fillRect(0,s*.04,s,s*.20);
    ctx.fillStyle="#7a1f24"; ctx.fillRect(0,s*.18,s,s*.04);
    ctx.fillStyle="#5c1d16"; ctx.fillRect(0,0,s*.14,s*.88); ctx.fillRect(s*.86,0,s*.14,s*.88);
  },
  chest(ctx,s) {
    ctx.fillStyle="#1a171c"; ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#b5452d"; ctx.beginPath(); ctx.moveTo(s*.28,0); ctx.lineTo(s*.5,s*.38); ctx.lineTo(s*.72,0); ctx.fill();
    ctx.fillStyle="#18151a"; ctx.fillRect(s*.26,s*.26,s*.48,s*.52);
    ctx.strokeStyle="#7a1f24"; ctx.lineWidth=s*.09; ctx.beginPath();
    ctx.moveTo(s*.18,s*.02); ctx.lineTo(s*.34,s*.92); ctx.moveTo(s*.82,s*.02); ctx.lineTo(s*.66,s*.92); ctx.stroke();
    ctx.strokeStyle="#e6b94c"; ctx.lineWidth=s*.025; ctx.beginPath();
    ctx.moveTo(s*.14,s*.02); ctx.lineTo(s*.30,s*.92); ctx.moveTo(s*.86,s*.02); ctx.lineTo(s*.70,s*.92); ctx.stroke();
    ctx.fillStyle="#e6b94c"; for(const y of [.28,.48,.68]) {ctx.fillRect(s*.20,s*y,s*.05,s*.05);ctx.fillRect(s*.75,s*y,s*.05,s*.05);}
    ctx.fillStyle="#8f1d24"; ctx.fillRect(0,s*.84,s,s*.16);
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#1a171c";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#7a1f24";ctx.fillRect(0,s*.68,s,s*.14);
    ctx.fillStyle="#e6b94c";ctx.fillRect(0,s*.82,s,s*.06);
  },
  build(rig) {
    costume(rig,"wanheada_pirate",COAT_DARK,LEATHER_MID);
    const skinMat=plastic(SKIN), coatMat=plastic(COAT_DARK,{roughness:.88});
    const trimMat=plastic(COAT_TRIM,{roughness:.85}), darkCloth=plastic(0x18151a,{roughness:.85});
    const leatherDark=plastic(LEATHER_DARK), leatherMid=plastic(LEATHER_MID);
    const woodMat=plastic(WOOD_STOCK), goldMat=plastic(GOLD,{metalness:.75,roughness:.25});
    const hornMat=plastic(0x6e1e1e), hornRing=plastic(0xc99b3c,{metalness:.7});
    const hairMat=plastic(HAIR_RED), hairTip=plastic(0xb8321c);
    const chestMat=plastic(0x18151a);
    const bustL=box(.42,.38,.3,chestMat,-.22,1.82,.28), bustR=box(.42,.38,.3,chestMat,.22,1.82,.28);
    bustL.rotation.x=.14;bustR.rotation.x=.14;rig.body.add(bustL,bustR,box(.28,.22,.16,skinMat,0,1.96,.24));
    for(const side of [-1,1]) {
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.09,.32,4),skinMat);
      ear.position.set(side*.42,.38,0);ear.rotation.z=-side*Math.PI*.45;rig.head.add(ear);
      rig.head.add(box(.05,.16,.05,goldMat,side*.38,.20,.14),box(.08,.08,.06,goldMat,side*.38,.10,.14));
      const hornGroup=new THREE.Group();hornGroup.position.set(side*.28,.72,-.04);rig.head.add(hornGroup);
      let parent:THREE.Object3D=hornGroup;
      for(let i=0;i<7;i++){const seg=new THREE.Group();seg.position.set(side*(i===0?.08:.12),i<4?.08:-.04,0);seg.rotation.z=side*(.25-i*.16);seg.rotation.x=.08;const size=.2-i*.016;seg.add(box(size,.14,size,i===2||i===5?hornRing:hornMat));parent.add(seg);parent=seg;}
    }
    const locks=hair(rig,HAIR_RED,2.2,{curly:true});
    rig.head.add(box(.78,.22,.78,hairMat,0,.65,-.04),box(.8,.85,.24,hairMat,0,.15,-.36));
    for(const side of [-1,1]) rig.head.add(box(.18,.92,.3,hairMat,side*.44,.05,-.18),box(.16,.44,.26,hairTip,side*.46,-.42,-.16));
    rig.head.add(box(.82,.16,.82,darkCloth,0,.58,.02),box(.84,.05,.84,trimMat,0,.52,.02));
    const hat=new THREE.Group();hat.position.set(0,.84,.02);hat.rotation.x=-.12;
    hat.add(box(1.12,.08,1.02,coatMat),box(1.14,.04,1.04,goldMat,0,-.03,0),box(.64,.26,.58,coatMat,0,.15,-.02),box(.66,.06,.60,trimMat,0,.04,-.02));
    const frontFlap=box(.96,.24,.08,coatMat,0,.10,.44);frontFlap.rotation.x=-.45;hat.add(frontFlap);
    for(const side of [-1,1]){const flap=box(.10,.24,.86,coatMat,side*.46,.10,-.04);flap.rotation.z=side*.42;hat.add(flap);}
    hat.add(box(.16,.16,.08,goldMat,0,.16,.42),box(.08,.08,.09,glow(0xff5a1f),0,.16,.43));
    const plume=box(.10,.36,.22,trimMat,-.44,.24,-.10);plume.rotation.z=.45;hat.add(plume);rig.head.add(hat);
    rig.body.add(box(.24,.78,.56,coatMat,-.38,1.54,0),box(.24,.78,.56,coatMat,.38,1.54,0));
    rig.body.add(box(.06,.74,.58,trimMat,-.26,1.54,.01),box(.06,.74,.58,trimMat,.26,1.54,.01),box(.03,.74,.60,goldMat,-.22,1.54,.02),box(.03,.74,.60,goldMat,.22,1.54,.02));
    for(const y of [1.78,1.58,1.38])rig.body.add(box(.07,.07,.06,goldMat,-.40,y,.29),box(.07,.07,.06,goldMat,.40,y,.29));
    rig.body.add(box(.46,.62,.54,darkCloth,0,1.52,0),box(.98,.22,.58,trimMat,0,1.06,0),box(.18,.20,.60,goldMat,0,1.06,.01),box(.08,.10,.61,darkCloth,0,1.06,.02));
    const coatTails=new THREE.Group();coatTails.position.set(0,1.02,-.28);rig.body.add(coatTails);
    for(const side of [-1,1])coatTails.add(box(.44,.82,.08,coatMat,side*.24,-.38,0),box(.06,.82,.09,goldMat,side*.44,-.38,0));
    for(const arm of [rig.armL,rig.armR])arm.add(box(.52,.52,.52,coatMat,0,-.22,0),box(.54,.14,.54,trimMat,0,-.46,0),box(.55,.05,.55,goldMat,0,-.54,0));
    rig.legL.add(box(.46,.30,.46,skinMat,0,-.08,0),box(.48,.08,.48,leatherMid,0,-.26,0),box(.48,.56,.50,leatherDark,0,-.58,.02),box(.52,.12,.54,leatherMid,0,-.34,.02),box(.52,.08,.56,leatherDark,0,-.96,.04));
    rig.legR.add(box(.46,.52,.48,leatherDark,0,-.22,0),box(.52,.12,.54,leatherMid,0,-.34,.02),box(.48,.56,.50,leatherDark,0,-.58,.02),box(.52,.08,.56,leatherDark,0,-.96,.04));
    for(const leg of [rig.legL,rig.legR])leg.add(box(.10,.10,.06,goldMat,.27,-.48,.12),box(.08,.08,.06,goldMat,0,-.36,.29));
    const wingMembrane=plastic(0x6e1f1c,{side:THREE.DoubleSide}),wingTorn=plastic(0x3a1110,{side:THREE.DoubleSide}),wingBone=plastic(0x261414);
    const wings:THREE.Group[]=[];
    for(const side of [-1,1]){const wing=new THREE.Group();wing.position.set(side*.26,1.92,-.32);
      const bone=box(.88,.1,.1,wingBone,side*.42,.16,0);bone.rotation.z=side*.35;wing.add(bone);
      for(let i=0;i<3;i++){const finger=box(.76-i*.16,.08,.08,wingBone,side*(.42-i*.08),.08-i*.28,.02);finger.rotation.z=side*(.32-i*.28);wing.add(finger);
        const membrane=box(.64-i*.14,.30,.04,wingMembrane,side*(.38-i*.08),-.02-i*.28,0);membrane.rotation.z=side*(.28-i*.25);wing.add(membrane);
        const tear=box(.18,.16,.04,wingTorn,side*(.58-i*.14),-.18-i*.28,0);tear.rotation.z=side*.4;wing.add(tear);
        const claw=new THREE.Mesh(new THREE.ConeGeometry(.05,.18,4),wingBone);claw.position.set(side*(.66-i*.14),-.18-i*.28,0);claw.rotation.z=Math.PI;wing.add(claw);}
      rig.body.add(wing);wings.push(wing);}
    const sword=new THREE.Group(),steel=plastic(0xd9dde4,{metalness:.85,roughness:.2});
    sword.add(box(.08,.08,.30,leatherDark,0,0,.06),box(.12,.12,.10,goldMat,0,0,-.12),box(.28,.28,.06,goldMat,0,0,.24),box(.22,.08,.18,goldMat,0,-.10,.20),box(.08,.22,.18,goldMat,.10,0,.20),box(.045,.08,1.55,steel,0,0,1.04));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.05,.42,4),steel);tip.rotation.x=Math.PI/2;tip.position.z=2.02;sword.add(tip);
    const heat=glow(0xff5a1f);sword.add(box(.022,.09,1.45,heat,0,0,1.04));rig.handR.add(sword);
    const pistol=new THREE.Group(),iron=plastic(0x3a3d45,{metalness:.75}),brass=plastic(0xc99b3c,{metalness:.8});
    pistol.add(box(.10,.26,.14,woodMat,0,-.12,.05),box(.09,.12,.16,woodMat,0,-.04,.16),box(.10,.12,.48,iron,0,.05,.36),box(.13,.15,.10,brass,0,.05,.62),box(.07,.10,.14,brass,0,.02,.22),box(.04,.06,.06,glow(0xffaa00),0,.12,.26));
    rig.handL.add(aimed(pistol));
    const tail=new THREE.Group();tail.position.set(0,1,-.26);
    for(let i=0;i<5;i++){tail.add(box(.16-i*.02,.16-i*.02,.34,plastic(0x7a2020),0,-i*.1,-i*.28));if(i===2)tail.add(box(.14,.08,.10,goldMat,0,-i*.1,-i*.28));}rig.body.add(tail);
    return(f,time)=>{const fly=f.statuses.some(s=>s.kind==="voo");pistol.visible=f.anim.name==="shoot";heat.emissiveIntensity=(fly?2.8:1.3)+Math.sin(time*9)*.3;locks.rotation.x=Math.min(.5,f.speedNow*.05);tail.rotation.y=Math.sin(time*2)*.2;coatTails.rotation.x=.08+Math.min(.55,f.speedNow*.05)+Math.sin(time*2.2)*.04;
      for(let i=0;i<wings.length;i++){const w=wings[i];if(!w)continue;const side=i===0?-1:1;const open=fly?1.55+Math.sin(time*14)*.35:.85+Math.sin(time*1.6)*.05;w.scale.setScalar(open);w.rotation.y=side*(fly?-.2+Math.sin(time*14)*.5:.45);}
    };
  },
};
export const wanheadaLook = wanheadaPirateLook;
