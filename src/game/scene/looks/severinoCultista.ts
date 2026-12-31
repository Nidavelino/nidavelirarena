import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { aimed, glow } from "./helpers";

function drawRune(ctx: CanvasRenderingContext2D, cx: number, cy: number, sz: number, color: string, variant: number) {
  ctx.fillStyle = color;
  const u = sz * 0.16;
  ctx.fillRect(cx - u * 0.5, cy - sz * 0.5, u, sz);
  if (variant % 4 === 0) {
    ctx.fillRect(cx - sz * 0.4, cy - sz * 0.4, sz * 0.6, u);
    ctx.fillRect(cx - sz * 0.4, cy, sz * 0.6, u);
  } else if (variant % 4 === 1) {
    ctx.fillRect(cx - sz * 0.45, cy - sz * 0.35, sz * 0.45, u);
    ctx.fillRect(cx + u * 0.5, cy - sz * 0.1, sz * 0.4, u);
    ctx.fillRect(cx - sz * 0.35, cy + sz * 0.25, sz * 0.7, u);
  } else if (variant % 4 === 2) {
    ctx.beginPath(); ctx.arc(cx, cy, sz * 0.38, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = u; ctx.stroke();
    ctx.fillRect(cx - u * 0.5, cy - sz * 0.55, u, sz * 1.1);
  } else {
    ctx.fillRect(cx - sz * 0.42, cy - sz * 0.32, u, sz * 0.64);
    ctx.fillRect(cx + sz * 0.28, cy - sz * 0.32, u, sz * 0.64);
    ctx.fillRect(cx - sz * 0.35, cy, sz * 0.7, u);
    ctx.fillRect(cx - sz * 0.3, cy + sz * 0.25, sz * 0.6, u);
  }
}

function coatTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = "#4a0b0f"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#260609"; ctx.fillRect(0, 0, s * 0.22, s); ctx.fillRect(s * 0.78, 0, s * 0.22, s); ctx.fillRect(0, s * 0.32, s, s * 0.12);
    const patches: Array<[number, number, number, number, string]> = [
      [0.28,0.08,0.22,0.20,"#781218"],[0.54,0.06,0.20,0.22,"#8c1816"],[0.12,0.46,0.24,0.22,"#54381e"],[0.38,0.48,0.24,0.20,"#6e5522"],[0.64,0.44,0.24,0.24,"#5c1014"],[0.20,0.72,0.26,0.22,"#3b1612"],[0.52,0.70,0.30,0.24,"#7a1014"]
    ];
    for (const [px,py,pw,ph,col] of patches) {
      ctx.fillStyle = col; ctx.fillRect(s*px,s*py,s*pw,s*ph); ctx.fillStyle = "#0c0506";
      for (let i=0;i<6;i++) { ctx.fillRect(s*(px+i*(pw/6)),s*py,s*0.015,s*0.02); ctx.fillRect(s*(px+i*(pw/6)),s*(py+ph),s*0.015,s*0.02); }
    }
    const colors = ["#f8e8e8","#fca5a5","#fde047","#e2e8f0","#f472b6"];
    const coords: Array<[number,number,number,number]> = [[.20,.18,.14,0],[.42,.16,.16,1],[.68,.16,.15,2],[.34,.42,.15,3],[.60,.38,.16,4],[.24,.64,.14,1],[.50,.64,.16,0],[.76,.62,.14,2]];
    for (const [x,y,z,v] of coords) drawRune(ctx,s*x,s*y,s*z,colors[v%colors.length]!,v);
    ctx.strokeStyle="#fbcfe8"; ctx.lineWidth=s*.024; ctx.beginPath(); ctx.ellipse(s*.40,s*.84,s*.09,s*.045,0,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle="#f472b6"; ctx.beginPath(); ctx.arc(s*.40,s*.84,s*.025,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle="#fed7aa"; ctx.beginPath(); ctx.arc(s*.64,s*.82,s*.07,0,Math.PI*2); ctx.stroke();
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;ctx.beginPath();ctx.moveTo(s*.64+Math.cos(a)*s*.08,s*.82+Math.sin(a)*s*.08);ctx.lineTo(s*.64+Math.cos(a)*s*.12,s*.82+Math.sin(a)*s*.12);ctx.stroke();}
    ctx.fillStyle="#181416";ctx.fillRect(s*.16,s*.46,s*.68,s*.05);ctx.fillStyle="#9ca3af";
    for(let i=0;i<6;i++)ctx.fillRect(s*(.20+i*.11),s*.47,s*.035,s*.035);
  });
}

function sleeveTexture(): THREE.CanvasTexture {
  return canvasTexture(128,(ctx,s)=>{
    ctx.fillStyle="#6b0f14";ctx.fillRect(0,0,s,s);ctx.fillStyle="#2b070a";ctx.fillRect(0,s*.42,s,s*.16);
    ctx.fillStyle="#8c161b";ctx.fillRect(s*.08,s*.10,s*.36,s*.26);ctx.fillRect(s*.52,s*.62,s*.38,s*.26);
    drawRune(ctx,s*.30,s*.24,s*.26,"#f8e8e8",0);drawRune(ctx,s*.68,s*.22,s*.24,"#fca5a5",1);drawRune(ctx,s*.72,s*.74,s*.24,"#f8e8e8",3);drawRune(ctx,s*.30,s*.74,s*.22,"#fde047",2);
  });
}

function fireHemTexture(): THREE.CanvasTexture {
  return canvasTexture(256,(ctx,s)=>{
    ctx.fillStyle="#2e0608";ctx.fillRect(0,0,s,s*.25);ctx.fillStyle="#7a0e12";ctx.fillRect(0,s*.20,s,s*.30);
    const layer=(color:string,baseY:number,heightScale:number,offset:number)=>{
      ctx.fillStyle=color;ctx.fillRect(0,baseY,s,s-baseY);
      for(let x=0;x<s;x+=16){const h=s*heightScale*(.55+.45*Math.abs(Math.sin(x/s*14+offset)));ctx.beginPath();ctx.moveTo(x,baseY+8);ctx.lineTo(x+8,baseY-h);ctx.lineTo(x+16,baseY+8);ctx.closePath();ctx.fill();}
    };
    layer("#dc2626",s*.62,.42,.4);layer("#f97316",s*.74,.34,1.6);layer("#facc15",s*.86,.24,2.8);layer("#fef08a",s*.95,.12,4);
  });
}

export const severinoCultistaLook: LookDef = {
  frame:"slender", scale:1.22, skin:0x14090b, torso:0x4a0b0f, arms:0x6b0f14, legs:0x1c0a0c,
  face(ctx,s){
    ctx.fillStyle="#120709";ctx.fillRect(0,0,s,s);ctx.fillStyle="#090405";ctx.fillRect(0,0,s,s*.34);ctx.fillRect(0,s*.84,s,s*.16);
    ctx.fillStyle="rgba(180,35,15,.30)";ctx.fillRect(s*.26,s*.68,s*.48,s*.16);
    for(const x of [.30,.70]){ctx.fillStyle="#450a0a";ctx.fillRect(s*(x-.14),s*.40,s*.28,s*.16);ctx.fillStyle="#ff2a00";ctx.fillRect(s*(x-.12),s*.43,s*.24,s*.11);ctx.fillStyle="#ff9900";ctx.fillRect(s*(x-.09),s*.45,s*.18,s*.08);ctx.fillStyle="#fff7cc";ctx.fillRect(s*(x-.04),s*.47,s*.08,s*.05);}
    ctx.fillStyle="#090405";ctx.beginPath();ctx.moveTo(s*.14,s*.42);ctx.lineTo(s*.46,s*.48);ctx.lineTo(s*.46,s*.54);ctx.lineTo(s*.14,s*.50);ctx.fill();
    ctx.beginPath();ctx.moveTo(s*.86,s*.42);ctx.lineTo(s*.54,s*.48);ctx.lineTo(s*.54,s*.54);ctx.lineTo(s*.86,s*.50);ctx.fill();
  },
  chest(ctx,s){
    ctx.fillStyle="#3b080c";ctx.fillRect(0,0,s,s);ctx.fillStyle="#180608";ctx.fillRect(0,0,s,s*.18);ctx.fillStyle="#7a1116";ctx.fillRect(s*.18,s*.20,s*.28,s*.26);ctx.fillRect(s*.54,s*.22,s*.26,s*.24);
    drawRune(ctx,s*.32,s*.33,s*.18,"#f8e8e8",0);drawRune(ctx,s*.67,s*.34,s*.18,"#fca5a5",2);
    ctx.strokeStyle="#181416";ctx.lineWidth=s*.075;ctx.beginPath();ctx.moveTo(s*.20,s*.14);ctx.lineTo(s*.80,s*.76);ctx.stroke();ctx.fillStyle="#cbd5e1";
    for(let i=0;i<5;i++){const t=i/4;ctx.fillRect(s*(.24+t*.50),s*(.18+t*.54),s*.045,s*.045);}
    ctx.fillStyle="#14090b";ctx.fillRect(0,s*.80,s,s*.20);
  },
  sleeve(ctx,s){
    ctx.fillStyle="#6b0f14";ctx.fillRect(0,0,s,s);ctx.fillStyle="#2b070a";ctx.fillRect(0,s*.46,s,s*.14);
    drawRune(ctx,s*.35,s*.26,s*.24,"#f8e8e8",1);drawRune(ctx,s*.68,s*.72,s*.22,"#fde047",3);ctx.fillStyle="#120709";ctx.fillRect(0,s*.84,s,s*.16);
  },
  build(rig){
    const steel=plastic(0xb8c0cc,{metalness:.82,roughness:.25}), darkIron=plastic(0x1a181c,{metalness:.7,roughness:.35});
    const coatMat=plastic(0xffffff,{map:coatTexture(),roughness:.82}), sleeveMat=plastic(0xffffff,{map:sleeveTexture(),roughness:.82});
    const dark=plastic(0x180709,{roughness:.9}), hatMat=plastic(0x1a1a20,{roughness:.82}), hatDark=plastic(0x101014,{roughness:.88}), boots=plastic(0x4a0c10,{roughness:.8});
    const fireMat=new THREE.MeshStandardMaterial({map:fireHemTexture(),emissive:new THREE.Color(0xff5500),emissiveMap:fireHemTexture(),emissiveIntensity:1.8,roughness:.6});
    const eyes=new THREE.MeshStandardMaterial({color:0xffcc66,emissive:0xff3300,emissiveIntensity:3.4,roughness:.1});
    rig.head.add(box(.16,.08,.06,eyes,-.14,.34,.33),box(.16,.08,.06,eyes,.14,.34,.33),box(.72,.46,.10,dark,0,.36,.30));
    const hat=new THREE.Group();hat.position.set(0,.62,.02);hat.rotation.z=-.06;rig.head.add(hat);
    hat.add(box(1.16,.09,1.08,hatMat),box(1.04,.05,.96,hatDark,0,.05,0));
    const tiers:Array<[number,number,number,number,number,number]>=[[.64,.20,.60,0,.14,-.02],[.56,.20,.52,.02,.32,-.04],[.48,.20,.44,.05,.50,-.06],[.40,.20,.36,.09,.68,-.08],[.32,.20,.28,.14,.86,-.10],[.24,.18,.20,.20,1.02,-.12],[.16,.16,.14,.27,1.16,-.14]];
    for(const [w,h,d,x,y,z] of tiers)hat.add(box(w,h,d,y<.4?hatMat:hatDark,x,y,z));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(.11,.26,4),hatDark);tip.position.set(.33,1.32,-.16);tip.rotation.z=-.35;hat.add(tip);
    rig.head.add(box(.76,.16,.70,dark,0,.52,-.04));
    for(const side of [-1,1]){
      const collar=box(.18,.28,.46,dark,side*.34,1.96,.02);collar.rotation.z=-side*.22;rig.body.add(collar);
    }
    rig.body.add(box(.76,.22,.16,dark,0,1.94,-.24),box(.94,.86,.56,coatMat,0,1.54,0));
    for(const side of [-1,1]){
      const arm=side<0?rig.armR:rig.armL;arm.add(box(.58,.24,.58,plastic(0x4a0b0f),side*.06,.08,0),box(.54,.14,.54,dark,side*.12,-.04,0));
      for(const [sx,sz,rot] of [[.24,0,-.45],[.12,.20,-.25],[.12,-.20,-.25]] as const){const sp=new THREE.Mesh(new THREE.ConeGeometry(.055,.20,4),steel);sp.position.set(side*sx,.20,sz);sp.rotation.z=side*rot;arm.add(sp);}
      arm.add(box(.50,.42,.50,sleeveMat,0,-.34,0));
    }
    for(const hand of [rig.handL,rig.handR]){
      hand.add(box(.44,.24,.44,dark,0,.10,0));
      for(const z of [-.16,0,.16]){const a=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,4),steel);a.position.set(0,.24,z);hand.add(a);const b=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,4),steel);b.position.set(0,-.04,z);b.rotation.x=Math.PI;hand.add(b);}
      hand.add(box(.36,.12,.36,darkIron,0,-.08,.04));
    }
    rig.body.add(box(.98,.14,.60,dark,0,1.12,0),box(.18,.16,.62,steel,0,1.12,.01));
    const panels:THREE.Mesh[]=[];
    for(const ang of [-.45,-.15,.15,.45]){
      const x=Math.sin(ang)*.42,z=Math.cos(ang)*.32;const upper=box(.28,.52,.07,coatMat,x,.90,z);upper.rotation.y=ang;upper.rotation.x=-.10;rig.body.add(upper);
      const fire=box(.29,.56,.08,fireMat,x*1.18,.42,z*1.18);fire.rotation.y=ang;fire.rotation.x=.14;rig.body.add(fire);panels.push(fire);
    }
    const back=box(.86,.54,.08,coatMat,0,.90,-.30);back.rotation.x=.08;rig.body.add(back);
    const backFire=box(.90,.56,.08,fireMat,0,.42,-.34);backFire.rotation.x=-.12;rig.body.add(backFire);panels.push(backFire);
    for(const leg of [rig.legL,rig.legR]){
      leg.add(box(.48,.46,.50,boots,0,-.64,.02),box(.50,.16,.54,dark,0,-.90,.04));
      for(const y of [-.54,-.68])for(const x of [-.16,0,.16])leg.add(box(.07,.07,.05,steel,x,y,.27));
      for(const x of [-.16,.16]){const sp=new THREE.Mesh(new THREE.ConeGeometry(.045,.15,4),steel);sp.position.set(x,-.78,.30);sp.rotation.x=Math.PI/2;leg.add(sp);}
      for(const y of [-.58,-.76]){const sp=new THREE.Mesh(new THREE.ConeGeometry(.045,.15,4),steel);sp.position.set(.28,y,.06);sp.rotation.z=-Math.PI/2;leg.add(sp);}
    }
    const sniper=new THREE.Group(), metal=plastic(0x1e1a1e,{metalness:.8,roughness:.3}), rune=glow(0xff3300);
    sniper.add(box(.14,.24,1.4,metal,0,0,.5),box(.10,.10,1,metal,0,0,1.6),box(.25,.32,.45,dark,0,-.12,-.2),box(.16,.16,.55,metal,0,.25,.45),box(.12,.12,.04,rune,0,.25,.75));
    rig.handR.add(aimed(sniper));
    return (f,time)=>{
      fireMat.emissiveIntensity=1.7+Math.sin(time*8)*.4;eyes.emissiveIntensity=3+Math.sin(time*10)*.7;
      panels.forEach((p,i)=>{p.rotation.x=(i%2===0?.12:-.12)+Math.min(.25,f.speedNow*.03);});
      hat.rotation.z=-.06+Math.sin(time*1.8)*.02;
      sniper.visible=f.anim.name==="shoot"||f.vars["versus"]===1||(f.summon&&f.anim.name!=="slash");
      if(f.summon)for(const m of rig.skinMats)m.color.set(0x7f1d1d);
    };
  },
};
