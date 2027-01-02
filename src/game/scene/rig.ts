import * as THREE from "three";
import { createClaireProps } from "./claireProps";
import { hex } from "../colors";
import type { Fighter } from "../sim/types";
import type { SkinPalette } from "../tavernCatalog";

/** Draws on a canvas and returns it as a color texture. */
export function canvasTexture(
  size: number,
  draw: (ctx: CanvasRenderingContext2D, s: number) => void,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) draw(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export { hex };

let ramp: THREE.DataTexture | null = null;
/** Three hard bands of light: shadow, mid, lit. Shared by every toon material. */
function toonRamp(): THREE.DataTexture {
  if (!ramp) {
    ramp = new THREE.DataTexture(new Uint8Array([92, 186, 255]), 3, 1, THREE.RedFormat);
    ramp.minFilter = THREE.NearestFilter;
    ramp.magFilter = THREE.NearestFilter;
    ramp.needsUpdate = true;
  }
  return ramp;
}

/** The cel-shaded surface every character and arena block uses. */
export function plastic(color: number, extra: THREE.MeshStandardMaterialParameters = {}): THREE.MeshToonMaterial {
  const { roughness: _r, metalness, flatShading: _f, ...rest } = extra;
  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: toonRamp(),
    ...(rest as THREE.MeshToonMaterialParameters),
  });
  // Metal reads as a brighter, cooler tint; toon light has no reflections.
  if (metalness !== undefined && metalness >= 0.5 && !rest.map) mat.color.lerp(new THREE.Color(0xdfe9ff), 0.18);
  return mat;
}

export function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material | THREE.Material[],
  x = 0,
  y = 0,
  z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function limb(
  top: number,
  bottom: number,
  h: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, h, 8), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

export interface LookDef {
  /** Overall height multiplier. */
  scale: number;
  skin: number;
  frame?: "slender" | "strong" | "balanced";
  torso: number;
  arms: number;
  legs: number;
  /** Paints the face on the front of the head (background already skin). */
  face: (ctx: CanvasRenderingContext2D, s: number) => void;
  /** Paints the front of the torso (background already torso color). */
  chest?: (ctx: CanvasRenderingContext2D, s: number) => void;
  /** Paints every side of the arms (background already arm color). */
  sleeve?: (ctx: CanvasRenderingContext2D, s: number) => void;
  /** Adds hair, clothes and weapons to the rig. May return a per-frame update. */
  build: (rig: Rig) => ((f: Fighter, time: number, dt: number) => void) | void;
}

interface Stance {
  ax?: number;
  az?: number;
  bx?: number;
  bz?: number;
  lx?: number;
  rx?: number;
  lean?: number;
  twist?: number;
  headX?: number;
  spread?: number;
}
/** Signature pose of each fighter on the versus screen. */
const VERSUS_POSE: Record<string, Stance> = {
  // Torso turned a little to her left, looking up from under the brow, left arm raised ahead, the flask low in the right hand.
  claire: { ax: -1.5, az: 0.12, bx: -0.25, bz: -0.18, headX: 0.22, twist: 0.25 },
  guts: { bx: -2.4, bz: -0.4, ax: -0.3, az: 0.55, lean: -0.1, twist: 0.3 },
  // Turned hard to her left, chin up, sword arm straight ahead, the other arm open to the side.
  wanheada: { bx: -1.5, bz: 0.05, ax: -0.2, az: 1.25, lean: -0.06, twist: 0.7, headX: -0.2 },
  // At the ready: both hands on the rifle, its barrel pointing down and ahead.
  severino: { bx: -0.75, bz: 0.3, ax: -0.95, az: -0.5, headX: 0.08, lean: 0.14, twist: -0.2 },
  zahir: { ax: -2.5, az: 0.6, bx: 0, bz: -0.3, twist: -0.2, lean: -0.1 },
  darkkano: { bx: -0.9, bz: 0.5, ax: -0.4, az: 0.2, lean: 0.3, twist: 0.5, lx: 0.35, rx: -0.35, headX: 0.15 },
  // Firm base, legs apart, both arms ahead and open in a symmetric guard.
  john: { ax: -1.3, bx: -1.3, az: 0.55, bz: -0.55, spread: 0.3 },
  ember: { bx: -2.9, bz: -0.2, ax: -0.8, az: 0.3, lean: -0.15, headX: -0.2 },
  bruce: { ax: -1.2, az: -0.7, bx: -1.2, bz: 0.7, headX: -0.05 },
  draella: { ax: -1.5, az: -0.1, bx: -1.4, bz: 0.9, twist: 0.6 },
  kahel: { bx: -0.5, bz: -0.15, ax: -0.25, az: 0.25, twist: -0.15, headX: -0.08 },
  kryde: { bx: -1.3, bz: 0.2, ax: -0.2, az: 0.25, twist: 0.4, headX: 0.12 },
  // Leaning back in a laugh, greatsword arm high, the other open.
  brunj: { bx: -2.7, bz: -0.3, ax: -0.3, az: 1.0, lean: -0.25, twist: 0.3, headX: -0.3, spread: 0.15 },
  // Draella's mirror: turned the other way, bow held out, chin slightly up.
  misty: { ax: -1.5, az: -0.1, bx: -1.3, bz: 0.8, twist: -0.6, headX: -0.15 },
  // Arms wide like a cross, head high, leaning back a little.
  lucifer: { ax: 0.15, az: 0.18, bx: 0.15, bz: -0.18, headX: -0.22, lean: -0.06 },

  glando: { bx: -0.45, bz: -0.3, ax: -0.8, az: 0.35, twist: 0.2, headX: 0.06 },
  // Half sideways, one hand out with blue fire, the other near the chest, chin up.
  yukio: { ax: -1.5, az: 0.1, bx: -1.0, bz: 0.65, twist: 0.5, headX: -0.2 },
  // Upright: the black sword low on one side, the white one raised on the other.
  valefor: { bx: -0.2, bz: -0.5, ax: -2.4, az: 0.5, headX: -0.05 },
  // Feral: bent far forward, both serrated swords open to the sides.
  inosuke: { ax: -0.5, az: 1.1, bx: -0.5, bz: -1.1, lean: 0.45, headX: -0.3, lx: 0.3, rx: -0.3, spread: 0.2 },
};

const ease = (p: number) => 1 - (1 - p) * (1 - p);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * A cel-shaded figure: head, torso, two arms, two legs, each on a
 * pivot. Faces +Z; its right hand is on -X. Looks attach parts to the pivots.
 */
export class Rig {
  root = new THREE.Group();
  body = new THREE.Group();
  torso: THREE.Mesh;
  head = new THREE.Group();
  armL = new THREE.Group();
  armR = new THREE.Group();
  legL = new THREE.Group();
  legR = new THREE.Group();
  handL = new THREE.Group();
  handR = new THREE.Group();
  ring: THREE.Mesh;
  skinMats: THREE.MeshToonMaterial[] = [];
  flashMats: THREE.MeshToonMaterial[] = [];
  baseScale: number;
  /** Extra size multiplier a look may drive (a transformation). */
  grow = 1;
  details: ((f: Fighter, time: number, dt: number) => void)[] = [];
  private phase = 0;
  private spin = 0;
  private koT = 0;
  get showingDefeat(): boolean { return this.koT < 1; }
  private iceShell?: THREE.Mesh;
  private claireProps?: ReturnType<typeof createClaireProps>;
  private idleTime = 0;
  showingFlask = false;
  private flashing = false;
  private onUpdate: ((f: Fighter, time: number, dt: number) => void) | void;
  private flip = 0;
  private hidden = false;
  private pose = { ax: 0, az: 0, bx: 0, bz: 0, lx: 0, rx: 0, lean: 0, twist: 0, lift: 0, headX: 0, spread: 0 };

  constructor(look: LookDef, palette?: SkinPalette) {
    this.baseScale = look.scale;
    const skinColor = palette?.skin ?? look.skin;
    const torsoColor = palette?.torso ?? look.torso;
    const armColor = palette?.arms ?? look.arms;
    const legColor = palette?.legs ?? look.legs;
    const skin = plastic(skinColor);
    this.skinMats.push(skin);

    const faceTex = canvasTexture(256, (ctx, s) => {
      ctx.fillStyle = hex(skinColor);
      ctx.fillRect(0, 0, s, s);
      look.face(ctx, s);
    });
    const faceMat = plastic(0xffffff, { map: faceTex });
    const headMesh = box(0.5, 0.58, 0.48, [skin, skin, skin, skin, faceMat, skin], 0, 0.31, 0);
    this.head.position.set(0, 2.32, 0);
    this.head.add(headMesh);

    const torsoMat = plastic(torsoColor);
    let chestMat: THREE.MeshToonMaterial = torsoMat;
    if (look.chest) {
      const paint = look.chest;
      chestMat = plastic(0xffffff, {
        map: canvasTexture(256, (ctx, s) => {
          ctx.fillStyle = hex(torsoColor);
          ctx.fillRect(0, 0, s, s);
          paint(ctx, s);
        }),
      });
    }
    const width = look.frame === "strong" ? 1.04 : look.frame === "slender" ? 0.74 : 0.88;
    this.torso = box(width, 1.12, 0.44, [torsoMat, torsoMat, torsoMat, torsoMat, chestMat, torsoMat], 0, 1.66, 0);
    const verts = this.torso.geometry.getAttribute("position");
    for (let i = 0; i < verts.count; i++) {
      if (verts.getY(i) < 0) verts.setX(i, verts.getX(i) * 0.72);
    }
    this.torso.geometry.computeVertexNormals();
    this.body.add(limb(0.21, 0.24, 0.14, skin, 0, 2.28, 0));

    let armMat = plastic(armColor);
    if (look.sleeve) {
      const paint = look.sleeve;
      armMat = plastic(0xffffff, {
        map: canvasTexture(256, (ctx, s) => {
          ctx.fillStyle = hex(armColor);
          ctx.fillRect(0, 0, s, s);
          paint(ctx, s);
        }),
      });
    }
    if (armColor === skinColor) this.skinMats.push(armMat);
    const legMat = plastic(legColor);

    this.armR.position.set(-width * 0.65, 2.15, 0);
    this.armR.add(limb(0.2, 0.16, 0.55, armMat, 0, -0.27, 0), limb(0.16, 0.11, 0.51, armMat, 0, -0.77, 0));
    this.handR.position.set(0, -0.95, 0);
    this.armR.add(this.handR);

    this.armL.position.set(width * 0.65, 2.15, 0);
    this.armL.add(limb(0.2, 0.16, 0.55, armMat, 0, -0.27, 0), limb(0.16, 0.11, 0.51, armMat, 0, -0.77, 0));
    this.handL.position.set(0, -0.95, 0);
    this.armL.add(this.handL);

    this.legR.position.set(-0.22, 1.12, 0);
    this.legR.add(limb(0.22, 0.14, 1.12, legMat, 0, -0.56, 0));
    this.legL.position.set(0.22, 1.12, 0);
    this.legL.add(limb(0.22, 0.14, 1.12, legMat, 0, -0.56, 0));

    for (const hand of [this.handL, this.handR]) hand.add(box(0.22, 0.23, 0.18, skin, 0, -0.06, 0));
    this.body.add(this.torso, this.head, this.armL, this.armR, this.legL, this.legR);
    this.root.add(this.body);

    this.ring = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.05, 32),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.85,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.07;
    this.ring.visible = false;
    this.root.add(this.ring);

    this.flashMats.push(skin, faceMat, torsoMat, chestMat, armMat, legMat);
    // Only the six body blocks cast shadows; hair, armor and weapons would
    // double the draw calls of the shadow pass for no visible gain.
    const core = new Set<THREE.Object3D>();
    this.body.traverse((o) => core.add(o));
    this.onUpdate = look.build(this);
    this.body.traverse((o) => {
      if (!core.has(o)) o.castShadow = false;
    });
    this.root.scale.setScalar(this.baseScale);
  }

  update(f: Fighter, time: number, dt: number): void {
    const root = this.root;
    root.position.set(f.x, f.y, f.z);
    root.rotation.y = f.yaw;
    // Knocked out: fall on the back. Disintegrated: crumble to nothing.
    this.koT = f.dead ? Math.min(1, this.koT + dt * 2.6) : 0;
    const gone = f.dead && f.vars["disintegrate"] === 1 ? this.koT : 0;
    root.scale.setScalar(this.baseScale * this.grow * Math.max(0.001, 1 - gone));

    const p = this.pose;
    const moving = clamp01(f.speedNow / 6);
    this.phase += dt * (4 + f.speedNow * 1.25);
    const swing = Math.sin(this.phase) * moving * 0.95;
    const breathe = Math.sin(time * 2.2 + f.id) * 0.04;

    // Target pose: walk cycle first, then the action on top.
    let ax = -swing * 0.7 + breathe; // left arm
    let bx = swing * 0.7 - breathe; // right arm
    let az = 0.06;
    let bz = -0.06;
    let lx = swing;
    let rx = -swing;
    let lean = moving * 0.12;
    let twist = 0;
    let lift = Math.abs(Math.sin(this.phase)) * moving * 0.06;
    let headX = 0;
    let spin = 0;
    let flip = 0;
    let spread = 0;

    // Each fighter carries their silhouette even between attacks.
    switch (f.def.id) {
      case "claire":
        bx -= 0.35;
        az = 0.18;
        headX = 0.1;
        break;
      case "guts":
        // Both arms stay forward and angle inward to support the greatsword grip.
        ax = -1.18 + swing * 0.08;
        bx = -1.22 + swing * 0.08;
        az = -0.34;
        bz = 0.34;
        lean += 0.06;
        break;
      case "wanheada":
        bx = -1.1 + swing * 0.2;
        az = 0.4;
        twist = -0.2;
        break;
      case "severino":
        ax = -0.55;
        az = 0.3;
        headX = -0.1;
        break;
      case "zahir":
        az = 0.45;
        bz = -0.45;
        twist = Math.sin(time * 1.5) * 0.12;
        break;
      case "darkkano":
        bx = -0.65;
        lean += 0.12;
        break;
      case "john":
        ax = -0.5;
        bx = -0.5;
        az = 0.25;
        bz = -0.25;
        break;
      case "ember":
        ax = -0.9;
        bx = -0.9;
        lean += 0.08;
        break;
      case "bruce":
        bx = -0.6;
        ax = -0.6;
        headX = -0.05;
        break;
      case "draella":
        ax = -0.7;
        az = -0.2;
        twist = 0.15;
        break;
      case "kryde":
        bx = -0.5;
        az = 0.15;
        headX = 0.08;
        break;
      case "brunj":
        bx = -0.9 + swing * 0.25;
        bz = -0.35;
        lean += 0.08;
        break;
      case "misty":
        ax = -0.7;
        az = -0.2;
        twist = -0.15;
        break;
      case "lucifer":
        az = 0.3;
        bz = -0.3;
        headX = -0.12;
        lean -= 0.05;
        break;
      case "yukio":
        ax = -0.75;
        az = 0.2;
        bx = -0.55;
        bz = 0.3;
        break;
      case "valefor":
        az = 0.35;
        bz = -0.35;
        bx = -0.35;
        ax = -0.35;
        break;
      case "inosuke":
        az = 0.7;
        bz = -0.7;
        lean += 0.28;
        headX = -0.2;
        break;
    }

    if (!f.grounded) {
      lx = 0.35;
      rx = -0.5;
      ax = -0.6;
      bx = -0.6;
      az = 0.5;
      bz = -0.5;
    }

    const a = f.anim;
    const t = clamp01(a.t / a.dur);
    switch (a.name) {
      case "slash":
        bx = lerp(-2.8, 0.55, ease(clamp01(t * 1.7)));
        twist = lerp(0.45, -0.45, clamp01(t * 1.7));
        lean = 0.18;
        break;
      case "whip":
      case "slash2":
        bx = -1.35;
        bz = lerp(-1.3, 0.9, ease(clamp01(t * 1.6)));
        twist = lerp(0.9, -0.9, ease(clamp01(t * 1.6)));
        lean = 0.2;
        break;
      case "heavy":
        if (t < 0.55) {
          const w = ease(t / 0.55);
          bx = lerp(0, -3.0, w);
          ax = lerp(0, -2.6, w);
          az = -0.35;
          lean = -0.3 * w;
        } else {
          const w = ease(clamp01((t - 0.55) / 0.2));
          bx = lerp(-3.0, 0.7, w);
          ax = lerp(-2.6, 0.4, w);
          az = -0.35;
          lean = lerp(-0.3, 0.5, w);
        }
        break;
      case "bite":
        bx = lerp(-0.2, -1.15, ease(clamp01(t * 1.35)));
        ax = lerp(0.1, -0.45, ease(t));
        lean = 0.28;
        headX = lerp(0, 0.22, ease(t));
        break;
      case "claw":
        bx = lerp(-2.4, 0.85, ease(clamp01(t * 1.5)));
        bz = lerp(-0.55, 0.75, ease(clamp01(t * 1.5)));
        twist = lerp(0.7, -0.65, ease(t));
        lean = 0.22;
        break;
      case "spin":
        spin = ease(t) * Math.PI * 4;
        bx = -0.45;
        bz = -1.2;
        ax = -0.3;
        az = 1.2;
        lean = 0.1;
        break;
      case "thrust": {
        // Three quick lunges of the sword arm.
        const jab = Math.abs(Math.sin(t * Math.PI * 3));
        bx = -1.5;
        bz = 0.1;
        ax = 0.5;
        az = 0.5;
        twist = -0.5 + jab * 0.35;
        lean = 0.1 + jab * 0.3;
        lx = 0.5;
        rx = -0.4;
        break;
      }
      case "hairdash":
      case "dash":
        lean = 0.6;
        bx = -1.25;
        ax = 0.7;
        lx = 0.7;
        rx = -0.5;
        break;
      case "cast":
        ax = -2.7;
        az = 0.25;
        lean = -0.12;
        headX = -0.2;
        break;
      case "throw":
        bx = lerp(-2.9, -0.5, ease(clamp01(t * 1.8)));
        twist = lerp(0.5, -0.4, clamp01(t * 1.8));
        break;
      case "inject":
        bx = -1.15;
        bz = 0.95;
        ax = -0.9;
        az = -0.2;
        headX = 0.25;
        break;
      case "shoot":
        // Shared two-handed firearm stance: trigger hand, forward support hand, squared shoulders.
        ax = -1.42;
        bx = -1.58;
        az = -0.34;
        bz = 0.22;
        lean = 0.08;
        headX = -0.08;
        break;
      case "surf":
        twist = 1.25;
        az = 1.1;
        bz = -1.1;
        ax = 0;
        bx = 0;
        lx = 0.35;
        rx = -0.35;
        lean = 0.1;
        break;
      case "guard":
        // Forearms crossed in front of the chest, weight low.
        ax = -1.35;
        bx = -1.35;
        az = -0.75;
        bz = 0.75;
        lean = 0.14;
        headX = 0.12;
        spread = 0.16;
        break;
      case "roll":
        // Tucked in, one full turn over the shoulder.
        flip = ease(t) * Math.PI * 2;
        ax = -1.6;
        bx = -1.6;
        az = -0.4;
        bz = 0.4;
        lx = -1.3;
        rx = -1.3;
        headX = 0.5;
        break;
      case "hop":
        ax = -0.9;
        bx = -0.9;
        az = 0.9;
        bz = -0.9;
        lx = -0.9;
        rx = 0.5;
        lean = -0.2;
        break;
      case "ult":
        ax = -2.8;
        bx = -2.8;
        az = 0.55;
        bz = -0.55;
        lean = -0.3;
        headX = -0.35;
        lift = 0.25 * Math.sin(t * Math.PI);
        break;
      default:
        break;
    }

    if (f.def.id === "guts" && !f.dead) {
      const arc = Math.sin(t*Math.PI);
      switch (a.name) {
        case "idle":
          spread=.21; twist=.14; lean=.055+moving*.17; headX=-.075;
          break;
        case "slash": case "slash2": {
          const direction=a.name==="slash"?1:-1;
          twist=direction*(ease(clamp01((a.t-.085)/.33))-.5);
          lean=.21*arc; spread=.32; rx=-.35*arc; lx=.21*arc;
          break;
        }
        case "heavy": {
          const contact=Math.abs(a.dur-.75)<.001 ? .42 : .25;
          const strike=ease(clamp01((a.t-contact+.13)/.22));
          lean=-.19+.53*strike; twist=.24-.44*strike;
          headX=.1-.31*strike; spread=.38; rx=-.31*strike;
          break;
        }
        case "spin":
          // Two passes through forward at the simulation's .14 and .44 s hits.
          spin=Math.PI*2*(a.t<.14 ? -.13*Math.sin(Math.PI*a.t/.14)
            : a.t<.44 ? (a.t-.14)/.30 : 1+ease(clamp01((a.t-.44)/.26)));
          spread=.31; lean=.105; lift=.09*Math.sin(t*Math.PI);
          break;
        case "dash":
          lean=.46; headX=-.38; lx=-.82; rx=.62; twist=.09;
          break;
        case "cast":
          lean=-.17*arc; spread=.32; headX=-.39*arc;
          break;
        case "ult":
          lean=-.18+.36*ease(clamp01((a.t-.4)/.2));
          headX=-lean; spread=.37; twist=.2-.32*t;
          break;
      }
    }
    if (f.def.id === "glando") {
      const strike = ease(clamp01((t-.12)/.28));
      const arc = Math.sin(Math.PI*t);
      switch (a.name) {
        case "idle":
          bx = -.48 + swing*.32; bz = -.38; ax = -.87 + breathe; az = .42;
          twist = .18; headX = -.075; spread = .12;
          break;
        case "slash": case "slash2": {
          const sign = a.name==="slash" ? 1 : -1;
          twist = sign*(.67-1.36*strike);
          bx = -1.31 - sign*(.53-strike); bz = sign*(-1.18+strike*1.97);
          ax = .53*arc; lean = .23*arc; spread = .24;
          break;
        }
        case "heavy": {
          // The fourth basic lands earlier than the charged freezing cut.
          const swingAt = a.dur>1 ? .75 : .15;
          const cut = ease(clamp01((a.t-swingAt+.105)/.21));
          bx = -2.69+cut*2.51; bz = -.87+cut*1.42;
          ax = -1.47+cut*1.91; az = .28;
          twist = .74-cut*1.48; lean = -.21+cut*.57; spread = .32;
          break;
        }
        case "throw":
          ax = -2.42+strike*1.07; az = .98-strike*1.27; bx = .42;
          twist = -.56+strike*.94; lean = .24*arc;
          break;
        case "dash":
          lean = .66; headX = -.43; bx = -1.92; bz = -.55;
          ax = .83; az = .47; lx = .77; rx = -.81;
          break;
        case "cast":
          ax = -2.9+ease(t)*2.25; az = .44; bx = -.43;
          lean = -.16+.51*ease(t); spread = .31;
          break;
        case "ult": {
          const slam = ease(clamp01((a.t-.36)/.23));
          ax = bx = -2.77 + 2.18*slam; az = .74; bz = -.74;
          lean = -.29+.71*slam; headX = -.19+.38*slam;
          spread = .35; lift = .21*Math.sin(Math.PI*clamp01(a.t/.5));
          break;
        }
      }
    }
    const winner = f.hp > 0 && !f.summon && f.vars["victory"] === 1;
    if (f.def.id === "claire") {
      const wolf = f.statuses.some(s => s.kind === "wolf");
      const child = f.statuses.some(s => s.kind === "child");
      const idle = a.name === "idle" && !wolf && !child && !winner && !f.dead &&
        !moving && f.vars["versus"] !== 1 && f.vars["entry"] !== 1 && !f.statuses.some(s => s.stun);
      this.idleTime = idle ? this.idleTime + dt : 0;
      const beat = this.idleTime % 10;
      const weak = f.hp < f.maxHp * 0.25;
      const mix = !weak && beat > 6 && beat < 8;
      const startle = mix ? Math.sin(Math.PI * clamp01((beat - 7.4) / 0.6)) : 0;
      this.showingFlask = winner || (!weak && ((beat > 1 && beat < 4) || mix));
      const stroke = ease(clamp01((t - 0.08) / 0.29));
      const reach = Math.sin(Math.PI * clamp01(t / 0.7));
      const recover = 1 - ease(clamp01((t - 0.43) / 0.57));
      switch (a.name) {
        case "idle":
          if (wolf) {
            lean = 0.38; headX = -0.24; ax -= 0.65; bx -= 0.4; az = 0.52; bz = -0.52;
          } else if (child) {
            twist = Math.sin(time * 6) * 0.2; lean = 0.22; az = 0.7; bz = -0.7;
          } else if (weak) {
            lean = 0.24 + Math.sin(time * 7) * 0.045; ax = -0.48; az = -0.58; headX = 0.16;
          } else if (moving) {
            bx = 0.72 + swing * 0.22; lean = 0.24; headX = -0.12;
          }
          break;
        case "scalpel0": case "chimera0":
          bx = -1.55 * recover; bz = (-1.15 + 1.92 * stroke) * recover;
          twist = (0.62 - 1.23 * stroke) * recover; lean = reach * 0.22; break;
        case "scalpel1":
          bx = (-0.6 - stroke * 1.85) * recover; bz = (0.7 - stroke * 1.6) * recover;
          twist = (-0.58 + stroke * 1.15) * recover; break;
        case "chimera1":
          ax = -1.55 * recover; az = (1.15 - 1.92 * stroke) * recover;
          twist = (-0.62 + 1.23 * stroke) * recover; lean = reach * 0.22; break;
        case "scalpel2":
          bx = -1.63 * reach; ax = 0.8 * reach; lean = 0.32 * reach; twist = -0.36 * reach;
          rx = -0.52 * reach; break;
        case "chimera2":
          lean = 0.16 + 0.52 * reach; headX = -0.58 * reach;
          ax = bx = 0.62 * reach; az = 0.68; bz = -0.68; break;
        case "scalpel3":
          spin = Math.PI * 2 * ease(clamp01(t / 0.82));
          bx = -1.24; bz = -1.12; az = 0.86; spread = 0.33; break;
        case "chimera3":
          ax = bx = (0.34 - stroke * 3.15) * recover;
          az = 0.38; bz = -0.38; lean = (0.49 - 0.76 * stroke) * recover;
          lift = 0.18 * reach; spread = 0.32; headX = -0.22 * reach; break;
        case "inject":
          bx = f.charging ? -1.82 : -1.39; bz = .24; ax = -1.16; az = -.35; headX = .18; twist = -.19;
          break;
        case "hop": spin = Math.PI * 2 * ease(t); break;
        case "cast": bx = -2.8 + 2.2 * ease(clamp01(t * 2)); ax = -0.6; break;
        case "ult":
          lean = 0.55 - 0.85 * stroke; headX = 0.35 - 0.7 * stroke;
          ax = bx = -2.72 + 1.9 * stroke; az = -0.3 + stroke; bz = -az; break;
      }
      if (this.showingFlask) {
        ax = mix ? -1.88 + startle * 0.6 : -0.12;
        bx = -2.13 + breathe - startle * 0.42;
        az = mix ? -0.42 + startle : 0.12; bz = 0.30 - startle;
        twist = -0.08; headX = -0.06 + breathe; lean = -0.04 - startle * 0.23;
        spin = flip = lx = rx = spread = lift = 0;
      }
      this.claireProps ??= createClaireProps(this);
      this.claireProps(f, time, this.koT, mix, winner);
    } else if (winner) {
      ax = -2.6;
      bx = f.def.id === "darkkano" ? -1.1 : -2.2;
      az = 0.35;
      bz = -0.35;
      lean = -0.08;
      twist = 0.15;
      lx = 0;
      rx = 0;
    } else if (f.vars["entry"] === 1) {
      const entry = Math.min(1, time % 3);
      ax -= entry * 0.35;
      bx -= entry * 0.3;
      twist += Math.sin(time * 2) * 0.12;
    }
    const stance = !(winner && f.def.id === "claire") && f.vars["versus"] === 1 ? VERSUS_POSE[f.def.id] : undefined;
    if (stance) {
      const sway = Math.sin(time * 1.8 + f.id) * 0.05;
      ax = (stance.ax ?? 0) + sway;
      bx = (stance.bx ?? 0) - sway;
      az = stance.az ?? 0.06;
      bz = stance.bz ?? -0.06;
      lx = stance.lx ?? 0;
      rx = stance.rx ?? 0;
      lean = stance.lean ?? 0;
      twist = (stance.twist ?? 0) + sway * 0.6;
      headX = stance.headX ?? 0;
      spread = stance.spread ?? 0;
    }
    if (!(winner && f.def.id === "claire") && f.statuses.some((s) => s.stun === true)) {
      ax = 0.15;
      bx = 0.15;
      lean = 0.22;
      headX = 0.35 + Math.sin(time * 14) * 0.08;
      lx = 0;
      rx = 0;
    }

    // Guts keeps his support hand on the greatsword during idle, movement,
    // versus pose and attack animations: both arms follow the sword arm.
    if (f.def.id === "guts") {
      ax = bx;
      az = -0.34;
      bz = 0.34;
    }

    const k = 1 - Math.exp(-26 * dt);
    p.ax = lerp(p.ax, ax, k);
    p.bx = lerp(p.bx, bx, k);
    p.az = lerp(p.az, az, k);
    p.bz = lerp(p.bz, bz, k);
    p.lx = lerp(p.lx, lx, k);
    p.rx = lerp(p.rx, rx, k);
    p.lean = lerp(p.lean, lean, k);
    p.twist = lerp(p.twist, twist, k);
    p.lift = lerp(p.lift, lift, k);
    p.headX = lerp(p.headX, headX, k);
    p.spread = lerp(p.spread, spread, k);
    this.spin = spin;
    this.flip = flip;
    // Gone for a moment (a smoke cloud, a skip in time).
    const vanish = a.name === "vanish" && !f.dead;
    if (vanish !== this.hidden) {
      this.hidden = vanish;
      this.body.visible = !vanish;
    }

    this.armL.rotation.set(p.ax, 0, p.az);
    this.armR.rotation.set(p.bx, 0, p.bz);
    this.legL.rotation.set(p.lx, 0, p.spread);
    this.legR.rotation.set(p.rx, 0, -p.spread);
    this.head.rotation.x = p.headX;

    const fall = ease(this.koT);
    this.body.rotation.set(p.lean * (1 - fall) - fall * 1.5 + this.flip, p.twist + this.spin, 0);
    // A roll turns around the waist, not the feet, and stays low.
    this.body.position.set(
      0,
      p.lift * (1 - fall) + fall * 0.3 + 1.3 * (1 - Math.cos(this.flip)) - Math.sin(this.flip / 2) * 0.55,
      -1.3 * Math.sin(this.flip),
    );

    if (this.onUpdate) this.onUpdate(f, time, dt);
    for (const update of this.details) update(f, time, dt);

    // White flash when hit, on top of any glow a look gave the skin.
    const flash = f.hitFlash * 0.9;
    if (flash > 0.01) for (const m of this.flashMats) m.emissive.setScalar(flash);
    else if (this.flashing) for (const m of this.flashMats) m.emissive.setScalar(0);
    this.flashing = flash > 0.01;

    const frozen = !winner && f.statuses.some(s => s.kind === "frozen" || (s.kind === "stun" && s.label === "Congelado"));
    if (frozen && !this.iceShell) {
      this.iceShell = new THREE.Mesh(new THREE.IcosahedronGeometry(1),
        new THREE.MeshBasicMaterial({color:0x89ddff, transparent:true, opacity:.31, depthWrite:false}));
      this.iceShell.scale.set(1.24,1.85,1.03);
      this.iceShell.position.y = 1.4;
      this.root.add(this.iceShell);
    }
    if (this.iceShell) this.iceShell.visible = frozen;
    const top = winner && f.def.id === "claire" ? undefined : f.statuses[0];
    this.ring.visible = top !== undefined;
    if (top) {
      (this.ring.material as THREE.MeshBasicMaterial).color.set(top.color);
      this.ring.rotation.z = time * 1.5;
      const pulse = 1 + Math.sin(time * 6) * 0.06;
      this.ring.scale.setScalar(pulse / this.grow);
    }
  }

  dispose(): void {
    this.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        const map = (m as THREE.MeshToonMaterial).map;
        if (map) map.dispose();
        m.dispose();
      }
    });
  }
}
