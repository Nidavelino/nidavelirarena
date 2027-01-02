import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, costume, glow, ward } from "./helpers";

const SKIN = 0xf4dcc8;
const PINK = 0xff7b80;
const PINK_DARK = 0xd94f57;
const ORANGE = 0xff6600;
const YELLOW = 0xffcc00;
const RED = 0xff2200;
const SCARF = 0xf1f5f9;
const DARK = 0x1a181c;

/** Yukio — Dragon Slayer: inspirado em Natsu Dragneel, com cachecol, chamas e asas dracônicas. */
export const yukioDragonSlayerLook: LookDef = {
  frame: "strong",
  scale: 0.95,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: DARK,
  face(ctx, s) {
    ctx.fillStyle = "#f4dcc8"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#7a252b";
    ctx.fillRect(s*.15,s*.34,s*.25,s*.045); ctx.fillRect(s*.60,s*.34,s*.25,s*.045);
    for (const x of [.31,.69]) {
      ctx.fillStyle="#1a1212"; ctx.fillRect(s*(x-.11),s*.41,s*.22,s*.085);
      ctx.fillStyle="#f59e0b"; ctx.fillRect(s*(x-.07),s*.43,s*.14,s*.05);
      ctx.fillStyle="#fef3c7"; ctx.fillRect(s*(x-.03),s*.44,s*.05,s*.03);
      ctx.fillStyle="#1a1212"; ctx.fillRect(s*(x-.015),s*.43,s*.03,s*.055);
    }
    ctx.fillStyle="#cf9f82"; ctx.fillRect(s*.47,s*.54,s*.06,s*.09);
    ctx.strokeStyle="#6b3e2e"; ctx.lineWidth=s*.035; ctx.beginPath();
    ctx.moveTo(s*.38,s*.73); ctx.quadraticCurveTo(s*.5,s*.77,s*.64,s*.70); ctx.stroke();
    ctx.fillStyle="#ff7b80";
    for(let i=0;i<7;i++) ctx.fillRect(s*(.04+i*.135),0,s*.125,s*(.22+(i%2)*.08));
    ctx.fillStyle="#d94f57"; ctx.fillRect(0,0,s*.13,s*.62); ctx.fillRect(s*.87,0,s*.13,s*.62);
  },
  chest(ctx,s) {
    ctx.fillStyle="#f4dcc8"; ctx.fillRect(0,0,s,s);
    ctx.strokeStyle="#cf9d7e"; ctx.lineWidth=s*.028; ctx.beginPath();
    ctx.moveTo(s*.16,s*.38); ctx.quadraticCurveTo(s*.32,s*.47,s*.5,s*.38);
    ctx.quadraticCurveTo(s*.68,s*.47,s*.84,s*.38); ctx.moveTo(s*.5,s*.38); ctx.lineTo(s*.5,s*.92);
    for(const y of [.56,.70,.84]) {ctx.moveTo(s*.30,s*y);ctx.lineTo(s*.70,s*y);} ctx.stroke();
    ctx.fillStyle="#18161c";ctx.fillRect(0,0,s*.22,s);ctx.fillRect(s*.78,0,s*.22,s);
    ctx.fillStyle="#eab308";ctx.fillRect(s*.20,0,s*.025,s);ctx.fillRect(s*.775,0,s*.025,s);
    ctx.fillStyle="#f1f5f9";ctx.fillRect(s*.20,0,s*.60,s*.22);
    ctx.strokeStyle="#cbd5e1";ctx.lineWidth=s*.022;
    for(let i=0;i<4;i++){ctx.beginPath();ctx.moveTo(s*.22,s*(.04+i*.045));ctx.lineTo(s*.78,s*(.04+i*.045));ctx.stroke();}
    ctx.fillStyle="#dc2626";ctx.fillRect(s*.68,s*.26,s*.10,s*.04);ctx.fillRect(s*.71,s*.24,s*.04,s*.12);
    ctx.strokeStyle="#ea580c";ctx.lineWidth=s*.025;
    for(const side of [-1,1]) for(let i=0;i<2;i++){const x=s*(.5+side*(.24+i*.04)),y=s*(.52+i*.14);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+side*s*.04,y+s*.08);ctx.stroke();}
  },
  sleeve(ctx,s) {
    ctx.fillStyle="#f4dcc8";ctx.fillRect(0,0,s,s);ctx.fillStyle="#f1f5f9";ctx.fillRect(0,s*.52,s,s*.38);
    ctx.fillStyle="#cbd5e1";for(let i=0;i<3;i++)ctx.fillRect(0,s*(.58+i*.09),s,s*.025);
    ctx.strokeStyle="#ea580c";ctx.lineWidth=s*.04;ctx.beginPath();ctx.moveTo(s*.15,s*.12);ctx.lineTo(s*.5,s*.26);ctx.lineTo(s*.85,s*.16);ctx.stroke();
  },
  build(rig) {
    costume(rig,"yukio_natsu",SKIN,0x1f2937); belt(rig,0x18181b);
    const skin=plastic(SKIN), hair=plastic(PINK,{roughness:.82}), hairDark=plastic(PINK_DARK);
    const scarf=plastic(SCARF,{roughness:.9}), shadow=plastic(0xcbd5e1);
    const vest=plastic(0x18161c), gold=plastic(0xeab308,{metalness:.72,roughness:.28});
    const wrap=plastic(SCARF), red=glow(0xdc2626);
    const fire=glow(ORANGE), fireYellow=glow(YELLOW), fireRed=glow(RED);
    const vein=new THREE.MeshStandardMaterial({color:0xffaa00,emissive:ORANGE,emissiveIntensity:1.8});
    const core=new THREE.MeshStandardMaterial({color:0xffffff,emissive:YELLOW,emissiveIntensity:2.4});
    const locks=new THREE.Group();rig.head.add(locks);
    locks.add(box(.78,.22,.78,hair,0,.66,-.02),box(.72,.46,.2,hairDark,0,.38,-.32));
    for(let i=-2;i<=2;i++){const p=box(.15,.26,.17,i%2===0?hair:hairDark,i*.14,.82,.02);p.rotation.z=-i*.2;p.rotation.x=-.15;locks.add(p);}
    for(const [x,len] of [[-.24,.22],[-.08,.26],[.10,.24],[.25,.20]] as const)locks.add(box(.12,len,.10,hair,x,.58-len*.3,.34));
    for(const side of [-1,1])locks.add(box(.10,.34,.16,hairDark,side*.38,.30,.06));

    rig.body.add(box(.88,.24,.68,scarf,0,2.04,.03),box(.92,.08,.70,shadow,0,1.96,.03),box(.90,.06,.69,scarf,0,2.10,.03));
    rig.body.add(box(.22,.54,.08,scarf,-.28,1.70,-.28),box(.24,.07,.09,shadow,-.28,1.60,-.29),box(.24,.07,.09,shadow,-.28,1.78,-.29));
    rig.body.add(box(.16,.34,.07,scarf,.24,1.80,.29),box(.17,.05,.08,shadow,.24,1.72,.30));
    for(const side of [-1,1])rig.body.add(box(.20,.74,.54,vest,side*.36,1.48,0),box(.04,.72,.56,gold,side*.26,1.48,.01));
    rig.body.add(box(.12,.04,.06,red,.30,1.72,.28),box(.04,.12,.06,red,.30,1.68,.28),box(.06,.04,.06,red,.34,1.68,.28));
    for(const side of [-1,1])for(let i=0;i<2;i++){const m=box(.04,.16,.04,i===0?vein:core,side*(.22+i*.04),1.40-i*.14,.28);m.rotation.z=side*.45;rig.body.add(m);}

    const horns=new THREE.Group();rig.head.add(horns);
    for(const side of [-1,1]){const b=box(.14,.22,.14,fireRed,side*.22,.74,.04);b.rotation.z=-side*.25;const tip=new THREE.Mesh(new THREE.ConeGeometry(.075,.32,4),fireYellow);tip.position.set(side*.28,.96,0);tip.rotation.z=-side*.32;horns.add(b,tip);} horns.visible=false;
    for(const arm of [rig.armL,rig.armR])arm.add(box(.52,.26,.52,wrap,0,-.54,0),box(.53,.05,.53,shadow,0,-.46,0),box(.53,.05,.53,shadow,0,-.62,0));
    rig.body.add(box(.98,.16,.58,plastic(DARK),0,1.06,0),box(.10,.20,.06,scarf,-.14,1,.3),box(.10,.20,.06,scarf,.14,1,.3));
    for(const leg of [rig.legL,rig.legR])leg.add(box(.52,.68,.54,plastic(DARK),0,-.42,0),box(.48,.28,.50,wrap,0,-.82,.01),box(.49,.04,.51,shadow,0,-.74,.01),box(.49,.04,.51,shadow,0,-.88,.01),box(.42,.12,.50,skin,0,-1,.06));

    const flames:THREE.Mesh[]=[];
    for(const hand of [rig.handL,rig.handR])for(const [r,h,mat] of [[.17,.44,fireRed],[.13,.38,fire],[.075,.28,fireYellow]] as const){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,5),mat);m.position.set(0,-.23,.04);m.rotation.x=Math.PI;hand.add(m);flames.push(m);}
    const wings=new THREE.Group();wings.position.set(0,1.78,-.32);rig.body.add(wings);
    const bone=plastic(0x3a1208), redWing=new THREE.MeshStandardMaterial({color:0xff3300,emissive:RED,emissiveIntensity:1.8,side:THREE.DoubleSide,transparent:true,opacity:.88});
    const orangeWing=new THREE.MeshStandardMaterial({color:0xff7700,emissive:ORANGE,emissiveIntensity:2.2,side:THREE.DoubleSide,transparent:true,opacity:.9});
    const coreWing=new THREE.MeshStandardMaterial({color:0xffe066,emissive:YELLOW,emissiveIntensity:2.8,side:THREE.DoubleSide,transparent:true,opacity:.95});
    const wingSides:THREE.Group[]=[];
    for(const side of [-1,1]){const w=new THREE.Group();w.position.x=side*.18;wings.add(w);wingSides.push(w);
      const main=box(.90,.11,.11,bone,side*.46,.34,-.06);main.rotation.z=side*.42;w.add(main);
      for(let i=0;i<3;i++){const x=side*(.40-i*.08),y=.06-i*.28,rot=side*(.32-i*.25);
        const finger=box(.82-i*.16,.08,.09,bone,side*(.44-i*.08),.24-i*.28,-.04);finger.rotation.z=side*(.38-i*.28);w.add(finger);
        for(const [ww,hh,mat] of [[.72-i*.14,.32,redWing],[.58-i*.11,.24,orangeWing],[.40-i*.08,.15,coreWing]] as const){const membrane=box(ww,hh,.045,mat,x,y,-.02);membrane.rotation.z=rot;w.add(membrane);}
        const tip=new THREE.Mesh(new THREE.ConeGeometry(.055,.22,4),fireYellow);tip.position.set(side*(.68-i*.14),-.14-i*.28,-.02);tip.rotation.z=Math.PI;w.add(tip);
      }
    } wings.visible=false;
    const particles:THREE.Mesh[]=[];const particleGroup=new THREE.Group();rig.root.add(particleGroup);
    const particleMats=[new THREE.MeshStandardMaterial({color:0xff6600,emissive:0xff3300,emissiveIntensity:2.6}),new THREE.MeshStandardMaterial({color:0xffe066,emissive:0xffaa00,emissiveIntensity:3.2}),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffdd88,emissiveIntensity:4})];
    for(let i=0;i<48;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(.09,.09,.09),particleMats[i%3]);particleGroup.add(m);particles.push(m);}
    const auraMat=new THREE.MeshBasicMaterial({color:0xff7700,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const aura=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,1),auraMat);aura.position.set(0,1.2,0);rig.root.add(aura);
    ward(rig,"pane",ORANGE,YELLOW);
    const mats=[...new Set([...rig.skinMats,skin])];const base=mats.map(m=>m.color.clone());let dark=0;
    return(f,time,dt)=>{
      const ultimate=f.statuses.some(s=>s.kind==="excalibur"),weak=f.statuses.some(s=>s.kind==="exausto"),fly=f.statuses.some(s=>s.kind==="prancha");
      dark+=( (ultimate?1:0)-dark)*(1-Math.exp(-8*dt));
      mats.forEach((m,i)=>{const color=base[i]; if(color)m.color.copy(color).lerp(new THREE.Color(0x2a0804),dark*.45).lerp(new THREE.Color(0xffaa44),dark*.25);});
      const pulse=Math.sin(time*9)*.35,boost=weak?.3:1;
      vein.emissiveIntensity=(weak?.2:1.8+dark*4+pulse)*boost;core.emissiveIntensity=(weak?.2:2.4+dark*4.8+pulse)*boost;
      fire.emissiveIntensity=(weak?.25:1.6+dark*3.6+pulse*.7)*boost;fireYellow.emissiveIntensity=(weak?.25:1.9+dark*4+pulse)*boost;fireRed.emissiveIntensity=(weak?.25:1.5+dark*3.2+pulse*.6)*boost;
      horns.visible=dark>.25;if(horns.visible)horns.scale.setScalar(Math.min(1,(dark-.2)*1.5));
      wings.visible=fly||dark>.35;
      if(wings.visible){const flap=fly?Math.sin(time*16)*.35:Math.sin(time*8)*.16;wings.scale.setScalar(Math.min(1.6,fly?1.25+dark*.45:.85+dark*.65));wingSides.forEach((w,i)=>w.rotation.y=(i===0?-1:1)*(.18+flap));redWing.emissiveIntensity=1.6+dark*3+pulse;orangeWing.emissiveIntensity=2+dark*3.5+pulse;coreWing.emissiveIntensity=2.6+dark*4.2+pulse;}
      flames.forEach((m,i)=>m.scale.set(1+dark*.45,.85+Math.sin(time*(i%3===2?22:16)+i)*.25+dark*.9,1+dark*.45));
      particleGroup.visible=!weak||dark>.1;
      particles.forEach((m,i)=>{m.visible=i<(weak?4:Math.floor(48*(.3+dark*.7+(fly?.25:0))));if(!m.visible)return;const a=i/48*Math.PI*2+time*(2.2+dark*4.5)+i*1.17,r=.45+(i%5)*.15;m.position.set(Math.cos(a)*r,.25+((time*(.75+(i%4)*.22)+i*1.17)%1)*(1.9+dark*1.3),Math.sin(a)*r);m.rotation.set(time*6+i,a,time*4);});
      auraMat.opacity=weak?0:Math.max(0,dark-.1)*.55*(.8+Math.sin(time*14)*.2);aura.scale.setScalar(.6+dark*1.4+Math.sin(time*10)*.08*dark);aura.rotation.y=time*.8;
      locks.rotation.z=Math.sin(time*2.4)*.025;
    };
  },
};
