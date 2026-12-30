import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { glow, ward } from "./helpers";

const SKIN = 0xf3d8c6;
const HAIR_BLONDE = 0xe6c875;
const HAIR_LIGHT = 0xf5e3a3;
const HAIR_DARK = 0xbfa050;
const DRESS_BLACK = 0x161618;
const LACE_DARK = 0x26262b;
const SKIRT_BLACK = 0x121214;
const STOCKING_BROWN = 0x4a352f;
const BOOT_BLACK = 0x101014;
const SILVER = 0xcbd5e1;

export const johnLucyLook: LookDef = {
  frame: "strong",
  scale: 0.9,
  skin: SKIN,
  torso: DRESS_BLACK,
  arms: SKIN,
  legs: STOCKING_BROWN,

  face(ctx, s) {
    ctx.fillStyle = "#f3d8c6";
    ctx.fillRect(0, 0, s, s);

    ctx.fillStyle = "#e6c875";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s, 0);
    ctx.lineTo(s, s * 0.78);
    ctx.lineTo(s * 0.86, s * 0.72);
    ctx.quadraticCurveTo(s * 0.84, s * 0.25, s * 0.56, s * 0.14);
    ctx.lineTo(s * 0.5, s * 0.22);
    ctx.lineTo(s * 0.44, s * 0.14);
    ctx.quadraticCurveTo(s * 0.16, s * 0.25, s * 0.14, s * 0.72);
    ctx.lineTo(0, s * 0.78);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#f5e3a3";
    ctx.fillRect(s * 0.06, s * 0.08, s * 0.08, s * 0.55);
    ctx.fillRect(s * 0.86, s * 0.08, s * 0.08, s * 0.55);
    ctx.fillStyle = "#bfa050";
    ctx.fillRect(s * 0.46, s * 0.02, s * 0.08, s * 0.16);

    ctx.fillStyle = "#7a5c38";
    ctx.beginPath();
    ctx.moveTo(s * 0.17, s * 0.37);
    ctx.lineTo(s * 0.4, s * 0.34);
    ctx.lineTo(s * 0.4, s * 0.385);
    ctx.lineTo(s * 0.19, s * 0.41);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s * 0.83, s * 0.37);
    ctx.lineTo(s * 0.6, s * 0.34);
    ctx.lineTo(s * 0.6, s * 0.385);
    ctx.lineTo(s * 0.81, s * 0.41);
    ctx.fill();

    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#141418";
      ctx.fillRect(s * (x - 0.12), s * 0.43, s * 0.24, s * 0.035);
      ctx.fillRect(s * (x - 0.11), s * 0.46, s * 0.22, s * 0.085);
      ctx.fillStyle = "#2563eb";
      ctx.fillRect(s * (x - 0.08), s * 0.475, s * 0.16, s * 0.065);
      ctx.fillStyle = "#7dd3fc";
      ctx.fillRect(s * (x - 0.05), s * 0.485, s * 0.1, s * 0.04);
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(s * (x - 0.035), s * 0.49, s * 0.04, s * 0.03);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(s * (x - 0.018), s * 0.49, s * 0.036, s * 0.05);
    }

    ctx.fillStyle = "#d9b8a3";
    ctx.fillRect(s * 0.48, s * 0.57, s * 0.04, s * 0.08);
    ctx.fillStyle = "#c29b84";
    ctx.fillRect(s * 0.45, s * 0.66, s * 0.1, s * 0.025);

    ctx.fillStyle = "#c26d6d";
    ctx.fillRect(s * 0.39, s * 0.76, s * 0.22, s * 0.03);
    ctx.fillRect(s * 0.42, s * 0.79, s * 0.16, s * 0.035);
    ctx.fillStyle = "#e09898";
    ctx.fillRect(s * 0.45, s * 0.795, s * 0.1, s * 0.015);

    ctx.fillStyle = "#cbd5e1";
    for (const side of [0.11, 0.89]) {
      ctx.fillRect(s * (side - 0.01), s * 0.56, s * 0.025, s * 0.12);
      ctx.fillRect(s * (side - 0.03), s * 0.6, s * 0.065, s * 0.025);
    }
  },

  chest(ctx, s) {
    ctx.fillStyle = "#f3d8c6";
    ctx.fillRect(0, 0, s, s);

    ctx.fillStyle = "#141418";
    ctx.fillRect(s * 0.3, s * 0.04, s * 0.4, s * 0.075);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(s * 0.49, s * 0.12, s * 0.025, s * 0.14);
    ctx.fillRect(s * 0.465, s * 0.165, s * 0.075, s * 0.025);

    ctx.fillStyle = "#161618";
    ctx.beginPath();
    ctx.moveTo(s * 0.14, s * 0.46);
    ctx.quadraticCurveTo(s * 0.31, s * 0.42, s * 0.5, s * 0.56);
    ctx.quadraticCurveTo(s * 0.69, s * 0.42, s * 0.86, s * 0.46);
    ctx.lineTo(s, s);
    ctx.lineTo(0, s);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#28282e";
    ctx.fillRect(s * 0.18, s * 0.58, s * 0.64, s * 0.06);
    ctx.fillRect(s * 0.12, s * 0.76, s * 0.76, s * 0.08);

    ctx.fillStyle = "#111114";
    ctx.fillRect(s * 0.47, s * 0.58, s * 0.06, s * 0.42);
    ctx.fillStyle = "#94a3b8";
    for (let y = 0.62; y < 0.96; y += 0.09) {
      ctx.fillRect(s * 0.485, s * y, s * 0.03, s * 0.025);
    }
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#f3d8c6";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#161618";
    ctx.fillRect(0, 0, s * 0.18, s);
    ctx.fillRect(s * 0.82, 0, s * 0.18, s);
  },

  build(rig) {
    const skinMat = plastic(SKIN);
    const hairMat = plastic(HAIR_BLONDE, { roughness: 0.85 });
    const hairLightMat = plastic(HAIR_LIGHT, { roughness: 0.8 });
    const hairDarkMat = plastic(HAIR_DARK, { roughness: 0.9 });
    const blackMat = plastic(DRESS_BLACK, { roughness: 0.85 });
    const laceMat = plastic(LACE_DARK, { roughness: 0.9 });
    const skirtMat = plastic(SKIRT_BLACK, { roughness: 0.9 });
    const stockingMat = plastic(STOCKING_BROWN, { roughness: 0.88 });
    const bootMat = plastic(BOOT_BLACK, { roughness: 0.75 });
    const silverMat = plastic(SILVER, { metalness: 0.8, roughness: 0.25 });

    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.84, 0.24, 0.82, hairMat, 0, 0.68, -0.02));
    locks.add(box(0.88, 0.2, 0.76, hairLightMat, 0, 0.78, -0.08));
    locks.add(box(0.16, 0.24, 0.82, hairDarkMat, 0, 0.7, 0.02));

    for (const side of [-1, 1]) {
      locks.add(box(0.18, 0.56, 0.24, hairMat, side * 0.42, 0.32, 0.24));
      locks.add(box(0.14, 0.34, 0.18, hairLightMat, side * 0.36, 0.52, 0.34));
      for (let i = 0; i < 4; i++) {
        const wave = (i % 2 === 0 ? 1 : -1) * 0.06;
        locks.add(box(0.2, 0.34, 0.24, i % 2 === 0 ? hairMat : hairLightMat,
          side * (0.46 + wave), 0.02 - i * 0.26, 0.14 - i * 0.02));
      }
      locks.add(box(0.2, 0.46, 0.44, hairMat, side * 0.44, 0.24, -0.14));
      locks.add(box(0.18, 0.38, 0.36, hairDarkMat, side * 0.46, -0.1, -0.18));
    }

    for (let i = 0; i < 5; i++) {
      const w = 0.76 - i * 0.04;
      locks.add(box(w, 0.32, 0.22, i % 2 === 0 ? hairMat : hairDarkMat,
        0, 0.38 - i * 0.28, -0.36 - i * 0.03));
    }

    for (const side of [-1, 1]) {
      rig.head.add(box(0.05, 0.2, 0.05, silverMat, side * 0.37, 0.1, 0.06));
      rig.head.add(box(0.12, 0.045, 0.045, silverMat, side * 0.37, 0.14, 0.06));
    }

    rig.body.add(box(0.54, 0.12, 0.54, blackMat, 0, 1.84, 0));
    rig.body.add(box(0.05, 0.22, 0.05, silverMat, 0, 1.66, 0.29));
    rig.body.add(box(0.14, 0.05, 0.05, silverMat, 0, 1.7, 0.29));

    rig.body.add(box(0.8, 0.32, 0.46, skinMat, 0, 1.78, 0));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.36, 0.24, 0.34, skinMat, side * 0.21, 1.76, 0.24));
      rig.body.add(box(0.38, 0.28, 0.38, blackMat, side * 0.21, 1.62, 0.28));
      rig.body.add(box(0.34, 0.14, 0.4, laceMat, side * 0.21, 1.68, 0.29));
      rig.body.add(box(0.08, 0.36, 0.12, blackMat, side * 0.3, 1.82, 0.06));
      rig.body.add(box(0.09, 0.26, 0.12, blackMat, side * 0.32, 1.86, 0.2));
    }

    rig.body.add(box(0.68, 0.46, 0.42, blackMat, 0, 1.30, 0));
    rig.body.add(box(0.72, 0.2, 0.44, laceMat, 0, 1.38, 0));
    rig.body.add(box(0.72, 0.14, 0.44, laceMat, 0, 1.16, 0));
    for (let y = 1.10; y <= 1.46; y += 0.1) {
      rig.body.add(box(0.06, 0.05, 0.06, silverMat, 0, y, 0.23));
    }

    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.34, 0.72, 0.34, skinMat, 0, -0.34, 0));
      arm.add(box(0.36, 0.12, 0.36, blackMat, 0, -0.06, 0));
      arm.add(box(0.35, 0.08, 0.35, blackMat, 0, -0.62, 0));
    }

    rig.body.add(box(0.88, 0.34, 0.52, skirtMat, 0, 0.82, 0));
    rig.body.add(box(0.94, 0.16, 0.56, blackMat, 0, 0.68, 0));
    for (const side of [-1, 1]) {
      rig.body.add(box(0.18, 0.34, 0.5, blackMat, side * 0.46, 0.78, 0.02));
      rig.body.add(box(0.06, 0.28, 0.06, blackMat, side * 0.24, 0.56, 0.24));
      rig.body.add(box(0.08, 0.08, 0.08, silverMat, side * 0.24, 0.44, 0.25));
    }

    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.38, 0.34, 0.38, skinMat, 0, -0.16, 0));
      leg.add(box(0.41, 0.08, 0.41, blackMat, 0, -0.32, 0));
      leg.add(box(0.09, 0.09, 0.06, silverMat, 0, -0.32, 0.21));
      leg.add(box(0.4, 0.16, 0.4, blackMat, 0, -0.44, 0));
      leg.add(box(0.37, 0.34, 0.37, stockingMat, 0, -0.66, 0));
      leg.add(box(0.39, 0.08, 0.39, laceMat, 0, -0.46, 0));
      leg.add(box(0.42, 0.34, 0.42, bootMat, 0, -0.78, 0.01));
      leg.add(box(0.44, 0.08, 0.44, blackMat, 0, -0.68, 0.01));
      leg.add(box(0.44, 0.08, 0.44, blackMat, 0, -0.84, 0.01));
      leg.add(box(0.1, 0.08, 0.06, silverMat, 0, -0.74, 0.22));
      leg.add(box(0.1, 0.08, 0.06, silverMat, 0, -0.82, 0.22));
      leg.add(box(0.44, 0.12, 0.56, bootMat, 0, -0.94, 0.05));
      leg.add(box(0.46, 0.06, 0.58, plastic(0x1c1c20), 0, -0.98, 0.05));
    }

    const handMat = glow(0x3b82f6);
    const handFx: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 5, 14), handMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.02;
      hand.add(ring);
      hand.add(box(0.13, 0.13, 0.13, handMat, 0, -0.06, 0.2));
      handFx.push(ring);
    }

    const elemCoreMat = glow(0x38bdf8);
    const stoneLightMat = plastic(0x78716c, { roughness: 0.95 });
    const stoneDarkMat = plastic(0x57534e, { roughness: 0.95 });
    const animals: THREE.Group[] = [];

    const bison = new THREE.Group();
    for (const side of [-1, 1]) {
      bison.add(box(0.55, 0.17, 0.2, stoneLightMat, side * 0.5, 0.6, 0.1));
      bison.add(box(0.18, 0.22, 0.18, stoneDarkMat, side * 0.5, 0.45, 0.3));
    }
    bison.add(box(0.72, 0.22, 0.22, stoneDarkMat, 0, 0.48, 0.35));
    bison.add(box(0.22, 0.12, 0.12, elemCoreMat, 0, 0.5, 0.47));

    const wolf = new THREE.Group();
    for (const side of [-1, 1]) {
      wolf.add(box(0.18, 0.36, 0.18, stoneDarkMat, side * 0.23, 0.78, 0));
    }
    wolf.add(box(0.32, 0.22, 0.24, stoneLightMat, 0, 0.2, 0.37));
    wolf.add(box(0.14, 0.1, 0.1, elemCoreMat, 0, 0.22, 0.5));

    const snake = new THREE.Group();
    snake.add(box(0.52, 0.2, 0.24, stoneLightMat, 0, 0.2, 0.35));
    snake.add(box(0.16, 0.14, 0.14, stoneDarkMat, 0, 0.24, 0.48));
    snake.add(box(0.1, 0.08, 0.08, elemCoreMat, 0, 0.26, 0.56));
    for (const side of [-1, 1]) {
      snake.add(box(0.06, 0.16, 0.06, stoneDarkMat, side * 0.15, 0.08, 0.47));
    }

    for (const animal of [bison, wolf, snake]) {
      animal.visible = false;
      animal.scale.setScalar(0.58);
      rig.root.add(animal);
      animals.push(animal);
    }

    const particleMat = glow(0x38bdf8);
    const particlesGroup = new THREE.Group();
    rig.body.add(particlesGroup);
    const particles: THREE.Mesh[] = [];
    const particleData: { angle: number; radius: number; y: number; speed: number; offset: number }[] = [];
    for (let i = 0; i < 18; i++) {
      const p = box(0.09, 0.09, 0.09, particleMat, 0, 1.4, 0);
      particlesGroup.add(p);
      particles.push(p);
      particleData.push({
        angle: (i / 18) * Math.PI * 2,
        radius: 0.65 + (i % 3) * 0.18,
        y: 0.9 + (i % 5) * 0.22,
        speed: 2.2 + (i % 4) * 0.6,
        offset: i * 0.7,
      });
    }

    const fireRedMat = glow(0xef4444);
    const fireOrangeMat = glow(0xf97316);
    const fireYellowMat = glow(0xfacc15);
    const wings = new THREE.Group();
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      const mainFlame = box(1.3, 0.65, 0.14, fireOrangeMat, side * 0.8, 1.85, -0.28);
      mainFlame.rotation.z = side * 0.28;
      wing.add(mainFlame);
      const innerFlame = box(0.85, 0.38, 0.16, fireYellowMat, side * 0.62, 1.78, -0.26);
      innerFlame.rotation.z = side * 0.22;
      wing.add(innerFlame);
      const outerFlame = box(1.55, 0.28, 0.1, fireRedMat, side * 0.98, 1.98, -0.3);
      outerFlame.rotation.z = side * 0.36;
      wing.add(outerFlame);
      for (let j = 0; j < 3; j++) {
        const tip = box(0.22, 0.42 - j * 0.06, 0.12,
          j % 2 === 0 ? fireYellowMat : fireOrangeMat,
          side * (0.55 + j * 0.28), 2.08 + j * 0.1, -0.3);
        tip.rotation.z = side * (0.35 + j * 0.12);
        wing.add(tip);
      }
      wings.add(wing);
    }
    wings.visible = false;
    rig.body.add(wings);

    ward(rig, "pane", 0x78350f, 0xa16207);

    return (f, time) => {
      const elem = elementOf(f);
      const elemColor = (ELEMENTS[elem] ?? ELEMENTS[0]).color;
      handMat.emissive.set(elemColor);
      handMat.emissiveIntensity = 1.5 + Math.sin(time * 5) * 0.4;
      elemCoreMat.emissive.set(elemColor);
      elemCoreMat.emissiveIntensity = 1.8 + Math.sin(time * 6) * 0.5;
      particleMat.emissive.set(elemColor);
      particleMat.emissiveIntensity = 1.6 + Math.sin(time * 7) * 0.5;

      const active = (f.cds[1] ?? 0) > 7.4;
      animals.forEach((animal, i) => {
        animal.visible = active && i === elem;
        if (animal.visible) {
          const angle = time * 1.4 + i * Math.PI * 0.7;
          animal.position.set(Math.cos(angle) * 1.05, 0.72 + Math.sin(time * 2.8 + i) * 0.12, Math.sin(angle) * 0.82);
          animal.rotation.y = -angle + Math.PI / 2;
        }
      });

      particles.forEach((p, i) => {
        const d = particleData[i]!;
        p.visible = active;
        if (active) {
          const angle = d.angle + time * d.speed;
          p.position.set(Math.cos(angle) * d.radius, d.y + Math.sin(time * 3 + d.offset) * 0.2, Math.sin(angle) * d.radius);
          p.rotation.set(time * 2 + i, time * 1.5, i);
        }
      });

      const flying = f.statuses.some((status) => status.kind === "voo");
      wings.visible = flying;
      if (flying) {
        wings.rotation.x = Math.sin(time * 12) * 0.25;
        wings.children.forEach((wing, i) => {
          wing.position.y = Math.sin(time * 14 + i) * 0.08;
        });
      }

      handFx.forEach((mesh, i) => mesh.rotation.set(time * 2, time + i, time * 1.5));
      locks.rotation.z = Math.sin(time * 2.2) * 0.02;
    };
  },
};
