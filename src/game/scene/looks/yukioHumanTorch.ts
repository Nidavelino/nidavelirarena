import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, costume, glow, ward } from "./helpers";

const SKIN = 0xf4dcc8;
const ORANGE = 0xff6600;
const YELLOW = 0xffcc00;
const RED = 0xff2200;

export const yukioHumanTorchLook: LookDef = {
  frame: "strong",
  scale: 0.95,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: 0x1a181c,
  face(ctx, s) {
    ctx.fillStyle = "#f4dcc8";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#5a2208";
    ctx.fillRect(s * .16, s * .34, s * .24, s * .045);
    ctx.fillRect(s * .6, s * .34, s * .24, s * .045);
    for (const x of [.31, .69]) {
      ctx.fillStyle = "#2a0c04"; ctx.fillRect(s * (x - .11), s * .41, s * .22, s * .09);
      ctx.fillStyle = "#ff7700"; ctx.fillRect(s * (x - .08), s * .43, s * .16, s * .06);
      ctx.fillStyle = "#fff3b0"; ctx.fillRect(s * (x - .03), s * .44, s * .06, s * .04);
    }
    ctx.fillStyle = "#fff0a6";
    for (let i = 0; i < 6; i++) ctx.fillRect(s * (.08 + i * .15), 0, s * .13, s * (.22 + (i % 2) * .08));
    ctx.fillStyle = "#ff9900"; ctx.fillRect(0, 0, s * .14, s * .5); ctx.fillRect(s * .86, 0, s * .14, s * .5);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#f4dcc8"; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#ff6600"; ctx.lineWidth = s * .045; ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      const cx = s * (.5 + side * .21);
      ctx.beginPath(); ctx.arc(cx, s * .25, s * .11, .3, Math.PI * 1.7); ctx.stroke();
    }
    ctx.fillStyle = "#ffcc00";
    ctx.fillRect(s * .44, s * .4, s * .06, s * .22);
    ctx.fillRect(s * .5, s * .4, s * .05, s * .14);
    ctx.fillRect(s * .44, s * .48, s * .14, s * .05);
    ctx.fillRect(s * .56, s * .4, s * .05, s * .22);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#f4dcc8"; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#ff6600"; ctx.lineWidth = s * .045; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const y = s * (.18 + i * .22);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s * .35, y + s * .06);
      ctx.lineTo(s * .65, y - s * .04); ctx.lineTo(s, y + s * .05); ctx.stroke();
    }
  },
  build(rig) {
    costume(rig, "yukio_tocha", SKIN, 0x1f2937);
    belt(rig, 0x18181b);
    const skin = plastic(SKIN);
    const goldHair = plastic(0xffe680);
    const orangeHair = plastic(0xff7700);
    const black = plastic(0x18171c);
    const fire = glow(ORANGE);
    const yellow = glow(YELLOW);
    const red = glow(RED);
    const tattoo = new THREE.MeshStandardMaterial({ color: ORANGE, emissive: ORANGE, emissiveIntensity: 2, roughness: .2 });
    const core = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: YELLOW, emissiveIntensity: 2.5, roughness: .1 });

    const hair = new THREE.Group(); rig.head.add(hair);
    hair.add(box(.8,.24,.8,goldHair,0,.66,-.02), box(.76,.48,.2,orangeHair,0,.36,-.34));
    for (let i=-2;i<=2;i++) { const p=box(.16,.26,.18,i%2===0?goldHair:orangeHair,i*.14,.8,.02); p.rotation.z=-i*.18; hair.add(p); }
    for (const side of [-1,1]) {
      hair.add(box(.15,.86,.28,goldHair,side*.42,.16,-.1));
      const horn = new THREE.Group(); horn.position.set(side*.2,.68,.12); rig.head.add(horn);
      horn.add(box(.16,.26,.16,red,0,.12,0), box(.11,.22,.11,fire,0,.16,0));
      const tip = new THREE.Mesh(new THREE.ConeGeometry(.075,.28,4),yellow); tip.position.y=.36; horn.add(tip);
    }

    for (const side of [-1,1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.14,.03,5,12,Math.PI*1.5),tattoo);
      ring.position.set(side*.22,1.76,.3); rig.body.add(ring);
      for(let i=0;i<3;i++) { const mark=box(.06,.22,.04,i===1?core:tattoo,side*(.3-i*.04),1.44-i*.16,.29); mark.rotation.z=side*.45; rig.body.add(mark); }
    }
    for(const x of [-.22,-.08,.08,.22]) rig.body.add(box(.05,.7,.04,tattoo,x,1.65,-.28));
    const emblem=glow(YELLOW);
    rig.body.add(box(.05,.22,.06,emblem,-.09,1.56,.29),box(.05,.14,.06,emblem,-.02,1.56,.29),box(.14,.05,.06,emblem,-.02,1.60,.29),box(.05,.22,.06,emblem,.07,1.56,.29));

    for(const arm of [rig.armL,rig.armR]) {
      arm.add(box(.52,.32,.52,black,0,-.58,0),box(.54,.06,.54,plastic(0x2a2224),0,-.48,0),box(.54,.06,.54,plastic(0x2a2224),0,-.68,0),box(.54,.05,.54,tattoo,0,-.4,0));
    }
    rig.body.add(box(.98,.16,.58,black,0,1.06,0),box(.1,.22,.06,plastic(0xffd966),-.14,1, .3),box(.1,.22,.06,plastic(0xffd966),.14,1,.3),box(.14,.46,.06,black,0,.82,.3));
    for(const leg of [rig.legL,rig.legR]) {
      leg.add(box(.52,.74,.54,black,0,-.46,0),box(.46,.14,.48,plastic(0x121116),0,-.86,0),box(.4,.14,.5,skin,0,-1,.06));
      for(let t=-1;t<=1;t++) leg.add(box(.1,.1,.14,skin,t*.13,-1,.33));
    }

    const handFlames: THREE.Mesh[]=[];
    for(const hand of [rig.handL,rig.handR]) {
      const a=new THREE.Mesh(new THREE.ConeGeometry(.17,.46,5),red);
      const b=new THREE.Mesh(new THREE.ConeGeometry(.13,.4,5),fire);
      const c=new THREE.Mesh(new THREE.ConeGeometry(.075,.3,5),yellow);
      for(const [m,y] of [[a,-.24],[b,-.23],[c,-.22]] as const) { m.position.set(0,y,.04); m.rotation.x=Math.PI; hand.add(m); handFlames.push(m); }
    }

    // Propulsão substitui visualmente a prancha enquanto o status de voo estiver ativo.
    const propulsion=new THREE.Group(); rig.root.add(propulsion);
    const jets: THREE.Mesh[]=[];
    for(const side of [-1,1]) {
      const jet=new THREE.Group(); jet.position.set(side*.22,.18,-.02); jet.rotation.x=.28; propulsion.add(jet);
      for(const [radius,height,mat] of [[.19,1.15,red],[.14,.98,fire],[.08,.75,yellow]] as const) {
        const cone=new THREE.Mesh(new THREE.ConeGeometry(radius,height,5),mat); cone.rotation.x=Math.PI; cone.position.y=-height*.48; jet.add(cone); jets.push(cone);
      }
    }
    propulsion.visible=false;
    const embers: THREE.Mesh[]=[];
    for(let i=0;i<32;i++) {
      const m=new THREE.Mesh(new THREE.BoxGeometry(.09,.09,.09),i%2?core:tattoo);
      rig.root.add(m); embers.push(m);
    }
    const auraMat=new THREE.MeshBasicMaterial({color:ORANGE,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const aura=new THREE.Mesh(new THREE.IcosahedronGeometry(1.15,1),auraMat); aura.position.set(0,1.2,0); rig.root.add(aura);
    ward(rig,"pane",ORANGE,YELLOW);

    const materials=[...new Set([...(rig.skinMats as THREE.MeshStandardMaterial[]), skin, tattoo, core])];
    const base=materials.map(m=>m.color.clone());
    let dark=0;
    return (f,time,dt)=>{
      const ult=f.statuses.some(s=>s.kind==="excalibur");
      const weak=f.statuses.some(s=>s.kind==="exausto");
      dark+=( (ult?1:0)-dark)*(1-Math.exp(-8*dt));
      materials.forEach((m,i)=>m.color.copy(base[i]).lerp(new THREE.Color(0x2a0804),dark*.72).lerp(new THREE.Color(0xffaa44),dark*.35));
      tattoo.emissiveIntensity=weak?.25:1.8+dark*4.2+Math.sin(time*9)*.35;
      core.emissiveIntensity=weak?.25:2.4+dark*5+Math.sin(time*9)*.35;
      const fly=f.statuses.some(s=>s.kind==="prancha");
      propulsion.visible=fly||dark>.75;
      propulsion.position.y=-.05+Math.sin(time*14)*.03;
      propulsion.rotation.z=Math.sin(time*4)*.06;
      jets.forEach((j,i)=>j.scale.y=(fly?1:.5)+Math.sin(time*28+i)*.2+dark*.4);
      handFlames.forEach((m,i)=>m.scale.set(1+dark*.4,.85+Math.sin(time*18+i)*.25+dark*.9,1+dark*.4));
      embers.forEach((m,i)=>{
        m.visible=!weak||i<4;
        const a=i*.72+time*(2+dark*4);
        const rise=(time*(.7+(i%4)*.2)+i*.31)%2.4;
        m.position.set(Math.cos(a)*(.5+(i%5)*.12),.2+rise,Math.sin(a)*(.5+(i%5)*.12));
        m.scale.setScalar(.5+dark);
      });
      auraMat.opacity=weak?0:Math.max(0,dark-.1)*.55*(.8+Math.sin(time*14)*.2);
      aura.scale.setScalar(.6+dark*1.4);
      aura.rotation.y=time*.8;
      hair.rotation.z=Math.sin(time*2.4)*.025;
    };
  },
};
