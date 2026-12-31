import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { belt, boots, glow, hair, ward } from "./helpers";

const SKIN = 0xe6d0be, SHIRT = 0xd8d4cc, COAT = 0x857458, COAT_DARK = 0x5e503a;
const TIE = 0x5c141a, PANTS = 0x1c1b20, LEATHER = 0x4a3220, HAIR_BLACK = 0x121216;

export const johnDetetiveLook: LookDef = {
  frame: "balanced", scale: 0.9, skin: SKIN, torso: SHIRT, arms: SKIN, legs: PANTS,
  face(ctx, s) {
    ctx.fillStyle = "#e6d0be"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "rgba(80,65,60,.35)";
    ctx.fillRect(s*.18,s*.49,s*.24,s*.05); ctx.fillRect(s*.58,s*.49,s*.24,s*.05);
    ctx.fillStyle = "#141418";
    ctx.fillRect(s*.16,s*.35,s*.24,s*.05); ctx.fillRect(s*.60,s*.35,s*.24,s*.05);
    for (const x of [.31,.69]) {
      ctx.fillStyle="#18181c"; ctx.fillRect(s*(x-.11),s*.41,s*.22,s*.085);
      ctx.fillStyle="#3b82f6"; ctx.fillRect(s*(x-.08),s*.43,s*.16,s*.055);
      ctx.fillStyle="#dbeafe"; ctx.fillRect(s*(x-.03),s*.44,s*.05,s*.035);
      ctx.fillStyle="#0f172a"; ctx.fillRect(s*(x-.015),s*.44,s*.03,s*.055);
    }
    ctx.fillStyle="#bfa28e"; ctx.fillRect(s*.47,s*.54,s*.06,s*.10);
    ctx.fillStyle="#7a5648"; ctx.fillRect(s*.41,s*.72,s*.18,s*.035);
    ctx.fillStyle="rgba(40,32,30,.22)"; ctx.fillRect(s*.20,s*.64,s*.60,s*.32);
    ctx.fillStyle="#121216";
    for(let i=0;i<6;i++) ctx.fillRect(s*(.06+i*.155),0,s*.13,s*(.22+(i%2)*.09));
    ctx.fillRect(0,0,s*.14,s*.66); ctx.fillRect(s*.86,0,s*.14,s*.66);
    ctx.fillStyle="#38bdf8";
    for(const side of [.08,.92]) { ctx.fillRect(s*(side-.03),s*.58,s*.06,s*.12); ctx.fillRect(s*(side-.06),s*.62,s*.12,s*.04); }
  },
  chest(ctx,s) {
    ctx.fillStyle="#d8d4cc"; ctx.fillRect(0,0,s,s);
    ctx.fillStyle="#b8b2a6"; for(let i=0;i<4;i++) ctx.fillRect(s*(.26+i*.12),s*.18,s*.04,s*.78);
    ctx.fillStyle="#e6d0be"; ctx.beginPath(); ctx.moveTo(s*.36,0); ctx.lineTo(s*.5,s*.22); ctx.lineTo(s*.64,0); ctx.fill();
    ctx.fillStyle="#c8c2b6"; ctx.fillRect(s*.26,0,s*.12,s*.18); ctx.fillRect(s*.62,0,s*.12,s*.18);
    ctx.fillStyle="#5c141a"; ctx.fillRect(s*.46,s*.18,s*.08,s*.14); ctx.fillRect(s*.47,s*.30,s*.07,s*.60);
    ctx.fillStyle="#857458"; ctx.fillRect(0,0,s*.24,s); ctx.fillRect(s*.76,0,s*.24,s);
    ctx.fillStyle="#5e503a"; ctx.fillRect(s*.18,0,s*.08,s*.72); ctx.fillRect(s*.74,0,s*.08,s*.72);
    ctx.strokeStyle="#cbd5e1"; ctx.lineWidth=s*.025; ctx.beginPath(); ctx.moveTo(s*.36,s*.04); ctx.lineTo(s*.5,s*.28); ctx.lineTo(s*.64,s*.04); ctx.stroke();
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#e6d0be"; ctx.fillRect(0,0,s,s);
    ctx.strokeStyle="#161824"; ctx.lineCap="round"; ctx.lineWidth=s*.032;
    ctx.beginPath(); ctx.arc(s*.5,s*.48,s*.20,0,Math.PI*2); ctx.stroke();
    for(const rot of [-Math.PI/2,Math.PI/2]) {
      ctx.beginPath(); for(let i=0;i<3;i++){const a=rot+i*Math.PI*2/3,x=s*.5+Math.cos(a)*s*.17,y=s*.48+Math.sin(a)*s*.17;if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);} ctx.closePath(); ctx.stroke();
    }
    for(let i=0;i<4;i++){const y=s*(.10+i*.26);ctx.beginPath();ctx.moveTo(s*.10,y);ctx.lineTo(s*.24,y+s*.05);ctx.moveTo(s*.76,y+s*.05);ctx.lineTo(s*.90,y);ctx.stroke();}
  },
  build(rig) {
    hair(rig,HAIR_BLACK,.34,{curly:true}); belt(rig,LEATHER); boots(rig,0x2e1f14);
    const coatMat=plastic(COAT,{roughness:.9}), darkMat=plastic(COAT_DARK), shirtMat=plastic(SHIRT,{roughness:.88});
    const tieMat=plastic(TIE), pantsMat=plastic(PANTS), leatherMat=plastic(LEATHER);
    const silver=plastic(0xcbd5e1,{metalness:.75,roughness:.3}), blue=glow(0x38bdf8);
    const locks=new THREE.Group(); rig.head.add(locks);
    locks.add(box(.76,.24,.76,plastic(HAIR_BLACK),0,.66,-.02));
    locks.add(box(.72,.20,.72,plastic(HAIR_BLACK),0,.78,-.06));
    for(let i=-2;i<=2;i++) locks.add(box(.14,.24+(i%2)*.08,.14,plastic(HAIR_BLACK),i*.14,.56,.33));
    for(const side of [-1,1]) {
      locks.add(box(.16,.52,.28,plastic(HAIR_BLACK),side*.40,.24,-.10));
      const e=box(.06,.20,.06,blue,side*.38,.14,.08); e.rotation.z=side*.1; rig.head.add(e);
      rig.head.add(box(.14,.05,.05,blue,side*.38,.16,.08));
    }
    locks.add(box(.70,.46,.22,plastic(HAIR_BLACK),0,.28,-.34));
    const ember=plastic(0x6c2410,{emissive:0xff5a16,emissiveIntensity:1.8});
    rig.head.add(box(.045,.045,.26,plastic(0xf5f0e1),.14,.15,.42));
    rig.head.add(box(.05,.05,.04,ember,.14,.15,.56));
    const smokeMat=plastic(0xe5e7eb,{transparent:true,opacity:.24,depthWrite:false}), puffs:THREE.Mesh[]=[];
    for(let i=0;i<3;i++){const p=box(.12,.12,.12,smokeMat);rig.head.add(p);puffs.push(p);}
    rig.body.add(box(.64,.80,.52,shirtMat,0,1.56,0));
    rig.body.add(box(.06,.72,.53,plastic(0xb8b2a6),0,1.56,.01));
    rig.body.add(box(.22,.18,.08,plastic(SKIN),0,1.86,.26));
    rig.body.add(box(.09,.14,.07,tieMat,.03,1.80,.28));
    const tieBody=box(.08,.48,.07,tieMat,.04,1.52,.285); tieBody.rotation.z=-.06; rig.body.add(tieBody);
    rig.body.add(box(.34,.045,.06,silver,0,1.84,.27)); rig.body.add(box(.08,.12,.06,silver,0,1.74,.29)); rig.body.add(box(.06,.06,.07,blue,0,1.74,.30));
    for(const side of [-1,1]) {
      rig.body.add(box(.24,.84,.56,coatMat,side*.38,1.58,0));
      rig.body.add(box(.07,.62,.58,darkMat,side*.27,1.70,.01));
      rig.body.add(box(.06,.06,.06,darkMat,side*.40,1.56,.29));
      rig.body.add(box(.06,.06,.06,darkMat,side*.40,1.40,.29));
    }
    rig.body.add(box(.94,.24,.14,coatMat,0,2.12,-.26));
    for(const side of [-1,1]){const c=box(.20,.24,.52,coatMat,side*.36,2.06,-.04);c.rotation.z=-side*.18;rig.body.add(c);}
    const tails=new THREE.Group(); tails.position.set(0,1.08,-.26); rig.body.add(tails);
    tails.add(box(.94,1.02,.08,coatMat,0,-.50,0));
    for(const side of [-1,1]){tails.add(box(.26,.96,.48,coatMat,side*.36,-.48,.22));tails.add(box(.07,.96,.50,darkMat,side*.23,-.48,.23));}
    rig.body.add(box(1.02,.11,.58,darkMat,0,1.06,0)); rig.body.add(box(.18,.14,.60,silver,0,1.06,.01));
    for(const arm of [rig.armL,rig.armR]){arm.add(box(.54,.32,.54,coatMat,0,-.12,0));arm.add(box(.56,.08,.56,darkMat,0,-.28,0));}
    for(const leg of [rig.legL,rig.legR]){leg.add(box(.50,.66,.50,pantsMat,0,-.30,0));leg.add(box(.52,.42,.56,leatherMat,0,-.80,.02));leg.add(box(.54,.10,.60,plastic(0x2e1f14),0,-.95,.04));leg.add(box(.10,.10,.06,silver,.27,-.78,.12));}
    const handMat=glow(0x3b82f6), handFx:THREE.Mesh[]=[];
    for(const hand of [rig.handL,rig.handR]){const ring=new THREE.Mesh(new THREE.TorusGeometry(.17,.035,5,14),handMat);ring.rotation.x=Math.PI/2;ring.position.y=.02;hand.add(ring);const cube=box(.13,.13,.13,handMat,0,-.06,.2);hand.add(cube);handFx.push(cube);}
    const animals:THREE.Group[]=[];
    const bison=new THREE.Group(); for(const side of [-1,1])bison.add(box(.55,.17,.18,plastic(0xdfd4ba),side*.5,.6,.1)); bison.add(box(.7,.2,.2,plastic(0x604831),0,.48,.35));
    const wolf=new THREE.Group(); for(const side of [-1,1])wolf.add(box(.17,.35,.16,plastic(0x713c20),side*.23,.78,0)); wolf.add(box(.3,.2,.23,plastic(0xa86a3b),0,.2,.37));
    const snake=new THREE.Group(); snake.add(box(.5,.2,.22,plastic(0x27875a),0,.2,.35)); for(const side of [-1,1])snake.add(box(.06,.16,.05,plastic(0xf4f4df),side*.15,.08,.47));
    for(const g of [bison,wolf,snake]){rig.head.add(g);animals.push(g);}
    const wings=new THREE.Group(); for(const side of [-1,1]){const w=box(1.4,.7,.08,plastic(0x141723,{side:THREE.DoubleSide}),side*.85,1.8,-.3);w.rotation.z=side*.25;wings.add(w);} rig.body.add(wings);
    ward(rig,"pane",0x9be7ff,0xd4af37);
    return (f,time,dt)=>{
      const elem=elementOf(f); handMat.emissive.set((ELEMENTS[elem]??ELEMENTS[0]).color); handMat.emissiveIntensity=1.5+Math.sin(time*5)*.4;
      const active=(f.cds[1]??0)>7.4; for(let i=0;i<animals.length;i++){const g=animals[i];if(g)g.visible=active&&i===elem;}
      wings.visible=f.statuses.some(s=>s.kind==="voo"); wings.rotation.x=Math.sin(time*12)*.3;
      for(const m of handFx)m.rotation.set(time*2,time,time*1.5);
      ember.emissiveIntensity=1.8+Math.sin(time*4)*.4;
      for(let i=0;i<puffs.length;i++){const p=puffs[i];if(!p)continue;const t=(time*.45+i/3)%1;p.position.set(.14+Math.sin(t*5+i)*.1,.22+t*.75,.58+t*.15);p.scale.setScalar(.35+t*1.2);}
      locks.rotation.z=Math.sin(time*2.4)*.025; tails.rotation.x=.08+Math.min(.55,f.speedNow*.05)+Math.sin(time*2.2)*.03;
      const shadow=f.statuses.some(s=>s.kind==="sombra"); void dt; if(shadow) wings.rotation.z=Math.sin(time*3)*.04;
    };
  },
};
