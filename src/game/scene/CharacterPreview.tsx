import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { getCharacter } from "../sim/characters";
import { createWorld, step, tryCast } from "../sim/world";
import type { World } from "../sim/types";
import { Rig } from "./rig";
import { getLook, getSkinLook } from "./looks";
import { Fx } from "./fx";
import { ToonPass } from "./ToonPass";
import { renderBudget, useSettings } from "../settings";
import { getSkinPalette } from "../tavernCatalog";

const SHOWCASE: Record<string, number> = {
  claire: 4,
  guts: 4,
  wanheada: 4,
  severino: 0,
  zahir: 0,
  darkkano: 0,
  john: 4,
  ember: 4,
  bruce: 4,
  draella: 4,
  yukio: 4,
  valefor: 1,
  inosuke: 4,
  glando: 4,
};

function PreviewStage({
  id,
  cue,
  paused,
  idle,
  abilityIndex,
  skinId,
}: {
  id: string;
  cue: number;
  paused: boolean;
  idle: boolean;
  abilityIndex?: number | undefined;
  skinId?: string | undefined;
}) {
  const { scene, gl } = useThree();
  const view = useRef<{ rig: Rig; world: World; fx: Fx; age: number; summons: Map<number, Rig> } | null>(null);

  useEffect(() => {
    const def = getCharacter(id);
    const world = createWorld({ p1: def, p2: getCharacter("claire"), seed: 14 });
    world.phase = "fight";
    world.roundTime = 999;
    const f = world.fighters[0]!;
    const enemy = world.fighters[1]!;
    f.x = 0;
    f.z = 0;
    f.yaw = 0;
    f.isBot = false;
    f.ult = 100;
    enemy.x = 0;
    enemy.z = 4;
    enemy.isBot = false;
    enemy.hp = enemy.maxHp = 100000;

    const rig = new Rig(getSkinLook(id, skinId), getSkinPalette(skinId));
    const fx = new Fx(null);
    scene.add(rig.root, fx.group);

    if (idle) {
      f.vars["versus"] = 1;
      f.yaw = -0.75;
      enemy.x = 0;
      enemy.z = 40;
    } else {
      const slot = abilityIndex ?? SHOWCASE[id] ?? 4;
      tryCast(world, f, slot);
      f.intent.hold = 31;
    }

    view.current = { rig, world, fx, age: 0, summons: new Map() };
    gl.domElement.dataset["previewCharacter"] = id;
    gl.domElement.dataset["previewCue"] = String(cue);

    return () => {
      for (const r of view.current?.summons.values() ?? []) {
        scene.remove(r.root);
        r.dispose();
      }
      scene.remove(rig.root, fx.group);
      rig.dispose();
      fx.dispose();
      view.current = null;
    };
  }, [id, cue, idle, abilityIndex, skinId, scene, gl]);

  useFrame(({ camera, size }, delta) => {
    const v = view.current;
    if (!v) return;
    const dt = paused ? 0 : Math.min(delta, 0.05);
    v.age += dt;
    if (v.age < 5 && !idle) step(v.world, dt);
    else v.world.time += dt;
    const f = v.world.fighters[0]!;
    v.rig.update(f, v.world.time, dt);
    for (const summon of v.world.fighters.filter((s) => s.summon)) {
      let r = v.summons.get(summon.id);
      if (!r) {
        r = new Rig(getLook(summon.def.id));
        v.summons.set(summon.id, r);
        scene.add(r.root);
      }
      summon.yaw = Math.sin(v.age) * 0.3;
      r.update(summon, v.world.time, dt);
    }
    for (const e of v.world.events) {
      if (e.type === "burst") v.fx.ring(e.x, e.z, e.radius, e.color, 0.65);
      if (e.type === "slash") v.fx.slash(f.x, f.y, f.z, f.yaw, e.range, e.arc, e.color);
    }
    v.world.events = [];
    v.fx.update(v.world, v.world.time, dt, camera, size.width, size.height);
    if (idle) {
      camera.position.set(-2.6, 2.2, 5.4);
      camera.lookAt(0, 1.35, 0);
    } else {
      camera.position.set(4 + f.x * 0.5, 3.4, 6.5 + f.z * 0.5);
      camera.lookAt(f.x * 0.5, 1.4, f.z * 0.5);
    }
    gl.domElement.dataset["previewReady"] = "1";
  });

  return null;
}

export function CharacterPreview({
  id,
  cue,
  paused,
  idle = false,
  abilityIndex,
  caption,
  skinId,
}: {
  id: string;
  cue: number;
  paused: boolean;
  idle?: boolean;
  abilityIndex?: number | undefined;
  caption?: string | undefined;
  skinId?: string | undefined;
}) {
  const settings = useSettings();
  const budget = renderBudget(settings);
  return (
    <div
      className="character-preview"
      role="img"
      aria-label={idle ? `${getCharacter(id).name} em pose` : `Demonstração de ${getCharacter(id).name}`}
    >
      <Canvas flat dpr={[1, budget.maxDpr]} gl={{ antialias: false }} camera={{ near: 0.5, far: 80, fov: 42 }}>
        <color attach="background" args={["#0c0c0d"]} />
        <hemisphereLight args={["#8a94a6", "#4c3c30", 0.8]} />
        <directionalLight position={idle ? [-3, 6, 5] : [3, 6, 5]} color="#d6dcea" intensity={2.3} />
        <pointLight position={[idle ? 3 : -3, 1.5, 2.5]} color="#ff8b42" intensity={8} distance={12} />
        <mesh rotation-x={-Math.PI / 2} position={[0, -0.04, 0]}>
          <circleGeometry args={[7, 16]} />
          <meshBasicMaterial color="#1a1918" />
        </mesh>
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 0]}>
          <ringGeometry args={[2.1, 2.15, 48]} />
          <meshBasicMaterial color="#6f6035" />
        </mesh>
        <PreviewStage id={id} cue={cue} paused={paused} idle={idle} abilityIndex={abilityIndex} skinId={skinId} />
        <ToonPass outline={settings.outlines} scale={budget.scale} />
      </Canvas>
      {!idle && (
        <span className="preview-caption">{paused ? "ANIMAÇÃO PAUSADA" : (caption ?? "DEMONSTRAÇÃO DE PODER")}</span>
      )}
    </div>
  );
}

// --- Retratos 3D fotografados (cache em memória) ---
const portraitCache = new Map<string, string>();
let sharedRenderer: THREE.WebGLRenderer | null = null;

function getPortraitRenderer(size: number): THREE.WebGLRenderer | null {
  if (typeof document === "undefined") return null;
  if (!sharedRenderer) {
    try {
      sharedRenderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
      sharedRenderer.setPixelRatio(1);
    } catch {
      return null;
    }
  }
  sharedRenderer.setSize(size, size, false);
  return sharedRenderer;
}

export function capturePortrait(id: string, size = 160, skinId?: string): string | null {
  const key = `head-bust-v10:${id}:${skinId ?? "default"}:${size}`;
  const hit = portraitCache.get(key);
  if (hit) return hit;

  const renderer = getPortraitRenderer(size);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111116);

  const hemi = new THREE.HemisphereLight(0xa5b4fc, 0x2b1d19, 1.0);
  const keyLight = new THREE.DirectionalLight(0xfef3c7, 2.2);
  keyLight.position.set(2.2, 3.2, 3.8);
  const rimLight = new THREE.PointLight(0x7dd3fc, 6, 10);
  rimLight.position.set(-2.2, 2.4, -1.5);
  scene.add(hemi, keyLight, rimLight);

  const look = getSkinLook(id, skinId);
  const rig = new Rig(look, getSkinPalette(skinId));
  // Portraits always capture the canonical base state, never an Ultimate,
  // summon/animal form, victory pose, or temporary transformation.
  const portraitWorld = createWorld({ p1: getCharacter(id), p2: getCharacter("claire"), seed: 14 });
  const portraitFighter = portraitWorld.fighters[0]!;
  portraitFighter.ult = 0;
  portraitFighter.statuses = [];
  portraitFighter.vars = {};
  portraitFighter.cds = portraitFighter.cds.map(() => 0);
  portraitFighter.anim = { name: "idle", t: 0, dur: 1 };
  portraitFighter.grounded = true;
  portraitFighter.y = 0;
  portraitFighter.x = 0;
  portraitFighter.z = 0;
  portraitFighter.yaw = 0;
  portraitFighter.speedNow = 0;
  rig.update(portraitFighter, 0, 1 / 60);
  // Center every fighter at the origin: createWorld normally offsets P1,
  // which otherwise makes the portrait camera frame the wrong part of the rig.
  rig.root.position.set(0, 0, 0);
  rig.root.rotation.set(0, 0, 0);
  scene.add(rig.root);

  const scale = look.scale ?? 1;
  // Enquadramento ligeiramente mais alto: topo do cabelo, rosto e tórax superior.
  // Mantém os ombros no quadro sem aproximar demais a câmera.
  const portraitCenterY = 2.18 * scale;

  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 30);
  camera.position.set(0, portraitCenterY + 0.12 * scale, 3.65 * scale);
  camera.lookAt(0, portraitCenterY, 0.08 * scale);

  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/png");

  scene.remove(rig.root);
  rig.dispose();

  portraitCache.set(key, url);
  return url;
}

type PortraitRequest = { key: string; id: string; size: number; skinId?: string; listeners: Set<(url: string | null) => void> };
const portraitQueue: PortraitRequest[] = [];
const portraitRequests = new Map<string, PortraitRequest>();
let portraitFrame = 0;

function enqueuePortrait(id: string, size: number, skinId: string | undefined, listener: (url: string | null) => void) {
  const key = `head-bust-v10:${id}:${skinId ?? "default"}:${size}`;
  const cached = portraitCache.get(key);
  if (cached) {
    listener(cached);
    return () => undefined;
  }

  let request = portraitRequests.get(key);
  if (!request) {
    request = { key, id, size, skinId, listeners: new Set() };
    portraitRequests.set(key, request);
    portraitQueue.push(request);
  }
  request.listeners.add(listener);

  if (!portraitFrame) {
    portraitFrame = window.requestAnimationFrame(() => {
      portraitFrame = 0;
      const nextRequest = portraitQueue.shift();
      if (!nextRequest) return;
      portraitRequests.delete(nextRequest.key);
      const result = capturePortrait(nextRequest.id, nextRequest.size, nextRequest.skinId);
      for (const notify of nextRequest.listeners) notify(result);
      if (portraitQueue.length) {
        portraitFrame = window.requestAnimationFrame(() => {
          portraitFrame = 0;
          const next = portraitQueue.shift();
          if (!next) return;
          portraitRequests.delete(next.key);
          const result = capturePortrait(next.id, next.size, next.skinId);
          for (const notify of next.listeners) notify(result);
          if (portraitQueue.length) {
            const scheduleNext = () => {
              portraitFrame = 0;
              const queued = portraitQueue.shift();
              if (!queued) return;
              portraitRequests.delete(queued.key);
              const image = capturePortrait(queued.id, queued.size, queued.skinId);
              for (const notify of queued.listeners) notify(image);
              if (portraitQueue.length) portraitFrame = window.requestAnimationFrame(scheduleNext);
            };
            portraitFrame = window.requestAnimationFrame(scheduleNext);
          }
        });
      }
    });
  }

  return () => {
    request?.listeners.delete(listener);
  };
}

export function usePortrait(id: string, size = 160, skinId?: string, enabled = true): string | null {
  const key = `head-bust-v10:${id}:${skinId ?? "default"}:${size}`;
  const [url, setUrl] = useState<string | null>(() => portraitCache.get(key) ?? null);

  useEffect(() => {
    if (!enabled) {
      setUrl(null);
      return;
    }
    const existing = portraitCache.get(key);
    if (existing) {
      setUrl(existing);
      return;
    }
    return enqueuePortrait(id, size, skinId, setUrl);
  }, [id, size, skinId, enabled, key]);

  return enabled ? url : null;
}
