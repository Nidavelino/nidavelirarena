import * as THREE from "three";
import { box, canvasTexture, plastic, type LookDef } from "../rig";
import { blade } from "./helpers";

const SKIN = 0xb97a58, RED = 0xa80f1c, PANTS = 0x1b1719;
const skinCss = "#b97a58", redCss = "#8f1220", cream = "#d9c4bc";

function palm(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.strokeStyle = redCss;
  ctx.lineCap = "round";
  ctx.lineWidth = r * 0.16;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + r * 0.15, y + r * 1.2);
  for (const a of [-3.1, -2.4, -1.8, -1.2, -0.6, 0]) {
    const cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo((x + cx) / 2, cy - r * 0.35, cx, cy + r * 0.25);
  }
  ctx.stroke();
}

function fabric(ctx: CanvasRenderingContext2D, s: number) {
  ctx.fillStyle = cream;
  ctx.fillRect(0, 0, s, s);
  for (const [x, y] of [[0.18, 0.2], [0.72, 0.12], [0.45, 0.48], [0.14, 0.72], [0.82, 0.62], [0.55, 0.86]] as const)
    palm(ctx, s * x, s * y, s * 0.15);
}

export const zahirTropicalLook: LookDef = {
  frame: "strong",
  scale: 0.92,
  skin: SKIN,
  torso: 0xd9c4bc,
  arms: SKIN,
  legs: PANTS,
  face(ctx, s) {
    ctx.fillStyle = skinCss;
    ctx.fillRect(0, 0, s, s);
    const rect = (c: string, x: number, y: number, w: number, h: number) => {
      ctx.fillStyle = c;
      ctx.fillRect(s * x, s * y, s * w, s * h);
    };
    rect("#5c0a12", 0.13, 0.31, 0.27, 0.04);
    rect("#5c0a12", 0.6, 0.31, 0.27, 0.04);
    rect("#0b0b10", 0.1, 0.39, 0.34, 0.14);
    rect("#0b0b10", 0.56, 0.39, 0.34, 0.14);
    rect("#0b0b10", 0.02, 0.41, 0.96, 0.04);
    rect("#4b5063", 0.15, 0.41, 0.15, 0.03);
    rect("#8a5238", 0.48, 0.52, 0.05, 0.12);
    rect(redCss, 0.33, 0.68, 0.34, 0.035);
    rect("#3d1512", 0.38, 0.75, 0.25, 0.035);
    rect(redCss, 0.08, 0.56, 0.07, 0.32);
    rect(redCss, 0.85, 0.56, 0.07, 0.32);
    rect(redCss, 0.14, 0.84, 0.72, 0.09);
    rect(redCss, 0.37, 0.8, 0.26, 0.2);
    rect(redCss, 0, 0, 1, 0.14);
  },
  chest(ctx, s) {
    fabric(ctx, s);
    ctx.fillStyle = skinCss;
    ctx.beginPath();
    ctx.moveTo(s * 0.24, 0);
    ctx.lineTo(s * 0.76, 0);
    ctx.lineTo(s * 0.66, s);
    ctx.lineTo(s * 0.34, s);
    ctx.fill();
    ctx.strokeStyle = "#8a5238";
    ctx.lineWidth = s * 0.018;
    ctx.beginPath();
    ctx.moveTo(s * 0.5, s * 0.45);
    ctx.lineTo(s * 0.5, s);
    for (const y of [0.62, 0.74, 0.86]) {
      ctx.moveTo(s * 0.39, s * y);
      ctx.lineTo(s * 0.61, s * y);
    }
    ctx.stroke();
    ctx.strokeStyle = "#a8342f";
    ctx.lineWidth = s * 0.055;
    ctx.beginPath();
    ctx.moveTo(s * 0.3, s * 0.08);
    ctx.lineTo(s * 0.68, s * 0.55);
    ctx.moveTo(s * 0.7, s * 0.08);
    ctx.lineTo(s * 0.32, s * 0.55);
    ctx.stroke();
  },
  sleeve(ctx, s) {
    fabric(ctx, s);
    ctx.fillStyle = skinCss;
    ctx.fillRect(0, s * 0.5, s, s * 0.5);
  },
  build(rig) {
    const hair = plastic(RED), hairDark = plastic(0x7c0a14);
    const pants = plastic(PANTS), sandal = plastic(0x0d0b0c), cord = plastic(0xcbbab0);
    const shirt = new THREE.MeshStandardMaterial({ map: canvasTexture(128, fabric), roughness: 0.8 });

    const locks = new THREE.Group();
    rig.head.add(locks);
    locks.add(box(0.72, 0.18, 0.72, hair, 0, 0.66, -0.03), box(0.72, 0.56, 0.2, hairDark, 0, 0.34, -0.33),
      box(0.34, 0.3, 0.3, hair, 0, 0.74, -0.38));
    const tuft = (x: number, y: number, z: number, rx: number, rz: number, h = 0.34, r = 0.1) => {
      const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 4), hair);
      c.position.set(x, y, z);
      c.rotation.set(rx, 0, rz);
      locks.add(c);
    };
    for (const side of [-1, 1]) {
      locks.add(box(0.12, 0.54, 0.4, hair, side * 0.35, 0.32, -0.12));
      tuft(side * 0.37, 0.28, 0.24, 0.1, side * 2.9, 0.54, 0.075);
      tuft(side * 0.2, 0.66, 0.31, 0.5, -side * 2.1, 0.4, 0.09);
      tuft(side * 0.4, 0.05, -0.2, 0, -side * 2.6, 0.42);
      tuft(side * 0.4, 0.66, -0.1, -0.2, -side * 1.1);
      tuft(side * 0.18, 0.93, -0.42, -0.5, -side * 0.7);
    }
    tuft(0, 0.98, -0.34, -0.2, 0);
    tuft(0, 0.8, -0.62, -1.7, 0, 0.4, 0.13);

    rig.head.add(box(0.05, 0.05, 0.3, plastic(0xf4efe6), 0.12, 0.15, 0.46),
      box(0.056, 0.056, 0.05, plastic(0xff6a20, { emissive: 0xff5a16, emissiveIntensity: 1.5 }), 0.12, 0.15, 0.62));
    const smoke = plastic(0xd8d8de, { transparent: true, opacity: 0.25, depthWrite: false });
    const puffs = [0, 1, 2].map(() => {
      const p = box(0.1, 0.1, 0.1, smoke);
      rig.head.add(p);
      return p;
    });

    rig.body.add(box(0.94, 0.9, 0.05, shirt, 0, 1.6, -0.29));
    for (const side of [-1, 1]) {
      const flap = box(0.24, 0.42, 0.07, shirt, side * 0.4, 1.02, 0.28);
      flap.rotation.z = side * 0.07;
      rig.body.add(flap);
    }

    rig.body.add(box(0.98, 0.18, 0.6, pants, 0, 1.08, 0), box(0.04, 0.34, 0.03, cord, -0.06, 0.93, 0.32),
      box(0.04, 0.26, 0.03, cord, 0.06, 0.97, 0.32));
    for (const leg of [rig.legL, rig.legR])
      leg.add(box(0.54, 0.62, 0.58, pants, 0, -0.4, 0), box(0.4, 0.16, 0.42, pants, 0, -0.78, 0),
        box(0.36, 0.12, 0.46, plastic(SKIN), 0, -0.93, 0.05), box(0.44, 0.06, 0.56, sandal, 0, -1.02, 0.05),
        box(0.38, 0.03, 0.06, sandal, 0, -0.86, 0.14));

    rig.handL.add(blade(0xe2e8f0, 0.75, 0.16));
    rig.handR.add(blade(0xe2e8f0, 0.75, 0.16));

    const board = new THREE.Group();
    const wood = plastic(0xd9c4bc);
    board.add(box(0.8, 0.12, 2.3, wood), box(0.14, 0.14, 2.4, plastic(0x8f1220), 0, 0.03, 0));
    const tip = box(0.55, 0.12, 0.4, wood, 0, 0.08, 1.3);
    tip.rotation.x = -0.3;
    board.add(tip);
    board.position.y = 0.08;
    rig.root.add(board);

    return (f, time) => {
      board.visible = f.anim.name === "surf";
      locks.rotation.z = Math.sin(time * 3) * 0.02;
      puffs.forEach((p, i) => {
        const t = (time * 0.5 + i / 3) % 1;
        p.position.set(0.12 + Math.sin(t * 5 + i) * 0.1, 0.18 + t * 0.75, 0.64);
        p.scale.setScalar(0.4 + t * 1.3);
      });
    };
  },
};
