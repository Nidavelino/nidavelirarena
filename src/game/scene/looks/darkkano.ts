import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { costume, hair, ward } from "./helpers";

const SKIN = 0xd8b89c;
const TANK_BLACK = 0x18171d;
const HAIR_BLACK = 0x121116;

function chestTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = "#d8b89c";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#1b1624";
    for (const side of [0.14, 0.86]) {
      ctx.beginPath();
      ctx.arc(s * side, s * 0.12, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "#241c30";
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.moveTo(s * 0.18, s * 0.12);
    ctx.lineTo(s * 0.28, s * 0.22);
    ctx.moveTo(s * 0.82, s * 0.12);
    ctx.lineTo(s * 0.72, s * 0.22);
    ctx.stroke();

    ctx.fillStyle = "#18171d";
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.16);
    ctx.quadraticCurveTo(s * 0.5, s * 0.42, s * 0.86, s * 0.16);
    ctx.lineTo(s, s * 0.30);
    ctx.lineTo(s, s);
    ctx.lineTo(0, s);
    ctx.lineTo(0, s * 0.30);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#282530";
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.42);
    ctx.lineTo(s * 0.5, s * 0.94);
    for (const y of [0.58, 0.72, 0.84]) {
      ctx.moveTo(s * 0.28, s * y);
      ctx.quadraticCurveTo(s * 0.5, s * (y + 0.04), s * 0.72, s * y);
    }
    ctx.stroke();

    ctx.fillStyle = "#201e26";
    ctx.fillRect(s * 0.16, s * 0.36, s * 0.30, s * 0.16);
    ctx.fillRect(s * 0.54, s * 0.36, s * 0.30, s * 0.16);

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = s * 0.024;
    ctx.beginPath();
    ctx.moveTo(s * 0.22, s * 0.14);
    ctx.quadraticCurveTo(s * 0.5, s * 0.36, s * 0.78, s * 0.14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.25, s * 0.18);
    ctx.quadraticCurveTo(s * 0.5, s * 0.42, s * 0.75, s * 0.18);
    ctx.stroke();

    ctx.fillStyle = "#a855f7";
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.36);
    ctx.lineTo(s * 0.55, s * 0.43);
    ctx.lineTo(s * 0.5, s * 0.50);
    ctx.lineTo(s * 0.45, s * 0.43);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f3e8ff";
    ctx.fillRect(s * 0.49, s * 0.40, s * 0.02, s * 0.06);

    ctx.strokeStyle = "#7c828f";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.36, s * 0.34);
    ctx.lineTo(s * 0.82, s * 0.88);
    ctx.stroke();
  });
}

function sleeveTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, s) => {
    ctx.fillStyle = "#d8b89c";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#b69072";
    ctx.lineWidth = s * 0.02;
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.36);
    ctx.quadraticCurveTo(s * 0.32, s * 0.44, s * 0.48, s * 0.34);
    ctx.moveTo(s * 0.52, s * 0.34);
    ctx.quadraticCurveTo(s * 0.68, s * 0.44, s * 0.86, s * 0.36);
    ctx.moveTo(s * 0.28, s * 0.54);
    ctx.lineTo(s * 0.44, s * 0.66);
    ctx.moveTo(s * 0.72, s * 0.54);
    ctx.lineTo(s * 0.56, s * 0.66);
    ctx.stroke();

    ctx.strokeStyle = "#16131c";
    ctx.fillStyle = "#16131c";
    ctx.lineWidth = s * 0.032;
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.22, s * 0.07, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(s * 0.5 + Math.cos(ang) * s * 0.07, s * 0.22 + Math.sin(ang) * s * 0.07);
      ctx.lineTo(s * 0.5 + Math.cos(ang) * s * 0.28, s * 0.22 + Math.sin(ang) * s * 0.24);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.22, s * 0.17, 0, Math.PI * 2);
    ctx.stroke();
  });
}

function sashPatternTexture(): THREE.CanvasTexture {
  return canvasTexture(64, (ctx, s) => {
    ctx.fillStyle = "#3b2254";
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = "#7e4db8";
    ctx.lineWidth = 3;
    for (let i = -s; i < s * 2; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + s, s);
      ctx.moveTo(i + s, 0);
      ctx.lineTo(i, s);
      ctx.stroke();
    }
    ctx.fillStyle = "#1c0f2b";
    ctx.fillRect(0, 0, 4, s);
    ctx.fillRect(s - 4, 0, 4, s);
  });
}

function pantsTexture(): THREE.CanvasTexture {
  return canvasTexture(128, (ctx, s) => {
    ctx.fillStyle = "#1c1824";
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? "#252030" : "#14111b";
      ctx.fillRect(x, 0, 8, s);
    }
    ctx.fillStyle = "#2c2438";
    ctx.fillRect(0, s * 0.45, s, 8);
  });
}

export const darkkanoLook: LookDef = {
  frame: "strong",
  scale: 0.98,
  skin: SKIN,
  torso: TANK_BLACK,
  arms: SKIN,
  legs: 0x1c1824,

  face(ctx, s) {
    ctx.fillStyle = "#d8b89c";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "rgba(60, 42, 36, 0.25)";
    ctx.fillRect(s * 0.12, s * 0.44, s * 0.16, s * 0.22);
    ctx.fillRect(s * 0.72, s * 0.44, s * 0.16, s * 0.22);

    ctx.fillStyle = "#141218";
    ctx.beginPath();
    ctx.moveTo(s * 0.12, s * 0.31);
    ctx.lineTo(s * 0.40, s * 0.36);
    ctx.lineTo(s * 0.40, s * 0.41);
    ctx.lineTo(s * 0.12, s * 0.37);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.88, s * 0.31);
    ctx.lineTo(s * 0.60, s * 0.36);
    ctx.lineTo(s * 0.60, s * 0.41);
    ctx.lineTo(s * 0.88, s * 0.37);
    ctx.fill();

    for (const x of [0.30, 0.70]) {
      ctx.fillStyle = "#12091c";
      ctx.fillRect(s * (x - 0.13), s * 0.41, s * 0.26, s * 0.105);
      ctx.fillStyle = "#7c3aed";
      ctx.fillRect(s * (x - 0.11), s * 0.425, s * 0.22, s * 0.08);
      ctx.fillStyle = "#c084fc";
      ctx.fillRect(s * (x - 0.085), s * 0.435, s * 0.17, s * 0.06);
      ctx.fillStyle = "#f5e8ff";
      ctx.fillRect(s * (x - 0.04), s * 0.445, s * 0.08, s * 0.04);
      ctx.fillStyle = "#3b0764";
      ctx.fillRect(s * (x - 0.015), s * 0.45, s * 0.03, s * 0.04);
    }

    ctx.fillStyle = "#bd977a";
    ctx.fillRect(s * 0.47, s * 0.52, s * 0.06, s * 0.13);
    ctx.fillStyle = "#8f684e";
    ctx.fillRect(s * 0.455, s * 0.63, s * 0.09, s * 0.025);
    ctx.fillStyle = "#7d5342";
    ctx.fillRect(s * 0.40, s * 0.72, s * 0.20, s * 0.032);
    ctx.fillStyle = "#a87c64";
    ctx.fillRect(s * 0.42, s * 0.755, s * 0.16, s * 0.02);

    ctx.fillStyle = "#1c1624";
    ctx.fillRect(s * 0.16, s * 0.84, s * 0.68, s * 0.16);
    ctx.fillStyle = "#d8b89c";
    ctx.fillRect(s * 0.30, s * 0.86, s * 0.40, s * 0.14);
    ctx.fillStyle = "#1c1624";
    ctx.fillRect(s * 0.46, s * 0.88, s * 0.08, s * 0.12);

    ctx.fillStyle = "#121116";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(s * (0.08 + i * 0.15), 0, s * 0.12, s * (0.18 + (i % 2) * 0.10));
    }
    ctx.fillRect(0, 0, s * 0.15, s * 0.72);
    ctx.fillRect(s * 0.85, 0, s * 0.15, s * 0.72);
  },

  chest(ctx, s) {
    const tex = chestTexture();
    ctx.drawImage(tex.image as CanvasImageSource, 0, 0, s, s);
  },

  sleeve(ctx, s) {
    const tex = sleeveTexture();
    ctx.drawImage(tex.image as CanvasImageSource, 0, 0, s, s);
  },

  build(rig) {
    costume(rig, "darkkano", TANK_BLACK, 0x3b2618);
    const darkCloth = plastic(0x15141a, { roughness: 0.9 });
    const darkLeather = plastic(0x2b1e16, { roughness: 0.85 });
    const leatherBrown = plastic(0x462e1c, { roughness: 0.82 });
    const steel = plastic(0x9ca3af, { metalness: 0.82, roughness: 0.25 });
    const goldMat = plastic(0xc9a145, { metalness: 0.78, roughness: 0.28 });
    const purpleFabric = plastic(0x462b63, { roughness: 0.82 });
    const purpleDark = plastic(0x251636, { roughness: 0.85 });
    const hairMat = plastic(HAIR_BLACK, { roughness: 0.88 });

    const chestTex = chestTexture();
    const sashTex = sashPatternTexture();
    const pantsTex = pantsTexture();
    const chestMapMat = plastic(0xffffff, { map: chestTex, roughness: 0.82 });
    const sashMapMat = plastic(0xffffff, { map: sashTex, roughness: 0.82 });
    const pantsMapMat = plastic(0xffffff, { map: pantsTex, roughness: 0.88 });

    const purpleGem = new THREE.MeshStandardMaterial({
      color: 0x6b21a8,
      emissive: 0xa855f7,
      emissiveIntensity: 1.8,
      roughness: 0.15,
    });

    const locks = hair(rig, HAIR_BLACK, 2.15, true);
    rig.head.add(box(0.78, 0.24, 0.78, hairMat, 0, 0.66, -0.02));
    for (let i = -2; i <= 2; i++) {
      const sp = box(0.14, 0.22, 0.15, hairMat, i * 0.14, 0.82, -0.02);
      sp.rotation.z = -i * 0.18;
      rig.head.add(sp);
    }
    rig.head.add(box(0.34, 0.20, 0.34, hairMat, 0, 0.94, -0.08));
    rig.head.add(box(0.22, 0.14, 0.22, hairMat, 0.08, 1.02, -0.10));
    rig.head.add(box(0.16, 0.12, 0.16, hairMat, -0.10, 1.00, -0.06));

    rig.head.add(box(0.76, 1.05, 0.24, hairMat, 0, 0.02, -0.34));
    for (const side of [-1, 1]) {
      rig.head.add(box(0.18, 0.92, 0.28, hairMat, side * 0.42, 0.08, -0.14));
      rig.head.add(box(0.11, 0.65, 0.12, hairMat, side * 0.34, -0.12, 0.18));
      const sideLock = box(0.15, 0.28, 0.16, hairMat, side * 0.44, 0.42, -0.02);
      sideLock.rotation.z = side * 0.3;
      rig.head.add(sideLock);
    }

    const pinRod = box(0.05, 0.05, 0.68, goldMat, -0.14, 0.94, -0.06);
    pinRod.rotation.z = 1.38;
    pinRod.rotation.y = 0.15;
    rig.head.add(pinRod);
    rig.head.add(box(0.10, 0.10, 0.10, goldMat, -0.44, 1.02, -0.02));
    rig.head.add(box(0.025, 0.28, 0.025, steel, -0.44, 0.82, 0.02));
    rig.head.add(box(0.06, 0.10, 0.06, purpleGem, -0.44, 0.64, 0.02));

    for (const side of [-1, 1]) {
      rig.head.add(box(0.04, 0.08, 0.04, steel, side * 0.39, 0.24, 0.12));
      rig.head.add(box(0.07, 0.14, 0.07, purpleGem, side * 0.39, 0.12, 0.12));
    }

    rig.body.add(box(0.92, 0.78, 0.52, chestMapMat, 0, 1.48, 0));
    rig.body.add(box(0.40, 0.045, 0.05, steel, 0, 1.90, 0.27));
    rig.body.add(box(0.10, 0.15, 0.06, purpleGem, 0, 1.79, 0.29));
    const diagChain = box(0.04, 0.90, 0.05, steel, 0.06, 1.50, 0.28);
    diagChain.rotation.z = -0.58;
    rig.body.add(diagChain);

    for (const side of [-1, 1]) {
      const arm = side < 0 ? rig.armR : rig.armL;
      const hand = side < 0 ? rig.handR : rig.handL;
      arm.add(box(0.52, 0.24, 0.52, darkCloth, 0, -0.52, 0));
      arm.add(box(0.53, 0.06, 0.53, darkLeather, 0, -0.44, 0));
      arm.add(box(0.53, 0.06, 0.53, darkLeather, 0, -0.54, 0));
      arm.add(box(0.53, 0.06, 0.53, darkLeather, 0, -0.64, 0));
      hand.add(box(0.08, 0.06, 0.08, steel, side * 0.14, 0.04, 0.12));
    }

    rig.handL.add(box(0.025, 0.22, 0.025, darkLeather, 0.16, -0.12, 0.08));
    rig.handL.add(box(0.05, 0.08, 0.05, steel, 0.16, -0.24, 0.08));

    rig.body.add(box(0.98, 0.18, 0.58, purpleFabric, 0, 1.16, 0));
    rig.body.add(box(0.96, 0.12, 0.60, purpleDark, 0, 1.02, 0));
    rig.body.add(box(1.02, 0.13, 0.62, leatherBrown, 0, 1.09, 0));
    rig.body.add(box(0.22, 0.18, 0.64, steel, 0, 1.09, 0.01));
    rig.body.add(box(0.12, 0.09, 0.65, leatherBrown, 0, 1.09, 0.02));

    const sashTail = box(0.16, 0.85, 0.06, sashMapMat, 0.16, 0.68, 0.31);
    sashTail.rotation.z = 0.06;
    rig.body.add(sashTail);
    rig.body.add(box(0.12, 0.10, 0.07, goldMat, 0.20, 0.26, 0.31));

    for (const side of [-1, 1]) {
      for (let layer = 0; layer < 3; layer++) {
        const w = 0.26 - layer * 0.03;
        const h = 0.28;
        const y = 0.94 - layer * 0.22;
        const x = side * (0.36 + layer * 0.04);
        const flap = box(w, h, 0.46, layer % 2 === 0 ? purpleDark : darkCloth, x, y, 0.04);
        flap.rotation.z = side * (0.12 + layer * 0.06);
        rig.body.add(flap);
      }
    }

    for (let i = -2; i <= 2; i++) {
      const cx = i * 0.14;
      const cy = 0.96 - Math.abs(i) * 0.04;
      rig.body.add(box(0.08, 0.08, 0.05, steel, cx, cy, 0.31));
    }
    rig.body.add(box(0.05, 0.16, 0.05, steel, 0.02, 0.84, 0.32));
    rig.body.add(box(0.05, 0.16, 0.05, steel, 0.10, 0.86, 0.32));
    rig.body.add(box(0.04, 0.44, 0.04, steel, -0.22, 0.76, 0.31));
    rig.body.add(box(0.09, 0.12, 0.06, purpleGem, -0.22, 0.60, 0.31));
    rig.body.add(box(0.04, 0.14, 0.04, steel, -0.22, 0.50, 0.31));

    const scabbardGroup = new THREE.Group();
    scabbardGroup.position.set(0.44, 1.04, 0.04);
    scabbardGroup.rotation.x = 0.52;
    scabbardGroup.rotation.z = -0.34;
    scabbardGroup.add(box(0.10, 0.12, 1.32, purpleDark, 0, 0, -0.44));
    for (let i = 0; i < 5; i++) {
      scabbardGroup.add(box(0.11, 0.13, 0.08, purpleFabric, 0, 0, -0.15 - i * 0.22));
    }
    scabbardGroup.add(box(0.12, 0.14, 0.08, goldMat, 0, 0, 0.20));
    scabbardGroup.add(box(0.12, 0.14, 0.12, goldMat, 0, 0, -1.12));
    rig.body.add(scabbardGroup);

    const katana = new THREE.Group();
    katana.add(box(0.12, 0.14, 0.10, goldMat, 0, 0, -0.24));
    katana.add(box(0.095, 0.115, 0.52, plastic(0x3b1d5e), 0, 0, 0.04));
    for (let i = 0; i < 4; i++) {
      const wrap = box(0.108, 0.128, 0.065, i % 2 === 0 ? plastic(0x7e4db8) : goldMat, 0, 0, -0.12 + i * 0.11);
      wrap.rotation.x = Math.PI / 4;
      katana.add(wrap);
    }
    katana.add(box(0.20, 0.22, 0.07, goldMat, 0, 0, 0.32));
    katana.add(box(0.055, 0.095, 1.85, plastic(0x211b2e, { metalness: 0.85, roughness: 0.2 }), 0, 0, 1.26));
    katana.add(box(0.025, 0.098, 1.82, purpleGem, 0, 0, 1.26));
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 4), purpleGem);
    tip.rotation.x = Math.PI / 2;
    tip.rotation.z = Math.PI / 4;
    tip.position.set(0, 0, 2.28);
    katana.add(tip);
    rig.handR.add(katana);

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.60, 0.34, 0.60, pantsMapMat, 0, -0.14, 0.01));
      leg.add(box(0.64, 0.34, 0.64, pantsMapMat, 0, -0.40, 0.02));
      leg.add(box(0.44, 0.16, 0.44, purpleDark, 0, -0.60, 0.02));
      leg.add(box(0.46, 0.36, 0.48, darkLeather, 0, -0.78, 0.02));
      for (const y of [-0.68, -0.78, -0.88]) {
        leg.add(box(0.49, 0.06, 0.51, leatherBrown, 0, y, 0.02));
        leg.add(box(0.08, 0.07, 0.05, steel, 0.24, y, 0.10));
      }
      leg.add(box(0.46, 0.14, 0.54, darkLeather, 0, -0.98, 0.04));
      leg.add(box(0.16, 0.14, 0.12, leatherBrown, -0.10, -0.98, 0.30));
      leg.add(box(0.16, 0.14, 0.12, leatherBrown, 0.10, -0.98, 0.30));
    }

    const lash = new THREE.Group();
    lash.position.set(0, 2.8, -0.3);
    const whipMat = plastic(0x180d22);
    const whip: THREE.Group[] = [];
    let anchor: THREE.Object3D = lash;
    for (let i = 0; i < 8; i++) {
      const segment = new THREE.Group();
      if (i > 0) segment.position.z = 0.7;
      segment.add(box(0.22 - i * 0.022, 0.1, 0.75, i === 7 ? purpleGem : whipMat, 0, 0, 0.35));
      anchor.add(segment);
      whip.push(segment);
      anchor = segment;
    }
    rig.root.add(lash);
    ward(rig, "wall", 0x2a1838, 0x0c0c10);

    return (f, time) => {
      const isWhip = f.anim.name === "whip";
      const isDash = f.anim.name === "hairdash";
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
      purpleGem.emissiveIntensity = 1.5 + Math.sin(time * 4) * 0.35;
    };
  },
};
