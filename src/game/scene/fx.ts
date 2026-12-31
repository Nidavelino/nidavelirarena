import * as THREE from "three";
import type { Projectile, World, Zone } from "../sim/types";
import { getFxBudget, type FxQuality } from "./fx/quality";
import type { FxCharacterProfile } from "./fx/characters";
import { createProjectileViews } from "./fx/projectiles";
import { createZoneViews } from "./fx/zones";
import type { FxBuilderContext, ProjectileView, ZoneView } from "./fx/factoryTypes";

const additive = (color: THREE.ColorRepresentation = 0xffffff): THREE.MeshBasicMaterial =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

/** Bright version of a 0xRRGGBB color, above white so bloom picks it up. */
function hot(color: number, gain = 2.2): THREE.Color {
  return new THREE.Color(color).multiplyScalar(gain);
}

interface Pulse {
  mesh: THREE.Mesh;
  t: number;
  dur: number;
  from: number;
  to: number;
  kind: "arc" | "ring" | "sphere" | "bolt";
}


const PARTICLES = 420;

/**
 * Every short-lived visual: slashes, shockwaves, sparks, projectiles, zones
 * and floating numbers. New projectile or zone kinds register a builder in
 * `projectileViews` / `zoneViews`.
 */
export class Fx {
  group = new THREE.Group();
  private pulses: Pulse[] = [];
  private arcs: THREE.Mesh[] = [];
  private fullArcs: THREE.Mesh[] = [];
  private rings: THREE.Mesh[] = [];
  private spheres: THREE.Mesh[] = [];
  private bolts: THREE.Mesh[] = [];
  private particles: THREE.InstancedMesh;
  private pp = new Float32Array(PARTICLES * 3);
  private pv = new Float32Array(PARTICLES * 3);
  private pl = new Float32Array(PARTICLES);
  private pm = new Float32Array(PARTICLES);
  private ps = new Float32Array(PARTICLES);
  private pg = new Float32Array(PARTICLES);
  private cursor = 0;
  private quality: FxQuality = "alta";
  private particleLimit = PARTICLES;
  private particleFrameLimit = 180;
  private particleScale = 1;
  private frameParticles = 0;
  private initialized = false;
  private projectiles = new Map<number, ProjectileView>();
  private zones = new Map<number, ZoneView>();
  private numbers: { el: HTMLElement; t: number; x: number; y: number; z: number }[] = [];
  private warmFrames = 3;
  private warm = new THREE.Group();
  private shared = {
    needle: new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.4, 0.6), toneMapped: false }),
    orbCore: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 3, 3.6), toneMapped: false }),
    orbShell: Object.assign(additive(new THREE.Color(0.25, 0.8, 1.4)), { opacity: 0.4 }),
    mistDisc: new THREE.MeshBasicMaterial({ color: 0xb01238, transparent: true, opacity: 0.4, depthWrite: false }),
    mistPuff: new THREE.MeshBasicMaterial({ color: 0xffb3c4, transparent: true, opacity: 0.09, depthWrite: false }),
    shard: new THREE.MeshStandardMaterial({
      color: 0x7a1030,
      emissive: 0xff2d55,
      emissiveIntensity: 1.4,
      roughness: 0.2,
      transparent: true,
      opacity: 0.9,
    }),
    generic: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.5, 2.5), toneMapped: false }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.8, roughness: 0.3 }),
    ice: new THREE.MeshStandardMaterial({
      color: 0xbfefff,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.5,
      roughness: 0.15,
      transparent: true,
      opacity: 0.85,
    }),
    hide: new THREE.MeshStandardMaterial({ color: 0x5a1010, roughness: 0.6 }),
  };
  private mats = new Map<string, THREE.MeshBasicMaterial>();

  /** Apply a device-friendly particle budget without rebuilding the scene. */
  private applyQuality(quality: FxQuality): void {
    this.quality = quality;
    const budget = getFxBudget(quality);
    this.particleLimit = budget.particleLimit;
    this.particleFrameLimit = budget.particlesPerFrame;
    this.particleScale = budget.emissionScale;
    this.cursor %= this.particleLimit;

    if (!this.initialized) return;

    this.particles.count = this.particleLimit;
    this.s3.setScalar(0);
    this.m4.compose(this.v3.set(0, -50, 0), this.q, this.s3);
    for (let i = this.particleLimit; i < PARTICLES; i++) {
      this.pl[i] = 0;
      this.particles.setMatrixAt(i, this.m4);
    }
    this.particles.instanceMatrix.needsUpdate = true;
  }

  /** Switches particle budgets without rebuilding the scene or its materials. */
  setQuality(quality: FxQuality): void {
    if (quality !== this.quality) this.applyQuality(quality);
  }

  /** Starts a fresh particle budget for the next rendered frame. */
  beginFrame(): void {
    this.frameParticles = 0;
  }

  private solid(color: number, gain = 2.4): THREE.MeshBasicMaterial {
    const key = `s${color}:${gain}`;
    let m = this.mats.get(key);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color: hot(color, gain), toneMapped: false });
      this.mats.set(key, m);
    }
    return m;
  }

  private glow(color: number): THREE.MeshBasicMaterial {
    const key = `g${color}`;
    let m = this.mats.get(key);
    if (!m) {
      m = additive(hot(color, 0.9));
      this.mats.set(key, m);
    }
    return m;
  }

  /** A bright two-sided color for open shells (a funnel of fire). */
  private flame(color: number): THREE.MeshBasicMaterial {
    const key = `f${color}`;
    let m = this.mats.get(key);
    if (!m) {
      m = new THREE.MeshBasicMaterial({ color: hot(color, 2.3), toneMapped: false, side: THREE.DoubleSide });
      this.mats.set(key, m);
    }
    return m;
  }

  /** A see-through color of its own, so a zone can fade it. */
  private haze(color: number, opacity: number): THREE.MeshBasicMaterial {
    return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  }

  private part(material: THREE.Material, w: number, h: number, d: number, x = 0, y = 0, z = 0): THREE.Mesh {
    const m = new THREE.Mesh(this.geo.box, material);
    m.scale.set(w, h, d);
    m.position.set(x, y, z);
    return m;
  }

  private shot(color: number, w: number, h: number, l: number, sparks = 0): (p: Projectile) => ProjectileView {
    return () => {
      const object = this.part(this.solid(color), w, h, l);
      if (sparks === 0) return { object };
      return { object, update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, color, sparks, 4, 0.3) };
    };
  }

  private ball(color: number, sparks: number): (p: Projectile) => ProjectileView {
    return (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(this.geo.sphere, this.solid(color, 3));
      core.scale.setScalar(p.radius * 0.6);
      const shell = new THREE.Mesh(this.geo.sphere, this.glow(color));
      shell.scale.setScalar(p.radius * 1.1);
      g.add(core, shell);
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, color, sparks, 5, 0.4) };
    };
  }

  private beast(shape: "shark" | "jelly" | "whale", color: number): (p: Projectile) => ProjectileView {
    return (p) => {
      const g = new THREE.Group();
      const body = this.solid(color, 1.1);
      const pale = this.solid(0xe2e8f0, 1.2);
      if (shape === "shark") {
        g.add(
          this.part(body, 0.7, 0.7, 2.4),
          this.part(body, 0.1, 0.6, 0.6, 0, 0.6, 0),
          this.part(body, 0.1, 0.8, 0.4, 0, 0.1, -1.4),
          this.part(pale, 0.6, 0.12, 0.7, 0, -0.3, 0.9),
        );
      } else if (shape === "jelly") {
        g.add(this.part(body, 1.4, 0.9, 1.4, 0, 0.3, 0));
        for (const [x, z] of [
          [-0.4, -0.4],
          [0.4, -0.4],
          [-0.4, 0.4],
          [0.4, 0.4],
        ] as const)
          g.add(this.part(this.glow(color), 0.14, 1.1, 0.14, x, -0.7, z));
      } else {
        g.add(
          this.part(body, 1.3, 1.1, 2.6),
          this.part(body, 1.7, 0.15, 0.6, 0, 0.1, -1.6),
          this.part(pale, 1.1, 0.3, 2.2, 0, -0.5, 0.1),
        );
      }
      g.scale.setScalar(p.radius);
      return {
        object: g,
        update: (pr, time, fx) => {
          g.rotation.z = Math.sin(time * 10) * 0.15;
          fx.sparks(pr.x, 0.3, pr.z, 0x7dd3fc, 2, 5, 0.4);
        },
      };
    };
  }
  private geo = {
    needle: new THREE.BoxGeometry(0.09, 0.09, 1.2),
    sphere: new THREE.SphereGeometry(1, 8, 6),
    box: new THREE.BoxGeometry(1, 1, 1),
    disc: new THREE.CircleGeometry(1, 40),
    hoop: new THREE.RingGeometry(0.8, 1, 32),
    funnel: new THREE.CylinderGeometry(1, 0.8, 1, 10, 1, true),
  };

  private get builderContext(): FxBuilderContext {
    return {
      geo: this.geo,
      shared: this.shared,
      solid: this.solid.bind(this),
      glow: this.glow.bind(this),
      flame: this.flame.bind(this),
      haze: this.haze.bind(this),
      part: this.part.bind(this),
      shot: this.shot.bind(this),
      ball: this.ball.bind(this),
      beast: this.beast.bind(this),
      sparks: this.sparks.bind(this),
    };
  }

  projectileViews: Record<string, (p: Projectile) => ProjectileView> = createProjectileViews(this.builderContext);
  zoneViews: Record<string, (z: Zone) => ZoneView> = createZoneViews(this.builderContext);

  constructor(private layer: HTMLElement | null, quality: FxQuality = "alta") {
    this.applyQuality(quality);

    // Slash arcs: a 2.3 rad fan in front (+Z), and a full ring for spins.
    const fan = new THREE.RingGeometry(0.5, 1, 28, 1, -Math.PI / 2 - 1.15, 2.3);
    const full = new THREE.RingGeometry(0.5, 1, 48);
    const thin = new THREE.RingGeometry(0.86, 1, 56);
    for (let i = 0; i < 12; i++) this.arcs.push(this.pooled(new THREE.Mesh(fan, additive()), true));
    for (let i = 0; i < 8; i++) this.fullArcs.push(this.pooled(new THREE.Mesh(full, additive()), true));
    for (let i = 0; i < 12; i++) this.rings.push(this.pooled(new THREE.Mesh(thin, additive()), true));
    for (let i = 0; i < 4; i++) this.spheres.push(this.pooled(new THREE.Mesh(this.geo.sphere, additive()), false));
    for (let i = 0; i < 3; i++) {
      const bolt = this.pooled(new THREE.Mesh(this.geo.box, additive()), false);
      this.bolts.push(bolt);
    }

    const pmat = new THREE.MeshBasicMaterial({ toneMapped: false });
    this.particles = new THREE.InstancedMesh(this.geo.box, pmat, PARTICLES);
    this.particles.frustumCulled = false;
    this.particles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const c = new THREE.Color(1, 1, 1);
    this.s3.setScalar(0);
    this.m4.compose(this.v3.set(0, -50, 0), this.q, this.s3);
    for (let i = 0; i < PARTICLES; i++) {
      this.particles.setColorAt(i, c);
      this.particles.setMatrixAt(i, this.m4);
    }
    this.particles.count = this.particleLimit;
    this.group.add(this.particles);
    this.initialized = true;

    // Draw one of everything for the first frames so no shader compiles mid-fight.
    for (const m of [...this.arcs, ...this.fullArcs, ...this.rings, ...this.spheres, ...this.bolts]) {
      m.visible = true;
      m.scale.setScalar(0.01);
      m.position.y = 0.5 + this.group.children.indexOf(m) * 0.05;
    }
    const dummyP: Projectile = {
      id: -1,
      kind: "",
      ownerId: -1,
      team: 0,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vz: 1,
      radius: 1,
      damage: 0,
      kb: 0,
      life: 1,
      pierce: false,
      tickInterval: 0,
      tickAcc: 0,
      hitIds: [],
      color: 0xffffff,
    };
    for (const build of Object.values(this.projectileViews)) this.warm.add(build(dummyP).object);
    const dummyZ: Zone = {
      id: -1,
      kind: "",
      ownerId: -1,
      team: 0,
      x: 0,
      z: 0,
      yaw: 0,
      radius: 1,
      life: 1,
      dur: 1,
      interval: 1,
      acc: 0,
      color: 0xffffff,
      onTick: () => {},
    };
    for (const build of Object.values(this.zoneViews)) this.warm.add(build(dummyZ).object);
    this.warm.add(new THREE.Mesh(this.geo.sphere, this.shared.generic));
    this.warm.scale.setScalar(0.02);
    this.warm.position.set(0, 1, 0);
    this.group.add(this.warm);

    if (layer) {
      for (let i = 0; i < 16; i++) {
        const el = document.createElement("div");
        el.className = "dmg-number";
        el.style.opacity = "0";
        layer.appendChild(el);
        this.numbers.push({ el, t: 0, x: 0, y: 0, z: 0 });
      }
    }
  }

  private pooled(mesh: THREE.Mesh, flat: boolean): THREE.Mesh {
    if (flat) mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return mesh;
  }

  private take(pool: THREE.Mesh[]): THREE.Mesh | undefined {
    return pool.find((m) => !this.pulses.some((p) => p.mesh === m)) ?? pool[0];
  }

  private pulse(
    mesh: THREE.Mesh | undefined,
    kind: Pulse["kind"],
    color: number,
    dur: number,
    from: number,
    to: number,
    gain = 2,
  ): THREE.Mesh | undefined {
    if (!mesh) return undefined;
    this.pulses = this.pulses.filter((p) => p.mesh !== mesh);
    const material = mesh.material as THREE.MeshBasicMaterial;
    material.color.copy(hot(color, gain));
    material.opacity = 1;
    material.transparent = true;
    mesh.visible = true;
    this.pulses.push({ mesh, t: 0, dur, from, to, kind });
    return mesh;
  }

  slash(
    x: number,
    y: number,
    z: number,
    yaw: number,
    range: number,
    arc: number,
    color: number,
    accent = 0xffffff,
  ): void {
    const full = arc >= 3;
    const mesh = this.pulse(
      this.take(full ? this.fullArcs : this.arcs),
      "arc",
      color,
      full ? 0.32 : 0.22,
      range * 0.7,
      range * 1.08,
    );
    if (!mesh) return;
    const orient = (layer: THREE.Mesh, height: number): void => {
      layer.position.set(x, height, z);
      layer.rotation.set(-Math.PI / 2, 0, 0);
      // The fan is modelled toward -Y of the ring, which is +Z once laid flat.
      layer.rotation.order = "YXZ";
      layer.rotation.y = yaw;
    };
    orient(mesh, y + 1.1);

    // A short white inner edge makes every swing read clearly, even on mobile.
    const inner = this.pulse(
      this.take(full ? this.fullArcs : this.arcs),
      "arc",
      accent,
      full ? 0.2 : 0.14,
      range * 0.78,
      range * 0.98,
      1.7,
    );
    if (inner) orient(inner, y + 1.12);
  }

  ring(x: number, z: number, radius: number, color: number, dur = 0.45): void {
    const mesh = this.pulse(this.take(this.rings), "ring", color, dur, radius * 0.15, radius);
    if (mesh) mesh.position.set(x, 0.09 + this.rings.indexOf(mesh) * 0.012, z);
  }

  blast(x: number, y: number, z: number, radius: number, color: number): void {
    const mesh = this.pulse(this.take(this.spheres), "sphere", color, 0.4, radius * 0.2, radius, 1.4);
    if (mesh) mesh.position.set(x, y, z);
    // Two expanding shockwaves create a readable outer rim and a hot inner core.
    this.ring(x, z, radius * 1.16, color, 0.52);
    this.ring(x, z, radius * 0.66, 0xffffff, 0.32);
    this.sparks(x, y, z, color, 46, 16, 0.8);
  }

  impact(
    x: number,
    y: number,
    z: number,
    color: number,
    amount: number,
    heavy: boolean,
    profile: FxCharacterProfile,
  ): void {
    const radius = Math.min(1.15, 0.55 + Math.max(0, amount) * 0.025) * profile.impactRadius;

    if (heavy) {
      this.blast(x, y, z, radius, color);
      this.ring(x, z, radius * profile.ringScale, profile.accent, 0.38);
      this.sparks(x, y, z, profile.accent, profile.accentSparks * 2, profile.sparkSpeed, 0.42, -5);
      return;
    }

    this.ring(x, z, 0.55 * profile.ringScale, color, 0.16);
    this.ring(x, z, 0.42 * profile.ringScale, profile.accent, 0.22);
    const count = Math.min(26, 5 + Math.round(Math.max(0, amount))) * profile.sparkScale;
    this.sparks(x, y, z, color, count, profile.sparkSpeed, 0.5);
    this.sparks(x, y, z, profile.accent, profile.accentSparks, profile.sparkSpeed * 0.8, 0.38, -4);
  }

  bolt(x: number, z: number, color: number): void {
    const mesh = this.pulse(this.take(this.bolts), "bolt", color, 0.28, 1, 0.1, 3);
    if (mesh) mesh.position.set(x, 9, z);
    this.ring(x, z, 3.5, color, 0.35);
    this.sparks(x, 1.2, z, color, 30, 11, 0.6);
  }

  sparks(
    x: number,
    y: number,
    z: number,
    color: number,
    count: number,
    speed: number,
    life: number,
    gravity = 18,
  ): void {
    const requested = Math.ceil(Math.max(0, count) * this.particleScale);
    const available = Math.max(0, this.particleFrameLimit - this.frameParticles);
    const emitted = Math.min(requested, available);
    if (emitted <= 0) return;

    const c = hot(color, 2.4);
    for (let i = 0; i < emitted; i++) {
      const k = this.cursor;
      this.cursor = (this.cursor + 1) % this.particleLimit;
      const a = Math.random() * Math.PI * 2;
      const up = Math.random() * 1.2 - 0.2;
      const v = speed * (0.35 + Math.random() * 0.65);
      this.pp[k * 3] = x;
      this.pp[k * 3 + 1] = y;
      this.pp[k * 3 + 2] = z;
      this.pv[k * 3] = Math.sin(a) * v;
      this.pv[k * 3 + 1] = up * v;
      this.pv[k * 3 + 2] = Math.cos(a) * v;
      this.pl[k] = life * (0.5 + Math.random() * 0.5);
      this.pm[k] = this.pl[k] ?? life;
      this.ps[k] = 0.08 + Math.random() * 0.12;
      this.pg[k] = gravity;
      this.particles.setColorAt(k, c);
    }
    this.frameParticles += emitted;
    if (this.particles.instanceColor) this.particles.instanceColor.needsUpdate = true;
  }

  number(x: number, y: number, z: number, text: string, color: string, big: boolean): void {
    let slot = this.numbers.find((n) => n.t <= 0);
    if (!slot) slot = this.numbers.reduce((a, b) => (a.t < b.t ? a : b), this.numbers[0]!);
    if (!slot) return;
    slot.t = 0.9;
    slot.x = x + (Math.random() - 0.5) * 0.8;
    slot.y = y + 1.1;
    slot.z = z + (Math.random() - 0.5) * 0.8;
    slot.el.textContent = text;
    slot.el.style.color = color;
    slot.el.style.fontSize = big ? "30px" : "20px";
  }

  private m4 = new THREE.Matrix4();
  private v3 = new THREE.Vector3();
  private q = new THREE.Quaternion();
  private s3 = new THREE.Vector3();

  update(world: World, time: number, dt: number, camera: THREE.Camera, width: number, height: number): void {
    if (this.warmFrames > 0) {
      this.warmFrames -= 1;
      if (this.warmFrames === 0) {
        this.group.remove(this.warm);
        this.release(this.warm);
        this.warm.clear();
        for (const m of [...this.arcs, ...this.fullArcs, ...this.rings, ...this.spheres, ...this.bolts]) {
          if (!this.pulses.some((p) => p.mesh === m)) m.visible = false;
        }
      }
    }

    // Pulses.
    for (const p of this.pulses) {
      p.t += dt;
      const k = Math.min(1, p.t / p.dur);
      const e = 1 - (1 - k) * (1 - k);
      const size = p.from + (p.to - p.from) * e;
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - k) * (p.kind === "sphere" ? 0.7 : 0.95);
      if (p.kind === "bolt") p.mesh.scale.set(0.5 * (1 - k) + 0.1, 18, 0.5 * (1 - k) + 0.1);
      else p.mesh.scale.setScalar(size);
      if (k >= 1) p.mesh.visible = false;
    }
    this.pulses = this.pulses.filter((p) => p.t < p.dur);

    // Particles.
    for (let i = 0; i < this.particleLimit; i++) {
      const life = this.pl[i] ?? 0;
      if (life <= 0) {
        this.s3.setScalar(0);
        this.m4.compose(this.v3.set(0, -50, 0), this.q, this.s3);
      } else {
        const i3 = i * 3;
        this.pv[i3 + 1] = (this.pv[i3 + 1] ?? 0) - (this.pg[i] ?? 0) * dt;
        this.pp[i3] = (this.pp[i3] ?? 0) + (this.pv[i3] ?? 0) * dt;
        this.pp[i3 + 1] = (this.pp[i3 + 1] ?? 0) + (this.pv[i3 + 1] ?? 0) * dt;
        this.pp[i3 + 2] = (this.pp[i3 + 2] ?? 0) + (this.pv[i3 + 2] ?? 0) * dt;
        if ((this.pp[i3 + 1] ?? 0) < 0.05) {
          this.pp[i3 + 1] = 0.05;
          this.pv[i3 + 1] = Math.abs(this.pv[i3 + 1] ?? 0) * 0.35;
        }
        this.pl[i] = life - dt;
        const s = (this.ps[i] ?? 0.1) * Math.min(1, (life / (this.pm[i] ?? 1)) * 1.6);
        this.s3.setScalar(s);
        this.m4.compose(this.v3.set(this.pp[i3] ?? 0, this.pp[i3 + 1] ?? 0, this.pp[i3 + 2] ?? 0), this.q, this.s3);
      }
      this.particles.setMatrixAt(i, this.m4);
    }
    this.particles.instanceMatrix.needsUpdate = true;

    // Projectiles.
    const liveP = new Set<number>();
    for (const p of world.projectiles) {
      liveP.add(p.id);
      let view = this.projectiles.get(p.id);
      if (!view) {
        const build = this.projectileViews[p.kind];
        view = build ? build(p) : { object: new THREE.Mesh(this.geo.sphere, this.shared.generic) };
        if (!build) view.object.scale.setScalar(p.radius);
        this.projectiles.set(p.id, view);
        this.group.add(view.object);
      }
      view.object.position.set(p.x, p.y, p.z);
      view.object.rotation.order = "YXZ";
      view.object.rotation.y = Math.atan2(p.vx, p.vz);
      view.object.rotation.x = -Math.atan2(p.vy ?? 0, Math.hypot(p.vx, p.vz));

      view.update?.(p, time, this);
    }
    for (const [id, view] of this.projectiles) {
      if (liveP.has(id)) continue;
      this.sparks(view.object.position.x, view.object.position.y, view.object.position.z, 0xffffff, 6, 5, 0.25);
      this.group.remove(view.object);
      this.release(view.object);
      this.projectiles.delete(id);
    }

    // Zones.
    const liveZ = new Set<number>();
    for (const z of world.zones) {
      liveZ.add(z.id);
      let view = this.zones.get(z.id);
      if (!view) {
        const build = this.zoneViews[z.kind];
        if (!build) continue;
        view = build(z);
        this.zones.set(z.id, view);
        this.group.add(view.object);
      }
      view.object.position.set(z.x, 0, z.z);
      view.object.rotation.y = z.yaw;
      view.update(z, time);
    }
    for (const [id, view] of this.zones) {
      if (liveZ.has(id)) continue;
      this.group.remove(view.object);
      this.release(view.object);
      this.zones.delete(id);
    }

    // Floating numbers.
    for (const n of this.numbers) {
      if (n.t <= 0) continue;
      n.t -= dt;
      n.y += dt * 1.6;
      this.v3.set(n.x, n.y, n.z).project(camera);
      const visible = n.t > 0 && this.v3.z < 1;
      n.el.style.opacity = visible ? String(Math.min(1, n.t * 3)) : "0";
      if (visible) {
        const sx = (this.v3.x * 0.5 + 0.5) * width;
        const sy = (-this.v3.y * 0.5 + 0.5) * height;
        n.el.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) translate(-50%, -50%) scale(${(0.8 + Math.min(1, (0.9 - n.t) * 6) * 0.3).toFixed(2)})`;
      }
    }
  }

  /** Release only per-view materials. Geometry and the color pools belong to Fx. */
  private release(object: THREE.Object3D): void {
    const shared = new Set<THREE.Material>([...Object.values(this.shared), ...this.mats.values()]);
    const disposed = new Set<THREE.Material>();
    object.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const mat of mats) {
        if (!shared.has(mat) && !disposed.has(mat)) {
          mat.dispose();
          disposed.add(mat);
        }
      }
    });
  }

  clear(): void {
    for (const view of this.projectiles.values()) {
      this.group.remove(view.object);
      this.release(view.object);
    }
    this.projectiles.clear();
    for (const view of this.zones.values()) {
      this.group.remove(view.object);
      this.release(view.object);
    }
    this.zones.clear();

    // A new round must not inherit the previous round's trails or impact flashes.
    this.pulses.forEach((pulse) => {
      pulse.mesh.visible = false;
      (pulse.mesh.material as THREE.MeshBasicMaterial).opacity = 0;
    });
    this.pulses = [];
    this.pl.fill(0);
    this.pp.fill(0);
    this.pv.fill(0);
    this.cursor = 0;
    this.frameParticles = 0;
    this.s3.setScalar(0);
    this.m4.compose(this.v3.set(0, -50, 0), this.q, this.s3);
    for (let i = 0; i < PARTICLES; i++) this.particles.setMatrixAt(i, this.m4);
    this.particles.instanceMatrix.needsUpdate = true;
    for (const n of this.numbers) {
      n.t = 0;
      n.el.style.opacity = "0";
    }
  }

  dispose(): void {
    this.clear();
    if (this.warm.children.length > 0) {
      this.group.remove(this.warm);
      this.release(this.warm);
      this.warm.clear();
    }
    for (const n of this.numbers) n.el.remove();
    this.group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) m.dispose();
    });
    for (const g of Object.values(this.geo)) g.dispose();
    for (const m of Object.values(this.shared)) m.dispose();
    for (const m of this.mats.values()) m.dispose();
  }
}
