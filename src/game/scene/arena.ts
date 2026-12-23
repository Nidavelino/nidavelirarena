import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ARENA_RADIUS } from "../sim/world";
import { box, canvasTexture, plastic } from "./rig";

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

function skyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 512;
  const ctx = c.getContext("2d");
  if (ctx) {
    // Top of the canvas is the zenith.
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#07080b");
    g.addColorStop(0.28, "#14171d");
    g.addColorStop(0.42, "#2a2e36");
    g.addColorStop(0.5, "#4a4b4a");
    g.addColorStop(0.54, "#2b2e34");
    g.addColorStop(0.7, "#15171b");
    g.addColorStop(1, "#0a0b0d");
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
  update: (time: number, dt: number) => void;
  dispose: () => void;
}

/** Floating ash-grey courtyard under an overcast night: cold moonlight, pools of brazier light, fog banks. */
export function buildArena(): Arena {
  const group = new THREE.Group();
  const r = rng(7);
  const R = ARENA_RADIUS;

  // Sky dome with a pale moon behind the overcast.
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(260, 24, 16),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }),
  );
  sky.renderOrder = -10;
  group.add(sky);
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(5, 24),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.78, 0.8, 0.8), fog: false, toneMapped: false, depthWrite: false }),
  );
  sunDisc.position.copy(SUN_DIR).multiplyScalar(240);
  sunDisc.position.y = 92;
  sunDisc.lookAt(0, 10, 0);
  sunDisc.rotation.z = Math.PI / 8;
  sunDisc.renderOrder = -9;
  group.add(sunDisc);

  // Key light.
  const sun = new THREE.DirectionalLight(0xc9d2e4, 2.1);
  group.add(new THREE.HemisphereLight(0x8a94a6, 0x4c3c30, 0.8));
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
  const stoneSide = plastic(0x4c4a48, { roughness: 0.9 });
  const top = floorTexture();
  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(R + 3, R + 1, 3, 64),
    [stoneSide, plastic(0xffffff, { map: top, roughness: 0.95 }), stoneSide],
  );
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
  const rock = new THREE.Mesh(rockGeo, plastic(0x3b3937, { roughness: 1, flatShading: true, vertexColors: true }));
  rock.rotation.x = Math.PI;
  rock.position.y = -16;
  group.add(rock);

  // Rim of battlement blocks.
  const rimCount = 56;
  const rim = new THREE.InstancedMesh(new THREE.BoxGeometry(2.5, 1, 1.5), plastic(0xffffff, { roughness: 0.85 }), rimCount);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const col = new THREE.Color();
  for (let i = 0; i < rimCount; i++) {
    const a = (i / rimCount) * Math.PI * 2;
    const tall = i % 2 === 0 ? 1.5 : 0.9;
    q.setFromAxisAngle(up, a);
    m.compose(new THREE.Vector3(Math.sin(a) * (R + 1.4), tall / 2, Math.cos(a) * (R + 1.4)), q, new THREE.Vector3(1, tall, 1));
    rim.setMatrixAt(i, m);
    const v = 0.32 + r() * 0.12;
    rim.setColorAt(i, col.setRGB(v + 0.01, v, v));
  }
  rim.castShadow = true;
  rim.receiveShadow = true;
  group.add(rim);

  // Pillars with crystals, alternating the two corner colors.
  const crystals: THREE.Mesh[] = [];
  const pillarMat = plastic(0x595755, { roughness: 0.85 });
  const capMat = plastic(0x73706b, { roughness: 0.7 });
  const warm = new THREE.MeshStandardMaterial({ color: 0x40120a, emissive: 0xff7a3c, emissiveIntensity: 2.4 });

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const px = Math.sin(a) * (R + 1.6);
    const pz = Math.cos(a) * (R + 1.6);
    const h = i % 2 === 0 ? 9 : 6.5;
    const pillar = new THREE.Group();
    pillar.position.set(px, 0, pz);
    pillar.rotation.y = a;
    pillar.add(box(1.9, h, 1.9, pillarMat, 0, h / 2, 0));
    pillar.add(box(2.5, 0.6, 2.5, capMat, 0, 0.3, 0));
    pillar.add(box(2.4, 0.5, 2.4, capMat, 0, h + 0.25, 0));
    const banner = box(1.3, 3.2, 0.08, plastic(i % 2 === 0 ? 0x5e1c20 : 0x26282d, { roughness: 0.9 }), 0, h - 2.2, -1.0);
    pillar.add(banner);
    const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.5, 5), warm);
    crystal.position.set(0, h + 1.6, 0);
    pillar.add(crystal);
    const brazier = new THREE.Mesh(new THREE.CylinderGeometry(.7,.4,.4,8),plastic(0x382d29,{metalness:.5}));
    brazier.position.set(0,h+.85,0);pillar.add(brazier);
    if(i%2===0){const fireLight=new THREE.PointLight(0xff8b42,30,30,2);fireLight.position.set(px,h+1,pz);group.add(fireLight);}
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
  const cloudMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plastic(0xffffff, { roughness: 1 }), cloudCount);
  for (let i = 0; i < cloudCount; i++) {
    const a = r() * Math.PI * 2;
    const d = 45 + r() * 130;
    const s = 6 + r() * 16;
    m.compose(new THREE.Vector3(Math.sin(a) * d, -26 + r() * 30, Math.cos(a) * d), q.identity(), new THREE.Vector3(s * (1.4 + r()), s * 0.45, s));
    cloudMesh.setMatrixAt(i, m);
    const v = 0.3 + r() * 0.2;
    cloudMesh.setColorAt(i, col.setRGB(v, v * 1.03, v * 1.1));
  }
  clouds.add(cloudMesh);
  group.add(clouds);

  const rocks = new THREE.Group();
  const rockCount = 40;
  const rockMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), plastic(0xffffff, { roughness: 0.95 }), rockCount);
  for (let i = 0; i < rockCount; i++) {
    const a = r() * Math.PI * 2;
    const d = 36 + r() * 55;
    const s = 1.5 + r() * 5;
    q.setFromEuler(new THREE.Euler(r() * 0.6, r() * 3, r() * 0.6));
    m.compose(new THREE.Vector3(Math.sin(a) * d, -8 + r() * 24, Math.cos(a) * d), q, new THREE.Vector3(s, s * (0.6 + r() * 0.8), s));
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
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.2, 0.5), toneMapped: false }),
    emberCount,
  );
  embers.frustumCulled = false;
  const emberSeed: { a: number; d: number; s: number; o: number }[] = [];
  for (let i = 0; i < emberCount; i++) emberSeed.push({ a: r() * Math.PI * 2, d: 3 + r() * (R + 4), s: 0.4 + r() * 0.8, o: r() * 14 });
  group.add(embers);

  // Static architecture with the same material becomes a single draw call.
  group.updateMatrixWorld(true);
  const staticMaterials = new Map<THREE.Material, THREE.Mesh[]>();
  group.traverse(o => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || crystals.includes(o) || o === sky || o === sunDisc || o === floor || o === rock) return;
    if (Array.isArray(o.material)) return;
    const list=staticMaterials.get(o.material) ?? []; list.push(o); staticMaterials.set(o.material,list);
  });
  for(const [mat,meshes] of staticMaterials) {
    if(meshes.length<2)continue;
    const geometries=meshes.map(mesh=>mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
    const merged=mergeGeometries(geometries);
    if(merged){for(const mesh of meshes){mesh.parent?.remove(mesh);mesh.geometry.dispose();}group.add(new THREE.Mesh(merged,mat));}
    for(const geo of geometries)geo.dispose();
  }

  const pos = new THREE.Vector3();
  const one = new THREE.Vector3(1, 1, 1);
  return {
    group,
    sun,
    update(time) {
      clouds.rotation.y = time * 0.006;
      rocks.rotation.y = -time * 0.01;
      rocks.position.y = Math.sin(time * 0.3) * 0.6;
      for (let i = 0; i < crystals.length; i++) {
        const cr = crystals[i];
        if (!cr) continue;
        cr.scale.set(1 + Math.sin(time * 10 + i) * .12, 1 + Math.sin(time * 13 + i) * .18, 1);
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
}
