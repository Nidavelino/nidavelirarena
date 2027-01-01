import { STORIES } from "../../data/survivalStories";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ARENA_RADIUS } from "../sim/world";
import { box, canvasTexture, plastic } from "./rig";
import { ARENA_THEMES, type ArenaTheme as RegisteredArenaTheme } from "./arenas";

/** Direction the sun shines from; the key light and the sky disc share it. */
export const SUN_DIR = new THREE.Vector3(-0.55, 0.42, -0.72).normalize();
export const FOG_COLOR = 0x2b2e34;

function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a * 16807) % 2147483647;
    return a / 2147483647;
  };
}

type Tint = readonly [number, number, number];

/** Where a fight happens: the same courtyard under another sky, light and stone. */
export interface ArenaTheme {
  /** Sky gradient, zenith to nadir. */
  sky: readonly [string, string, string, string, string, string, string];
  fog: number;
  sun: number;
  sunPower: number;
  hemi: readonly [number, number];
  ambient?: number;
  /** Multiplies the color of the floor, the stone and the clouds. */
  floor: Tint;
  stone: Tint;
  cloud: Tint;
  flame: number;
  banners: readonly [number, number];
  ember: Tint;
  /** Height multiplier of the pillars. */
  pillars: number;
  /** Stone rings join the pillars, like the inside of a tower. */
  tower?: boolean;
  /** Glowing strips on the pillars and around the floor. */
  neon?: boolean;
  /** `mood` 1 turns the sky into outer space. */
  space?: boolean;
}

export const ARENAS: Record<string, ArenaTheme> = {
  // The courtyard of Aurin: overcast night, brazier light.
  aurin: {
    sky: ["#07080b", "#14171d", "#2a2e36", "#4a4b4a", "#2b2e34", "#15171b", "#0a0b0d"],
    fog: 0x2b2e34,
    sun: 0xc9d2e4,
    sunPower: 2.1,
    hemi: [0x8a94a6, 0x4c3c30],
    floor: [1, 1, 1],
    stone: [1, 1, 1],
    cloud: [1, 1, 1],
    flame: 0xff7a3c,
    banners: [0x5e1c20, 0x26282d],
    ember: [2.4, 1.2, 0.5],
    pillars: 1,
  },
  // Brunj: blue moonlight inside a tall tower.
  brunj: {
    sky: ["#02040c", "#081030", "#142456", "#2f4f94", "#14224e", "#091028", "#03050d"],
    fog: 0x14224e,
    sun: 0xa9c4ff,
    sunPower: 2.4,
    hemi: [0x6f8fd6, 0x1c2a4a],
    floor: [0.75, 0.9, 1.35],
    stone: [0.7, 0.85, 1.3],
    cloud: [0.5, 0.65, 1.2],
    flame: 0x4c9bff,
    banners: [0x1c2f6b, 0x0d1533],
    ember: [0.6, 1.3, 2.8],
    pillars: 2.1,
    tower: true,
  },
  // Observatório Flutuante: plataforma suspensa sob um céu profundo e estrelado.
  observatorio: {
    sky: ["#02040c", "#081030", "#142456", "#2f4f94", "#14224e", "#091028", "#03050d"],
    fog: 0x101b3d,
    sun: 0xa9c4ff,
    sunPower: 2.4,
    hemi: [0x6f8fd6, 0x1c2a4a],
    floor: [0.75, 0.9, 1.35],
    stone: [0.7, 0.85, 1.3],
    cloud: [0.5, 0.65, 1.2],
    flame: 0x4c9bff,
    banners: [0x1c2f6b, 0x0d1533],
    ember: [0.6, 1.3, 2.8],
    pillars: 1.25,
    space: true,
  },
  // Misty: pale blue-white and futuristic.
  misty: {
    sky: ["#8fa6c4", "#b9cbe0", "#dbe7f3", "#f4f8fc", "#c9d8ea", "#9fb3cf", "#7f93b3"],
    fog: 0xc9d8ea,
    sun: 0xffffff,
    sunPower: 2.7,
    hemi: [0xdbe9ff, 0x8aa0c0],
    floor: [2.0, 2.15, 2.4],
    stone: [2.3, 2.4, 2.65],
    cloud: [2.6, 2.7, 2.9],
    flame: 0x67e8f9,
    banners: [0xe0f2fe, 0x7dd3fc],
    ember: [1.2, 2.5, 2.9],
    pillars: 1.25,
    neon: true,
  },
  // Lúcifer: red at first; outer space on his second life bar.
  lucifer: {
    sky: ["#120204", "#2a0508", "#5a0d12", "#a3261c", "#4a0c10", "#200507", "#0c0203"],
    fog: 0x3a0a0d,
    sun: 0xffb09a,
    sunPower: 2.3,
    hemi: [0xb0544a, 0x3a1210],
    floor: [1.35, 0.8, 0.78],
    stone: [1.3, 0.75, 0.75],
    cloud: [1.2, 0.4, 0.4],
    flame: 0xff3b1f,
    banners: [0x7a0f1c, 0x2a0508],
    ember: [2.8, 0.7, 0.4],
    pillars: 1.15,
    space: true,
  },
};

/** Outer space: stars and two faint clouds of dust. */
function starTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext("2d");
  if (ctx) {
    const r = rng(99);
    ctx.fillStyle = "#020108";
    ctx.fillRect(0, 0, c.width, c.height);
    for (const [x, y, rad, col] of [
      [500, 380, 420, "rgba(96,40,160,0.35)"],
      [1500, 300, 380, "rgba(30,70,170,0.3)"],
      [1100, 520, 300, "rgba(170,40,70,0.22)"],
    ] as const) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    for (let i = 0; i < 1600; i++) {
      const size = r() < 0.94 ? 1.5 : 3.5;
      const v = 170 + Math.floor(r() * 85);
      ctx.fillStyle = r() < 0.2 ? `rgb(${v},${v - 40},255)` : `rgb(${v},${v},${v})`;
      ctx.fillRect(r() * c.width, r() * c.height * 0.62, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function skyTexture(stops: ArenaTheme["sky"]): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    // Top of the canvas is the zenith.
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    [0, 0.28, 0.42, 0.5, 0.54, 0.7, 1].forEach((at, i) => g.addColorStop(at, stops[i] ?? "#000"));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 512);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function floorTexture(): THREE.CanvasTexture {
  const tex = canvasTexture(1024, (ctx, s) => {
    const r = rng(42);
    const c = s / 2;
    ctx.fillStyle = "#4f4d4a";
    ctx.fillRect(0, 0, s, s);
    // Concentric rings of stone tiles, each a slightly different shade.
    const rings = 11;
    for (let i = rings; i >= 1; i--) {
      const r0 = ((i - 1) / rings) * c;
      const r1 = (i / rings) * c;
      const n = Math.max(6, Math.round(i * 5.5));
      const off = r() * Math.PI;
      for (let j = 0; j < n; j++) {
        const a0 = off + (j / n) * Math.PI * 2;
        const a1 = off + ((j + 1) / n) * Math.PI * 2;
        const v = 70 + Math.floor(r() * 30);
        const warm = i % 4 === 0;
        ctx.fillStyle = warm ? `rgb(${v + 12},${v + 5},${v})` : `rgb(${v},${v},${v + 4})`;
        ctx.beginPath();
        ctx.arc(c, c, r1, a0, a1);
        ctx.arc(c, c, r0, a1, a0, true);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(10,10,12,0.8)";
        ctx.lineWidth = 7;
        ctx.stroke();
      }
    }
    // Center emblem: an eight-point star.
    ctx.fillStyle = "#262524";
    ctx.beginPath();
    ctx.arc(c, c, s * 0.13, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 2; k++) {
      ctx.fillStyle = k === 0 ? "#8f7a3d" : "#5c2a22";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const an = (i / 8) * Math.PI * 2 + k * (Math.PI / 4);
        const rad = i % 2 === 0 ? s * (k === 0 ? 0.12 : 0.085) : s * 0.03;
        const x = c + Math.cos(an) * rad;
        const y = c + Math.sin(an) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = "#8f7a3d";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(c, c, s * 0.13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(c, c, s * 0.455, 0, Math.PI * 2);
    ctx.stroke();
    // Grit and wear.
    for (let i = 0; i < 9000; i++) {
      const x = r() * s;
      const y = r() * s;
      ctx.fillStyle = r() < 0.5 ? "rgba(0,0,0,0.10)" : "rgba(255,255,255,0.07)";
      ctx.fillRect(x, y, 2 + r() * 3, 2 + r() * 3);
    }
  });
  tex.anisotropy = 8;
  return tex;
}

export interface Arena {
  group: THREE.Group;
  sun: THREE.DirectionalLight;
  fog: THREE.Fog;
  background?: number;
  /** 0 is the arena as built; 1 its second face (outer space, for arenas that have one). */
  mood: number;
  update: (time: number, dt: number) => void;
  dispose: () => void;
}

/** Empty flat studio arena for testing models, colors and skills. */
function buildDebugArena(): Arena {
  const group = new THREE.Group();
  const R = ARENA_RADIUS;

  // Fundo cinza escuro liso, sem nuvens nem partículas.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(260, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0x18181b,
      side: THREE.BackSide,
      fog: false,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -10;
  group.add(sky);

  // Luz neutra uniforme para enxergar bem os modelos.
  const sun = new THREE.DirectionalLight(0xffffff, 1.5);
  sun.position.set(18, 28, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.05;
  const sc = sun.shadow.camera;
  sc.left = -R - 4;
  sc.right = R + 4;
  sc.top = R + 4;
  sc.bottom = -R - 4;
  sc.near = 5;
  sc.far = 120;
  sc.updateProjectionMatrix();
  const hemi = new THREE.HemisphereLight(0xffffff, 0x3f3f46, 1.0);
  group.add(sun, sun.target, hemi);

  // Chão liso cinza + grade para medir alcance.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 2.4, R * 2.4), plastic(0x27272a, { roughness: 0.95 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  const grid = new THREE.GridHelper(R * 2.4, 24, 0x71717a, 0x3f3f46);
  grid.position.y = 0.01;
  group.add(grid);

  const fog = new THREE.Fog(0x18181b, 999, 1000);
  return {
    group,
    sun,
    fog,
    mood: 0,
    update: () => {},
    dispose: () => {
      group.traverse((o) => {
        const obj = o as THREE.Mesh | THREE.LineSegments;
        if ("geometry" in obj && obj.geometry) obj.geometry.dispose();
        if ("material" in obj && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const mat of mats) mat.dispose();
        }
      });
    },
  };
}

/** The courtyard in the colors of a survival story (its `palette` in src/data/survivalStories.ts). */
function storyTheme(id: string): ArenaTheme | undefined {
  const p = STORIES.find((s) => s.id === id)?.palette;
  if (!p) return undefined;
  const c = (hex: string) => new THREE.Color(hex);
  const mix = (a: string, b: string, t: number) => `#${c(a).lerp(c(b), t).getHexString()}`;
  const tint = (hex: string, k: number): Tint => {
    const v = c(hex);
    return [Math.min(2.6, v.r * k + 0.15), Math.min(2.6, v.g * k + 0.15), Math.min(2.6, v.b * k + 0.15)];
  };
  const dusk = mix(p.sky, p.fog, 0.45);
  return {
    sky: [mix(p.sky, "#000000", 0.6), p.sky, dusk, mix(p.fog, p.accent, 0.2), dusk, mix(p.sky, "#000000", 0.4), mix(p.sky, "#000000", 0.7)],
    fog: c(mix(p.sky, p.fog, 0.55)).getHex(),
    sun: c(mix("#dfe6f2", p.accent, 0.3)).getHex(),
    sunPower: 2.1,
    hemi: [c(mix(p.fog, "#ffffff", 0.25)).getHex(), c(mix(p.ground, "#000000", 0.5)).getHex()],
    floor: tint(p.ground, 1.5),
    stone: tint(mix(p.ground, p.fog, 0.5), 1.3),
    cloud: tint(p.fog, 1.2),
    flame: c(p.accent).getHex(),
    banners: [c(mix(p.accent, "#000000", 0.45)).getHex(), 0x26282d],
    ember: tint(p.accent, 2.4),
    pillars: 1,
  };
}

/** Floating ash-grey courtyard under an overcast night: cold moonlight, pools of brazier light, fog banks. */
function disposeArenaGroup(group: THREE.Group): void {
  group.traverse((object) => {
    const drawable = object as THREE.Mesh | THREE.Line | THREE.Points;
    if (!("geometry" in drawable) || !drawable.geometry) return;
    drawable.geometry.dispose();
    if (!("material" in drawable) || !drawable.material) return;
    const materials = Array.isArray(drawable.material) ? drawable.material : [drawable.material];
    for (const material of materials) {
      const map = (material as THREE.MeshStandardMaterial).map;
      if (map) map.dispose();
      material.dispose();
    }
  });
}

function buildThemedArena(theme: RegisteredArenaTheme): Arena {
  const group = theme.build();
  const sun = new THREE.DirectionalLight(theme.lighting.directionalColor, theme.lighting.directional);
  sun.position.set(-12, 22, 16);
  sun.castShadow = theme.shadows !== false;
  if (sun.castShadow) {
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.04;
    sun.shadow.camera.left = -ARENA_RADIUS - 4;
    sun.shadow.camera.right = ARENA_RADIUS + 4;
    sun.shadow.camera.top = ARENA_RADIUS + 4;
    sun.shadow.camera.bottom = -ARENA_RADIUS - 4;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 70;
    sun.shadow.camera.updateProjectionMatrix();
  }
  const ambient = new THREE.AmbientLight(0xffffff, theme.lighting.ambient);
  group.add(ambient, sun, sun.target);
  const fog = new THREE.Fog(theme.fog.color, theme.fog.near, theme.fog.far);
  return {
    group,
    sun,
    fog,
    background: theme.background,
    mood: 0,
    update(time, dt) {
      theme.update?.(group, time, dt);
    },
    dispose() {
      disposeArenaGroup(group);
    },
  };
}

export function buildArena(themeId = "aurin"): Arena {
  const registeredTheme = ARENA_THEMES[themeId];
  if (registeredTheme) return buildThemedArena(registeredTheme);
  const theme = ARENAS[themeId] ?? storyTheme(themeId) ?? ARENAS["aurin"]!;
  const tint = (m: THREE.MeshToonMaterial, t: Tint) => {
    m.color.multiply(new THREE.Color(t[0], t[1], t[2]));
    return m;
  };
  const group = new THREE.Group();
  const r = rng(7);
  const R = ARENA_RADIUS;

  // Sky dome with a pale moon behind the overcast.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(260, 24, 16),
    new THREE.MeshBasicMaterial({
      map: skyTexture(theme.sky),
      side: THREE.BackSide,
      fog: false,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -10;
  group.add(sky);
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(5, 24),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.78, 0.8, 0.8),
      fog: false,
      toneMapped: false,
      depthWrite: false,
    }),
  );
  sunDisc.position.copy(SUN_DIR).multiplyScalar(240);
  sunDisc.position.y = 92;
  sunDisc.lookAt(0, 10, 0);
  sunDisc.rotation.z = Math.PI / 8;
  sunDisc.renderOrder = -9;
  group.add(sunDisc);

  // Key light.
  const sun = new THREE.DirectionalLight(theme.sun, theme.sunPower);
  const hemi = new THREE.HemisphereLight(theme.hemi[0], theme.hemi[1], theme.ambient ? 0.45 : 0.8);
  group.add(hemi);
  if (theme.ambient) group.add(new THREE.AmbientLight(0xffffff, theme.ambient));
  const fog = new THREE.Fog(theme.fog, theme.ambient ? 8 : 24, theme.ambient ? 92 : 170);
  // Outer space, hidden until the mood calls for it.
  let stars: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial> | null = null;
  if (theme.space) {
    stars = new THREE.Mesh(
      new THREE.SphereGeometry(250, 24, 16),
      new THREE.MeshBasicMaterial({
        map: starTexture(),
        side: THREE.BackSide,
        fog: false,
        toneMapped: false,
        depthWrite: false,
        transparent: true,
        opacity: 0,
      }),
    );
    stars.renderOrder = -8;
    group.add(stars);
  }
  sun.position.copy(SUN_DIR).multiplyScalar(70);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0004;
  const sc = sun.shadow.camera;
  sc.left = -R - 6;
  sc.right = R + 6;
  sc.top = R + 6;
  sc.bottom = -R - 6;
  sc.near = 10;
  sc.far = 150;
  sc.updateProjectionMatrix();
  group.add(sun, sun.target);

  // Floor.
  const stoneSide = tint(plastic(0x4c4a48, { roughness: 0.9 }), theme.stone);
  const top = floorTexture();
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(R + 3, R + 1, 3, 64), [
    stoneSide,
    tint(plastic(0xffffff, { map: top, roughness: 0.95 }), theme.floor),
    stoneSide,
  ]);
  floor.position.y = -1.5;
  floor.receiveShadow = true;
  group.add(floor);

  // Rock under the island.
  const rockGeo = new THREE.ConeGeometry(R + 1, 26, 9, 6).toNonIndexed();
  const rockColors = new Float32Array(rockGeo.attributes["position"]!.count * 3);
  const shade = new THREE.Color();
  for (let i = 0; i < rockColors.length; i += 9) {
    // One shade per facet, like stacked strata.
    const v = 0.55 + r() * 0.45;
    shade.setRGB(v, v * 0.97, v * 0.95);
    for (let j = 0; j < 9; j += 3) shade.toArray(rockColors, i + j);
  }
  rockGeo.setAttribute("color", new THREE.BufferAttribute(rockColors, 3));
  const rock = new THREE.Mesh(
    rockGeo,
    tint(plastic(0x3b3937, { roughness: 1, flatShading: true, vertexColors: true }), theme.stone),
  );
  rock.rotation.x = Math.PI;
  rock.position.y = -16;
  group.add(rock);

  // Rim of battlement blocks.
  const rimCount = 56;
  const rim = new THREE.InstancedMesh(
    new THREE.BoxGeometry(2.5, 1, 1.5),
    tint(plastic(0xffffff, { roughness: 0.85 }), theme.stone),
    rimCount,
  );
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const col = new THREE.Color();
  for (let i = 0; i < rimCount; i++) {
    const a = (i / rimCount) * Math.PI * 2;
    const tall = i % 2 === 0 ? 1.5 : 0.9;
    q.setFromAxisAngle(up, a);
    m.compose(
      new THREE.Vector3(Math.sin(a) * (R + 1.4), tall / 2, Math.cos(a) * (R + 1.4)),
      q,
      new THREE.Vector3(1, tall, 1),
    );
    rim.setMatrixAt(i, m);
    const v = 0.32 + r() * 0.12;
    rim.setColorAt(i, col.setRGB(v + 0.01, v, v));
  }
  rim.castShadow = true;
  rim.receiveShadow = true;
  group.add(rim);

  // Pillars with crystals, alternating the two corner colors.
  const crystals: THREE.Mesh[] = [];
  const pillarMat = tint(plastic(0x595755, { roughness: 0.85 }), theme.stone);
  const capMat = tint(plastic(0x73706b, { roughness: 0.7 }), theme.stone);
  const warm = new THREE.MeshStandardMaterial({ color: 0x1a1210, emissive: theme.flame, emissiveIntensity: 2.4 });
  const fires: THREE.PointLight[] = [];
  if (theme.tower) {
    // Stone rings from pillar to pillar: the walls of a tower closing overhead.
    for (const y of [6.5 * theme.pillars, 9 * theme.pillars]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 1.6, 0.7, 5, 40), pillarMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      group.add(ring);
    }
  }
  if (theme.neon) {
    const strip = new THREE.Mesh(new THREE.TorusGeometry(R + 0.35, 0.09, 4, 72), warm);
    strip.rotation.x = Math.PI / 2;
    strip.position.y = 0.1;
    group.add(strip);
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.sin(a) * (R + 1.6);
    const pz = Math.cos(a) * (R + 1.6);
    const h = (i % 2 === 0 ? 9 : 6.5) * theme.pillars;
    const pillar = new THREE.Group();
    pillar.position.set(px, 0, pz);
    pillar.rotation.y = a;
    pillar.add(box(1.9, h, 1.9, pillarMat, 0, h / 2, 0));
    pillar.add(box(2.5, 0.6, 2.5, capMat, 0, 0.3, 0));
    pillar.add(box(2.4, 0.5, 2.4, capMat, 0, h + 0.25, 0));
    const banner = box(1.3, 3.2, 0.08, plastic(theme.banners[i % 2] ?? 0x26282d, { roughness: 0.9 }), 0, h - 2.2, -1.0);
    pillar.add(banner);
    if (theme.neon) pillar.add(box(0.14, h - 1, 0.06, warm, 0, h / 2, -0.98));
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 5), warm);
    crystal.position.set(0, h + 1.6, 0);
    pillar.add(crystal);
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.4, 0.4, 8), plastic(0x382d29, { metalness: 0.5 }));
    brazier.position.set(0, h + 0.85, 0);
    pillar.add(brazier);
    if (i % 2 === 0) {
      const fireLight = new THREE.PointLight(theme.flame, 30, 30, 2);
      fireLight.position.set(px, Math.min(h + 1, 11), pz);
      group.add(fireLight);
      fires.push(fireLight);
    }
    // Only the shaft casts a shadow.
    pillar.children.forEach((c, n) => {
      if (n > 0) c.castShadow = false;
    });
    crystals.push(crystal);
    group.add(pillar);
  }

  // Clouds and drifting rocks around the island.
  const clouds = new THREE.Group();
  const cloudCount = 90;
  const cloudMat = tint(plastic(0xffffff, { roughness: 1 }), theme.cloud);
  const cloudMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), cloudMat, cloudCount);
  for (let i = 0; i < cloudCount; i++) {
    const a = r() * Math.PI * 2;
    const d = 45 + r() * 130;
    const s = 6 + r() * 16;
    m.compose(
      new THREE.Vector3(Math.sin(a) * d, -26 + r() * 30, Math.cos(a) * d),
      q.identity(),
      new THREE.Vector3(s * (1.4 + r()), s * 0.45, s),
    );
    cloudMesh.setMatrixAt(i, m);
    const v = 0.3 + r() * 0.2;
    cloudMesh.setColorAt(i, col.setRGB(v, v * 1.03, v * 1.1));
  }
  clouds.add(cloudMesh);
  group.add(clouds);

  const rocks = new THREE.Group();
  const rockCount = 40;
  const rockMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 1, 1),
    plastic(0xffffff, { roughness: 0.95 }),
    rockCount,
  );
  for (let i = 0; i < rockCount; i++) {
    const a = r() * Math.PI * 2;
    const d = 36 + r() * 55;
    const s = 1.5 + r() * 5;
    q.setFromEuler(new THREE.Euler(r() * 0.6, r() * 3, r() * 0.6));
    m.compose(
      new THREE.Vector3(Math.sin(a) * d, -8 + r() * 24, Math.cos(a) * d),
      q,
      new THREE.Vector3(s, s * (0.6 + r() * 0.8), s),
    );
    rockMesh.setMatrixAt(i, m);
    const v = 0.26 + r() * 0.12;
    rockMesh.setColorAt(i, col.setRGB(v + 0.01, v, v));
  }
  rocks.add(rockMesh);
  group.add(rocks);

  // Embers rising over the ring.
  const emberCount = 70;
  const embers = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.09, 0.09, 0.09),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(theme.ember[0], theme.ember[1], theme.ember[2]),
      toneMapped: false,
    }),
    emberCount,
  );
  embers.frustumCulled = false;
  const emberSeed: { a: number; d: number; s: number; o: number }[] = [];
  for (let i = 0; i < emberCount; i++)
    emberSeed.push({ a: r() * Math.PI * 2, d: 3 + r() * (R + 4), s: 0.4 + r() * 0.8, o: r() * 14 });
  group.add(embers);

  // Static architecture with the same material becomes a single draw call.
  group.updateMatrixWorld(true);
  const staticMaterials = new Map<THREE.Material, THREE.Mesh[]>();
  group.traverse((o) => {
    if (
      !(o instanceof THREE.Mesh) ||
      o instanceof THREE.InstancedMesh ||
      crystals.includes(o) ||
      o === sky ||
      o === sunDisc ||
      o === floor ||
      o === rock ||
      o === stars
    )
      return;
    if (Array.isArray(o.material)) return;
    const list = staticMaterials.get(o.material) ?? [];
    list.push(o);
    staticMaterials.set(o.material, list);
  });
  for (const [mat, meshes] of staticMaterials) {
    if (meshes.length < 2) continue;
    const geometries = meshes.map((mesh) => mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
    const merged = mergeGeometries(geometries);
    if (merged) {
      for (const mesh of meshes) {
        mesh.parent?.remove(mesh);
        mesh.geometry.dispose();
      }
      group.add(new THREE.Mesh(merged, mat));
    }
    for (const geo of geometries) geo.dispose();
  }

  const pos = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  // The second face of the arena: cold starlight instead of the sky it was built with.
  const day = {
    sun: sun.color.clone(),
    hemiSky: hemi.color.clone(),
    hemiGround: hemi.groundColor.clone(),
    fog: fog.color.clone(),
    flame: warm.emissive.clone(),
    cloud: cloudMat.color.clone(),
  };
  const night = {
    sun: new THREE.Color(0xb9b0ff),
    hemiSky: new THREE.Color(0x6a5acd),
    hemiGround: new THREE.Color(0x140a2e),
    fog: new THREE.Color(0x05030f),
    flame: new THREE.Color(0xc4b5fd),
    cloud: new THREE.Color(0x0b0718),
  };
  let mood = 0;
  const arena: Arena = {
    group,
    sun,
    fog,
    mood: 0,
    update(time, dt) {
      if (stars && Math.abs(arena.mood - mood) > 0.001) {
        mood += (arena.mood - mood) * Math.min(1, dt * 1.6);
        stars.material.opacity = mood;
        sun.color.copy(day.sun).lerp(night.sun, mood);
        hemi.color.copy(day.hemiSky).lerp(night.hemiSky, mood);
        hemi.groundColor.copy(day.hemiGround).lerp(night.hemiGround, mood);
        fog.color.copy(day.fog).lerp(night.fog, mood);
        warm.emissive.copy(day.flame).lerp(night.flame, mood);
        cloudMat.color.copy(day.cloud).lerp(night.cloud, mood);
        for (const fire of fires) fire.color.copy(warm.emissive);
      }
      if (stars) stars.rotation.y = time * 0.004;
      clouds.rotation.y = time * 0.006;
      rocks.rotation.y = -time * 0.01;
      rocks.position.y = Math.sin(time * 0.3) * 0.6;
      for (let i = 0; i < crystals.length; i++) {
        const cr = crystals[i];
        if (!cr) continue;
        cr.scale.set(1 + Math.sin(time * 10 + i) * 0.12, 1 + Math.sin(time * 13 + i) * 0.18, 1);
        cr.position.y += Math.sin(time * 1.6 + i) * 0.003;
      }
      for (let i = 0; i < emberCount; i++) {
        const e = emberSeed[i];
        if (!e) continue;
        const y = ((time * e.s + e.o) % 14) - 0.5;
        const a = e.a + Math.sin(time * 0.4 + e.o) * 0.2;
        pos.set(Math.sin(a) * e.d, y, Math.cos(a) * e.d);
        m.compose(pos, q.identity(), one);
        embers.setMatrixAt(i, m);
      }
      embers.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      group.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          const map = (mat as THREE.MeshStandardMaterial).map;
          if (map) map.dispose();
          mat.dispose();
        }
      });
    },
  };
  return arena;
}
