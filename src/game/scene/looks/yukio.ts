import * as THREE from "three";
import { box, plastic, type LookDef } from "../rig";
import { belt, eyes, glow, hair, ward } from "./helpers";

const SKIN = 0xf4e6dc;
const BLUE = 0x38bdf8;

function stripes(ctx: CanvasRenderingContext2D, s: number, from: number): void {
  ctx.strokeStyle = "#38bdf8";
  ctx.lineCap = "round";
  ctx.lineWidth = s * 0.045;
  for (let i = 0; i < 5; i++) {
    const y = s * (from + i * 0.11);
    ctx.beginPath();
    ctx.moveTo(0, y + s * 0.06);
    ctx.quadraticCurveTo(s * 0.5, y - s * 0.08, s, y + s * 0.06);
    ctx.stroke();
  }
}

/** Yukio: bare chest, glowing stripes of blue fire, small blue horns, loose white trousers, bare feet. */
export const yukioLook: LookDef = {
  frame: "balanced",
  scale: 0.95,
  skin: SKIN,
  torso: SKIN,
  arms: SKIN,
  legs: 0xf1f5f9,
  face(ctx, s) {
    eyes(ctx, s, "#38bdf8");
    ctx.fillStyle = "#cbd5e1";
    for (const x of [0.17, 0.63]) ctx.fillRect(s * x, s * 0.35, s * 0.2, s * 0.03);
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(s * 0.47, s * 0.1, s * 0.06, s * 0.16);
  },
  chest(ctx, s) {
    // Flame stripes that climb from the waist to the collarbones.
    ctx.strokeStyle = "#38bdf8";
    ctx.lineCap = "round";
    ctx.lineWidth = s * 0.04;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = s * (0.5 + side * (0.12 + i * 0.09));
        ctx.beginPath();
        ctx.moveTo(x, s * 0.95);
        ctx.bezierCurveTo(x + side * s * 0.1, s * 0.7, x - side * s * 0.08, s * 0.45, x + side * s * 0.05, s * (0.12 + i * 0.07));
        ctx.stroke();
      }
    }
    ctx.strokeStyle = "#d9c4b6";
    ctx.lineWidth = s * 0.015;
    ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.3); ctx.lineTo(s * 0.5, s * 0.9); ctx.stroke();
  },
  sleeve(ctx, s) {
    stripes(ctx, s, 0.5);
  },
  build(rig) {
    hair(rig, 0xe5e7eb, 0.45);
    belt(rig, 0x1e3a8a);
    const white = plastic(0xf1f5f9);
    const skin = plastic(SKIN);
    const fire = glow(BLUE);
    // Loose trousers, gathered at the ankle; bare feet below.
    for (const leg of [rig.legL, rig.legR]) {
      leg.add(box(0.5, 0.78, 0.5, white, 0, -0.5, 0), box(0.34, 0.12, 0.36, white, 0, -0.93, 0), box(0.28, 0.12, 0.44, skin, 0, -1.07, 0.07));
    }
    // A sash that hangs at the hip.
    const sash = box(0.16, 0.6, 0.06, plastic(0x1e3a8a), -0.3, 0.86, 0.26);
    rig.body.add(sash);
    // Small blue horns.
    for (const side of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.26, 5), fire);
      horn.position.set(side * 0.19, 0.74, 0.12);
      horn.rotation.set(0.3, 0, -side * 0.3);
      rig.head.add(horn);
    }
    // The tattoos glow: bands on the forearms, lines on the back, flames in the palms.
    for (const arm of [rig.armL, rig.armR]) for (const y of [-0.58, -0.72, -0.86]) arm.add(box(0.31, 0.035, 0.31, fire, 0, y, 0));
    for (const x of [-0.24, -0.08, 0.08, 0.24]) rig.body.add(box(0.045, 0.8 - Math.abs(x) * 1.2, 0.02, fire, x, 1.7, -0.235));
    const flames: THREE.Mesh[] = [];
    for (const hand of [rig.handL, rig.handR]) {
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.38, 5), fire);
      flame.position.set(0, -0.22, 0.04);
      flame.rotation.x = Math.PI;
      hand.add(flame);
      flames.push(flame);
    }
    // The flying board of blue fire.
    const board = new THREE.Group();
    board.add(box(0.75, 0.08, 2.1, plastic(0x0f172a)), box(0.6, 0.05, 1.9, fire, 0, -0.06, 0), box(0.3, 0.3, 0.5, fire, 0, -0.1, -1.15));
    board.visible = false;
    rig.root.add(board);
    ward(rig, "pane", BLUE, 0x0ea5e9);

    const torsoMats = (Array.isArray(rig.torso.material) ? rig.torso.material : [rig.torso.material]) as THREE.MeshToonMaterial[];
    const headMesh = rig.head.children[0] as THREE.Mesh;
    const headMats = (Array.isArray(headMesh.material) ? headMesh.material : [headMesh.material]) as THREE.MeshToonMaterial[];
    const bodyMats = [...new Set([...rig.skinMats, ...torsoMats, ...headMats, skin])];
    const base = bodyMats.map((m) => m.color.clone());
    const black = new THREE.Color(0x121216);
    let dark = 0;
    return (f, time, dt) => {
      const excalibur = f.statuses.some((s) => s.kind === "excalibur");
      const weak = f.statuses.some((s) => s.kind === "exausto");
      dark += ((excalibur ? 1 : 0) - dark) * (1 - Math.exp(-8 * dt));
      // Excalibur: the body turns black and only the tattoos shine.
      bodyMats.forEach((m, i) => {
        const b = base[i];
        if (b) m.color.copy(b).lerp(black, dark);
      });
      fire.emissiveIntensity = (weak ? 0.35 : 1.5 + dark * 2.6) + Math.sin(time * 7) * 0.25;
      const fly = f.statuses.some((s) => s.kind === "prancha");
      board.visible = fly;
      board.position.y = -0.12 + Math.sin(time * 6) * 0.04;
      board.rotation.z = Math.sin(time * 3) * 0.08;
      sash.rotation.x = -Math.min(0.6, f.speedNow * 0.05);
      for (const fl of flames) fl.scale.set(1, 0.8 + Math.sin(time * 16 + fl.id) * 0.25 + dark * 0.6, 1);
    };
  },
};
