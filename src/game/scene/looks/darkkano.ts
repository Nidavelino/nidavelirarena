import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, blade, hair, ward } from "./helpers";

const SKIN = 0xe3c7b0;
const CLOTH_BLACK = 0x15131c;
const CLOTH_DARK = 0x0e0d12;
const LEATHER = 0x1e1a24;
const STEEL = 0x8c929e;
const HAIR_BLACK = 0x121016;
const PURPLE = 0xa855f7;

/** Darkkano minimalista: samurai sombrio com cabelo preto, regata preta, hakama simples e katana em mãos. */
export const darkkanoLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: SKIN,
  torso: CLOTH_BLACK,
  arms: SKIN,
  legs: CLOTH_DARK,

  face(ctx, s) {
    ctx.fillStyle = "#e3c7b0";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#18151c";
    ctx.fillRect(s * 0.14, s * 0.34, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.34, s * 0.24, s * 0.055);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#17091f";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.11);
      ctx.fillStyle = "#c084fc";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.07);
      ctx.fillStyle = "#f3e8ff";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.06, s * 0.05);
      ctx.fillStyle = "#2e1065";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }
    ctx.fillStyle = "#b8977e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.fillStyle = "#8a6654";
    ctx.fillRect(s * 0.39, s * 0.72, s * 0.22, s * 0.035);
    ctx.fillStyle = "#141218";
    for (let i = 0; i < 5; i++) ctx.fillRect(s * (0.08 + i * 0.18), 0, s * 0.13, s * (0.20 + (i % 2) * 0.08));
    ctx.fillRect(0, 0, s * 0.14, s * 0.62);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.62);
    ctx.strokeStyle = "#2b2633";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.42, s * 0.88);
    ctx.lineTo(s * 0.5, s * 0.98);
    ctx.lineTo(s * 0.58, s * 0.88);
    ctx.stroke();
  },

  chest(ctx, s) {
    ctx.fillStyle = "#e3c7b0";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#16141b";
    ctx.fillRect(0, s * 0.22, s, s * 0.78);
    ctx.fillRect(s * 0.14, 0, s * 0.15, s * 0.5);
    ctx.fillRect(s * 0.71, 0, s * 0.15, s * 0.5);
    ctx.strokeStyle = "#9ca3af";
    ctx.lineWidth = s * 0.03;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, 0);
    ctx.lineTo(s * 0.5, s * 0.28);
    ctx.lineTo(s * 0.76, 0);
    ctx.stroke();
    ctx.fillStyle = "#a855f7";
    ctx.fillRect(s * 0.46, s * 0.26, s * 0.08, s * 0.12);
    ctx.fillStyle = "#e9d5ff";
    ctx.fillRect(s * 0.48, s * 0.29, s * 0.04, s * 0.06);
    ctx.strokeStyle = "#6b7280";
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.35);
    ctx.lineTo(s * 0.82, s * 0.86);
    ctx.stroke();
    ctx.fillStyle = "#1e1a24";
    ctx.fillRect(0, s * 0.88, s, s * 0.12);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#e3c7b0";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#2e2833";
    ctx.lineWidth = s * 0.035;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(s * (0.20 + i * 0.18), s * 0.18);
      ctx.lineTo(s * (0.30 + i * 0.18), s * 0.45);
      ctx.lineTo(s * (0.20 + i * 0.18), s * 0.72);
      ctx.stroke();
    }
    ctx.fillStyle = "#1e1a24";
    ctx.fillRect(0, s * 0.64, s, s * 0.36);
  },

  build(rig) {
    costume(rig, "darkkano_min", CLOTH_BLACK, LEATHER);
    const clothMat = plastic(CLOTH_BLACK, { roughness: 0.9 });
    const clothDark = plastic(CLOTH_DARK, { roughness: 0.92 });
    const leatherMat = plastic(LEATHER, { roughness: 0.85 });
    const steelMat = plastic(STEEL, { metalness: 0.8, roughness: 0.3 });
    const goldMat = plastic(0xc79b46, { metalness: 0.7, roughness: 0.3 });
    const hairMat = plastic(HAIR_BLACK, { roughness: 0.88 });
    const purpleGem = new THREE.MeshStandardMaterial({ color: 0x4a1275, emissive: PURPLE, emissiveIntensity: 1.6, roughness: 0.2 });

    const locks = hair(rig, HAIR_BLACK, 2.0, true);
    rig.head.add(box(0.76, 0.22, 0.76, hairMat, 0, 0.64, -0.02));
    rig.head.add(box(0.74, 0.85, 0.22, hairMat, 0, 0.12, -0.34));
    // Coque maior no topo
    rig.head.add(box(0.36, 0.22, 0.36, hairMat, -0.08, 0.82, -0.08));

    // Kanzashi grande (haste metálica + fio/pingente com ponta cônica)
    const pin = box(0.07, 0.07, 0.68, steelMat, -0.26, 0.8, -0.06);
    pin.rotation.z = 1.15;
    rig.head.add(pin);

    // Fio/pingente caindo
    rig.head.add(box(0.035, 0.34, 0.035, steelMat, -0.48, 0.64, -0.06));
    const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 4), steelMat);
    pinTip.position.set(-0.48, 0.44, -0.06);
    pinTip.rotation.z = Math.PI;
    rig.head.add(pinTip);
    for (const side of [-1, 1]) {
      rig.head.add(box(0.16, 0.78, 0.24, hairMat, side * 0.40, 0.12, -0.14));
      rig.head.add(box(0.09, 0.56, 0.09, hairMat, side * 0.28, -0.02, 0.26));
      rig.head.add(box(0.04, 0.12, 0.04, steelMat, side * 0.39, 0.18, 0.12));
      rig.head.add(box(0.055, 0.07, 0.055, purpleGem, side * 0.39, 0.08, 0.12));
    }
    rig.body.add(box(0.90, 0.76, 0.52, clothMat, 0, 1.48, 0));
    rig.body.add(box(0.09, 0.13, 0.06, purpleGem, 0, 1.78, 0.29));
    rig.body.add(box(0.34, 0.045, 0.05, steelMat, 0, 1.88, 0.28));
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      const hand = side < 0 ? rig.handR : rig.handL;
      arm.add(box(0.52, 0.24, 0.52, clothMat, 0, -0.52, 0));
      arm.add(box(0.50, 0.06, 0.50, leatherMat, 0, -0.42, 0));
      hand.add(box(0.18, 0.07, 0.44, steelMat, side * 0.14, 0.04, 0.06));
    }
    rig.body.add(box(0.96, 0.14, 0.58, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.16, 0.60, steelMat, 0, 1.06, 0.01));
    rig.body.add(box(0.94, 0.54, 0.58, clothMat, 0, 0.74, 0));
    rig.body.add(box(0.60, 0.62, 0.08, clothDark, 0, 0.70, 0.27));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.50, 0.52, 0.52, clothMat, 0, -0.64, 0.02));
      leg.add(box(0.52, 0.08, 0.54, leatherMat, 0, -0.74, 0.02));
    }
    const sheathGroup = new THREE.Group();
    sheathGroup.position.set(0.46, 1.02, -0.14);
    sheathGroup.rotation.x = 0.42;
    sheathGroup.rotation.z = -0.22;
    sheathGroup.add(box(0.09, 0.11, 1.25, leatherMat, 0, 0, -0.42));
    sheathGroup.add(box(0.11, 0.13, 0.07, goldMat, 0, 0, 0.22));
    rig.body.add(sheathGroup);
    const fringe:THREE.Group[]=[];
    for(const side of [-1,1]){
      const g=new THREE.Group();g.position.set(side*.35,.46,.21);g.add(box(.1,.48,.11,hairMat,0,-.24,0),box(.055,.23,.07,hairMat,side*.035,-.52,.02));rig.head.add(g);fringe.push(g);
      for(let i=0;i<3;i++)rig.body.add(box(.025,.44,.025,clothDark,side*(.14+i*.1),.72,.32));
    }
    const katana = blade(0xc4b5fd, 2.2, 0.13);
    katana.add(box(0.12, 0.13, 0.06, goldMat, 0, 0, 0.24));
    katana.add(box(.32,.07,.22,goldMat,0,0,.24));
    const auraMat=new THREE.MeshBasicMaterial({color:0xa855f7,transparent:true,opacity:.65,depthWrite:false});
    const swordAura=new THREE.Group();katana.add(swordAura);
    for(let i=0;i<7;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.075),auraMat);m.position.set(0,0,.42+i*.24);swordAura.add(m);}
    rig.handR.add(katana);
    const ritual=new THREE.Group();rig.root.add(ritual);
    const rings:THREE.Mesh[]=[];
    for(const radius of [1.1,2.2,3.4]){
      const m=new THREE.Mesh(new THREE.TorusGeometry(radius,.035,6,64),auraMat);m.rotation.x=Math.PI/2;ritual.add(m);rings.push(m);
    }
    const motes:THREE.Mesh[]=[];
    for(let i=0;i<24;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.08+i%3*.04),auraMat);ritual.add(m);motes.push(m);}
    const dashHair=new THREE.Group();rig.root.add(dashHair);
    const tendrils:THREE.Group[]=[];
    for(let i=0;i<5;i++){const g=new THREE.Group();g.position.set((i-2)*.16,2.5,-.25);dashHair.add(g);tendrils.push(g);
      for(let j=0;j<5;j++){const m=box(.12-j*.015,.13,.48,hairMat,0,-j*.19,-j*.38);m.rotation.x=-.4;g.add(m);}
    }

    const lash = new THREE.Group();
    lash.position.set(0, 2.8, -0.3);
    const whipMat = plastic(0x180d22);
    const whip: THREE.Group[] = [];
    let anchor: THREE.Object3D = lash;
    for (let i = 0; i < 8; i++) {
      const segment = new THREE.Group();
      if (i > 0) segment.position.z = 0.7;
      segment.add(box(0.22 - i * 0.022, 0.1, 0.75, whipMat, 0, 0, 0.35));
      segment.add(box(.035,.035,.68,purpleGem,0,.07,.35));
      anchor.add(segment);
      whip.push(segment);
      anchor = segment;
    }
    rig.root.add(lash);
    ward(rig, "wall", 0x2a1838, 0x0c0c10);

    return (f, time) => {
      const isWhip = f.anim.name === "whip";
      const isDash = f.anim.name === "hairdash";
      const alive=!f.dead,ult=f.anim.name==="ult",cast=f.anim.name==="cast",dash=isDash||f.anim.name==="dash";
      lash.visible = alive&&isWhip;
      dashHair.visible=alive&&dash;
      tendrils.forEach((g,i)=>{g.rotation.y=(i-2)*.18+Math.sin(time*14+i)*.12;g.rotation.x=.22+Math.sin(time*10+i)*.15;});
      fringe.forEach((g,i)=>{g.rotation.x=dash?.55:Math.sin(time*3+i)*.06;});
      swordAura.visible=alive&&(isDash||f.anim.name==="slash"||f.anim.name==="slash2");
      swordAura.children.forEach((m,i)=>{m.scale.setScalar(.7+Math.abs(Math.sin(time*18+i))*.9);m.rotation.z=time*6+i;});
      ritual.visible=alive&&(ult||cast);
      rings.forEach((m,i)=>{m.visible=ult||i===0;m.position.y=.08+i*.035;m.rotation.z=time*(i%2?-2:2);m.scale.setScalar(ult?1+Math.sin(time*12+i)*.07:.8);});
      motes.forEach((m,i)=>{const q=(time*1.8+i/24)%1,a=time*4+i*2.4,r=(ult?3.4:1.1)*(1-q*.55);m.position.set(Math.cos(a)*r,.1+q*3,Math.sin(a)*r);m.rotation.set(time*4,i,time);});
      auraMat.opacity=ult?.9:.65;
      lash.rotation.y = Math.sin(f.anim.t * 12) * 0.9;
      for (let i = 0; i < whip.length; i++) {
        const piece = whip[i];
        if (piece) {
          piece.rotation.y = Math.sin(f.anim.t * 14 - i * 0.65) * 0.22;
          piece.rotation.x = Math.cos(f.anim.t * 12 - i * 0.5) * 0.12;
        }
      }
      locks.rotation.x = isDash ? 0.35 : 0;
      locks.rotation.z = Math.sin(time * 2) * 0.035;
      purpleGem.emissiveIntensity = 1.4 + Math.sin(time * 4) * 0.3;
    };
  },
};
