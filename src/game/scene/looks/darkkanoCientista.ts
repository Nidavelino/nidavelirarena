import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, glow, hair, ward } from "./helpers";

const SKIN = 0xe3c7b0;
const BLACK = 0x15131c;
const DARK = 0x0c0b10;
const WHITE = 0xe8ecf2;
const VEST = 0x24212e;
const PURPLE = 0x6d28d9;
const SILVER = 0xcbd5e1;
const GOLD = 0xd4af37;
const HAIR = 0x121016;
const MAGIC = 0xa855f7;

/** Darkkano Bruxo: manto arcano, cachecol violeta, óculos dourados e varinha mágica. */
export const darkkanoBruxoLook: LookDef = {
  frame: "strong", scale: 0.96, skin: SKIN, torso: BLACK, arms: BLACK, legs: VEST,
  face(ctx, s) {
    ctx.fillStyle = "#e3c7b0"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#18151c";
    ctx.fillRect(s*.14,s*.33,s*.24,s*.05); ctx.fillRect(s*.62,s*.33,s*.24,s*.05);
    for (const x of [.31,.69]) {
      ctx.fillStyle="#17091f"; ctx.fillRect(s*(x-.1),s*.41,s*.2,s*.1);
      ctx.fillStyle="#c084fc"; ctx.fillRect(s*(x-.075),s*.43,s*.15,s*.065);
      ctx.fillStyle="#f3e8ff"; ctx.fillRect(s*(x-.03),s*.44,s*.055,s*.045);
      ctx.strokeStyle="#d4af37"; ctx.lineWidth=s*.032;
      ctx.beginPath(); ctx.arc(s*x,s*.46,s*.125,0,Math.PI*2); ctx.stroke();
    }
    ctx.strokeStyle="#d4af37"; ctx.lineWidth=s*.028;
    ctx.beginPath(); ctx.moveTo(s*.43,s*.45); ctx.quadraticCurveTo(s*.5,s*.42,s*.57,s*.45); ctx.stroke();
    ctx.fillStyle="#b8977e"; ctx.fillRect(s*.47,s*.55,s*.06,s*.09);
    ctx.fillStyle="#8a6654"; ctx.fillRect(s*.39,s*.74,s*.22,s*.035);
    ctx.fillStyle="#141218";
    for(let i=0;i<6;i++) ctx.fillRect(s*(.08+i*.15),0,s*.12,s*(.2+(i%2)*.08));
    ctx.fillRect(0,0,s*.15,s*.62); ctx.fillRect(s*.85,0,s*.15,s*.62);
  },
  chest(ctx,s) {
    ctx.fillStyle="#15131c"; ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#e8ecf2"; ctx.fillRect(s*.32,s*.22,s*.36,s*.78);
    ctx.fillStyle="#24212e"; ctx.fillRect(s*.38,s*.26,s*.24,s*.74);
    ctx.fillStyle="#5b1d8a"; ctx.fillRect(s*.46,s*.26,s*.08,s*.16); ctx.fillRect(s*.47,s*.4,s*.06,s*.48);
    ctx.strokeStyle="#6d28d9"; ctx.lineWidth=s*.045; ctx.beginPath();
    ctx.moveTo(s*.24,0);ctx.lineTo(s*.34,s*.88);ctx.moveTo(s*.76,0);ctx.lineTo(s*.66,s*.88);ctx.stroke();
    ctx.fillStyle="#6d28d9";ctx.fillRect(s*.18,s*.04,s*.64,s*.22);
    ctx.fillStyle="#cbd5e1";ctx.fillRect(s*.18,s*.12,s*.64,s*.035);
    ctx.fillStyle="#4c1d95";ctx.fillRect(s*.18,s*.19,s*.64,s*.035);
    ctx.fillStyle="#6d28d9";ctx.fillRect(s*.26,s*.24,s*.11,s*.38);
    ctx.fillStyle="#cbd5e1";ctx.fillRect(s*.26,s*.46,s*.11,s*.025);ctx.fillRect(s*.26,s*.54,s*.11,s*.025);
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#15131c";ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#24212e";ctx.fillRect(0,s*.42,s,s*.08);
    ctx.fillStyle="#6d28d9";ctx.fillRect(0,s*.68,s,s*.06);
    ctx.fillStyle="#e8ecf2";ctx.fillRect(0,s*.82,s,s*.18);
  },
  build(rig) {
    costume(rig,"darkkano_hp",BLACK,0x4c1d95);
    const robe=plastic(BLACK,{roughness:.9}), robeDark=plastic(DARK,{roughness:.92});
    const shirt=plastic(WHITE,{roughness:.85}), vest=plastic(VEST,{roughness:.88});
    const tie=plastic(0x5b1d8a), scarf=plastic(PURPLE,{roughness:.9});
    const scarfDark=plastic(0x4c1d95), silver=plastic(SILVER);
    const gold=plastic(GOLD,{metalness:.82,roughness:.22});
    const steel=plastic(0x9ca3af,{metalness:.8,roughness:.3});
    const hairMat=plastic(HAIR,{roughness:.88}), leather=plastic(0x2e1c0f);
    const gem=new THREE.MeshStandardMaterial({color:0x4a1275,emissive:MAGIC,emissiveIntensity:1.8,roughness:.2});
    const wandGlow=glow(MAGIC), lens=plastic(0xdbeafe,{transparent:true,opacity:.25,roughness:.1});
    const locks=hair(rig,HAIR,2.15,true);
    rig.head.add(box(.78,.24,.78,hairMat,0,.64,-.02),box(.76,.92,.26,hairMat,0,.08,-.34));
    for(const side of [-1,1]) rig.head.add(box(.18,.86,.28,hairMat,side*.42,.1,-.16));
    rig.head.add(box(.1,.74,.1,hairMat,-.3,-.08,.26),box(.1,.74,.1,hairMat,.3,-.08,.26));
    rig.head.add(box(.36,.22,.36,hairMat,-.08,.82,-.08));
    const pin=box(.06,.06,.62,steel,-.26,.8,-.06);pin.rotation.z=1.15;rig.head.add(pin);
    rig.head.add(box(.03,.30,.03,steel,-.47,.64,-.06));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.045,.15,4),steel);tip.position.set(-.47,.45,-.06);tip.rotation.z=Math.PI;rig.head.add(tip);
    for(const side of [-1,1]) {
      rig.head.add(box(.04,.16,.04,steel,side*.39,.18,.14),box(.06,.07,.06,gem,side*.39,.08,.14));
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.115,.022,6,16),gold);ring.position.set(side*.16,.34,.35);rig.head.add(ring);
      rig.head.add(box(.18,.18,.015,lens,side*.16,.34,.346),box(.025,.025,.34,gold,side*.30,.35,.18));
    }
    rig.head.add(box(.11,.025,.025,gold,0,.35,.35));
    rig.body.add(box(.54,.78,.52,shirt,0,1.5,.02),box(.42,.72,.54,vest,0,1.48,.03));
    rig.body.add(box(.09,.14,.06,tie,0,1.82,.31),box(.07,.44,.06,tie,0,1.54,.31));
    for(const side of [-1,1]) rig.body.add(box(.24,.82,.56,robe,side*.37,1.5,0),box(.05,.78,.58,scarf,side*.25,1.52,.01));
    rig.body.add(box(.86,.22,.62,robe,0,1.96,-.02),box(.88,.26,.14,robeDark,0,2.02,-.28));
    rig.body.add(box(.84,.20,.68,scarf,0,2.04,.03),box(.88,.06,.70,silver,0,2.08,.03),box(.86,.08,.69,scarfDark,0,1.98,.03));
    rig.body.add(box(.14,.46,.07,scarf,-.22,1.72,.30),box(.14,.05,.08,silver,-.22,1.60,.31),box(.14,.05,.08,silver,-.22,1.48,.31));
    for(let i=-1;i<=1;i++) rig.body.add(box(.035,.10,.04,scarfDark,-.22+i*.045,1.45,.31));
    for(const arm of [rig.armL,rig.armR]) arm.add(box(.54,.44,.54,robe,0,-.18,0),box(.56,.08,.56,scarf,0,-.40,0),box(.46,.14,.46,shirt,0,-.52,0));
    rig.body.add(box(.98,.14,.58,leather,0,1.06,0),box(.18,.16,.60,gold,0,1.06,.01),box(.10,.28,.10,leather,.36,.88,.22));
    rig.body.add(box(.94,.62,.58,robe,0,.72,0));
    for(let i=-2;i<=2;i++) rig.body.add(box(.14,.66,.60,robeDark,i*.18,.70,0));
    const tails=new THREE.Group();tails.position.set(0,1.06,-.30);rig.body.add(tails);
    tails.add(box(.96,1.08,.07,robe,0,-.50,0));
    for(const side of [-1,1]) tails.add(box(.28,.98,.46,robe,side*.36,-.44,.18),box(.04,.96,.48,scarf,side*.23,-.44,.19));
    for(const leg of [rig.legL,rig.legR]) leg.add(box(.48,.62,.50,vest,0,-.28,0),box(.50,.28,.54,leather,0,-.80,.02),box(.52,.08,.58,robeDark,0,-.96,.04));
    const wand=new THREE.Group();wand.add(box(.055,.055,.48,leather,0,0,.18));
    for(let i=0;i<3;i++) wand.add(box(.068,.068,.045,plastic(0x4c1d95),0,0,.02+i*.09));
    wand.add(box(.07,.07,.10,wandGlow,0,0,.46));rig.handR.add(wand);
    const lash=new THREE.Group();lash.position.set(0,2.8,-.3);const whipMat=plastic(0x180d22);
    const whip:THREE.Group[]=[];let anchor:THREE.Object3D=lash;
    for(let i=0;i<8;i++){const segment=new THREE.Group();if(i>0)segment.position.z=.7;segment.add(box(.22-i*.022,.1,.75,whipMat,0,0,.35));anchor.add(segment);whip.push(segment);anchor=segment;}
    rig.root.add(lash);ward(rig,"wall",0x3b1470,0x7c3aed);
    return (f,time)=>{
      const isWhip=f.anim.name==="whip",isDash=f.anim.name==="hairdash";lash.visible=isWhip;
      lash.rotation.y=Math.sin(f.anim.t*12)*.9;
      for(let i=0;i<whip.length;i++){const p=whip[i];if(p){p.rotation.y=Math.sin(f.anim.t*14-i*.65)*.22;p.rotation.x=Math.cos(f.anim.t*12-i*.5)*.12;}}
      locks.rotation.x=isDash?.35:0;locks.rotation.z=Math.sin(time*2)*.04;
      tails.rotation.x=.06+Math.min(.55,f.speedNow*.05)+Math.sin(time*2.1)*.03;
      gem.emissiveIntensity=1.5+Math.sin(time*4)*.4;
      wandGlow.emissiveIntensity=(isWhip?3.2:1.8)+Math.sin(time*8)*.5;
    };
  },
};
