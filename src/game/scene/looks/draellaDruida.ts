import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { aimed, costume, blade, hair } from "./helpers";

const SKIN = 0xf3dcc8;
const MOSS_DARK = 0x1b3824;
const MOSS_MID = 0x2f5a38;
const MOSS_LIGHT = 0x4b7f52;
const LEAF_BRIGHT = 0x6eab63;
const BARK_DARK = 0x36271c;
const BARK_MID = 0x5c432e;
const BARK_LIGHT = 0x7a5a3c;
const GOLD = 0xd4af37;
const HAIR_ORANGE = 0xb83b10;
const HAIR_LIGHT = 0xd95b1e;
const HAIR_DARK = 0x8c280a;
const EMERALD = 0x22c55e;

export const draellaDruidaLook: LookDef = {
  frame: "slender",
  scale: 0.96,
  skin: SKIN,
  torso: MOSS_MID,
  arms: MOSS_MID,
  legs: 0x263322,

  face(ctx, s) {
    ctx.fillStyle = "#f3dcc8";
    ctx.fillRect(0, 0, s, s);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#2a1d17";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.06);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(s * (x - 0.09), s * 0.45, s * 0.18, s * 0.08);
      ctx.fillStyle = "#4b6b88";
      ctx.fillRect(s * (x - 0.05), s * 0.45, s * 0.1, s * 0.08);
      ctx.fillStyle = "#141820";
      ctx.fillRect(s * (x - 0.015), s * 0.46, s * 0.03, s * 0.06);
    }
    ctx.fillStyle = "#8c2d0c";
    ctx.fillRect(s * 0.18, s * 0.35, s * 0.22, s * 0.04);
    ctx.fillRect(s * 0.6, s * 0.35, s * 0.22, s * 0.04);
    ctx.fillStyle = "#d4b39c";
    ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.09);
    ctx.fillStyle = "#a86e62";
    ctx.fillRect(s * 0.41, s * 0.72, s * 0.18, s * 0.03);
    ctx.fillStyle = "#bd8a6e";
    for (const [fx, fy] of [[0.22, 0.58], [0.28, 0.61], [0.72, 0.58], [0.78, 0.61]] as const) {
      ctx.fillRect(s * fx, s * fy, s * 0.025, s * 0.025);
    }
    ctx.fillStyle = "#b83b10";
    ctx.fillRect(0, 0, s, s * 0.25);
    ctx.fillRect(0, 0, s * 0.14, s * 0.85);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.85);
    ctx.fillStyle = "#4b7f52";
    ctx.fillRect(s * 0.24, s * 0.12, s * 0.09, s * 0.05);
    ctx.fillRect(s * 0.66, s * 0.14, s * 0.09, s * 0.05);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(s * 0.47, s * 0.08, s * 0.06, s * 0.06);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#2f5a38";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1b3824";
    ctx.fillRect(0, 0, s, s * 0.32);
    ctx.fillStyle = "#4b7f52";
    ctx.fillRect(s * 0.24, s * 0.34, s * 0.52, s * 0.2);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = s * 0.045;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.34);
    ctx.lineTo(s * 0.5, s * 0.68);
    ctx.lineTo(s * 0.82, s * 0.34);
    ctx.stroke();
    ctx.strokeStyle = "#5c432e";
    ctx.lineWidth = s * 0.075;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.36);
    ctx.lineTo(s * 0.84, s * 0.88);
    ctx.moveTo(s * 0.86, s * 0.36);
    ctx.lineTo(s * 0.16, s * 0.88);
    ctx.stroke();
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(s * 0.42, s * 0.46, s * 0.16, s * 0.14);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(s * 0.46, s * 0.50, s * 0.08, s * 0.06);
    ctx.fillStyle = "#d4af37";
    for (let i = 0; i < 3; i++) ctx.fillRect(s * 0.47, s * (0.68 + i * 0.1), s * 0.06, s * 0.04);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#2f5a38";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1b3824";
    for (let i = 0; i < 3; i++) ctx.fillRect(0, s * (0.18 + i * 0.25), s, s * 0.08);
    ctx.fillStyle = "#d4af37";
    ctx.fillRect(0, s * 0.15, s, s * 0.03);
    ctx.fillRect(0, s * 0.88, s, s * 0.04);
    ctx.fillStyle = "#4b7f52";
    ctx.fillRect(s * 0.2, s * 0.42, s * 0.6, s * 0.14);
  },

  build(rig) {
    costume(rig, "draella_bosque", MOSS_MID, BARK_MID);
    const skin = plastic(SKIN);
    const mossDark = plastic(MOSS_DARK, { roughness: 0.85 });
    const mossMid = plastic(MOSS_MID, { roughness: 0.8 });
    const mossLight = plastic(MOSS_LIGHT, { roughness: 0.75 });
    const leafBright = plastic(LEAF_BRIGHT, { roughness: 0.7 });
    const leather = plastic(BARK_MID, { roughness: 0.8 });
    const lightLeather = plastic(BARK_LIGHT, { roughness: 0.8 });
    const darkLeather = plastic(BARK_DARK, { roughness: 0.85 });
    const gold = plastic(GOLD, { metalness: 0.75, roughness: 0.25 });
    const emerald = plastic(EMERALD, { metalness: 0.3, roughness: 0.2, emissive: 0x15803d, emissiveIntensity: 0.8 });
    const hairMat = plastic(HAIR_ORANGE, { roughness: 0.85 });
    const hairLight = plastic(HAIR_LIGHT, { roughness: 0.85 });
    const hairDark = plastic(HAIR_DARK, { roughness: 0.85 });

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.44, 4), skin);
      ear.position.set(side * 0.42, 0.4, 0.02);
      ear.rotation.z = -side * Math.PI * 0.48;
      ear.rotation.y = side * 0.18;
      rig.head.add(ear);
      rig.head.add(box(0.04, 0.12, 0.04, gold, side * 0.39, 0.22, 0.12));
      rig.head.add(box(0.07, 0.08, 0.05, emerald, side * 0.39, 0.14, 0.12));
    }

    const locks = hair(rig, HAIR_ORANGE, 2.2, { curly: true });
    rig.head.add(box(0.78, 0.24, 0.78, hairMat, 0, 0.66, -0.02));
    rig.head.add(box(0.72, 0.18, 0.72, hairDark, 0, 0.78, -0.06));
    for (let i = -2; i <= 2; i++) {
      rig.head.add(box(0.14, 0.28 + (i % 2) * 0.12, 0.14, i % 2 === 0 ? hairMat : hairLight, i * 0.14, 0.54, 0.34));
    }
    for (const side of [-1, 1]) {
      rig.head.add(box(0.18, 0.95, 0.28, hairMat, side * 0.4, 0.12, -0.12));
      rig.head.add(box(0.16, 0.65, 0.18, hairLight, side * 0.36, -0.2, 0.22));
      rig.head.add(box(0.14, 0.48, 0.16, hairDark, side * 0.4, -0.42, 0.18));
    }
    rig.head.add(box(0.72, 0.85, 0.24, hairDark, 0, 0.15, -0.34));

    rig.head.add(box(0.52, 0.06, 0.06, gold, 0, 0.56, 0.37));
    rig.head.add(box(0.12, 0.10, 0.08, emerald, 0, 0.56, 0.39));
    for (const side of [-1, 1]) {
      const leaf = box(0.12, 0.06, 0.07, mossLight, side * 0.20, 0.58, 0.37);
      leaf.rotation.z = side * 0.4;
      rig.head.add(leaf);
      const sideLeaf1 = box(0.12, 0.07, 0.08, leafBright, side * 0.42, 0.34, 0.16);
      sideLeaf1.rotation.z = side * 0.6;
      rig.head.add(sideLeaf1);
      const sideLeaf2 = box(0.11, 0.06, 0.08, mossLight, side * 0.44, 0.14, 0.10);
      sideLeaf2.rotation.z = -side * 0.4;
      rig.head.add(sideLeaf2);
      rig.head.add(box(0.07, 0.07, 0.07, plastic(0xfef3c7), side * 0.38, 0.24, 0.20));
      rig.head.add(box(0.04, 0.04, 0.08, gold, side * 0.38, 0.24, 0.21));
    }

    rig.body.add(box(0.88, 0.26, 0.68, mossDark, 0, 2.12, 0.02));
    rig.body.add(box(0.96, 0.12, 0.72, mossMid, 0, 2.02, 0));
    for (const arm of [rig.armL, rig.armR]) {
      const side = arm === rig.armL ? 1 : -1;
      arm.add(box(0.56, 0.16, 0.58, mossMid, side * 0.04, 0.10, 0));
      arm.add(box(0.58, 0.05, 0.60, gold, side * 0.05, 0.02, 0));
      arm.add(box(0.52, 0.14, 0.54, mossLight, side * 0.10, -0.02, 0));
      arm.add(box(0.54, 0.04, 0.56, gold, side * 0.12, -0.09, 0));
      arm.add(box(0.52, 0.20, 0.52, mossMid, 0, -0.56, 0));
      arm.add(box(0.54, 0.05, 0.54, gold, 0, -0.46, 0));
      arm.add(box(0.54, 0.05, 0.54, gold, 0, -0.66, 0));
    }

    rig.body.add(box(0.90, 0.74, 0.54, mossMid, 0, 1.62, 0));
    rig.body.add(box(0.56, 0.24, 0.56, mossLight, 0, 1.72, 0.02));
    for (const dir of [-1, 1]) {
      const vTrim = box(0.05, 0.52, 0.06, gold, dir * 0.16, 1.72, 0.29);
      vTrim.rotation.z = dir * 0.55;
      rig.body.add(vTrim);
      const strap = box(0.11, 0.82, 0.06, leather, dir * 0.08, 1.66, 0.28);
      strap.rotation.z = dir * 0.55;
      rig.body.add(strap);
    }
    rig.body.add(box(0.18, 0.18, 0.08, gold, 0, 1.66, 0.3));
    rig.body.add(box(0.09, 0.09, 0.09, emerald, 0, 1.66, 0.31));

    const skirt: THREE.Mesh[] = [];
    for (const [x, z, h, r] of [[-0.22, 0.25, 0.62, 0.05], [0.22, 0.25, 0.54, -0.06], [-0.24, -0.25, 0.58, -0.04], [0.22, -0.25, 0.64, 0.05]] as const) {
      const panel = box(0.4, h, 0.08, mossDark, x, 0.96 - h / 2, z);
      panel.rotation.z = r;
      rig.body.add(panel);
      skirt.push(panel);
    }
    rig.body.add(box(0.24, 0.46, 0.08, mossMid, -0.14, 0.72, 0.27));
    rig.body.add(box(0.24, 0.42, 0.08, mossMid, 0.14, 0.74, 0.27));
    rig.body.add(box(0.12, 0.06, 0.09, gold, -0.14, 0.50, 0.27));
    rig.body.add(box(0.12, 0.06, 0.09, gold, 0.14, 0.52, 0.27));

    for (const leg of [rig.legL, rig.legR]) leg.add(box(0.5, 0.62, 0.5, plastic(0x263322), 0, -0.24, 0));
    rig.body.add(box(0.98, 0.14, 0.58, leather, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.16, 0.6, gold, 0, 1.06, 0.01));
    rig.body.add(box(0.08, 0.08, 0.61, emerald, 0, 1.06, 0.02));
    const belt2 = box(0.96, 0.1, 0.58, mossMid, 0, 0.94, 0);
    belt2.rotation.z = 0.12;
    rig.body.add(belt2);
    rig.body.add(box(0.28, 0.36, 0.22, lightLeather, -0.42, 0.84, 0.18));
    rig.body.add(box(0.3, 0.12, 0.24, mossLight, -0.42, 0.96, 0.18));
    rig.body.add(box(0.08, 0.08, 0.04, gold, -0.42, 0.88, 0.3));
    rig.body.add(box(0.14, 0.28, 0.14, emerald, -0.16, 0.78, 0.28));
    rig.body.add(box(0.16, 0.05, 0.16, gold, -0.16, 0.94, 0.28));
    rig.body.add(box(0.16, 0.05, 0.16, gold, -0.16, 0.64, 0.28));
    rig.body.add(box(0.08, 0.42, 0.08, lightLeather, 0.4, 0.8, 0.2));
    rig.body.add(box(0.10, 0.08, 0.10, gold, 0.4, 0.58, 0.2));

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.52, 0.46, 0.56, leather, 0, -0.76, 0.04));
      leg.add(box(0.54, 0.12, 0.58, mossMid, 0, -0.54, 0.03));
      leg.add(box(0.56, 0.05, 0.60, gold, 0, -0.60, 0.03));
      leg.add(box(0.54, 0.1, 0.6, darkLeather, 0, -0.96, 0.06));
      for (let i = 0; i < 3; i++) {
        const laceA = box(0.26, 0.04, 0.04, lightLeather, 0, -0.66 - i * 0.11, 0.32);
        laceA.rotation.z = 0.45;
        const laceB = box(0.26, 0.04, 0.04, lightLeather, 0, -0.66 - i * 0.11, 0.32);
        laceB.rotation.z = -0.45;
        leg.add(laceA, laceB);
      }
      leg.add(box(0.06, 0.1, 0.1, gold, 0.27, -0.7, 0.12));
    }

    const cape = new THREE.Group();
    cape.position.set(0, 2.02, -0.34);
    const capeMat = plastic(0x1b3b24, { roughness: 0.95 });
    const capeInner = plastic(0x264d30, { roughness: 0.95 });
    cape.add(box(0.88, 0.24, 0.08, mossDark, 0, -0.06, 0));
    cape.add(box(0.28, 1.38, 0.06, capeMat, -0.28, -0.72, 0));
    cape.add(box(0.26, 1.08, 0.06, capeInner, 0.02, -0.58, 0));
    cape.add(box(0.28, 1.28, 0.06, capeMat, 0.3, -0.68, 0));
    cape.add(box(0.14, 0.10, 0.09, gold, 0, -0.04, 0.02));
    rig.body.add(cape);

    const wood = plastic(0x5a3d24, { roughness: 0.75 });
    const bow = new THREE.Group();
    const upper = box(0.11, 0.72, 0.11, wood, 0, 0.38, 0.16);
    const lower = box(0.11, 0.72, 0.11, wood, 0, -0.38, 0.16);
    upper.rotation.x = -0.4;
    lower.rotation.x = 0.4;
    bow.add(upper, lower);
    bow.add(box(0.035, 1.32, 0.035, plastic(0xe5dcc6), 0, 0, -0.08));
    bow.add(box(0.09, 0.28, 0.09, darkLeather, 0, 0, 0.25));
    for (const y of [0.34, -0.34]) {
      bow.add(box(0.14, 0.18, 0.14, mossLight, 0, y, 0.23));
      bow.add(box(0.16, 0.05, 0.16, gold, 0, y + 0.10, 0.23));
      const bLeaf = box(0.12, 0.07, 0.08, leafBright, 0, y + (y > 0 ? 0.22 : -0.22), 0.16);
      bLeaf.rotation.x = y > 0 ? 0.5 : -0.5;
      bow.add(bLeaf);
    }
    bow.add(box(0.07, 0.10, 0.07, emerald, 0, 0.76, 0.02));
    bow.add(box(0.07, 0.10, 0.07, emerald, 0, -0.76, 0.02));
    rig.handL.add(aimed(bow));
    rig.handR.add(blade(0xa7f3d0, 0.7, 0.14));

    const quiver = new THREE.Group();
    quiver.position.set(0.22, 1.68, -0.44);
    quiver.rotation.z = -0.28;
    quiver.add(box(0.26, 0.85, 0.24, plastic(0x4a3523), 0, 0, 0));
    quiver.add(box(0.28, 0.1, 0.26, mossMid, 0, 0.34, 0));
    quiver.add(box(0.28, 0.05, 0.26, gold, 0, 0.40, 0));
    for (const x of [-0.07, 0.0, 0.07]) {
      quiver.add(box(0.03, 0.65, 0.03, plastic(0xd6c29e), x, 0.48, 0));
      quiver.add(box(0.09, 0.18, 0.06, leafBright, x, 0.80, 0));
      quiver.add(box(0.06, 0.10, 0.05, mossLight, x, 0.86, 0));
    }
    rig.body.add(quiver);

    const forestGlow = plastic(0x86efac, { emissive: 0x22c55e, emissiveIntensity: 1.8, roughness: 0.15 });
    const spear = new THREE.Group();
    const spearShaft = box(0.1, 0.2, 2.6, forestGlow, 0, -1.1, 0);
    spearShaft.rotation.x = Math.PI / 2;
    spear.add(spearShaft);
    const spearTip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 4), forestGlow);
    spearTip.position.set(0, -2.38, 0);
    spearTip.rotation.x = -Math.PI / 2;
    spear.add(spearTip);
    spear.add(box(0.26, 0.12, 0.26, gold, 0, -2.08, 0));
    rig.handR.add(spear);

    const leafParticlesGroup = new THREE.Group();
    rig.root.add(leafParticlesGroup);
    const leafParticleMat = plastic(0x6eab63, { emissive: 0x22c55e, emissiveIntensity: 1.4, roughness: 0.4 });
    const leafParticleGold = plastic(0xeab308, { emissive: 0xd97706, emissiveIntensity: 1.2, roughness: 0.4 });
    interface LeafPart { mesh: THREE.Mesh; angle: number; radius: number; speed: number; phase: number; height: number }
    const leafParts: LeafPart[] = [];
    for (let i = 0; i < 12; i++) {
      const mesh = box(0.09, 0.04, 0.13, i % 4 === 0 ? leafParticleGold : leafParticleMat);
      leafParticlesGroup.add(mesh);
      leafParts.push({ mesh, angle: (i / 12) * Math.PI * 2, radius: 0.5 + (i % 3) * 0.2, speed: 1.2 + (i % 3) * 0.4, phase: i * 1.1, height: (i % 4) * 0.45 });
    }

    return (f, time) => {
      const shooting = f.anim.name === "shoot" && (f.cds[3] ?? 0) > 9;
      spear.visible = shooting;
      locks.rotation.z = Math.sin(time * 2) * 0.025;
      cape.rotation.x = 0.1 + Math.min(0.8, f.speedNow * 0.06) + Math.sin(time * 1.7) * 0.03;
      skirt.forEach((p, i) => { p.rotation.x = (i < 2 ? -1 : 1) * Math.min(0.5, f.speedNow * 0.05); });
      const energyPulse = Math.sin(time * 5) * 0.35;
      (forestGlow as THREE.MeshToonMaterial).emissiveIntensity = (shooting ? 2.6 : 1.2) + energyPulse;
      (emerald as THREE.MeshToonMaterial).emissiveIntensity = 0.8 + Math.sin(time * 4) * 0.25;
      const active = shooting || f.speedNow > 2;
      for (let i = 0; i < leafParts.length; i++) {
        const p = leafParts[i];
        if (!p) continue;
        const ang = p.angle + time * p.speed * (active ? 1.8 : 0.7);
        const life = (time * (active ? 0.7 : 0.35) + p.phase) % 1;
        const r = p.radius * (0.9 + Math.sin(time * 2 + p.phase) * 0.15);
        p.mesh.position.set(Math.cos(ang) * r, 0.4 + life * (active ? 2.2 : 1.4) + p.height * 0.25, Math.sin(ang) * r);
        p.mesh.rotation.set(time * 2 + p.phase, ang, Math.sin(time * 3 + p.phase) * 0.8);
        p.mesh.scale.setScalar(active ? 1.15 : 0.75);
      }
    };
  },
};
