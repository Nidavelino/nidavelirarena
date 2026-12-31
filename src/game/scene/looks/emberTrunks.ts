import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { blade, costume, glow } from "./helpers";

const SKIN = 0xf1d9c5;
const JACKET_BLUE = 0x2563eb;
const JACKET_DARK = 0x1e3a8a;
const SHIRT_DARK = 0x1f2937;
const PANTS_DARK = 0x27272a;
const LEATHER = 0x5c3a21;
const LEATHER_DARK = 0x3a2312;
const STEEL = 0x9ca3af;
const GOLD = 0xeab308;
const HAIR_BASE = 0xb497d8;
const HAIR_SSJ = 0xfacc15;

export const emberTrunksLook: LookDef = {
  frame: "slender",
  scale: 0.9,
  skin: SKIN,
  torso: JACKET_BLUE,
  arms: SKIN,
  legs: PANTS_DARK,

  face(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);

    ctx.fillStyle = "#6b4fa0";
    ctx.fillRect(s * 0.14, s * 0.36, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.36, s * 0.24, s * 0.055);

    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#14181c";
      ctx.fillRect(s * (x - 0.11), s * 0.42, s * 0.22, s * 0.09);
      ctx.fillStyle = "#2dd4bf";
      ctx.fillRect(s * (x - 0.08), s * 0.44, s * 0.16, s * 0.06);
      ctx.fillStyle = "#ccfbf1";
      ctx.fillRect(s * (x - 0.03), s * 0.45, s * 0.05, s * 0.04);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s * (x - 0.015), s * 0.44, s * 0.03, s * 0.06);
    }

    ctx.fillStyle = "#c9a98e";
    ctx.fillRect(s * 0.47, s * 0.55, s * 0.06, s * 0.09);
    ctx.fillStyle = "#8c6250";
    ctx.fillRect(s * 0.41, s * 0.73, s * 0.18, s * 0.035);

    ctx.fillStyle = "#b497d8";
    ctx.fillRect(0, 0, s, s * 0.22);
    ctx.fillRect(0, 0, s * 0.18, s * 0.68);
    ctx.fillRect(s * 0.82, 0, s * 0.18, s * 0.68);
    ctx.fillStyle = "#9675c4";
    ctx.fillRect(s * 0.42, s * 0.02, s * 0.16, s * 0.16);
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(s * 0.47, s * 0.18, s * 0.06, s * 0.10);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(s * 0.30, s * 0.14, s * 0.40, s * 0.72);
    ctx.fillStyle = "#f1d9c5";
    ctx.beginPath();
    ctx.moveTo(s * 0.36, 0);
    ctx.lineTo(s * 0.5, s * 0.24);
    ctx.lineTo(s * 0.64, 0);
    ctx.fill();
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, 0, s, s * 0.14);
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(0, 0, s * 0.18, s * 0.65);
    ctx.fillRect(s * 0.82, 0, s * 0.18, s * 0.65);
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(s * 0.64, s * 0.28, s * 0.14, s * 0.14);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(s * 0.67, s * 0.31, s * 0.08, s * 0.08);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(s * 0.69, s * 0.33, s * 0.04, s * 0.04);
    ctx.strokeStyle = "#5c1a1a";
    ctx.lineWidth = s * 0.085;
    ctx.beginPath();
    ctx.moveTo(s * 0.20, s * 0.08);
    ctx.lineTo(s * 0.82, s * 0.88);
    ctx.stroke();
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.44, s * 0.40, s * 0.12, s * 0.12);
    ctx.fillStyle = "#78350f";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#eab308";
    ctx.fillRect(s * 0.42, s * 0.87, s * 0.16, s * 0.12);
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#f1d9c5";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#2563eb";
    ctx.fillRect(0, 0, s, s * 0.34);
    ctx.fillStyle = "#f1f5f9";
    ctx.fillRect(0, s * 0.28, s, s * 0.08);
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, s * 0.72, s, s * 0.16);
  },

  build(rig) {
    costume(rig, "ember_trunks", JACKET_BLUE, LEATHER);

    const jacketMat = plastic(JACKET_BLUE, { roughness: 0.8 });
    const jacketDark = plastic(JACKET_DARK, { roughness: 0.85 });
    const collarMat = plastic(0xf1f5f9, { roughness: 0.85 });
    const shirtMat = plastic(SHIRT_DARK, { roughness: 0.88 });
    const pantsMat = plastic(PANTS_DARK, { roughness: 0.88 });
    const leatherMat = plastic(LEATHER, { roughness: 0.85 });
    const leatherDark = plastic(LEATHER_DARK, { roughness: 0.9 });
    const steelMat = plastic(STEEL, { metalness: 0.75, roughness: 0.3 });
    const goldMat = plastic(GOLD, { metalness: 0.75, roughness: 0.25 });
    const hairMat = plastic(HAIR_BASE, { roughness: 0.85 });

    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.76, 0.22, 0.76, hairMat, 0, 0.64, -0.02));
    locks.add(box(0.74, 0.44, 0.18, hairMat, 0, 0.36, -0.32));
    for (const side of [-1, 1]) {
      locks.add(box(0.14, 0.44, 0.26, hairMat, side * 0.40, 0.36, -0.06));
      locks.add(box(0.12, 0.38, 0.16, hairMat, side * 0.34, 0.28, 0.22));
    }
    const bangL = box(0.14, 0.24, 0.12, hairMat, -0.12, 0.52, 0.34);
    bangL.rotation.z = 0.25;
    const bangR = box(0.14, 0.24, 0.12, hairMat, 0.12, 0.52, 0.34);
    bangR.rotation.z = -0.25;
    locks.add(bangL, bangR);

    const ssjSpikes: THREE.Mesh[] = [];
    const ssjOffsets: Array<[number, number, number, number, number, number]> = [
      [0, 0.88, 0.02, 0.17, 0.38, 0.19],
      [-0.18, 0.84, 0.00, 0.15, 0.34, 0.16],
      [0.18, 0.84, 0.00, 0.15, 0.34, 0.16],
      [-0.30, 0.72, -0.08, 0.14, 0.32, 0.15],
      [0.30, 0.72, -0.08, 0.14, 0.32, 0.15],
      [-0.12, 0.84, 0.18, 0.13, 0.28, 0.13],
      [0.12, 0.84, 0.18, 0.13, 0.28, 0.13],
      [0, 0.78, -0.22, 0.15, 0.34, 0.16],
    ];
    for (const [x, y, z, w, h, d] of ssjOffsets) {
      const spike = box(w, h, d, hairMat, x, y, z);
      spike.visible = false;
      locks.add(spike);
      ssjSpikes.push(spike);
    }

    rig.body.add(box(0.62, 0.78, 0.52, shirtMat, 0, 1.56, 0));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.24, 0.56, 0.56, jacketMat, side * 0.36, 1.64, 0));
      rig.body.add(box(0.04, 0.56, 0.58, collarMat, side * 0.25, 1.64, 0.01));
      rig.body.add(box(0.24, 0.10, 0.57, jacketDark, side * 0.36, 1.34, 0));
    }
    rig.body.add(box(0.84, 0.14, 0.56, collarMat, 0, 1.94, -0.02));
    rig.body.add(box(0.22, 0.12, 0.08, collarMat, -0.18, 1.92, 0.27));
    rig.body.add(box(0.22, 0.12, 0.08, collarMat, 0.18, 1.92, 0.27));
    rig.body.add(box(0.12, 0.12, 0.06, collarMat, 0.28, 1.78, 0.28));
    rig.body.add(box(0.07, 0.07, 0.07, goldMat, 0.28, 1.78, 0.29));
    rig.body.add(box(0.04, 0.04, 0.08, plastic(0x22c55e), 0.28, 1.78, 0.30));

    const strap = box(0.14, 1.18, 0.58, plastic(0x5c1a1a, { roughness: 0.8 }), 0, 1.46, 0);
    strap.rotation.z = 0.62;
    rig.body.add(strap);
    const buckleChest = box(0.18, 0.18, 0.60, steelMat, -0.10, 1.72, 0);
    buckleChest.rotation.z = 0.62;
    rig.body.add(buckleChest);

    rig.body.add(box(1.00, 0.16, 0.58, leatherMat, 0, 1.06, 0));
    rig.body.add(box(0.20, 0.18, 0.60, goldMat, 0, 1.06, 0.01));
    rig.body.add(box(0.22, 0.30, 0.22, leatherDark, -0.44, 0.82, 0.14));

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.54, 0.28, 0.54, jacketMat, 0, -0.10, 0));
      arm.add(box(0.56, 0.08, 0.56, collarMat, 0, -0.24, 0));
      arm.add(box(0.48, 0.16, 0.48, shirtMat, 0, -0.62, 0));
    }

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.50, 0.64, 0.50, pantsMat, 0, -0.30, 0));
      leg.add(box(0.54, 0.44, 0.56, leatherDark, 0, -0.80, 0.02));
      leg.add(box(0.56, 0.10, 0.60, leatherMat, 0, -0.94, 0.04));
      leg.add(box(0.56, 0.06, 0.58, leatherDark, 0, -0.72, 0.03));
      leg.add(box(0.10, 0.10, 0.06, steelMat, 0.27, -0.78, 0.12));
    }
    rig.body.add(box(0.56, 0.10, 0.56, leatherMat, -0.24, 0.84, 0));
    rig.body.add(box(0.12, 0.12, 0.06, steelMat, -0.24, 0.84, 0.29));

    const backHilt = new THREE.Group();
    backHilt.position.set(-0.26, 2.08, -0.36);
    backHilt.rotation.z = -0.62;
    backHilt.add(box(0.10, 0.85, 0.10, plastic(0x5c1a1a), 0, 0.25, 0));
    backHilt.add(box(0.16, 0.18, 0.16, goldMat, 0, 0.72, 0));
    backHilt.add(box(0.30, 0.10, 0.22, goldMat, 0, -0.16, 0));
    rig.body.add(backHilt);

    const scabbard = box(0.13, 0.96, 0.12, plastic(0x451a1a, { roughness: 0.75 }), 0.40, 0.84, -0.14);
    scabbard.rotation.z = -0.35;
    rig.body.add(scabbard);
    rig.body.add(box(0.16, 0.12, 0.15, goldMat, 0.56, 0.44, -0.14));

    const trunksSword = blade(0xe2e8f0, 2.1, 0.18);
    trunksSword.add(box(0.28, 0.10, 0.08, goldMat, 0, 0, 0.24));
    trunksSword.add(box(0.09, 0.09, 0.28, plastic(0x5c1a1a), 0, 0, 0.06));
    rig.handR.add(trunksSword);

    const fire = glow(0xfacc15);
    for (const hand of [rig.handL, rig.handR]) {
      hand.add(box(0.46, 0.22, 0.46, fire, 0, 0.06, 0));
    }

    const jets = [
      box(0.22, 0.75, 0.22, fire, -0.25, -0.15, 0),
      box(0.22, 0.75, 0.22, fire, 0.25, -0.15, 0),
    ];
    rig.root.add(...jets);

    const particleGroup = new THREE.Group();
    rig.root.add(particleGroup);
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 2.6,
      roughness: 0.2,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 3.2,
      roughness: 0.1,
    });
    const lightningMat = new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 3.0,
      roughness: 0.1,
    });

    interface AuraParticle {
      mesh: THREE.Mesh;
      angle: number;
      radius: number;
      speedY: number;
      phase: number;
      size: number;
      isCore: boolean;
    }
    const particles: AuraParticle[] = [];
    const MAX_PARTICLES = 24;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const isCore = i % 3 === 0;
      const size = isCore ? 0.08 : 0.12;
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, size, size), isCore ? coreMat : emberMat);
      particleGroup.add(mesh);
      particles.push({
        mesh,
        angle: (i / MAX_PARTICLES) * Math.PI * 2,
        radius: 0.55 + (i % 4) * 0.16,
        speedY: 0.65 + (i % 5) * 0.16,
        phase: i * 1.37,
        size,
        isCore,
      });
    }

    const lightningSparks: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const bolt = box(0.05, 0.24, 0.05, lightningMat);
      bolt.visible = false;
      particleGroup.add(bolt);
      lightningSparks.push(bolt);
    }

    const baseHairColor = new THREE.Color(HAIR_BASE);
    const ssjHairColor = new THREE.Color(HAIR_SSJ);

    return (f, time) => {
      const level = f.statuses.find((s) => s.kind === "overheat")?.stacks ?? 0;
      const charging = f.charging?.index === 3 ? f.charging.t : 0;
      const hot = level > 0 || charging > 0 ? Math.min(1, level / 3 + charging / 2) : 0;

      hairMat.color.copy(baseHairColor).lerp(ssjHairColor, hot);
      const ssjActive = hot > 0.15;
      for (const spike of ssjSpikes) {
        spike.visible = ssjActive;
        spike.scale.setScalar(Math.max(0.01, hot));
      }

      fire.emissiveIntensity = 1.2 + level * 1.1 + charging * 1.6 + Math.sin(time * 14) * 0.35;
      for (const m of rig.skinMats) {
        m.emissive.setRGB(hot * 0.55, hot * 0.45, hot * 0.08);
      }

      const fly = f.statuses.some((s) => s.kind === "voo");
      for (const j of jets) {
        j.visible = fly || hot > 0.85;
        j.scale.y = 1 + Math.sin(time * 25) * 0.15;
      }

      const activeCount = Math.floor(hot * MAX_PARTICLES);
      particleGroup.visible = hot > 0.02;
      emberMat.emissiveIntensity = 1.8 + hot * 2.4 + Math.sin(time * 16) * 0.4;
      coreMat.emissiveIntensity = 2.2 + hot * 3.0 + Math.cos(time * 20) * 0.5;
      lightningMat.emissiveIntensity = 2.4 + Math.sin(time * 28) * 0.8;

      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particles[i];
        if (!p) continue;
        const active = i < activeCount;
        const threshold = i / MAX_PARTICLES;
        p.mesh.visible = active && threshold <= hot + 0.05;
        if (!p.mesh.visible) continue;
        const orbitSpeed = 2.2 + hot * 3.5;
        const ang = p.angle + time * orbitSpeed + p.phase;
        const rise = (time * p.speedY * (0.8 + hot * 0.9) + p.phase) % 1;
        const y = 0.35 + rise * (1.9 + hot * 0.6);
        const r = p.radius * (1 - rise * 0.35) * (0.8 + Math.sin(time * 5 + p.phase) * 0.15);
        p.mesh.position.set(Math.cos(ang) * r, y, Math.sin(ang) * r);
        p.mesh.rotation.set(time * 6 + p.phase, ang, time * 4);
        const scaleFactor = (0.5 + hot * 0.9) * (1 - rise * 0.55);
        p.mesh.scale.setScalar(Math.max(0.1, scaleFactor));
      }

      const showBolts = hot > 0.45 || fly;
      for (let i = 0; i < lightningSparks.length; i++) {
        const bolt = lightningSparks[i];
        if (!bolt) continue;
        bolt.visible = showBolts && Math.sin(time * 30 + i * 2.1) > -0.2;
        if (!bolt.visible) continue;
        const ang = time * 5.5 + (i / lightningSparks.length) * Math.PI * 2;
        const r = 0.85 + (i % 2) * 0.25;
        bolt.position.set(
          Math.cos(ang) * r,
          1.1 + Math.sin(time * 9 + i * 1.4) * 0.65,
          Math.sin(ang) * r
        );
        bolt.rotation.set(time * 4 + i, ang, Math.PI * 0.5 + Math.sin(time * 12 + i));
        bolt.scale.setScalar(0.8 + hot * 0.6);
      }
    };
  },
};
