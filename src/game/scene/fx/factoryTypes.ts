import * as THREE from "three";
import type { Projectile, Zone } from "../../sim/types";

export interface ProjectileView {
  object: THREE.Object3D;
  update?: (p: Projectile, time: number, fx: FxRuntime) => void;
}

export interface ZoneView {
  object: THREE.Object3D;
  update: (z: Zone, time: number) => void;
}

export interface FxRuntime {
  sparks(x: number, y: number, z: number, color: number, count: number, speed: number, life: number, gravity?: number): void;
}

export interface FxBuilderContext extends FxRuntime {
  geo: {
    crescent: THREE.ExtrudeGeometry;
    needle: THREE.BoxGeometry;
    sphere: THREE.SphereGeometry;
    box: THREE.BoxGeometry;
    spike: THREE.ConeGeometry;
    disc: THREE.CircleGeometry;
    hoop: THREE.RingGeometry;
    funnel: THREE.CylinderGeometry;
  };
  shared: {
    needle: THREE.MeshBasicMaterial;
    orbCore: THREE.MeshBasicMaterial;
    orbShell: THREE.MeshBasicMaterial;
    mistDisc: THREE.MeshBasicMaterial;
    mistPuff: THREE.MeshBasicMaterial;
    shard: THREE.MeshStandardMaterial;
    generic: THREE.MeshBasicMaterial;
    metal: THREE.MeshStandardMaterial;
    ice: THREE.MeshStandardMaterial;
    hide: THREE.MeshStandardMaterial;
  };
  solid(color: number, gain?: number): THREE.MeshBasicMaterial;
  glow(color: number): THREE.MeshBasicMaterial;
  flame(color: number): THREE.MeshBasicMaterial;
  haze(color: number, opacity: number): THREE.MeshBasicMaterial;
  part(material: THREE.Material, w: number, h: number, d: number, x?: number, y?: number, z?: number): THREE.Mesh;
  shot(color: number, w: number, h: number, l: number, sparks?: number): (p: Projectile) => ProjectileView;
  ball(color: number, sparks: number): (p: Projectile) => ProjectileView;
  beast(shape: "shark" | "jelly" | "whale", color: number): (p: Projectile) => ProjectileView;
}
