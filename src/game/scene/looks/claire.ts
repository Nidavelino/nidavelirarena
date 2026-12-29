import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { costume } from "./helpers";

const SKIN = 0xf3dcd4;
const COAT = 0x4a0f22;
const HAIR = 0xdc143c;
const BLOOD = 0xff2d55;

function veins(ctx: CanvasRenderingContext2D, s: number, seed: number, count: number): void {
  let a = seed;
  const rnd = () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    let x = rnd() * s;
    let y = rnd() * s * 0.3;
    ctx.strokeStyle = i % 2 ? "rgba(190,20,50,0.85)" : "rgba(120,10,60,0.7)";
    ctx.lineWidth = s * 0.022;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 7; j++) {
      x += (rnd() - 0.5) * s * 0.22;
      y += s * 0.13;
      ctx.lineTo(x, y);
      if (rnd() < 0.4) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + (rnd() - 0.5) * s * 0.25, y + s * 0.08);
        ctx.moveTo(x, y);
      }
    }
    ctx.stroke();
  }
}

function runeTexture(): THREE.CanvasTexture {
  return canvasTexture(256, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    const c = s / 2;
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 7;
    for (const r of [0.46, 0.36]) {
      ctx.beginPath();
      ctx.arc(c, c, s * r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Two triangles: the alchemical star.
    for (const rot of [-Math.PI / 2, Math.PI / 2]) {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const an = rot + (i * Math.PI * 2) / 3;
        const x = c + Math.cos(an) * s * 0.35;
        const y = c + Math.sin(an) * s * 0.35;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(c, c, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
    // Glyph ticks between the rings.
    ctx.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const an = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(an) * s * 0.38, c + Math.sin(an) * s * 0.38);
      ctx.lineTo(c + Math.cos(an + 0.12) * s * 0.44, c + Math.sin(an + 0.12) * s * 0.44);
      ctx.stroke();
    }
  });
}

export const claireLook: LookDef = {
  frame: "slender",
  scale: 0.8,
  skin: SKIN,
  torso: COAT,
  arms: SKIN,
  legs: 0x1c1420,
  face(ctx, s) {
    veins(ctx, s, 11, 3);
    // Cover the middle so the veins stay at the temples and jaw.
    ctx.fillStyle = "#f3dcd4";
    ctx.fillRect(s * 0.22, s * 0.2, s * 0.56, s * 0.62);
    ctx.fillStyle = "#dc143c";
    ctx.fillRect(0, 0, s, s * 0.2);
    ctx.fillRect(0, 0, s * 0.14, s * 0.55);
    ctx.fillRect(s * 0.86, 0, s * 0.14, s * 0.55);
    for (const x of [0.3, 0.7]) {
      ctx.fillStyle = "#1a0a10";
      ctx.fillRect(s * (x - 0.1), s * 0.4, s * 0.2, s * 0.16);
      ctx.fillStyle = "#ff2d55";
      ctx.fillRect(s * (x - 0.06), s * 0.43, s * 0.12, s * 0.12);
      ctx.fillStyle = "#fff";
      ctx.fillRect(s * (x - 0.05), s * 0.44, s * 0.04, s * 0.04);
    }
    ctx.strokeStyle = "#7a1028";
    ctx.lineWidth = s * 0.035;
    ctx.beginPath();
    ctx.moveTo(s * 0.38, s * 0.74);
    ctx.quadraticCurveTo(s * 0.52, s * 0.8, s * 0.66, s * 0.7);
    ctx.stroke();
  },
  chest(ctx, s) {
    ctx.fillStyle = "#2a0713";
    ctx.fillRect(s * 0.42, 0, s * 0.16, s);
    ctx.fillStyle = "#e9c46a";
    for (let i = 0; i < 4; i++) ctx.fillRect(s * 0.47, s * (0.14 + i * 0.2), s * 0.06, s * 0.06);
    ctx.fillRect(0, s * 0.8, s, s * 0.07);
    ctx.fillStyle = "#f3dcd4";
    ctx.beginPath();
    ctx.moveTo(s * 0.34, 0);
    ctx.lineTo(s * 0.5, s * 0.2);
    ctx.lineTo(s * 0.66, 0);
    ctx.fill();
    ctx.strokeStyle = "#e9c46a";
    ctx.lineWidth = s * 0.03;
    ctx.strokeRect(s * 0.02, s * 0.02, s * 0.96, s * 0.96);
  },
  sleeve(ctx, s) {
    veins(ctx, s, 5, 5);
  },
  build(rig) {
    costume(rig, "claire", 0x4a0f22, 0x9f6c58);
    const hair = plastic(HAIR);
    const under = plastic(0xa80f2d);
    const coat = plastic(COAT);
    const gold = plastic(0xe9c46a, { metalness: 0.6, roughness: 0.3 });
    const glow = new THREE.MeshStandardMaterial({
      color: 0x300008,
      emissive: BLOOD,
      emissiveIntensity: 2.2,
    });

    // Material de cristal vermelho para a Ultimate
    const crystal = new THREE.MeshStandardMaterial({
      color: 0xb3002d,
      emissive: 0xff1a4b,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.3,
      transparent: true,
      opacity: 0.92,
    });

    // Hair: a blunt bob with a gold/red ribbon.
    rig.head.add(box(0.7, 0.16, 0.7, hair, 0, 0.66, 0));
    rig.head.add(box(0.7, 0.62, 0.14, hair, 0, 0.33, -0.3));
    rig.head.add(box(0.1, 0.5, 0.56, hair, -0.33, 0.36, -0.02));
    rig.head.add(box(0.1, 0.5, 0.56, hair, 0.33, 0.36, -0.02));
    rig.head.add(box(0.24, 0.1, 0.1, gold, 0.2, 0.74, 0.18));
    rig.head.add(
      box(0.5, 0.13, 0.07, under, 0, 0.55, 0.25),
      box(0.64, 0.2, 0.1, under, 0, 0.07, -0.31),
    );
    for (const side of [-1, 1]) {
      const tuft = box(0.11, 0.36, 0.08, hair, side * 0.25, 0.42, 0.24);
      tuft.rotation.z = side * 0.14;
      rig.head.add(tuft);
    }

    // Coat: short sleeves, collar, tails and a belt of glowing vials.
    rig.armL.add(box(0.56, 0.36, 0.56, coat, 0, -0.16, 0));
    rig.armR.add(box(0.56, 0.36, 0.56, coat, 0, -0.16, 0));
    rig.body.add(box(1.06, 0.14, 0.56, coat, 0, 1.96, 0));
    rig.body.add(box(1.04, 0.62, 0.1, coat, 0, 0.76, -0.27));
    rig.body.add(box(1.06, 0.1, 0.56, gold, 0, 1.12, 0));
    for (const x of [-0.34, -0.12, 0.12, 0.34]) {
      rig.body.add(box(0.1, 0.2, 0.1, glow, x, 1.06, 0.3));
    }
    rig.legL.add(box(0.54, 0.34, 0.54, plastic(0x2a0713), 0, -0.84, 0));
    rig.legR.add(box(0.54, 0.34, 0.54, plastic(0x2a0713), 0, -0.84, 0));

    // Blood-red tattoo on the back of the left hand.
    const runeMat = plastic(0x9f102d, {
      map: runeTexture(),
      transparent: true,
      alphaTest: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const rune = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), runeMat);
    rune.position.set(0, -0.06, 0.091);
    rig.handL.add(rune);

    // Syringe scalpel in the right hand.
    const tool = new THREE.Group();
    tool.add(
      box(0.12, 0.12, 0.5, plastic(0xdfe7ee, { metalness: 0.5, roughness: 0.2 }), 0, 0, 0.2),
      box(0.08, 0.08, 0.3, glow, 0, 0, 0.2),
      box(0.04, 0.1, 0.5, plastic(0xffffff, { metalness: 0.9, roughness: 0.15 }), 0, 0, 0.68),
    );
    rig.handR.add(tool);

    // The glowing flask she shows off before a fight.
    const flask = new THREE.Group();
    flask.add(
      box(0.2, 0.26, 0.2, glow, 0, -0.14, 0.1),
      box(0.09, 0.12, 0.09, plastic(0xdfe7ee), 0, 0.05, 0.1),
      box(0.11, 0.05, 0.11, plastic(0x7a5230), 0, 0.13, 0.1),
    );
    rig.handR.add(flask);

    // --- PARTES EXCLUSIVAS DA ULTIMATE (FORMA CRISTAL / CHIMERA) ---
    const chimeraParts: THREE.Object3D[] = [];

    // 1. Dentes afiados
    const bone = plastic(0xf0d9cb);
    for (const x of [-0.08, 0.08]) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.14, 4), bone);
      tooth.position.set(x, 0.13, 0.249);
      tooth.rotation.z = Math.PI;
      rig.head.add(tooth);
      chimeraParts.push(tooth);
    }

    // 2. Mechas grandes brancas e ruivas (cabelo selvagem da ultimate)
    const whiteHair = plastic(0xefeef2);
    for (const side of [-1, 1]) {
      const streakFront = box(0.1, 0.56, 0.09, whiteHair, side * 0.31, 0.24, 0.22);
      streakFront.rotation.z = side * 0.18;
      rig.head.add(streakFront);
      chimeraParts.push(streakFront);

      const maneSide = box(0.13, 0.68, 0.18, hair, side * 0.38, 0.16, -0.06);
      maneSide.rotation.z = side * 0.22;
      rig.head.add(maneSide);
      chimeraParts.push(maneSide);
    }
    const maneBack = box(0.76, 0.52, 0.14, hair, 0, -0.08, -0.34);
    rig.head.add(maneBack);
    chimeraParts.push(maneBack);

    // 3. Garras de cristal vermelho e espinhos nos antebraços
    for (const hand of [rig.handL, rig.handR]) {
      for (const x of [-0.09, 0, 0.09]) {
        const claw = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.42, 4), crystal);
        claw.position.set(x, -0.32, 0.08);
        claw.rotation.x = Math.PI * 0.85;
        hand.add(claw);
        chimeraParts.push(claw);
      }
    }
    for (const arm of [rig.armL, rig.armR]) {
      const isLeft = arm === rig.armL;
      const side = isLeft ? -1 : 1;
      for (let i = 0; i < 2; i++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 4), crystal);
        spike.position.set(side * 0.32, -0.45 - i * 0.24, 0.02);
        spike.rotation.z = -side * 1.15;
        arm.add(spike);
        chimeraParts.push(spike);
      }
    }

    // 4. Cauda segmentada de cristal vermelho
    const tail = new THREE.Group();
    tail.position.set(0, 0.92, -0.28);
    rig.body.add(tail);
    chimeraParts.push(tail);

    const segments = 6;
    for (let i = 0; i < segments; i++) {
      const t = i / (segments - 1);
      const size = 0.2 - t * 0.09;
      const seg = box(size, size, size * 1.35, crystal, 0, t * 0.45 + i * 0.06, -(i * 0.22 + 0.14));
      seg.rotation.x = 0.35 + t * 0.45;
      tail.add(seg);

      // Espinho dorsal de cristal em cada segmento
      const ridge = new THREE.Mesh(new THREE.ConeGeometry(size * 0.35, size * 1.2, 4), crystal);
      ridge.position.set(0, t * 0.45 + i * 0.06 + size * 0.65, -(i * 0.22 + 0.14));
      ridge.rotation.x = -0.35;
      tail.add(ridge);
    }
    // Ponta afiada da cauda
    const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 4), crystal);
    tailTip.position.set(0, 1.02, -1.48);
    tailTip.rotation.x = -Math.PI * 0.35;
    tail.add(tailTip);

    // Cores para transição de pele
    const baseSkin = new THREE.Color(SKIN);
    const wolfSkin = new THREE.Color(0xc2283e);
    let mix = 0;
    let small = 0;

    return (f, time, dt) => {
      const isWolf = f.statuses.some((s) => s.kind === "wolf");
      const isChild = f.statuses.some((s) => s.kind === "child");
      mix += ((isWolf ? 1 : 0) - mix) * (1 - Math.exp(-8 * dt));
      small += ((isChild ? 1 : 0) - small) * (1 - Math.exp(-10 * dt));

      const showUltimate = mix > 0.25;
      for (const part of chimeraParts) part.visible = showUltimate;

      // Movimento sutil da cauda de cristal na ultimate
      if (showUltimate) {
        tail.rotation.y = Math.sin(time * 3.2) * 0.22;
        tail.rotation.x = Math.cos(time * 2.1) * 0.08;
      }

      const posing = f.vars["versus"] === 1;
      tool.visible = mix < 0.3 && !posing;
      flask.visible = posing;

      // Pulso do brilho dos frascos e dos cristais
      const pulse = Math.sin(time * 4);
      glow.emissiveIntensity = 2.2 + pulse * 0.5;
      crystal.emissiveIntensity = 0.85 + pulse * 0.35;

      // Escalas das 3 formas: Base (1), Ultimate (+48% altura e mais forte), Criancinha (-42% altura, cabeça maior)
      rig.grow = (1 + mix * 0.48) * (1 - small * 0.42);
      rig.head.scale.setScalar(1 + small * 0.35);
      tool.scale.setScalar(1 - small * 0.5);
      rig.torso.scale.set(1 + mix * 0.3, 1 + mix * 0.08, 1 + mix * 0.22);
      rig.armL.scale.set(1 + mix * 0.42, 1 + mix * 0.1, 1 + mix * 0.42);
      rig.armR.scale.copy(rig.armL.scale);

      for (const m of rig.skinMats) {
        m.color
          .copy(m.map ? new THREE.Color(0xffffff) : baseSkin)
          .lerp(wolfSkin, mix * (m.map ? 0.55 : 1));
      }
    };
  },
};
