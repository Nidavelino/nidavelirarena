import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { costume } from "./helpers";

const SKIN = 0xf8e0d6;
const WINE = 0x6d1a30;
const HAIR = 0xc31f35;

function veins(ctx: CanvasRenderingContext2D, s: number, seed: number, count: number) {
  let a = seed;
  const rnd = () => (a = (a * 16807) % 2147483647) / 2147483647;
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    let x = rnd() * s;
    let y = rnd() * s * 0.25;
    ctx.strokeStyle = i % 2 ? "rgba(200,25,50,0.85)" : "rgba(125,20,70,0.65)";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 8; j++) {
      x += (rnd() - 0.5) * s * 0.22;
      y += s * 0.11;
      ctx.lineTo(x, y);
      if (rnd() < 0.45) {
        ctx.lineTo(x + (rnd() - 0.5) * s * 0.22, y + s * 0.06);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }
}

const runeTexture = () =>
  canvasTexture(128, (ctx, s) => {
    ctx.strokeStyle = "#f5d77f";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(s / 2, s / 2, s * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    for (const rot of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * Math.PI * 2) / 3;
        ctx.lineTo(s / 2 + Math.cos(a) * s * 0.4, s / 2 + Math.sin(a) * s * 0.4);
      }
      ctx.closePath();
      ctx.stroke();
    }
  });

export const claireLook: LookDef = {
  frame: "slender",
  scale: 0.8,
  skin: SKIN,
  torso: WINE,
  arms: SKIN,
  legs: 0x1c1420,
  face(ctx, s) {
    const rect = (color: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = color;
      ctx.fillRect(x * s, y * s, w * s, h * s);
    };
    rect("#f8e0d6", 0, 0, 1, 1);
    for (const x of [0.3, 0.7]) {
      rect("#8a2432", x - 0.09, 0.345, 0.18, 0.022);
      rect("#3a1216", x - 0.11, 0.42, 0.22, 0.035);
      rect("#fff8ee", x - 0.09, 0.455, 0.18, 0.12);
      rect("#d99a00", x - 0.06, 0.455, 0.12, 0.12);
      rect("#ffd93b", x - 0.06, 0.515, 0.12, 0.06);
      rect("#5a3200", x - 0.022, 0.48, 0.044, 0.06);
      rect("#ffffff", x - 0.045, 0.465, 0.035, 0.035);
      rect("#3a1216", x < 0.5 ? x - 0.135 : x + 0.095, 0.4, 0.04, 0.035);
      rect("rgba(236,110,120,0.35)", x - 0.11, 0.62, 0.16, 0.055);
    }
    for (const x of [0.3, 0.7]) rect("#d9a29f", x - .07, .581, .14, .018);
    rect("#b23449", .55, .715, .04, .03);
    rect("#dfaea0", 0.485, 0.63, 0.03, 0.03);
    rect("#c4495e", 0.43, 0.735, 0.14, 0.022);
    rect("#e4808c", 0.455, 0.757, 0.09, 0.025);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#6d1a30";
    ctx.fillRect(0, 0, s, s);
    const v = (color: string, half: number, depth: number) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(s * (0.5 - half), 0);
      ctx.lineTo(s * 0.5, s * depth);
      ctx.lineTo(s * (0.5 + half), 0);
      ctx.fill();
    };
    v("#8f2a44", 0.27, 0.43);
    v("#f8e0d6", 0.21, 0.35);
    ctx.fillStyle = "#450c20";
    for (const [x,y,r] of [[.26,.54,.035],[.31,.63,.016],[.21,.59,.012]] as const) {
      ctx.beginPath(); ctx.arc(x*s,y*s,r*s,0,Math.PI*2); ctx.fill();
    }
  },
  sleeve(ctx, s) {
    veins(ctx, s, 5, 5);
  },
  build(rig) {
    costume(rig, "claire", WINE, 0x9f6c58);

    const hairMat = plastic(HAIR);
    const hairLight = plastic(0xe0394a);
    const leather = plastic(0x4a2c1d);
    const gold = plastic(0xe6c25a, { metalness: 0.7 });
    const bone = plastic(0xfff6ee);
    const glow = (color: number, emissive: number, k = 2) =>
      new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: k, roughness: 0.2 });
    const glowRed = glow(0x400008, 0xff1a3c);
    const glowYellow = glow(0x403000, 0xffc400);
    const crystal = new THREE.MeshStandardMaterial({
      color: 0xff3b5c, emissive: 0x900020, emissiveIntensity: 1.3, roughness: 0.08,
      metalness: 0.35, flatShading: true, transparent: true, opacity: 0.88,
    });

    const add = <T extends THREE.Object3D>(parent: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => {
      o.position.set(x, y, z);
      parent.add(o);
      return o;
    };
    const cone = (p: THREE.Object3D, r: number, h: number, m: THREE.Material,
      x: number, y: number, z: number, rz = 0, rx = 0) => {
      const c = add(p, new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), m), x, y, z);
      c.rotation.set(rx, 0, rz);
      return c;
    };
    const slab = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material,
      x: number, y: number, z: number, rz = 0) => {
      const b = add(p, box(w, h, d, m), x, y, z);
      b.rotation.z = rz;
      return b;
    };

    // Cabelo curto em camadas, com pontas delicadas viradas para dentro.
    const hair = add(rig.head, new THREE.Group());
    slab(hair, 0.58, 0.12, 0.56, hairMat, 0, 0.62, -0.01);
    slab(hair, 0.44, 0.08, 0.44, hairMat, 0, 0.71, -0.02);
    slab(hair, 0.56, 0.52, 0.12, hairMat, 0, 0.37, -0.27);
    for (const s of [-1, 1]) {
      slab(hair, 0.09, 0.46, 0.42, hairMat, s * 0.29, 0.38, -0.06);
      slab(hair, 0.09, 0.14, 0.34, hairMat, s * 0.265, 0.13, -0.04, s * 0.45);
      slab(hair, 0.08, 0.38, 0.09, hairLight, s * 0.275, 0.33, 0.21, -s * 0.07);
    }
    slab(hair, 0.3, 0.13, 0.07, hairMat, -0.13, 0.54, 0.265, 0.3);
    slab(hair, 0.22, 0.11, 0.07, hairMat, 0.16, 0.555, 0.265, -0.34);
    slab(hair, 0.14, 0.05, 0.08, hairLight, -0.07, 0.585, 0.27, 0.3);
    slab(hair, 0.11, 0.05, 0.05, gold, 0.22, 0.53, 0.31, -0.34);

    // Forma Ultimate: cabeça monstruosa.
    const pendant = glow(0x690024,0xff2345);
    add(rig.body,new THREE.Mesh(new THREE.OctahedronGeometry(.093),pendant),0,1.98,.286).scale.y = 1.36;
    slab(rig.armR,.29,.33,.31,leather,0,-.85,0);
    slab(rig.armL,.3,.17,.3,leather,0,-.94,0);
    slab(rig.armR,.31,.045,.33,gold,0,-.71,0);
    const spine = add(rig.body,new THREE.Group());
    for (let i=0; i<5; i++) cone(spine,.114,.54-i*.055,crystal,0,2.14-i*.19,-.33,0,-1.06);
    const ultHead = add(rig.head, new THREE.Group());
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++)
        cone(ultHead, 0.1, 0.42, hairMat, s * (0.3 + i * 0.02), 0.62 - i * 0.14, -0.2, -s * (0.7 + i * 0.3), -0.3);
      slab(ultHead, 0.11, 0.035, 0.02, glowYellow, s * 0.1, 0.305, 0.25, s * 0.18);
    }
    slab(ultHead, 0.38, 0.19, 0.03, plastic(0x240408), 0, 0.13, 0.245);
    const jaw = add(ultHead,new THREE.Group(),0,.09,.24);
    slab(jaw,.37,.07,.24,plastic(0x6c1027),0,-.045,.09);
    for (let i = 0; i < 7; i++) {
      const x = -0.15 + i * 0.05;
      const big = i === 1 || i === 5;
      cone(ultHead, big ? 0.028 : 0.02, big ? 0.15 : 0.07, bone, x, big ? 0.16 : 0.19, 0.275, Math.PI);
      cone(jaw, 0.019, big ? 0.11 : 0.065, bone, x + 0.025, .025, .18);
    }

    // Garras de cristal nas mãos e antebraços.
    const claws: THREE.Group[] = [];
    for (const [side, hand, arm] of [[1, rig.handL, rig.armL], [-1, rig.handR, rig.armR]] as const) {
      const onHand = add(hand, new THREE.Group());
      add(onHand, new THREE.Mesh(new THREE.OctahedronGeometry(0.16), crystal), side * 0.03, -0.05);
      for (let i = 0; i < 4; i++) {
        const z = -0.12 + i * 0.08;
        cone(onHand, 0.05, 0.3, crystal, side * 0.02, -0.29, z, Math.PI);
        cone(onHand, 0.036, 0.34, crystal, side * 0.02, -0.53, z + 0.07, 0, Math.PI - 0.55);
      }
      const onArm = add(arm, new THREE.Group());
      for (let i = 0; i < 5; i++)
        cone(onArm, 0.065, 0.36 - i * 0.03, crystal, side * 0.17, -0.82 + i * 0.13,
          (i % 2 ? 0.07 : -0.07), -side * 0.75);
      claws.push(onHand, onArm);
    }

    // Cauda segmentada de cristal.
    const tail = add(rig.body, new THREE.Group(), 0, 0.95, -0.28);
    let parent: THREE.Object3D = tail;
    for (let i = 0; i < 7; i++) {
      const seg = add(parent, new THREE.Group(), 0, 0, -0.18);
      if (i) seg.rotation.set(0.18, 0.15, 0);
      add(seg, new THREE.Mesh(new THREE.OctahedronGeometry(0.15 - i * 0.012), crystal)).scale.z = 1.5;
      if (i % 2 === 0) cone(seg, 0.045, 0.22, crystal, 0, 0.11, -0.05, 0, -0.5);
      parent = seg;
    }
    cone(parent, 0.07, 0.4, crystal, 0, 0, -0.22, 0, -Math.PI / 2);

    // Cinto, frascos, botas e pingente.
    slab(rig.body, 1.0, 0.11, 0.56, leather, 0, 1.1, 0);
    slab(rig.body, 0.15, 0.13, 0.58, gold, 0, 1.1, 0);
    slab(rig.body, 0.2, 0.24, 0.15, leather, -0.4, 1.0, 0.2);
    const rune = plastic(0xffffff, { map: runeTexture(), transparent: true, alphaTest: 0.15 });
    add(rig.body, new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), rune), -0.15, 0.92, 0.31);
    [glowRed, glowYellow, glow(0x034364,0x35ccff)].forEach((m, i) => {
      const x = 0.16 + i * 0.11;
      slab(rig.body, 0.08, 0.17, 0.08, m, x, 0.97, 0.31);
      slab(rig.body, 0.06, 0.06, 0.06, leather, x, 1.09, 0.31);
    });
    for (const z of [0.24, -0.24]) slab(rig.body, 0.17, 0.66, 0.05, plastic(WINE), 0.42, 0.72, z);
    for (const leg of [rig.legL, rig.legR]) {
      slab(leg, 0.4, 0.34, 0.4, plastic(0x3a2e35), 0, -0.48, 0);
      slab(leg, 0.42, 0.46, 0.46, plastic(0x18141c), 0, -0.86, 0.02);
      slab(leg, 0.45, 0.07, 0.49, leather, 0, -0.65, 0.02);
      slab(leg, 0.13, 0.09, 0.04, gold, 0, -0.78, 0.26);
    }

    // Ferramentas na forma humana.
    const steel = plastic(0xdfe7ee, { metalness: 0.8 });
    const tool = add(rig.handR, new THREE.Group());
    slab(tool, 0.1, 0.1, 0.46, plastic(WINE), 0, 0, 0.2);
    slab(tool, 0.11, 0.05, 0.3, glowRed, 0, 0, 0.2);
    slab(tool, 0.035, 0.09, 0.46, steel, 0, 0, 0.66);
    slab(tool,.14,.15,.05,gold,0,0,.42);
    const poison = glow(0x490559,0xc041ff);
    const edge = slab(tool,.041,.028,.46,poison,0,-.044,.66);
    const flask = add(rig.handR, new THREE.Group());
    slab(flask, 0.2, 0.26, 0.2, glowRed, 0, -0.14, 0.1);
    slab(flask, 0.09, 0.16, 0.09, steel, 0, 0.06, 0.1);

    // Animação e transição entre as formas.
    const skinBase = new THREE.Color(SKIN), skinUlt = new THREE.Color(0xd9384a);
    const hairBase = new THREE.Color(HAIR), hairUlt = new THREE.Color(0x7a0c22);
    const tint = new THREE.Color(0xffb8c0);
    let mix = 0;
    let small = 0;

    return (f, time, dt) => {
      const victory = f.vars["victory"] === 1;
      const form = f.statuses.find(s => s.kind === "wolf");
      const wolf = !victory && !!form;
      const child = !victory && f.statuses.some((s) => s.kind === "child");
      mix += ((wolf ? 1 : 0) - mix) * (1 - Math.exp(-9 * dt));
      small += ((child ? 1 : 0) - small) * (1 - Math.exp(-10 * dt));
      if (victory) mix = small = 0;
      const bite = f.anim.name === "chimera2" ? Math.max(0,1-f.anim.t/f.anim.dur*3.5) : 0;
      jaw.rotation.x = .17 + bite*1.12 + Math.sin(time*6)*.09;
      hair.rotation.z = Math.sin(time*9)*Math.min(.065,f.speedNow*.009);
      pendant.emissiveIntensity = .24 + f.ult*.01*(1.6+Math.sin(time*(3+f.ult*.05)));
      edge.visible = !victory && f.statuses.some(s => s.kind === "venom");
      const ult = mix > 0.05;
      const posing = !victory && f.vars["versus"] === 1;

      for (const g of [ultHead, spine, tail, ...claws]) {
        g.visible = ult;
        g.scale.setScalar(Math.max(0.001, mix));
      }
      tail.rotation.set(Math.sin(time * 2) * 0.1 * mix, (Math.sin(time * 3.5)*.26 + bite*.48) * mix, 0);
      crystal.emissiveIntensity = 1.3 + Math.sin(time * 5) * 0.45 + (form && form.t < .55 ? 1+Math.sin(time*31) : 0);
      tool.visible = mix < 0.25 && !posing && !rig.showingFlask && !f.dead &&
        !["cast","throw","slash2","inject"].includes(f.anim.name);
      flask.visible = mix < 0.25 && posing;

      rig.grow = (1 + mix * 0.8) * (1 - small * 0.42);
      rig.head.scale.setScalar(1 + small * 0.35);
      tool.scale.setScalar(1 - small * 0.5);
      rig.torso.scale.set(1 + mix * 0.3, 1 + mix * 0.06, 1 + mix * 0.22);
      rig.armL.scale.set(1 + mix * 0.4, 1 + mix * 0.18, 1 + mix * 0.4);
      rig.armR.scale.copy(rig.armL.scale);

      for (const m of rig.skinMats) {
        if (m.map) m.color.setHex(0xffffff).lerp(tint, mix * 0.55);
        else m.color.copy(skinBase).lerp(skinUlt, mix);
      }
      hairMat.color.copy(hairBase).lerp(hairUlt, mix);
    };
  },
};
