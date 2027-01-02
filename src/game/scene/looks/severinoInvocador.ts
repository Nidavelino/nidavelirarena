import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, eyes, glow, hair } from "./helpers";

const noise = (n: number) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

// Desenha a silhueta do manto de sombra fluida (sem cabeça/rosto, sem pés)
function fluidCloak(c: CanvasRenderingContext2D, t: number, burst: boolean) {
  const sway = Math.sin(t * 1.8) * 6;
  const sway2 = Math.cos(t * 2.4) * 5;
  c.fillStyle = "#050508";
  c.strokeStyle = "#050508";

  c.beginPath();
  c.moveTo(46 + sway * 0.3, 16);
  c.lineTo(82 + sway * 0.3, 16);
  c.quadraticCurveTo(86 + sway * 0.5, 70, 96 + sway, 128);
  for (let i = 0; i <= 10; i++) {
    const x = 96 - i * 6.4 + sway;
    const drip = Math.sin(t * 3.2 + i * 1.1) * 9 + (i % 2 === 0 ? 14 : 4);
    const glitchDrop = burst && i % 3 === 0 ? 10 : 0;
    c.lineTo(x, 152 + drip + glitchDrop);
    c.lineTo(x - 2, 140 + Math.sin(t * 2.6 + i) * 5);
  }
  c.quadraticCurveTo(42 - sway * 0.5, 70, 46 + sway * 0.3, 16);
  c.fill();

  for (let k = 0; k < 4; k++) {
    const tx = 52 + k * 14 + Math.sin(t * 2 + k) * 8;
    const ty = 136 + Math.sin(t * 3.5 + k * 1.4) * 12;
    const th = 22 + Math.cos(t * 2.8 + k) * 10;
    c.fillRect(tx, ty, 7, th);
    c.beginPath();
    c.arc(tx + 3.5, ty + th, 4.2, 0, Math.PI * 2);
    c.fill();
  }

  c.fillStyle = "rgba(30, 12, 54, 0.55)";
  c.beginPath();
  c.ellipse(64 + sway * 0.4, 86, 16, 42 + Math.sin(t * 2.2) * 5, 0, 0, Math.PI * 2);
  c.fill();
}

export const severinoInvocadorLook: LookDef = {
  frame: "slender",
  scale: 1.22,
  skin: 0xeadcd2,
  torso: 0x0b0b0e,
  arms: 0x0b0b0e,
  legs: 0x050508,

  face(ctx, s) {
    ctx.fillStyle = "#eadcd2";
    ctx.fillRect(0, 0, s, s);
    eyes(ctx, s, "#b3121f");

    const r = (color: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };

    r("#5c5648", 0.16, 0.31, 0.14, 0.05);
    r("#5c5648", 0.27, 0.34, 0.14, 0.045);
    r("#5c5648", 0.59, 0.34, 0.14, 0.045);
    r("#5c5648", 0.70, 0.31, 0.14, 0.05);
    r("rgba(90, 75, 105, 0.28)", 0.18, 0.50, 0.16, 0.07);
    r("rgba(90, 75, 105, 0.28)", 0.66, 0.50, 0.16, 0.07);
    r("#d0b8a8", 0.46, 0.46, 0.08, 0.18);
    r("#b89c8c", 0.48, 0.62, 0.06, 0.03);
    r("#8c5c5a", 0.40, 0.72, 0.20, 0.035);
    r("#c49c90", 0.43, 0.755, 0.14, 0.02);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#0b0b0e";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#eadcd2";
    ctx.beginPath();
    ctx.moveTo(s * 0.38, 0);
    ctx.lineTo(s * 0.62, 0);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.fill();
    ctx.fillStyle = "#050508";
    ctx.fillRect(s * 0.44, s * 0.22, s * 0.12, s * 0.78);
    ctx.strokeStyle = "#151024";
    ctx.lineWidth = s * 0.065;
    for (const [a, b, c] of [[0.3, 0.14, 0.3], [0.7, 0.86, 0.7]] as [number, number, number][]) {
      ctx.beginPath();
      ctx.moveTo(s * a, 0);
      ctx.lineTo(s * b, s * 0.3);
      ctx.lineTo(s * c, s);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(34, 211, 238, 0.16)";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, s * 0.35);
    ctx.lineTo(s * 0.30, s * 0.55);
    ctx.lineTo(s * 0.22, s * 0.78);
    ctx.stroke();
  },

  build(rig) {
    const locks = hair(rig, 0xdcd2b8, 2);
    if (rig.legL) rig.legL.visible = false;
    if (rig.legR) rig.legR.visible = false;

    const coat = plastic(0x0b0b0e, { roughness: 0.78 });
    const pureShadow = plastic(0x050508, { roughness: 0.95 });
    const deepViolet = plastic(0x180b2e, { roughness: 0.9 });
    const metal = plastic(0x7d828d, { metalness: 0.8 });
    const paleHair = plastic(0xdcd2b8);
    const cyanGlow = glow(0x22d3ee);
    const magentaGlow = glow(0xdb2777);

    for (const side of [-1, 1]) {
      const tail = box(0.44, 0.72, 0.58, coat, side * 0.31, 0.92, 0);
      tail.rotation.z = side * 0.04;
      rig.body.add(tail);
    }

    rig.body.add(
      box(0.94, 0.12, 0.60, pureShadow, 0, 1.22, 0),
      box(0.20, 0.18, 0.04, metal, 0, 1.22, 0.32),
      box(0.12, 0.10, 0.05, coat, 0, 1.22, 0.33)
    );

    for (const y of [1.38, 1.56, 1.74]) {
      rig.body.add(box(0.07, 0.07, 0.04, metal, 0, y, 0.30));
    }

    for (const side of [-1, 1]) {
      rig.body.add(
        box(0.10, 0.76, 0.06, paleHair, side * 0.25, 1.78, 0.32),
        box(0.06, 0.30, 0.05, paleHair, side * 0.29, 1.36, 0.33)
      );
    }

    for (const hand of [rig.handL, rig.handR]) {
      hand.add(
        box(0.31, 0.20, 0.31, deepViolet, 0, 0.16, 0),
        box(0.33, 0.12, 0.33, pureShadow, 0, 0.16, 0),
        box(0.06, 0.06, 0.03, metal, 0, 0.16, 0.18)
      );
    }

    for(const side of [-1,1]){
      const collar=box(.16,.34,.18,deepViolet,side*.24,2.02,.22);collar.rotation.z=-side*.28;rig.body.add(collar);
      rig.body.add(box(.32,.09,.38,coat,side*.32,1.98,0));
      for(let i=0;i<4;i++)rig.body.add(box(.035,.08,.025,i%2?cyanGlow:magentaGlow,side*.31,1.46+i*.13,.32));
    }
    const book=new THREE.Group();rig.body.add(book);
    const spine=new THREE.Group();book.add(spine);
    spine.add(box(.09,.48,.14,metal));
    const paper=plastic(0xd8c6b1);
    const covers:THREE.Group[]=[];
    const pages:THREE.Group[]=[];
    for(const side of [-1,1]){
      const cover=new THREE.Group();spine.add(cover);covers.push(cover);
      cover.add(box(.32,.49,.055,deepViolet,side*.17,0,-.055));
      for(const y of [-.21,.21])cover.add(box(.32,.035,.07,metal,side*.17,y,-.055));
      cover.add(box(.26,.42,.065,paper,side*.15,0,0));
      for(let i=0;i<4;i++)cover.add(box(.17,.012,.009,magentaGlow,side*.15,.13-i*.08,.04));
      const page=new THREE.Group();spine.add(page);pages.push(page);
      page.add(box(.27,.42,.012,paper,side*.145,0,.055));
      for(let i=0;i<4;i++)page.add(box(.17,.012,.008,cyanGlow,side*.145,.13-i*.08,.065));
    }
    const seal=new THREE.Group();rig.root.add(seal);seal.visible=false;
    for(const radius of [.85,1.15]){
      const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.025,6,48),magentaGlow);ring.rotation.x=Math.PI/2;seal.add(ring);
    }
    const glyphs:THREE.Mesh[]=[];
    for(let i=0;i<12;i++){const a=i*Math.PI/6;const glyph=box(.07,.025,.19,i%2?cyanGlow:magentaGlow,Math.cos(a),.08,Math.sin(a));glyph.rotation.y=-a;seal.add(glyph);glyphs.push(glyph);}
    const orbit=new THREE.Group();rig.root.add(orbit);
    const motes:THREE.Mesh[]=[];
    for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.055+i%3*.025),i%2?cyanGlow:magentaGlow);orbit.add(m);motes.push(m);}
    const claws=new THREE.Group();rig.handR.add(claws);claws.visible=false;
    for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.055,.38,4),magentaGlow);m.position.set((i-1)*.1,-.18,.13);m.rotation.z=Math.PI;claws.add(m);}
    // Manto de sombras líquido: planos cruzados e sprite para cobertura em 360°.
    const canvas = document.createElement("canvas");
    const layer = document.createElement("canvas");
    canvas.width = layer.width = 128;
    canvas.height = layer.height = 192;
    const out = canvas.getContext("2d")!;
    const tmp = layer.getContext("2d")!;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.magFilter = THREE.NearestFilter;

    const cloakMat = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const fluidCloakGroup = new THREE.Group();
    fluidCloakGroup.position.set(0, 0.35, -0.02);
    rig.body.add(fluidCloakGroup);

    const planeA = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.85), cloakMat);
    planeA.position.set(0, 0.35, 0);
    fluidCloakGroup.add(planeA);

    const planeB = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.85), cloakMat);
    planeB.rotation.y = Math.PI / 2;
    planeB.position.set(0, 0.35, 0);
    fluidCloakGroup.add(planeB);

    const cloakSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0.85 })
    );
    cloakSprite.scale.set(1.45, 2.05, 1);
    cloakSprite.position.set(0, 0.45, 0);
    fluidCloakGroup.add(cloakSprite);

    const shadowWisps: Array<{
      mesh: THREE.Mesh;
      baseX: number;
      baseZ: number;
      baseY: number;
      phase: number;
      amp: number;
    }> = [];

    const wispDefs: Array<[number, number, number, number, number, number]> = [
      [0, 0.76, 0, 0.62, 0.34, 0.58],
      [-0.12, 0.52, 0.04, 0.42, 0.36, 0.44],
      [0.12, 0.52, -0.04, 0.42, 0.36, 0.44],
      [0, 0.34, 0, 0.30, 0.40, 0.30],
      [-0.16, 0.26, 0.10, 0.18, 0.46, 0.18],
      [0.16, 0.24, -0.10, 0.18, 0.48, 0.18],
      [0, 0.18, -0.04, 0.16, 0.42, 0.16],
    ];

    wispDefs.forEach(([x, y, z, w, h, d], i) => {
      const mesh = box(w, h, d, pureShadow, x, y, z);
      rig.body.add(mesh);
      shadowWisps.push({
        mesh,
        baseX: x,
        baseY: y,
        baseZ: z,
        phase: i * 1.15,
        amp: 0.04 + (i % 3) * 0.02,
      });
    });

    const dripBoxes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const isEdge = i % 3 === 0;
      const mat = isEdge ? magentaGlow : i % 3 === 1 ? deepViolet : cyanGlow;
      const m = box(0.05, 0.05, 0.05, mat);
      rig.body.add(m);
      dripBoxes.push(m);
    }

    const sniper = new THREE.Group();
    const steel = plastic(0x23242e, { metalness: 0.75 });
    sniper.add(box(0.14, 0.24, 1.4, steel, 0, 0, 0.5));
    sniper.add(box(0.10, 0.10, 1.0, steel, 0, 0, 1.6));
    sniper.add(box(0.25, 0.32, 0.45, pureShadow, 0, -0.12, -0.2));
    sniper.add(box(0.16, 0.16, 0.55, pureShadow, 0, 0.25, 0.45));
    sniper.add(box(0.12, 0.12, 0.04, magentaGlow, 0, 0.25, 0.75));
    sniper.add(box(.21,.24,.55,coat,0,-.03,-.48),box(.19,.19,.22,metal,0,0,2.15));
    for(let i=0;i<4;i++)sniper.add(box(.025,.045,.15,cyanGlow,.09,.04,.55+i*.23));
    const flash=new THREE.Mesh(new THREE.OctahedronGeometry(.18),magentaGlow);flash.position.z=2.35;flash.scale.z=2;sniper.add(flash);flash.visible=false;
    rig.handR.add(aimed(sniper));

    const drawCloak = (t: number, burst: boolean) => {
      const frame = Math.floor(t * 12);
      const shift = burst ? 6 : 2;
      tmp.clearRect(0, 0, 128, 192);
      tmp.globalAlpha = 0.50;
      tmp.save();
      tmp.translate(-shift, 0);
      fluidCloak(tmp, t - 0.2, burst);
      tmp.restore();
      tmp.save();
      tmp.translate(shift, 0);
      fluidCloak(tmp, t + 0.2, burst);
      tmp.restore();
      tmp.globalAlpha = 0.98;
      fluidCloak(tmp, t, burst);
      tmp.globalAlpha = 1;

      out.clearRect(0, 0, 128, 192);
      for (let y = 0; y < 192; y += 8) {
        const n = noise(frame * 29 + y);
        const dx = burst && n > 0.68 ? (n - 0.8) * 42 : 0;
        out.drawImage(layer, 0, y, 128, 8, dx, y, 128, 8);
      }
      for (let i = 0; i < (burst ? 14 : 5); i++) {
        out.fillStyle = ["#22d3ee", "#db2777", "#3b1470"][i % 3]!;
        out.fillRect(
          14 + noise(frame + i) * 100,
          40 + noise(frame * 7 + i * 3) * 145,
          2 + noise(i) * 5,
          2
        );
      }
      map.needsUpdate = true;
    };

    let lastFrame = -1;
    const baseBodyY = 0.16;

    return (f, time) => {
      rig.body.position.y = baseBodyY + Math.sin(time * 2.5) * 0.07;
      locks.rotation.z = Math.sin(time * 2) * 0.04;

      const cast=f.anim.name==="cast"||f.anim.name==="ult",ult=f.anim.name==="ult",shoot=f.anim.name==="shoot";
      const active=!f.dead;
      book.visible=active&&!f.summon&&!shoot;
      book.position.set(-.83+Math.sin(time*1.8)*.08,1.65+Math.sin(time*3)*.12,.38);
      book.rotation.set(-.65,Math.sin(time*1.5)*.25,.12);
      covers.forEach((g,i)=>{g.rotation.y=(i===0?-1:1)*(cast?.15:.48);});
      pages.forEach((g,i)=>{g.rotation.y=(i===0?-1:1)*(.2+Math.sin(time*(cast?9:2)+i)*.18);});
      seal.visible=active&&cast;seal.rotation.y=time*(ult?3:1.2);seal.scale.setScalar(ult?1.5:1);
      glyphs.forEach((g,i)=>{g.scale.y=1+Math.sin(time*8+i)*.5;});
      orbit.visible=active&&(cast||f.anim.name==="vanish");
      motes.forEach((m,i)=>{const q=(time*1.3+i/18)%1,a=time*(ult?5:2)+i*2.4;const radius=(ult?1.35:.85)*(1-q*.3);m.position.set(Math.cos(a)*radius,.2+q*2.7,Math.sin(a)*radius);m.rotation.set(time*3,i,time);});
      claws.visible=active&&f.anim.name==="slash";
      flash.visible=active&&shoot&&Math.sin(time*45)>0;
      fluidCloakGroup.scale.set(ult?1.25:1,1+Math.sin(time*3)*.045,ult?1.25:1);
      const burst = cast || noise(Math.floor(time * 3)) > 0.65;
      const frame = Math.floor(time * 12);
      if (frame !== lastFrame) {
        lastFrame = frame;
        drawCloak(time, burst);
      }

      for (let i = 0; i < shadowWisps.length; i++) {
        const w = shadowWisps[i];
        if (!w) continue;
        const swayX = Math.sin(time * 3.1 + w.phase) * w.amp;
        const swayZ = Math.cos(time * 2.7 + w.phase * 1.2) * w.amp;
        w.mesh.position.x = w.baseX + swayX;
        w.mesh.position.z = w.baseZ + swayZ;
        w.mesh.position.y = w.baseY + Math.sin(time * 4 + w.phase) * 0.03;
        const stretch = 0.9 + Math.sin(time * 3.4 + w.phase) * 0.15 + (burst ? 0.12 : 0);
        w.mesh.scale.set(1 - Math.abs(swayX) * 2, stretch, 1 - Math.abs(swayZ) * 2);
      }

      for (let i = 0; i < dripBoxes.length; i++) {
        const d = dripBoxes[i];
        if (!d) continue;
        const life = (time * 0.7 + i * 0.18) % 1;
        const ang = i * 1.1 + time * 1.6;
        const r = 0.28 + life * 0.22;
        d.position.set(
          Math.cos(ang) * r,
          0.68 - life * 0.52,
          Math.sin(ang) * r
        );
        d.rotation.set(time * 4, ang, time * 3);
        d.scale.setScalar((1 - life) * (0.8 + (burst ? 0.8 : 0)));
      }

      sniper.visible =
        !f.dead && (f.anim.name === "shoot" || f.vars["versus"] === 1 || (!!f.summon && f.anim.name !== "slash"));

      if (f.summon) {
        for (const m of rig.skinMats) {
          m.color.set(0x7c3aed);
        }
      }
    };
  },
};
