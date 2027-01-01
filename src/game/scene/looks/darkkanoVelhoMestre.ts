import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, glow, hair, ward } from "./helpers";

const SKIN_PALE = 0xc9c2c4;
const SKIN_SHADOW = 0x8e868c;
const HAIR_BLACK = 0x111015;
const HAIR_DARK = 0x08070b;
const LEATHER_BLACK = 0x121116;
const LEATHER_DARK = 0x09090c;
const LEATHER_MID = 0x25222b;
const GOLD = 0xd4af37;
const STEEL = 0x9ca3af;
const BLOOD = 0xdc143c;
const PURPLE_GEM = 0x7c3aed;

/** Darkkano — Lorde Vampiro: chapelão enorme, couro negro, garras e espada carmesim. */
export const darkkanoVelhoMestreLook: LookDef = {
  frame: "strong", scale: 0.98, skin: SKIN_PALE, torso: LEATHER_BLACK, arms: LEATHER_BLACK, legs: LEATHER_DARK,
  face(ctx,s) {
    ctx.fillStyle="#c9c2c4";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="rgba(8, 7, 12, 0.72)";ctx.fillRect(0,0,s,s*.34);
    ctx.fillStyle="rgba(90, 82, 88, 0.45)";ctx.fillRect(s*.14,s*.54,s*.16,s*.16);ctx.fillRect(s*.70,s*.54,s*.16,s*.16);
    ctx.fillStyle="#0e0c12";ctx.fillRect(s*.14,s*.35,s*.25,s*.04);ctx.fillRect(s*.61,s*.35,s*.25,s*.04);
    for(const x of [.31,.69]) {
      ctx.fillStyle="#1a0608";ctx.fillRect(s*(x-.11),s*.41,s*.22,s*.095);
      ctx.fillStyle="#ef4444";ctx.fillRect(s*(x-.08),s*.43,s*.16,s*.06);
      ctx.fillStyle="#fecaca";ctx.fillRect(s*(x-.035),s*.44,s*.06,s*.035);
      ctx.fillStyle="#450a0a";ctx.fillRect(s*(x-.015),s*.43,s*.03,s*.06);
    }
    ctx.fillStyle="#9c9498";ctx.fillRect(s*.47,s*.53,s*.06,s*.12);
    ctx.fillStyle="#4a1c22";ctx.fillRect(s*.40,s*.73,s*.20,s*.032);
    ctx.fillStyle="#f8fafc";ctx.fillRect(s*.43,s*.75,s*.025,s*.03);ctx.fillRect(s*.545,s*.75,s*.025,s*.03);
    ctx.strokeStyle="#3b1630";ctx.lineWidth=s*.022;ctx.beginPath();ctx.moveTo(s*.40,s*.88);ctx.lineTo(s*.48,s*.98);ctx.moveTo(s*.60,s*.88);ctx.lineTo(s*.52,s*.98);ctx.stroke();
    ctx.fillStyle="#111015";for(let i=0;i<6;i++)ctx.fillRect(s*(.06+i*.155),0,s*.13,s*(.18+(i%2)*.08));
    ctx.fillRect(0,0,s*.16,s*.92);ctx.fillRect(s*.84,0,s*.16,s*.92);
  },
  chest(ctx,s) {
    ctx.fillStyle="#121116";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#09090c";ctx.fillRect(0,0,s*.28,s*.42);ctx.fillRect(s*.72,0,s*.28,s*.42);
    ctx.fillStyle="#c9c2c4";ctx.beginPath();ctx.moveTo(s*.36,0);ctx.lineTo(s*.5,s*.24);ctx.lineTo(s*.64,0);ctx.fill();
    ctx.strokeStyle="#2e2a33";ctx.lineWidth=s*.095;ctx.beginPath();ctx.moveTo(s*.16,s*.10);ctx.lineTo(s*.84,s*.88);ctx.moveTo(s*.84,s*.10);ctx.lineTo(s*.16,s*.88);ctx.stroke();
    ctx.fillStyle="#8c929e";ctx.fillRect(s*.42,s*.42,s*.16,s*.14);ctx.fillStyle="#09090c";ctx.fillRect(s*.46,s*.46,s*.08,s*.06);
    ctx.fillStyle="#d4af37";ctx.fillRect(s*.42,s*.22,s*.16,s*.10);ctx.fillStyle="#7c3aed";ctx.fillRect(s*.45,s*.24,s*.10,s*.06);
    ctx.fillStyle="#25222b";ctx.fillRect(0,s*.86,s,s*.14);
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#121116";ctx.fillRect(0,0,s,s);ctx.fillStyle="#25222b";
    for(let i=0;i<3;i++)ctx.fillRect(0,s*(.18+i*.22),s,s*.06);
    ctx.fillStyle="#09090c";ctx.fillRect(0,s*.72,s,s*.18);
    ctx.fillStyle="#c9c2c4";ctx.fillRect(0,s*.88,s,s*.12);
  },
  build(rig) {
    costume(rig,"darkkano_vampiro",LEATHER_BLACK,LEATHER_DARK);
    const skinMat=plastic(SKIN_PALE,{roughness:.82}),skinShadow=plastic(SKIN_SHADOW,{roughness:.88});
    const leatherBlack=plastic(LEATHER_BLACK,{roughness:.78}),leatherDark=plastic(LEATHER_DARK,{roughness:.85}),leatherMid=plastic(LEATHER_MID,{roughness:.8});
    const goldMat=plastic(GOLD,{metalness:.82,roughness:.25}),steelMat=plastic(STEEL,{metalness:.85,roughness:.25});
    const hairMat=plastic(HAIR_BLACK,{roughness:.86}),hairDark=plastic(HAIR_DARK,{roughness:.9});
    const bloodGlow=new THREE.MeshStandardMaterial({color:0x7f1d1d,emissive:BLOOD,emissiveIntensity:2,roughness:.2});
    const purpleGem=new THREE.MeshStandardMaterial({color:0x3b1470,emissive:PURPLE_GEM,emissiveIntensity:1.8,roughness:.18});
    const bladeEdge=glow(BLOOD);
    const locks=hair(rig,HAIR_BLACK,2.25,true);
    rig.head.add(box(.80,.24,.80,hairMat,0,.62,-.04),box(.78,1.08,.26,hairDark,0,.02,-.36));
    for(const side of [-1,1]) {
      rig.head.add(box(.20,1.02,.30,hairMat,side*.42,.04,-.16),box(.16,.72,.18,hairDark,side*.36,-.12,.22),box(.14,.52,.16,hairMat,side*.40,-.36,.18));
    }
    const hat=new THREE.Group();hat.position.set(0,.64,.02);hat.rotation.x=.14;hat.rotation.z=-.04;rig.head.add(hat);
    hat.add(box(1.52,.09,1.44,leatherDark,0,0,0),box(1.38,.06,1.30,leatherBlack,0,0.06,0),box(1.54,.03,1.46,goldMat,0,-.035,0));
    hat.add(box(.66,.22,.62,leatherBlack,0,.16,-.02),box(.56,.22,.52,leatherDark,0,.36,-.04),box(.44,.20,.42,leatherBlack,0,.54,-.06));
    const hatTip=new THREE.Mesh(new THREE.ConeGeometry(.20,.24,4),leatherDark);hatTip.position.set(0,.74,-.08);hatTip.rotation.y=Math.PI/4;hat.add(hatTip);
    hat.add(box(.68,.08,.64,leatherMid,0,.10,-.02),box(.14,.12,.06,goldMat,0,.12,.31),box(.08,.08,.07,bloodGlow,0,.12,.32));
    rig.body.add(box(.88,.28,.16,leatherDark,0,2.02,-.26));
    for(const side of [-1,1]){const col=box(.18,.32,.52,leatherDark,side*.38,1.98,.02);col.rotation.z=-side*.2;rig.body.add(col);}
    const brooch=new THREE.Mesh(new THREE.TorusGeometry(.085,.025,6,12),goldMat);brooch.position.set(0,1.88,.29);rig.body.add(brooch,box(.11,.11,.06,purpleGem,0,1.88,.29));
    for(const dir of [-1,1]){const strap=box(.12,.86,.06,leatherMid,dir*.08,1.62,.28);strap.rotation.z=dir*.52;rig.body.add(strap);}
    rig.body.add(box(.18,.18,.08,steelMat,0,1.62,.30),box(.09,.09,.09,leatherDark,0,1.62,.31),box(.94,.78,.56,leatherBlack,0,1.50,0),box(.76,.22,.58,leatherMid,0,1.20,0));
    rig.armL.add(box(.66,.28,.68,leatherDark,.08,.10,0),box(.58,.14,.60,leatherBlack,.12,.24,0));
    const spikes:Array<[number,number,number,number,number]>=[[.28,.34,.14,.08,.38],[.34,.24,-.10,.07,.30],[.18,.36,-.18,.06,.28]];
    for(const [sx,sy,sz,sr,sh] of spikes){const sp=new THREE.Mesh(new THREE.ConeGeometry(sr,sh,4),leatherDark);sp.position.set(sx,sy,sz);sp.rotation.z=-.45;sp.rotation.x=sz*1.5;rig.armL.add(sp);}
    rig.armR.add(box(.52,.18,.54,leatherDark,-.04,.06,0),box(.54,.06,.56,leatherMid,-.04,-.04,0));
    for(const side of [-1,1]){
      const arm=side<0?rig.armR:rig.armL,hand=side<0?rig.handR:rig.handL;
      arm.add(box(.52,.36,.52,leatherBlack,0,-.22,0),box(.53,.06,.53,leatherMid,0,-.12,0),box(.53,.06,.53,leatherMid,0,-.34,0),box(.48,.18,.48,leatherDark,0,-.56,0));
      hand.add(box(.44,.22,.44,skinMat,0,.02,0));
      for(let f=-1;f<=1;f++){const claw=new THREE.Mesh(new THREE.ConeGeometry(.045,.24,4),skinShadow);claw.position.set(f*.13,-.10,.22);claw.rotation.x=Math.PI*.78;hand.add(claw);}
    }
    rig.body.add(box(.98,.15,.58,leatherMid,0,1.06,0),box(.18,.17,.60,goldMat,0,1.06,.01),box(.09,.09,.61,bloodGlow,0,1.06,.02));
    const belt2=box(.96,.09,.58,leatherDark,0,.94,0);belt2.rotation.z=-.14;rig.body.add(belt2);
    const cape=new THREE.Group();cape.position.set(0,1.96,-.34);rig.body.add(cape);
    cape.add(box(1.02,1.24,.08,leatherBlack,0,-.56,0),box(1.16,.42,.07,leatherDark,0,-1.10,-.02));
    for(const [cx,cl] of [[-.42,.34],[-.18,.42],[.06,.30],[.28,.40],[.46,.28]] as const)cape.add(box(.16,cl,.06,leatherDark,cx,-1.28-cl*.35,-.02));
    rig.body.add(box(.94,.54,.58,leatherBlack,0,.74,0));
    for(let i=-2;i<=2;i++)rig.body.add(box(.15,.58,.60,leatherDark,i*.18,.72,0));
    for(const leg of [rig.legL,rig.legR])leg.add(box(.50,.46,.52,leatherDark,0,-.22,0),box(.52,.46,.56,leatherBlack,0,-.72,.02),box(.54,.10,.60,leatherMid,0,-.66,.03),box(.54,.10,.60,leatherDark,0,-.96,.04),box(.10,.10,.06,steelMat,.27,-.74,.12));
    const sword=new THREE.Group();sword.add(box(.10,.11,.48,leatherMid,0,0,-.18));
    for(let i=0;i<4;i++)sword.add(box(.12,.13,.045,leatherDark,0,0,-.34+i*.09));
    sword.add(box(.16,.16,.14,goldMat,0,0,-.46),box(.34,.14,.08,goldMat,0,0,.08),box(.14,.28,.08,goldMat,0,0,.08));
    const bladeBody=box(.07,.22,2.15,plastic(0x1c1a22,{metalness:.85,roughness:.3}),0,.02,1.20);bladeBody.rotation.x=.06;sword.add(bladeBody);
    const edge=box(.03,.10,2.08,bladeEdge,0,-.09,1.20);edge.rotation.x=.06;sword.add(edge);
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.10,.42,4),steelMat);tip.position.set(0,.08,2.44);tip.rotation.x=Math.PI/2;tip.scale.set(.45,1,1);sword.add(tip);rig.handR.add(sword);
    const backHilt=new THREE.Group();backHilt.position.set(-.26,2.04,-.38);backHilt.rotation.z=-.48;
    backHilt.add(box(.10,.78,.10,leatherMid,0,.20,0),box(.16,.18,.16,goldMat,0,.64,0),box(.24,.09,.20,goldMat,0,-.16,0));rig.body.add(backHilt);
    const lash=new THREE.Group();lash.position.set(0,2.8,-.3);const whipMat=plastic(0x16050b);const whip:THREE.Group[]=[];let anchor:THREE.Object3D=lash;
    for(let i=0;i<8;i++){const segment=new THREE.Group();if(i>0)segment.position.z=.7;segment.add(box(.22-i*.022,.10,.75,whipMat,0,0,.35),box(.09-i*.008,.12,.42,bloodGlow,0,0,.35));anchor.add(segment);whip.push(segment);anchor=segment;}
    rig.root.add(lash);ward(rig,"wall",0x450a14,0x09050a);
    return (f,time)=>{
      const isWhip=f.anim.name==="whip",isDash=f.anim.name==="hairdash";lash.visible=isWhip;lash.rotation.y=Math.sin(f.anim.t*12)*.9;
      for(let i=0;i<whip.length;i++){const piece=whip[i];if(piece){piece.rotation.y=Math.sin(f.anim.t*14-i*.65)*.22;piece.rotation.x=Math.cos(f.anim.t*12-i*.5)*.12;}}
      locks.rotation.x=isDash ? 0.35 : 0;locks.rotation.z=Math.sin(time*2)*.035;
      cape.rotation.x=.08+Math.min(.6,f.speedNow*.055)+Math.sin(time*2.1)*.035;
      purpleGem.emissiveIntensity=1.6+Math.sin(time*4)*.4;
      bloodGlow.emissiveIntensity=(isWhip?3.2:1.9)+Math.sin(time*7)*.5;
      bladeEdge.emissiveIntensity=1.4+Math.sin(time*6)*.35;
    };
  },
};
