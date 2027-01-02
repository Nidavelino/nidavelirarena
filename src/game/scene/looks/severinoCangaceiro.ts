import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, boots, eyes, glow, hair } from "./helpers";

const noise = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

function cangacoGhost(c: CanvasRenderingContext2D, t: number, color: string) {
  const sway = Math.sin(t * 1.3) * 5;
  const tilt = Math.sin(t * 0.9) * 0.18;
  const skirt = 38 + Math.sin(t * 1.7) * 9;
  c.fillStyle = c.strokeStyle = color;
  c.save();
  c.translate(64 + sway * 0.6, 38);
  c.rotate(tilt);
  c.beginPath();
  c.moveTo(-11, -12);
  c.quadraticCurveTo(0, -24, 11, -12);
  c.quadraticCurveTo(22 + Math.sin(t * 2.3) * 6, 20, 17 + Math.sin(t * 3) * 7, 46);
  c.lineTo(-17 + Math.sin(t * 2.6) * 7, 42);
  c.quadraticCurveTo(-21, 16, -11, -12);
  c.fill();
  c.beginPath();
  c.ellipse(0, -2, 11, 14, 0, 0, Math.PI * 2);
  c.fill();
  c.beginPath();
  c.moveTo(-28, -12);
  c.quadraticCurveTo(-18, -28, 0, -30);
  c.quadraticCurveTo(18, -28, 28, -12);
  c.quadraticCurveTo(18, -16, 12, -10);
  c.lineTo(-12, -10);
  c.quadraticCurveTo(-18, -16, -28, -12);
  c.fill();
  c.restore();

  c.lineWidth = 5;
  c.lineCap = "round";
  for (const s of [-1, 1]) {
    const lift = Math.sin(t * 0.8 + s) * 24;
    c.beginPath();
    c.moveTo(64 + sway * 0.4 + s * 13, 60);
    c.quadraticCurveTo(64 + s * 34, 82 - lift * 0.4, 64 + s * 44, 100 - lift);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(46 + sway * 0.4, 54);
  c.lineTo(82 + sway * 0.4, 54);
  c.quadraticCurveTo(78, 76, 73 + sway * 0.2, 92);
  c.quadraticCurveTo(72 + skirt * 0.5, 132, 64 + skirt + sway, 176);
  for (let i = 1; i <= 8; i++)
    c.lineTo(64 + skirt - (i * skirt) / 4 + sway, 176 + (i % 2) * 12 + Math.sin(t * 3 + i) * 4);
  c.quadraticCurveTo(56 - skirt * 0.5, 132, 55 + sway * 0.2, 92);
  c.quadraticCurveTo(50, 76, 46 + sway * 0.4, 54);
  c.fill();
}

export const severinoCangaceiroLook: LookDef = {
  frame: "slender",
  scale: 1.22,
  skin: 0xdbb28a,
  torso: 0x5c3a21,
  arms: 0x5c3a21,
  legs: 0x2b2018,

  face(ctx, s) {
    ctx.fillStyle = "#dbb28a";
    ctx.fillRect(0, 0, s, s);
    eyes(ctx, s, "#b3121f");
    const r = (color: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    r("#2b1a10", 0.14, 0.29, 0.16, 0.055);
    r("#2b1a10", 0.26, 0.32, 0.16, 0.05);
    r("#2b1a10", 0.58, 0.32, 0.16, 0.05);
    r("#2b1a10", 0.70, 0.29, 0.16, 0.055);
    r("#bd9068", 0.46, 0.44, 0.08, 0.20);
    r("#a3724c", 0.36, 0.56, 0.08, 0.035);
    r("#a3724c", 0.56, 0.56, 0.08, 0.035);
    r("#2b1a10", 0.28, 0.67, 0.44, 0.075);
    r("#2b1a10", 0.22, 0.74, 0.12, 0.10);
    r("#2b1a10", 0.66, 0.74, 0.12, 0.10);
    r("#2b1a10", 0.40, 0.84, 0.20, 0.16);
    r("#7a3e30", 0.40, 0.75, 0.20, 0.035);
    r("rgba(110, 40, 30, 0.55)", 0.76, 0.54, 0.035, 0.16);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#3d2514";
    ctx.fillRect(0, 0, s * 0.18, s);
    ctx.fillRect(s * 0.82, 0, s * 0.18, s);
    ctx.fillStyle = "#dbb28a";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.24);
    ctx.lineTo(s * 0.66, 0);
    ctx.fill();
    ctx.fillStyle = "#b91c1c";
    ctx.fillRect(s * 0.22, s * 0.12, s * 0.56, s * 0.14);
    ctx.fillStyle = "#991b1b";
    ctx.fillRect(s * 0.46, s * 0.22, s * 0.10, s * 0.18);
    ctx.strokeStyle = "#3b2313";
    ctx.lineWidth = s * 0.11;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.06);
    ctx.lineTo(s * 0.84, s * 0.86);
    ctx.stroke();
    ctx.fillStyle = "#eab308";
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const bx = s * (0.24 + t * 0.52);
      const by = s * (0.14 + t * 0.64);
      ctx.fillRect(bx - s * 0.02, by - s * 0.025, s * 0.04, s * 0.05);
    }
    ctx.fillStyle = "#cbd5e1";
    for (const [mx, my] of [[0.22, 0.42], [0.78, 0.42], [0.26, 0.64], [0.74, 0.64]] as const)
      ctx.fillRect(s * mx, s * my, s * 0.045, s * 0.045);
    ctx.fillStyle = "#2b1a10";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(s * 0.40, s * 0.87, s * 0.20, s * 0.12);
    ctx.fillStyle = "#2b1a10";
    ctx.fillRect(s * 0.45, s * 0.91, s * 0.10, s * 0.04);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#5c3a21";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#3d2514";
    ctx.fillRect(0, s * 0.18, s, s * 0.10);
    ctx.fillRect(0, s * 0.66, s, s * 0.12);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.44, s * 0.36, s * 0.12, s * 0.12);
  },

  build(rig) {
    const locks = hair(rig, 0xd9c388, 2.0);
    boots(rig, 0x3a2312);
    const leatherLight = plastic(0x7a4f2b, { roughness: 0.85 });
    const leatherMid = plastic(0x5c3a21, { roughness: 0.88 });
    const leatherDark = plastic(0x382212, { roughness: 0.92 });
    const metal = plastic(0xcbd5e1, { metalness: 0.8, roughness: 0.25 });
    const brass = plastic(0xd4af37, { metalness: 0.75, roughness: 0.3 });
    const redScarf = plastic(0xb91c1c, { roughness: 0.85 });
    const blond = plastic(0xd9c388, { roughness: 0.88 });

    const hat = new THREE.Group();
    hat.position.set(0, 0.76, 0.02);
    rig.head.add(hat);
    hat.add(box(0.96, 0.08, 0.92, leatherMid, 0, 0, 0));
    hat.add(box(0.98, 0.04, 0.94, leatherLight, 0, -0.04, 0));
    for (const side of [-1, 1]) {
      const sideBrim = box(0.12, 0.30, 0.88, leatherMid, side * 0.46, 0.10, -0.02);
      sideBrim.rotation.z = -side * 0.38;
      hat.add(sideBrim, box(0.14, 0.05, 0.90, leatherLight, side * 0.50, 0.24, -0.02));
    }
    const frontBrim = box(0.86, 0.28, 0.10, leatherMid, 0, 0.10, 0.42);
    frontBrim.rotation.x = 0.42;
    hat.add(frontBrim);
    hat.add(box(0.54, 0.34, 0.50, leatherMid, 0, 0.22, -0.02));
    hat.add(box(0.44, 0.18, 0.40, leatherDark, 0, 0.44, -0.04));
    const crownTip = new THREE.Mesh(new THREE.ConeGeometry(0.20, 0.22, 4), leatherDark);
    crownTip.position.set(0, 0.60, -0.04);
    crownTip.rotation.y = Math.PI / 4;
    hat.add(crownTip);
    hat.add(box(0.58, 0.10, 0.54, leatherDark, 0, 0.10, -0.02));
    hat.add(box(0.14, 0.14, 0.06, brass, 0, 0.16, 0.28));
    hat.add(box(0.08, 0.08, 0.07, metal, 0, 0.16, 0.29));
    for (const side of [-1, 1]) for (const z of [-0.22, 0.02, 0.24]) {
      hat.add(box(0.05, 0.09, 0.09, brass, side * 0.52, 0.28, z));
      hat.add(box(0.06, 0.05, 0.05, metal, side * 0.53, 0.28, z));
    }
    for (const x of [-0.24, 0, 0.24]) hat.add(box(0.09, 0.09, 0.05, brass, x, 0.22, 0.44));
    // Estrelas e costuras do couro.
    for(const x of [-.25,0,.25]){
      const star=new THREE.Group();star.position.set(x,.24,.49);
      for(let i=0;i<4;i++){const ray=box(.035,.15,.025,brass);ray.rotation.z=i*Math.PI/4;star.add(ray);}
      hat.add(star);
    }
    for(let i=0;i<11;i++)hat.add(box(.025,.035,.025,brass,-.4+i*.08,.065,.465));
    rig.head.add(
      box(0.04, 0.28, 0.06, leatherDark, -0.34, 0.32, 0.16),
      box(0.04, 0.28, 0.06, leatherDark, 0.34, 0.32, 0.16),
    );

    for (const side of [-1, 1]) {
      rig.body.add(
        box(0.11, 0.78, 0.08, blond, side * 0.26, 1.70, 0.31),
        box(0.07, 0.34, 0.06, blond, side * 0.30, 1.26, 0.32),
        box(0.12, 0.42, 0.24, blond, side * 0.36, 0.32, -0.08),
      );
    }

    const tails:THREE.Group[]=[];
    for (const side of [-1, 1]) {
      const coatTail = box(0.42, 0.92, 0.58, leatherMid, side * 0.31, 0.76, 0);
      coatTail.rotation.z = side * 0.04;
      const pivot=new THREE.Group();pivot.position.set(side*.31,1.22,0);
      coatTail.position.set(0,-.46,0);pivot.add(coatTail);
      pivot.add(box(.045,.88,.025,leatherLight,-side*.18,-.46,.3));
      for(let i=0;i<7;i++)pivot.add(box(.04,.025,.025,brass,-side*.18,-.1-i*.11,.32));
      rig.body.add(pivot);tails.push(pivot);
    }
    rig.body.add(box(0.92, 0.86, 0.10, leatherMid, 0, 1.62, -0.28));
    rig.body.add(box(0.86, 0.20, 0.62, redScarf, 0, 2.08, 0.02));
    const scarf=new THREE.Group();scarf.position.set(.08,2.05,.29);
    scarf.add(box(.18,.38,.08,redScarf,0,-.19,0));rig.body.add(scarf);
    const scarfEnd=new THREE.Group();scarfEnd.position.y=-.36;scarfEnd.add(box(.15,.24,.045,redScarf,0,-.12,0));scarf.add(scarfEnd);
    const bandolier = box(0.16, 1.22, 0.60, leatherDark, 0, 1.50, 0);
    bandolier.rotation.z = 0.64;
    rig.body.add(bandolier);
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const bullet = box(0.07, 0.11, 0.08, brass, -0.32 + t * 0.64, 1.88 - t * 0.74, 0.31);
      bullet.rotation.z = 0.64;
      rig.body.add(bullet);
    }
    for (const side of [-1, 1]) rig.body.add(
      box(0.07, 0.07, 0.06, metal, side * 0.38, 1.72, 0.29),
      box(0.07, 0.07, 0.06, metal, side * 0.38, 1.44, 0.29),
    );
    rig.body.add(
      box(0.98, 0.16, 0.60, leatherDark, 0, 1.10, 0),
      box(0.22, 0.18, 0.62, brass, 0, 1.10, 0.01),
      box(0.12, 0.10, 0.63, leatherDark, 0, 1.10, 0.02),
      box(0.14, 0.44, 0.14, leatherDark, -0.44, 0.82, 0.14),
    );
    const peixeira = new THREE.Group();
    peixeira.position.set(-0.44, 1.04, 0.16);
    peixeira.rotation.z = 0.25;
    peixeira.add(
      box(0.07, 0.28, 0.05, leatherDark, 0, 0, 0),
      box(0.16, 0.06, 0.07, metal, 0, -0.15, 0),
      box(0.10, 0.42, 0.04, metal, 0, -0.38, 0),
    );
    rig.body.add(peixeira);

    const poncho = new THREE.Group();
    poncho.position.set(0, 2.02, -0.34);
    const raggedMat = plastic(0x3b2414, { roughness: 0.95 });
    poncho.add(box(0.90, 0.24, 0.08, raggedMat, 0, -0.06, 0));
    for (const [px, len] of [[-0.32, 1.15], [-0.10, 0.85], [0.12, 1.05], [0.34, 1.22]] as const)
      poncho.add(box(0.20, len, 0.06, raggedMat, px, -0.18 - len / 2, 0));
    rig.body.add(poncho);

    for (const hand of [rig.handL, rig.handR]) hand.add(
      box(0.32, 0.20, 0.32, leatherDark, 0, 0.16, 0),
      box(0.34, 0.10, 0.34, leatherMid, 0, 0.16, 0),
      box(0.06, 0.06, 0.03, metal, 0, 0.16, 0.18),
    );

    const rifle = new THREE.Group();
    const woodStock = plastic(0x5c381e, { roughness: 0.78 });
    const gunSteel = plastic(0x2b2e36, { metalness: 0.8, roughness: 0.28 });
    rifle.add(
      box(0.14, 0.26, 0.65, woodStock, 0, -0.04, 0.05),
      box(0.12, 0.16, 0.55, gunSteel, 0, 0.04, 0.52),
      box(0.07, 0.07, 1.15, gunSteel, 0, 0.08, 1.25),
      box(0.15, 0.12, 0.08, brass, 0, 0.03, 0.76),
      box(0.12, 0.12, 0.07, brass, 0, 0.06, 1.18),
      box(0.05, 0.07, 0.05, gunSteel, 0, 0.15, 1.66),
      box(0.06, 0.10, 0.08, brass, 0, -0.10, 0.26),
    );
    rifle.add(box(.21,.29,.54,woodStock,0,-.08,-.49),box(.23,.3,.065,gunSteel,0,-.08,-.78),box(.15,.16,.38,woodStock,0,-.04,.88));
    for(let i=0;i<3;i++)rifle.add(box(.16,.17,.035,brass,0,-.02,.75+i*.13));
    const muzzleGlow = glow(0xffaa00);
    const flash = box(0.16, 0.16, 0.20, muzzleGlow, 0, 0.08, 1.88);
    flash.visible = false;
    rifle.add(flash);
    rig.handR.add(aimed(rifle));

    const ritual=new THREE.Group();rig.root.add(ritual);ritual.visible=false;
    const amber=new THREE.MeshBasicMaterial({color:0xf59e0b,transparent:true,opacity:.7,depthWrite:false});
    const ring=new THREE.Group();ritual.add(ring);ring.position.y=.08;
    for(const radius of [.8,1.05]){
      const torus=new THREE.Mesh(new THREE.TorusGeometry(radius,.022,6,48),amber);torus.rotation.x=Math.PI/2;ring.add(torus);
    }
    for(let i=0;i<8;i++){const a=i*Math.PI/4;const mark=box(.08,.025,.19,amber,Math.cos(a)*.93,0,Math.sin(a)*.93);mark.rotation.y=-a;ring.add(mark);}
    const dust:THREE.Mesh[]=[];
    const dustMat=new THREE.MeshBasicMaterial({color:0xb87938,transparent:true,opacity:.32,depthWrite:false});
    for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.09+i%3*.035),i%3===0?amber:dustMat);ritual.add(m);dust.push(m);}
    const claw=new THREE.Group();rig.handR.add(claw);claw.visible=false;
    for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.045,.32,4),amber);m.position.set((i-1)*.1,-.15,.13);m.rotation.z=Math.PI;claw.add(m);}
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
    const shadow = new THREE.Sprite(material);
    shadow.scale.set(2.5, 3.75, 1);
    rig.body.add(shadow);

    const draw = (t: number, summoned: boolean) => {
      const frame = Math.floor(t * 12);
      const burst = noise(Math.floor(t * 3)) > 0.65;
      const shift = burst ? 7 : 2;
      tmp.clearRect(0, 0, 128, 192);
      tmp.globalAlpha = 0.55;
      tmp.save(); tmp.translate(-shift, 0); cangacoGhost(tmp, t - 0.25, "#f59e0b"); tmp.restore();
      tmp.save(); tmp.translate(shift, 0); cangacoGhost(tmp, t + 0.25, "#dc2626"); tmp.restore();
      tmp.globalAlpha = 0.95;
      cangacoGhost(tmp, t, summoned ? "#4c1d95" : "#1c1410");
      tmp.globalAlpha = 1;
      tmp.fillStyle = "#fde047";
      const x = 64 + Math.sin(t * 1.3) * 3;
      tmp.fillRect(x - 7, 33, 4, 3);
      tmp.fillRect(x + 3, 33, 4, 3);
      out.clearRect(0, 0, 128, 192);
      for (let y = 0; y < 192; y += 8) {
        const n = noise(frame * 31 + y);
        const dx = burst && n > 0.6 ? (n - 0.8) * 70 : 0;
        out.drawImage(layer, 0, y, 128, 8, dx, y, 128, 8);
      }
      for (let i = 0; i < (burst ? 22 : 8); i++) {
        out.fillStyle = ["#fbbf24", "#dc2626", "#f97316"][i % 3]!;
        out.fillRect(noise(frame + i) * 120, noise(frame * 7 + i * 3) * 188, 3 + noise(i) * 10, 2);
      }
      map.needsUpdate = true;
    };
    let lastFrame = -1;
    return (f, time) => {
      locks.rotation.z = Math.sin(time * 2) * 0.035;
      poncho.rotation.x = 0.08 + Math.min(0.65, f.speedNow * 0.05) + Math.sin(time * 1.8) * 0.03;
      const frame = Math.floor(time * 12);
      if (frame !== lastFrame) { lastFrame = frame; draw(time, !!f.summon); }
      rig.root.visible=!f.dead;
      const run=Math.min(1,f.speedNow/5),cast=f.anim.name==="cast"||f.anim.name==="ult",ult=f.anim.name==="ult";
      tails.forEach((g,i)=>{g.rotation.x=-run*.45+Math.sin(time*5+i)*.08;g.rotation.z=(i===0?-1:1)*(.04+run*.12);});
      scarf.rotation.x=-run*.5+Math.sin(time*4)*.08;scarfEnd.rotation.x=Math.sin(time*6)*(.08+run*.22);
      ritual.visible=!f.dead&&(cast||f.anim.name==="vanish");
      amber.color.set(ult?0xff481b:0xf59e0b);ring.rotation.y=time*(ult?3:1.3);ring.scale.setScalar(ult?1.4:1);
      dust.forEach((m,i)=>{const q=(time*1.2+i/18)%1,a=time*2.8+i*2.4;const radius=.65+q*.65;m.position.set(Math.cos(a)*radius,.12+q*(ult?2.8:1.6),Math.sin(a)*radius);m.rotation.set(time,i,time*2);});
      claw.visible=!f.dead&&f.anim.name==="slash";
      shadow.visible = !f.dead && !f.summon;
      shadow.position.set(0.6 + Math.sin(time * 0.7) * 0.12, 1.95 + Math.sin(time * 2) * 0.08, -0.75);
      material.opacity = 0.82 + Math.sin(time * (cast?22:11)) * 0.1;
      shadow.scale.set(cast?2.9:2.5,cast?4.2:3.75,1);
      const shooting = f.anim.name === "shoot";
      rifle.visible = !f.dead && (shooting || f.vars["versus"] === 1 || (!!f.summon && f.anim.name !== "slash"));
      flash.visible = !f.dead && shooting && f.anim.t >= .5 && f.anim.t < .59;
      muzzleGlow.emissiveIntensity = shooting ? 3.5 + Math.sin(time * 40) * 1.2 : 1.2;
      if (f.summon) for (const m of rig.skinMats) m.color.set(0xa16207);
    };
  },
};
