import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, blade, blocking, boots, eyes, glow, hair, ward } from "./helpers";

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
    const hairColor = 0xa61024;
    const hairDark = plastic(0x6e0d1e);
    const hairBright = plastic(0xc81d37);

    // 1ª fase: cabelo vermelho longo preso em rabo de cavalo alto, com franja e mechas laterais
    const tiedHair = hair(rig, hairColor, 1.85, { ponytail: true });
    // Franja estilosa dividida e mechas caindo nas laterais do rosto
    for (const side of [-1, 1]) {
      const sideLock = box(0.11, 0.56, 0.08, hairBright, side * 0.28, 0.34, 0.16);
      sideLock.rotation.z = side * 0.08;
      sideLock.rotation.x = 0.08;
      tiedHair.add(sideLock);

      const bang = box(0.16, 0.24, 0.07, hairBright, side * 0.14, 0.49, 0.25);
      bang.rotation.z = side * 0.28;
      tiedHair.add(bang);
    }
    // Volume no topo e fita dourada no rabo de cavalo
    tiedHair.add(
      box(0.58, 0.12, 0.52, hairDark, 0, 0.57, -0.02),
      box(0.29, 0.09, 0.14, plastic(0xc9a24b, { metalness: 0.6 }), 0, 0.55, -0.32),
    );

    // 2ª fase: cabelo vermelho bem longo e solto, com franja mais selvagem
    const looseHair = hair(rig, hairColor, 2.15);
    for (const side of [-1, 1]) {
      const wildBang = box(0.17, 0.28, 0.08, hairBright, side * 0.16, 0.48, 0.255);
      wildBang.rotation.z = side * 0.35;
      looseHair.add(wildBang);

      const shoulderLock = box(0.13, 0.82, 0.09, hairDark, side * 0.32, 0.22, 0.12);
      shoulderLock.rotation.z = side * 0.12;
      looseHair.add(shoulderLock);
    }
    looseHair.add(box(0.6, 0.13, 0.54, hairBright, 0, 0.57, -0.02));
    looseHair.visible = false;

    boots(rig, 0x261c1a);

    const white = plastic(0xf1ede6);
    const lining = plastic(0x6e0d1e, { side: THREE.DoubleSide });
    const fur = plastic(0x7d0d22);
    const gold = plastic(0xc9a24b, { metalness: 0.6 });
    const darkLeather = plastic(0x181316);
    const chainMat = plastic(0x9ca3af, { metalness: 0.7 });
    const gem = glow(0xdc143c);

    // 1ª fase: sobretudo longo branco com forro carmesim, gola/punhos de pele, gemas e cintos duplos
    const coat = new THREE.Group();

    // Terno interno branco com gola alta e bordado frontal em vermelho/dourado
    coat.add(
      box(0.92, 1.02, 0.48, white, 0, 1.72, 0),
      box(0.42, 0.16, 0.42, white, 0, 2.26, 0.01),
      box(0.14, 0.86, 0.03, lining, 0, 1.74, 0.25),
      box(0.05, 0.86, 0.035, gold, -0.09, 1.74, 0.252),
      box(0.05, 0.86, 0.035, gold, 0.09, 1.74, 0.252),
    );

    // Ombreiras e gola de pele vermelha escura
    coat.add(
      box(1.12, 0.18, 0.56, fur, 0, 2.22, -0.04),
      box(0.2, 0.55, 0.14, fur, -0.38, 1.98, 0.21),
      box(0.2, 0.55, 0.14, fur, 0.38, 1.98, 0.21),
    );

    // Abas longas do sobretudo aberto (frente esquerda/direita e costas)
    const backTail = box(1.04, 1.48, 0.06, white, 0, 0.92, -0.29);
    const backLining = box(0.98, 1.44, 0.03, lining, 0, 0.92, -0.255);
    const backGold = box(1.0, 0.08, 0.07, gold, 0, 0.26, -0.29);
    const backRed = box(0.86, 0.16, 0.07, lining, 0, 0.38, -0.29);
    coat.add(backTail, backLining, backGold, backRed);

    for (const side of [-1, 1]) {
      const flap = box(0.42, 1.38, 0.06, white, side * 0.34, 0.88, 0.24);
      flap.rotation.y = side * 0.18;
      const flapLining = box(0.38, 1.34, 0.03, lining, side * 0.31, 0.88, 0.205);
      flapLining.rotation.y = side * 0.18;
      const hemGold = box(0.4, 0.08, 0.07, gold, side * 0.34, 0.27, 0.24);
      hemGold.rotation.y = side * 0.18;
      const hemRed = box(0.26, 0.24, 0.07, lining, side * 0.34, 0.44, 0.24);
      hemRed.rotation.y = side * 0.18;
      coat.add(flap, flapLining, hemGold, hemRed);

      // Capa lateral do sobretudo
      const sidePanel = box(0.06, 1.36, 0.56, white, side * 0.52, 0.89, -0.02);
      const sideInner = box(0.03, 1.32, 0.5, lining, side * 0.485, 0.89, -0.02);
      coat.add(sidePanel, sideInner);

      // Gema vermelha em losango no ombro/peito
      const diamond = box(0.11, 0.11, 0.05, gem, side * 0.3, 1.72, 0.265);
      diamond.rotation.z = Math.PI / 4;
      const frame = box(0.15, 0.15, 0.04, gold, side * 0.3, 1.72, 0.258);
      frame.rotation.z = Math.PI / 4;
      coat.add(frame, diamond);
    }

    // Dois cintos pretos com fivela vermelha e corrente lateral
    for (const y of [1.26, 1.1]) {
      coat.add(box(0.96, 0.09, 0.52, darkLeather, 0, y, 0));
      const buckle = box(0.12, 0.12, 0.05, gem, 0, y, 0.275);
      buckle.rotation.z = Math.PI / 4;
      coat.add(buckle);
    }
    coat.add(box(0.04, 0.42, 0.04, chainMat, -0.44, 0.96, 0.22), box(0.32, 0.04, 0.04, chainMat, -0.28, 0.78, 0.25));

    rig.body.add(coat);

    // Mangas largas brancas com punho de pele vermelha e detalhe dourado
    const sleeves: THREE.Object3D[] = [];
    for (const arm of [rig.armL, rig.armR]) {
      const upper = box(0.46, 0.58, 0.46, white, 0, -0.27, 0);
      const lower = box(0.4, 0.46, 0.4, white, 0, -0.7, 0);
      const cuff = box(0.46, 0.16, 0.46, fur, 0, -0.88, 0);
      const trim = box(0.44, 0.05, 0.44, gold, 0, -0.78, 0);
      arm.add(upper, lower, cuff, trim);
      sleeves.push(upper, lower, cuff, trim);
    }

    // 2ª fase: trapos da roupa rasgada e marca brilhante no peito
    const rags = new THREE.Group();
    for (const [x, r] of [
      [-0.3, 0.3],
      [0.05, -0.2],
      [0.32, 0.25],
    ] as const) {
      const rag = box(0.2, 0.4, 0.04, white, x, 1.22, 0.24);
      rag.rotation.z = r;
      rags.add(rag);
    }
    rags.visible = false;
    rig.body.add(rags);

    // Asas carmesim em camadas (osso escuro, cobertura superior e penas longas em degradê)
    const wingBone = plastic(0x2a0912);
    const featherDark = plastic(0x6e0d1e, { side: THREE.DoubleSide });
    const featherMid = plastic(0xb8142a, { side: THREE.DoubleSide });
    const featherTip = glow(0xef233c);
    const wings: THREE.Group[] = [];

    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.26, 2.02, -0.3);

      // Arco estrutural superior com detalhe dourado na junta
      const arm1 = box(0.88, 0.12, 0.1, wingBone, side * 0.42, 0.38, -0.02);
      arm1.rotation.z = side * 0.42;
      const arm2 = box(0.92, 0.1, 0.09, wingBone, side * 1.12, 0.42, -0.08);
      arm2.rotation.z = side * -0.28;
      const crest = box(0.16, 0.16, 0.12, gold, side * 0.78, 0.58, -0.03);
      crest.rotation.z = Math.PI / 4;
      wing.add(arm1, arm2, crest);

      // Penas primárias longas (parte externa, em leque)
      for (let i = 0; i < 6; i++) {
        const len = 1.65 - i * 0.14;
        const x = side * (0.28 + i * 0.26);
        const y = 0.24 - Math.abs(i - 2.2) * 0.09 - i * 0.08;
        const feather = box(
          0.22,
          len,
          0.045,
          i % 2 === 0 ? featherMid : featherDark,
          x,
          y - len * 0.35,
          -0.06 - i * 0.025,
        );
        feather.rotation.z = side * (-0.18 - i * 0.21);
        wing.add(feather);

        // Ponta brilhante nas 3 penas maiores
        if (i < 3) {
          const tip = box(0.16, 0.28, 0.05, featherTip, 0, -len * 0.5, 0);
          feather.add(tip);
        }
      }

      // Camada menor de cobertura por cima (dá volume de asa de verdade)
      for (let i = 0; i < 4; i++) {
        const covert = box(0.24, 0.62 - i * 0.06, 0.06, featherDark, side * (0.26 + i * 0.25), 0.16 - i * 0.07, 0.02);
        covert.rotation.z = side * (-0.28 - i * 0.2);
        wing.add(covert);
      }

      rig.body.add(wing);
      wings.push(wing);
    }

    // Espada de luz (oculta na 1ª fase, aparece na 2ª fase)
    const light = glow(0xfff3b0);
    const sword = new THREE.Group();
    sword.add(
      box(0.08, 0.08, 0.3, gold, 0, 0, 0.06),
      box(0.08, 0.36, 0.07, gold, 0, 0, 0.24),
      box(0.06, 0.16, 1.8, light, 0, 0, 1.18),
    );
    sword.visible = false;
    rig.handR.add(sword);

    // Aura da 2ª fase: anel no chão, halo de energia em volta do corpo e chamas subindo
    const fury = glow(0xdc143c);
    const aura = new THREE.Group();

    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xef233c,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xff4d6d,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      toneMapped: false,
    });

    // Anel no chão
    const groundRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.045, 6, 32), ringMat);
    groundRing.rotation.x = Math.PI / 2;
    groundRing.position.y = 0.08;
    aura.add(groundRing);

    // Cilindro translúcido de energia ao redor do corpo
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 2.7, 16, 1, true), auraMat);
    shell.position.y = 1.4;
    aura.add(shell);

    // Fitas/fagulhas verticais girando em volta dele
    const sparks: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spark = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.48, 4), ringMat);
      spark.position.set(Math.cos(a) * 1.0, 0.8 + (i % 3) * 0.55, Math.sin(a) * 1.0);
      spark.userData["angle"] = a;
      spark.userData["offset"] = i * 1.05;
      aura.add(spark);
      sparks.push(spark);
    }

    aura.visible = false;
    rig.body.add(aura);

    return (f, time) => {
      const risen = f.vars["phase"] === 2;
      const fly = !f.grounded && f.statuses.some((s) => s.hover !== undefined);
      coat.visible = !risen;
      for (const sl of sleeves) sl.visible = !risen;
      tiedHair.visible = !risen;
      looseHair.visible = risen;
      rags.visible = risen;
      aura.visible = risen;
      sword.visible = risen;
      gem.emissiveIntensity = 1.2 + Math.sin(time * 3) * 0.25;
      light.emissiveIntensity = 1.6 + Math.sin(time * 5) * 0.4;
      fury.emissiveIntensity = 2 + Math.sin(time * 9) * 0.8;
      if (risen) {
        groundRing.rotation.z = time * 1.6;
        groundRing.scale.setScalar(1 + Math.sin(time * 5) * 0.06);
        shell.rotation.y = -time * 1.2;
        auraMat.opacity = 0.22 + Math.sin(time * 7) * 0.09;
        for (const s of sparks) {
          const base = Number(s.userData["angle"] ?? 0);
          const off = Number(s.userData["offset"] ?? 0);
          const angle = base + time * 2.4;
          const rise = (time * 1.5 + off) % 2.4;
          s.position.set(Math.cos(angle) * 0.98, 0.25 + rise, Math.sin(angle) * 0.98);
          s.scale.setScalar(0.75 + Math.sin(time * 10 + off) * 0.25);
        }
      }
      for (let i = 0; i < wings.length; i++) {
        const w = wings[i];
        if (!w) continue;
        const side = i === 0 ? -1 : 1;
        const beat = fly ? Math.sin(time * 11) * 0.45 : Math.sin(time * 1.4) * 0.05;
        w.scale.setScalar((risen ? 1.35 : 1) * (fly ? 1.15 : 0.9));
        // Bloqueio: as asas fecham à frente do corpo.
        const shut = blocking(f);
        w.rotation.y = side * (shut ? -1.75 : fly ? -0.15 + beat : 0.55 + beat);
        w.rotation.z = side * (fly ? -0.2 : 0.15);
      }
    };
  },
};
