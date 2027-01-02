import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { glow } from "./helpers";

const SKIN_BLUE = 0x5c6d87; // Pele azul-ardósia
const PLUM = 0x3b2040; // Roxo-ameixa do colete e braceletes
const GOLD = 0xeab308; // Dourado dos bordados
const HAIR_PURPLE = 0x3b1c4a; // Cabelo roxo escuro
const PANTS = 0x2d1f2b; // Calça marrom-arroxeada

export const glandoLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: SKIN_BLUE,
  torso: SKIN_BLUE, // Tronco nu com colete curto por cima
  arms: SKIN_BLUE, // Braços azuis com braceletes
  legs: PANTS,

  face(ctx, s) {
    ctx.fillStyle = "#5c6d87";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas escuras e expressão confiante/irônica
    ctx.fillStyle = "#1f172a";
    ctx.fillRect(s * 0.16, s * 0.34, s * 0.24, s * 0.05);
    ctx.fillRect(s * 0.6, s * 0.34, s * 0.24, s * 0.05);

    // Olhos laranja/dourados brilhantes
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#1c1208";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.1);
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.07);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.06, s * 0.04);
      ctx.fillStyle = "#1c1208";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e sorriso leve confiante
    ctx.fillStyle = "#46556e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.strokeStyle = "#2b2338";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.38, s * 0.72);
    ctx.quadraticCurveTo(s * 0.5, s * 0.76, s * 0.62, s * 0.7);
    ctx.stroke();

    // Cabelo roxo cacheado emoldurando o rosto
    ctx.fillStyle = "#3b1c4a";
    ctx.fillRect(0, 0, s, s * 0.25);
    ctx.fillRect(0, 0, s * 0.16, s * 0.72);
    ctx.fillRect(s * 0.84, 0, s * 0.16, s * 0.72);
  },

  chest(ctx, s) {
    // Pele azul do tronco definido
    ctx.fillStyle = "#5c6d87";
    ctx.fillRect(0, 0, s, s);

    // Contorno dos músculos peitorais e abdominais
    ctx.strokeStyle = "#43536b";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.32, s * 0.28);
    ctx.lineTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.68, s * 0.28);
    ctx.moveTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.5, s * 0.92);
    ctx.moveTo(s * 0.32, s * 0.56);
    ctx.lineTo(s * 0.68, s * 0.56);
    ctx.moveTo(s * 0.32, s * 0.72);
    ctx.lineTo(s * 0.68, s * 0.72);
    ctx.stroke();

    // Colete curto roxo-ameixa aberto no peito
    ctx.fillStyle = "#3b2040";
    ctx.fillRect(0, 0, s * 0.28, s);
    ctx.fillRect(s * 0.72, 0, s * 0.28, s);

    // Bordas douradas do colete
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(s * 0.26, 0);
    ctx.lineTo(s * 0.26, s * 0.92);
    ctx.lineTo(s * 0.42, s * 0.92);
    ctx.lineTo(s * 0.42, s * 0.12);
    ctx.moveTo(s * 0.74, 0);
    ctx.lineTo(s * 0.74, s * 0.92);
    ctx.lineTo(s * 0.58, s * 0.92);
    ctx.lineTo(s * 0.58, s * 0.12);
    ctx.stroke();

    // Correntes/colares dourados no peito
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.12);
    ctx.lineTo(s * 0.5, s * 0.32);
    ctx.lineTo(s * 0.7, s * 0.12);
    ctx.moveTo(s * 0.28, s * 0.36);
    ctx.lineTo(s * 0.5, s * 0.5);
    ctx.lineTo(s * 0.72, s * 0.36);
    ctx.stroke();

    // Estrelas/diamantes dourados no colete
    ctx.fillStyle = "#eab308";
    for (const [x, y] of [
      [0.14, 0.38],
      [0.86, 0.38],
      [0.2, 0.72],
      [0.8, 0.72],
    ] as const) {
      ctx.fillRect(s * x, s * y, s * 0.045, s * 0.045);
    }
  },

  sleeve(ctx, s) {
    // Braço azul com bracelete largo roxo e frisos dourados
    ctx.fillStyle = "#5c6d87";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#3b2040";
    ctx.fillRect(0, s * 0.2, s, s * 0.6);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(0, s * 0.2, s, s * 0.06);
    ctx.fillRect(0, s * 0.74, s, s * 0.06);
  },

  build(rig) {

    const skinMat = plastic(SKIN_BLUE);
    const plumMat = plastic(PLUM, { roughness: 0.8 });
    const goldMat = plastic(GOLD, { metalness: 0.7, roughness: 0.25 });
    const hairMat = plastic(HAIR_PURPLE, { roughness: 0.85 });
    const hairDark = plastic(0x261030, { roughness: 0.85 });
    const pantsMat = plastic(PANTS, { roughness: 0.85 });
    const hornWhite = plastic(0xe5e7eb, { roughness: 0.6 });
    const hornGrey = plastic(0x9ca3af, { roughness: 0.7 });

    const ice = glow(0x59dfff);
    const frost = plastic(0x87cdf8, {emissive:0x184879});
    const deep = plastic(0x253669);
    function crystal(parent:THREE.Object3D, mat:THREE.Material, x:number,y:number,z:number,w:number,h:number) {
      const m=new THREE.Mesh(new THREE.OctahedronGeometry(1),mat);
      m.position.set(x,y,z);
      m.scale.set(w,h,w);
      parent.add(m);
      return m;
    }
    const locks=new THREE.Group();
    rig.head.add(locks);
    locks.add(box(.58,.16,.56,hairDark,0,.616,-.02),box(.59,.52,.18,hairDark,0,.367,-.27));
    for(let i=-2;i<=2;i++){
      const curl=new THREE.Mesh(new THREE.IcosahedronGeometry(.142,0),i%2?hairMat:hairDark);
      curl.position.set(i*.123,.638-.02*Math.abs(i),.18);
      locks.add(curl);
    }
    const mantle=new THREE.Group();
    mantle.position.set(0,2.02,-.344);
    rig.body.add(mantle);
    mantle.visible=false;
    const panels:THREE.Group[]=[];
    for(const side of [-1,1]){
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.093,.42,5),skinMat);
      ear.rotation.z=-side*1.16;
      ear.position.set(side*.389,.371,.02);
      const hoop=new THREE.Mesh(new THREE.TorusGeometry(.069,.016,5,12),goldMat);
      hoop.position.set(side*.39,.262,.062);
      rig.head.add(ear,hoop);
      locks.add(box(.104,.455,.34,hairMat,side*.278,.41,-.057));
      // Taper each horn along a curved spine, keeping a faceted silhouette.
      const path=new THREE.CatmullRomCurve3([
        new THREE.Vector3(side*.202,.627,-.076),new THREE.Vector3(side*.439,.824,-.132),
        new THREE.Vector3(side*.484,1.072,-.063),new THREE.Vector3(side*.368,1.266,.096)]);
      const horn=new THREE.TubeGeometry(path,9,.123,6,false);
      const vertices=horn.getAttribute("position");
      for(let j=0;j<=9;j++){
        const center=path.getPointAt(j/9);
        for(let k=0;k<=6;k++){
          const n=j*7+k;
          const v=new THREE.Vector3().fromBufferAttribute(vertices,n).lerp(center,.99*(j/9)**1.42);
          vertices.setXYZ(n,v.x,v.y,v.z);
        }
      }
      horn.computeVertexNormals();
      rig.head.add(new THREE.Mesh(horn,hornWhite));
      const band=new THREE.Mesh(new THREE.CylinderGeometry(.12,.136,.086,6),goldMat);
      band.position.copy(path.getPointAt(.21));
      band.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),path.getTangentAt(.21));
      rig.head.add(band);
      for(let i=0;i<3;i++){
        const spike=crystal(mantle,i===1?ice:frost,side*(.48+i*.236),.41-i*.156,-.06*i,.183,.78-.11*i);
        spike.rotation.z=-side*(.35+.34*i);
      }
      const lapel=box(.254,.867,.54,plumMat,side*.356,1.803,0);
      const trim=box(.054,.864,.565,goldMat,side*.245,1.789,0);
      lapel.rotation.z=trim.rotation.z=-side*.21;
      rig.body.add(lapel,trim);
      const arm=side>0?rig.armL:rig.armR;
      arm.add(box(.465,.195,.461,plumMat,0,-.061,0),box(.47,.058,.47,goldMat,0,-.151,0),
        box(.36,.369,.365,deep,0,-.714,0),box(.38,.066,.39,goldMat,0,-.55,0),
        box(.371,.046,.38,goldMat,0,-.89,0));
      crystal(arm,frost,0,-.713,.192,.078,.163);
      const leg=side>0?rig.legL:rig.legR;
      leg.add(box(.427,.51,.461,pantsMat,0,-.32,0),box(.428,.483,.461,hairDark,0,-.838,0),
        box(.438,.068,.482,goldMat,0,-.612,0),box(.433,.148,.562,deep,0,-1.032,.052));
      const panel=new THREE.Group();
      panel.position.set(.389*side,1.224,0);
      panel.rotation.z=side*.235;
      panel.add(box(.238,.693,.52,plumMat,0,-.332,0),box(.242,.048,.534,goldMat,0,-.633,0));
      panels.push(panel);
      rig.body.add(panel);
    }
    rig.body.add(box(.96,.856,.112,plumMat,0,1.805,-.237),
      box(.956,.201,.585,deep,0,1.277,0),box(.97,.043,.59,goldMat,0,1.352,0));
    crystal(rig.body,ice,0,1.292,.307,.111,.147);
    crystal(rig.body,frost,0,1.846,-.33,.18,.342);
    const sword=new THREE.Group();
    rig.handR.add(sword);
    sword.add(box(.113,.112,.54,hairDark),box(.134,.61,.126,goldMat,0,0,.255),
      box(.11,.238,1.64,deep,0,0,1.125),box(.116,.059,1.69,ice,0,-.121,1.141),
      box(.115,.047,1.64,hornGrey,0,.119,1.125));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(1,.589,4),frost);
    tip.scale.set(.062,1,.155);
    tip.position.z=2.228;
    tip.rotation.x=Math.PI/2;
    sword.add(tip);
    for(const side of [-1,1]){
      crystal(sword,ice,side*.065,0,.286,.083,.125);
      for(let i=0;i<3;i++) crystal(sword,frost,side*.058,0,.59+i*.32,.046,.078);
    }
    const palm=crystal(rig.handL,ice,0,-.24,.09,.109,.192);
    const sparks=Array.from({length:6},()=>crystal(rig.handL,frost,0,0,0,.036,.082));
    // --- FURÃO PRAGA ---
    const praga = new THREE.Group();
    praga.name = "Praga";
    praga.position.set(1.05, 0, 0.35);
    const paws:THREE.Mesh[]=[];
    const fur = plastic(0x754526);
    const cream = plastic(0xd6b88b);
    const dark = plastic(0x241710);
    praga.add(box(0.3, 0.28, 0.8, fur, 0, 0.3, 0));
    praga.add(box(0.25, 0.1, 0.7, cream, 0, 0.2, 0.03));
    const head = new THREE.Group();
    head.position.set(0, 0.41, 0.45);
    head.add(box(0.3, 0.27, 0.28, cream), box(0.2, 0.14, 0.2, cream, 0, -0.04, 0.17));
    head.add(box(0.08, 0.07, 0.06, dark, 0, -0.02, 0.29));
    for (const side of [-1, 1]) {
      head.add(box(0.1, 0.13, 0.08, fur, side * 0.12, 0.17, -0.03));
      head.add(box(0.1, 0.08, 0.04, dark, side * 0.09, 0.04, 0.15));
      head.add(box(0.035, 0.035, 0.025, plastic(0x080808), side * 0.09, 0.04, 0.177));
      for (const z of [-0.25, 0.25]) {
        const paw=box(.09,.19,.14,dark,side*.1,.095,z);
        paws.push(paw);
        praga.add(paw);
      }
    }
    const tail = box(0.12, 0.12, 0.55, fur, 0, 0.27, -0.62);
    praga.add(head, tail);
    rig.root.add(praga);

    praga.add(box(.314,.297,.072,plumMat,0,.305,.297));
    crystal(praga,ice,0,.21,.343,.035,.055);
    let growth=0, stride=0;
    return (f,time,dt) => {
      const speed=Math.min(1,f.speedNow/7);
      const action=f.anim.name;
      const charge=action==="heavy" && f.anim.dur>1 ? Math.min(1,f.anim.t/.75) : 0;
      const casting=action==="cast" || action==="ult" || action==="throw";
      growth=THREE.MathUtils.damp(growth,f.vars["phase"]===2?1:0,6,dt);
      mantle.visible=growth>.01;
      mantle.scale.setScalar(growth*(1+.038*Math.sin(time*4)));
      mantle.rotation.x=-.23+.073*Math.sin(time*3);
      hornWhite.color.setRGB(.82-.46*growth,.88,1);
      ice.emissiveIntensity=1.05+growth*.49+charge*1.36+.19*Math.sin(time*5);
      locks.rotation.z=.036*Math.sin(time*3);
      panels.forEach((m,i)=>{m.rotation.x=.14+speed*(.42+Math.sin(time*9+i)*.11);});
      sword.rotation.y=THREE.MathUtils.damp(sword.rotation.y,action==="idle"?-.76:0,19,dt);
      const extended=action==="dash" || action==="slash" || action==="slash2" || action==="heavy";
      sword.rotation.x=THREE.MathUtils.damp(sword.rotation.x,extended?1.31:.1,24,dt);
      sword.scale.z=1+.1*growth+.09*charge;
      palm.rotation.y=time*3;
      sparks.forEach((m,i)=>{
        const a=time*(casting?6:2)+i*Math.PI/3;
        const r=casting ? .473 : .22;
        m.position.set(Math.sin(a)*r,-.212+.126*Math.sin(a*2),.09+Math.cos(a)*r);
        m.rotation.z=a;
      });
      stride+=dt*speed*16;
      paws.forEach((paw,i)=>{paw.rotation.x=Math.sin(stride+(i===0||i===3?0:Math.PI))*.69*speed;});
      praga.position.y=.036*Math.abs(Math.sin(stride))*speed;
      head.rotation.y=.24*Math.sin(time*1.8)*(1-speed);
      head.rotation.x=casting?-.35:.054*Math.sin(time*3);
      tail.rotation.y=Math.sin(time*5)*.253;
      tail.rotation.x=.28+speed*.27;
    };
  },
};
