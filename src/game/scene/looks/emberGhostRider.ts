import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { blade, costume, glow } from "./helpers";

const SKIN = 0xf1d9c5;
const BLACK = 0x151318;
const DARK = 0x0c0b0f;
const LEATHER = 0x3a2618;
const STEEL = 0xb8c0cc;
const BONE = 0xe8e0cc;
const VOID = 0x0a0708;

export const emberGhostRiderLook: LookDef = {
  frame: "slender",
  scale: 0.9,
  skin: SKIN,
  torso: BLACK,
  arms: BLACK,
  legs: 0x141318,

  face(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#141418";
    ctx.fillRect(s * 0.14, s * 0.36, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.36, s * 0.24, s * 0.055);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#14181c";
      ctx.fillRect(s * (x - 0.11), s * 0.42, s * 0.22, s * 0.09);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(s * (x - 0.08), s * 0.44, s * 0.16, s * 0.06);
    }
    ctx.fillStyle = "#c9a98e";
    ctx.fillRect(s * 0.47, s * 0.55, s * 0.06, s * 0.09);
    ctx.fillStyle = "#141418";
    for (let i = 0; i < 5; i++) ctx.fillRect(s * (0.08 + i * 0.18), 0, s * 0.13, s * (0.22 + (i % 2) * 0.08));
    ctx.fillRect(0, 0, s * 0.14, s * 0.58);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.58);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#1f1d24";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#151318";
    ctx.fillRect(0, 0, s * 0.28, s);
    ctx.fillRect(s * 0.72, 0, s * 0.28, s);
    ctx.fillStyle = "#28242e";
    ctx.beginPath();
    ctx.moveTo(s * 0.14, 0); ctx.lineTo(s * 0.34, s * 0.46);
    ctx.lineTo(s * 0.24, s * 0.5); ctx.lineTo(s * 0.08, s * 0.16); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.86, 0); ctx.lineTo(s * 0.66, s * 0.46);
    ctx.lineTo(s * 0.76, s * 0.5); ctx.lineTo(s * 0.92, s * 0.16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#b8c0cc"; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(s * 0.28, 0); ctx.lineTo(s * 0.24, s * 0.92); ctx.stroke();
    ctx.fillStyle = "#d1d5db";
    for (const y of [0.18, 0.34, 0.5, 0.66, 0.82]) {
      ctx.fillRect(s * 0.18, s * y, s * 0.055, s * 0.035);
      ctx.fillRect(s * 0.77, s * y, s * 0.055, s * 0.035);
    }
    ctx.fillStyle = "#e5e7eb"; ctx.fillRect(s * 0.62, s * 0.28, s * 0.1, s * 0.1);
    ctx.fillStyle = "#151318";
    ctx.fillRect(s * 0.64, s * 0.3, s * 0.025, s * 0.03);
    ctx.fillRect(s * 0.675, s * 0.3, s * 0.025, s * 0.03);
    ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = s * 0.04;
    ctx.beginPath(); ctx.moveTo(s * 0.28, s * 0.14); ctx.lineTo(s * 0.72, s * 0.78); ctx.stroke();
    ctx.fillStyle = "#3a2618"; ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#b8c0cc"; ctx.fillRect(s * 0.42, s * 0.87, s * 0.16, s * 0.12);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#18161c"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#b8c0cc";
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(s * (0.18 + i * 0.28), s * 0.14, s * 0.08, s * 0.06);
      ctx.fillRect(s * (0.18 + i * 0.28), s * 0.68, s * 0.08, s * 0.06);
    }
    ctx.fillStyle = "#0c0b0f"; ctx.fillRect(0, s * 0.46, s, s * 0.08);
  },

  build(rig) {
    costume(rig, "ember_ghost_rider", BLACK, LEATHER);
    const jacket = plastic(BLACK, { roughness: 0.65, metalness: 0.12 });
    const dark = plastic(DARK, { roughness: 0.8 });
    const shirt = plastic(0x1f1d24, { roughness: 0.9 });
    const pants = plastic(0x141318, { roughness: 0.85 });
    const leather = plastic(LEATHER, { roughness: 0.82 });
    const leatherDark = plastic(0x20140c, { roughness: 0.85 });
    const steel = plastic(STEEL, { metalness: 0.85, roughness: 0.22 });
    const bone = plastic(BONE, { roughness: 0.65 });
    const boneShade = plastic(0xb8ae96, { roughness: 0.75 });
    const voidMat = plastic(VOID, { roughness: 0.95 });
    const blackHair = plastic(0x141418, { roughness: 0.9 });

    const hairGroup = new THREE.Group();
    rig.head.add(hairGroup);
    hairGroup.add(box(0.76, 0.22, 0.76, blackHair, 0, 0.66, -0.02));
    hairGroup.add(box(0.74, 0.46, 0.18, blackHair, 0, 0.36, -0.32));
    const spikes: Array<[number, number, number, number, number, number]> = [
      [0, .86, 0, -.25, .1, 0], [-.18, .84, -.02, -.2, 0, .3],
      [.18, .84, -.02, -.2, 0, -.3], [-.32, .72, -.12, -.35, 0, .55],
      [.32, .72, -.12, -.35, 0, -.55], [-.34, .52, -.24, -.55, 0, .7],
      [.34, .52, -.24, -.55, 0, -.7], [0, .62, -.36, -.75, 0, 0],
    ];
    for (const [x, y, z, rx, ry, rz] of spikes) {
      const part = box(.17, .32, .19, blackHair, x, y, z);
      part.rotation.set(rx, ry, rz); hairGroup.add(part);
    }

    const skull = new THREE.Group();
    rig.head.add(skull);
    skull.add(box(.74, .28, .72, bone, 0, .52, -.02));
    skull.add(box(.7, .34, .64, boneShade, 0, .34, -.08));
    skull.add(box(.64, .16, .16, bone, 0, .44, .3));
    skull.add(box(.66, .09, .12, bone, 0, .35, .35));
    for (const side of [-1, 1]) {
      skull.add(box(.14, .34, .46, bone, side * .34, .32, .08));
      skull.add(box(.16, .12, .18, bone, side * .28, .18, .32));
      skull.add(box(.22, .17, .08, voidMat, side * .16, .27, .35));
    }
    const eyeFire = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xff8800, emissiveIntensity: 3.5, roughness: .1 });
    const eyeCore = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff3b0, emissiveIntensity: 4, roughness: .1 });
    for (const side of [-1, 1]) {
      skull.add(box(.1, .1, .09, eyeFire, side * .16, .27, .36));
      skull.add(box(.05, .05, .1, eyeCore, side * .16, .27, .37));
    }
    skull.add(box(.1, .08, .08, voidMat, 0, .15, .36));
    skull.add(box(.46, .1, .16, bone, 0, .05, .31));
    for (let i = -3; i <= 3; i++) skull.add(box(.055, .09, .06, bone, i * .065, -.04, .37));

    const jaw = new THREE.Group();
    jaw.position.set(0, .12, .04); skull.add(jaw);
    jaw.add(box(.44, .1, .22, boneShade, 0, -.22, .2));
    jaw.add(box(.14, .14, .12, bone, 0, -.19, .3));
    for (const side of [-1, 1]) {
      jaw.add(box(.11, .18, .34, bone, side * .22, -.14, .12));
      for (let t = 0; t < 3; t++) jaw.add(box(.055, .08, .055, bone, side * (.06 + t * .065), -.14, .31));
    }

    const redFlame = new THREE.MeshStandardMaterial({ color: 0xff2d00, emissive: 0xc81e00, emissiveIntensity: 2.6 });
    const orangeFlame = new THREE.MeshStandardMaterial({ color: 0xff7b00, emissive: 0xff4500, emissiveIntensity: 3 });
    const yellowFlame = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffaa00, emissiveIntensity: 3.2 });
    const flames: Array<{ mesh: THREE.Mesh; y: number; phase: number }> = [];
    const addFlame = (x: number, y: number, z: number, w: number, h: number, mat: THREE.Material, phase: number) => {
      const mesh = box(w, h, w, mat, x, y, z);
      skull.add(mesh); flames.push({ mesh, y, phase });
    };
    const outer = [[0,.86,-.1,.26,.48],[-.24,.78,-.12,.22,.42],[.24,.78,-.12,.22,.42],[-.36,.6,-.18,.2,.38],[.36,.6,-.18,.2,.38],[-.18,.82,-.3,.24,.46],[.18,.82,-.3,.24,.46],[0,.9,-.26,.28,.5]] as const;
    outer.forEach(([x,y,z,w,h], i) => addFlame(x,y,z,w,h,redFlame,i*1.1));
    const middle = [[0,.8,-.02,.2,.4],[-.2,.74,-.04,.18,.34],[.2,.74,-.04,.18,.34],[-.32,.62,-.08,.16,.3],[.32,.62,-.08,.16,.3]] as const;
    middle.forEach(([x,y,z,w,h], i) => addFlame(x,y,z,w,h,orangeFlame,i*1.4+.5));
    const inner = [[0,.68,.08,.14,.28],[-.18,.66,.04,.13,.26],[.18,.66,.04,.13,.26]] as const;
    inner.forEach(([x,y,z,w,h], i) => addFlame(x,y,z,w,h,yellowFlame,i*1.7+.9));

    rig.body.add(box(.6,.76,.5,shirt,0,1.56,0));
    for (const side of [-1,1]) {
      rig.body.add(box(.24,.76,.56,jacket,side*.36,1.56,0));
      rig.body.add(box(.24,.1,.57,dark,side*.36,1.22,0));
      const lapel = box(.15,.36,.06,dark,side*.23,1.74,.29);
      lapel.rotation.z = side*.32; rig.body.add(lapel);
      rig.body.add(box(.03,.72,.58,steel,side*.24,1.56,.01));
      for (const y of [1.82,1.64,1.46,1.28]) rig.body.add(box(.06,.06,.06,steel,side*.42,y,.29));
    }
    rig.body.add(box(.94,.78,.08,jacket,0,1.56,-.26));
    rig.body.add(box(.24,.24,.06,steel,0,1.66,-.31));
    rig.body.add(box(.84,.2,.14,jacket,0,2.02,-.24));
    for (const side of [-1,1]) {
      const collar = box(.2,.24,.52,jacket,side*.36,1.98,-.04);
      collar.rotation.z = -side*.16; rig.body.add(collar);
      rig.body.add(box(.07,.07,.07,steel,side*.42,2.02,.14));
      rig.body.add(box(.07,.07,.07,steel,side*.4,2,-.02));
    }
    rig.body.add(box(1.02,.16,.58,leather,0,1.06,0));
    rig.body.add(box(.22,.18,.6,steel,0,1.06,.01));
    for (let i=0;i<7;i++) {
      const t=i/6; const link=box(.09,.07,.07,steel,-.26+t*.52,1.82-t*.62,.28+Math.sin(t*Math.PI)*.04);
      link.rotation.z=i%2===0?.5:-.5; rig.body.add(link);
    }
    rig.body.add(box(.22,.32,.22,leatherDark,-.44,.8,.14));
    for (const arm of [rig.armL,rig.armR]) {
      arm.add(box(.56,.34,.56,jacket,0,-.2,0));
      arm.add(box(.58,.07,.58,dark,0,-.1,0));
      for (const z of [-.2,0,.2]) {
        arm.add(box(.08,.08,.08,steel,.27,-.08,z));
        arm.add(box(.08,.08,.08,steel,0,-.3,z));
      }
    }
    for (const hand of [rig.handL,rig.handR]) hand.add(box(.46,.18,.46,leatherDark,0,.04,0));
    for (const leg of [rig.legL,rig.legR]) {
      leg.add(box(.5,.66,.5,pants,0,-.3,0));
      leg.add(box(.54,.46,.58,leatherDark,0,-.8,.02));
      leg.add(box(.56,.1,.62,leather,0,-.95,.04));
      leg.add(box(.56,.06,.58,steel,0,-.72,.03));
      leg.add(box(.1,.12,.06,steel,.27,-.78,.12));
    }

    const backHilt = new THREE.Group();
    backHilt.position.set(-.26,2.08,-.36); backHilt.rotation.z=-.62;
    backHilt.add(box(.1,.85,.1,leatherDark,0,.25,0));
    backHilt.add(box(.16,.18,.16,steel,0,.72,0));
    backHilt.add(box(.26,.1,.2,steel,0,-.16,0)); rig.body.add(backHilt);
    const scabbard=box(.1,.78,.1,leatherDark,.42,.88,.16); scabbard.rotation.z=-.35; rig.body.add(scabbard);

    const pipes: THREE.Group[] = [];
    const exhaustFire = glow(0xff7b00);
    for (const side of [-1,1]) {
      const pipe = new THREE.Group(); pipe.position.set(side*.26,1.3,-.34);
      pipe.add(box(.12,.52,.12,steel,0,0,0)); pipe.add(box(.16,.1,.16,dark,0,.24,0));
      const flame=box(.14,.36,.14,exhaustFire,0,-.38,-.04); flame.visible=false; pipe.add(flame);
      rig.body.add(pipe); pipes.push(pipe);
    }
    const sword=blade(0x16141a,2,.16);
    const edge=glow(0xff5a16); sword.add(box(.04,.18,1.85,edge,0,0,1.15)); rig.handR.add(sword);

    const handFire=glow(0xf97316);
    for (const hand of [rig.handL,rig.handR]) hand.add(box(.46,.22,.46,handFire,0,.06,0));
    const jets=[box(.22,.75,.22,handFire,-.25,-.15,0),box(.22,.75,.22,handFire,.25,-.15,0)];
    rig.root.add(...jets);

    const chains = new THREE.Group(); rig.root.add(chains);
    const chainMat = new THREE.MeshStandardMaterial({color:0x9ca3af,emissive:0xff4500,emissiveIntensity:1.6,metalness:.8,roughness:.25});
    const chainLinks: THREE.Mesh[]=[];
    for(let i=0;i<12;i++){const link=box(.11,.11,.2,chainMat);link.visible=false;chains.add(link);chainLinks.push(link);}

    const particlesGroup=new THREE.Group(); rig.root.add(particlesGroup);
    const emberMat=new THREE.MeshStandardMaterial({color:0xff6b00,emissive:0xff3300,emissiveIntensity:2.8});
    const coreMat=new THREE.MeshStandardMaterial({color:0xffe066,emissive:0xffaa00,emissiveIntensity:3.5});
    const particles: Array<{mesh:THREE.Mesh;angle:number;radius:number;speed:number;phase:number}>=[];
    const MAX=28;
    for(let i=0;i<MAX;i++){
      const size=i%3===0?.08:.13;
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(size,size,size),i%3===0?coreMat:emberMat);
      particlesGroup.add(mesh); particles.push({mesh,angle:i/MAX*Math.PI*2,radius:.52+(i%4)*.16,speed:.65+(i%5)*.16,phase:i*1.37});
    }
    const baseSkin = new THREE.Color(SKIN);
    const charred = new THREE.Color(0x3a1c14);
    const headMeshes = rig.head.children.filter((child) => child !== hairGroup && child !== skull);
    return (f,time) => {
      const level=f.statuses.find(s=>s.kind==="overheat")?.stacks??0;
      const charging=f.charging?.index===3?f.charging.t:0;
      const hot=Math.min(1,level/3+charging/2);
      const skullMix=Math.min(1,hot*2.4);
      skull.visible=hot>.06;
      skull.scale.setScalar(.001+skullMix*.999);
      hairGroup.visible=hot<.42;
      hairGroup.scale.setScalar(Math.max(.01,1-hot*2.2));
      for(const mesh of headMeshes) mesh.visible=hot<.44;
      jaw.rotation.x = skull.visible ? 0.08 + hot * 0.32 + Math.sin(time * 16) * (0.03 + hot * 0.04) : 0;
      for(const flame of flames){
        const flick=.78+Math.sin(time*17+flame.phase)*.28;
        const stretch=.5+hot*.85+charging*.35;
        flame.mesh.scale.set(.85+Math.sin(time*11+flame.phase)*.15,flick*stretch,.85);
        flame.mesh.position.y=flame.y+(stretch-1)*.12;
      }
      eyeFire.emissiveIntensity=3+hot*2+Math.sin(time*20)*.6;
      eyeCore.emissiveIntensity=3.5+hot*2+Math.cos(time*24)*.5;
      handFire.emissiveIntensity=1.4+level*1.2+charging*1.6+Math.sin(time*14)*.35;
      edge.emissiveIntensity=1.2+hot*2.4+Math.sin(time*18)*.4;
      for(const mat of rig.skinMats){mat.color.copy(baseSkin).lerp(charred,hot*.55);mat.emissive.setRGB(hot*.55,hot*.16,0);}
      const flying=f.statuses.some(s=>s.kind==="voo");
      jets.forEach(j=>{j.visible=flying||hot>.85;j.scale.y=1+Math.sin(time*25)*.18+hot*.3;});
      pipes.forEach((pipe,i)=>{const flame=pipe.children[2];if(flame){flame.visible=flying||hot>.45;flame.scale.set(1,.6+hot*.8+Math.sin(time*22+i*2)*.2,1);}});
      chainMat.emissiveIntensity=1.4+hot*2.6+Math.sin(time*15)*.5;
      for(let i=0;i<chainLinks.length;i++){
        const link=chainLinks[i];if(!link)continue;link.visible=hot>.35;if(!link.visible)continue;
        const t=i/chainLinks.length;const angle=time*2.6+t*Math.PI*2;
        const radius=.85+Math.sin(t*Math.PI*2+time*4)*.16;
        link.position.set(Math.cos(angle)*radius,.55+t*1.55+Math.sin(time*5+i)*.08,Math.sin(angle)*radius);
        link.rotation.set(time*3+i,angle,time*2+i*.5);
      }
      particlesGroup.visible=hot>.02;
      emberMat.emissiveIntensity=2+hot*2.4+Math.sin(time*16)*.4;
      coreMat.emissiveIntensity=2.5+hot*2.8+Math.cos(time*20)*.5;
      for(let i=0;i<particles.length;i++){
        const p=particles[i];if(!p)continue;const active=i<Math.floor(hot*MAX);
        p.mesh.visible=active&&i/MAX<=hot+.05;if(!p.mesh.visible)continue;
        const angle=p.angle+time*(2.2+hot*3.8)+p.phase;
        const rise=(time*p.speed*(.8+hot)+p.phase)%1;
        const radius=p.radius*(1-rise*.32)*(.8+Math.sin(time*5+p.phase)*.15);
        p.mesh.position.set(Math.cos(angle)*radius,.35+rise*(2+hot*.7),Math.sin(angle)*radius);
        p.mesh.rotation.set(time*6+p.phase,angle,time*4);
        p.mesh.scale.setScalar(Math.max(.1,(.5+hot*.95)*(1-rise*.5)));
      }
    };
  },
};
