import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";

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
    const hair = plastic(HAIR);
    const coat = plastic(COAT);
    const gold = plastic(0xe9c46a, { metalness: 0.6, roughness: 0.3 });
    const glow = new THREE.MeshStandardMaterial({ color: 0x300008, emissive: BLOOD, emissiveIntensity: 2.2 });

    // Hair: a blunt bob with a red ribbon.
    rig.head.add(box(0.7, 0.16, 0.7, hair, 0, 0.66, 0));
    rig.head.add(box(0.7, 0.62, 0.14, hair, 0, 0.33, -0.3));
    rig.head.add(box(0.1, 0.5, 0.56, hair, -0.33, 0.36, -0.02));
    rig.head.add(box(0.1, 0.5, 0.56, hair, 0.33, 0.36, -0.02));
    rig.head.add(box(0.24, 0.1, 0.1, gold, 0.2, 0.74, 0.18));

    // Coat: short sleeves, collar, tails and a belt of vials.
    rig.armL.add(box(0.56, 0.36, 0.56, coat, 0, -0.16, 0));
    rig.armR.add(box(0.56, 0.36, 0.56, coat, 0, -0.16, 0));
    rig.body.add(box(1.06, 0.14, 0.56, coat, 0, 1.96, 0));
    rig.body.add(box(1.04, 0.62, 0.1, coat, 0, 0.76, -0.27));
    rig.body.add(box(1.06, 0.1, 0.56, gold, 0, 1.12, 0));
    for (const x of [-0.34, -0.12, 0.12, 0.34]) rig.body.add(box(0.1, 0.2, 0.1, glow, x, 1.06, 0.3));
    rig.legL.add(box(0.54, 0.34, 0.54, plastic(0x2a0713), 0, -0.84, 0));
    rig.legR.add(box(0.54, 0.34, 0.54, plastic(0x2a0713), 0, -0.84, 0));

    // The great alchemical rune over the left hand.
    const runeMat = new THREE.MeshBasicMaterial({
      map: runeTexture(),
      color: new THREE.Color(3, 0.35, 0.6),
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const rune = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), runeMat);
    rune.position.set(0.5, -0.1, 0.05);
    rig.handL.add(rune);

    // Syringe scalpel in the right hand.
    const tool = new THREE.Group();
    tool.add(box(0.12, 0.12, 0.5, plastic(0xdfe7ee, { metalness: 0.5, roughness: 0.2 }), 0, 0, 0.2));
    tool.add(box(0.08, 0.08, 0.3, glow, 0, 0, 0.2));
    tool.add(box(0.04, 0.1, 0.5, plastic(0xffffff, { metalness: 0.9, roughness: 0.15 }), 0, 0, 0.68));
    rig.handR.add(tool);

    // Half-werewolf parts, shown only during the ultimate.
    const wolf = new THREE.Group();
    const fur = plastic(0x8a0f24);
    const earL = box(0.2, 0.34, 0.14, fur, 0.22, 0.86, -0.05);
    const earR = box(0.2, 0.34, 0.14, fur, -0.22, 0.86, -0.05);
    earL.rotation.z = -0.25;
    earR.rotation.z = 0.25;
    const snout = box(0.3, 0.2, 0.2, fur, 0, 0.2, 0.38);
    wolf.add(earL, earR, snout);
    rig.head.add(wolf);
    const claws: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      for (const x of [-0.16, 0, 0.16]) {
        const claw = box(0.07, 0.34, 0.07, glow, x, -0.18, 0.12);
        claw.rotation.x = -0.4;
        hand.add(claw);
        claws.push(claw);
      }
    }
    const tail = box(0.22, 0.22, 0.8, fur, 0, 1.1, -0.6);
    tail.rotation.x = 0.5;
    rig.body.add(tail);
    const wolfParts = [wolf, tail, ...claws];

    const baseSkin = new THREE.Color(SKIN);
    const wolfSkin = new THREE.Color(0xc2283e);
    let mix = 0;

    return (f, time, dt) => {
      rune.rotation.z = time * 1.4;
      runeMat.opacity = 0.75 + Math.sin(time * 5) * 0.2;
      const isWolf = f.statuses.some((s) => s.kind === "wolf");
      mix += ((isWolf ? 1 : 0) - mix) * (1 - Math.exp(-8 * dt));
      for (const part of wolfParts) part.visible = mix > 0.3;
      tool.visible = mix < 0.3;
      rig.grow = 1 + mix * 0.18;
      for (const m of rig.skinMats) m.color.copy(m.map ? new THREE.Color(0xffffff) : baseSkin).lerp(wolfSkin, mix * (m.map ? 0.55 : 1));
      tail.rotation.y = Math.sin(time * 7) * 0.4;
    };
  },
};
