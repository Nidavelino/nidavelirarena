import * as THREE from "three";
import { box, plastic } from "../../rig";

export type O = THREE.Object3D;
export type M = THREE.Material;
export type V = [number, number, number];

export const B = (p: O, w: number, h: number, d: number, m: M, x = 0, y = 0, z = 0) => {
  const b = box(w, h, d, m, x, y, z);
  p.add(b);
  return b;
};

export const G = (p: O, x = 0, y = 0, z = 0) => {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
};

export const legsOf = (body: O) =>
  body.children.filter((c) => c instanceof THREE.Group && Math.abs(c.position.y - 1.12) < 0.05);

export const hide = (o: O) => o.children.forEach((c) => (c.visible = false));

/** Textura pixel art: ruído de tons, respingos de sangue e barra encharcada. */
export const pix = (tones: [string, ...string[]], seed: number, splats = 0, drip = false) => {
  const c = document.createElement("canvas");
  c.width = c.height = 32;
  const ctx = c.getContext("2d");
  if (!ctx) return plastic(parseInt(tones[0].slice(1), 16));
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  ctx.fillStyle = tones[0];
  ctx.fillRect(0, 0, 32, 32);
  for (let i = 0; i < 130; i++) {
    ctx.fillStyle = tones[(rnd() * tones.length) | 0]!;
    ctx.fillRect(((rnd() * 16) | 0) * 2, ((rnd() * 16) | 0) * 2, 4, 2);
  }
  const blood = ["#7d0c12", "#99151a", "#5e070c"];
  const dot = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = blood[(rnd() * 3) | 0]!;
    ctx.fillRect(x | 0, y | 0, w, h);
  };
  for (let n = 0; n < splats; n++) {
    const x = 3 + rnd() * 26, y = 3 + rnd() * 20;
    dot(x, y, 4, 3);
    dot(x + 1, y + 2, 2, 4 + ((rnd() * 8) | 0));
    for (let i = 0; i < 9; i++) dot(x + rnd() * 10 - 5, y + rnd() * 10 - 5, 2, 2);
  }
  if (drip)
    for (let x = 0; x < 32; x += 2) {
      const top = 17 + rnd() * 10;
      dot(x, top, 2, 32);
      dot(x, top - 4 * rnd(), 2, 2);
    }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.magFilter = THREE.NearestFilter;
  return plastic(0xffffff, { map });
};

/** Pena em blocos: nasce no pivô e aponta para baixo, com ponta afinada. */
export const slat = (p: O, len: number, w: number, m: M, at: V, rz = 0, rx = 0) => {
  const g = G(p, ...at);
  g.rotation.set(rx, 0, rz);
  B(g, w, len * 0.75, 0.04, m, 0, -len * 0.375);
  B(g, w * 0.5, len * 0.27, 0.035, m, w * 0.12, -len * 0.875);
  return g;
};

/** Gola/juba de penas em anel. tilt = quanto as penas abrem para fora. */
export const collar = (p: O, n: number, r: number, len: number, w: number, m: M, at: V, tilt = 0.8) => {
  const ring = G(p, ...at);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const pivot = G(ring, Math.sin(a) * r, 0, Math.cos(a) * r);
    pivot.rotation.y = a;
    slat(pivot, len * (i % 2 ? 0.82 : 1), w, m, [0, i % 2 ? 0.04 : 0, 0], 0, -tilt);
  }
  return ring;
};

/** Cabo/corda passando por vários pontos. */
export const rope = (p: O, pts: V[], r: number, m: M) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((v) => new THREE.Vector3(...v)));
  p.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, r, 5), m));
};

/** Corda esticada entre dois objetos que se mexem. Chame a função a cada frame. */
export const tether = (space: O, from: O, to: O, m: M, r = 0.03) => {
  const line = B(space, r, 1, r, m);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  return () => {
    space.worldToLocal(from.getWorldPosition(a));
    space.worldToLocal(to.getWorldPosition(b));
    d.subVectors(b, a);
    line.position.addVectors(a, b).multiplyScalar(0.5);
    line.scale.y = d.length();
    line.quaternion.setFromUnitVectors(up, d.normalize());
  };
};

/** Asa em 3 articulações, com atraso entre elas. */
export const wing = (p: O, side: number, at: V, size: number, bone: M, top: M, under: M) => {
  const shoulder = G(p, side * at[0], at[1], at[2]);
  shoulder.scale.setScalar(size);
  const elbow = G(shoulder, side * 0.55);
  const wrist = G(elbow, side * 0.55);
  [shoulder, elbow, wrist].forEach((j, k) => {
    B(j, 0.6, 0.18 - k * 0.04, 0.2 - k * 0.04, bone, side * 0.29);
    for (let i = 0; i < 5; i++) {
      const x = side * (0.06 + i * 0.125);
      const spread = side * (k === 2 ? 0.25 + i * 0.27 : i * 0.04);
      slat(j, 0.62 + k * 0.17, 0.13, under, [x, 0, -0.02 - i * 0.004], spread, 0.75);
      slat(j, 0.34 + k * 0.05, 0.14, top, [x, 0.03, 0.04], spread * 0.6, 0.6);
    }
  });
  return (time: number, speed: number, amp: number, lift = 0) => {
    const t = time * speed;
    shoulder.rotation.z = side * (lift + Math.sin(t) * amp);
    elbow.rotation.z = side * Math.sin(t - 0.7) * amp * 0.6;
    wrist.rotation.z = side * Math.sin(t - 1.4) * amp * 0.7;
  };
};

/** Transição suave e independente de FPS (para ataques). */
export const smoother = (speed = 10) => {
  let v = 0, last = 0;
  return (target: number, time: number) => {
    const dt = Math.min(0.05, Math.max(0, time - last));
    last = time;
    v += (target - v) * (1 - Math.exp(-speed * dt));
    return v;
  };
};