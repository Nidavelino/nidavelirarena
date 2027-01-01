import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { costume, glow, hair } from "./helpers";

const SKIN = 0xcfa278;
const HAIR_DARK = 0x1a1412;
const TUNIC_OLIVE = 0x252b22;
const PANTS_OLIVE = 0x21261e;
const WRAP_LIGHT = 0xc2c8d0;
const WRAP_DARK = 0x727982;
const BANDAGE_WHITE = 0xe8e6e1;
const HEADBAND = 0x1c1e22;
const PLATE_METAL = 0xa3abb6;
const SANDAL_DARK = 0x171917;
const LEATHER_DARK = 0x2b231c;
const BLADE_METAL = 0x8d9499;
const BLADE_DARK = 0x5f666b;
const BLADE_EDGE = 0xd0d7dd;

export const gutsZabuzaLook: LookDef = {
  frame: "strong",
  scale: 1.06,
  skin: SKIN,
  torso: TUNIC_OLIVE,
  arms: SKIN,
  legs: PANTS_OLIVE,

  face(ctx, s) {
    ctx.fillStyle = "#cfa278";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#181210";
    ctx.fillRect(s * 0.14, s * 0.34, s * 0.26, s * 0.055);
    ctx.fillRect(s * 0.60, s * 0.34, s * 0.26, s * 0.055);
    for (const x of [0.30, 0.70]) {
      ctx.fillStyle = "#141010";
      ctx.fillRect(s * (x - 0.11), s * 0.40, s * 0.22, s * 0.09);
      ctx.fillStyle = "#f1f5f9";
      ctx.fillRect(s * (x - 0.08), s * 0.42, s * 0.16, s * 0.055);
      ctx.fillStyle = "#3a2418";
      ctx.fillRect(s * (x - 0.025), s * 0.42, s * 0.05, s * 0.055);
      ctx.fillStyle = "#120c0a";
      ctx.fillRect(s * (x - 0.012), s * 0.42, s * 0.025, s * 0.055);
    }
    ctx.fillStyle = "#e8e6e1";
    ctx.fillRect(s * 0.04, s * 0.54, s * 0.92, s * 0.46);
    ctx.fillStyle = "#d4d1ca";
    ctx.fillRect(s * 0.44, s * 0.56, s * 0.12, s * 0.26);
    ctx.strokeStyle = "#b8b4ac";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.08, s * 0.66); ctx.lineTo(s * 0.92, s * 0.62);
    ctx.moveTo(s * 0.10, s * 0.78); ctx.lineTo(s * 0.90, s * 0.76);
    ctx.moveTo(s * 0.14, s * 0.88); ctx.lineTo(s * 0.86, s * 0.88);
    ctx.stroke();
    ctx.fillStyle = "#1c1e22";
    ctx.fillRect(0, s * 0.14, s, s * 0.20);
    ctx.fillStyle = "#a3abb6";
    ctx.fillRect(s * 0.24, s * 0.16, s * 0.52, s * 0.15);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(s * 0.27, s * 0.18, s * 0.46, s * 0.03);
    ctx.strokeStyle = "#1c1e22";
    ctx.lineWidth = s * 0.022;
    for (let i = 0; i < 4; i++) {
      const x = s * (0.37 + i * 0.07);
      ctx.beginPath();
      ctx.moveTo(x, s * 0.20);
      ctx.quadraticCurveTo(x + s * 0.03, s * 0.24, x, s * 0.28);
      ctx.stroke();
    }
    ctx.fillStyle = "#1a1412";
    for (let i = 0; i < 7; i++) ctx.fillRect(s * (0.04 + i * 0.13), 0, s * 0.12, s * (0.14 + (i % 2) * 0.05));
  },

  chest(ctx, s) {
    ctx.fillStyle = "#cfa278"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#252b22"; ctx.fillRect(s * 0.16, 0, s * 0.68, s);
    ctx.fillRect(s * 0.16, 0, s * 0.14, s * 0.35);
    ctx.fillRect(s * 0.70, 0, s * 0.14, s * 0.35);
    ctx.fillStyle = "#e8e6e1"; ctx.fillRect(s * 0.26, s * 0.06, s * 0.48, s * 0.20);
    ctx.strokeStyle = "#b8b4ac"; ctx.lineWidth = s * 0.025; ctx.beginPath();
    ctx.moveTo(s * 0.28, s * 0.15); ctx.lineTo(s * 0.72, s * 0.15);
    ctx.moveTo(s * 0.30, s * 0.23); ctx.lineTo(s * 0.70, s * 0.23); ctx.stroke();
    ctx.fillStyle = "#e8e6e1"; ctx.fillRect(s * 0.22, s * 0.12, s * 0.09, s * 0.62);
    ctx.fillStyle = "#181c17"; ctx.fillRect(s * 0.46, s * 0.42, s * 0.08, s * 0.58);
    ctx.fillStyle = "#2b231c"; ctx.fillRect(0, s * 0.84, s, s * 0.16);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#cfa278"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#c2c8d0"; ctx.fillRect(0, s * 0.46, s, s * 0.54);
    ctx.fillStyle = "#727982";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * (0.14 + i * 0.24), s * 0.46, s * 0.08, s * 0.54);
  },

  build(rig) {
    costume(rig, "zabuza", TUNIC_OLIVE, LEATHER_DARK);
    const skinMat = plastic(SKIN);
    const tunicMat = plastic(TUNIC_OLIVE, { roughness: 0.9 });
    const pantsMat = plastic(PANTS_OLIVE, { roughness: 0.9 });
    const wrapLight = plastic(WRAP_LIGHT, { roughness: 0.88 });
    const wrapDark = plastic(WRAP_DARK, { roughness: 0.9 });
    const bandageMat = plastic(BANDAGE_WHITE, { roughness: 0.92 });
    const headbandMat = plastic(HEADBAND, { roughness: 0.85 });
    const plateMat = plastic(PLATE_METAL, { metalness: 0.78, roughness: 0.28 });
    const sandalMat = plastic(SANDAL_DARK, { roughness: 0.88 });
    const leatherMat = plastic(LEATHER_DARK, { roughness: 0.85 });
    const hairMat = plastic(HAIR_DARK, { roughness: 0.88 });

    hair(rig, HAIR_DARK, 0.34);
    const locks = new THREE.Group(); rig.head.add(locks);
    locks.add(box(0.74, 0.18, 0.74, hairMat, 0, 0.68, -0.02));
    for (let i = -2; i <= 2; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.28, 4), hairMat);
      spike.position.set(i * 0.14, 0.84, -0.02 + Math.abs(i) * 0.02);
      spike.rotation.z = -i * 0.2; spike.rotation.x = -0.15; locks.add(spike);
    }

    rig.head.add(box(0.78, 0.16, 0.78, headbandMat, 0, 0.52, 0));
    rig.head.add(box(0.44, 0.14, 0.06, plateMat, 0, 0.53, 0.38));
    for (let i = 0; i < 4; i++) rig.head.add(box(0.03, 0.09, 0.07, headbandMat, -0.09 + i * 0.06, 0.53, 0.385));
    rig.head.add(box(0.14, 0.12, 0.14, headbandMat, -0.38, 0.52, 0.02));
    const tie1 = box(0.09, 0.07, 0.62, headbandMat, -0.44, 0.48, -0.34);
    tie1.rotation.x = 0.22; tie1.rotation.y = 0.25;
    const tie2 = box(0.09, 0.07, 0.56, headbandMat, -0.40, 0.40, -0.32);
    tie2.rotation.x = 0.35; tie2.rotation.y = 0.15; rig.head.add(tie1, tie2);

    rig.head.add(box(0.68, 0.28, 0.10, bandageMat, 0, 0.22, 0.30));
    rig.head.add(box(0.80, 0.24, 0.64, bandageMat, 0, 0.04, 0.02));
    rig.body.add(box(0.86, 0.22, 0.64, bandageMat, 0, 1.94, 0.02));
    rig.body.add(box(0.74, 0.14, 0.62, plastic(0xd4d1ca), 0, 1.82, 0.04));

    rig.body.add(box(0.88, 0.74, 0.54, tunicMat, 0, 1.50, 0));
    rig.body.add(box(0.14, 0.22, 0.54, tunicMat, -0.28, 1.90, 0));
    rig.body.add(box(0.14, 0.22, 0.54, tunicMat, 0.28, 1.90, 0));
    rig.body.add(box(0.10, 0.68, 0.06, bandageMat, -0.26, 1.62, 0.28));
    rig.body.add(box(0.94, 0.14, 0.58, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.18, 0.22, 0.16, leatherMat, 0.42, 0.92, 0.16));
    rig.body.add(box(0.16, 0.06, 0.18, plateMat, 0.42, 0.98, 0.16));

    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      const hand = side < 0 ? rig.handR : rig.handL;
      for (let i = 0; i < 4; i++) {
        const y = -0.42 - i * 0.09;
        arm.add(box(0.48, 0.085, 0.48, i % 2 === 0 ? wrapLight : wrapDark, 0, y, 0));
      }
      hand.add(box(0.42, 0.18, 0.42, wrapLight, 0, 0.04, 0));
      hand.add(box(0.34, 0.12, 0.34, skinMat, 0, -0.08, 0.02));
    }

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.52, 0.66, 0.54, pantsMat, 0, -0.30, 0));
      leg.add(box(0.12, 0.24, 0.22, leatherMat, 0.26, -0.34, 0.04));
      for (let i = 0; i < 4; i++) {
        const y = -0.68 - i * 0.09;
        leg.add(box(0.46, 0.085, 0.48, i % 2 === 0 ? wrapLight : wrapDark, 0, y, 0.02));
      }
      leg.add(box(0.48, 0.12, 0.56, sandalMat, 0, -1.02, 0.04));
      leg.add(box(0.44, 0.08, 0.22, skinMat, 0, -1.00, 0.30));
    }

    const sword = new THREE.Group();
    sword.add(box(0.14, 0.14, 0.98, leatherMat, 0, 0, -0.42));
    for (let i = 0; i < 5; i++) sword.add(box(0.16, 0.16, 0.08, wrapDark, 0, 0, -0.78 + i * 0.17));
    sword.add(box(0.18, 0.18, 0.12, plateMat, 0, 0, -0.94));
    sword.add(box(0.22, 0.42, 0.14, plateMat, 0, 0.14, 0.10));
    const bladeMetal = plastic(BLADE_METAL, { metalness: 0.82, roughness: 0.32 });
    const bladeDark = plastic(BLADE_DARK, { metalness: 0.78, roughness: 0.4 });
    const bladeEdge = plastic(BLADE_EDGE, { metalness: 0.88, roughness: 0.22 });
    sword.add(box(0.11, 0.68, 1.62, bladeMetal, 0, 0.26, 0.96));
    sword.add(box(0.13, 0.14, 1.68, bladeDark, 0, 0.58, 0.98));
    sword.add(box(0.07, 0.14, 1.62, bladeEdge, 0, -0.06, 0.96));
    const frontBevel = box(0.11, 0.34, 0.62, bladeMetal, 0, 0.40, 2.04);
    frontBevel.rotation.x = 0.18; sword.add(frontBevel);
    const tipHook = box(0.11, 0.16, 0.46, bladeDark, 0, 0.58, 2.22);
    tipHook.rotation.x = 0.28; sword.add(tipHook);
    sword.add(box(0.16, 0.22, 0.26, plastic(0x111418), 0, 0.64, 1.82));
    const notchRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 6, 12, Math.PI), bladeDark);
    notchRim.position.set(0, 0.50, 1.82); notchRim.rotation.y = Math.PI / 2; notchRim.rotation.z = Math.PI; sword.add(notchRim);
    sword.add(box(0.14, 0.22, 0.22, plastic(0x111418), 0, 0.42, 2.14));
    const holeRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.04, 6, 14), bladeEdge);
    holeRing.position.set(0, 0.42, 2.14); holeRing.rotation.y = Math.PI / 2; sword.add(holeRing);
    rig.handR.add(sword);
    rig.handL.visible = false;
    const supportHand = new THREE.Group();
    supportHand.position.set(0, 0, -0.58); supportHand.rotation.x = -0.15;
    supportHand.add(box(0.25, 0.24, 0.24, skinMat, 0, -0.02, 0));
    for (let i = 0; i < 3; i++) supportHand.add(box(0.28, 0.08, 0.08, wrapLight, 0, -0.02, -0.08 + i * 0.08));
    sword.add(supportHand);

    const spark = glow(0x9fd8ff);
    sword.add(box(0.08, 0.10, 1.85, spark, 0, -0.08, 1.05));
    const arcs: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const a = box(0.06, 0.34, 0.06, spark, 0, 0.3, 0.75 + i * 0.45);
      sword.add(a); arcs.push(a);
    }
    const mistGroup = new THREE.Group(); rig.root.add(mistGroup);
    const mistParticles: THREE.Mesh[] = [];
    for (let i = 0; i < 10; i++) {
      const p = box(0.14, 0.14, 0.14, spark); p.visible = false;
      mistGroup.add(p); mistParticles.push(p);
    }

    return (f, time) => {
      const on = f.statuses.some((s) => s.kind === "dragonpower");
      spark.emissiveIntensity = on ? 3.2 + Math.sin(time * 32) * 0.9 : 0.3;
      for (let i = 0; i < arcs.length; i++) {
        const a = arcs[i]; if (!a) continue;
        a.visible = on;
        a.position.y = 0.12 + Math.sin(time * 42 + i * 1.8) * 0.35;
        a.rotation.x = time * 22 + i;
        a.rotation.z = Math.cos(time * 28 + i) * 0.6;
      }
      for (let i = 0; i < mistParticles.length; i++) {
        const p = mistParticles[i]; if (!p) continue;
        p.visible = on; if (!p.visible) continue;
        const ang = time * 2.4 + (i / mistParticles.length) * Math.PI * 2;
        const r = 0.7 + (i % 3) * 0.18;
        p.position.set(Math.cos(ang) * r, 0.5 + ((time * 0.6 + i * 0.17) % 1) * 1.6, Math.sin(ang) * r);
        p.scale.setScalar(0.7 + Math.sin(time * 6 + i) * 0.25);
      }
      locks.rotation.z = Math.sin(time * 2.2) * 0.02;
      tie1.rotation.x = 0.22 + Math.min(0.45, f.speedNow * 0.04) + Math.sin(time * 3) * 0.06;
      tie2.rotation.x = 0.35 + Math.min(0.45, f.speedNow * 0.04) + Math.cos(time * 2.7) * 0.06;
    };
  },
};
