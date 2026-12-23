import * as THREE from "three";
import { box, plastic, type Rig } from "../rig";

/** Shared block-face details; each look chooses its own markings and smile. */
export function eyes(ctx: CanvasRenderingContext2D, s: number, color: string, smile = false): void {
  for (const x of [0.3, 0.7]) {
    ctx.fillStyle = "#141018";
    ctx.fillRect(s * (x - 0.1), s * 0.4, s * 0.2, s * 0.14);
    ctx.fillStyle = color;
    ctx.fillRect(s * (x - 0.065), s * 0.43, s * 0.13, s * 0.09);
    ctx.fillStyle = "#fff";
    ctx.fillRect(s * (x - 0.06), s * 0.43, s * 0.035, s * 0.035);
  }
  ctx.fillStyle = "#7a4141";
  if (smile) {
    ctx.fillRect(s * 0.28, s * 0.69, s * 0.44, s * 0.14);
    ctx.fillStyle = "#fff6e5";
    ctx.fillRect(s * 0.3, s * 0.7, s * 0.4, s * 0.075);
  } else ctx.fillRect(s * 0.39, s * 0.74, s * 0.22, s * 0.035);
}

/** Broad, hinged locks instead of thin rigid rods. */
export function hair(rig: Rig, color: number, length = 0.55, ponytail = false): THREE.Group {
  const g = new THREE.Group();
  const mat = plastic(color);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.35,8,4,0,Math.PI*2,0,Math.PI*.57),mat);
  crown.position.set(0,.48,0); crown.scale.set(1,0.8,.85);g.add(crown);
  const joints: THREE.Group[][]=[];
  const strands=ponytail?3:5;
  const segments=length>1?6:3;
  const step=length/segments;
  for(let i=0;i<strands;i++) {
    const root=new THREE.Group();
    root.position.set((i-(strands-1)/2)*(ponytail?.065:.115),ponytail?.57:.5,-.24);
    if(ponytail)root.position.z=-.30;
    g.add(root);let parent=root;const chain:THREE.Group[]=[];
    for(let j=0;j<segments;j++) {
      const pivot=new THREE.Group();if(j>0)pivot.position.y=-step;parent.add(pivot);
      const width=(ponytail?.16:.18)*(1-j/(segments+1)*.65);
      const lock=box(width,step*1.08,.10,mat,0,-step/2,0);
      pivot.add(lock);chain.push(pivot);parent=pivot;
    }
    joints.push(chain);
  }
  if(ponytail)g.add(box(.27,.08,.12,plastic(0x6a4b73),0,.55,-.32));
  for(const side of [-1,1]) {
    const fringe=box(.13,.24,.09,mat,side*.2,.49,.23);fringe.rotation.z=side*.2;g.add(fringe);
  }
  rig.head.add(g);
  rig.details.push((f,time,dt)=>{
    const k=1-Math.exp(-9*dt);
    const dash=f.anim.name==="hairdash";
    for(let i=0;i<joints.length;i++)for(let j=0;j<(joints[i]?.length ?? 0);j++) {
      const joint=joints[i]?.[j];if(!joint)continue;
      const back=(j===0 ? .16+Math.min(.9,f.speedNow*.07)+(dash?.85:0) : .04);
      const wind=Math.sin(time*2.5-j*.65+i*.7)*.055;
      joint.rotation.x+=(back+wind-joint.rotation.x)*k;
      joint.rotation.z+=(Math.sin(time*2-j*.8+i)*.06-joint.rotation.z)*k;
    }
  });
  return g;
}

/** Tailored layers keep each silhouette distinct in the same dark-fantasy style. */
export function costume(rig: Rig, id: string, color: number, trim: number): void {
  const cloth=plastic(color);const edge=plastic(trim,{metalness:.35});
  const strong=id==="guts"||id==="bruce";
  if(id==="severino"||id==="darkkano"||id==="draella"||id==="john") {
    const panels:THREE.Mesh[]=[];
    for(const side of [-1,1]) {
      const panel=box(.34,.96,.10,cloth,side*.27,1.01,-.25);
      panel.rotation.z=side*.12;rig.body.add(panel);panels.push(panel);
    }
    rig.details.push((f,time)=>{for(let i=0;i<panels.length;i++){const p=panels[i];if(p)p.rotation.x=.08+f.speedNow*.045+Math.sin(time*2+i)*.035;}});
  }
  for(const arm of [rig.armL,rig.armR]) {
    const cuff=box(strong?.40:.30,.22,.30,edge,0,-.83,0);arm.add(cuff);
    if(strong)arm.add(box(.48,.23,.40,cloth,0,-.1,0));
  }
  const sash=box(.69,.11,.49,edge,0,1.12,.02);rig.body.add(sash);
  if(id==="zahir"||id==="ember") {
    const strap=box(.075,.88,.055,edge,id==="zahir"?-.18:.18,1.7,.235);
    strap.rotation.z=id==="zahir"?-.45:.45;rig.body.add(strap);
  }
}

export function blade(color = 0xdce5ef, length = 1.7, width = 0.17): THREE.Group {
  const g = new THREE.Group();
  const metal = plastic(color, { metalness: 0.8, roughness: 0.25 });
  g.add(box(0.1, 0.1, 0.35, plastic(0x2b1c16), 0, 0, 0.08));
  g.add(box(0.1, 0.45, 0.12, plastic(0xd6ad5c), 0, 0, 0.3));
  g.add(box(0.065, width, length, metal, 0, 0, 0.32 + length / 2));
  return g;
}

export function glow(color: number): THREE.MeshStandardMaterial {
  return plastic(0x15101a, { emissive: color, emissiveIntensity: 1.6 });
}

export function belt(rig: Rig, color = 0x342519): void {
  const m = plastic(color);
  rig.body.add(box(1.04, 0.12, 0.56, m, 0, 1.12, 0));
  rig.body.add(box(0.22, 0.14, 0.04, plastic(0xcbb477, { metalness: 0.7 }), 0, 1.12, 0.3));
}

export function boots(rig: Rig, color: number): void {
  const m = plastic(color);
  for (const leg of [rig.legL, rig.legR]) leg.add(box(0.54, 0.3, 0.58, m, 0, -0.85, 0.025));
}
