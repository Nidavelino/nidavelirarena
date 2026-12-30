import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { ELEMENTS, elementOf } from "../../sim/characters/john";
import { glow, ward } from "./helpers";

const SKIN = 0xf2d4c4;
const HAIR = 0xd9ad4f;
const HAIR_LIGHT = 0xf5d98a;
const HAIR_SHADE = 0x98723c;
const BLACK = 0x15151b;
const VELVET = 0x28212b;
const LACE = 0x655461;
const STOCKING = 0x382b35;
const SILVER = 0xcbd5e1;

/** Skin especial: Lucy, a feiticeira loira de vestido gótico e magia elemental. */
export const johnLucyLook: LookDef = {
  frame: "slender",
  scale: 0.94,
  skin: SKIN,
  torso: BLACK,
  arms: SKIN,
  legs: STOCKING,

  face(ctx, s) {
    ctx.fillStyle = "#f2d4c4";
    ctx.fillRect(0, 0, s, s);

    // Maquiagem discreta, olhos azul-violeta e expressão confiante.
    ctx.fillStyle = "#6e4b39";
    ctx.fillRect(s * 0.16, s * 0.355, s * 0.25, s * 0.035);
    ctx.fillRect(s * 0.59, s * 0.355, s * 0.25, s * 0.035);
    for (const x of [0.31, 0.69]) {
      ctx.fillStyle = "#302432";
      ctx.fillRect(s * (x - 0.11), s * 0.415, s * 0.22, s * 0.12);
      ctx.fillStyle = "#6989cc";
      ctx.fillRect(s * (x - 0.075), s * 0.435, s * 0.15, s * 0.075);
      ctx.fillStyle = "#d9e7ff";
      ctx.fillRect(s * (x - 0.045), s * 0.44, s * 0.045, s * 0.04);
      ctx.fillStyle = "#172033";
      ctx.fillRect(s * (x - 0.015), s * 0.435, s * 0.035, s * 0.08);
      ctx.fillStyle = "#352536";
      ctx.fillRect(s * (x - 0.12), s * 0.405, s * 0.24, s * 0.018);
    }
    ctx.fillStyle = "#d3a993";
    ctx.fillRect(s * 0.475, s * 0.56, s * 0.05, s * 0.09);
    ctx.fillStyle = "#a85c70";
    ctx.fillRect(s * 0.405, s * 0.715, s * 0.19, s * 0.035);
    ctx.fillStyle = "#e9a2a9";
    ctx.fillRect(s * 0.44, s * 0.72, s * 0.12, s * 0.018);
  },

  chest(ctx, s) {
    ctx.fillStyle = "#15151b";
    ctx.fillRect(0, 0, s, s);

    // Decote em coração, renda na borda e faixa central do corset.
    ctx.fillStyle = "#f2d4c4";
    ctx.beginPath();
    ctx.moveTo(s * 0.32, 0);
    ctx.quadraticCurveTo(s * 0.4, s * 0.17, s * 0.5, s * 0.11);
    ctx.quadraticCurveTo(s * 0.6, s * 0.17, s * 0.68, 0);
    ctx.lineTo(s * 0.62, s * 0.31);
    ctx.lineTo(s * 0.5, s * 0.39);
    ctx.lineTo(s * 0.38, s * 0.31);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#655461";
    ctx.lineWidth = s * 0.025;
    ctx.beginPath();
    ctx.moveTo(s * 0.16, s * 0.39);
    ctx.quadraticCurveTo(s * 0.5, s * 0.58, s * 0.84, s * 0.39);
    ctx.stroke();

    ctx.fillStyle = "#3c303f";
    ctx.fillRect(s * 0.46, s * 0.42, s * 0.08, s * 0.58);
    ctx.fillStyle = "#cbd5e1";
    for (let y = 0.49; y < 0.94; y += 0.13) {
      ctx.fillRect(s * 0.485, s * y, s * 0.03, s * 0.025);
    }
  },

  sleeve(ctx, s) {
    ctx.fillStyle = "#f2d4c4";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#25212b";
    ctx.fillRect(0, 0, s * 0.2, s);
    ctx.fillRect(s * 0.8, 0, s * 0.2, s);
    ctx.fillStyle = "#655461";
    ctx.fillRect(s * 0.08, s * 0.13, s * 0.84, s * 0.055);
    ctx.fillRect(s * 0.08, s * 0.82, s * 0.84, s * 0.055);
  },

  build(rig) {
    const hairMat = plastic(HAIR, { roughness: 0.85 });
    const hairLight = plastic(HAIR_LIGHT, { roughness: 0.8 });
    const hairShade = plastic(HAIR_SHADE, { roughness: 0.9 });
    const skinMat = plastic(SKIN);
    const dress = plastic(BLACK, { roughness: 0.9 });
    const velvet = plastic(VELVET, { roughness: 0.95 });
    const lace = plastic(LACE, { roughness: 0.95 });
    const silver = plastic(SILVER, { metalness: 0.8, roughness: 0.28 });
    const stocking = plastic(STOCKING);
    const boot = plastic(0x111116);
    const gem = glow(0x7ca8ff);
    const handGlow = glow(0x638bff);

    // Cabelo loiro em camadas: coroa cheia, franja lateral e mechas longas.
    const hairRig = new THREE.Group();
    rig.head.add(hairRig);

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.37, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62),
      hairMat,
    );
    crown.position.set(0, 0.45, -0.015);
    crown.scale.set(1.08, 1.02, 1.02);
    hairRig.add(crown);
    hairRig.add(box(0.62, 0.34, 0.16, hairShade, 0, 0.24, -0.28));
    hairRig.add(box(0.58, 0.12, 0.16, hairLight, 0, 0.58, -0.05));

    const hairJoints: { pivot: THREE.Group; phase: number; side: number; row: number }[] = [];
    const addLock = (side: number, startY: number, startZ: number, length: number, width: number, material: THREE.Material, phase: number) => {
      const root = new THREE.Group();
      root.position.set(side * 0.29, startY, startZ);
      hairRig.add(root);
      let parent = root;
      const segments = 5;
      const step = length / segments;
      for (let i = 0; i < segments; i++) {
        const pivot = new THREE.Group();
        if (i > 0) pivot.position.y = -step;
        parent.add(pivot);
        const w = width * (1 - i * 0.085);
        pivot.add(box(w, step * 1.12, 0.14, i % 2 === 0 ? material : hairLight, 0, -step / 2, 0));
        hairJoints.push({ pivot, phase, side, row: i });
        parent = pivot;
      }
    };

    // Duas cascatas laterais e duas mechas finas que emolduram o rosto.
    for (const side of [-1, 1]) {
      addLock(side, 0.34, -0.06, 1.42, 0.2, hairMat, side * 0.7);
      addLock(side, 0.28, -0.24, 1.2, 0.14, hairShade, side * 1.1);
      const frontLock = box(0.15, 0.78, 0.12, hairLight, side * 0.34, -0.18, 0.14);
      frontLock.rotation.z = side * -0.08;
      hairRig.add(frontLock);
    }
    for (let i = 0; i < 4; i++) {
      const fringe = box(0.19, 0.2 + (i % 2) * 0.04, 0.14, i % 2 ? hairMat : hairLight,
        -0.29 + i * 0.19, 0.57 - (i % 2) * 0.045, 0.22);
      fringe.rotation.z = (i - 1.5) * 0.12;
      hairRig.add(fringe);
    }
    // Mechas traseiras longas dão volume visto de lado e por trás.
    for (let i = 0; i < 5; i++) {
      const backLock = box(0.16, 0.92 - (i % 2) * 0.12, 0.13,
        i % 2 ? hairShade : hairMat, -0.32 + i * 0.16, -0.22, -0.32);
      backLock.rotation.z = (i - 2) * 0.07;
      hairRig.add(backLock);
    }

    // Brincos de prata com uma pequena pedra azul.
    for (const side of [-1, 1]) {
      rig.head.add(box(0.045, 0.18, 0.045, silver, side * 0.37, 0.02, 0.07));
      rig.head.add(box(0.11, 0.07, 0.06, gem, side * 0.37, -0.06, 0.09));
    }

    // Gargantilha, pingente de cruz e corset ajustado ao tronco.
    rig.body.add(box(0.42, 0.075, 0.4, dress, 0, 2.05, 0.02));
    rig.body.add(box(0.72, 0.68, 0.06, velvet, 0, 1.57, 0.265));
    rig.body.add(box(0.09, 0.66, 0.045, dress, 0, 1.57, 0.31));
    for (const side of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 7), dress);
      cup.scale.set(1.08, 0.66, 0.28);
      cup.position.set(side * 0.19, 1.83, 0.3);
      rig.body.add(cup);
      const laceEdge = box(0.36, 0.055, 0.035, lace, side * 0.19, 1.72, 0.37);
      laceEdge.rotation.z = side * 0.12;
      rig.body.add(laceEdge);
      const strap = box(0.075, 0.34, 0.06, dress, side * 0.29, 1.94, 0.22);
      strap.rotation.z = side * -0.1;
      rig.body.add(strap);
    }
    rig.body.add(box(0.75, 0.09, 0.06, silver, 0, 2.04, 0.28));
    rig.body.add(box(0.045, 0.23, 0.05, silver, 0, 1.91, 0.31));
    rig.body.add(box(0.14, 0.045, 0.05, silver, 0, 1.95, 0.32));
    rig.body.add(box(0.72, 0.07, 0.065, lace, 0, 1.25, 0.275));
    rig.body.add(box(0.72, 0.11, 0.08, silver, 0, 1.18, 0.29));
    for (let y = 1.38; y <= 1.72; y += 0.085) {
      rig.body.add(box(0.035, 0.035, 0.025, silver, 0, y, 0.34));
    }

    // Saia em camadas, com frente dividida e renda aparente na barra.
    const skirtMat = plastic(0x17151c);
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.39, 0.62, 0.66, 10, 1, false), skirtMat);
    skirt.position.set(0, 0.88, 0);
    skirt.scale.z = 0.78;
    rig.body.add(skirt);
    const overskirt = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.68, 0.25, 10, 1, true), velvet);
    overskirt.position.set(0, 0.72, 0);
    overskirt.scale.z = 0.8;
    rig.body.add(overskirt);
    rig.body.add(box(0.14, 0.62, 0.075, dress, -0.12, 0.82, 0.34));
    rig.body.add(box(0.14, 0.62, 0.075, dress, 0.12, 0.82, 0.34));
    rig.body.add(box(0.92, 0.055, 0.08, lace, 0, 0.55, 0.02));
    for (const side of [-1, 1]) {
      const sidePanel = box(0.19, 0.45, 0.08, velvet, side * 0.42, 0.79, 0.03);
      sidePanel.rotation.z = side * 0.08;
      rig.body.add(sidePanel);
    }

    // Mangas curtas de renda, luvas e pulseiras.
    for (const arm of [rig.armL, rig.armR]) {
      arm.add(box(0.37, 0.26, 0.36, velvet, 0, -0.16, 0));
      arm.add(box(0.39, 0.07, 0.38, lace, 0, -0.31, 0));
      arm.add(box(0.34, 0.25, 0.34, dress, 0, -0.67, 0));
      arm.add(box(0.37, 0.09, 0.37, silver, 0, -0.82, 0));
    }

    // Meias altas, botas de salto e pequenas fivelas prateadas.
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.39, 0.46, 0.39, stocking, 0, -0.27, 0));
      leg.add(box(0.42, 0.13, 0.42, lace, 0, -0.49, 0));
      leg.add(box(0.43, 0.48, 0.43, boot, 0, -0.75, 0.02));
      leg.add(box(0.45, 0.08, 0.49, dress, 0, -0.92, 0.04));
      leg.add(box(0.1, 0.07, 0.045, silver, 0, -0.73, 0.25));
      leg.add(box(0.48, 0.1, 0.57, boot, 0, -1.0, 0.1));
    }

    // Quatro pequenos familiares pétreos, um para cada elemento de John.
    const stone = plastic(0x77716b, { roughness: 0.96 });
    const stoneDark = plastic(0x48444a, { roughness: 0.96 });
    const ice = glow(0x7dd3fc);
    const fire = glow(0xf97316);
    const water = glow(0x3b82f6);
    const lightning = glow(0xfde047);

    const bison = new THREE.Group();
    bison.add(box(0.6, 0.34, 0.66, stone, 0, 0.35, 0));
    bison.add(box(0.38, 0.3, 0.34, stoneDark, 0, 0.5, 0.42));
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.32, 5), ice);
      horn.position.set(side * 0.22, 0.73, 0.46);
      horn.rotation.z = side * -0.45;
      bison.add(horn);
      bison.add(box(0.11, 0.34, 0.12, stoneDark, side * 0.2, 0.12, -0.2));
      bison.add(box(0.11, 0.34, 0.12, stoneDark, side * 0.2, 0.12, 0.22));
    }

    const fox = new THREE.Group();
    fox.add(box(0.3, 0.3, 0.62, stoneDark, 0, 0.34, 0));
    fox.add(box(0.34, 0.26, 0.32, stone, 0, 0.52, 0.4));
    fox.add(box(0.2, 0.12, 0.24, fire, 0, 0.38, 0.65));
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.24, 4), stone);
      ear.position.set(side * 0.12, 0.76, 0.42);
      fox.add(ear);
      fox.add(box(0.09, 0.32, 0.1, stone, side * 0.14, 0.12, -0.18));
      fox.add(box(0.09, 0.32, 0.1, stone, side * 0.14, 0.12, 0.23));
    }
    const foxTail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.6, 5), fire);
    foxTail.position.set(0, 0.55, -0.54);
    foxTail.rotation.x = -Math.PI / 2;
    fox.add(foxTail);

    const serpent = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const segment = new THREE.Mesh(new THREE.SphereGeometry(0.12 - i * 0.007, 7, 5), i % 2 ? stone : water);
      segment.position.set(Math.sin(i * 0.65) * 0.08, 0.2 + Math.sin(i * 0.5) * 0.06, -0.45 + i * 0.18);
      serpent.add(segment);
    }
    serpent.add(box(0.22, 0.17, 0.22, water, 0, 0.34, 0.62));
    serpent.add(box(0.055, 0.055, 0.035, plastic(0xeaf7ff), -0.075, 0.39, 0.72));
    serpent.add(box(0.055, 0.055, 0.035, plastic(0xeaf7ff), 0.075, 0.39, 0.72));

    const moth = new THREE.Group();
    moth.add(new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), stoneDark));
    moth.add(box(0.1, 0.2, 0.1, lightning, 0, 0.24, 0));
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.SphereGeometry(0.2, 7, 5), lightning);
      wing.position.set(side * 0.24, 0.18, 0);
      wing.scale.set(1.2, 0.28, 0.85);
      moth.add(wing);
    }

    const familiars = [bison, fox, serpent, moth];
    familiars.forEach((familiar) => {
      familiar.scale.setScalar(0.38);
      familiar.visible = false;
      rig.root.add(familiar);
    });

    // Asas góticas de energia: aparecem apenas durante o voo.
    const wingRed = glow(0xc42e55);
    const wingPink = glow(0xff8b9d);
    const wings = new THREE.Group();
    const wingPivots: THREE.Group[] = [];
    for (const side of [-1, 1]) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.38, 1.78, -0.32);
      wings.add(pivot);
      wingPivots.push(pivot);
      const upper = box(0.82, 0.18, 0.1, wingRed, side * 0.35, 0.02, 0);
      upper.rotation.z = side * -0.26;
      pivot.add(upper);
      for (let i = 0; i < 4; i++) {
        const feather = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.62 - i * 0.07, 5), i % 2 ? wingPink : wingRed);
        feather.position.set(side * (0.12 + i * 0.17), -0.2 - i * 0.04, 0);
        feather.rotation.z = side * (0.72 + i * 0.08);
        pivot.add(feather);
      }
      const innerGlow = box(0.48, 0.1, 0.08, wingPink, side * 0.2, -0.05, 0.04);
      innerGlow.rotation.z = side * -0.2;
      pivot.add(innerGlow);
    }
    wings.visible = false;
    rig.body.add(wings);

    // Brilhos e cristais elementais orbitam Lucy quando a habilidade está ativa.
    const particlesGroup = new THREE.Group();
    rig.body.add(particlesGroup);
    const particles: THREE.Mesh[] = [];
    const particleData: { angle: number; radius: number; y: number; speed: number; offset: number }[] = [];
    const particleMat = glow(0x7ca8ff);
    for (let i = 0; i < 14; i++) {
      const particle = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), particleMat);
      particlesGroup.add(particle);
      particles.push(particle);
      particleData.push({
        angle: (i / 14) * Math.PI * 2,
        radius: 0.58 + (i % 3) * 0.13,
        y: 0.95 + (i % 5) * 0.2,
        speed: 1.8 + (i % 4) * 0.45,
        offset: i * 0.65,
      });
    }

    const handFx: THREE.Mesh[] = [];
    const handRings: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 6, 14), handGlow);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 0.02, 0.04);
      hand.add(ring);
      handRings.push(ring);
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), handGlow);
      crystal.position.set(0, -0.08, 0.18);
      hand.add(crystal);
      handFx.push(crystal);
    }

    ward(rig, "portal", 0x7b5bd6, 0xc8b5ff);

    return (f, time) => {
      const elem = elementOf(f);
      const elemental = ELEMENTS[elem] ?? ELEMENTS[0];
      const active = (f.cds[1] ?? 0) > 7.4;

      handGlow.emissive.set(elemental.color);
      handGlow.emissiveIntensity = 1.3 + Math.sin(time * 5) * 0.35;
      particleMat.emissive.set(elemental.color);
      particleMat.emissiveIntensity = 1.2 + Math.sin(time * 7) * 0.35;

      familiars.forEach((familiar, i) => {
        familiar.visible = active && i === elem;
        if (!familiar.visible) return;
        const angle = time * 1.35 + i * Math.PI * 0.5;
        familiar.position.set(Math.cos(angle) * 1.02, 0.72 + Math.sin(time * 2.6 + i) * 0.1, Math.sin(angle) * 0.78);
        familiar.rotation.y = -angle + Math.PI / 2;
      });

      particles.forEach((particle, i) => {
        const data = particleData[i]!;
        particle.visible = active;
        if (!active) return;
        const angle = data.angle + time * data.speed;
        particle.position.set(
          Math.cos(angle) * data.radius,
          data.y + Math.sin(time * 3 + data.offset) * 0.16,
          Math.sin(angle) * data.radius,
        );
        particle.rotation.set(time * 2 + i, time * 1.5, i);
      });

      const flying = f.statuses.some((status) => status.kind === "voo");
      wings.visible = flying;
      wingPivots.forEach((pivot, i) => {
        pivot.rotation.z = (i === 0 ? -1 : 1) * (0.1 + Math.sin(time * 9) * 0.22);
        pivot.rotation.x = Math.sin(time * 6 + i) * 0.12;
      });

      handRings.forEach((ring, i) => {
        ring.rotation.z = time * (i === 0 ? 1.2 : -1.2);
      });
      handFx.forEach((mesh, i) => {
        mesh.rotation.set(time * (1.6 + i * 0.2), time * 1.8, time);
      });

      hairRig.rotation.z = Math.sin(time * 2.1) * 0.018;
      hairJoints.forEach((joint) => {
        const breeze = Math.sin(time * 2.8 + joint.phase + joint.row * 0.8) * 0.055;
        const sway = Math.sin(time * 1.7 + joint.phase) * 0.025;
        joint.pivot.rotation.z = joint.side * (0.025 + sway);
        joint.pivot.rotation.x = -0.035 + breeze;
      });
    };
  },
};
