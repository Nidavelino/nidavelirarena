import * as THREE from "three";
import type { Projectile, World, Zone } from "../sim/types";
import { getFxBudget, type FxQuality } from "./fx/quality";
import type { FxCharacterProfile } from "./fx/characters";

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

interface ProjectileView {
  object: THREE.Object3D;
  update?: (p: Projectile, time: number, fx: Fx) => void;
}

interface ZoneView {
  object: THREE.Object3D;
  update: (z: Zone, time: number) => void;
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

  projectileViews: Record<string, (p: Projectile) => ProjectileView> = {
    needle: () => ({ object: new THREE.Mesh(this.geo.needle, this.shared.needle) }),
    sniper: this.shot(0xfff1a8, 0.08, 0.08, 2.6),
    laser: this.shot(0xff3344, 0.14, 0.14, 2.2),
    bullet: this.shot(0xffd27a, 0.1, 0.1, 0.7),
    arrow: this.shot(0xa7f3d0, 0.07, 0.07, 1.3),
    dagger: this.shot(0xe5e7eb, 0.06, 0.2, 0.7),
    icespike: this.shot(0x9be7ff, 0.25, 0.25, 1.4, 1),
    icelance: this.shot(0xbfefff, 0.3, 0.3, 3.2, 2),
    "ice-lance": this.shot(0x7dd3fc, 0.18, 0.18, 2.6, 1.4),
    shock: this.shot(0xfff27a, 0.2, 0.2, 1.2, 2),
    fireball: this.ball(0xff7a1a, 3),
    bluefire: this.ball(0x38bdf8, 3),
    bluepellet: this.shot(0x7dd3fc, 0.24, 0.24, 0.7, 1),
    lion: (p) => {
      // A lion of blood: mane, muzzle and a jaw that snaps as it lunges.
      const g = new THREE.Group();
      const blood = this.solid(0xb3122e, 1.3);
      const dark = this.solid(0x5a0a18, 1);
      const bright = this.solid(0xff2d55, 2.6);
      g.add(
        this.part(dark, 1.5, 1.5, 0.5, 0, 0, -0.25),
        this.part(blood, 1.0, 1.0, 0.9, 0, 0, 0.2),
        this.part(blood, 0.6, 0.45, 0.6, 0, -0.05, 0.85),
      );
      for (const x of [-0.26, 0.26])
        g.add(this.part(bright, 0.16, 0.12, 0.06, x, 0.2, 0.67), this.part(dark, 0.3, 0.3, 0.2, x * 1.9, 0.62, -0.1));
      const jaw = new THREE.Group();
      jaw.position.set(0, -0.3, 0.5);
      jaw.add(this.part(blood, 0.55, 0.14, 0.7, 0, 0, 0.3));
      for (const x of [-0.2, 0.2]) jaw.add(this.part(bright, 0.08, 0.2, 0.08, x, 0.14, 0.58));
      g.add(jaw);
      for (let i = 0; i < 4; i++) g.add(this.part(dark, 0.3 - i * 0.05, 0.3 - i * 0.05, 0.5, 0, -0.1, -0.7 - i * 0.45));
      g.add(this.part(bright, 0.34, 0.34, 0.34, 0, -0.1, -2.5));
      const mane = this.part(blood, 1.5, 1.5, 0.4, 0, 0, -0.3);
      mane.rotation.z = Math.PI / 4;
      g.add(mane);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        const tuft = this.part(i % 2 ? bright : blood, 0.26, 0.6, 0.26, Math.sin(a) * 1.0, Math.cos(a) * 1.0, -0.3);
        tuft.rotation.z = -a;
        g.add(tuft);
      }
      g.scale.setScalar(p.radius * 0.85);
      return {
        object: g,
        update: (pr, time, fx) => {
          jaw.rotation.x = 0.35 + Math.sin(time * 40) * 0.35;
          fx.sparks(pr.x, pr.y, pr.z, 0xff2d55, 3, 5, 0.35);
        },
      };
    },
    firetornado: (p) => {
      const g = new THREE.Group();
      const rings: THREE.Mesh[] = [];
      // A funnel: open rings that widen with height, each turning at its own pace.
      for (let i = 0; i < 8; i++) {
        const ring = new THREE.Mesh(this.geo.funnel, i % 2 ? this.flame(0xff7a1a) : this.flame(0xffc233));
        ring.position.y = -1.4 + i * 0.7;
        g.add(ring);
        rings.push(ring);
      }
      const core = this.part(this.glow(0xff652d), 0.5, 5.6, 0.5, 0, 1.2, 0);
      g.add(core);
      return {
        object: g,
        update: (pr, time, fx) => {
          for (let i = 0; i < rings.length; i++) {
            const ring = rings[i];
            if (!ring) continue;
            const w = pr.radius * (0.22 + i * 0.12);
            ring.scale.set(w, 0.72, w);
            ring.rotation.y = time * (9 - i * 0.6) + i;
            ring.position.x = Math.sin(time * 5 + i * 0.8) * 0.25 * i * 0.3;
            ring.position.z = Math.cos(time * 5 + i * 0.8) * 0.25 * i * 0.3;
          }
          g.rotation.y = -Math.atan2(pr.vx, pr.vz);
          fx.sparks(pr.x, 0.5 + Math.random() * 4, pr.z, 0xff7a1a, 4, 9, 0.5, -4);
        },
      };
    },
    "water-laser": this.shot(0x38bdf8, 0.14, 0.14, 2.5),
    "poison-orb": this.ball(0x4ade80, 1.4),
    hawk: () => {
      const g = new THREE.Group();
      const brown = this.solid(0x78350f, 1);
      g.add(this.part(brown, 0.4, 0.35, 0.85), this.part(this.solid(0xfbbf24, 1), 0.16, 0.16, 0.3, 0, 0, 0.55));
      const wings = [-1, 1].map((side) => {
        const wing = this.part(brown, 1.05, 0.08, 0.5, side * 0.65, 0, 0);
        g.add(wing);
        return wing;
      });
      return { object: g, update: (_p, time) => { wings.forEach((wing, i) => { wing.rotation.z = Math.sin(time * 15) * (i ? -0.35 : 0.35); }); } };
    },
    komodo: () => {
      const g = new THREE.Group();
      const green = this.solid(0x365314, 1);
      g.add(this.part(green, 0.6, 0.35, 1.2), this.part(green, 0.4, 0.25, 0.5, 0, 0, 0.75), this.part(green, 0.16, 0.14, 0.8, 0, 0, -0.85));
      for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) g.add(this.part(green, 0.35, 0.1, 0.2, x, -0.16, z));
      return { object: g };
    },
    titanoboa: () => {
      const g = new THREE.Group();
      const green = this.solid(0x15803d, 1);
      const segments = Array.from({ length: 8 }, (_, i) => {
        const segment = this.part(green, 0.6 - i * 0.045, 0.45 - i * 0.035, 0.45, 0, 0, 0.8 - i * 0.4);
        g.add(segment);
        return segment;
      });
      g.add(this.part(this.solid(0xfbbf24, 1), 0.08, 0.08, 0.08, -0.2, 0.15, 1), this.part(this.solid(0xfbbf24, 1), 0.08, 0.08, 0.08, 0.2, 0.15, 1));
      return { object: g, update: (_p, time) => { segments.forEach((segment, i) => { segment.position.x = Math.sin(time * 7 + i * 0.65) * i * 0.06; }); } };
    },
    shark: this.beast("shark", 0x64748b),
    jelly: this.beast("jelly", 0xf0abfc),
    whale: this.beast("whale", 0x1e40af),
    blackcat: (p) => {
      const g = new THREE.Group();
      const fur = this.solid(0x08070d, 0.85);
      const shadow = this.haze(0x171321, 0.18);
      const eye = this.solid(0xc4a5ff, 3.2);
      const body = new THREE.Group();
      body.add(
        this.part(fur, 0.72, 0.42, 1.05, 0, 0, 0),
        this.part(fur, 0.38, 0.42, 0.42, 0, 0.16, 0.58),
        this.part(fur, 0.13, 0.3, 0.12, -0.14, 0.48, 0.62),
        this.part(fur, 0.13, 0.3, 0.12, 0.14, 0.48, 0.62),
        this.part(eye, 0.075, 0.055, 0.035, -0.1, 0.2, 0.79),
        this.part(eye, 0.075, 0.055, 0.035, 0.1, 0.2, 0.79),
      );
      const tail = new THREE.Group();
      tail.position.set(0, 0.05, -0.45);
      for (let i = 0; i < 5; i++) {
        const tuft = this.part(i % 2 ? shadow : fur, 0.16 - i * 0.018, 0.16 - i * 0.012, 0.34, 0, 0.02 + i * 0.055, -i * 0.2);
        tuft.rotation.x = -0.35;
        tail.add(tuft);
      }
      body.add(tail);
      const paws: THREE.Group[] = [];
      for (const x of [-0.22, 0.22]) for (const z of [-0.3, 0.34]) {
        const paw = new THREE.Group();
        paw.position.set(x, -0.16, z);
        paw.add(this.part(fur, 0.14, 0.34, 0.14, 0, -0.12, 0));
        body.add(paw);
        paws.push(paw);
      }
      g.add(body);
      const wisps: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) {
        const wisp = this.part(shadow, 0.22, 0.34, 0.22, Math.sin(i * 2.4) * 0.38, Math.cos(i * 1.8) * 0.24, -0.25 - i * 0.12);
        wisps.push(wisp);
        g.add(wisp);
      }
      g.scale.setScalar(p.radius * 1.15);
      return {
        object: g,
        update: (pr, time, fx) => {
          body.rotation.x = Math.sin(time * 13) * 0.08;
          body.rotation.z = Math.sin(time * 9) * 0.06;
          tail.rotation.y = Math.sin(time * 14) * 0.45;
          paws.forEach((paw, i) => { paw.rotation.x = Math.sin(time * 18 + i * Math.PI) * 0.55; });
          wisps.forEach((w, i) => {
            w.position.y = Math.cos(time * 5 + i) * 0.12;
            w.scale.setScalar(0.7 + Math.sin(time * 8 + i) * 0.2);
          });
          fx.sparks(pr.x, pr.y, pr.z, 0x211a2d, 1, 2, 0.2);
        },
      };
    },
    swarm: () => {
      const g = new THREE.Group();
      const bugs: THREE.Mesh[] = [];
      for (let i = 0; i < 16; i++) {
        const s = 0.16 + (i % 3) * 0.05;
        const b = this.part(i % 4 === 0 ? this.solid(0xff3b3b, 2.5) : this.solid(0x1a0a05, 1), s, s, s);
        g.add(b);
        bugs.push(b);
      }
      return {
        object: g,
        update: (pr, time) => {
          for (let i = 0; i < bugs.length; i++) {
            const b = bugs[i];
            if (!b) continue;
            const a = time * (3 + (i % 5)) + i * 1.7;
            const r = pr.radius * (0.35 + ((i * 29) % 60) / 100);
            b.position.set(Math.sin(a) * r, Math.sin(a * 1.3 + i) * r * 0.5, Math.cos(a * 0.9 + i) * r);
          }
        },
      };
    },
    wave: (p) => {
      const g = new THREE.Group();
      g.add(
        this.part(this.haze(0x3b82f6, 0.55), p.radius * 2, 1.6, 0.9, 0, -0.5, 0),
        this.part(this.solid(0xdbeafe, 1.6), p.radius * 2, 0.2, 0.5, 0, 0.35, 0.1),
      );
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, 0.4, pr.z, 0x7dd3fc, 3, 6, 0.4) };
    },
    blackwave: (p) => {
      const g = new THREE.Group();
      g.add(
        this.part(this.solid(0x12001f, 1), p.radius * 2, 1.7, 0.25),
        this.part(this.solid(0x9333ea, 1.2), p.radius * 2.1, 1.8, 0.08, 0, 0, -0.15),
      );
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0x9333ea, 2, 5, 0.4) };
    },
    lightarrow: () => {
      const g = new THREE.Group();
      g.add(
        this.part(this.solid(0xffffff, 2.2), 0.1, 0.1, 1.8),
        this.part(this.glow(0xfff3b0), 0.24, 0.24, 1.6, 0, 0, -0.1),
      );
      return {
        object: g,
        update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0xfff3b0, 2, 5, 0.35),
      };
    },
    lightlance: () => {
      const g = new THREE.Group();
      g.add(
        this.part(this.solid(0xffffff, 2.6), 0.18, 0.18, 3.8),
        this.part(this.solid(0xfff3b0, 2.0), 0.32, 0.32, 3.4, 0, 0, -0.1),
        this.part(this.glow(0xfde047), 0.56, 0.56, 3.0, 0, 0, -0.2),
      );
      return {
        object: g,
        update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0xfef08a, 4, 6, 0.35),
      };
    },

    moonwave: (p) => {
      // A crescent of moonlight standing on its edge.
      const g = new THREE.Group();
      g.add(
        this.part(this.solid(0x60a5fa, 2.2), p.radius * 2, 1.9, 0.14),
        this.part(this.solid(0xdbeafe, 2.6), p.radius * 1.5, 1.5, 0.1, 0, 0, 0.12),
        this.part(this.glow(0x60a5fa), p.radius * 2.4, 2.3, 0.3, 0, 0, -0.2),
      );
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0x93c5fd, 2, 5, 0.4) };
    },
    sandorb: (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(this.geo.sphere, this.solid(0x120e0b, 1));
      core.scale.setScalar(p.radius * 0.75);
      const shell = new THREE.Mesh(this.geo.sphere, this.glow(0xc9a66b));
      shell.scale.setScalar(p.radius * 1.15);
      g.add(core, shell);
      return {
        object: g,
        update: (pr, time, fx) => {
          shell.scale.setScalar(pr.radius * (1.1 + Math.sin(time * 9) * 0.12));
          fx.sparks(pr.x, pr.y, pr.z, 0xc9a66b, 2, 3, 0.5);
        },
      };
    },
    shadoworb: (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(this.geo.sphere, this.solid(0x09030f, 1));
      core.scale.setScalar(p.radius * 0.78);
      const aura = new THREE.Mesh(this.geo.sphere, this.haze(0x3b0764, 0.55));
      aura.scale.setScalar(p.radius * 1.18);
      const rim = new THREE.Mesh(this.geo.sphere, this.haze(0x7c3aed, 0.28));
      rim.scale.setScalar(p.radius * 1.32);
      g.add(core, aura, rim);
      return {
        object: g,
        update: (pr, time, fx) => {
          aura.scale.setScalar(pr.radius * (1.14 + Math.sin(time * 9) * 0.08));
          fx.sparks(pr.x, pr.y, pr.z, 0x581c87, 2, 3, 0.45);
        },
      };
    },

    sandbeam: () => {
      const g = new THREE.Group();
      g.add(
        this.part(this.solid(0x120e0b, 1), 0.34, 0.34, 4.5),
        this.part(this.solid(0xc9a66b, 2.2), 0.1, 0.1, 4.8),
        this.part(this.glow(0xc9a66b), 0.6, 0.6, 4.2),
      );
      return { object: g, update: (pr, _t, fx) => fx.sparks(pr.x, pr.y, pr.z, 0xc9a66b, 3, 4, 0.4) };
    },
    orb: (p) => {
      const g = new THREE.Group();
      const core = new THREE.Mesh(this.geo.sphere, this.shared.orbCore);
      core.scale.setScalar(p.radius * 0.5);
      const shell = new THREE.Mesh(this.geo.sphere, this.shared.orbShell);
      shell.scale.setScalar(p.radius);
      const arcs = new THREE.Group();
      for (let i = 0; i < 6; i++) {
        const b = new THREE.Mesh(this.geo.box, this.shared.orbCore);
        b.scale.set(0.12, 0.12, p.radius * 1.5);
        b.rotation.set(i * 1.1, i * 2.3, i * 0.7);
        arcs.add(b);
      }
      g.add(core, shell, arcs);
      return {
        object: g,
        update: (pr, time, fx) => {
          arcs.rotation.set(time * 9, time * 7, time * 5);
          core.scale.setScalar(pr.radius * (0.5 + Math.sin(time * 40) * 0.06));
          fx.sparks(pr.x, pr.y, pr.z, pr.color, 2, 7, 0.35);
        },
      };
    },
  };

  zoneViews: Record<string, (z: Zone) => ZoneView> = {
    ice: (z) => {
      const g = new THREE.Group();
      const floor = new THREE.Mesh(this.geo.disc, this.haze(0x7dd3fc, 0.24));
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.035;
      floor.scale.setScalar(z.radius);
      g.add(floor);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const shard = this.part(
          this.shared.ice,
          0.18,
          0.6,
          0.18,
          Math.sin(a) * z.radius * 0.8,
          0.3,
          Math.cos(a) * z.radius * 0.8,
        );
        shard.rotation.z = 0.25;
        g.add(shard);
      }
      return {
        object: g,
        update: (zn) => {
          g.scale.setScalar(Math.min(1, zn.life / 0.4));
        },
      };
    },
    demonseed: (z) => {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(this.geo.hoop, this.glow(0xef4444));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;
      g.add(ring);
      const crystal = this.part(this.solid(0x991b1b, 1), 0.35, 0.55, 0.35, 0, 0.2, 0);
      g.add(crystal);
      return {
        object: g,
        update: (zn, time) => {
          crystal.rotation.y = time * 2;
          crystal.scale.y = 0.55 + (1 - zn.life / zn.dur) * 0.9;
          ring.rotation.z = time;
        },
      };
    },
    icerain: (z) => {
      const g = new THREE.Group();
      const mat = this.glow(0x9be7ff);
      const ring = new THREE.Mesh(this.geo.hoop, mat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.1;
      ring.scale.setScalar(z.radius);
      g.add(ring);
      const arrows = new THREE.InstancedMesh(this.geo.box, this.solid(0x9be7ff, 1.3), 24);
      arrows.frustumCulled = false;
      arrows.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      g.add(arrows);
      const matrix = new THREE.Matrix4();
      const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -0.12));
      const position = new THREE.Vector3();
      const scale = new THREE.Vector3(0.11, 1.3, 0.11);
      return {
        object: g,
        update: (zn, time) => {
          const age = zn.dur - zn.life;
          mat.opacity = 0.5 + Math.sin(time * 7) * 0.15;
          arrows.visible = age > 0.6;
          for (let i = 0; i < 24; i++) {
            const a = i * 2.399,
              r = zn.radius * Math.sqrt((i + 0.5) / 24) * 0.92;
            position.set(Math.sin(a) * r, 7 - ((age * 6 + i * 0.37) % 7), Math.cos(a) * r);
            matrix.compose(position, rotation, scale);
            arrows.setMatrixAt(i, matrix);
          }
          arrows.instanceMatrix.needsUpdate = true;
        },
      };
    },
    mist: (z) => {
      const g = new THREE.Group();
      const disc = new THREE.Mesh(this.geo.disc, this.shared.mistDisc.clone());
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.06;
      disc.scale.setScalar(z.radius);
      g.add(disc);
      const shards: THREE.Mesh[] = [];
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + (i % 3) * 0.4;
        const d = z.radius * (0.25 + ((i * 37) % 70) / 100);
        const shard = new THREE.Mesh(this.geo.box, this.shared.shard);
        shard.scale.set(0.3, 0.9 + (i % 4) * 0.5, 0.3);
        shard.position.set(Math.sin(a) * d, 0.3, Math.cos(a) * d);
        shard.rotation.set(0.3 * Math.sin(i), i, 0.3 * Math.cos(i));
        shard.castShadow = true;
        g.add(shard);
        shards.push(shard);
      }
      const puffMat = this.shared.mistPuff.clone();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const puff = new THREE.Mesh(this.geo.box, puffMat);
        puff.scale.set(2.8, 1.0, 2.8);
        puff.position.set(Math.sin(a) * z.radius * 0.55, 0.7 + (i % 3) * 0.35, Math.cos(a) * z.radius * 0.55);
        g.add(puff);
        puffs.push(puff);
      }
      return {
        object: g,
        update: (zn, time) => {
          const fade = Math.min(1, zn.life / 0.6, (zn.dur - zn.life) / 0.3);
          (disc.material as THREE.MeshBasicMaterial).opacity = 0.4 * fade;
          puffMat.opacity = 0.09 * fade;
          for (let i = 0; i < shards.length; i++) {
            const s = shards[i];
            if (s) s.position.y = (0.2 + Math.abs(Math.sin(time * 1.3 + i)) * 0.5) * fade;
          }
          for (let i = 0; i < puffs.length; i++) {
            const pf = puffs[i];
            if (pf) pf.rotation.y = time * 0.3 + i;
          }
          g.rotation.y = time * 0.12;
        },
      };
    },

    "black-smoke": (z) => {
      const g = new THREE.Group();
      const mat = this.haze(0x08070d, 0.62);
      const disc = new THREE.Mesh(this.geo.disc, mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.06;
      disc.scale.setScalar(z.radius * 0.72);
      g.add(disc);
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const puff = this.part(
          mat, 1.15, 0.85, 1.15,
          Math.sin(a) * z.radius * 0.42,
          0.35 + (i % 3) * 0.22,
          Math.cos(a) * z.radius * 0.42,
        );
        g.add(puff);
        puffs.push(puff);
      }
      return {
        object: g,
        update: (zn, time) => {
          const fade = Math.min(1, zn.life / 0.18, (zn.dur - zn.life) / 0.16);
          mat.opacity = 0.62 * Math.max(0, fade);
          puffs.forEach((puff, i) => {
            puff.position.y = 0.3 + (i % 3) * 0.18 + Math.sin(time * 9 + i) * 0.09;
            puff.scale.setScalar(0.75 + Math.sin(time * 8 + i) * 0.16);
          });
          g.rotation.y = time * 0.7;
        },
      };
    },
    smoke: (z) => {
      const g = new THREE.Group();
      const mat = this.haze(0xd4d4d8, 0.2);
      const puffs: THREE.Mesh[] = [];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const d = i % 3 === 0 ? 0.15 : 0.62;
        const puff = this.part(
          mat,
          3.4,
          1.8,
          3.4,
          Math.sin(a) * z.radius * d,
          1 + (i % 3) * 0.6,
          Math.cos(a) * z.radius * d,
        );
        g.add(puff);
        puffs.push(puff);
      }
      return {
        object: g,
        update: (zn, time) => {
          mat.opacity = 0.2 * Math.min(1, zn.life / 0.6, (zn.dur - zn.life) / 0.3);
          for (let i = 0; i < puffs.length; i++) {
            const pf = puffs[i];
            if (pf) pf.rotation.y = time * 0.4 + i;
          }
          g.rotation.y = time * 0.15;
        },
      };
    },
    fire: (z) => {
      const g = new THREE.Group();
      const mat = this.haze(0xff5a1a, 0.35);
      const disc = new THREE.Mesh(this.geo.disc, mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.08;
      disc.scale.setScalar(z.radius);
      g.add(disc);
      const flames: THREE.Mesh[] = [];
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4;
        const d = z.radius * (0.2 + ((i * 37) % 70) / 100);
        const flame = this.part(
          this.solid(i % 2 ? 0xff7a1a : 0xffc233, 2.2),
          0.3,
          1,
          0.3,
          Math.sin(a) * d,
          0.5,
          Math.cos(a) * d,
        );
        g.add(flame);
        flames.push(flame);
      }
      return {
        object: g,
        update: (zn, time) => {
          const fade = Math.min(1, zn.life / 0.5, (zn.dur - zn.life) / 0.2);
          mat.opacity = 0.35 * fade;
          for (let i = 0; i < flames.length; i++) {
            const fl = flames[i];
            if (!fl) continue;
            fl.scale.y = (0.5 + Math.abs(Math.sin(time * 9 + i * 1.3)) * 1.1) * fade + 0.01;
            fl.position.y = fl.scale.y / 2;
          }
        },
      };
    },
    spikes: (z) => {
      const g = new THREE.Group();
      const spikes: THREE.Mesh[] = [];
      for (let i = 0; i < 18; i++) {
        const a = i * 2.4;
        const d = z.radius * Math.sqrt((i + 0.5) / 18);
        const spike = this.part(this.shared.metal, 0.22, 1.2, 0.22, Math.sin(a) * d, 0.6, Math.cos(a) * d);
        spike.rotation.set(Math.sin(i) * 0.25, i, Math.cos(i) * 0.25);
        spike.castShadow = true;
        g.add(spike);
        spikes.push(spike);
      }
      return {
        object: g,
        update: (zn) => {
          const rise = Math.min(1, zn.life / 0.3, (zn.dur - zn.life) / 0.15);
          for (let i = 0; i < spikes.length; i++) {
            const sp = spikes[i];
            if (!sp) continue;
            sp.scale.y = (0.9 + (i % 3) * 0.3) * rise + 0.01;
            sp.position.y = sp.scale.y / 2;
          }
        },
      };
    },
    ladder: () => {
      const g = new THREE.Group();
      const inner = new THREE.Group();
      inner.add(
        this.part(this.shared.metal, 0.12, 5, 0.12, -0.5, 2.5, 0),
        this.part(this.shared.metal, 0.12, 5, 0.12, 0.5, 2.5, 0),
      );
      for (let i = 0; i < 7; i++) inner.add(this.part(this.shared.metal, 1, 0.1, 0.1, 0, 0.5 + i * 0.65, 0));
      g.add(inner);
      return {
        object: g,
        update: (zn) => {
          inner.position.y = -5.2 + 5.2 * Math.min(1, (zn.dur - zn.life) / 0.3, zn.life / 0.4);
        },
      };
    },
    icewall: () => {
      const g = new THREE.Group();
      const pillars: THREE.Mesh[] = [];
      for (let i = 0; i < 7; i++) {
        const pillar = this.part(this.shared.ice, 0.7, 2, 0.6, (i - 3) * 0.72, 1, Math.abs(i - 3) * -0.18);
        pillar.rotation.y = i * 0.5;
        g.add(pillar);
        pillars.push(pillar);
      }
      return {
        object: g,
        update: (zn) => {
          const rise = Math.min(1, zn.life / 0.4, (zn.dur - zn.life) / 0.2);
          for (let i = 0; i < pillars.length; i++) {
            const pl = pillars[i];
            if (!pl) continue;
            pl.scale.y = (2.5 - Math.abs(i - 3) * 0.3) * rise + 0.01;
            pl.position.y = pl.scale.y / 2;
          }
        },
      };
    },
    portal: () => {
      const g = new THREE.Group();
      const inner = new THREE.Group();
      const hoop = new THREE.Mesh(this.geo.hoop, this.glow(0xff3b3b));
      hoop.scale.setScalar(2.6);
      hoop.position.y = 2.2;
      const hole = new THREE.Mesh(this.geo.disc, this.solid(0x1a0006, 1));
      hole.scale.setScalar(2.1);
      hole.position.set(0, 2.2, -0.05);

      // Cabeça do dragão que emerge do portal.
      const head = new THREE.Group();
      const hide = this.shared.hide;
      const bone = this.solid(0xd6c7a1, 0.4);
      const teeth = this.solid(0xf5f5f4, 1.1);
      const red = this.solid(0xdc2626, 1.2);
      const ember = this.solid(0xff6a00, 2.5);
      const eye = this.solid(0xffe066, 3);
      const pupil = this.solid(0x1a0500, 0.1);

      const piece = (
        parent: THREE.Object3D,
        mat: THREE.Material,
        w: number,
        h: number,
        d: number,
        x: number,
        y: number,
        z: number,
        rx = 0,
        rz = 0,
      ) => {
        const m = this.part(mat, w, h, d, x, y, z);
        m.rotation.x = rx;
        m.rotation.z = rz;
        parent.add(m);
        return m;
      };

      // Crânio e focinho afinando para a frente.
      piece(head, hide, 1.3, 0.85, 1.1, 0, 0.05, -0.25);
      piece(head, hide, 0.95, 0.5, 0.8, 0, -0.08, 0.65);
      piece(head, hide, 0.7, 0.36, 0.45, 0, -0.1, 1.2);
      piece(head, red, 0.16, 0.14, 0.9, 0, 0.22, 0.75);

      for (const s of [-1, 1]) {
        // Sobrancelha inclinada, olhos com pupila em fenda e narinas.
        piece(head, hide, 0.6, 0.18, 0.5, s * 0.42, 0.42, 0.2, 0, s * 0.35);
        piece(head, eye, 0.28, 0.14, 0.08, s * 0.4, 0.2, 0.32);
        piece(head, pupil, 0.05, 0.14, 0.04, s * 0.4, 0.2, 0.37);
        piece(head, ember, 0.1, 0.08, 0.05, s * 0.18, 0.05, 1.43);
        // Chifres grandes curvados para trás, em três partes.
        piece(head, bone, 0.26, 0.26, 0.6, s * 0.5, 0.58, -0.6, 0.45);
        piece(head, bone, 0.18, 0.18, 0.55, s * 0.62, 0.86, -1.05, 0.55);
        piece(head, bone, 0.09, 0.09, 0.5, s * 0.7, 1.02, -1.5, 0.15);
        // Barbatanas da bochecha.
        piece(head, red, 0.5, 0.08, 0.12, s * 0.85, 0, -0.5, 0, s * 0.35);
        piece(head, red, 0.4, 0.08, 0.12, s * 0.8, -0.3, -0.5, 0, -s * 0.25);
        // Presas de cima.
        piece(head, teeth, 0.12, 0.38, 0.12, s * 0.3, -0.44, 1.3);
        for (let i = 0; i < 3; i++) piece(head, teeth, 0.09, 0.2, 0.09, s * 0.4, -0.4, 0.95 - i * 0.27);
      }

      // Mandíbula com dobradiça atrás.
      const jaw = new THREE.Group();
      jaw.position.set(0, -0.45, -0.3);
      piece(jaw, hide, 0.9, 0.24, 1.0, 0, -0.14, 0.4);
      piece(jaw, hide, 0.65, 0.2, 0.65, 0, -0.14, 1.2);
      piece(jaw, red, 0.45, 0.06, 1.3, 0, 0, 0.75);
      for (const s of [-1, 1]) {
        piece(jaw, teeth, 0.1, 0.3, 0.1, s * 0.25, 0.1, 1.4);
        for (let i = 0; i < 3; i++) piece(jaw, teeth, 0.08, 0.16, 0.08, s * 0.34, 0.05, 1.05 - i * 0.28);
      }
      head.add(jaw);

      // Pescoço segmentado com espinhos e brasas entre as placas.
      const neck: THREE.Group[] = [];
      for (let i = 0; i < 4; i++) {
        const seg = new THREE.Group();
        const size = 1.05 - i * 0.08;
        seg.position.set(0, -0.1 - i * 0.08, -0.95 - i * 0.42);
        piece(seg, hide, size, size * 0.8, 0.36, 0, 0, 0);
        piece(seg, ember, size * 0.75, size * 0.55, 0.12, 0, 0, -0.22);
        piece(seg, red, 0.12, 0.45 - i * 0.06, 0.2, 0, size * 0.5, 0, -0.5);
        head.add(seg);
        neck.push(seg);
      }

      // Fogo em camadas que só aparece durante a baforada.
      const fire = new THREE.Group();
      fire.position.set(0, -0.5, 1.4);
      [0xfff3a0, 0xffb020, 0xff6a00, 0xdc2626].forEach((color, i) => {
        const size = 0.3 + i * 0.25;
        piece(fire, this.solid(color, 3), size, size, 0.55, 0, 0, 0.3 + i * 0.55);
      });
      fire.visible = false;
      head.add(fire);

      head.position.set(0, 2.2, 0);
      inner.add(hoop, hole, head);
      g.add(inner);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.max(0, Math.min(1, zn.life / 0.4, (zn.dur - zn.life) / 0.3));
          // Zone.life é tempo restante; invertemos para obter progresso 0 → 1.
          const p = 1 - zn.life / zn.dur;

          inner.scale.setScalar(0.01 + k);
          hoop.rotation.z = time * 2;

          // Recua, dá o bote e depois cospe fogo.
          const back = p > 0.2 && p < 0.35 ? Math.sin(((p - 0.2) / 0.15) * Math.PI / 2) : 0;
          const bite = p >= 0.35 && p < 0.5 ? Math.sin(((p - 0.35) / 0.15) * Math.PI) : 0;
          const breath = p >= 0.55;

          head.position.z = 1.4 * k - back * 0.6 + bite * 1.3 + Math.sin(time * 5) * 0.1;
          head.position.y = 2.2 + Math.sin(time * 3) * 0.12 + back * 0.35;
          head.rotation.x = -back * 0.25 + (breath ? 0.12 : 0);

          jaw.rotation.x = breath
            ? 0.65 + Math.sin(time * 30) * 0.05
            : p >= 0.43 && p < 0.5 ? 0.02 : 0.2 + back * 0.5 + bite * 0.6;

          neck.forEach((seg, i) => {
            seg.position.x = Math.sin(time * 4 - i * 0.9) * 0.08 * (i + 1);
          });

          fire.visible = breath;
          fire.children.forEach((c, i) => {
            c.position.x = Math.sin(time * 22 + i * 2) * 0.06 * i;
            c.rotation.z = time * (6 + i);
          });
          fire.scale.z = 1 + Math.sin(time * 18) * 0.15;
        },
      };
    },
    meteor: (z) => {
      // A ring on the ground that closes as the rock comes down from the sky.
      const g = new THREE.Group();
      const mark = new THREE.Mesh(this.geo.hoop, this.glow(0xff7a1a));
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = 0.1;
      mark.scale.setScalar(z.radius);
      const aim = new THREE.Mesh(this.geo.hoop, this.solid(0xff7a1a, 2.2));
      aim.rotation.x = -Math.PI / 2;
      aim.position.y = 0.12;
      const rock = new THREE.Group();
      rock.add(
        this.part(this.solid(0x2a1a12, 1), 1.5, 1.5, 1.5),
        this.part(this.solid(0xff7a1a, 2.4), 1.0, 1.0, 1.0, 0.3, 0.3, 0.3),
        this.part(this.glow(0xffc233), 1.1, 5, 1.1, 0, 3.4, 0),
      );
      g.add(mark, aim, rock);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, (zn.dur - zn.life) / zn.interval);
          aim.scale.setScalar(Math.max(0.05, zn.radius * (1 - k)));
          rock.visible = k < 1;
          rock.position.set((1 - k) * 6, 0.8 + (1 - k) * 34, 0);
          rock.rotation.set(time * 3, time * 2, 0);
          mark.rotation.z = time;
        },
      };
    },
    goldmark: (z) => {
      // A golden target on the ground, then a great arrow straight down from the sky.
      const g = new THREE.Group();
      const mark = new THREE.Mesh(this.geo.hoop, this.glow(0xfbbf24));
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = 0.1;
      mark.scale.setScalar(z.radius);
      const aim = new THREE.Mesh(this.geo.hoop, this.solid(0xfbbf24, 2.4));
      aim.rotation.x = -Math.PI / 2;
      aim.position.y = 0.12;
      const cross = new THREE.Group();
      cross.add(
        this.part(this.solid(0xfbbf24, 2), 0.08, 0.02, 1.6, 0, 0.11, 0),
        this.part(this.solid(0xfbbf24, 2), 1.6, 0.02, 0.08, 0, 0.11, 0),
      );
      cross.scale.setScalar(z.radius * 0.6);
      const arrow = new THREE.Group();
      arrow.add(
        this.part(this.solid(0xfde68a, 2.6), 0.22, 6, 0.22, 0, 3, 0),
        this.part(this.solid(0xfbbf24, 2.2), 0.7, 0.9, 0.7, 0, 0.2, 0),
        this.part(this.glow(0xfbbf24), 0.9, 9, 0.9, 0, 5, 0),
      );
      for (const r of [0, Math.PI / 2]) {
        const fin = this.part(this.solid(0xffffff, 2), 0.9, 1.1, 0.06, 0, 5.8, 0);
        fin.rotation.y = r;
        arrow.add(fin);
      }
      g.add(mark, aim, cross, arrow);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, (zn.dur - zn.life) / zn.interval);
          aim.scale.setScalar(Math.max(0.05, zn.radius * (1 - k)));
          // The arrow only shows on the last stretch: it falls fast.
          const fall = Math.min(1, Math.max(0, (k - 0.7) / 0.3));
          arrow.visible = k > 0.7;
          arrow.position.y = (1 - fall) * 40;
          mark.rotation.z = time * 1.5;
          cross.rotation.y = -time;
        },
      };
    },
    rift: () => {
      // An upright tear in the air with a blade of moonlight coming through.
      const g = new THREE.Group();
      const inner = new THREE.Group();
      inner.position.y = 1.6;
      const hoop = new THREE.Mesh(this.geo.hoop, this.glow(0x60a5fa));
      hoop.scale.set(1.1, 1.9, 1);
      const hole = new THREE.Mesh(this.geo.disc, this.solid(0x030712, 1));
      hole.scale.set(0.9, 1.6, 1);
      hole.position.z = -0.04;
      const sword = this.part(this.solid(0x93c5fd, 2.4), 0.12, 0.4, 2.2, 0, 0, 0.6);
      inner.add(hoop, hole, sword);
      g.add(inner);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, zn.life / 0.25, (zn.dur - zn.life) / 0.2);
          inner.scale.setScalar(0.01 + k);
          hoop.rotation.z = Math.sin(time * 6) * 0.1;
          sword.position.z = -1 + Math.min(1, (zn.dur - zn.life) / 0.5) * 2.2;
        },
      };
    },
    riftmark: (z) => {
      const g = new THREE.Group();
      const outer = new THREE.Mesh(this.geo.hoop, this.glow(0x60a5fa));
      outer.rotation.x = -Math.PI / 2;
      outer.position.y = 0.1;
      outer.scale.setScalar(z.radius);
      const hole = new THREE.Mesh(this.geo.disc, this.solid(0x030712, 1));
      hole.rotation.x = -Math.PI / 2;
      hole.position.y = 0.09;
      const inner = new THREE.Mesh(this.geo.hoop, this.solid(0x93c5fd, 2.2));
      inner.rotation.x = -Math.PI / 2;
      inner.position.y = 0.13;
      g.add(outer, hole, inner);
      return {
        object: g,
        update: (zn, time) => {
          const k = 1 - zn.life / zn.dur;
          hole.scale.setScalar(Math.max(0.05, zn.radius * 0.8 * k));
          inner.scale.setScalar(Math.max(0.05, zn.radius * (1 - k)));
          outer.rotation.z = time * 1.5;
        },
      };
    },
    skyportal: (z) => {
      // A great portal high above; only a faint ring shows where it rains.
      const g = new THREE.Group();
      const edge = new THREE.Mesh(this.geo.hoop, this.glow(0x60a5fa));
      edge.rotation.x = -Math.PI / 2;
      edge.position.y = 0.08;
      edge.scale.setScalar(z.radius);
      const sky = new THREE.Group();
      sky.position.y = 30;
      const rim = new THREE.Mesh(this.geo.hoop, this.solid(0x60a5fa, 2.4));
      rim.rotation.x = Math.PI / 2;
      rim.scale.setScalar(z.radius * 1.25);
      const hole = new THREE.Mesh(this.geo.disc, this.solid(0x030712, 1));
      hole.rotation.x = Math.PI / 2;
      hole.position.y = 0.2;
      hole.scale.setScalar(z.radius * 1.05);
      const core = new THREE.Mesh(this.geo.disc, this.solid(0xff7a1a, 1.6));
      core.rotation.x = Math.PI / 2;
      core.position.y = 0.1;
      core.scale.setScalar(z.radius * 0.4);
      sky.add(rim, hole, core);
      g.add(edge, sky);
      return {
        object: g,
        update: (zn, time) => {
          const k = Math.min(1, zn.life / 0.6, (zn.dur - zn.life) / 0.6);
          sky.scale.setScalar(0.01 + k);
          rim.rotation.z = time * 0.8;
          edge.rotation.z = -time * 0.4;
          core.scale.setScalar(zn.radius * (0.35 + Math.sin(time * 4) * 0.06));
        },
      };
    },
    firepillar: (z) => {
      // A mark that glows, then a column of fire.
      const g = new THREE.Group();
      const mark = new THREE.Mesh(this.geo.hoop, this.glow(0xff652d));
      mark.rotation.x = -Math.PI / 2;
      mark.position.y = 0.1;
      mark.scale.setScalar(z.radius);
      const fill = new THREE.Mesh(this.geo.disc, this.solid(0xff652d, 1.6));
      fill.rotation.x = -Math.PI / 2;
      fill.position.y = 0.11;
      const column = new THREE.Group();
      const outer = new THREE.Mesh(this.geo.funnel, this.flame(0xff7a1a));
      outer.scale.set(z.radius * 0.8, 9, z.radius * 0.8);
      outer.position.y = 4.5;
      const inner = new THREE.Mesh(this.geo.funnel, this.flame(0xffc233));
      inner.scale.set(z.radius * 0.45, 10, z.radius * 0.45);
      inner.position.y = 5;
      column.add(outer, inner);
      g.add(mark, fill, column);
      return {
        object: g,
        update: (zn, time) => {
          const age = zn.dur - zn.life;
          const k = Math.min(1, age / zn.interval);
          fill.scale.setScalar(Math.max(0.05, zn.radius * k));
          fill.visible = k < 1;
          column.visible = k >= 1;
          column.scale.set(
            1,
            Math.max(0.05, Math.min(1, (age - zn.interval) / 0.12)) * Math.min(1, zn.life / 0.2 + 0.05),
            1,
          );
          outer.rotation.y = time * 8;
          inner.rotation.y = -time * 11;
          mark.rotation.z = time * 2;
        },
      };
    },
    "fire-ant-nest": () => {
      const g = new THREE.Group();
      const shell = new THREE.Mesh(this.geo.sphere, this.shared.hide);
      shell.scale.set(0.55, 0.75, 0.55);
      shell.position.y = 0.7;
      const ring = new THREE.Mesh(this.geo.hoop, this.glow(0xef4444));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;
      ring.scale.setScalar(1.3);
      const crack = this.part(this.solid(0xffb347, 2.6), 0.06, 0.5, 0.06, 0, 0.8, 0.5);
      g.add(shell, ring, crack);
      return {
        object: g,
        update: (zn, time) => {
          const k = 1 - zn.life / zn.dur;
          // It rocks harder and harder until it hatches.
          shell.rotation.z = Math.sin(time * (10 + k * 30)) * (0.05 + k * 0.25);
          shell.scale.set(0.55 + k * 0.15, 0.75 + k * 0.2, 0.55 + k * 0.15);
          crack.scale.y = 0.1 + k * 0.9;
          ring.rotation.z = time * 2;
        },
      };
    },
    blackmine: (z) => {
      const g = new THREE.Group();
      const mat = this.haze(0x12001f, 0.55);
      const disc = new THREE.Mesh(this.geo.disc, mat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.07;
      disc.scale.setScalar(z.radius * 0.8);
      const rune = new THREE.Mesh(this.geo.hoop, this.glow(0x9333ea));
      rune.rotation.x = -Math.PI / 2;
      rune.position.y = 0.1;
      rune.scale.setScalar(z.radius * 0.8);
      g.add(disc, rune);
      const flames: THREE.Mesh[] = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const flame = this.part(
          i % 2 ? this.solid(0x9333ea, 1.6) : this.solid(0x15091c, 1),
          0.16,
          0.5,
          0.16,
          Math.sin(a) * z.radius * 0.45,
          0.25,
          Math.cos(a) * z.radius * 0.45,
        );
        g.add(flame);
        flames.push(flame);
      }
      return {
        object: g,
        update: (zn, time) => {
          const armed = zn.dur - zn.life >= 0.6;
          mat.opacity = armed ? 0.55 : 0.2;
          rune.rotation.z = time * (armed ? 1.2 : 6);
          for (let i = 0; i < flames.length; i++) {
            const fl = flames[i];
            if (!fl) continue;
            fl.scale.y = armed ? 0.25 + Math.abs(Math.sin(time * 7 + i * 1.3)) * 0.5 : 0.05;
            fl.position.y = fl.scale.y / 2;
          }
        },
      };
    },
    hairpillar: () => {
      const g = new THREE.Group();
      const strands: THREE.Mesh[] = [];
      const hairMat = this.solid(0x0c0810, 1);
      const sheen = this.solid(0x7c3aed, 1.5);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const r = i === 0 ? 0 : 0.55;
        const strand = this.part(
          i % 2 === 0 ? sheen : hairMat,
          i % 2 === 0 ? 0.16 : 0.5,
          4.5,
          i % 2 === 0 ? 0.16 : 0.5,
          Math.sin(a) * r * (i % 2 === 0 ? 1.25 : 1),
          2.25,
          Math.cos(a) * r * (i % 2 === 0 ? 1.25 : 1),
        );
        strand.rotation.y = a;
        g.add(strand);
        strands.push(strand);
      }
      return {
        object: g,
        update: (zn, time) => {
          const rise = Math.min(1, (zn.dur - zn.life) / 0.12, zn.life / 0.4);
          for (let i = 0; i < strands.length; i++) {
            const st = strands[i];
            if (!st) continue;
            st.scale.y = (4.6 - (i % 3) * 0.5) * rise + 0.01;
            st.position.y = st.scale.y / 2;
            st.rotation.z = Math.sin(time * 3 + i) * 0.04;
          }
          g.rotation.y = time * 0.6;
        },
      };
    },
  };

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
