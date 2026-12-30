import * as THREE from "three";
import { ROLE_STYLE, type EnemyRole } from "../../../data/survivalStories";
import { box, plastic, type LookDef } from "../rig";
import { aimed, eyes, glow, hair } from "./helpers";
import { CAMPANARIO_LOOKS } from "./campanario";
import { pix, slat } from "./campanario/kit";

type O = THREE.Object3D;
type M = THREE.Material;
type V = [number, number, number];
const B = (p: O, w: number, h: number, d: number, m: M, x = 0, y = 0, z = 0) => {
  const b = box(w, h, d, m, x, y, z);
  p.add(b);
  return b;
};
const G = (p: O, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};
const tube = (p: O, pts: V[], r: number, m: M) =>
  p.add(new THREE.Mesh(new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v))), 20, r, 6), m));
const canvasMap = (w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  return map;
};
// pano/metal com sujeira em pixel art
const dirty = (base: string, stain: string, n = 50) =>
  plastic(0xffffff, { map: canvasMap(32, 32, (c) => {
    c.fillStyle = base;
    c.fillRect(0, 0, 32, 32);
    c.fillStyle = stain;
    for (let i = 0; i < n; i++) c.fillRect((i * 13 + i * i * 7) % 31, (i * 29) % 32, 2, 1 + (i % 2));
  }) });
// pernas do rig (grupos presos no quadril, y = 1.12); chamar antes de adicionar peças
const legsOf = (body: O) =>
  body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);

// caveira em blocos: órbitas, nariz, maxilar e dentes
function skull(p: O, y: number, z = 0) {
  const g = G(p, 0, y, z);
  const bone = plastic(0xe5ddc8), dark = plastic(0x100b0b);
  B(g, 0.52, 0.42, 0.48, bone, 0, 0.08);
  for (const s of [-1, 1]) B(g, 0.15, 0.13, 0.03, dark, s * 0.13, 0.07, 0.25);
  B(g, 0.07, 0.09, 0.03, dark, 0, -0.06, 0.25);
  B(g, 0.36, 0.09, 0.4, dark, 0, -0.18);
  B(g, 0.38, 0.1, 0.44, bone, 0, -0.27, 0.02);
  for (let i = -2; i <= 2; i++) B(g, 0.05, 0.08, 0.03, bone, i * 0.065, -0.16, 0.235);
  return g;
}

function gunModel(hand: O, kind: "ak" | "sniper" | "shotgun") {
  const g = new THREE.Group();
  const metal = plastic(0x1b1c21, { metalness: 0.8 }), wood = plastic(0x7a4322);
  const len = kind === "sniper" ? 1.5 : 0.8;
  B(g, 0.14, 0.2, 0.6, metal, 0, 0.02, 0.2);
  B(g, 0.07, 0.07, len, metal, 0, 0.06, 0.5 + len / 2);
  B(g, 0.13, 0.17, 0.42, kind === "sniper" ? metal : wood, 0, -0.02, -0.3);
  B(g, 0.17, 0.13, 0.34, kind === "sniper" ? metal : wood, 0, 0.02, 0.62);
  if (kind === "ak") // carregador curvo
    for (let i = 0; i < 3; i++)
      B(g, 0.1, 0.17, 0.16, metal, 0, -0.14 - i * 0.13, 0.3 + i * i * 0.035).rotation.x = -i * 0.25;
  if (kind === "sniper") {
    B(g, 0.12, 0.12, 0.62, metal, 0, 0.23, 0.3);
    B(g, 0.09, 0.09, 0.03, glow(0xff003c), 0, 0.23, 0.63);
  }
  if (kind === "shotgun") B(g, 0.07, 0.07, len, metal, 0, -0.03, 0.9);
  hand.add(aimed(g));
  return g;
}

const hex = (c: string) => parseInt(c.slice(1), 16);

/** Base visual de cada função do Survival (mantém compatibilidade com outros mapas). */
function roleLook(role: EnemyRole, eye: string, strong: boolean, extra?: LookDef["build"]): LookDef {
  const style = ROLE_STYLE[role];
  const color = hex(style.color);
  return {
    scale: style.scale,
    frame: strong ? "strong" : "balanced",
    skin: 0x2a2a30,
    torso: color,
    arms: color,
    legs: 0x1a1a1f,
    face(ctx, s) {
      eyes(ctx, s, eye);
    },
    build(rig) {
      return extra?.(rig);
    },
  };
}


/** Esconde apenas as malhas diretas do rig, preservando os grupos de articulação. */
const strip = (o: O) => o.children.forEach((c) => { if (c instanceof THREE.Mesh) c.visible = false; });
const v3 = (...p: V) => new THREE.Vector3(...p);
const Y = v3(0, 1, 0);
/** Mecha ondulada: blocos afinando ao longo dos pontos, com a ponta colorida. */
const lock = (p: O, pts: V[], w: number, m: M, tip: M) => {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = v3(...pts[i]!), d = v3(...pts[i + 1]!).sub(a);
    const k = w * (1 - (i / pts.length) * 0.65);
    const seg = B(p, k, d.length() + k * 0.45, k * 0.7, i === pts.length - 2 ? tip : m);
    seg.position.copy(a).addScaledVector(d, 0.5);
    seg.quaternion.setFromUnitVectors(Y, d.normalize());
  }
};

export const SURVIVAL_LOOKS: Record<string, LookDef> = {
  // --- FALLBACKS POR FUNÇÃO ---
  "surv-basico": roleLook("basico", "#d9c27a", false, (rig) => {
    const hood = plastic(0x3f3f46);
    rig.head.add(box(0.56, 0.18, 0.54, hood, 0, 0.56, -0.02));
    rig.handR.add(box(0.06, 0.08, 0.7, plastic(0x94a3b8, { metalness: 0.5 }), 0, 0, 0.38));
  }),
  "surv-atirador": roleLook("atirador", "#7fd4ff", false, (rig) => {
    const bow = plastic(0x4a3524);
    rig.handR.add(box(0.08, 0.95, 0.08, bow, 0, 0, 0.36));
    rig.handR.add(box(0.04, 0.04, 0.85, glow(0x7fd4ff), 0, 0, 0.45));
  }),
  "surv-suporte": roleLook("suporte", "#9dffb0", false, (rig) => {
    rig.handR.add(
      box(0.07, 0.07, 1.6, plastic(0x4a3524), 0, 0, 0.3),
      box(0.24, 0.24, 0.24, glow(0x4ade80), 0, 0, 1.15),
    );
  }),
  "surv-assassino": roleLook("assassino", "#e9b3ff", false, (rig) => {
    const blade = plastic(0xd4d4d8, { metalness: 0.6 });
    const cloak = plastic(0x2e1065, { side: THREE.DoubleSide });
    rig.body.add(box(0.88, 1.2, 0.06, cloak, 0, 1.45, -0.28));
    rig.handR.add(box(0.05, 0.12, 0.75, blade, 0, 0, 0.4));
    rig.handL.add(box(0.05, 0.12, 0.75, blade, 0, 0, 0.4));
  }),
  "surv-tanque": roleLook("tanque", "#ffb36b", true, (rig) => {
    const plate = plastic(0x3a3a40, { metalness: 0.55 });
    for (const side of [-1, 1]) {
      rig.body.add(box(0.55, 0.28, 0.64, plate, side * 0.74, 2.3, 0));
    }
    rig.handR.add(box(0.24, 0.24, 1.1, plate, 0, 0, 0.55));
  }),

  // --- NORTE: OPERAÇÃO GEADA VERMELHA (MILÍCIA MORTA-VIVA — VERSÃO MAX) ---

  "surv-caveirinha-atiradora": {
    scale: 0.88, frame: "balanced", skin: 0xe5ddc8, torso: 0x2b2a2e, arms: 0xf1f5f9, legs: 0xf1f5f9,
    face() {},
    build(rig) {
      const legs = legsOf(rig.body);
      const white = dirty("#f4f4f2", "#d5d6d8"), vest = plastic(0x45484f), black = plastic(0x1c1c20);
      const red = plastic(0xc4141f);
      rig.head.children.forEach((c) => (c.visible = false));
      skull(rig.head, 0.3);
      for (const y of [0.47, 0.6]) B(rig.head, 0.6, 0.13, 0.56, white, 0, y);
      for (const s of [-1, 1]) B(rig.head, 0.44, 0.04, 0.02, red, 0, 0.53, 0.29).rotation.z = s * 0.45;
      // jaqueta puffer aberta, colete e faixa
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) B(rig.body, 0.3, 0.24, 0.62, white, s * 0.38, 1.35 + i * 0.26);
        const arm = (s < 0 ? rig.handR : rig.handL).parent!;
        for (let i = 0; i < 4; i++) B(arm, 0.42 - i * 0.02, 0.2, 0.44, white, 0, -0.1 - i * 0.22);
        B(rig.body, 0.3, 0.32, 0.1, black, s * 0.24, 2.3, -0.24);
      }
      B(rig.body, 0.54, 0.7, 0.56, vest, 0, 1.7);
      for (const x of [-0.17, 0, 0.17]) B(rig.body, 0.14, 0.24, 0.08, black, x, 1.53, 0.31);
      B(rig.body, 0.86, 0.14, 0.6, white, 0, 1.18);
      for (const s of [-1, 1]) B(rig.body, 0.11, 0.42, 0.06, white, s * 0.07, 0.95, 0.34).rotation.z = s * 0.12;
      for (const leg of legs) {
        B(leg, 0.42, 0.45, 0.46, white, 0, -0.25);
        B(leg, 0.45, 0.45, 0.49, white, 0, -0.73);
        B(leg, 0.38, 0.16, 0.54, black, 0, -1.04, 0.05);
      }
      tube(rig.body, [[0.27, 2.9, 0], [0.45, 2.7, 0.05], [0.3, 2.25, 0.32], [0.18, 2.0, 0.3]], 0.04, red);
      tube(rig.body, [[-0.25, 2.3, -0.1], [-0.52, 2.25, 0.25], [-0.28, 2.0, 0.34]], 0.045, red);
      gunModel(rig.handR, "ak");
      return (f) => { rig.root.visible = !f.dead; };
    },
  },

  "surv-zumbi-da-tela-vermelha": {
    scale: 0.96, frame: "balanced", skin: 0xc9a793, torso: 0xdcdcda, arms: 0xd5d5d3, legs: 0xd5d5d3,
    face() {},
    build(rig) {
      const legs = legsOf(rig.body);
      const white = dirty("#e9e9e6", "#b9bbbd"), black = plastic(0x1c1a1c), tooth = plastic(0xd9c995);
      const red = plastic(0xa90f1c), mouth = plastic(0x3a070b), bloodied = dirty("#d8d6d2", "#7c2a20", 120);
      // capacete, fones e boca escancarada
      B(rig.head, 0.68, 0.3, 0.62, white, 0, 0.66);
      for (const s of [-1, 1]) {
        B(rig.head, 0.12, 0.42, 0.5, white, s * 0.31, 0.32);
        B(rig.head, 0.12, 0.26, 0.24, black, s * 0.41, 0.4);
      }
      B(rig.head, 0.42, 0.34, 0.04, mouth, 0, 0.15, 0.25);
      for (let i = -3; i <= 3; i++) {
        B(rig.head, 0.045, 0.08, 0.05, tooth, i * 0.056, 0.28, 0.28);
        B(rig.head, 0.045, 0.07, 0.05, tooth, i * 0.056, 0.04, 0.28);
      }
      B(rig.head, 0.46, 0.07, 0.1, red, 0, -0.02, 0.24);
      // tela LED: olhos e KILL! piscando
      const screen = (kill: boolean) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.24), new THREE.MeshBasicMaterial({
          map: canvasMap(64, 28, (c) => {
            c.fillStyle = "#e3001b";
            c.fillRect(0, 0, 64, 28);
            c.fillStyle = "#fff";
            c.font = "bold 20px monospace";
            c.textAlign = "center";
            if (kill) c.fillText("KILL!", 32, 21);
            else { c.fillRect(14, 12, 5, 5); c.fillRect(45, 12, 5, 5); }
          }),
        }));
        m.position.set(0, 0.45, 0.335);
        rig.head.add(m);
        return m;
      };
      B(rig.head, 0.66, 0.32, 0.08, white, 0, 0.45, 0.285);
      const eyesScreen = screen(false), killScreen = screen(true);
      tube(rig.head, [[-0.34, 0.6, 0], [-0.55, 0.5, 0], [-0.45, 0.2, 0.1]], 0.04, red);
      tube(rig.body, [[-0.25, 2.38, 0.2], [0, 2.08, 0.3], [0.3, 2.34, 0.24]], 0.045, red);
      for (const y of [1.55, 1.75, 1.95]) B(rig.body, 0.34, 0.09, 0.08, white, -0.1, y, 0.25);
      B(rig.body, 0.72, 0.13, 0.5, black, 0, 1.2);
      for (const leg of legs) {
        B(leg, 0.36, 0.5, 0.4, white, 0, -0.28);
        B(leg, 0.34, 0.24, 0.38, bloodied, 0, -0.68);
        B(leg, 0.36, 0.36, 0.44, black, 0, -0.96, 0.03);
      }
      const hammer = new THREE.Group();
      B(hammer, 0.09, 0.09, 1.3, plastic(0x5c4033), 0, 0, 0.45);
      B(hammer, 0.55, 0.32, 0.3, plastic(0x666d78, { metalness: 0.75 }), 0, 0, 1.1);
      B(hammer, 0.14, 0.34, 0.32, red, 0.22, 0, 1.1);
      rig.handR.add(aimed(hammer));
      return (f, time) => {
        rig.root.visible = !f.dead;
        killScreen.visible = Math.floor(time * 3) % 2 === 0;
        eyesScreen.visible = !killScreen.visible;
      };
    },
  },

  "surv-stalker": {
    scale: 0.92, frame: "slender", skin: 0xc99a7a, torso: 0xe4e4e2, arms: 0xeeeeec, legs: 0x1a1a1e,
    face() {},
    build(rig) {
      const legs = legsOf(rig.body);
      const white = dirty("#f0f0ee", "#cfd1d3", 25), black = plastic(0x1b1b1f), grey = plastic(0x6b6e74);
      const red = plastic(0xd8121e);
      B(rig.head, 0.62, 0.62, 0.56, white, 0, 0.34);
      B(rig.head, 0.44, 0.12, 0.44, white, 0, 0.7);
      for (const s of [-1, 1])
        for (const [r, m, z] of [[0.13, black, 0.3], [0.095, glow(0xff003c), 0.33]] as const)
          B(rig.head, 1, 1, 1, m, s * 0.15, 0.4, z).geometry =
            new THREE.CylinderGeometry(r, r, 0.06, 8).rotateX(Math.PI / 2);
      B(rig.head, 0.26, 0.2, 0.16, white, 0, 0.14, 0.33);
      B(rig.head, 0.13, 0.13, 0.12, grey, 0.2, 0.12, 0.31);
      B(rig.head, 0.1, 0.22, 0.12, white, -0.36, 0.6);
      B(rig.head, 0.04, 0.3, 0.04, grey, -0.36, 0.85);
      tube(rig.body, [[0, 2.45, 0.42], [0.03, 2.1, 0.36], [-0.14, 1.75, 0.34], [0.14, 1.6, 0.34]], 0.065, red);
      B(rig.body, 0.16, 0.24, 0.16, white, 0.24, 1.62, 0.3);
      B(rig.body, 0.66, 0.72, 0.3, white, 0, 1.8, -0.36); // mochila
      for (const s of [-1, 1]) {
        B(rig.body, 0.2, 0.34, 0.1, white, s * 0.3, 2.3, 0.2).rotation.z = -s * 0.3;
        B(rig.body, 0.09, 0.8, 0.04, black, s * 0.25, 1.85, 0.245);
        B(rig.body, 0.28, 1.15, 0.07, white, s * 0.36, 0.85, 0.25).rotation.z = s * 0.08;
        B(rig.body, 0.16, 0.26, 0.2, black, s * 0.52, 1.1, 0.12);
        const arm = (s < 0 ? rig.handR : rig.handL).parent!;
        B(arm, 0.4, 0.24, 0.42, white, 0, -0.14);
      }
      B(rig.body, 0.78, 1.15, 0.07, white, 0, 0.85, -0.27);
      for (const leg of legs) {
        for (const y of [-0.38, -0.66]) B(leg, 0.2, 0.15, 0.06, grey, 0, y, 0.2);
        B(leg, 0.32, 0.16, 0.36, black, 0, -0.9);
        B(leg, 0.32, 0.16, 0.46, white, 0, -1.04, 0.05);
      }
      const rifle = gunModel(rig.handR, "sniper");
      const laser = B(rifle, 0.025, 0.025, 18, glow(0xff003c), 0, 0.06, 11);
      laser.visible = false;
      return (f) => {
        rig.root.visible = !f.dead;
        laser.visible = f.anim.name === "shoot" && f.busy > 0.6;
      };
    },
  },

  "surv-cao-de-guerra": {
    scale: 1.12, frame: "balanced", skin: 0xe5ddc8, torso: 0xe2e2e0, arms: 0xd8d8d6, legs: 0x35363a,
    face() {},
    build(rig) {
      rig.body.visible = rig.head.visible = false;
      const fur = dirty("#d5d6d8", "#a9abaf", 90), wound = dirty("#d5d6d8", "#8a111c", 70);
      const bone = plastic(0xe8dfc6), black = plastic(0x1d1b1d), red = plastic(0xa91822);
      const cloth = dirty("#dededb", "#aaaba6"), lens = glow(0xff1a1a);
      const wolf = G(rig.root);
      B(wolf, 0.7, 0.62, 1.5, fur, 0, 1.05, -0.1);
      B(wolf, 0.76, 0.5, 0.45, wound, 0, 1.02, 0.25);
      for (let i = 0; i < 22; i++) { // juba espetada
        const a = (i / 22) * Math.PI * 2;
        B(wolf, 0.14, 0.45, 0.2, fur, Math.sin(a) * 0.4, 1.18 + Math.cos(a) * 0.38,
          0.55 + (i % 2) * 0.14).rotation.set(-0.7, 0, -a);
      }
      const head = G(wolf, 0, 1.15, 0.95);
      B(head, 0.56, 0.42, 0.45, bone);
      B(head, 0.34, 0.22, 0.55, bone, 0, -0.04, 0.46);
      B(head, 0.28, 0.09, 0.62, bone, 0, -0.36, 0.32).rotation.x = 0.2;
      for (const s of [-1, 1]) {
        B(head, 0.03, 0.14, 0.16, black, s * 0.285, 0.05, 0.05);
        for (const z of [0.3, 0.48, 0.68]) B(head, 0.04, 0.12, 0.05, bone, s * 0.14, -0.2, z);
      }
      tube(head, [[0, -0.28, 0.2], [0, -0.3, 0.65], [0.05, -0.62, 0.8]], 0.07, red);
      tube(wolf, [[0, 1.15, -0.8], [0, 1.0, -1.2], [0, 1.25, -1.5]], 0.09, fur);
      const legs = ([[-0.3, 0.48], [0.3, 0.48], [-0.3, -0.66], [0.3, -0.66]] as [number, number][]).map(([x, z]) => {
        const leg = G(wolf, x, 0.95, z);
        B(leg, 0.26, 0.55, 0.32, fur, 0, -0.2);
        B(leg, 0.18, 0.45, 0.2, fur, 0, -0.66);
        B(leg, 0.27, 0.12, 0.34, black, 0, -0.89, 0.07);
        return leg;
      });
      // cavaleiro esqueleto
      const rider = G(wolf, 0, 1.36, -0.15);
      B(rider, 0.56, 0.62, 0.36, cloth, 0, 0.35);
      for (const x of [-0.18, 0, 0.18]) B(rider, 0.15, 0.18, 0.09, fur, x, 0.14, 0.21);
      B(rider, 0.66, 0.14, 0.46, fur, 0, 0.7);
      skull(rider, 1.05);
      B(rider, 0.58, 0.24, 0.54, cloth, 0, 1.35);
      for (const s of [-1, 1]) {
        B(rider, 0.18, 0.15, 0.05, lens, s * 0.13, 1.13, 0.27);
        B(rider, 0.08, 0.3, 0.28, cloth, s * 0.3, 1.1);
        B(rider, 0.22, 0.24, 0.55, black, s * 0.42, -0.05, 0.12);
        B(rider, 0.2, 0.2, 0.55, cloth, s * 0.42, 0.45, 0.2).rotation.x = 0.35;
        B(rider, 0.17, 0.17, 0.18, black, s * 0.4, 0.32, 0.52);
      }
      const hand = G(rider, -0.36, 0.34, 0.5);
      gunModel(hand, "shotgun");
      return (f, time) => {
        rig.root.visible = !f.dead;
        const run = Math.min(1, f.speedNow / 5);
        legs.forEach((l, i) => (l.rotation.x = Math.sin(time * 13 + (i === 1 || i === 2 ? Math.PI : 0)) * 0.6 * run));
        head.rotation.x = f.anim.name === "dash" ? -0.22 : 0;
      };
    },
  },

  "surv-cabeca-de-chumbo": {
    scale: 1.5, frame: "strong", skin: 0xe5ddc8, torso: 0x3a3b40, arms: 0x2b2c30, legs: 0x2b2c30,
    face() {},
    build(rig) {
      const legs = legsOf(rig.body);
      const armor = dirty("#cbc8bd", "#8f8b80"), olive = dirty("#55553f", "#3c3c2c");
      const metal = dirty("#666970", "#45474d"), black = plastic(0x1b1c20), red = plastic(0x8f1822);
      rig.head.children.forEach((c) => (c.visible = false));
      skull(rig.head, 0.3);
      B(rig.head, 0.62, 0.24, 0.58, armor, 0, 0.62);
      for (const s of [-1, 1]) {
        B(rig.head, 0.1, 0.38, 0.4, olive, s * 0.31, 0.35);
        B(rig.head, 0.05, 0.05, 0.02, glow(0xff003c), s * 0.13, 0.37, 0.27);
        B(rig.body, 0.3, 0.3, 0.3, armor, s * 0.32, 2.3, 0.28);
        const arm = (s < 0 ? rig.handR : rig.handL).parent!;
        for (const y of [-0.08, -0.4, -0.76]) B(arm, 0.48, 0.24, 0.5, armor, 0, y);
        B(rig.body, 0.24, 0.36, 0.22, olive, s * 0.52, 1.15, 0.24);
      }
      B(rig.body, 0.44, 0.18, 0.2, armor, 0, 2.26, 0.34);
      B(rig.body, 1.0, 0.74, 0.66, armor, 0, 1.82);
      for (const x of [-0.33, -0.11, 0.11, 0.33]) B(rig.body, 0.19, 0.27, 0.13, olive, x, 1.55, 0.39);
      B(rig.body, 0.48, 0.7, 0.1, armor, 0, 0.98, 0.34);
      B(rig.body, 0.8, 0.8, 0.3, olive, 0, 1.85, -0.45);
      for (const leg of legs) {
        B(leg, 0.46, 0.34, 0.48, armor, 0, -0.34);
        B(leg, 0.48, 0.2, 0.52, armor, 0, -0.64);
        B(leg, 0.42, 0.42, 0.52, black, 0, -0.93, 0.04);
      }
      // lança-mísseis de 4 tubos no ombro direito
      const pod = G(rig.body, -0.85, 2.85, 0);
      B(pod, 0.78, 0.78, 1.3, metal);
      B(pod, 0.66, 0.66, 0.5, metal, 0, 0, -0.85);
      for (const x of [-0.18, 0.18])
        for (const y of [-0.18, 0.18])
          for (const [r, m, z] of [[0.16, red, 0.67], [0.11, black, 0.69]] as const)
            B(pod, 1, 1, 1, m, x, y, z).geometry =
              new THREE.CylinderGeometry(r, r, 0.05, 8).rotateX(Math.PI / 2);
      // arsenal nas costas, saindo pelos lados
      for (const [x, y, a] of [[0.6, 2.6, -0.5], [0.85, 2.3, -1], [0.8, 1.45, -2], [-0.8, 1.35, 2], [-0.75, 1.05, 2.3]] as V[]) {
        const w = G(rig.body, x, y, -0.48);
        w.rotation.z = a;
        B(w, 0.13, 1.1, 0.12, black);
        B(w, 0.06, 0.4, 0.06, black, 0, 0.72);
        B(w, 0.26, 0.14, 0.1, black, 0.1, -0.1);
      }
      const mg = gunModel(rig.handR, "ak");
      mg.scale.set(1.8, 1.6, 1.4);
      return (f) => { rig.root.visible = !f.dead; };
    },
  },

  "surv-chefe-operacao-geada-vermelha": {
    scale: 1.75, frame: "slender", skin: 0xe8c9b6, torso: 0x1b1719, arms: 0xe8e4df, legs: 0x151316,
    face() {},
    build(rig) {
      const skin = pix(["#e8c9b6", "#ddb9a6", "#f2d8c8"], 3);
      const coat = pix(["#ece8e8", "#d8d2d4", "#f8f6f6"], 7, 1);
      const stain = pix(["#ece8e8", "#d8d2d4", "#f8f6f6"], 61, 4);
      const hem = pix(["#ece8e8", "#d8d2d4", "#f8f6f6"], 89, 3, true);
      const white = pix(["#e9e6ea", "#d5d0d8", "#f8f7fa", "#c4bec8"], 13);
      const shirt = pix(["#1d191b", "#2a2426", "#141112"], 17);
      const bloodShirt = pix(["#1d191b", "#2a2426", "#141112"], 19, 3);
      const armor = pix(["#55565d", "#3f4047", "#6d6e76", "#2f3036"], 23);
      const gunM = pix(["#2e3036", "#22242a", "#42454d"], 29);
      const wood = pix(["#6b432c", "#532f1e", "#825438"], 31);
      const leather = pix(["#3a2620", "#281a17", "#4b332a"], 37);
      const boot = pix(["#231a19", "#171112", "#312422"], 41, 1);
      const steelB = pix(["#9aa0a8", "#7b8089", "#c2c6cc"], 43, 5);
      const black = plastic(0x0e0c0e), red = plastic(0x8e0f17), crimson = plastic(0xb3121f);
      const tooth = plastic(0xf4ecdc), lip = plastic(0x8c2a33);
      const steel = plastic(0x8b9099, { metalness: 0.8 });
      const lamp = glow(0xff2a20), lens = glow(0xe8141c), shine = glow(0xff9a90);

      strip(rig.body);
      strip(rig.head);

      // Rosto: óculos redondos e gargalhada.
      const head = G(rig.head);
      B(head, 0.4, 0.38, 0.38, skin, 0, 0.31);
      B(head, 0.32, 0.09, 0.34, skin, 0, 0.09, 0.01);
      B(head, 0.04, 0.07, 0.04, skin, 0, 0.255, 0.205);
      for (const s of [-1, 1]) {
        const g = G(head, s * 0.105, 0.33, 0.215);
        const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.077, 0.077, 0.02, 8), lens);
        glass.rotation.x = Math.PI / 2;
        const frame = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 4, 8), black);
        g.add(glass, frame);
        B(g, 0.022, 0.085, 0.006, shine, -0.012, 0.01, 0.015).rotation.z = -0.7;
        B(g, 0.012, 0.012, 0.22, black, s * 0.09, 0.01, -0.1);
        B(head, 0.13, 0.022, 0.012, leather, s * 0.11, 0.43, 0.196).rotation.z = s * 0.18;
        B(head, 0.03, 0.028, 0.012, lip, s * 0.125, 0.2, 0.203).rotation.z = s * 0.7;
      }
      B(head, 0.05, 0.016, 0.016, black, 0, 0.345, 0.222);
      B(head, 0.24, 0.12, 0.012, lip, 0, 0.14, 0.194);
      B(head, 0.21, 0.095, 0.012, black, 0, 0.14, 0.2);
      B(head, 0.09, 0.025, 0.012, crimson, 0, 0.105, 0.206);
      for (let i = -3; i <= 3; i++) {
        B(head, 0.026, 0.03, 0.012, tooth, i * 0.029, 0.173, 0.209);
        B(head, 0.022, 0.018, 0.012, tooth, i * 0.026, 0.1, 0.212);
      }
      for (const s of [-1, 1])
        for (const [y, dir] of [[0.155, Math.PI], [0.12, 0]] as const) {
          const fang = new THREE.Mesh(new THREE.ConeGeometry(0.018, dir ? 0.07 : 0.045, 4), tooth);
          fang.position.set(s * 0.07, y, 0.218);
          fang.rotation.x = dir;
          head.add(fang);
        }

      // Cabelo branco ondulado, com pontas vermelhas.
      B(head, 0.47, 0.11, 0.45, white, 0, 0.53, -0.03);
      B(head, 0.45, 0.46, 0.12, white, 0, 0.31, -0.21);
      for (const s of [-1, 1]) {
        B(head, 0.21, 0.07, 0.4, white, s * 0.115, 0.6, -0.02).rotation.z = -s * 0.16;
        lock(head, [[s * 0.03, 0.57, 0.18], [s * 0.18, 0.51, 0.23], [s * 0.23, 0.34, 0.22], [s * 0.19, 0.19, 0.25], [s * 0.27, 0.02, 0.27], [s * 0.2, -0.13, 0.31], [s * 0.23, -0.27, 0.32]], 0.13, white, crimson);
        lock(head, [[s * 0.18, 0.55, 0.04], [s * 0.3, 0.38, 0.06], [s * 0.26, 0.2, 0.08], [s * 0.36, 0.03, 0.12], [s * 0.31, -0.14, 0.2], [s * 0.37, -0.29, 0.23]], 0.15, white, crimson);
        lock(head, [[s * 0.2, 0.5, -0.1], [s * 0.3, 0.26, -0.12], [s * 0.25, 0.07, -0.06], [s * 0.38, -0.1, -0.08]], 0.15, white, white);
      }
      const back = G(head, 0, 0.4, -0.25);
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.1, w = i % 2 ? 0.09 : -0.09, len = 1.05 + (Math.abs(i) % 2) * 0.2;
        lock(back, [[x * 0.7, 0.1, 0], [x + w, -len * 0.25, -0.1], [x - w, -len * 0.5, -0.14], [x * 1.4 + w, -len * 0.75, -0.13], [x * 1.6, -len, -0.16]], 0.15, white, i % 2 ? crimson : white);
      }
      lock(back, [[0.24, -0.1, 0], [0.5, -0.28, -0.02], [0.53, -0.47, 0.03], [0.72, -0.57, 0], [0.76, -0.73, 0.03]], 0.11, white, crimson);
      lock(back, [[0.28, -0.4, -0.04], [0.46, -0.63, 0], [0.43, -0.82, 0.02], [0.57, -1, 0]], 0.09, white, crimson);
      B(rig.body, 0.16, 0.18, 0.16, skin, 0, 2.4);

      // Blusa preta com detalhes vermelhos.
      B(rig.body, 0.54, 0.34, 0.34, shirt, 0, 2.15);
      B(rig.body, 0.5, 0.28, 0.32, bloodShirt, 0, 1.86);
      B(rig.body, 0.42, 0.3, 0.3, shirt, 0, 1.58);
      B(rig.body, 0.5, 0.26, 0.32, shirt, 0, 1.3);
      B(rig.body, 0.13, 0.13, 0.01, skin, 0, 2.27, 0.172).rotation.z = Math.PI / 4;
      for (const s of [-1, 1]) {
        B(rig.body, 0.035, 0.34, 0.015, red, s * 0.07, 2.17, 0.182).rotation.z = -s * 0.55;
        B(rig.body, 0.07, 0.2, 0.2, shirt, s * 0.12, 2.4, 0.02).rotation.z = -s * 0.25;
        B(rig.body, 0.025, 0.2, 0.19, red, s * 0.085, 2.4, 0.03).rotation.z = -s * 0.25;
        for (const y of [1.98, 1.82, 1.66]) B(rig.body, 0.035, 0.035, 0.02, steel, s * 0.11, y, 0.172);
        const flap = G(rig.body, s * 0.09, 1.16, 0.17);
        B(flap, 0.15, 0.26, 0.04, shirt, 0, -0.12);
        B(flap, 0.155, 0.025, 0.046, red, 0, -0.25);
        B(flap, 0.02, 0.26, 0.046, red, -s * 0.07, -0.12);
      }

      // Cinto e frascos.
      B(rig.body, 0.66, 0.11, 0.44, leather, 0, 1.22);
      B(rig.body, 0.2, 0.15, 0.03, steel, 0, 1.22, 0.235);
      B(rig.body, 0.12, 0.08, 0.035, black, 0, 1.22, 0.238);
      B(rig.body, 0.03, 0.15, 0.04, steel, 0, 1.22, 0.24);
      const vials: O[] = [];
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const x = s * (0.17 + i * 0.075), z = 0.265 - i * 0.012;
          vials.push(B(rig.body, 0.055, 0.19, 0.055, lamp, x, 1.14, z));
          B(rig.body, 0.065, 0.045, 0.065, red, x, 1.255, z);
        }

      // Jaleco rasgado e ensanguentado.
      B(rig.body, 0.66, 1.08, 0.07, stain, 0, 1.77, -0.21);
      for (const s of [-1, 1]) {
        B(rig.body, 0.18, 1.0, 0.09, stain, s * 0.27, 1.79, 0.16);
        B(rig.body, 0.08, 1.02, 0.34, coat, s * 0.33, 1.77, -0.03);
        B(rig.body, 0.11, 0.52, 0.04, coat, s * 0.2, 2.02, 0.22).rotation.z = -s * 0.2;
        B(rig.body, 0.14, 0.14, 0.05, coat, s * 0.22, 2.31, 0.19).rotation.z = s * 0.5;
      }
      const tails = ([
        [-0.3, 0.2, 0, 0.28, -0.11], [0.3, 0.2, 0, 0.28, 0.11],
        [-0.38, -0.02, Math.PI / 2, 0.36, -0.13], [0.38, -0.02, Math.PI / 2, 0.36, 0.13],
        [-0.17, -0.23, 0, 0.34, -0.05], [0.17, -0.23, 0, 0.34, 0.05],
      ] as const).map(([x, z, turn, w, flare], i) => {
        const pivot = G(rig.body, x, 1.28, z);
        pivot.rotation.z = flare;
        const cloth = G(pivot);
        const face = G(cloth);
        face.rotation.y = turn;
        B(face, w, 0.42, 0.055, coat, 0, -0.2);
        B(face, w * 1.08, 0.34, 0.05, stain, 0, -0.56);
        for (let k = 0; k < 4; k++)
          slat(face, 0.24 + ((k * 3 + i) % 4) * 0.07, w / 3.6, hem, [(k - 1.5) * w * 0.27, -0.7, (k % 2) * 0.012], (k - 1.5) * 0.05);
        if (i < 2) {
          B(face, 0.2, 0.19, 0.025, coat, 0, -0.34, 0.04);
          B(face, 0.22, 0.055, 0.04, white, 0, -0.23, 0.045);
        }
        return cloth;
      });

      // Ombreiras com luzes.
      for (const s of [-1, 1]) {
        const pad = G(rig.body, s * 0.43, 2.33, 0);
        pad.rotation.z = -s * 0.25;
        B(pad, 0.3, 0.17, 0.4, armor, 0, 0.06);
        B(pad, 0.24, 0.07, 0.34, armor, -s * 0.02, 0.17);
        for (let k = 0; k < 3; k++) {
          B(pad, 0.29 - k * 0.04, 0.075, 0.42 - k * 0.04, armor, s * (0.08 + k * 0.045), -0.05 - k * 0.085);
          for (const z of [-0.12, 0.12]) B(pad, 0.05, 0.05, 0.06, armor, s * (0.2 + k * 0.035), -0.11 - k * 0.085, z);
        }
        B(pad, 0.075, 0.075, 0.02, black, s * 0.02, 0.05, 0.205);
        B(pad, 0.045, 0.045, 0.02, lamp, s * 0.02, 0.05, 0.216);
        B(rig.body, 0.08, 0.6, 0.05, leather, s * 0.34, 2.02, 0.215).rotation.z = s * 0.15;
      }

      // Braços do rig e braçadeiras.
      for (const hand of [rig.handR, rig.handL]) {
        const arm = hand.parent!;
        const len = Math.abs(hand.position.y) || 0.95;
        B(arm, 0.38, 0.08, 0.38, leather, 0, -len * 0.3);
        for (const y of [0.62, 0.8]) {
          B(arm, 0.39, 0.13, 0.39, armor, 0, -len * y);
          for (let k = 0; k < 4; k++) {
            const side = G(arm, 0, -len * y);
            side.rotation.y = (k * Math.PI) / 2;
            B(side, 0.06, 0.06, 0.012, lamp, 0, 0, 0.2);
          }
        }
      }

      // Espingarda com baioneta.
      const shotgun = new THREE.Group();
      B(shotgun, 0.11, 0.17, 0.3, wood, 0, -0.04, -0.34);
      B(shotgun, 0.12, 0.25, 0.13, wood, 0, -0.08, -0.53);
      B(shotgun, 0.13, 0.27, 0.035, black, 0, -0.08, -0.61);
      B(shotgun, 0.08, 0.11, 0.2, wood, 0, -0.02, -0.11);
      B(shotgun, 0.14, 0.19, 0.4, gunM, 0, 0.05, 0.17);
      B(shotgun, 0.146, 0.065, 0.17, black, 0, 0.07, 0.19);
      B(shotgun, 0.05, 0.02, 0.12, steel, 0.076, 0.07, 0.19);
      for (let i = 0; i < 6; i++) B(shotgun, 0.07, 0.035, 0.035, gunM, 0, 0.16, 0.04 + i * 0.055);
      B(shotgun, 0.02, 0.02, 0.17, gunM, 0, -0.12, 0.11);
      B(shotgun, 0.02, 0.09, 0.025, gunM, 0, -0.08, 0.19);
      B(shotgun, 0.075, 0.075, 0.82, gunM, 0, 0.09, 0.77);
      B(shotgun, 0.07, 0.07, 0.68, gunM, 0, 0.005, 0.7);
      B(shotgun, 0.11, 0.11, 0.3, wood, 0, 0.005, 0.6);
      for (let i = 0; i < 5; i++) B(shotgun, 0.122, 0.122, 0.018, leather, 0, 0.005, 0.49 + i * 0.055);
      B(shotgun, 0.1, 0.1, 0.05, gunM, 0, 0.09, 1.18);
      B(shotgun, 0.025, 0.07, 0.04, steel, 0, 0.16, 1.11);
      B(shotgun, 0.11, 0.2, 0.07, gunM, 0, 0.01, 1.05);
      for (let i = 0; i < 6; i++) B(shotgun, 0.035, 0.11 - i * 0.007, 0.13, i > 2 ? crimson : steelB, 0, -0.06 - i * 0.008, 1.14 + i * 0.12);
      for (const [y, z] of [[-0.13, 1.7], [-0.09, 1.86], [-0.16, 1.8]] as const) B(shotgun, 0.03, 0.028, 0.09, red, 0, y, z);

      const rifle = new THREE.Group();
      B(rifle, 0.13, 0.17, 0.34, wood, 0, -0.02, -0.34);
      B(rifle, 0.15, 0.19, 0.55, gunM, 0, 0.04, 0.13);
      B(rifle, 0.1, 0.3, 0.14, gunM, 0, -0.17, 0.22);
      B(rifle, 0.13, 0.13, 0.38, armor, 0, 0.04, 0.59);
      B(rifle, 0.07, 0.07, 0.62, steel, 0, 0.06, 1.08);
      B(rifle, 0.12, 0.12, 0.4, gunM, 0, 0.22, 0.18);
      B(rifle, 0.08, 0.08, 0.02, lamp, 0, 0.22, 0.39);
      B(rifle, 0.1, 0.1, 0.11, gunM, 0, 0.06, 1.42);

      const machete = G(rig.handR);
      B(machete, 0.08, 0.1, 0.3, leather, 0, 0, 0);
      B(machete, 0.1, 0.2, 0.05, gunM, 0, 0, 0.17);
      B(machete, 0.035, 0.21, 0.85, steelB, 0, 0.02, 0.62);
      B(machete, 0.033, 0.13, 0.17, steelB, 0, 0.05, 1.12);
      B(machete, 0.042, 0.04, 0.6, crimson, 0, -0.08, 0.72);
      const ampoule = G(rig.handL);
      B(ampoule, 0.1, 0.19, 0.1, lamp, 0, 0.14, 0.02);
      B(ampoule, 0.07, 0.05, 0.07, leather, 0, 0.26, 0.02);

      rig.handR.add(aimed(shotgun), aimed(rifle));
      const support = G(rig.handL);
      B(support, 0.2, 0.18, 0.22, coat, 0, -0.02, 0.38);
      B(support, 0.14, 0.13, 0.18, skin, 0, 0.02, 0.52);
      const lasers = [shotgun, rifle].map((g) => B(g, 0.018, 0.018, 14, lamp, 0, 0.09, 8.3));

      // Calça preta e coturnos.
      for (const leg of legsOf(rig.body)) {
        strip(leg);
        B(leg, 0.25, 0.42, 0.27, shirt, 0, -0.2);
        B(leg, 0.23, 0.36, 0.25, shirt, 0, -0.57);
        B(leg, 0.29, 0.1, 0.31, black, 0, -0.73);
        B(leg, 0.26, 0.28, 0.28, boot, 0, -0.9);
        B(leg, 0.28, 0.14, 0.42, boot, 0, -1.02, 0.08);
        B(leg, 0.3, 0.05, 0.45, black, 0, -1.085, 0.085);
        for (let i = 0; i < 5; i++) B(leg, 0.31, 0.03, 0.045, black, 0, -1.11, -0.1 + i * 0.095);
        for (let i = 0; i < 3; i++) B(leg, 0.14, 0.022, 0.02, leather, 0, -0.8 - i * 0.065, 0.148);
      }

      // Fagulhas, névoa e aura.
      const embers = Array.from({ length: 28 }, (_, i) =>
        B(rig.root, 0.025 + (i % 3) * 0.012, 0.025 + (i % 3) * 0.012, 0.025, i % 4 ? lamp : red));
      const mistM = new THREE.MeshBasicMaterial({ color: 0x4a060c, transparent: true, opacity: 0.22, depthWrite: false });
      const mist = Array.from({ length: 10 }, () => B(rig.root, 0.22, 0.14, 0.22, mistM));
      const auraM = new THREE.MeshBasicMaterial({ color: 0xff1738, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false });
      const aura = G(rig.root);
      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.12, 2.7, 12, 1, true), auraM);
      shell.position.y = 1.42;
      aura.add(shell);
      for (const [r, y] of [[1.1, 0.1], [0.9, 2.7]] as const) {
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 6, 32), lamp);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = y;
        aura.add(ring);
      }

      return (f, time) => {
        rig.root.visible = !f.dead;
        const weapon = f.vars["babaWeapon"] ?? 0;
        const slash = f.anim.name === "slash";
        const melee = weapon === 1 || slash;
        shotgun.visible = !melee && (weapon === 0 || weapon === 2);
        rifle.visible = !melee && weapon === 3;
        const armed = shotgun.visible || rifle.visible;
        machete.visible = melee;
        ampoule.visible = !armed;

        support.visible = armed;
        const aiming = armed && f.anim.name === "shoot" && f.busy > 0.6;
        lasers.forEach((l) => (l.visible = aiming));

        const run = Math.min(1, f.speedNow / 5);
        const empowered = f.vars["babaBuff"] === 1 || f.vars["babaUltActive"] === 1;
        const pulse = empowered ? 1.2 + Math.sin(time * 12) * 0.2 : 1;
        vials.forEach((vial) => vial.scale.set(pulse, 1, pulse));
        head.rotation.z = Math.sin(time * 1.3) * 0.07;
        head.rotation.x = -Math.abs(Math.sin(time * 11)) * 0.035 * (empowered ? 2.5 : 1);
        back.rotation.x = run * 0.35 + Math.sin(time * 3) * 0.04;
        tails.forEach((t, i) => (t.rotation.x = (i < 2 ? -1 : 1) * run * 0.22 + Math.sin(time * (3 + run * 6) + i) * (0.025 + run * 0.08)));

        embers.forEach((e, i) => {
          const h = (time * (0.3 + (i % 5) * 0.08) * (empowered ? 2 : 1) + i * 0.137) % 1;
          const a = i * 2.4 + time * 0.35, r = 0.7 + (i % 4) * 0.14;
          e.position.set(Math.cos(a) * r, 0.2 + h * 2.5, Math.sin(a) * r);
          e.scale.setScalar(1 - h * 0.7);
        });
        mist.forEach((m, i) => {
          const a = (i / mist.length) * Math.PI * 2 + time * 0.5;
          m.position.set(Math.cos(a) * 0.62, 0.45 + Math.sin(time * 1.8 + i) * 0.16, Math.sin(a) * 0.48);
          m.rotation.y = time + i;
        });
        aura.visible = empowered;
        aura.rotation.y = time * 0.2;
        aura.scale.setScalar(1 + Math.sin(time * 6) * 0.03);
      };
    },
  },

  // --- SUL: DESCONHECIDO / FALLBACKS ---
  "surv-chefe": roleLook("chefe", "#ffd27a", true),
  "surv-chefe-fosso-infernal": roleLook("chefe", "#ffd27a", true),
  "surv-chefe-templo-submarino": roleLook("chefe", "#8fa0ff", true),
  ...CAMPANARIO_LOOKS,
};
