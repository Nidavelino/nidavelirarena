import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { glow } from "./helpers";

/** Lucy — mulher adulta, loira, com roupa preta de academia. */
export const lucyLook: LookDef = {
  scale: 0.99, frame: "slender", skin: 0xf2cbb0, torso: 0xf2cbb0, arms: 0xf2cbb0, legs: 0x141418,
  face(ctx, s) {
    const r = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    for (const [x, out] of [[0.18, -1], [0.62, 1]] as const) {
      r("#c29a55", x + 0.02, 0.32, 0.17, 0.025); // sobrancelha fina
      r("#3a2620", x, 0.4, 0.2, 0.035); // cílios
      r("#3a2620", out < 0 ? x - 0.035 : x + 0.2, 0.37, 0.035, 0.045);
      r("#ffffff", x + 0.015, 0.435, 0.17, 0.125);
      r("#2f7fe0", x + 0.05, 0.435, 0.11, 0.125);
      r("#163f7a", x + 0.08, 0.46, 0.05, 0.07);
      r("#ffffff", x + 0.06, 0.445, 0.035, 0.035);
      r("#f0a296", x + (out < 0 ? -0.02 : 0.1), 0.62, 0.12, 0.04); // blush
    }
    r("#dba58c", 0.48, 0.615, 0.04, 0.03); // nariz pequeno
    r("#c75362", 0.41, 0.73, 0.18, 0.035);
    r("#e07b86", 0.43, 0.765, 0.14, 0.035);
  },
  build(rig) {
    const skin = plastic(0xf2cbb0), black = plastic(0x141418), band = plastic(0x2c2c34);
    const grey = plastic(0x6d717c), white = plastic(0xecedf0);
    const gold = plastic(0xecc86e), goldDark = plastic(0xc99d46), goldLight = plastic(0xf9e096);
    const crystal = plastic(0x6fd6ff, { emissive: 0x1a78b0, metalness: 0.4 });
    const add = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0) => {
      const b = box(w, h, d, m, x, y, z);
      p.add(b);
      return b;
    };
    const group = (p: THREE.Object3D, x: number, y: number, z: number) => {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      p.add(g);
      return g;
    };
    rig.body.children.forEach((c) => { if (c instanceof THREE.Mesh) c.visible = false; });

    // ---------- corpo esguio ----------
    add(rig.body, 0.15, 0.19, 0.15, skin, 0, 2.4);
    add(rig.body, 0.62, 0.18, 0.31, skin, 0, 2.25); // ombros
    add(rig.body, 0.5, 0.3, 0.29, skin, 0, 2.02);
    add(rig.body, 0.36, 0.3, 0.24, skin, 0, 1.68); // cintura
    add(rig.body, 0.46, 0.16, 0.28, skin, 0, 1.47);

    // ---------- top esportivo ----------
    add(rig.body, 0.53, 0.25, 0.32, black, 0, 2.02);
    for (const s of [-1, 1]) {
      add(rig.body, 0.25, 0.23, 0.14, black, s * 0.125, 2.04, 0.2).rotation.x = -0.1;
      add(rig.body, 0.075, 0.24, 0.335, black, s * 0.18, 2.24, 0); // alças
    }
    add(rig.body, 0.54, 0.065, 0.34, band, 0, 1.87);
    add(rig.body, 0.12, 0.025, 0.01, white, 0, 1.87, 0.175);

    // ---------- legging de cintura alta ----------
    add(rig.body, 0.49, 0.09, 0.3, band, 0, 1.42);
    add(rig.body, 0.54, 0.16, 0.33, black, 0, 1.31);
    add(rig.body, 0.58, 0.16, 0.35, black, 0, 1.18);
    const legs = [rig.legL, rig.legR];
    for (const leg of legs) {
      const s = Math.sign(leg.position.x) || 1;
      add(leg, 0.36, 0.5, 0.38, black, 0, -0.24);
      add(leg, 0.015, 0.8, 0.07, grey, s * 0.183, -0.45); // listra lateral
      add(leg, 0.37, 0.14, 0.4, white, 0, -0.93); // meia
      add(leg, 0.39, 0.13, 0.5, black, 0, -1.03, 0.06); // tênis
      add(leg, 0.41, 0.045, 0.52, white, 0, -1.098, 0.06);
      add(leg, 0.15, 0.02, 0.14, grey, 0, -0.955, 0.24);
      for(let i=0;i<3;i++)add(leg,.18,.025,.035,white,0,-.955,.15+i*.055);
      add(leg,.025,.38,.045,band,-s*.18,-.26,.06);
    }

    // ---------- munhequeiras e relógio ----------
    for (const hand of [rig.handR, rig.handL]) {
      const arm = hand.parent!;
      const len = Math.abs(hand.position.y) || 0.95;
      add(arm, 0.34, 0.11, 0.34, black, 0, -len * 0.86);
      if (hand === rig.handL) add(arm, 0.14, 0.09, 0.02, grey, 0, -len * 0.86, 0.18);
    }

    // ---------- cabelo loiro: franja e rabo de cavalo ----------
    add(rig.head, 0.56, 0.12, 0.54, gold, 0, 0.56, -0.02);
    add(rig.head, 0.54, 0.44, 0.1, goldDark, 0, 0.34, -0.28);
    add(rig.head, 0.3, 0.12, 0.06, gold, -0.11, 0.53, 0.265).rotation.z = 0.24;
    add(rig.head, 0.24, 0.1, 0.06, goldLight, 0.15, 0.545, 0.268).rotation.z = -0.28;
    for (const s of [-1, 1]) {
      add(rig.head, 0.07, 0.34, 0.34, gold, s * 0.285, 0.4, -0.09);
      add(rig.head, 0.065, 0.52, 0.065, goldLight, s * 0.29, 0.22, 0.22).rotation.z = s * 0.06;
      add(rig.head, 0.06, 0.09, 0.06, crystal, s * 0.33, 0.13, 0.03).rotation.z = Math.PI / 12;
    }
    add(rig.head, 0.21, 0.13, 0.13, black, 0, 0.56, -0.34); // elástico
    const tail = group(rig.head, 0, 0.56, -0.39);
    const parts: [number, number, number, number, THREE.Material][] = [
      // largura, altura, y, z, cor
      [0.26, 0.24, -0.03, -0.08, gold], [0.3, 0.28, -0.24, -0.15, goldLight], [0.26, 0.28, -0.48, -0.16, gold],
      [0.2, 0.24, -0.71, -0.13, goldDark], [0.12, 0.18, -0.89, -0.1, goldLight],
    ];
    const joints:THREE.Group[]=[];
    let parent=tail, prevY=0,prevZ=0;
    for (const [w,h,y,z,m] of parts){
      const joint=group(parent,0,y-prevY,z-prevZ);
      add(joint,w,h,.17,m);
      add(joint,w*.18,h*.88,.025,goldLight,-w*.24,0,.09);
      joints.push(joint);parent=joint;prevY=y;prevZ=z;
    }
    const fringe:THREE.Mesh[]=[];
    for(const side of [-1,1]){
      const lock=add(rig.head,.045,.31,.07,goldLight,side*.285,.31,.25);
      fringe.push(lock);
      add(rig.body,.025,.22,.025,grey,side*.245,2.02,.16);
    }
    const energy=glow(0x7dd3fc);
    const handFX:THREE.Group[]=[];
    for(const hand of [rig.handL,rig.handR]){
      const fx=group(hand,0,-.04,.06);handFX.push(fx);
      for(let i=0;i<2;i++){
        const ring=new THREE.Mesh(new THREE.TorusGeometry(.19+i*.045,.018,6,28,Math.PI*1.6),energy);
        ring.rotation.x=Math.PI/2+i*.6;fx.add(ring);
      }
      fx.visible=false;
    }
    const aura=group(rig.root,0,0,0);
    const mats=ELEMENTS.map(e=>glow(e.color));
    const motes:THREE.Mesh[]=[];
    for(let i=0;i<16;i++){
      const mote=new THREE.Mesh(new THREE.OctahedronGeometry(.075+(i%3)*.025),mats[i%4]!);
      aura.add(mote);motes.push(mote);
    }
    const wings=group(rig.body,0,1.85,-.24);
    const wingMat=new THREE.MeshBasicMaterial({color:0xffe76a,transparent:true,opacity:.7,depthWrite:false});
    const wingSides:THREE.Group[]=[];
    for(const side of [-1,1]){
      const wing=group(wings,side*.24,0,0);wingSides.push(wing);
      for(let i=0;i<6;i++){
        const feather=add(wing,.13,.8-i*.07,.045,wingMat,side*(.15+i*.16),-.13-i*.035,0);
        feather.rotation.z=side*(.65+i*.12);
      }
    }
    const spirits=ELEMENTS.map((_e,i)=>{
      const g=group(rig.root,0,0,0);
      const m=mats[i]!;
      if(i===0){
        for(const side of [-1,1]){const horn=new THREE.Mesh(new THREE.ConeGeometry(.12,.48,4),m);horn.position.set(side*.32,.16,0);horn.rotation.z=-side*.65;g.add(horn);}
        add(g,.48,.28,.35,m);
      }else if(i===1){
        add(g,.38,.3,.35,m);add(g,.24,.16,.28,m,0,-.05,.24);
        for(const side of [-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(.11,.32,4),m);ear.position.set(side*.15,.25,0);g.add(ear);}
      }else if(i===2){
        for(let j=0;j<7;j++)add(g,.15,.15,.18,m,Math.sin(j*.8)*.15,Math.sin(j*.6)*.12,-j*.15);
        add(g,.26,.19,.24,m,0,.04,.12);
      }else{
        add(g,.24,.25,.32,m);
        for(const side of [-1,1]){const w=add(g,.55,.07,.22,m,side*.33,.04,0);w.rotation.z=side*.25;}
      }
      g.visible=false;return g;
    });
    aura.visible=false;wings.visible=false;

    return (f, time) => {
      rig.root.visible = !f.dead;
      const run = Math.min(1, f.speedNow / 5);
      tail.rotation.x = 0.05 + run * 0.6 + Math.sin(time * 2.5) * 0.04;
      tail.rotation.z = Math.sin(time * (2 + run * 7)) * (0.04 + run * 0.18);
      const elem=elementOf(f), color=(ELEMENTS[elem]??ELEMENTS[0]).color;
      const ult=f.anim.name==="ult", casting=["throw","cast","slash","slash2","spin","dash","ult"].includes(f.anim.name);
      const flying=f.statuses.some(s=>s.kind==="voo");
      joints.forEach((j,i)=>{j.rotation.x=Math.sin(time*5-i*.65)*(.035+run*.08);j.rotation.z=Math.sin(time*(3+run*5)-i*.7)*(.035+run*.09);});
      fringe.forEach((m,i)=>{m.rotation.z=(i===0?-1:1)*(.06+run*.12)+Math.sin(time*4+i)*.035;});
      energy.color.set(color);energy.emissive.set(color);energy.emissiveIntensity=ult?3:1.5;
      handFX.forEach((g,i)=>{g.visible=!f.dead && casting;g.rotation.y=time*(i===0?5:-5);});
      aura.visible=!f.dead && casting;
      motes.forEach((m,i)=>{m.material=mats[ult?i%4:elem]??mats[0]!;const a=time*(ult?5:2.4)+i*Math.PI/8;const radius=ult?1.3:.75; m.position.set(Math.cos(a)*radius,.55+(i%4)*.42+Math.sin(a)*.16,Math.sin(a)*radius);m.rotation.set(time*3,i,time);});
      wings.visible=!f.dead && flying;
      wingSides.forEach((g,i)=>{g.rotation.y=(i===0?-1:1)*Math.sin(time*12)*.65;});
      spirits.forEach((g,i)=>{g.visible=!f.dead && i===elem && ((f.cds[1]??0)>7.4 || (i===3 && flying));g.position.set(Math.cos(time*3)*.65,2.9+Math.sin(time*5)*.12,Math.sin(time*3)*.65);g.rotation.y=-time*3;});
    };
  },
};
