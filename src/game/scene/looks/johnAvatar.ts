import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { glow, ward } from "./helpers";

const SKIN = 0xd7a982;
const ROBE = 0xd96d22;
const ROBE_LIGHT = 0xf39a32;
const ROBE_DARK = 0x98451d;
const GOLD = 0xf3c65d;
const RED = 0x9d2938;
const BLUE = 0x237ee8;
const TROUSER = 0x68452e;
const WOOD = 0x76502d;
const STONE = 0x777b7d;

/** Skin lendária: Aang, o jovem mestre dos quatro elementos. */
export const johnAvatarLook: LookDef = {
  frame: "balanced",
  scale: 0.92,
  skin: SKIN,
  torso: ROBE,
  arms: SKIN,
  legs: TROUSER,

  face(ctx, s) {
    ctx.fillStyle = "#d7a982";
    ctx.fillRect(0, 0, s, s);

    // Aang tem a cabeça raspada: a seta azul é a marca central da silhueta.
    ctx.fillStyle = "#237ee8";
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.055);
    ctx.lineTo(s * 0.405, s * 0.205);
    ctx.lineTo(s * 0.465, s * 0.205);
    ctx.lineTo(s * 0.465, s * 0.335);
    ctx.lineTo(s * 0.535, s * 0.335);
    ctx.lineTo(s * 0.535, s * 0.205);
    ctx.lineTo(s * 0.595, s * 0.205);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#68472f";
    ctx.fillRect(s * 0.17, s * 0.375, s * 0.23, s * 0.035);
    ctx.fillRect(s * 0.60, s * 0.375, s * 0.23, s * 0.035);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#26313b";
      ctx.fillRect(s * (x - 0.105), s * 0.43, s * 0.21, s * 0.105);
      ctx.fillStyle = "#758b91";
      ctx.fillRect(s * (x - 0.07), s * 0.445, s * 0.14, s * 0.075);
      ctx.fillStyle = "#f3e7d6";
      ctx.fillRect(s * (x - 0.045), s * 0.45, s * 0.04, s * 0.035);
      ctx.fillStyle = "#19222b";
      ctx.fillRect(s * (x - 0.015), s * 0.445, s * 0.035, s * 0.08);
    }
    ctx.fillStyle = "#b98261";
    ctx.fillRect(s * 0.475, s * 0.56, s * 0.05, s * 0.09);
    ctx.fillStyle = "#85533f";
    ctx.fillRect(s * 0.41, s * 0.715, s * 0.18, s * 0.025);
    ctx.fillStyle = "#f3d0aa";
    ctx.fillRect(s * 0.425, s * 0.75, s * 0.15, s * 0.025);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#d96d22";
    ctx.fillRect(0, 0, s, s);

    // Painel interno de tecido claro e duas bordas douradas da túnica.
    ctx.fillStyle = "#f4c66d";
    ctx.beginPath();
    ctx.moveTo(s * 0.17, 0);
    ctx.lineTo(s * 0.31, 0);
    ctx.lineTo(s * 0.44, s);
    ctx.lineTo(s * 0.30, s);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.83, 0);
    ctx.lineTo(s * 0.69, 0);
    ctx.lineTo(s * 0.56, s);
    ctx.lineTo(s * 0.70, s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#edb76a";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.66, 0);
    ctx.lineTo(s * 0.57, s * 0.72);
    ctx.lineTo(s * 0.5, s * 0.84);
    ctx.lineTo(s * 0.43, s * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#98451d";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.18);
    ctx.lineTo(s * 0.5, s * 0.72);
    ctx.stroke();
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#d7a982";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#237ee8";
    ctx.fillRect(s * 0.45, s * 0.12, s * 0.1, s * 0.62);
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.45);
    ctx.lineTo(s * 0.28, s * 0.67);
    ctx.lineTo(s * 0.4, s * 0.67);
    ctx.lineTo(s * 0.5, s * 0.56);
    ctx.lineTo(s * 0.6, s * 0.67);
    ctx.lineTo(s * 0.72, s * 0.67);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f3c65d";
    ctx.fillRect(0, s * 0.08, s, s * 0.055);
    ctx.fillRect(0, s * 0.84, s, s * 0.055);
  },

  build(rig) {
    const robe = plastic(ROBE, { roughness: 0.9 });
    const robeLight = plastic(ROBE_LIGHT);
    const robeDark = plastic(ROBE_DARK);
    const gold = plastic(GOLD, { metalness: 0.35, roughness: 0.45 });
    const red = plastic(RED);
    const blueGlow = glow(BLUE);
    const wood = plastic(WOOD, { roughness: 0.95 });
    const woodGold = plastic(0xc08a46, { metalness: 0.45 });
    const stone = plastic(STONE, { roughness: 0.95 });
    const stoneDark = plastic(0x424b50, { roughness: 0.95 });
    const ice = glow(0x7dd3fc);
    const fire = glow(0xf97316);
    const water = glow(0x3b82f6);
    const lightning = glow(0xfde047);

    // Aang é careca. A seta continua pela testa e sobe pelo topo da cabeça.
    const headArrow = new THREE.Group();
    headArrow.position.set(0, 0, 0.255);
    headArrow.add(box(0.055, 0.22, 0.025, blueGlow, 0, 0.48, 0));
    const arrowLeft = box(0.045, 0.12, 0.025, blueGlow, -0.035, 0.34, 0);
    const arrowRight = box(0.045, 0.12, 0.025, blueGlow, 0.035, 0.34, 0);
    arrowLeft.rotation.z = -0.62;
    arrowRight.rotation.z = 0.62;
    headArrow.add(arrowLeft, arrowRight);
    rig.head.add(headArrow);
    const avatarLight=glow(0xe6faff);
    const avatarEyes=new THREE.Group();rig.head.add(avatarEyes);avatarEyes.visible=false;
    for(const x of [-.115,.115])avatarEyes.add(box(.12,.065,.025,avatarLight,x,.31,.305));
    const topTattoo=box(.075,.025,.43,blueGlow,0,.64,-.025);rig.head.add(topTattoo);

    // Túnica em camadas: ombros arredondados, lapelas claras e abas laterais.
    rig.body.add(box(1.02, 0.18, 0.58, robeLight, 0, 2.06, 0));
    rig.body.add(box(0.88, 0.12, 0.52, gold, 0, 1.99, 0.02));
    const tails:THREE.Group[]=[];
    for (const side of [-1, 1]) {
      const lapel = box(0.24, 0.82, 0.11, robeLight, side * 0.29, 1.58, 0.255);
      lapel.rotation.z = side * -0.12;
      rig.body.add(lapel);

      const goldEdge = box(0.055, 0.82, 0.035, gold, side * 0.39, 1.57, 0.315);
      goldEdge.rotation.z = side * -0.12;
      rig.body.add(goldEdge);

      const robeTail = box(0.31, 0.78, 0.14, robeDark, side * 0.39, 0.98, -0.12);
      robeTail.rotation.z = side * 0.08;
      const fold=new THREE.Group();fold.position.set(side*.39,1.37,-.12);
      robeTail.position.set(0,-.39,0);fold.add(robeTail);
      fold.add(box(.32,.065,.16,gold,0,-.73,0));
      rig.body.add(fold);tails.push(fold);
      rig.body.add(box(0.34, 0.075, 0.16, gold, side * 0.39, 1.35, -0.1));
    }

    // Faixa vermelha e nó dourado, sem esconder a forma da túnica.
    rig.body.add(box(1.0, 0.22, 0.58, red, 0, 1.16, 0.025));
    rig.body.add(box(0.23, 0.21, 0.09, gold, 0.1, 1.16, 0.33));
    const sash = box(0.2, 0.66, 0.08, red, -0.38, 0.72, 0.3);
    sash.rotation.z = -0.12;
    rig.body.add(sash);
    rig.body.add(box(0.08, 0.56, 0.06, gold, -0.38, 0.72, 0.35));

    // Braçadeiras de monge e marcas azuis nas mãos.
    for (const [i, arm] of [rig.armL, rig.armR].entries()) {
      arm.add(box(0.35, 0.2, 0.35, robeDark, 0, -0.18, 0));
      arm.add(box(0.37, 0.09, 0.37, gold, 0, -0.58, 0));
      arm.add(box(0.36, 0.16, 0.36, robe, 0, -0.72, 0));
      const tattoo = box(0.045, 0.2, 0.035, blueGlow, 0, -0.42, 0.185);
      tattoo.rotation.z = i === 0 ? -0.15 : 0.15;
      arm.add(tattoo);
    }

    // Calças largas, faixas nos tornozelos e sandálias de couro.
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.49, 0.76, 0.48, plastic(TROUSER), 0, -0.32, 0));
      leg.add(box(0.51, 0.1, 0.52, gold, 0, -0.67, 0.01));
      leg.add(box(0.5, 0.19, 0.52, robeDark, 0, -0.78, 0.02));
      leg.add(box(0.54, 0.13, 0.62, wood, 0, -0.95, 0.08));
      leg.add(box(0.11, 0.055, 0.34, gold, 0, -0.85, 0.28));
    }

    // Planador de Aang preso às costas: haste, travessa, pontas e velas.
    const glider = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.055, 2.25, 8), wood);
    glider.add(shaft);
    glider.add(new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 8), woodGold));
    const sailGroups:THREE.Group[]=[];
    const crossbar = box(1.55, 0.075, 0.075, wood, 0, 0.78, 0);
    glider.add(crossbar);
    for (const side of [-1, 1]) {
      const brace = box(0.07, 0.72, 0.07, woodGold, side * 0.48, 0.42, 0);
      brace.rotation.z = side * -0.48;
      glider.add(brace);
      const sail = new THREE.Mesh(
        new THREE.PlaneGeometry(0.58, 0.68),
        plastic(0xe7a64a, { side: THREE.DoubleSide, transparent: true, opacity: 0.9 }),
      );
      sail.position.set(side * 0.43, 0.42, -0.025);
      sail.rotation.z = side * -0.28;
      const sailGroup=new THREE.Group();sailGroup.add(sail);glider.add(sailGroup);sailGroups.push(sailGroup);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 5), woodGold);
      tip.position.set(side * 0.78, 0.8, 0);
      tip.rotation.z = side * -Math.PI / 2;
      glider.add(tip);
    }
    glider.position.set(0.55, 1.34, -0.43);
    glider.rotation.z = -0.22;
    glider.rotation.x = -0.08;
    rig.body.add(glider);

    // Os quatro espíritos elementais da habilidade Forma Animal.
    const bison = new THREE.Group();
    bison.add(box(0.72, 0.42, 0.76, stone, 0, 0.38, 0));
    bison.add(box(0.48, 0.42, 0.4, stone, 0, 0.56, 0.48));
    bison.add(box(0.3, 0.2, 0.22, stoneDark, 0, 0.42, 0.72));
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.42, 5), ice);
      horn.position.set(side * 0.28, 0.76, 0.58);
      horn.rotation.z = side * -0.48;
      bison.add(horn);
      bison.add(box(0.14, 0.48, 0.14, stoneDark, side * 0.25, 0.12, -0.24));
      bison.add(box(0.14, 0.48, 0.14, stoneDark, side * 0.25, 0.12, 0.28));
      bison.add(box(0.085, 0.07, 0.045, ice, side * 0.12, 0.57, 0.67));
    }

    const wolf = new THREE.Group();
    wolf.add(box(0.34, 0.34, 0.8, stoneDark, 0, 0.38, 0));
    wolf.add(box(0.38, 0.33, 0.34, stone, 0, 0.56, 0.48));
    wolf.add(box(0.26, 0.18, 0.28, fire, 0, 0.4, 0.72));
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 4), stone);
      ear.position.set(side * 0.13, 0.82, 0.48);
      wolf.add(ear);
      wolf.add(box(0.12, 0.4, 0.13, stone, side * 0.16, 0.12, -0.24));
      wolf.add(box(0.12, 0.4, 0.13, stone, side * 0.16, 0.12, 0.28));
      wolf.add(box(0.07, 0.065, 0.04, fire, side * 0.12, 0.58, 0.66));
    }
    const tail = box(0.13, 0.14, 0.54, stoneDark, 0, 0.52, -0.56);
    tail.rotation.x = -0.45;
    wolf.add(tail);

    const serpent = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const segment = new THREE.Mesh(
        new THREE.SphereGeometry(0.13 - i * 0.008, 7, 5),
        i % 2 === 0 ? water : stone,
      );
      segment.position.set(Math.sin(i * 0.7) * 0.1, 0.2 + Math.sin(i * 0.55) * 0.07, -0.48 + i * 0.19);
      segment.scale.set(1.15, 0.82, 1.3);
      serpent.add(segment);
    }
    serpent.add(box(0.22, 0.18, 0.25, water, 0, 0.34, 0.62));
    for (const side of [-1, 1]) serpent.add(box(0.055, 0.055, 0.04, plastic(0xeaf7ff), side * 0.08, 0.39, 0.74));

    const hawk = new THREE.Group();
    hawk.add(box(0.25, 0.26, 0.42, stoneDark, 0, 0.4, 0));
    hawk.add(box(0.18, 0.17, 0.24, lightning, 0, 0.46, 0.29));
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 4), gold);
    beak.position.set(0, 0.42, 0.48);
    beak.rotation.x = Math.PI / 2;
    hawk.add(beak);
    const hawkWings: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.12, 0.46, -0.03);
      wing.add(box(0.55, 0.08, 0.24, stone, side * 0.25, 0, 0));
      for (let j = 0; j < 3; j++) {
        const feather = box(0.13, 0.055, 0.34, lightning, side * (0.3 + j * 0.1), -0.015, -0.08 - j * 0.11);
        feather.rotation.y = side * 0.16;
        wing.add(feather);
      }
      hawk.add(wing);
      hawkWings.push(wing);
    }

    const animals = [bison, wolf, serpent, hawk];
    animals.forEach((animal) => {
      animal.scale.setScalar(0.48);
      animal.visible = false;
      rig.root.add(animal);
    });

    // Fluxos de ar: três anéis translúcidos substituem as asas de fogo.
    const windMat = plastic(0x9fe8ff, { transparent: true, opacity: 0.48, depthWrite: false });
    const wind = new THREE.Group();
    const windRings: THREE.Mesh[] = [];
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72 + i * 0.12, 0.025, 5, 32), windMat);
      ring.rotation.set(0.7 + i * 0.3, i * 0.75, i * 0.5);
      ring.position.set(0, 1.45 + i * 0.08, -0.35);
      wind.add(ring);
      windRings.push(ring);
    }
    wind.visible = false;
    rig.body.add(wind);

    // Cristais nas mãos e pequenas partículas que acompanham o elemento ativo.
    const handMat = glow(BLUE);
    const handRings: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.026, 6, 14), handMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.015, 0.04);
      hand.add(ring);
      handRings.push(ring);
      hand.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), handMat));
    }

    const orbiters: THREE.Mesh[] = [];
    const orbMaterials = [ice, fire, water, lightning] as const;
    for (let i = 0; i < 4; i++) {
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), orbMaterials[i]!);
      rig.body.add(orb);
      orbiters.push(orb);
    }

    const avatarAura=new THREE.Group();rig.root.add(avatarAura);avatarAura.visible=false;
    const bands:THREE.Group[]=[];
    for(let i=0;i<4;i++){
      const band=new THREE.Group();avatarAura.add(band);bands.push(band);
      const mat=new THREE.MeshBasicMaterial({color:ELEMENTS[i]!.color,transparent:true,opacity:.68,depthWrite:false});
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1.28+i*.12,.045,7,48,Math.PI*1.65),mat);
      band.add(ring);
      for(let j=0;j<7;j++){
        const mote=new THREE.Mesh(new THREE.OctahedronGeometry(.085+(j%3)*.025),orbMaterials[i]!);
        const angle=j*Math.PI/4;mote.position.set(Math.cos(angle)*(1.28+i*.12),Math.sin(angle)*(1.28+i*.12),0);band.add(mote);
      }
    }
    ward(rig, "pane", BLUE, 0xb6e3ff);

    return (f, time) => {
      const elem = elementOf(f);
      const elemental = ELEMENTS[elem] ?? ELEMENTS[0];
      const active = (f.cds[1] ?? 0) > 7.4;

      const avatar=!f.dead && f.anim.name==="ult";
      avatarEyes.visible=avatar;avatarAura.visible=avatar;
      blueGlow.color.set(avatar?0xe6faff:BLUE);blueGlow.emissive.set(avatar?0xe6faff:BLUE);
      blueGlow.emissiveIntensity=avatar?3.2:.35;
      avatarAura.position.y=1.4;
      bands.forEach((band,i)=>{band.rotation.set(time*(.8+i*.13)+i*.7,time*(i%2?-.9:.9)+i*.9,time*1.7+i);});
      tails.forEach((fold,i)=>{fold.rotation.x=.08+Math.min(.65,f.speedNow*.065)+Math.sin(time*5+i)*.08;});
      handMat.color.set(elemental.color);
      handMat.emissive.set(elemental.color);
      handMat.emissiveIntensity = 1.25 + Math.sin(time * 5) * 0.3;
      handRings.forEach((ring, i) => {
        ring.rotation.z = time * (i % 2 === 0 ? 1.4 : -1.4);
      });

      animals.forEach((animal, i) => {
        animal.visible = !f.dead && active && i === elem;
        if (!animal.visible) return;
        const angle = time * 1.25 + i * Math.PI * 0.5;
        animal.position.set(Math.cos(angle) * 1.1, 0.72 + Math.sin(time * 2.5 + i) * 0.1, Math.sin(angle) * 0.82);
        animal.rotation.y = -angle + Math.PI / 2;
      });

      hawkWings.forEach((wing, i) => {
        wing.rotation.z = (i === 0 ? -1 : 1) * (0.18 + Math.sin(time * 12) * 0.38);
      });

      const flying = !f.dead && f.statuses.some((status) => status.kind === "voo");
      wind.visible = flying;
      glider.rotation.z=flying?0:-.22;
      glider.rotation.x=flying?-.9:-.08;
      sailGroups.forEach((g,i)=>{g.rotation.y=(i===0?-1:1)*(flying?0:1.1);});
      if (flying) {
        wind.rotation.y = time * 1.6;
        wind.rotation.x = Math.sin(time * 2) * 0.12;
        windRings.forEach((ring, i) => {
          ring.rotation.z = i * 0.5 + Math.sin(time * 3 + i) * 0.1;
          ring.scale.setScalar(1 + Math.sin(time * 8 + i) * 0.055);
        });
      }

      orbiters.forEach((orb, i) => {
        orb.visible=!f.dead && (avatar || i===elem);
        orb.scale.setScalar(avatar?2.1:1);
        const angle = time * (avatar?5:1.8) + i * Math.PI / 2;
        orb.position.set(Math.cos(angle) * 0.68, 1.63 + Math.sin(time * 2 + i) * 0.13, Math.sin(angle) * 0.48);
        orb.rotation.set(time * 1.6, time * 2, time);
      });
    };
  },
};
