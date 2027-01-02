import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { boots, glow } from "./helpers";

const SKIN = 0xe8c9a8;
const HAIR_GREEN = 0x2e7d46;
const HAIR_DARK = 0x1f5a33;
const PANTS_DARK = 0x232b20;
const BOOT_DARK = 0x14161a;
const HARAMAKI_GREEN = 0x2e7d46;
const GOLD = 0xeab308;
const BANDANA_BLACK = 0x16161c;

function katana(hiltColor: number, guardColor: number, bladeColor: number, edgeGlow?: number): THREE.Group {
  const g = new THREE.Group();
  const hilt = plastic(hiltColor, { roughness: 0.8 });
  const wrap = plastic(0x1a1a1f, { roughness: 0.9 });
  const guard = plastic(guardColor, { metalness: 0.8, roughness: 0.28 });
  const blade = plastic(bladeColor, { metalness: 0.86, roughness: 0.22 });
  g.add(box(0.075, 0.075, 0.05, guard, 0, 0, -0.15));
  g.add(box(0.068, 0.068, 0.32, hilt, 0, 0, 0.02));
  for (let i = 0; i < 3; i++) g.add(box(0.074, 0.074, 0.03, wrap, 0, 0, -0.08 + i * 0.09));
  g.add(box(0.24, 0.075, 0.065, guard, 0, 0, 0.20));
  g.add(box(0.08, 0.095, 0.06, guard, 0, 0, 0.265));
  const bladeLen = 1.18;
  g.add(box(0.045, 0.10, bladeLen, blade, 0, 0, 0.265 + bladeLen / 2));
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.24, 4), blade);
  tip.rotation.x = Math.PI / 2;
  tip.position.set(0, 0, 0.265 + bladeLen + 0.09);
  g.add(tip);
  if (edgeGlow !== undefined) g.add(box(0.018, 0.105, bladeLen * 0.95, glow(edgeGlow), 0, 0, 0.265 + bladeLen / 2));
  return g;
}

/** Inosuke → Zoro: sem camisa, haramaki verde, cicatrizes, três brincos e três katanas. */
export const inosukeZoroLook: LookDef = {
  frame: "balanced", scale: 0.95, skin: SKIN, torso: SKIN, arms: SKIN, legs: PANTS_DARK,
  face(ctx, s) {
    ctx.fillStyle = "#e8c9a8"; ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "rgba(150, 105, 75, 0.25)"; ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#1f5a33";
    ctx.fillRect(s * 0.14, s * 0.33, s * 0.26, s * 0.05); ctx.fillRect(s * 0.60, s * 0.33, s * 0.26, s * 0.05);
    ctx.fillStyle = "#18181c"; ctx.fillRect(s * 0.20, s * 0.40, s * 0.22, s * 0.085);
    ctx.fillStyle = "#f1f5f9"; ctx.fillRect(s * 0.22, s * 0.415, s * 0.18, s * 0.06);
    ctx.fillStyle = "#334155"; ctx.fillRect(s * 0.275, s * 0.415, s * 0.08, s * 0.06);
    ctx.fillStyle = "#0f172a"; ctx.fillRect(s * 0.305, s * 0.415, s * 0.03, s * 0.06);
    ctx.fillStyle = "#ffffff"; ctx.fillRect(s * 0.265, s * 0.42, s * 0.025, s * 0.025);
    ctx.fillStyle = "#18181c"; ctx.fillRect(s * 0.60, s * 0.44, s * 0.22, s * 0.03);
    ctx.fillStyle = "#8f4a3a"; ctx.fillRect(s * 0.70, s * 0.30, s * 0.028, s * 0.30);
    ctx.fillStyle = "#c97b66"; ctx.fillRect(s * 0.706, s * 0.34, s * 0.012, s * 0.22);
    ctx.fillStyle = "#cfa07e"; ctx.fillRect(s * 0.47, s * 0.54, s * 0.06, s * 0.10);
    ctx.fillStyle = "#7a4b3a"; ctx.fillRect(s * 0.40, s * 0.73, s * 0.20, s * 0.035);
    ctx.fillStyle = "#2e7d46";
    for (let i = 0; i < 7; i++) ctx.fillRect(s * (0.04 + i * 0.135), 0, s * 0.125, s * (0.20 + (i % 2) * 0.09));
    ctx.fillStyle = "#1f5a33"; ctx.fillRect(0, 0, s * 0.13, s * 0.58); ctx.fillRect(s * 0.87, 0, s * 0.13, s * 0.58);
    ctx.fillStyle = "#eab308";
    for (let i = 0; i < 3; i++) ctx.fillRect(s * 0.90, s * (0.48 + i * 0.065), s * 0.035, s * 0.075);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#e8c9a8"; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#c9a07c"; ctx.lineWidth = s * 0.028; ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.34); ctx.quadraticCurveTo(s * 0.32, s * 0.44, s * 0.5, s * 0.34);
    ctx.quadraticCurveTo(s * 0.68, s * 0.44, s * 0.86, s * 0.34); ctx.moveTo(s * 0.5, s * 0.34); ctx.lineTo(s * 0.5, s * 0.82);
    for (const y of [0.52, 0.65, 0.78]) { ctx.moveTo(s * 0.30, s * y); ctx.lineTo(s * 0.70, s * y); } ctx.stroke();
    ctx.strokeStyle = "#8f4a3a"; ctx.lineWidth = s * 0.055; ctx.beginPath(); ctx.moveTo(s * 0.84, s * 0.08); ctx.lineTo(s * 0.22, s * 0.86); ctx.stroke();
    ctx.strokeStyle = "#c97b66"; ctx.lineWidth = s * 0.018; ctx.beginPath(); ctx.moveTo(s * 0.82, s * 0.10); ctx.lineTo(s * 0.24, s * 0.84); ctx.stroke();
    ctx.strokeStyle = "#a8665a"; ctx.lineWidth = s * 0.02; ctx.beginPath(); ctx.moveTo(s * 0.22, s * 0.46); ctx.lineTo(s * 0.34, s * 0.54); ctx.stroke();
    ctx.fillStyle = "#2e7d46"; ctx.fillRect(0, s * 0.82, s, s * 0.18);
    ctx.fillStyle = "#1f5a33"; for (let i = 0; i < 5; i++) ctx.fillRect(s * (0.08 + i * 0.2), s * 0.82, s * 0.035, s * 0.18);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#e8c9a8"; ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#c99a78"; ctx.lineWidth = s * 0.03; ctx.beginPath();
    ctx.moveTo(s * 0.2, s * 0.25); ctx.lineTo(s * 0.5, s * 0.5); ctx.lineTo(s * 0.8, s * 0.3); ctx.stroke();
  },
  build(rig) {
    boots(rig, BOOT_DARK);
    const hairGreen = plastic(HAIR_GREEN, { roughness: 0.85 });
    const hairDark = plastic(HAIR_DARK, { roughness: 0.88 });
    const pantsMat = plastic(PANTS_DARK, { roughness: 0.9 });
    const haramakiMat = plastic(HARAMAKI_GREEN, { roughness: 0.88 });
    const bandanaMat = plastic(BANDANA_BLACK, { roughness: 0.85 });
    const goldMat = plastic(GOLD, { metalness: 0.78, roughness: 0.25 });
    const locks = new THREE.Group(); rig.head.add(locks);
    locks.add(box(0.60, 0.20, 0.58, hairGreen, 0, 0.68, -0.02), box(0.56, 0.34, 0.18, hairDark, 0, 0.48, -0.26));
    for (let i = -2; i <= 2; i++) { const spike = box(0.13, 0.22, 0.15, i % 2 === 0 ? hairGreen : hairDark, i * 0.12, 0.82, 0); spike.rotation.z = -i * 0.22; spike.rotation.x = -0.12; locks.add(spike); }
    for (const [fx, len] of [[-0.18, 0.18], [-0.04, 0.22], [0.10, 0.20], [0.22, 0.16]] as const) locks.add(box(0.10, len, 0.09, hairGreen, fx, 0.58 - len * 0.3, 0.30));
    for (const side of [-1, 1]) locks.add(box(0.08, 0.26, 0.14, hairDark, side * 0.31, 0.34, 0.06));
    for (let i = 0; i < 3; i++) rig.head.add(box(0.035, 0.09, 0.035, goldMat, 0.32, 0.20 - i * 0.055, 0.14));
    rig.body.add(box(0.88, 0.30, 0.56, haramakiMat, 0, 1.12, 0), box(0.90, 0.06, 0.58, hairDark, 0, 1.26, 0));
    rig.body.add(box(0.18, 0.16, 0.10, haramakiMat, -0.16, 1.08, -0.30), box(0.12, 0.34, 0.06, haramakiMat, -0.20, 0.90, -0.31), box(0.12, 0.28, 0.06, haramakiMat, -0.10, 0.93, -0.31));
    rig.armL.add(box(0.34, 0.12, 0.34, bandanaMat, 0, -0.32, 0), box(0.08, 0.30, 0.05, bandanaMat, 0.18, -0.46, -0.02), box(0.08, 0.24, 0.05, bandanaMat, 0.10, -0.42, -0.06));
    for (const leg of [rig.legL, rig.legR]) leg.add(box(0.50, 0.62, 0.50, pantsMat, 0, -0.38, 0), box(0.46, 0.20, 0.48, hairDark, 0, -0.72, 0));
    const mouthSword = katana(0xf1f5f9, 0xd4af37, 0xdbe4ee, 0x7dd3fc);
    mouthSword.scale.setScalar(0.92); mouthSword.position.set(0.02, 0.14, 0.36); mouthSword.rotation.set(0.08, -0.46, 0.06); rig.head.add(mouthSword);
    rig.handR.add(katana(0xb91c1c, 0xd4af37, 0xcbd5e1, 0xff7b6b));
    rig.handL.add(katana(0x2a1b3d, 0x7c3aed, 0x1b1626, 0x7c3aed));
    const asuraGroup = new THREE.Group(); rig.root.add(asuraGroup);
    const asuraMat = new THREE.MeshBasicMaterial({ color: 0x2e7d46, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const asuraAura = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 1), asuraMat); asuraAura.position.set(0, 1.25, 0); asuraGroup.add(asuraAura);
    const asuraParticles: THREE.Mesh[] = []; const particleMat = glow(0x4ade80);
    for (let i = 0; i < 14; i++) { const p = box(0.09, 0.09, 0.09, particleMat); asuraGroup.add(p); asuraParticles.push(p); }
    return (f, time) => {
      const wild = f.statuses.some((s) => s.kind === "tornado" || s.kind === "instinto");
      const pulse = Math.sin(time * (wild ? 14 : 4)) * 0.35;
      locks.rotation.z = Math.sin(time * 2.2) * 0.02;
      asuraMat.opacity = wild ? 0.32 + Math.sin(time * 9) * 0.08 : 0;
      asuraAura.scale.setScalar(wild ? 1 + Math.sin(time * 7) * 0.08 : 0.01); asuraAura.rotation.y = time * 1.2;
      for (let i = 0; i < asuraParticles.length; i++) {
        const p = asuraParticles[i]; if (!p) continue; p.visible = wild; if (!wild) continue;
        const ang = time * 3.4 + (i / asuraParticles.length) * Math.PI * 2; const r = 0.65 + (i % 3) * 0.18;
        p.position.set(Math.cos(ang) * r, 0.5 + ((time * 0.9 + i * 0.17) % 1) * 1.7, Math.sin(ang) * r);
        p.rotation.set(time * 5 + i, ang, time * 3); p.scale.setScalar(0.7 + Math.sin(time * 8 + i) * 0.25);
      }
      for (const m of rig.skinMats) m.emissive.setRGB(wild ? 0.02 + pulse * 0.015 : 0, wild ? 0.08 + pulse * 0.03 : 0, wild ? 0.03 : 0);
    };
  },
};
