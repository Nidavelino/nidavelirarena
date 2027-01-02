import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { glow } from "./helpers";

/** Espadashin: espadachim medieval sombrio, cabelo espetado com mecha branca, armadura pesada e capa rasgada. */
export const gutsLook: LookDef = {
  frame: "strong",
  scale: 1.1,
  skin: 0xdfb99f,
  torso: 0x222329,
  arms: 0xdfb99f,
  legs: 0x1c1d22,
  face(ctx, s) {
    ctx.fillStyle = "#dfb99f"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#18181c";
    ctx.fillRect(s * 0.16, s * 0.40, s * 0.24, s * 0.08);
    ctx.fillRect(s * 0.60, s * 0.40, s * 0.24, s * 0.08);
    for (const x of [0.28, 0.72]) {
      ctx.fillStyle = "#1a1412"; ctx.fillRect(s * (x - 0.10), s * 0.48, s * 0.20, s * 0.08);
      ctx.fillStyle = "#e8eef2"; ctx.fillRect(s * (x - 0.07), s * 0.50, s * 0.14, s * 0.05);
      ctx.fillStyle = "#2b2628"; ctx.fillRect(s * (x - 0.02), s * 0.50, s * 0.04, s * 0.05);
    }
    ctx.fillStyle = "#b8896e"; ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.12);
    ctx.fillStyle = "#7a4f3f"; ctx.fillRect(s * 0.38, s * 0.72, s * 0.24, s * 0.04);
    ctx.strokeStyle = "#8f4338"; ctx.lineWidth = s * 0.022;
    ctx.beginPath(); ctx.moveTo(s * 0.32, s * 0.53); ctx.lineTo(s * 0.40, s * 0.57);
    ctx.moveTo(s * 0.84, s * 0.52); ctx.lineTo(s * 0.76, s * 0.60); ctx.stroke();
    ctx.strokeStyle = "#9e1b24"; ctx.lineWidth = s * 0.018;
    ctx.beginPath(); ctx.moveTo(s * 0.11, s * 0.48); ctx.lineTo(s * 0.15, s * 0.58);
    ctx.lineTo(s * 0.11, s * 0.68); ctx.lineTo(s * 0.07, s * 0.58); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = "#17161a";
    for (let i = 0; i < 7; i++) ctx.fillRect(s * (0.05 + i * 0.13), 0, s * 0.11, s * (0.22 + (i % 2) * 0.08));
    ctx.fillStyle = "#e2e4e8";
    ctx.fillRect(s * 0.42, 0, s * 0.1, s * 0.34);
    ctx.fillRect(0, 0, s * 0.12, s * 0.46);
    ctx.fillRect(s * 0.88, 0, s * 0.12, s * 0.46);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#2c2e36"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1d1e24";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * 0.12, s * (0.12 + i * 0.2), s * 0.76, s * 0.05);
    ctx.strokeStyle = "#5c3d26"; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(s * 0.15, s * 0.1); ctx.lineTo(s * 0.85, s * 0.9);
    ctx.moveTo(s * 0.85, s * 0.1); ctx.lineTo(s * 0.15, s * 0.9); ctx.stroke();
    ctx.fillStyle = "#9ba2ae"; ctx.fillRect(s * 0.44, s * 0.42, s * 0.12, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#dfb99f"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#c9c0b1"; ctx.fillRect(0, s * 0.32, s, s * 0.36);
  },
  build(rig) {
    const plateMat = plastic(0x405471, { metalness: 0.38, roughness: 0.45 });
    const darkPlate = plastic(0x1c2b43, { metalness: 0.32, roughness: 0.5 });
    const leatherMat = plastic(0x5c3d26, { roughness: 0.85 });
    const darkLeather = plastic(0x3a2618, { roughness: 0.9 });
    const clothMat = plastic(0x141419, { roughness: 0.95 });
    const bandageMat = plastic(0xc9c0b1, { roughness: 0.9 });
    const metalTrim = plastic(0xd7974c, { metalness: 0.42, roughness: 0.3 });
    const hairBlack = plastic(0x151419);
    const hairWhite = plastic(0xe6e8ed);
    rig.head.add(box(0.62, 0.178, 0.6, hairBlack, 0, 0.66, -0.02));
    rig.head.add(box(0.59, 0.49, 0.16, hairBlack, 0, 0.36, -0.32));
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 4), hairBlack);
      spike.position.set(i * 0.14, 0.761 - Math.abs(i)*.028, -0.04 + Math.abs(i) * 0.03);
      spike.rotation.z = -i * 0.18; spike.rotation.x = -.78; rig.head.add(spike);
    }
    rig.head.add(box(0.12, 0.28, 0.1, hairWhite, -0.028, 0.586, 0.27));
    rig.head.add(box(0.08, 0.12, 0.1, hairWhite, -.061, .462, .276));
    rig.body.add(box(0.86, 0.22, 0.72, clothMat, 0, 2.16, 0.02));
    rig.body.add(box(0.12, 0.12, 0.1, metalTrim, 0, 2.18, 0.36));
    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      arm.add(box(.31,.29,.31, bandageMat, 0, -0.25, 0));
      arm.add(box(0.51, 0.23, 0.51, plateMat, side * 0.06, 0.04, 0));
      arm.add(box(0.47, 0.14, 0.48, darkPlate, side * 0.08, 0.20, 0));
      arm.add(box(0.37, 0.12, 0.4, plateMat, side * 0.12, 0.32, 0));
      for (let r = -1; r <= 1; r++) arm.add(box(0.08, 0.08, 0.08, metalTrim, side * 0.32, 0.08, r * 0.18));
      arm.add(box(0.47, 0.06, 0.47, leatherMat, 0, -0.08, 0));
      arm.add(box(0.47, 0.06, 0.47, leatherMat, 0, -0.38, 0));
    }
    rig.armL.add(box(0.48, 0.38, 0.48, plateMat, 0, -0.68, 0));
    rig.armL.add(box(0.50, 0.08, 0.50, metalTrim, 0, -0.52, 0));
    rig.handL.add(box(.31,.29,.31, darkPlate, 0, -0.02, 0));
    rig.armR.add(box(0.46, 0.14, 0.46, darkLeather, 0, -0.62, 0));
    rig.handR.add(box(.31,.29,.31, darkLeather, 0, -0.02, 0));
    rig.body.add(box(0.98, 0.72, 0.56, darkPlate, 0, 1.66, 0));
    for (let i = 0; i < 3; i++) rig.body.add(box(0.84, 0.14, 0.58, plateMat, 0, 1.42 - i * 0.16, 0.02));
    for (const dir of [-1, 1]) {
      const strap = box(0.11, 0.88, 0.08, leatherMat, dir * 0.08, 1.72, 0.30);
      strap.rotation.z = dir * 0.42; rig.body.add(strap);
    }
    rig.body.add(box(0.18, 0.18, 0.1, metalTrim, 0, 1.72, 0.32));
    rig.body.add(box(1.04, 0.14, 0.60, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.16, 0.62, metalTrim, 0, 1.06, 0.01));
    rig.body.add(box(0.24, 0.30, 0.22, leatherMat, -0.44, 0.92, 0.22));
    rig.body.add(box(0.22, 0.28, 0.20, darkLeather, 0.46, 0.92, 0.20));
    rig.body.add(box(0.34, 0.44, 0.10, darkLeather, 0, 0.80, 0.28));
    for (let i = 0; i < 3; i++) {
      const lace1 = box(0.22, 0.04, 0.03, leatherMat, 0, 0.94 - i * 0.11, 0.34);
      lace1.rotation.z = 0.35;
      const lace2 = box(0.22, 0.04, 0.03, leatherMat, 0, 0.94 - i * 0.11, 0.34);
      lace2.rotation.z = -0.35; rig.body.add(lace1, lace2);
    }
    rig.body.add(box(0.07, 0.26, 0.07, metalTrim, -0.22, 0.86, 0.26));
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.48, 0.36, 0.50, darkPlate, 0, -0.22, 0.02));
      leg.add(box(0.50, 0.14, 0.52, plateMat, 0, -0.34, 0.03));
      leg.add(box(0.50, 0.22, 0.54, plateMat, 0, -0.56, 0.04));
      leg.add(box(0.48, 0.28, 0.50, darkPlate, 0, -0.74, 0.03));
      leg.add(box(0.52, 0.12, 0.54, leatherMat, 0, -0.86, 0.02));
      leg.add(box(0.52, 0.24, 0.60, plateMat, 0, -1.00, 0.06));
      leg.add(box(0.54, 0.10, 0.62, metalTrim, 0, -1.06, 0.07));
    }
    const spark=glow(0x66dfff);
    const steel=plastic(0xb5d3e7);
    for(const side of [-1,1]){
      rig.head.add(box(.063,.31,.37,hairBlack,side*.266,.425,-.055));
      const scale=box(.445,.145,.09,plateMat,side*.235,1.895,.322);
      scale.rotation.z=side*.31;
      rig.body.add(scale);
    }
    const crest=box(.14,.14,.063,spark,0,1.722,.376);
    crest.rotation.z=Math.PI/4;
    rig.body.add(crest);
    const cape=new THREE.Group();
    cape.position.set(0,2.17,-.366);
    rig.body.add(cape);
    const folds:THREE.Group[]=[];
    for(let i=-3;i<=3;i++){
      const fold=new THREE.Group();
      fold.position.x=i*.139;
      const length=1.76-.089*Math.abs(i)-(i%2?.185:0);
      fold.add(box(.179,length,.062,i%2?clothMat:darkPlate,0,-length/2,0));
      if(Math.abs(i)===3) fold.add(box(.036,length,.078,metalTrim,Math.sign(i)*.054,-length/2,0));
      fold.rotation.z=i*.05;
      cape.add(fold);
      folds.push(fold);
    }

    // The blade and both wrists share a grip in torso space.
    const sword=new THREE.Group();
    rig.body.add(sword);
    sword.add(box(.119,.119,1.04,darkLeather,0,0,-.07),
      box(.165,.226,.174,metalTrim,0,0,-.586),
      box(.167,.823,.126,metalTrim,0,0,.431),
      box(.128,.456,2.185,darkPlate,0,0,1.554),
      box(.139,.062,2.232,steel,0,-.234,1.555),
      box(.139,.04,2.232,plateMat,0,.221,1.555));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(1,.476,4),steel);
    tip.rotation.x=Math.PI/2;
    tip.scale.set(.069,1,.262);
    tip.position.z=2.878;
    sword.add(tip);
    for(const sign of [-1,1]){
      const hook=box(.147,.105,.351,metalTrim,0,sign*.356,.527);
      hook.rotation.x=-sign*.61;
      sword.add(hook);
      for(let i=0;i<4;i++){
        const rune=box(.026,.123-i*.016,.123-i*.016,spark,sign*.068,0,.674+i*.382);
        rune.rotation.x=Math.PI/4;
        sword.add(rune);
      }
    }
    const arcs=new THREE.Group();
    arcs.visible=false;
    sword.add(arcs);
    for(const side of [-1,1]){
      const path=Array.from({length:13},(_,i)=>new THREE.Vector3(
        side*(.139+.078*Math.sin(i*5)),.298*Math.sin(i*2.51+side),.41+i*.216));
      const lightning=new THREE.CurvePath<THREE.Vector3>();
      for(let i=1;i<path.length;i++) lightning.add(new THREE.LineCurve3(path[i-1]!,path[i]!));
      arcs.add(new THREE.Mesh(new THREE.TubeGeometry(lightning,32,.018,4,false),spark));
    }
    const sphere=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),spark);
    sphere.position.z=3.09;
    sphere.visible=false;
    sword.add(sphere);
    const desired=new THREE.Quaternion(), angles=new THREE.Euler(0,0,0,"YXZ");
    let initialized=false;
    const down=new THREE.Vector3(0,-1,0), target=new THREE.Vector3();
    function grip(arm:THREE.Group,hand:THREE.Group,z:number){
      target.set(0,0,z).applyQuaternion(sword.quaternion).add(sword.position).sub(arm.position);
      arm.scale.y=target.length()/.95;
      hand.scale.y=1/arm.scale.y;
      arm.quaternion.setFromUnitVectors(down,target.normalize());
    }
    return (f,time,dt)=>{
      const on=f.statuses.some(s=>s.kind==="dragonpower");
      const {name,t,dur}=f.anim;
      const progress=Math.min(1,t/dur);
      const step=(mid:number,width:number)=>THREE.MathUtils.smoothstep(t,mid-width,mid+width);
      const win=f.vars["victory"]===1;
      let yaw=-.94, pitch=-.51, roll=.29, height=1.845, reach=.696;
      if(f.dead){
        pitch=.26; yaw=-1.26; height=1.55;
      }else if(win || f.vars["versus"]===1){
        pitch=-1.07; yaw=-1.21; height=2.036;
      }else if(name==="slash" || name==="slash2"){
        const dir=name==="slash"?1:-1;
        const u=step(.25,.158);
        yaw=dir*(u*2.52-1.26);
        pitch=dir*(u-.53); roll=dir*1.07;
        reach=.72+.18*Math.sin(Math.PI*u);
      }else if(name==="heavy"){
        const u=step(Math.abs(dur-.75)<.001 ? .42 : .25,.121);
        pitch=-1.83+u*2.02; yaw=-.22+.36*u;
        height=2.68-1.04*u; reach=.52+.32*u;
      }else if(name==="spin"){
        pitch=.037; yaw=.04; roll=1.57; reach=.87;
      }else if(name==="dash"){
        pitch=-.49; yaw=-.12; reach=.897;
      }else if(name==="guard"){
        yaw=-1.49; pitch=-.47; roll=1.44; height=1.75;
      }else if(name==="cast" || name==="ult"){
        const fire=name==="ult"?step(.55,.132):0;
        pitch=-1.27+fire*1.42; yaw=-.43*(1-fire); height=2.41-.63*fire;
      }
      const follow=initialized && dt>0 ? 1-Math.exp(-32*dt) : 1;
      initialized=true;
      sword.position.lerp(target.set(-.112,height,reach),follow);
      desired.setFromEuler(angles.set(pitch,yaw,roll,"YXZ"));
      sword.quaternion.slerp(desired,follow);
      grip(rig.armR,rig.handR,.186);
      grip(rig.armL,rig.handL,-.213);
      const speed=Math.min(1,f.speedNow/7);
      const lift=.124+.65*speed+(name==="spin"?.66:0);
      cape.rotation.x=THREE.MathUtils.lerp(cape.rotation.x,lift,follow);
      folds.forEach((fold,i)=>{fold.rotation.x=.071*Math.sin(time*(3+speed*6)+i*.76);});
      arcs.visible=on || name==="cast" || name==="ult";
      arcs.rotation.z=time*10;
      spark.emissiveIntensity=arcs.visible?1.84+.57*Math.sin(time*29):.31;
      sphere.visible=name==="ult" && t<.55 && !win;
      sphere.scale.setScalar(.062+.52*Math.min(1,progress*1.54));
    };
  },
};
