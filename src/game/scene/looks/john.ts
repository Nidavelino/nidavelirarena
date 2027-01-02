import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { glow, hair, ward } from "./helpers";

const SKIN = 0xf1d9c5;
const SHIRT = 0x121214;
const HAIR_BLACK = 0x121216;
const PANTS = 0x16161c;
const BLUE_SASH = 0x1d4ed8; // Azul royal da faixa

export const johnLook: LookDef = {
  frame: "strong", // Ombros e braços mais definidos como na imagem
  scale: 0.9,
  skin: SKIN,
  torso: SHIRT,
  arms: SKIN,
  legs: PANTS,

  face(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);

    // Sobrancelhas pretas marcadas
    ctx.fillStyle = "#141418";
    ctx.fillRect(s * 0.16, s * 0.35, s * 0.24, s * 0.05);
    ctx.fillRect(s * 0.6, s * 0.35, s * 0.24, s * 0.05);

    // Olhos azuis intensos
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#18181c";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.09);
      ctx.fillStyle = "#3b82f6";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.06);
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.05, s * 0.04);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    // Nariz e boca séria
    ctx.fillStyle = "#c9a98e";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.1);
    ctx.fillStyle = "#8c6250";
    ctx.fillRect(s * 0.41, s * 0.72, s * 0.18, s * 0.035);

    // Cabelo preto cacheado na franja e laterais
    ctx.fillStyle = "#121216";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.06 + i * 0.155), 0, s * 0.13, s * (0.22 + (i % 2) * 0.09));
    }
    ctx.fillRect(0, 0, s * 0.15, s * 0.68);
    ctx.fillRect(s * 0.85, 0, s * 0.15, s * 0.68);

    // Brincos azuis em cruz nas orelhas
    ctx.fillStyle = "#38bdf8";
    for (const side of [0.08, 0.92]) {
      ctx.fillRect(s * (side - 0.03), s * 0.58, s * 0.06, s * 0.12);
      ctx.fillRect(s * (side - 0.06), s * 0.62, s * 0.12, s * 0.04);
    }
  },

  chest(ctx, s) {
    // Camiseta preta justa
    ctx.fillStyle = "#121214";
    ctx.fillRect(0, 0, s, s);

    // Pele do pescoço/decote arredondado
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.quadraticCurveTo(s * 0.5, s * 0.14, s * 0.66, 0);
    ctx.fill();

    // Linhas dos músculos peitorais e abdômen
    ctx.strokeStyle = "#222228";
    ctx.lineWidth = s * 0.028;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.36);
    ctx.quadraticCurveTo(s * 0.32, s * 0.46, s * 0.5, s * 0.36);
    ctx.quadraticCurveTo(s * 0.68, s * 0.46, s * 0.86, s * 0.36);
    ctx.moveTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.5, s * 0.92);
    for (const y of [0.54, 0.68, 0.82]) {
      ctx.moveTo(s * 0.28, s * y);
      ctx.lineTo(s * 0.72, s * y);
    }
    ctx.stroke();

    // Emblema de estrela/rosa dos ventos prateada com gema azul no peito esquerdo
    const cx = s * 0.68;
    const cy = s * 0.28;
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(cx, cy - s * 0.12);
    ctx.lineTo(cx, cy + s * 0.12);
    ctx.moveTo(cx - s * 0.12, cy);
    ctx.lineTo(cx + s * 0.12, cy);
    ctx.moveTo(cx - s * 0.08, cy - s * 0.08);
    ctx.lineTo(cx + s * 0.08, cy + s * 0.08);
    ctx.moveTo(cx + s * 0.08, cy - s * 0.08);
    ctx.lineTo(cx - s * 0.08, cy + s * 0.08);
    ctx.stroke();
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(cx - s * 0.045, cy - s * 0.045, s * 0.09, s * 0.09);
  },

  sleeve(ctx, s) {
    // Pele com tatuagens tribais pretas ao longo do braço
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#101014";
    ctx.fillRect(0, s * 0.24, s, s * 0.05);
    ctx.fillRect(0, s * 0.34, s, s * 0.025);
    ctx.fillRect(0, s * 0.8, s, s * 0.04);

    ctx.strokeStyle = "#101014";
    ctx.lineWidth = s * 0.032;
    for (let i = 0; i < 4; i++) {
      const x = s * (0.1 + i * 0.24);
      ctx.beginPath();
      ctx.moveTo(x, s * 0.44);
      ctx.lineTo(x + s * 0.1, s * 0.58);
      ctx.lineTo(x, s * 0.72);
      ctx.stroke();
    }
  },

  build(rig) {
    const shirtMat = plastic(SHIRT, { roughness: 0.85 });
    const blackMat = plastic(0x101014, { roughness: 0.9 });
    const blueSashMat = plastic(BLUE_SASH, { roughness: 0.8 });
    const silverMat = plastic(0xcbd5e1, { metalness: 0.75, roughness: 0.3 });
    const crystalBlue = glow(0x38bdf8);

    // --- CABELO PRETO CACHEADO E VOLUMOSO ---
    hair(rig, HAIR_BLACK, 0.34, { curly: true });
    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.76, 0.24, 0.76, blackMat, 0, 0.66, -0.02));
    locks.add(box(0.72, 0.2, 0.72, blackMat, 0, 0.78, -0.06));
    // Cachos na franja
    for (let i = -2; i <= 2; i++) {
      locks.add(box(0.14, 0.24 + (i % 2) * 0.08, 0.14, blackMat, i * 0.14, 0.56, 0.33));
    }
    // Volume lateral
    for (const side of [-1, 1]) {
      locks.add(box(0.16, 0.52, 0.28, blackMat, side * 0.4, 0.24, -0.1));
      locks.add(box(0.14, 0.36, 0.18, blackMat, side * 0.42, 0.06, 0.06));
    }
    locks.add(box(0.7, 0.46, 0.22, blackMat, 0, 0.28, -0.34));

    for(let i=0;i<15;i++){
      const curl=box(.19,.17,.19,blackMat,Math.sin(i*2.4)*.32,.72+(i%3)*.07,Math.cos(i*2.4)*.32);
      curl.rotation.set(i*.41,i*.72,i*.28);locks.add(curl);
    }
    // --- BRINCOS DE CRISTAL AZUL EM CRUZ ---
    for (const side of [-1, 1]) {
      const earring = box(0.06, 0.2, 0.06, crystalBlue, side * 0.38, 0.14, 0.08);
      earring.rotation.z = side * 0.1;
      rig.head.add(earring);
      rig.head.add(box(0.14, 0.05, 0.05, crystalBlue, side * 0.38, 0.16, 0.08));
    }

    // --- CAMISETA PRETA JUSTA COM MANGA CURTA ---
    rig.body.add(box(0.96, 0.82, 0.56, shirtMat, 0, 1.46, 0));
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.52, 0.36, 0.52, shirtMat, 0, -0.14, 0));
    }

    // Emblema 3D de estrela com gema azul no peito esquerdo
    rig.body.add(box(0.24, 0.06, 0.06, silverMat, 0.16, 1.72, 0.29));
    rig.body.add(box(0.06, 0.24, 0.06, silverMat, 0.16, 1.72, 0.29));
    rig.body.add(box(0.1, 0.1, 0.07, crystalBlue, 0.16, 1.72, 0.3));

    // --- PUNHOS PRETOS NAS MÃOS ---
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.46, 0.24, 0.46, blackMat, 0, -0.62, 0));
    }

    // --- FAIXA AZUL ROYAL ENROLADA NA CINTURA + CORRENTES E PINGENTES ---
    rig.body.add(box(1.0, 0.38, 0.6, blueSashMat, 0, 1.02, 0));
    // Faixa caindo na perna direita (lado esquerdo da tela)
    rig.body.add(box(0.18, 0.68, 0.08, blueSashMat, -0.36, 0.72, 0.28));

    // Correntes prateadas cruzadas na faixa
    const chain1 = box(0.04, 0.72, 0.06, silverMat, 0.0, 1.0, 0.32);
    chain1.rotation.z = 1.25;
    chain1.rotation.y = 0.2;
    rig.body.add(chain1);

    const chain2 = box(0.04, 0.78, 0.06, silverMat, 0.0, 0.96, 0.32);
    chain2.rotation.z = 1.35;
    chain2.rotation.y = -0.25;
    rig.body.add(chain2);

    // Pingente grande de estrela com gema azul no quadril
    rig.body.add(box(0.22, 0.22, 0.08, silverMat, 0.26, 1.02, 0.32));
    rig.body.add(box(0.1, 0.1, 0.09, crystalBlue, 0.26, 1.02, 0.33));
    rig.body.add(box(0.06, 0.28, 0.06, silverMat, 0.26, 0.8, 0.32));

    // Pingentes menores de cruzes azuis pendurados
    for (const x of [-0.2, 0.2]) {
      rig.body.add(box(0.04, 0.18, 0.04, silverMat, x, 0.78, 0.31));
      rig.body.add(box(0.08, 0.1, 0.05, crystalBlue, x, 0.68, 0.31));
    }

    // --- CALÇA PRETA E BOTAS PRETAS ---
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.64, 0.5, plastic(PANTS), 0, -0.3, 0));
      leg.add(box(0.54, 0.46, 0.56, blackMat, 0, -0.78, 0.02));
      leg.add(box(0.56, 0.1, 0.6, plastic(0x1f1f26), 0, -0.94, 0.04));
      leg.add(box(0.12, 0.14, 0.06, silverMat, 0, -0.74, 0.3));
    }

    // --- ANÉIS ELEMENTAIS NAS MÃOS ---
    const handMat = glow(0x3b82f6);
    const handFx: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 5, 14), handMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.02;
      hand.add(ring);
      const cube = box(0.13, 0.13, 0.13, handMat, 0, -0.06, 0.2);
      hand.add(cube);
      handFx.push(cube);
    }

    // Layered elemental spirit masks and articulated raven wings.
    const animals: THREE.Group[]=[];
    const ice=plastic(0x8bdcff,{metalness:.25,roughness:.32});
    const frost=glow(0xb8efff), flame=glow(0xff812b), water=glow(0x399dff), thunder=glow(0xffe34c);
    const darkIce=plastic(0x345a80), ember=plastic(0x702b18), deepWater=plastic(0x164b79);
    const bison=new THREE.Group();
    bison.add(box(.78,.48,.52,darkIce,0,.43,.28),box(.58,.28,.35,ice,0,.22,.61));
    for(const side of [-1,1]){
      const horn=box(.62,.17,.19,frost,side*.53,.62,.22);horn.rotation.z=side*.38;bison.add(horn);
      const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.42,4),ice);tip.position.set(side*.82,.85,.22);tip.rotation.z=-side*.25;bison.add(tip);
      bison.add(box(.12,.08,.08,frost,side*.23,.46,.56));
    }
    for(let i=-2;i<=2;i++){const shard=new THREE.Mesh(new THREE.ConeGeometry(.12,.35,4),ice);shard.position.set(i*.15,.82,-.02);bison.add(shard);}
    const wolf=new THREE.Group();
    wolf.add(box(.65,.45,.46,ember,0,.44,.25),box(.38,.22,.48,ember,0,.26,.58),box(.32,.08,.38,flame,0,.16,.59));
    for(const side of [-1,1]){
      const ear=new THREE.Mesh(new THREE.ConeGeometry(.17,.46,4),ember);ear.position.set(side*.24,.82,.14);ear.rotation.z=-side*.24;wolf.add(ear);
      wolf.add(box(.14,.07,.07,flame,side*.19,.47,.51));
      for(let i=0;i<3;i++){const tuft=new THREE.Mesh(new THREE.ConeGeometry(.13,.35,4),flame);tuft.position.set(side*(.29+i*.07),.38-i*.09,.04);tuft.rotation.z=-side*.8;wolf.add(tuft);}
    }
    const snake=new THREE.Group();
    snake.add(box(.62,.35,.45,deepWater,0,.38,.3),box(.48,.18,.48,water,0,.22,.55));
    for(const side of [-1,1]){
      const hood=box(.28,.57,.13,deepWater,side*.37,.42,.08);hood.rotation.z=-side*.27;snake.add(hood);
      snake.add(box(.1,.07,.08,water,side*.19,.43,.55));
      const fang=new THREE.Mesh(new THREE.ConeGeometry(.045,.22,4),silverMat);fang.rotation.z=Math.PI;fang.position.set(side*.16,.1,.68);snake.add(fang);
    }
    const raven=new THREE.Group();
    raven.add(box(.56,.36,.42,blackMat,0,.45,.29));
    const beak=new THREE.Mesh(new THREE.ConeGeometry(.17,.4,4),thunder);beak.rotation.x=Math.PI/2;beak.position.set(0,.32,.65);raven.add(beak);
    for(const side of [-1,1])raven.add(box(.12,.07,.08,thunder,side*.19,.48,.52));
    for(const g of [bison,wolf,snake,raven]){g.visible=false;rig.head.add(g);animals.push(g);}
    const wings=new THREE.Group();rig.body.add(wings);wings.visible=false;
    const feathers:THREE.Group[]=[];
    for(const side of [-1,1]){
      const wing=new THREE.Group();wing.position.set(side*.37,1.8,-.34);wings.add(wing);feathers.push(wing);
      for(let i=0;i<7;i++){
        const feather=box(.22,1.05-i*.075,.11,blackMat,side*(.22+i*.21),-.15-i*.035,-.05);
        feather.rotation.z=side*(.75+i*.085);wing.add(feather);
        const edge=box(.045,.72-i*.055,.12,thunder,side*(.27+i*.21),-.16-i*.035,-.05);edge.rotation.z=feather.rotation.z;wing.add(edge);
      }
    }
    const aura=new THREE.Group();rig.root.add(aura);aura.visible=false;
    const auraMat=new THREE.MeshBasicMaterial({color:0x7dd3fc,transparent:true,opacity:.55,depthWrite:false});
    for(let i=0;i<12;i++){const mote=new THREE.Mesh(new THREE.OctahedronGeometry(.09),auraMat);aura.add(mote);}
    // Barreira/Painel elemental
    ward(rig, "pane", 0x9be7ff, 0xbfefff);

    return (f, time) => {
      const elem = elementOf(f);
      const color=(ELEMENTS[elem] ?? ELEMENTS[0]).color;
      handMat.color.set(color); handMat.emissive.set(color); auraMat.color.set(color);
      const casting=["throw","cast","ult","slash","slash2","spin","dash"].includes(f.anim.name);
      aura.visible=!f.dead && casting;
      aura.children.forEach((m,i)=>{const phase=(time*1.6+i/12)%1;const angle=time*3+i*Math.PI/6;m.position.set(Math.cos(angle)*(0.7+phase*.65),.3+phase*1.8,Math.sin(angle)*(0.7+phase*.65));m.scale.setScalar(1-phase*.6);m.rotation.set(time*2,i,time);});
      handMat.emissiveIntensity = 1.5 + Math.sin(time * 5) * 0.4;

      const active = (f.cds[1] ?? 0) > 7.4;
      for (let i = 0; i < animals.length; i++) {
        const g = animals[i];
        if (g) g.visible = !f.dead && active && i === elem;
      }

      wings.visible = !f.dead && f.statuses.some((s) => s.kind === "voo");
      feathers.forEach((wing,i)=>{wing.rotation.y=(i===0?-1:1)*(.25+Math.sin(time*12)*.55);});
      wings.rotation.x = Math.sin(time * 12) * 0.3;

      for (const m of handFx) m.rotation.set(time * 2, time, time * 1.5);

      // Leve movimento dos cachos do cabelo
      locks.rotation.z = Math.sin(time * 2.5) * 0.025;
    };
  },
};
