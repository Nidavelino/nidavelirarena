import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { blade, costume, glow, hair, ward } from "./helpers";

const SKIN = 0xe8d2c2;
const HAIR_DARK = 0x1a1c26;
const HAIR_SHADOW = 0x0f1017;
const COAT_WHITE = 0xf2f6fb;
const COAT_SHADOW = 0xd5e0ec;
const SHIRT_NAVY = 0x1c2536;
const PANTS_DARK = 0x161922;
const LEATHER_DARK = 0x241e1a;
const STEEL = 0x9ca3af;
const CHEM_GREEN = 0x22c55e;
const CHEM_CYAN = 0x38bdf8;
const CHEM_PINK = 0xf472b6;
const CHEM_ORANGE = 0xf97316;
const CHEM_YELLOW = 0xfacc15;

function atomTexture(): THREE.CanvasTexture {
  return canvasTexture(512, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    const cx = s / 2;
    const cy = s / 2;
    const grad = ctx.createRadialGradient(cx, cy, s * 0.05, cx, cy, s * 0.48);
    grad.addColorStop(0, "rgba(56, 189, 248, 0.35)");
    grad.addColorStop(0.6, "rgba(34, 197, 94, 0.12)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, s, s);

    const drawOrbit = (rot: number, rx: number, ry: number, color: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.lineWidth = s * 0.018;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (const ang of [0.4, 0.4 + Math.PI]) {
        const ex = Math.cos(ang) * rx;
        const ey = Math.sin(ang) * ry;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ex, ey, s * 0.034, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ex, ey, s * 0.018, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawOrbit(0, s * 0.42, s * 0.16, "#38bdf8");
    drawOrbit(Math.PI / 3, s * 0.42, s * 0.16, "#22c55e");
    drawOrbit(-Math.PI / 3, s * 0.42, s * 0.16, "#f472b6");

    const nucleons: Array<[number, number, string]> = [
      [-0.028, -0.02, "#ef4444"], [0.028, -0.015, "#38bdf8"],
      [-0.015, 0.03, "#facc15"], [0.03, 0.028, "#22c55e"], [0, 0, "#f97316"],
    ];
    for (const [dx, dy, color] of nucleons) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx + dx * s, cy + dy * s, s * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.016, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Darkkano Cientista: jaleco, instrumentos químicos e tecnologia atômica. */
export const darkkanoCientistaLook: LookDef = {
  frame: "strong",
  scale: 0.96,
  skin: SKIN,
  torso: SHIRT_NAVY,
  arms: COAT_WHITE,
  legs: PANTS_DARK,
  face(ctx, s) {
    ctx.fillStyle = "#e8d2c2";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#181a24";
    ctx.fillRect(s * 0.14, s * 0.33, s * 0.24, s * 0.055);
    ctx.fillRect(s * 0.62, s * 0.33, s * 0.24, s * 0.055);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#101826";
      ctx.fillRect(s * (x - 0.11), s * 0.41, s * 0.22, s * 0.09);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(s * (x - 0.08), s * 0.43, s * 0.16, s * 0.06);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(s * (x - 0.03), s * 0.44, s * 0.06, s * 0.04);
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = s * 0.035;
      ctx.strokeRect(s * (x - 0.14), s * 0.38, s * 0.28, s * 0.18);
      ctx.fillStyle = "rgba(125, 211, 252, 0.22)";
      ctx.fillRect(s * (x - 0.12), s * 0.40, s * 0.24, s * 0.14);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(s * (x - 0.09), s * 0.41, s * 0.08, s * 0.04);
    }
    ctx.fillStyle = "#94a3b8";
    ctx.fillRect(s * 0.44, s * 0.44, s * 0.12, s * 0.035);
    ctx.fillStyle = "#c2a490";
    ctx.fillRect(s * 0.47, s * 0.55, s * 0.06, s * 0.10);
    ctx.fillStyle = "#7d5d4e";
    ctx.fillRect(s * 0.40, s * 0.73, s * 0.20, s * 0.035);
    ctx.fillStyle = "rgba(34,197,94,0.35)";
    ctx.fillRect(s * 0.76, s * 0.60, s * 0.08, s * 0.07);
    ctx.fillStyle = "#1a1c26";
    for (let i = 0; i < 6; i++) ctx.fillRect(s * (0.08 + i * 0.15), 0, s * 0.12, s * (0.18 + (i % 2) * 0.08));
    ctx.fillRect(0, 0, s * 0.14, s * 0.58);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.58);
  },
  chest(ctx, s) {
    ctx.fillStyle = "#f2f6fb";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1c2536";
    ctx.fillRect(s * 0.26, 0, s * 0.48, s);
    ctx.fillStyle = "#d5e0ec";
    ctx.beginPath();
    ctx.moveTo(s * 0.26, 0); ctx.lineTo(s * 0.42, s * 0.34);
    ctx.lineTo(s * 0.30, s * 0.36); ctx.lineTo(s * 0.14, s * 0.06);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.74, 0); ctx.lineTo(s * 0.58, s * 0.34);
    ctx.lineTo(s * 0.70, s * 0.36); ctx.lineTo(s * 0.86, s * 0.06);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#9ca3af";
    for (const y of [0.42, 0.56, 0.70]) {
      ctx.fillRect(s * 0.24, s * y, s * 0.05, s * 0.045);
      ctx.fillRect(s * 0.71, s * y, s * 0.05, s * 0.045);
    }
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(s * 0.62, s * 0.24, s * 0.12, s * 0.16);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(s * 0.64, s * 0.26, s * 0.08, s * 0.05);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(s * 0.64, s * 0.33, s * 0.08, s * 0.03);
    ctx.fillStyle = "#d5e0ec";
    ctx.fillRect(s * 0.16, s * 0.50, s * 0.18, s * 0.20);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(s * 0.19, s * 0.44, s * 0.035, s * 0.12);
    ctx.fillStyle = "#f472b6";
    ctx.fillRect(s * 0.25, s * 0.46, s * 0.035, s * 0.10);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(s * 0.31, s * 0.45, s * 0.035, s * 0.11);
    ctx.fillStyle = "#241e1a";
    ctx.fillRect(0, s * 0.86, s, s * 0.14);
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(s * 0.44, s * 0.87, s * 0.12, s * 0.12);
  },
  sleeve(ctx, s) {
    ctx.fillStyle = "#f2f6fb";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#d5e0ec";
    ctx.fillRect(0, s * 0.45, s, s * 0.08);
    ctx.fillStyle = "#1c2536";
    ctx.fillRect(0, s * 0.76, s, s * 0.24);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(0, s * 0.73, s, s * 0.04);
  },
  build(rig) {
    costume(rig, "darkkano", SHIRT_NAVY, COAT_WHITE);
    const coatWhite = plastic(COAT_WHITE, { roughness: 0.86 });
    const coatShadow = plastic(COAT_SHADOW, { roughness: 0.88 });
    const shirtNavy = plastic(SHIRT_NAVY, { roughness: 0.88 });
    const pantsMat = plastic(PANTS_DARK, { roughness: 0.88 });
    const leatherMat = plastic(LEATHER_DARK, { roughness: 0.85 });
    const steelMat = plastic(STEEL, { metalness: 0.8, roughness: 0.25 });
    const hairMat = plastic(HAIR_DARK, { roughness: 0.88 });
    const hairShadeMat = plastic(HAIR_SHADOW, { roughness: 0.9 });
    const glassMat = plastic(0xe0f2fe, { transparent: true, opacity: 0.45, roughness: 0.1 });
    const glowGreen = glow(CHEM_GREEN);
    const glowCyan = glow(CHEM_CYAN);
    const glowPink = glow(CHEM_PINK);
    const glowOrange = glow(CHEM_ORANGE);
    const glowYellow = glow(CHEM_YELLOW);

    const locks = hair(rig, HAIR_DARK, 2.15, true);
    rig.head.add(box(0.78, 0.24, 0.78, hairMat, 0, 0.64, -0.02));
    rig.head.add(box(0.76, 0.92, 0.26, hairShadeMat, 0, 0.08, -0.34));
    for (const side of [-1, 1]) rig.head.add(box(0.18, 0.85, 0.28, hairMat, side * 0.42, 0.1, -0.16));
    rig.head.add(box(0.1, 0.72, 0.1, hairMat, -0.3, -0.08, 0.26));
    rig.head.add(box(0.1, 0.72, 0.1, hairMat, 0.3, -0.08, 0.26));
    rig.head.add(box(0.36, 0.22, 0.36, hairMat, -0.08, 0.82, -0.08));
    const pin = box(0.06, 0.06, 0.58, steelMat, -0.26, 0.8, -0.06);
    pin.rotation.z = 1.15;
    rig.head.add(pin);
    rig.head.add(box(0.03, 0.28, 0.03, steelMat, -0.46, 0.64, -0.06));
    const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.15, 4), glowGreen);
    pinTip.position.set(-0.46, 0.45, -0.06);
    pinTip.rotation.z = Math.PI;
    rig.head.add(pinTip);
    for (const x of [-0.18, 0.18]) {
      rig.head.add(box(0.24, 0.16, 0.05, steelMat, x, 0.34, 0.34));
      rig.head.add(box(0.19, 0.11, 0.06, glassMat, x, 0.34, 0.35));
    }
    rig.head.add(box(0.12, 0.04, 0.05, steelMat, 0, 0.35, 0.34));
    for (const side of [-1, 1]) {
      rig.head.add(box(0.04, 0.16, 0.04, steelMat, side * 0.39, 0.18, 0.14));
      rig.head.add(box(0.06, 0.07, 0.06, side < 0 ? glowCyan : glowGreen, side * 0.39, 0.07, 0.14));
    }

    rig.body.add(box(0.64, 0.76, 0.52, shirtNavy, 0, 1.5, 0));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.24, 0.78, 0.56, coatWhite, side * 0.36, 1.5, 0));
      const lapel = box(0.15, 0.34, 0.06, coatShadow, side * 0.23, 1.74, 0.29);
      lapel.rotation.z = side * 0.3;
      rig.body.add(lapel);
    }
    rig.body.add(box(0.64, 0.16, 0.14, coatShadow, 0, 1.94, -0.22));
    for (const side of [-1, 1]) {
      const collar = box(0.16, 0.2, 0.44, coatWhite, side * 0.32, 1.94, 0.02);
      collar.rotation.z = -side * 0.18;
      rig.body.add(collar);
    }
    rig.body.add(box(0.12, 0.15, 0.06, plastic(0xe2e8f0), 0.28, 1.72, 0.29));
    rig.body.add(box(0.08, 0.05, 0.07, glowCyan, 0.28, 1.75, 0.3));
    for (const y of [1.58, 1.42, 1.26]) {
      rig.body.add(box(0.06, 0.06, 0.06, steelMat, -0.22, y, 0.29));
      rig.body.add(box(0.06, 0.06, 0.06, steelMat, 0.22, y, 0.29));
    }
    rig.body.add(box(0.14, 0.16, 0.06, coatShadow, -0.34, 1.32, 0.29));
    rig.body.add(box(0.04, 0.14, 0.05, glowGreen, -0.37, 1.4, 0.3));
    rig.body.add(box(0.04, 0.12, 0.05, glowPink, -0.32, 1.39, 0.3));

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.54, 0.44, 0.54, coatWhite, 0, -0.2, 0));
      arm.add(box(0.56, 0.08, 0.56, coatShadow, 0, -0.4, 0));
      arm.add(box(0.48, 0.16, 0.48, shirtNavy, 0, -0.56, 0));
    }
    for (const hand of [rig.handL, rig.handR]) hand.add(box(0.42, 0.18, 0.42, leatherMat, 0, 0.04, 0));

    const coatTails = new THREE.Group();
    coatTails.position.set(0, 1.06, -0.28);
    rig.body.add(coatTails);
    coatTails.add(box(0.94, 0.92, 0.08, coatWhite, 0, -0.44, 0));
    for (const side of [-1, 1]) {
      coatTails.add(box(0.26, 0.88, 0.52, coatWhite, side * 0.36, -0.42, 0.2));
      coatTails.add(box(0.04, 0.86, 0.54, coatShadow, side * 0.23, -0.42, 0.21));
    }

    rig.body.add(box(0.98, 0.16, 0.58, leatherMat, 0, 1.04, 0));
    rig.body.add(box(0.18, 0.18, 0.6, steelMat, 0, 1.04, 0.01));
    const flaskGlows: Array<{ mat: THREE.MeshToonMaterial; phase: number }> = [];
    const flaskDefs: Array<[number, THREE.MeshToonMaterial]> = [
      [-0.34, glowGreen], [-0.18, glowCyan], [-0.02, glowPink], [0.14, glowOrange], [0.3, glowYellow],
    ];
    flaskDefs.forEach(([x, mat], i) => {
      rig.body.add(box(0.1, 0.2, 0.1, glassMat, x, 0.94, 0.31));
      rig.body.add(box(0.08, 0.14, 0.08, mat, x, 0.92, 0.32));
      rig.body.add(box(0.06, 0.06, 0.06, glassMat, x, 1.05, 0.31));
      rig.body.add(box(0.07, 0.04, 0.07, leatherMat, x, 1.09, 0.31));
      rig.body.add(box(0.11, 0.03, 0.11, steelMat, x, 1.02, 0.31));
      flaskGlows.push({ mat, phase: i * 1.1 });
    });
    rig.body.add(box(0.2, 0.26, 0.18, leatherMat, -0.44, 0.82, 0.14));
    rig.body.add(box(0.22, 0.08, 0.2, coatShadow, -0.44, 0.94, 0.14));

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.66, 0.5, pantsMat, 0, -0.3, 0));
      leg.add(box(0.52, 0.14, 0.54, shirtNavy, 0, -0.54, 0));
      leg.add(box(0.5, 0.24, 0.56, leatherMat, 0, -0.88, 0.03));
      leg.add(box(0.52, 0.08, 0.6, steelMat, 0, -0.98, 0.05));
    }

    const sheath = new THREE.Group();
    sheath.position.set(0.48, 1.02, -0.12);
    sheath.rotation.x = 0.45;
    sheath.rotation.z = -0.25;
    sheath.add(box(0.1, 0.12, 1.35, leatherMat, 0, 0, -0.45));
    sheath.add(box(0.11, 0.04, 1.3, steelMat, 0, 0.05, -0.45));
    sheath.add(box(0.09, 0.11, 0.55, shirtNavy, 0, 0, 0.5));
    sheath.add(box(0.12, 0.14, 0.08, steelMat, 0, 0, 0.22));
    sheath.add(box(0.07, 0.07, 0.08, glowCyan, 0, 0, 0.22));
    sheath.add(box(0.11, 0.13, 0.06, steelMat, 0, 0, 0.78));
    rig.body.add(sheath);
    const plasmaKatana = blade(0xdbeafe, 2.2, 0.13);
    plasmaKatana.add(box(0.04, 0.09, 2, glowCyan, 0, 0, 1.15));
    rig.handR.add(plasmaKatana);

    const lash = new THREE.Group();
    lash.position.set(0, 2.8, -0.3);
    const whipMat = plastic(0x1f2937);
    const whip: THREE.Group[] = [];
    let anchor: THREE.Object3D = lash;
    for (let i = 0; i < 8; i++) {
      const segment = new THREE.Group();
      if (i > 0) segment.position.z = 0.7;
      segment.add(box(0.22 - i * 0.022, 0.1, 0.75, whipMat, 0, 0, 0.35));
      segment.add(box(0.09 - i * 0.008, 0.11, 0.5, i % 2 === 0 ? glowCyan : glowGreen, 0, 0, 0.35));
      anchor.add(segment);
      whip.push(segment);
      anchor = segment;
    }
    rig.root.add(lash);

    const rootBefore = rig.root.children.length;
    const bodyBefore = rig.body.children.length;
    ward(rig, "wall", CHEM_GREEN, CHEM_CYAN);
    const wardObjects = [...rig.root.children.slice(rootBefore), ...rig.body.children.slice(bodyBefore)];

    const atomTex = atomTexture();
    const atomMat = new THREE.MeshBasicMaterial({ map: atomTex, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    const atomGroup = new THREE.Group();
    atomGroup.position.set(0, 1.45, 0.25);
    rig.root.add(atomGroup);
    const atomPlaneA = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), atomMat);
    const atomPlaneB = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), atomMat);
    atomPlaneB.rotation.y = Math.PI / 2;
    const atomSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: atomTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    atomSprite.scale.set(2.8, 2.8, 1);
    atomGroup.add(atomPlaneA, atomPlaneB, atomSprite);
    atomGroup.visible = false;

    const flaskTrap = new THREE.Group();
    flaskTrap.position.set(0, 0.04, 0.9);
    rig.root.add(flaskTrap);
    const acidMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x16a34a, emissiveIntensity: 2.6, roughness: 0.15 });
    const hazardRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.045, 6, 20), acidMat);
    hazardRing.rotation.x = Math.PI / 2;
    hazardRing.position.y = 0.02;
    flaskTrap.add(hazardRing);
    flaskTrap.add(
      box(0.36, 0.46, 0.36, glassMat, 0, 0.28, 0),
      box(0.28, 0.34, 0.28, acidMat, 0, 0.25, 0),
      box(0.16, 0.14, 0.16, glassMat, 0, 0.58, 0),
      box(0.18, 0.07, 0.18, leatherMat, 0, 0.68, 0),
      box(0.38, 0.06, 0.38, steelMat, 0, 0.48, 0),
    );
    const bubbles: THREE.Mesh[] = [];
    for (let i = 0; i < 5; i++) {
      const bubble = box(0.07, 0.07, 0.07, glowYellow);
      flaskTrap.add(bubble);
      bubbles.push(bubble);
    }
    const blastGroup = new THREE.Group();
    blastGroup.position.copy(flaskTrap.position);
    rig.root.add(blastGroup);
    const blastRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 20), glowYellow);
    blastRing.rotation.x = Math.PI / 2;
    blastGroup.add(blastRing);
    const blastShards: THREE.Mesh[] = [];
    for (let i = 0; i < 8; i++) {
      const shard = box(0.12, 0.12, 0.12, i % 2 === 0 ? glowGreen : glowOrange);
      blastGroup.add(shard);
      blastShards.push(shard);
    }
    blastGroup.visible = false;
    flaskTrap.visible = false;

    let wardTimer = 0;
    return (f, time, dt = 0.016) => {
      const isWhip = f.anim.name === "whip";
      const isDash = f.anim.name === "hairdash";
      let wardTriggered = false;
      for (const object of wardObjects) {
        if (object.visible) {
          wardTriggered = true;
          object.visible = false;
        }
      }
      const statusWard = f.statuses.some((status) => status.kind === "ward" || status.kind === "wall" || status.kind === "atomo");
      if (wardTriggered || statusWard) wardTimer = 1.4;
      wardTimer = Math.max(0, wardTimer - dt);
      const atomActive = wardTriggered || statusWard || wardTimer > 0;

      atomGroup.visible = atomActive;
      if (atomActive) {
        const pulse = 1 + Math.sin(time * 7) * 0.06;
        atomGroup.scale.setScalar(pulse);
        atomPlaneA.rotation.z = time * 1.4;
        atomPlaneB.rotation.z = -time * 1.4;
        atomSprite.material.rotation = time * 0.9;
      }
      flaskTrap.visible = atomActive;
      blastGroup.visible = atomActive;
      if (atomActive) {
        acidMat.emissiveIntensity = 2.8 + Math.sin(time * 12) * 0.8;
        bubbles.forEach((bubble, i) => {
          const t = (time * 1.6 + i * 0.2) % 1;
          bubble.position.set(Math.sin(time * 4 + i) * 0.08, 0.1 + t * 0.32, Math.cos(time * 3 + i) * 0.08);
          bubble.scale.setScalar(0.6 + Math.sin(t * Math.PI) * 0.6);
        });
        const life = (time * 1.5) % 1;
        blastRing.scale.setScalar(0.6 + life * 1.6);
        (blastRing.material as THREE.MeshToonMaterial).emissiveIntensity = Math.max(0.2, 3.2 * (1 - life));
        blastShards.forEach((shard, i) => {
          const angle = (i / blastShards.length) * Math.PI * 2 + time;
          const dist = 0.25 + life * 0.85;
          shard.position.set(Math.cos(angle) * dist, 0.18 + Math.sin(life * Math.PI) * 0.75, Math.sin(angle) * dist);
          shard.rotation.set(time * 5 + i, angle, time * 3);
          shard.scale.setScalar(Math.max(0.05, 1 - life * 0.8));
        });
      }
      lash.visible = isWhip;
      lash.rotation.y = Math.sin(f.anim.t * 12) * 0.9;
      for (let i = 0; i < whip.length; i++) {
        const piece = whip[i];
        if (piece) {
          piece.rotation.y = Math.sin(f.anim.t * 14 - i * 0.65) * 0.22;
          piece.rotation.x = Math.cos(f.anim.t * 12 - i * 0.5) * 0.12;
        }
      }
      locks.rotation.x = isDash ? 0.35 : 0;
      locks.rotation.z = Math.sin(time * 2) * 0.04;
      coatTails.rotation.x = 0.06 + Math.min(0.55, f.speedNow * 0.05) + Math.sin(time * 2.1) * 0.03;
      for (const flask of flaskGlows) flask.mat.emissiveIntensity = 2 + Math.sin(time * 5 + flask.phase) * 0.6;
    };
  },
};
