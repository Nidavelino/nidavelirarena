import * as THREE from "three";
import type { Projectile, World, Zone } from "../sim/types";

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
  private projectiles = new Map<number, ProjectileView>();
  private zones = new Map<number, ZoneView>();
  private numbers: { el: HTMLElement; t: number; x: number; y: number; z: number }[] = [];
  private warmFrames = 3;
  private warm = new THREE.Group();
  private shared = {
    needle: new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 0.4, 0.6), toneMapped: false }),
    orbCore: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 3, 3.6), toneMapped: false }),
    orbShell: additive(new THREE.Color(0.25, 0.8, 1.4)),
    mistDisc: new THREE.MeshBasicMaterial({ color: 0xb01238, transparent: true, opacity: 0.4, depthWrite: false }),
    mistPuff: new THREE.MeshBasicMaterial({ color: 0xffb3c4, transparent: true, opacity: 0.09, depthWrite: false }),
    shard: new THREE.MeshStandardMaterial({ color: 0x7a1030, emissive: 0xff2d55, emissiveIntensity: 1.4, roughness: 0.2, transparent: true, opacity: 0.9 }),
    generic: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.5, 2.5), toneMapped: false }),
  };
  private geo = {
    needle: new THREE.BoxGeometry(0.09, 0.09, 1.2),
    sphere: new THREE.SphereGeometry(1, 18, 12),
    box: new THREE.BoxGeometry(1, 1, 1),
    disc: new THREE.CircleGeometry(1, 40),
  };

  projectileViews: Record<string, (p: Projectile) => ProjectileView> = {
    needle: () => ({ object: new THREE.Mesh(this.geo.needle, this.shared.needle) }),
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
  };

  constructor(private layer: HTMLElement | null) {
    // Slash arcs: a 2.3 rad fan in front (+Z), and a full ring for spins.
    const fan = new THREE.RingGeometry(0.5, 1, 28, 1, -Math.PI / 2 - 1.15, 2.3);
    const full = new THREE.RingGeometry(0.5, 1, 48);
    const thin = new THREE.RingGeometry(0.86, 1, 56);
    for (let i = 0; i < 6; i++) this.arcs.push(this.pooled(new THREE.Mesh(fan, additive()), true));
    for (let i = 0; i < 3; i++) this.fullArcs.push(this.pooled(new THREE.Mesh(full, additive()), true));
    for (let i = 0; i < 6; i++) this.rings.push(this.pooled(new THREE.Mesh(thin, additive()), true));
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
    for (let i = 0; i < PARTICLES; i++) this.particles.setColorAt(i, c);
    this.group.add(this.particles);

    // Draw one of everything for the first frames so no shader compiles mid-fight.
    for (const m of [...this.arcs, ...this.fullArcs, ...this.rings, ...this.spheres, ...this.bolts]) {
      m.visible = true;
      m.scale.setScalar(0.01);
      m.position.y = 0.5 + this.group.children.indexOf(m) * 0.05;
    }
    const dummyP: Projectile = { id: -1, kind: "", ownerId: -1, team: 0, x: 0, y: 0, z: 0, vx: 0, vz: 1, radius: 1, damage: 0, kb: 0, life: 1, pierce: false, tickInterval: 0, tickAcc: 0, hitIds: [], color: 0xffffff };
    for (const build of Object.values(this.projectileViews)) this.warm.add(build(dummyP).object);
    const dummyZ: Zone = { id: -1, kind: "", ownerId: -1, team: 0, x: 0, z: 0, radius: 1, life: 1, dur: 1, interval: 1, acc: 0, color: 0xffffff, onTick: () => {} };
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

  private pulse(mesh: THREE.Mesh | undefined, kind: Pulse["kind"], color: number, dur: number, from: number, to: number, gain = 2): THREE.Mesh | undefined {
    if (!mesh) return undefined;
    this.pulses = this.pulses.filter((p) => p.mesh !== mesh);
    (mesh.material as THREE.MeshBasicMaterial).color.copy(hot(color, gain));
    mesh.visible = true;
    this.pulses.push({ mesh, t: 0, dur, from, to, kind });
    return mesh;
  }

  slash(x: number, y: number, z: number, yaw: number, range: number, arc: number, color: number): void {
    const full = arc >= 3;
    const mesh = this.pulse(this.take(full ? this.fullArcs : this.arcs), "arc", color, full ? 0.32 : 0.22, range * 0.7, range * 1.08);
    if (!mesh) return;
    mesh.position.set(x, y + 1.1, z);
    mesh.rotation.set(-Math.PI / 2, 0, 0);
    // The fan is modelled toward -Y of the ring, which is +Z once laid flat.
    mesh.rotation.order = "YXZ";
    mesh.rotation.y = yaw;
  }

  ring(x: number, z: number, radius: number, color: number, dur = 0.45): void {
    const mesh = this.pulse(this.take(this.rings), "ring", color, dur, radius * 0.15, radius);
    if (mesh) mesh.position.set(x, 0.09 + this.rings.indexOf(mesh) * 0.012, z);
  }

  blast(x: number, y: number, z: number, radius: number, color: number): void {
    const mesh = this.pulse(this.take(this.spheres), "sphere", color, 0.4, radius * 0.2, radius, 1.4);
    if (mesh) mesh.position.set(x, y, z);
    this.ring(x, z, radius * 1.15, color, 0.5);
    this.sparks(x, y, z, color, 46, 16, 0.8);
  }

  bolt(x: number, z: number, color: number): void {
    const mesh = this.pulse(this.take(this.bolts), "bolt", color, 0.28, 1, 0.1, 3);
    if (mesh) mesh.position.set(x, 9, z);
    this.ring(x, z, 3.5, color, 0.35);
    this.sparks(x, 1.2, z, color, 30, 11, 0.6);
  }

  sparks(x: number, y: number, z: number, color: number, count: number, speed: number, life: number, gravity = 18): void {
    const c = hot(color, 2.4);
    for (let i = 0; i < count; i++) {
      const k = this.cursor;
      this.cursor = (this.cursor + 1) % PARTICLES;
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
    for (let i = 0; i < PARTICLES; i++) {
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
      view.object.rotation.y = Math.atan2(p.vx, p.vz);
      view.update?.(p, time, this);
    }
    for (const [id, view] of this.projectiles) {
      if (liveP.has(id)) continue;
      this.sparks(view.object.position.x, view.object.position.y, view.object.position.z, 0xffffff, 6, 5, 0.25);
      this.group.remove(view.object);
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
      view.update(z, time);
    }
    for (const [id, view] of this.zones) {
      if (liveZ.has(id)) continue;
      this.group.remove(view.object);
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

  clear(): void {
    for (const view of this.projectiles.values()) this.group.remove(view.object);
    this.projectiles.clear();
    for (const view of this.zones.values()) this.group.remove(view.object);
    this.zones.clear();
  }

  dispose(): void {
    this.clear();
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
  }
}
