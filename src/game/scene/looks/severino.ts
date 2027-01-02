import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, boots, eyes, glow, hair } from "./helpers";

// "ruído" repetível entre 0 e 1
const noise = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

// Silhueta de mulher de vestido (tela de 128 x 192), que muda com o tempo
function woman(c: CanvasRenderingContext2D, t: number, color: string) {
  const sway = Math.sin(t * 1.3) * 5;
  const tilt = Math.sin(t * 0.9) * 0.22;
  const skirt = 40 + Math.sin(t * 1.7) * 10;
  c.fillStyle = c.strokeStyle = color;

  // cabelo longo e cabeça
  c.save();
  c.translate(64 + sway * 0.6, 36);
  c.rotate(tilt);
  c.beginPath();
  c.moveTo(-10, -12);
  c.quadraticCurveTo(0, -24, 11, -12);
  c.quadraticCurveTo(22 + Math.sin(t * 2.3) * 6, 20, 17 + Math.sin(t * 3) * 7, 46);
  c.lineTo(-17 + Math.sin(t * 2.6) * 7, 42);
  c.quadraticCurveTo(-21, 16, -10, -12);
  c.fill();
  c.beginPath();
  c.ellipse(0, -2, 11, 14, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();

  // braços finos, que sobem e descem devagar
  c.lineWidth = 5;
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    const lift = Math.sin(t * 0.8 + s) * 26;
    c.beginPath();
    c.moveTo(64 + sway * 0.4 + s * 13, 60);
    c.quadraticCurveTo(64 + s * 34, 82 - lift * 0.4, 64 + s * 44, 100 - lift);
    c.stroke();
  }

  // corpete, cintura e saia com barra ondulada
  c.beginPath();
  c.moveTo(50 + sway * 0.4, 56);
  c.lineTo(78 + sway * 0.4, 56);
  c.quadraticCurveTo(72, 76, 71 + sway * 0.2, 90);
  c.quadraticCurveTo(70 + skirt * 0.5, 130, 64 + skirt + sway, 176);
  for (let i = 1; i <= 8; i++)
    c.lineTo(64 + skirt - (i * skirt) / 4 + sway, 176 + (i % 2) * 12 + Math.sin(t * 3 + i) * 4);
  c.quadraticCurveTo(58 - skirt * 0.5, 130, 57 + sway * 0.2, 90);
  c.quadraticCurveTo(56, 76, 50 + sway * 0.4, 56);
  c.fill();
}

export const severinoLook: LookDef = {
  frame: "slender",
  scale: 1.22, // mais alto (antes era 1)
  skin: 0xf1d9c5,
  torso: 0x121215,
  arms: 0x121215,
  legs: 0x0c0c0f,

  face(ctx, s) {
    eyes(ctx, s, "#b3121f");
    const r = (color: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    // Heavy, frowning brows.
    r("#8a7040", 0.16, 0.29, 0.14, 0.05);
    r("#8a7040", 0.28, 0.32, 0.14, 0.05);
    r("#8a7040", 0.58, 0.32, 0.14, 0.05);
    r("#8a7040", 0.7, 0.29, 0.14, 0.05);
    // Nose, beard, moustache, mouth and goatee.
    r("#d8b49c", 0.46, 0.44, 0.08, 0.2);
    r("#b99a62", 0.06, 0.62, 0.12, 0.3);
    r("#b99a62", 0.82, 0.62, 0.12, 0.3);
    r("#b99a62", 0.14, 0.82, 0.72, 0.18);
    r("#8f7443", 0.32, 0.68, 0.36, 0.07);
    r("#8f7443", 0.3, 0.72, 0.07, 0.18);
    r("#8f7443", 0.63, 0.72, 0.07, 0.18);
    r("#9c6a62", 0.4, 0.76, 0.2, 0.04);
    r("#a88950", 0.4, 0.84, 0.2, 0.16);
  },

  chest(ctx, s) {
    // Open collar showing the neck, and the shirt seam.
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.38, 0);
    ctx.lineTo(s * 0.62, 0);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.fill();
    ctx.fillStyle = "#1c1c21";
    ctx.fillRect(s * 0.42, s * 0.22, s * 0.16, s * 0.78);
    // Blue lapels.
    ctx.strokeStyle = "#1f3a6e";
    ctx.lineWidth = s * 0.06;
    for (const [a, b, c] of [
      [0.3, 0.14, 0.3],
      [0.7, 0.86, 0.7],
    ] as [number, number, number][]) {
      ctx.beginPath();
      ctx.moveTo(s * a, 0);
      ctx.lineTo(s * b, s * 0.3);
      ctx.lineTo(s * c, s);
      ctx.stroke();
    }
  },

  build(rig) {
    const locks = hair(rig, 0xe3cf8f, 2);
    boots(rig, 0x0b0b0d);

    const coat = plastic(0x121215);
    const blue = plastic(0x1f3a6e);
    const metal = plastic(0x8a8d96, { metalness: 0.8 });
    const blond = plastic(0xe3cf8f);

    const tails:THREE.Group[]=[];
    const strands:THREE.Group[]=[];
    const lining=plastic(0x101e3b);
    const hairShade=plastic(0xb9a36c);
    for(const side of [-1,1]){
      const collar=box(.17,.36,.18,blue,side*.24,1.96,.22);collar.rotation.z=-side*.24;rig.body.add(collar);
      rig.body.add(box(.33,.08,.42,coat,side*.31,1.96,0));
      rig.head.add(box(.085,.21,.085,hairShade,side*.25,.12,.25));
    }
    // Long coat, open in the middle, with blue edges.
    for (const side of [-1, 1]) {
      const tail = box(0.42, 0.85, 0.58, coat, side * 0.31, 0.72, 0);
      tail.rotation.z = side * 0.05;
      tail.add(box(0.05, 0.85, 0.02, blue, -side * 0.19, 0, 0.3));
      const pivot=new THREE.Group();pivot.position.set(side*.31,1.145,0);
      tail.position.set(0,-.425,0);pivot.add(tail);
      pivot.add(box(.38,.8,.035,lining,0,-.425,-.30));
      pivot.add(box(.4,.045,.59,blue,0,-.82,0));
      rig.body.add(pivot);tails.push(pivot);
    }

    // Belt with a square buckle.
    rig.body.add(
      box(0.94, 0.12, 0.6, plastic(0x222227), 0, 1.15, 0),
      box(0.2, 0.18, 0.04, metal, 0, 1.15, 0.32),
      box(0.12, 0.1, 0.05, coat, 0, 1.15, 0.33),
    );

    // Shirt buttons.
    for (const y of [1.32, 1.5, 1.68]) {
      rig.body.add(box(0.07, 0.07, 0.04, metal, 0, y, 0.3));
    }

    // Long blond strands falling over the chest.
    for (const side of [-1, 1]) {
      const strand=new THREE.Group();strand.position.set(side*.25,2.095,.32);
      strand.add(box(.1,.75,.06,blond,0,-.375,0),box(.06,.3,.05,blond,side*.04,-.795,.01),box(.025,.65,.025,hairShade,side*.025,-.35,.04));
      rig.body.add(strand);strands.push(strand);
    }

    // Blue cuffs with a metal stud.
    for (const hand of [rig.handL, rig.handR]) {
      hand.add(
        box(0.31, 0.2, 0.31, blue, 0, 0.16, 0),
        box(0.33, 0.12, 0.33, coat, 0, 0.16, 0),
        box(0.06, 0.06, 0.03, metal, 0, 0.16, 0.18),
      );
    }

    // Sniper rifle.
    const sniper = new THREE.Group();
    const steel = plastic(0x33343e, { metalness: 0.7 });
    sniper.add(box(0.14, 0.24, 1.4, steel, 0, 0, 0.5));
    sniper.add(box(0.1, 0.1, 1, steel, 0, 0, 1.6));
    sniper.add(box(0.25, 0.32, 0.45, plastic(0x291616), 0, -0.12, -0.2));
    sniper.add(box(0.16, 0.16, 0.55, plastic(0x080a0f), 0, 0.25, 0.45));
    sniper.add(box(0.12, 0.12, 0.04, glow(0xef4444), 0, 0.25, 0.75));
    const darkSteel=plastic(0x10131b,{metalness:.65,roughness:.35});
    sniper.add(box(.21,.25,.72,darkSteel,0,.02,-.48),box(.23,.29,.09,steel,0,.02,-.86));
    sniper.add(box(.19,.16,.56,darkSteel,0,.02,1.02));
    sniper.add(box(.18,.18,.25,steel,0,0,2.15));
    for(let i=0;i<5;i++)sniper.add(box(.22,.035,.065,steel,0,.13,.77+i*.12));
    const flashMat=new THREE.MeshBasicMaterial({color:0xffd38a,transparent:true,opacity:.9,depthWrite:false});
    const flash=new THREE.Mesh(new THREE.OctahedronGeometry(.25),flashMat);flash.position.z=2.38;flash.scale.z=2;sniper.add(flash);flash.visible=false;
    rig.handR.add(aimed(sniper));
    const magic=new THREE.Group();rig.root.add(magic);magic.visible=false;
    const purple=new THREE.MeshBasicMaterial({color:0xa855f7,transparent:true,opacity:.65,depthWrite:false});
    const sigil=new THREE.Group();magic.add(sigil);sigil.position.y=.12;
    for(const radius of [.83,1.08]){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.023,6,48),purple);ring.rotation.x=Math.PI/2;sigil.add(ring);
    }
    for(let i=0;i<8;i++){const a=i*Math.PI/4;const rune=box(.065,.025,.21,purple,Math.cos(a)*.95,0,Math.sin(a)*.95);rune.rotation.y=-a;sigil.add(rune);}
    const motes:THREE.Mesh[]=[];
    for(let i=0;i<16;i++){const mote=new THREE.Mesh(new THREE.OctahedronGeometry(.065+i%3*.025),purple);magic.add(mote);motes.push(mote);}
    const claws=new THREE.Group();rig.handR.add(claws);claws.visible=false;
    for(let i=0;i<3;i++){const claw=new THREE.Mesh(new THREE.ConeGeometry(.055,.36,4),purple);claw.position.set((i-1)*.1,-.17,.13);claw.rotation.z=Math.PI;claws.add(claw);}


    // --- Sombra: mulher de vestido com glitch ---
    const canvas = document.createElement("canvas");
    const layer = document.createElement("canvas");
    canvas.width = layer.width = 128;
    canvas.height = layer.height = 192;
    const out = canvas.getContext("2d")!;
    const tmp = layer.getContext("2d")!;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.NearestFilter;
    const material = new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false });
    const shadow = new THREE.Sprite(material); // sempre virada para a câmera
    shadow.scale.set(2.5, 3.75, 1);
    rig.body.add(shadow);

    const draw = (t: number, summoned: boolean) => {
      const frame = Math.floor(t * 12);
      const burst = noise(Math.floor(t * 3)) > 0.65; // momentos de falha forte
      const shift = burst ? 7 : 2;

      tmp.clearRect(0, 0, 128, 192);
      tmp.globalAlpha = 0.55;
      tmp.save();
      tmp.translate(-shift, 0);
      woman(tmp, t - 0.25, "#22d3ee");
      tmp.restore();
      tmp.save();
      tmp.translate(shift, 0);
      woman(tmp, t + 0.25, "#db2777");
      tmp.restore();
      tmp.globalAlpha = 0.95;
      woman(tmp, t, summoned ? "#3b1470" : "#140a24");
      tmp.globalAlpha = 1;
      tmp.fillStyle = "#e0f2fe"; // olhos
      const x = 64 + Math.sin(t * 1.3) * 3;
      tmp.fillRect(x - 7, 33, 4, 3);
      tmp.fillRect(x + 3, 33, 4, 3);

      // fatias horizontais deslocadas
      out.clearRect(0, 0, 128, 192);
      for (let y = 0; y < 192; y += 8) {
        const n = noise(frame * 31 + y);
        const dx = burst && n > 0.6 ? (n - 0.8) * 70 : 0;
        out.drawImage(layer, 0, y, 128, 8, dx, y, 128, 8);
      }
      // pixels soltos
      for (let i = 0; i < (burst ? 22 : 8); i++) {
        out.fillStyle = ["#67e8f9", "#db2777", "#6d28d9"][i % 3]!;
        out.fillRect(noise(frame + i) * 120, noise(frame * 7 + i * 3) * 188, 3 + noise(i) * 10, 2);
      }
      map.needsUpdate = true;
    };
    let lastFrame = -1;

    return (f, time) => {
      locks.rotation.z = Math.sin(time * 2) * 0.04;

      const frame = Math.floor(time * 12);
      if (frame !== lastFrame) {
        lastFrame = frame;
        draw(time, !!f.summon);
      }
      // A Espreitadora acompanha apenas o Severino original; clones não herdam a entidade.
      const cast=f.anim.name==="cast" || f.anim.name==="ult";
      const ult=f.anim.name==="ult";
      const run=Math.min(1,f.speedNow/5);
      tails.forEach((g,i)=>{g.rotation.x=-run*.48+Math.sin(time*5+i)*.07;g.rotation.z=(i===0?-1:1)*(.05+run*.12);});
      strands.forEach((g,i)=>{g.rotation.x=-run*.22+Math.sin(time*4+i)*.045;});
      magic.visible=!f.dead && (cast || f.anim.name==="vanish");
      purple.color.set(ult?0xef4444:0xa855f7);
      sigil.rotation.y=time*(ult?4:1.5);sigil.scale.setScalar(ult?1.45:1);
      motes.forEach((m,i)=>{const a=time*3+i*Math.PI/8;const phase=(time*1.4+i/16)%1;m.position.set(Math.cos(a)*(1-phase*.45),.2+phase*2.6,Math.sin(a)*(1-phase*.45));m.rotation.set(time*2,i,time);});
      claws.visible=!f.dead && f.anim.name==="slash";
      flash.visible=!f.dead && f.anim.name==="shoot" && f.anim.t>=.5 && f.anim.t<.59;
      shadow.visible = !f.dead && !f.summon;
      shadow.position.set(0.6 + Math.sin(time * 0.7) * 0.12, 1.95 + Math.sin(time * 2) * 0.08, -0.75);
      material.opacity = 0.82 + Math.sin(time * (cast?23:11)) * 0.1;
      shadow.scale.set(cast?2.9:2.5,cast?4.2:3.75,1);

      sniper.visible = !f.dead && (f.anim.name === "shoot" || f.vars["versus"] === 1 || (!!f.summon && f.anim.name !== "slash"));

      if (f.summon) {
        for (const m of rig.skinMats) {
          m.color.set(0xa78bfa);
        }
      }
    };
  },
};
