import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, blade, blocking, eyes, glow, ward } from "./helpers";

/** Brunj: a tall green orc with white hair combed back, round gold glasses, a white pirate coat and a moonlight greatsword. */
export const brunjLook: LookDef = {
  frame: "strong",
  scale: 1.26,
  skin: 0x4f8f3d,
  torso: 0xf1ede4,
  arms: 0xf1ede4,
  legs: 0x3b2a1e,
  face(ctx, s) {
    eyes(ctx, s, "#fde68a", true);
    ctx.fillStyle="#eef4ff";
    for (const x of [.18,.59]) ctx.fillRect(s*x,s*.285,s*.225,s*.045);
  },
  chest(ctx, s) {
    // The coat hangs open over a pale shirt; gold buttons down both edges.
    ctx.fillStyle = "#d9d2c2";
    ctx.beginPath();
    ctx.moveTo(s * 0.26, 0);
    ctx.lineTo(s * 0.74, 0);
    ctx.lineTo(s * 0.62, s);
    ctx.lineTo(s * 0.38, s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#4f8f3d";
    ctx.beginPath();
    ctx.moveTo(s * 0.38, 0);
    ctx.lineTo(s * 0.5, s * 0.2);
    ctx.lineTo(s * 0.62, 0);
    ctx.fill();
    ctx.fillStyle = "#d6ad5c";
    for (const y of [0.16, 0.34, 0.52, 0.7, 0.88]) {
      ctx.fillRect(s * 0.15, s * y, s * 0.07, s * 0.07);
      ctx.fillRect(s * 0.78, s * y, s * 0.07, s * 0.07);
    }
    ctx.fillRect(s * 0.24, 0, s * 0.03, s);
    ctx.fillRect(s * 0.73, 0, s * 0.03, s);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#d6ad5c";
    ctx.fillRect(0, s * 0.8, s, s * 0.12);
    ctx.fillRect(0, s * 0.06, s, s * 0.04);
  },
  build(rig) {
    const gold = plastic(0xdaa34b), pearl = plastic(0xfff4d9), midnight = plastic(0x182442);
    const leather = plastic(0x48252a), wine = plastic(0x9e273c), jade = plastic(0x518842);
    const silver = plastic(0xd5e2f1), moon = glow(0x58caff);
    const star = (parent: THREE.Object3D,x:number,y:number,z:number,size:number) => {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(size), moon);
      gem.scale.y=1.5;
      gem.position.set(x,y,z);
      parent.add(gem);
    };
    // Swept white crest, sideburns and a short tied mane.
    rig.head.add(box(.59,.12,.58,pearl,0,.607,-.04),box(.56,.46,.19,silver,0,.38,-.26),
      box(.088,.028,.035,gold,0,.33,.273));
    for (let i=-2;i<=2;i++){
      const lock=box(.129,.177,.57,i%2===0?pearl:silver,i*.111,.694-Math.abs(i)*.036,-.105);
      lock.rotation.x=.34;
      rig.head.add(lock);
    }
    const mane=new THREE.Group();
    mane.position.set(0,.48,-.36);
    mane.add(box(.235,.145,.2,gold),box(.269,.58,.238,pearl,0,-.333,-.058));
    rig.head.add(mane);
    const tails=new THREE.Group();
    tails.position.set(0,1.25,-.29);
    rig.body.add(tails);
    for(const side of [-1,1]){
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.094,.318,5),jade);
      ear.position.set(side*.35,.34,0);
      ear.rotation.z=-side*1.21;
      const tusk = new THREE.Mesh(new THREE.ConeGeometry(.047,.177,6),pearl);
      tusk.position.set(side*.132,.173,.268);
      tusk.rotation.z=-side*.17;
      const rim=new THREE.Mesh(new THREE.TorusGeometry(.087,.014,5,16),gold);
      rim.position.set(side*.111,.334,.279);
      rig.head.add(ear,tusk,rim,box(.063,.284,.28,silver,side*.26,.425,-.058),
        box(.164,.023,.036,gold,side*.192,.35,.241));
      const lapel=box(.143,.812,.084,midnight,side*.205,1.845,.241);
      lapel.rotation.z=-side*.32;
      const piping=box(.03,.797,.096,gold,side*.26,1.845,.242);
      piping.rotation.z=lapel.rotation.z;
      rig.body.add(lapel,piping,box(.18,.31,.54,midnight,side*.383,2.239,-.093));
      const arm=side>0?rig.armL:rig.armR;
      arm.add(box(.558,.143,.565,midnight,0,.028,0),box(.582,.062,.588,gold,0,.095,0),
        box(.38,.295,.385,midnight,0,-.788,0),box(.404,.067,.401,gold,0,-.668,0),
        box(.39,.052,.391,gold,0,-.906,0));
      for(let i=-1;i<=1;i++) arm.add(box(.067,.19,.082,gold,side*.266,-.087,i*.161));
      const leg=side>0?rig.legL:rig.legR;
      leg.add(box(.43,.49,.48,leather,0,-.85,0),box(.46,.118,.51,midnight,0,-.615,0),
        box(.454,.061,.508,gold,0,-.683,0),box(.438,.157,.586,midnight,0,-1.03,.05));
      const tail=box(.505,1.02,.116,pearl,side*.302,-.47,0);
      tail.rotation.z=side*.153;
      const border=box(.062,1.02,.131,gold,side*.534,-.47,0);
      border.rotation.z=tail.rotation.z;
      tails.add(tail,border);
    }
    rig.body.add(box(.921,.21,.54,wine,0,1.32,0),box(.96,.127,.57,leather,0,1.21,0),
      box(.22,.177,.065,gold,0,1.23,.298),box(.76,.44,.12,midnight,0,2.033,-.232));
    const compass=new THREE.Mesh(new THREE.TorusGeometry(.216,.025,5,20),gold);
    compass.position.set(0,1.874,-.302);
    rig.body.add(compass);
    star(rig.body,0,1.874,-.324,.144);
    star(rig.body,0,1.23,.343,.072);
    star(rig.head,-.346,.206,.03,.044);

    // Faceted moonsteel blade with a bright cutting edge and a compass guard.
    const sword=new THREE.Group();
    sword.add(box(.117,.117,.714,leather,0,0,.013),box(.156,.832,.14,gold,0,0,.373),
      box(.142,.384,2.03,midnight,0,0,1.45),box(.151,.078,2.078,moon,0,-.19,1.46),
      box(.152,.043,2.04,silver,0,.189,1.45));
    const tip=new THREE.Mesh(new THREE.ConeGeometry(1,.55,4),moon);
    tip.scale.set(.084,1,.224);
    tip.rotation.x=Math.PI/2;
    tip.position.z=2.725;
    sword.add(tip);
    for(const side of [-1,1]){
      const hook=box(.152,.117,.318,gold,0,.39*side,.455);
      hook.rotation.x=-side*.46;
      sword.add(hook);
      for(let i=0;i<3;i++) star(sword,.082*side,0,.655+i*.368,.081-i*.014);
    }
    star(sword,0,0,-.342,.119);
    rig.handR.add(sword);

    ward(rig,"portal",0x60a5fa,0x070b1f);
    const orbit=new THREE.Group();
    orbit.position.set(0,1.55,.88);
    orbit.visible=false;
    rig.body.add(orbit);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      star(orbit,.81*Math.cos(angle),.81*Math.sin(angle),0,i%2?.041:.079);
    }
    const gateway=new THREE.Mesh(new THREE.TorusGeometry(.87,.055,5,32),moon);
    gateway.rotation.x=-Math.PI/2;
    gateway.position.y=.09;
    gateway.visible=false;
    rig.root.add(gateway);
    sword.rotation.y=-.78;
    return (f,time,dt)=>{
      const speed=Math.min(1,f.speedNow/7);
      const guarding=blocking(f);
      const action=f.anim.name;
      rig.body.visible=!(action==="vanish" && f.anim.t>.3);
      tails.rotation.x=.123+speed*.44+.04*Math.sin(time*2);
      mane.rotation.x=.16+speed*.36+.057*Math.sin(time*2.6);
      sword.visible=!guarding && action!=="ult";
      sword.rotation.y=THREE.MathUtils.damp(sword.rotation.y,action==="idle"?-.78:0,18,dt);
      gateway.visible=action==="vanish";
      if(gateway.visible) gateway.scale.setScalar(.08+Math.sin(Math.PI*Math.min(1,f.anim.t/f.anim.dur)));
      orbit.visible=guarding || action==="ult";
      orbit.position.set(0,guarding?1.55:2.6,guarding?.88:-.59);
      orbit.scale.setScalar(guarding?1:1.62);
      orbit.rotation.z=-time*1.62;
      moon.emissiveIntensity=(action==="heavy" || action==="ult"?2.4:1.24)+Math.sin(time*4)*.34;
    };
  },
};

/** Misty: Draella's mirror with very long black hair and all-black eyes, in night blue with a pale yellow V and a dark cape. */
export const mistyLook: LookDef = {
  frame: "slender",
  scale: 1.02,
  skin: 0xf1e2d6,
  torso: 0x202348,
  arms: 0xf1e2d6,
  legs: 0x1d1c28,
  face(ctx, s) {
    // Eyes that are black all the way through: no iris, no shine.
    ctx.fillStyle = "#050507";
    for (const x of [0.3, 0.7]) ctx.fillRect(s * (x - 0.11), s * 0.39, s * 0.22, s * 0.16);
    for(const side of [-1,1]){
      ctx.fillStyle = "#301f39";
      ctx.fillRect(s*(side<0?.17:.59),s*.32,s*.24,s*.036);
      ctx.fillStyle = "#c18a39";
      ctx.fillRect(s*(.48+side*.24),s*.575,s*.043,s*.088);
    }
    ctx.fillStyle = "#7a4141";
    ctx.fillRect(s * 0.39, s * 0.74, s * 0.22, s * 0.035);
  },
  chest(ctx, s) {
    ctx.strokeStyle = "#ffda77";
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.moveTo(s * 0.15, s * 0.1);
    ctx.lineTo(s * 0.5, s * 0.55);
    ctx.lineTo(s * 0.85, s * 0.1);
    ctx.stroke();
  },
  build(rig) {
    const gold = plastic(0xe6b554), night = plastic(0x202348), blue = plastic(0x414886);
    const ink = plastic(0x0d0b1c), violet = plastic(0x27203c), pale = plastic(0xf1e2d6);
    const light = glow(0xffdc72);
    const jewel = (parent: THREE.Object3D, x:number,y:number,z:number,r:number) => {
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(r),light);
      gem.position.set(x,y,z);
      gem.scale.y=1.48;
      parent.add(gem);
    };
    // Split mantle and long central locks with separate shoulder and neck pivots.
    const cloak = new THREE.Group(), locks = new THREE.Group();
    cloak.position.set(0,2.1,-.27);
    locks.position.set(0,.57,-.31);
    rig.body.add(cloak);
    rig.head.add(locks);
    rig.head.add(box(.61,.15,.6,ink,0,.61,-.015),box(.48,.08,.49,ink,0,.705,-.02));
    locks.add(box(.55,1.78,.23,ink,0,-.82,-.1));
    const fringe=box(.34,.135,.08,violet,-.105,.535,.271);
    fringe.rotation.z=.22;
    rig.head.add(fringe);
    jewel(rig.head,0,.478,.333,.043);
    for (const side of [-1,1]) {
      rig.head.add(box(.09,.48,.39,ink,side*.264,.37,-.084));
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.099,.42,4),pale);
      ear.position.set(side*.412,.364,0);
      ear.rotation.z=-side*1.14;
      rig.head.add(ear);
      jewel(rig.head,side*.394,.232,.054,.048);
      const circlet=box(.31,.044,.06,gold,side*.145,.532,.307);
      circlet.rotation.z=side*.26;
      rig.head.add(circlet,box(.089,.79,.158,ink,side*.286,.23,.17));
      const strand=box(.16,2.06,.155,violet,side*.217,-.947,-.17);
      strand.rotation.z=side*.054;
      locks.add(strand);
      const panel=box(.57,1.63,.085,blue,side*.366,-.805,0);
      panel.rotation.z=side*.172;
      const trim=box(.04,1.62,.096,gold,side*.623,-.758,0);
      trim.rotation.z=panel.rotation.z;
      cloak.add(panel,trim);
      const pauldron=box(.46,.213,.474,blue,side*.026,-.056,0);
      pauldron.rotation.z=-side*.17;
      const arm=side>0?rig.armL:rig.armR;
      arm.add(pauldron,box(.452,.05,.482,gold,0,-.155,0),
        box(.321,.358,.32,night,0,-.768,0),box(.34,.075,.34,gold,0,-.615,0),
        box(.32,.05,.33,gold,0,-.91,0));
      const leg=side>0?rig.legL:rig.legR;
      leg.add(box(.416,.56,.436,night,0,-.768,0),
        box(.43,.064,.45,gold,0,-.52,0),box(.421,.16,.54,ink,0,-1.02,.05));
      const sash=box(.21,.75,.51,blue,side*.354,.854,0);
      sash.rotation.z=side*.18;
      rig.body.add(sash);
    }
    rig.body.add(box(.81,.16,.535,night,0,1.215,0),box(.83,.042,.542,gold,0,1.28,0));
    jewel(rig.body,0,1.23,.293,.093);
    jewel(rig.body,0,1.71,.241,.069);
    const bow=new THREE.Group();
    const thread=plastic(0xfff4cf);
    bow.add(box(.11,.42,.12,night,0,0,.04));
    const strings: THREE.Mesh[]=[];
    for(const side of [-1,1]){
      const curve=new THREE.CatmullRomCurve3([
        new THREE.Vector3(0,side*.16,.04),new THREE.Vector3(0,side*.45,.17),
        new THREE.Vector3(0,side*.87,-.14),new THREE.Vector3(0,side*1.11,-.105)]);
      bow.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.051,6,false),gold));
      const edge=new THREE.Mesh(new THREE.TubeGeometry(curve,12,.023,5,false),light);
      edge.position.z=.047;
      bow.add(edge);
      jewel(bow,0,side*.45,.18,.09);
      const string=box(.014,1,.014,thread);
      bow.add(string);
      strings.push(string);
    }
    rig.handL.add(aimed(bow));
    const sword=blade(0xffebb7,.87,.14);
    rig.handR.add(sword);
    const tip = new THREE.Vector3(), nock = new THREE.Vector3(), up = new THREE.Vector3(0,1,0), forward = new THREE.Vector3(0,0,1);
    const arrow=box(.036,.036,1.32,light);
    bow.add(arrow);
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.68,.023,5,40),light);
    halo.position.set(0,2.65,-.58);
    halo.visible=arrow.visible=false;
    rig.body.add(halo);
    ward(rig,"pane",0xfde68a,0xfbbf24);
    return (f,time)=>{
      const shooting=f.anim.name==="shoot";
      const casting=f.anim.name==="cast" || f.anim.name==="ult";
      const draw=shooting ? Math.sin(Math.PI*Math.min(1,f.anim.t/f.anim.dur)) : 0;
      if (shooting) {
        rig.armL.rotation.set(-1.53,0,.03);
        rig.armR.rotation.set(-1.5+.48*draw,0,.78+.43*draw);
      }
      bow.rotation.set(Math.PI/2,shooting?0:-.27,shooting?-.18:.48);
      nock.set(0,0,-.255);
      if (shooting) bow.worldToLocal(rig.handR.getWorldPosition(nock));
      strings.forEach((strand,i)=>{
        tip.set(0,i===0?-1.11:1.11,-.105);
        strand.position.lerpVectors(nock,tip,.5);
        tip.sub(nock);
        strand.scale.y=tip.length();
        strand.quaternion.setFromUnitVectors(up,tip.normalize());
      });
      arrow.visible=shooting;
      arrow.position.copy(nock).multiplyScalar(.5 - .23/Math.max(.01,nock.length()));
      arrow.scale.z=(nock.length()+.46)/1.32;
      arrow.quaternion.setFromUnitVectors(forward,tip.copy(nock).negate().normalize());
      sword.visible=!shooting && !casting;
      halo.visible=casting;
      const speed=Math.min(1,f.speedNow/8);
      locks.rotation.set(.21+speed*.4,0,.045*Math.sin(time*2.2));
      cloak.rotation.x=.085+speed*.31+.035*Math.sin(time*3);
      light.emissiveIntensity=1.05+draw+(casting?1:.18*Math.sin(time*4));
    };
  },
};

/** Lúcifer: 1ª fase com sobretudo branco longo, cabelo vermelho preso, sem auréola e sem espada; 2ª fase sem camisa, cabelo solto, asas abertas e aura carmesim. */
export const luciferLook: LookDef = {
  frame: "balanced",
  scale: 1.14,
  skin: 0xf1ddcc,
  torso: 0xf1ddcc,
  arms: 0xf1ddcc,
  legs: 0xe8e4dc,
  face(ctx, s) {
    eyes(ctx, s, "#fbbf24");
    // Sobrancelhas fechadas
    ctx.fillStyle = "#6e0d1e";
    ctx.save();
    ctx.translate(s * 0.27, s * 0.35);
    ctx.rotate(0.18);
    ctx.fillRect(-s * 0.1, -s * 0.02, s * 0.22, s * 0.032);
    ctx.restore();
    ctx.save();
    ctx.translate(s * 0.73, s * 0.35);
    ctx.rotate(-0.18);
    ctx.fillRect(-s * 0.12, -s * 0.02, s * 0.22, s * 0.032);
    ctx.restore();
    // Marca vermelha fina sob o olho direito
    ctx.fillStyle = "#9b111e";
    ctx.fillRect(s * 0.69, s * 0.54, s * 0.026, s * 0.13);
    ctx.fillRect(s * 0.66, s * 0.61, s * 0.08, s * 0.02);
  },
  chest(ctx, s) {
    // Peitoral exposto na 2ª fase com a cruz carmesim brilhante
    ctx.strokeStyle = "#dc143c";
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.1);
    ctx.lineTo(s * 0.5, s * 0.8);
    ctx.moveTo(s * 0.25, s * 0.3);
    ctx.lineTo(s * 0.75, s * 0.3);
    ctx.stroke();
    ctx.strokeStyle = "#c9b3a1";
    ctx.lineWidth = s * 0.02;
    for (const y of [0.55, 0.68, 0.81]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.34, s * y);
      ctx.lineTo(s * 0.66, s * y);
      ctx.stroke();
    }
  },
  build(rig) {
    const white = plastic(0xfff5de), shadow = plastic(0xd3c7bb);
    const wine = plastic(0x671129), ruby = plastic(0xb81632), scarlet = plastic(0xe43842);
    const gold = plastic(0xe8b75b), onyx = plastic(0x211727), ivory = glow(0xffedac);
    const ember = glow(0xf51d3f);
    function group(parent: THREE.Object3D, x=0, y=0, z=0) {
      const g = new THREE.Group();
      g.position.set(x,y,z);
      parent.add(g);
      return g;
    }
    function gem(parent: THREE.Object3D,x:number,y:number,z:number,size:number) {
      const stone = new THREE.Mesh(new THREE.OctahedronGeometry(size),ember);
      stone.position.set(x,y,z);
      stone.scale.y=1.42;
      parent.add(stone);
    }

    // Keep the brow clear in both forms, changing only the length behind it.
    rig.head.add(box(.595,.146,.59,ruby,0,.605,-.02),box(.55,.48,.18,wine,0,.385,-.243));
    const pony=group(rig.head,0,.596,-.344);
    pony.add(box(.241,.172,.219,gold),box(.27,1.26,.225,ruby,0,-.61,-.056),
      box(.122,1.13,.076,scarlet,.032,-.56,-.166));
    const mane=group(rig.head,0,.54,-.295);
    mane.visible=false;
    for(let i=-3;i<=3;i++){
      const len=1.93-Math.abs(i)*.232;
      const strand=box(.145,len,.202,i%2?ruby:wine,i*.137,-len*.46,-.093);
      strand.rotation.z=i*.061;
      mane.add(strand);
    }
    const coat=group(rig.body), tails=group(coat,0,1.25,-.29);
    const sleeves: THREE.Group[]=[];
    const fallen=group(rig.body);
    fallen.visible=false;
    coat.add(box(.899,1.066,.491,white,0,1.707,0),box(.238,.95,.065,onyx,0,1.79,.25),
      box(.92,.228,.36,wine,0,2.232,-.14));
    const brooch=box(.204,.204,.061,gold,0,1.926,.328);
    brooch.rotation.z=Math.PI/4;
    coat.add(brooch);
    gem(coat,0,1.928,.371,.087);
    rig.body.add(box(.946,.168,.54,onyx,0,1.24,0),box(.956,.036,.561,gold,0,1.305,0),
      box(.212,.166,.074,gold,0,1.239,.291));
    gem(rig.body,0,1.245,.348,.059);
    fallen.add(box(.035,.689,.029,ember,0,1.78,.228),box(.456,.038,.036,ember,0,1.89,.229));
    gem(fallen,0,1.887,.255,.068);
    for(const side of [-1,1]){
      const bang=box(.179,.16,.098,side<0?scarlet:ruby,side*.152,.541,.245);
      bang.rotation.z=side*.39;
      const lock=box(.088,.488,.16,scarlet,side*.274,.365,.117);
      lock.rotation.z=side*.109;
      rig.head.add(bang,lock,box(.09,.44,.34,ruby,side*.263,.405,-.072));
      const loose=box(.117,.93,.145,ruby,side*.342,-.268,.47);
      loose.rotation.z=side*.164;
      mane.add(loose);
      const lapel=box(.167,.934,.084,wine,side*.206,1.861,.266);
      const piping=box(.033,.932,.095,gold,side*.275,1.839,.268);
      lapel.rotation.z=piping.rotation.z=-side*.42;
      coat.add(lapel,piping);
      for(const y of [1.48,1.66,1.84]) coat.add(box(.05,.05,.042,gold,side*.362,y,.25));
      const tail=box(.554,1.162,.12,white,side*.326,-.532,0);
      const hem=box(.066,1.17,.139,gold,side*.565,-.503,0);
      tail.rotation.z=hem.rotation.z=side*.15;
      tails.add(tail,hem,box(.52,1.108,.05,wine,side*.328,-.524,.074));
      const panel=group(coat,side*.402,1.162,.265);
      panel.rotation.z=side*.211;
      panel.add(box(.287,.944,.076,white,0,-.43,0),box(.043,.932,.083,gold,-side*.121,-.43,0),
        box(.286,.076,.088,wine,0,-.81,0));
      const rag=box(.264,.568,.078,wine,side*.336,.967,.247);
      rag.rotation.z=side*.254;
      fallen.add(rag);
      const arm=side>0?rig.armL:rig.armR, leg=side>0?rig.legL:rig.legR;
      const sleeve=group(arm);
      sleeve.add(box(.424,.563,.424,white,0,-.271,0),box(.37,.425,.37,shadow,0,-.708,0),
        box(.465,.176,.484,wine,0,-.019,0),box(.465,.051,.49,gold,0,-.113,0),
        box(.424,.176,.424,wine,0,-.84,0),box(.429,.049,.429,gold,0,-.754,0));
      sleeves.push(sleeve);
      arm.add(box(.342,.09,.342,gold,0,-.891,0));
      leg.add(box(.429,.482,.487,onyx,0,-.847,0),box(.439,.06,.498,gold,0,-.624,0),
        box(.428,.148,.557,onyx,0,-1.038,.05));
    }

    // Two layers of tapered, ridged feathers batched into one mesh per wing.
    const plumage=plastic(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
    function wingMesh(side:number) {
      const positions:number[]=[], colors:number[]=[], indices:number[]=[];
      function feather(x:number,y:number,u:number,v:number,w:number,z:number,color:number){
        const start=positions.length/3, dx=u-x, dy=v-y, len=Math.hypot(dx,dy);
        const tint=new THREE.Color(color);
        for(const [along,across,depth,k] of [
          [0,0,0,.46],[.32,1,0,.8],[.57,0,.087,1.26],[.36,-1,0,.53],
          [.72,-.63,0,.72],[1,0,0,1.58],[.7,.61,0,1],
        ] as const){
          positions.push(side*(x+dx*along-dy*w*across/len),y+dy*along+dx*w*across/len,z+depth);
          colors.push(tint.r*k,tint.g*k,tint.b*k);
        }
        for(const i of [0,1,2,0,2,3,3,2,4,4,2,5,5,2,6,6,2,1]) indices.push(start+i);
      }
      for(let i=0;i<10;i++){
        const t=i/9;
        feather(.045+t*.89,.08+t*.547,.38+2.36*t,-1.26+2.55*t*t,
          .232,.013*i,i%2?0x9b102a:0x700d26);
      }
      for(let i=0;i<8;i++){
        const t=i/7;
        feather(.01+t*.603,.04+t*.432,.25+1.83*t,-.654+1.94*t*t,
          .185,.155+.012*i,i%2?0xd62039:0xb91336);
      }
      for(let i=0;i<5;i++){
        feather(.03+i*.173,.022+i*.131,.57+i*.253,.27+i*.282,.118,.278+i*.012,0xe73943);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return new THREE.Mesh(geo,plumage);
    }
    const wings=[-1,1].map(side=>{
      const w=group(rig.body,side*.267,2.054,-.584);
      const front=wingMesh(side);
      const back=front.clone();
      back.scale.z=-1;
      back.position.z=-.012;
      w.add(front,back);
      w.rotation.set(0,side*.91,-side*.58);
      w.scale.setScalar(.79);
      return {w,side};
    });
    const sword=group(rig.handR);
    sword.visible=false;
    sword.add(box(.098,.098,.53,onyx),box(.132,.613,.115,gold,0,0,.257),
      box(.082,.208,1.77,ivory,0,0,1.19),box(.091,.052,1.486,gold,0,0,1.05));
    const point=new THREE.Mesh(new THREE.ConeGeometry(1,.378,4),ivory);
    point.rotation.x=Math.PI/2;
    point.scale.set(.044,1,.107);
    point.position.z=2.26;
    sword.add(point);
    gem(sword,0,0,-.271,.098);
    const aura=group(rig.root);
    aura.visible=false;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1.06,.024,5,40),ember);
    ring.rotation.x=Math.PI/2;
    ring.position.y=.091;
    aura.add(ring);
    const sparks=Array.from({length:8},()=>{
      const spark=new THREE.Mesh(new THREE.OctahedronGeometry(.056),ember);
      aura.add(spark);
      return spark;
    });
    let spread=0, guard=0;
    return (f,time,dt)=>{
      const risen=f.vars["phase"]===2;
      const flight=!f.grounded && f.statuses.some(s=>s.hover!==undefined);
      const birth=f.statuses.find(s=>s.kind==="renascer");
      const flash=birth?Math.max(0,1-(birth.dur-birth.t)/.86):0;
      const speed=Math.min(1,f.speedNow/7);
      spread=THREE.MathUtils.damp(spread,risen?1:0,6,dt);
      guard=THREE.MathUtils.damp(guard,blocking(f)?1:0,22,dt);
      coat.visible=pony.visible=!risen;
      for(const sleeve of sleeves) sleeve.visible=!risen;
      fallen.visible=mane.visible=aura.visible=risen;
      sword.visible=risen && guard<.5;
      sword.rotation.y=f.anim.name==="idle"?-.84:0;
      sword.scale.z=.15+.85*spread;
      tails.rotation.x=.104+.44*speed+.04*Math.sin(time*2);
      pony.rotation.x=.18+.34*speed;
      mane.rotation.x=.26+.28*speed+.13*flash;
      mane.rotation.z=.044*Math.sin(time*3);
      ember.emissiveIntensity=1.16+.23*Math.sin(time*5)+flash*1.6;
      if(risen){
        ring.scale.setScalar(1+.037*Math.sin(time*5)+flash*.41);
        sparks.forEach((spark,i)=>{
          const h=(time*.62+i*.377)%1,a=i*2.4+time*.96;
          spark.position.set(Math.cos(a)*1.01,.16+h*2.45,Math.sin(a)*1.01);
          spark.scale.set(.61,2.46,.61).multiplyScalar(Math.sin(h*Math.PI));
        });
      }
      for(const {w,side} of wings){
        const beat=flight ? .36*Math.sin(time*9):.052*Math.sin(time*1.94);
        const angle=.91-.57*spread+beat-.23*flash;
        w.rotation.y=side*THREE.MathUtils.lerp(angle,-1.795,guard);
        w.rotation.z=side*THREE.MathUtils.lerp(-.58+.74*spread+.15*flash,-.34,guard);
        w.scale.setScalar((.79+.31*spread)*(flight?1.08:1));
      }
    };
  },
};
