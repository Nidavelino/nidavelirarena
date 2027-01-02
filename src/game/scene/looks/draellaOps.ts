import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, glow } from "./helpers";

const SKIN = 0xf6e0d2;
const HAIR = 0xb84214, HAIR_LIGHT = 0xd65a22, HAIR_DARK = 0x8c2c0c;
const SUIT = 0x526780, SHADOW = 0x1e293b, VEST = 0x293b51;
const PLATE = 0x647e98, TRIM = 0x8ea5b9, LEATHER = 0x161412;
const METAL = 0x8c95a3, GUN = 0x262b33, GUN_DARK = 0x12151a, GUN_ACCENT = 0x3b4452;

export const draellaOpsLook: LookDef = {
  frame: "slender", scale: 0.95, skin: SKIN, torso: SUIT, arms: SUIT, legs: SUIT,
  face(ctx, s) {
    ctx.fillStyle = "#f6e0d2"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#8f3210";
    ctx.fillRect(s*.20,s*.35,s*.18,s*.028); ctx.fillRect(s*.62,s*.35,s*.18,s*.028);
    for (const x of [.30,.70]) {
      ctx.fillStyle="#2a1d17";ctx.fillRect(s*(x-.11),s*.395,s*.22,s*.032);
      ctx.fillStyle="#fff";ctx.fillRect(s*(x-.095),s*.425,s*.19,s*.085);
      ctx.fillStyle="#58728c";ctx.fillRect(s*(x-.055),s*.425,s*.11,s*.085);
      ctx.fillStyle="#84a2be";ctx.fillRect(s*(x-.035),s*.45,s*.07,s*.045);
      ctx.fillStyle="#161d26";ctx.fillRect(s*(x-.02),s*.43,s*.04,s*.07);
      ctx.fillStyle="#fff";ctx.fillRect(s*(x-.045),s*.435,s*.025,s*.025);
    }
    ctx.fillStyle="rgba(53,61,49,.55)";
    ctx.fillRect(s*.14,s*.55,s*.16,s*.035);ctx.fillRect(s*.70,s*.55,s*.16,s*.035);
    ctx.fillStyle="#dfbca6";ctx.fillRect(s*.48,s*.54,s*.035,s*.095);
    ctx.fillStyle="#b87468";ctx.fillRect(s*.43,s*.72,s*.14,s*.022);
    ctx.fillStyle="#c98f73";
    for(const [x,y] of [[.22,.60],[.27,.625],[.41,.595],[.53,.585],[.73,.60],[.78,.625]] as const)ctx.fillRect(s*x,s*y,s*.018,s*.018);
    ctx.fillStyle="#b84214";ctx.fillRect(0,0,s,s*.18);ctx.fillRect(0,0,s*.11,s*.50);ctx.fillRect(s*.89,0,s*.11,s*.50);
    ctx.fillStyle="#d65a22";ctx.fillRect(s*.42,s*.02,s*.14,s*.12);
  },
  chest(ctx,s) {
    ctx.fillStyle="#526780";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#293b51";ctx.fillRect(s*.14,s*.14,s*.72,s*.68);
    ctx.fillStyle="#647e98";ctx.fillRect(s*.28,s*.18,s*.44,s*.30);
    ctx.fillStyle="#526780";ctx.fillRect(s*.34,s*.22,s*.32,s*.12);
    for(let i=0;i<3;i++){const x=.18+i*.22;ctx.fillStyle="#647e98";ctx.fillRect(s*x,s*.52,s*.18,s*.22);ctx.fillStyle="#8ea5b9";ctx.fillRect(s*x,s*.52,s*.18,s*.05);}
    ctx.fillStyle="#0f1115";ctx.fillRect(s*.04,s*.14,s*.12,s*.18);
    ctx.fillStyle="#38bdf8";ctx.fillRect(s*.07,s*.16,s*.06,s*.04);
    ctx.fillStyle="#8ea5b9";ctx.fillRect(s*.84,s*.16,s*.12,s*.14);
    ctx.fillStyle="#1e293b";ctx.fillRect(0,s*.84,s,s*.16);
    ctx.fillStyle="#8c95a3";ctx.fillRect(s*.43,s*.86,s*.14,s*.12);
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#526780";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#8ea5b9";ctx.fillRect(0,s*.18,s,s*.10);
    ctx.fillStyle="#1e293b";ctx.fillRect(0,s*.62,s,s*.14);
    ctx.fillStyle="#161412";ctx.fillRect(0,s*.78,s,s*.22);
  },
  build(rig) {
    costume(rig,"draella_ops",SUIT,LEATHER);
    const skin=plastic(SKIN), suit=plastic(SUIT,{roughness:.86}), shadow=plastic(SHADOW);
    const vest=plastic(VEST), plate=plastic(PLATE,{roughness:.8,metalness:.15}), trim=plastic(TRIM);
    const leather=plastic(LEATHER), metal=plastic(METAL,{metalness:.78,roughness:.28});
    const gun=plastic(GUN,{metalness:.82,roughness:.26}), gunDark=plastic(GUN_DARK), accent=plastic(GUN_ACCENT);
    const hair=plastic(HAIR,{roughness:.86}), hairLight=plastic(HAIR_LIGHT), hairDark=plastic(HAIR_DARK);
    const comm=glow(0x38bdf8), muzzle=glow(0xffaa00);
    for(const side of [-1,1]){
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.09,.38,4),skin);
      ear.position.set(side*.40,.42,.01);ear.rotation.z=-side*Math.PI*.46;ear.rotation.y=side*.16;rig.head.add(ear);
    }
    rig.head.add(box(.08,.18,.14,vest,-.40,.28,.06),box(.04,.04,.04,comm,-.45,.30,.08),
      box(.025,.025,.26,gunDark,-.38,.18,.24),box(.05,.04,.05,gunDark,-.38,.18,.37),
      box(.58,.04,.08,vest,-.10,.731,0));
    const locks=new THREE.Group();rig.head.add(locks);
    locks.add(box(.66,.16,.61,hair,0,.62,-.02),box(.68,.40,.20,hairDark,0,.38,-.32));
    for(const side of [-1,1])locks.add(box(.10,.36,.14,hair,side*.29,.39,.08),box(.09,.26,.12,hairLight,side*.28,.24,.16));
    for (const [x, y, angle] of [[-.21,.54,.36],[-.09,.59,.45],[.18,.55,-.38]] as const) {
      const lock = box(.14,.21,.10,x < -.15 ? hairLight : hair,x,y,.27);
      lock.rotation.z = angle;
      locks.add(lock);
    }
    const pony=new THREE.Group();pony.position.set(0,.56,-.38);locks.add(pony);
    pony.add(box(.16,.10,.16,leather,0,0,0),box(.20,.28,.20,hair,0,-.16,-.06),box(.18,.28,.18,hairDark,0,-.42,-.10),box(.16,.26,.16,hairLight,0,-.66,-.08));
    rig.body.add(box(.88,.66,.58,vest,0,1.56,0),box(.50,.30,.08,plate,0,1.72,.30),box(.34,.12,.09,shadow,0,1.74,.31));
    for(const x of [-.26,0,.26])rig.body.add(box(.20,.22,.10,plate,x,1.38,.30),box(.20,.05,.11,trim,x,1.45,.31));
    rig.body.add(box(.12,.18,.12,vest,-.34,1.86,.18),box(.06,.04,.07,comm,-.34,1.88,.24),box(.03,.22,.03,gunDark,-.34,2.04,.18),box(.14,.14,.06,trim,.34,1.86,.22));
    for(const side of [-1,1])rig.body.add(box(.14,.18,.56,vest,side*.24,1.94,0));
    for(const arm of [rig.armL,rig.armR])arm.add(box(.52,.36,.52,suit,0,-.14,0),box(.53,.07,.53,trim,0,-.24,0),box(.50,.22,.50,shadow,0,-.44,0),box(.48,.18,.48,leather,0,-.58,0));
    // Manchas angulares nas ombreiras, sem cobrir a faixa clara.
    for (const arm of [rig.armL,rig.armR]) {
      arm.add(box(.21,.09,.012,vest,-.14,-.05,.264),box(.17,.08,.012,plate,.03,-.12,.264),
        box(.13,.06,.012,trim,.12,-.06,.265));
    }
    rig.body.add(box(.98,.14,.58,vest,0,1.06,0),box(.18,.16,.60,metal,0,1.06,.01),
      box(.20,.28,.18,leather,-.42,.84,.12),box(.16,.26,.16,trim,.42,.85,.12));
    for(const leg of [rig.legL,rig.legR]){
      leg.add(box(.48,.44,.50,suit,0,-.20,0),box(.50,.08,.52,vest,0,-.32,0),box(.10,.20,.20,trim,.25,-.26,.04),
        box(.36,.20,.12,plate,0,-.52,.25),box(.26,.12,.13,vest,0,-.52,.26),box(.46,.26,.48,shadow,0,-.72,.01),
        box(.50,.34,.54,leather,0,-.88,.03),box(.52,.10,.58,vest,0,-1,.05),box(.52,.05,.55,metal,0,-.78,.03),box(.08,.08,.06,metal,.25,-.82,.12));
    }
    const pack=new THREE.Group();pack.position.set(0,1.64,-.34);rig.body.add(pack);
    pack.add(box(.52,.52,.16,vest),box(.40,.20,.06,trim,0,-.06,-.10),box(.42,.06,.18,plate,0,.24,0));
    const rifle=new THREE.Group();
    rifle.add(box(.10,.15,.42,accent,0,0,-.18),box(.08,.10,.10,gunDark,0,0,-.42),
      box(.11,.14,.46,gun,0,.04,.20),box(.09,.05,.36,gunDark,0,.13,.22),box(.10,.12,.44,accent,0,.04,.62));
    for(let i=0;i<4;i++)rifle.add(box(.11,.04,.04,gunDark,0,.04,.46+i*.10));
    rifle.add(box(.055,.055,.50,gunDark,0,.06,1.04),box(.08,.08,.10,gun,0,.06,1.30));
    const mag=box(.07,.22,.11,gunDark,0,-.12,.24);mag.rotation.x=.18;rifle.add(mag);
    rifle.add(box(.07,.18,.10,accent,0,-.10,.06),box(.04,.05,.10,gunDark,0,-.02,.12),
      box(.08,.04,.28,gunDark,0,.17,.24),box(.10,.09,.12,gun,0,.23,.24),box(.04,.04,.05,comm,0,.24,.19),
      box(.06,.06,.16,gunDark,.08,.06,.72),box(.05,.05,.03,muzzle,.08,.06,.81));
    const flash=box(.16,.16,.22,muzzle,0,.06,1.42);flash.visible=false;rifle.add(flash);
    rig.handR.add(aimed(rifle));rig.handL.add(box(.30,.20,.30,leather,0,.04,0));
    return(f,time)=>{
      const shooting=f.anim.name==="shoot"||f.anim.name==="tiro"||f.anim.name==="atirar"||(f.cds[3]??0)>9;
      flash.visible=shooting&&Math.sin(time*45)>0;muzzle.emissiveIntensity=shooting?3.5+Math.sin(time*40)*1.2:1.2;
      comm.emissiveIntensity=1.8+Math.sin(time*6)*.5;
      pony.rotation.x=.10+Math.min(.55,f.speedNow*.05)+Math.sin(time*2.8)*.05;
      pony.rotation.z=Math.sin(time*2.2)*.04;locks.rotation.z=Math.sin(time*2.2)*.02;
    };
  },
};
