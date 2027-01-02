import * as THREE from "three";
import { plastic } from "../rig";
const R=91;
const rand=(n:number)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
/** Bioma aberto de floresta antiga, com vegetação instanciada para manter o custo baixo. */
export function buildRuptura():THREE.Group{
 const g=new THREE.Group();g.name="arena-ruptura-open-world";
 const sky=new THREE.Mesh(new THREE.SphereGeometry(240,20,12),new THREE.MeshBasicMaterial({color:0x111a18,side:THREE.BackSide,fog:false,depthWrite:false}));sky.renderOrder=-10;g.add(sky);
 const ground=new THREE.Mesh(new THREE.CircleGeometry(R,64),plastic(0x334332,{roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;g.add(ground);
 const earth=new THREE.Mesh(new THREE.CylinderGeometry(R+1,R+4,3.8,48),plastic(0x242b24,{roughness:1}));earth.position.y=-1.95;g.add(earth);
 const count=190;const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.42,4.2,5),plastic(0x493a2b,{roughness:1}),count);
 const crown=new THREE.InstancedMesh(new THREE.ConeGeometry(2.8,7,6),plastic(0x263b2d,{roughness:1}),count);
 const crown2=new THREE.InstancedMesh(new THREE.ConeGeometry(2.1,5.2,6),plastic(0x3b5138,{roughness:1}),count);
 const d=new THREE.Object3D();let used=0;
 for(let i=0;i<count*2&&used<count;i++){const a=rand(i*3+1)*Math.PI*2,r=15+rand(i*3+2)*73,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z+9)<13)continue;const s=.72+rand(i*3+3)*.75;
 d.position.set(x,2.1*s,z);d.scale.set(s,s,s);d.rotation.y=rand(i+20)*Math.PI;d.updateMatrix();trunk.setMatrixAt(used,d.matrix);
 d.position.y=5.6*s;d.scale.set(s*1.25,s*1.1,s*1.25);d.updateMatrix();crown.setMatrixAt(used,d.matrix);
 d.position.y=8.2*s;d.scale.set(s,s,s);d.updateMatrix();crown2.setMatrixAt(used,d.matrix);used++;}
 trunk.count=used;crown.count=used;crown2.count=used;trunk.instanceMatrix.needsUpdate=true;crown.instanceMatrix.needsUpdate=true;crown2.instanceMatrix.needsUpdate=true;g.add(trunk,crown,crown2);
 const rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),plastic(0x50554a,{roughness:1,flatShading:true}),90);
 for(let i=0;i<90;i++){const a=rand(i+900)*Math.PI*2,r=8+rand(i+1200)*79,s=.35+rand(i+1500)*1.4;d.position.set(Math.cos(a)*r,s*.38,Math.sin(a)*r);d.rotation.set(rand(i+1800),rand(i+1900)*Math.PI,rand(i+2000));d.scale.set(s*1.3,s*.75,s);d.updateMatrix();rocks.setMatrixAt(i,d.matrix);}rocks.instanceMatrix.needsUpdate=true;g.add(rocks);
 const ruin=new THREE.Group();ruin.name="ruptura-ruina-central";const stone=plastic(0x67685d,{roughness:1});
 for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const h=5+i%3;const pillar=new THREE.Mesh(new THREE.BoxGeometry(1.5,h,1.5),stone);pillar.position.set(Math.cos(a)*9,h/2,Math.sin(a)*9);pillar.rotation.y=-a;ruin.add(pillar);}
 const altar=new THREE.Mesh(new THREE.BoxGeometry(4.2,.7,4.2),new THREE.MeshToonMaterial({color:0x433b49,emissive:0x35213f,emissiveIntensity:.4}));altar.position.y=.35;ruin.add(altar);
 const crystal=new THREE.Mesh(new THREE.OctahedronGeometry(1.8),new THREE.MeshBasicMaterial({color:0x9f70d8,transparent:true,opacity:.88}));crystal.name="ruptura-crystal";crystal.position.y=2.4;ruin.add(crystal);g.add(ruin);
 const mist=new THREE.HemisphereLight(0x8faeaa,0x20251e,.32);mist.name="ruptura-mist";g.add(mist);
 return g;
}
export function updateRuptura(g:THREE.Group,time:number):void{const c=g.getObjectByName("ruptura-crystal");if(c){c.rotation.y=time*.42;c.position.y=2.4+Math.sin(time*1.4)*.18;}const m=g.getObjectByName("ruptura-mist") as THREE.HemisphereLight|undefined;if(m)m.intensity=.29+Math.sin(time*.22)*.035;}
