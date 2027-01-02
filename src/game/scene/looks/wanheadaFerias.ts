import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, hair, glow } from "./helpers";

const SKIN = 0xb5452d;
const CYAN = 0x17a9bb;
const LIGHT = 0x6ee7f5;
const CORAL = 0xff6b6b;
const PINK = 0xf472b6;
const YELLOW = 0xfde047;
const HAIR_RED = 0x5c1d16;

export const wanheadaFeriasLook: LookDef = {
  frame: "balanced",
  scale: 0.98,
  skin: SKIN,
  torso: CYAN,
  arms: SKIN,
  legs: SKIN,
  face(ctx, s) {
    ctx.fillStyle = "#b5452d"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#10141c";
    ctx.fillRect(s*.10,s*.38,s*.34,s*.18); ctx.fillRect(s*.56,s*.38,s*.34,s*.18); ctx.fillRect(s*.42,s*.41,s*.16,s*.05);
    ctx.fillStyle = "#38bdf8"; ctx.fillRect(s*.15,s*.41,s*.14,s*.04); ctx.fillRect(s*.61,s*.41,s*.14,s*.04);
    ctx.fillStyle = "#8c2e1c"; ctx.fillRect(s*.47,s*.55,s*.06,s*.09);
    ctx.strokeStyle="#4a130e"; ctx.lineWidth=s*.04; ctx.beginPath(); ctx.moveTo(s*.34,s*.72); ctx.quadraticCurveTo(s*.5,s*.81,s*.66,s*.72); ctx.stroke();
    ctx.fillStyle="#fff7ed"; ctx.fillRect(s*.42,s*.74,s*.16,s*.035);
    ctx.fillStyle="#5c1d16"; ctx.fillRect(0,0,s,s*.22); ctx.fillRect(0,0,s*.14,s*.85); ctx.fillRect(s*.86,0,s*.14,s*.85);
    ctx.fillStyle="#ff5a8a"; ctx.fillRect(s*.72,s*.12,s*.14,s*.14); ctx.fillStyle="#fde047"; ctx.fillRect(s*.76,s*.16,s*.06,s*.06);
  },
  chest(ctx, s) {
    ctx.fillStyle="#b5452d"; ctx.fillRect(0,0,s,s);
    const flowers=["#f472b6","#fde047","#38bdf8","#ffffff"];
    for(let i=0;i<8;i++){const x=.14+i*.10,y=.12+Math.sin(i/7*Math.PI)*.14;ctx.fillStyle=flowers[i%flowers.length]!;ctx.fillRect(s*x,s*y,s*.09,s*.09);}
    ctx.fillStyle="#17a9bb";ctx.beginPath();ctx.moveTo(s*.16,s*.38);ctx.lineTo(s*.34,s*.28);ctx.lineTo(s*.5,s*.44);ctx.lineTo(s*.66,s*.28);ctx.lineTo(s*.84,s*.38);ctx.lineTo(s*.84,s);ctx.lineTo(s*.16,s);ctx.closePath();ctx.fill();
    ctx.fillStyle="#6ee7f5";ctx.fillRect(s*.18,s*.42,s*.64,s*.06);ctx.fillRect(s*.22,s*.62,s*.56,s*.05);
    ctx.fillStyle="#fde047";for(const [x,y] of [[.28,.54],[.68,.54],[.5,.72]] as const)ctx.fillRect(s*x,s*y,s*.07,s*.07);
    ctx.fillStyle="#ff6b6b";ctx.fillRect(0,s*.84,s,s*.16);ctx.fillStyle="#fde047";ctx.fillRect(s*.44,s*.86,s*.12,s*.12);
  },
  sleeve(ctx,s){ctx.fillStyle="#b5452d";ctx.fillRect(0,0,s,s);for(const [c,y] of [["#38bdf8",.48],["#f472b6",.60],["#fde047",.72]] as const){ctx.fillStyle=c;ctx.fillRect(0,s*y,s,s*.10);}ctx.strokeStyle="#7d2418";ctx.lineWidth=s*.035;ctx.beginPath();ctx.arc(s*.5,s*.26,s*.14,0,Math.PI*2);ctx.stroke();},
  build(rig) {
    costume(rig,"wanheada_ferias",CYAN,CORAL);
    const skin=plastic(SKIN), cyan=plastic(CYAN,{roughness:.8}), light=plastic(LIGHT), coral=plastic(CORAL), pink=plastic(PINK), yellow=plastic(YELLOW), gold=plastic(0xe6b94c,{metalness:.7,roughness:.3}), hairMat=plastic(HAIR_RED), dark=plastic(0x10203a);
    const bustL=box(.42,.38,.3,cyan,-.22,1.82,.28),bustR=box(.42,.38,.3,cyan,.22,1.82,.28);bustL.rotation.x=.14;bustR.rotation.x=.14;rig.body.add(bustL,bustR,box(.28,.22,.16,skin,0,1.96,.24),box(.86,.08,.54,light,0,1.96,0),box(.30,.16,.08,coral,0,1.80,.31));
    for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.09,.32,4),skin);ear.position.set(side*.42,.38,0);ear.rotation.z=-side*Math.PI*.45;rig.head.add(ear,box(.05,.14,.05,gold,side*.38,.22,.16),box(.08,.08,.07,side<0?pink:light,side*.38,.10,.16));}
    for (const side of [-1, 1]) {
      rig.head.add(box(.225,.138,.045,dark,side*.134,.33,.272),
        box(.10,.022,.012,light,side*.134-.03,.36,.3),
        box(.025,.034,.23,dark,side*.25,.35,.18));
    }
    rig.head.add(box(.08,.032,.036,gold,0,.34,.27));
    for(const side of [-1,1]){const horn=new THREE.Group();horn.position.set(side*.28,.72,-.04);rig.head.add(horn);let p:THREE.Object3D=horn;for(let i=0;i<7;i++){const seg=new THREE.Group();seg.position.set(side*(i===0?.08:.12),i<4?.08:-.04,0);seg.rotation.z=side*(.25-i*.16);seg.add(box(.2-i*.016,.14,.2-i*.016,plastic(0x8f2424)));p.add(seg);p=seg;}}
    rig.head.add(box(.20,.20,.14,pink,.34,.56,.20),box(.09,.09,.15,yellow,.34,.56,.22),box(.16,.16,.12,light,-.34,.58,.18));
    const locks=hair(rig,HAIR_RED,2.2,{curly:true});rig.head.add(box(.78,.22,.78,hairMat,0,.65,-.04),box(.8,.85,.24,hairMat,0,.15,-.36));
    for(const side of [-1,1])rig.head.add(box(.18,.95,.3,hairMat,side*.44,.05,-.18),box(.16,.45,.26,plastic(0xb8321c),side*.46,-.42,-.16));
    const lei = [pink, yellow, light, plastic(0xffffff), coral];
    for (let i = 0; i < 9; i++) {
      const a = i / 8 * Math.PI;
      const flower = box(.108,.108,.08,lei[i % lei.length]!,Math.cos(a)*.34,
        2.16-Math.sin(a)*.24,.26+Math.sin(a)*.20);
      flower.rotation.z = a;
      rig.body.add(flower);
    }
    rig.body.add(box(.92,.68,.52,cyan,0,1.42,0),box(.94,.08,.54,light,0,1.56,0),box(.94,.08,.54,yellow,0,1.32,0),box(.98,.20,.58,coral,0,1.06,0),box(.20,.18,.60,yellow,0,1.06,.01));
    // Cada painel da saída de praia acompanha a perna na corrida.
    rig.legR.add(box(.46,.76,.54,cyan,0,-.45,0), box(.46,.06,.55,light,0,-.80,0),
      box(.17,.17,.06,coral,0,-.58,.28),box(.085,.085,.07,yellow,0,-.58,.29));
    rig.legL.add(box(.46,.53,.54,cyan,0,-.335,0), box(.46,.06,.55,light,0,-.57,0));
    for(const side of [-1,1]){const arm=side<0?rig.armR:rig.armL;arm.add(box(.48,.09,.48,light,0,-.08,0),box(.49,.09,.49,pink,0,-.52,0),box(.49,.09,.49,yellow,0,-.64,0));}
    for(const leg of [rig.legL,rig.legR])leg.add(box(.46,.72,.46,skin,0,-.38,0),box(.49,.07,.49,light,0,-.76,0),box(.49,.06,.58,pink,0,-.98,.04),box(.22,.06,.52,yellow,0,-.94,.06));
    const wings:THREE.Group[]=[];const membrane=plastic(0xff7a59,{side:THREE.DoubleSide,roughness:.8}),bone=plastic(0x261414);
    for(const side of [-1,1]){const w=new THREE.Group();w.position.set(side*.26,1.92,-.32);const b=box(.85,.1,.1,bone,side*.42,.16,0);b.rotation.z=side*.35;w.add(b);for(let i=0;i<3;i++){const finger=box(.75-i*.16,.08,.08,bone,side*(.42-i*.08),.08-i*.28,.02);finger.rotation.z=side*(.32-i*.28);w.add(finger);const panel=box(.68-i*.14,.32,.04,i===1?light:membrane,side*(.38-i*.08),-.02-i*.28,0);panel.rotation.z=side*(.28-i*.25);w.add(panel);const claw=new THREE.Mesh(new THREE.ConeGeometry(.05,.18,4),bone);claw.position.set(side*(.66-i*.14),-.18-i*.28,0);claw.rotation.z=Math.PI;w.add(claw);}rig.body.add(w);wings.push(w);}
    const sword=new THREE.Group(),steel=plastic(0xe0f7fa,{metalness:.6,roughness:.25});sword.add(box(.08,.08,.3,coral,0,0,.06),box(.28,.28,.06,yellow,0,0,.24),box(.05,.09,1.5,steel,0,0,1.02));const tip=new THREE.Mesh(new THREE.ConeGeometry(.06,.4,4),steel);tip.rotation.x=Math.PI/2;tip.position.z=1.95;sword.add(tip);const heat=glow(0xfde047);sword.add(box(.025,.1,1.4,heat,0,0,1.02));rig.handR.add(sword);
    const pistol=new THREE.Group();pistol.add(box(.12,.16,.48,plastic(0x38bdf8),0,.02,.28),box(.10,.24,.12,plastic(0xf97316),0,-.1,.08),box(.10,.12,.22,light,0,.14,.22),box(.08,.08,.12,yellow,0,.03,.56),box(.06,.06,.08,glow(0x38bdf8),0,.03,.62));rig.handL.add(aimed(pistol));
    const tail=new THREE.Group();tail.position.set(0,1,-.26);for(let i=0;i<5;i++)tail.add(box(.16-i*.02,.16-i*.02,.34,i===2?coral:plastic(0x9c2b2b),0,-i*.1,-i*.28));tail.add(box(.22,.10,.22,pink,0,-.56,-1.42),box(.12,.12,.12,yellow,0,-.56,-1.42));rig.body.add(tail);
    return(f,time)=>{const fly=f.statuses.some(s=>s.kind==="voo");pistol.visible=f.anim.name==="shoot";heat.emissiveIntensity=(fly?2.8:1.4)+Math.sin(time*9)*.3;locks.rotation.x=Math.min(.5,f.speedNow*.05);tail.rotation.y=Math.sin(time*2)*.2;for(let i=0;i<wings.length;i++){const w=wings[i]!;const side=i===0?-1:1;w.scale.setScalar(fly?1.55+Math.sin(time*14)*.35:.85+Math.sin(time*1.6)*.05);w.rotation.y=side*(fly?-.2+Math.sin(time*14)*.5:.45);}};
  },
};
