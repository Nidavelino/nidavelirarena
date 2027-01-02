import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ToonPass } from "./ToonPass";
import { getSettings, renderBudget, useSettings } from "../settings";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { GameSession } from "../session";
import { buildArena, type Arena } from "./arena";
import { Fx } from "./fx";
import { getSkinLook } from "./looks";
import { Rig } from "./rig";
import { getSkinPalette } from "../tavernCatalog";
import { getCharacterFxProfile } from "./fx/characters";

// Camera feel.
const CAM_DISTANCE = 8.6;
const CAM_DISTANCE_PORTRAIT = 10.5;
const CAM_FOLLOW = 12;
const FOV_WIDE = 58;
const FOV_PORTRAIT = 74;
const FIXED_STEP = 1 / 60;
const MAX_CATCH_UP_STEPS = 8;

type CameraFadeRecord = {
  original: THREE.Material | THREE.Material[];
  faded: THREE.Material | THREE.Material[];
};

function fadeMaterial(material: THREE.Material): THREE.Material {
  const faded = material.clone();
  const adjustable = faded as THREE.Material & { transparent: boolean; opacity: number; depthWrite: boolean };
  adjustable.transparent = true;
  adjustable.opacity = 0.22;
  adjustable.depthWrite = false;
  faded.needsUpdate = true;
  return faded;
}

function releaseCameraFades(records: Map<THREE.Mesh, CameraFadeRecord>): void {
  for (const [mesh, record] of records) {
    mesh.material = record.original;
    const materials = Array.isArray(record.faded) ? record.faded : [record.faded];
    for (const material of materials) material.dispose();
  }
  records.clear();
}

interface View {
  arena: Arena;
  fx: Fx;
  rigs: Map<number, Rig>;
  rigLooks: Map<number, string>;
}

function Stage({
  session,
  layer,
  touch,
  onReady,
}: {
  session: GameSession;
  layer: RefObject<HTMLDivElement | null>;
  touch: boolean;
  onReady: () => void;
}) {
  const scene = useThree((s) => s.scene);
  const view = useRef<View | null>(null);
  const focus = useRef(new THREE.Vector3(session.player.x, 1.8, session.player.z));
  const frames = useRef(0);
  const accumulator = useRef(0);
  const inputAccumulator = useRef(0);
  const shakeOff = useRef(new THREE.Vector3());
  const cameraRay = useRef(new THREE.Raycaster());
  const fadedMeshes = useRef(new Map<THREE.Mesh, CameraFadeRecord>());

  useEffect(() => {
    const arena = buildArena(session.config.arena);
    if (touch) arena.sun.shadow.mapSize.set(1024, 1024);
    const fx = new Fx(layer.current, getSettings().quality);
    scene.add(arena.group, fx.group);
    scene.fog = arena.fog;
    scene.background = arena.background !== undefined ? new THREE.Color(arena.background) : null;
    const v: View = { arena, fx, rigs: new Map(), rigLooks: new Map() };
    view.current = v;
    return () => {
      scene.remove(arena.group, fx.group);
      scene.fog = null;
      scene.background = null;
      arena.dispose();
      fx.dispose();
      for (const rig of v.rigs.values()) {
        scene.remove(rig.root);
        rig.dispose();
      }
      releaseCameraFades(fadedMeshes.current);
      v.rigLooks.clear();
      view.current = null;
    };
  }, [scene, layer, touch, session.config.arena]);

  // A new match (rematch): drop the old fighters' rigs and effects.
  useEffect(() => {
    focus.current.set(session.player.x, 1.8, session.player.z);
    return () => {
      const v = view.current;
      if (!v) return;
      for (const rig of v.rigs.values()) {
        scene.remove(rig.root);
        rig.dispose();
      }
      v.rigs.clear();
      v.rigLooks.clear();
      v.fx.clear();
    };
  }, [session, scene]);

  // The one stepper: input, rules, then everything that draws them.
  useFrame((state, delta) => {
    const v = view.current;
    if (!v) return;
    const dt = Math.min(delta, 0.1);
    if (session.config.online) {
      inputAccumulator.current = Math.min(inputAccumulator.current + dt, FIXED_STEP * MAX_CATCH_UP_STEPS);
      let captured = 0;
      while (inputAccumulator.current >= FIXED_STEP && captured < MAX_CATCH_UP_STEPS) {
        session.captureOnlineInput();
        inputAccumulator.current -= FIXED_STEP;
        captured += 1;
      }
    }
    accumulator.current = Math.min(accumulator.current + dt, FIXED_STEP * MAX_CATCH_UP_STEPS);
    let steps = 0;
    while (accumulator.current >= FIXED_STEP && steps < MAX_CATCH_UP_STEPS) {
      if (!session.tick(FIXED_STEP)) break;
      accumulator.current -= FIXED_STEP;
      steps += 1;
    }
    const world = session.world;
    const time = state.clock.elapsedTime;
    const simDt = session.paused ? 0 : Math.min(dt, FIXED_STEP * MAX_CATCH_UP_STEPS);
    v.fx.setQuality(getSettings().quality);
    v.fx.beginFrame();

    // Fighters.
    for (const f of world.fighters) {
      const disguised = f.statuses.some((s) => s.kind === "disguise");
      const targetId = disguised ? (f.vars["disguiseTarget"] ?? 0) : 0;
      const target = targetId > 0 ? world.fighters.find((o) => o.id === targetId) : undefined;
      const lookId = target ? target.def.id : f.def.id;

      const skinId = f.skinId;
      const rigKey = `${lookId}:${skinId ?? "default"}`;
      let rig = v.rigs.get(f.id);
      if (!rig || v.rigLooks.get(f.id) !== rigKey) {
        if (rig) {
          scene.remove(rig.root);
          rig.dispose();
        }
        rig = new Rig(getSkinLook(lookId, skinId), getSkinPalette(skinId));
        v.rigs.set(f.id, rig);
        v.rigLooks.set(f.id, rigKey);
        scene.add(rig.root);
      }
      f.vars["entry"] = world.phase === "countdown" ? 1 : 0;
      f.vars["victory"] =
        (world.phase === "roundEnd" && world.roundWinner === f.team) ||
        (world.phase === "matchEnd" && world.matchWinner === f.team)
          ? 1
          : 0;
      rig.update(f, time, simDt);
      if (f.def.id==="guts" && !f.dead && simDt>0 && f.anim.name==="dash") {
        v.fx.sparks(f.x,f.y+.16,f.z,0xffb75c,3,5,.24,6);
      }
      if (f.def.id === "glando" && !f.dead && simDt>0 && f.anim.name==="dash") {
        v.fx.sparks(f.x,f.y+.16,f.z,0xa9ecff,3,4,.24,4);
      }
      // Oculta a raiz inteira após atualizar o rig, incluindo acessórios
      // anexados diretamente à cabeça, ao corpo ou à raiz.
      const claire = f.def.id === "claire";
      rig.root.visible = !f.dead || (claire && rig.showingDefeat);
      if (claire && !f.dead && simDt > 0 && world.phase === "fight") {
        const age = world.time - (f.vars["drainAt"] ?? -1);
        if (age >= 0 && age < .36) {
          const u = age / .36;
          const x = THREE.MathUtils.lerp(f.vars["drainX"] ?? f.x, f.x, u);
          const z = THREE.MathUtils.lerp(f.vars["drainZ"] ?? f.z, f.z, u);
          v.fx.sparks(x, f.y+1+Math.sin(Math.PI*u)*.65,z,0xff1745,2,1,.105,0);
        }
        const hop = f.anim.name === "hop";
        const haste = f.speedNow > 1 && f.statuses.some(s => s.kind === "haste");
        if (hop || haste) v.fx.sparks(f.x,f.y+.28,f.z,hop ? 0xdc1243 : 0x38bdf8,2,2,.18,1);
        if (f.statuses.some(s => s.kind === "wolf") && Math.floor(world.time*9) !== Math.floor((world.time-simDt)*9)) {
          v.fx.sparks(f.x+Math.sin(f.yaw),f.y+3.3,f.z+Math.cos(f.yaw),0xfa4568,2,1,.28,-3);
        }
      }
    }
    if (v.rigs.size > world.fighters.length) {
      for (const [id, rig] of v.rigs) {
        if (world.fighters.some((f) => f.id === id)) continue;
        scene.remove(rig.root);
        rig.dispose();
        v.rigs.delete(id);
        v.rigLooks.delete(id);
      }
    }

    // Events of this step.
    const playerId = session.player.id;
    for (const e of session.frameEvents) {
      if (e.type === "hit") {
        const source = world.fighters.find((o) => o.id === e.sourceId);
        const profile = getCharacterFxProfile(source?.def.id);
        if (!e.blocked) {
          const yaw = source ? Math.atan2(e.x - source.x, e.z - source.z) : 0;
          v.fx.impact(e.x, e.y, e.z, e.color, e.amount, e.heavy, profile, yaw);
        }
        if (e.amount >= 0.5)
          v.fx.number(
            e.x,
            e.y,
            e.z,
            String(Math.max(1, Math.round(e.amount))),
            e.targetId === playerId ? "#c8553d" : "#d9c27a",
            e.heavy,
          );
      } else if (e.type === "heal") {
        const f = world.fighters.find((o) => o.id === e.targetId);
        if (f) {
          v.fx.number(f.x, f.y + 1.6, f.z, `+${Math.round(e.amount)}`, "#9db886", false);
          v.fx.sparks(f.x, f.y + 1.2, f.z, 0x4ade80, 10, 4, 0.7, -6);
        }
      } else if (e.type === "slash") {
        const f = world.fighters.find((o) => o.id === e.fighterId);
        if (f?.def.id === "claire") v.fx.claireStrike(f.x,f.y,f.z,f.yaw,e.range,e.arc,f.anim.name);
        else if (f?.def.id==="guts") {
          const electric=f.statuses.some(s=>s.kind==="dragonpower");
          const tilt=f.anim.name==="heavy"?1.26:f.anim.name==="slash2"?-.44:.31;
          v.fx.slash(f.x,f.y,f.z,f.yaw,e.range,e.arc,electric?0x28b6ff:0x93bbdc,
            electric?0xdcffff:0xffcf92,e.arc>=3?0:tilt);
        }
        else if (f) v.fx.slash(f.x, f.y, f.z, f.yaw, e.range, e.arc, e.color, getCharacterFxProfile(f.def.id).accent);
      } else if (e.type === "burst") {
        if (e.kind === "guard") {
          const source = e.sourceId === undefined ? undefined : world.fighters.find((o) => o.id === e.sourceId);
          const yaw = source ? Math.atan2(e.x - source.x, e.z - source.z) : 0;
          v.fx.guardImpact(e.x, e.y, e.z, e.color, yaw);
        } else if (e.kind === "ring") v.fx.ring(e.x, e.z, e.radius, e.color, 0.6);
        else if (e.kind === "ice-age") {
          v.fx.ring(e.x,e.z,e.radius,e.color,.66);
          v.fx.ring(e.x,e.z,e.radius*.67,0xe4fcff,.5);
          v.fx.shards(e.x,e.y,e.z,0x71d4ff,35,16);
        }
        else if (e.kind === "bolt") v.fx.bolt(e.x, e.z, e.color);
        else if (e.kind === "ult") {
          v.fx.ring(e.x, e.z, e.radius * 1.4, e.color, 0.6);
          v.fx.ring(e.x, e.z, e.radius * 0.8, 0xffffff, 0.4);
          v.fx.sparks(e.x, 1.2, e.z, e.color, 60, 14, 1.0);
        } else v.fx.blast(e.x, e.y, e.z, e.radius, e.color);
      } else if (e.type === "text") {
        const f = world.fighters.find((o) => o.id === e.fighterId);
        if (f) v.fx.number(f.x, f.y + 2.2, f.z, e.text, e.color, false);
      } else if (e.type === "ko") {
        const f = world.fighters.find((o) => o.id === e.fighterId);
        if (f) {
          const profile = getCharacterFxProfile(f.def.id);
          v.fx.blast(f.x, f.y + 0.8, f.z, 1.25, profile.accent);
        }
      } else if (e.type === "phase" && e.phase === "countdown") {
        v.fx.clear();
      }
    }

    // Third-person camera behind the player.
    const cam = state.camera as THREE.PerspectiveCamera;
    const portrait = state.size.width < state.size.height;
    const fov = (portrait ? FOV_PORTRAIT : FOV_WIDE) - (getSettings().shake ? session.camPunch * 5 : 0);
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const p = session.player;
    const k = 1 - Math.exp(-CAM_FOLLOW * dt);
    focus.current.x += (p.x - focus.current.x) * k;
    focus.current.y += (p.y * 0.6 + 1.8 - focus.current.y) * k;
    focus.current.z += (p.z - focus.current.z) * k;
    const baseDistance = portrait ? CAM_DISTANCE_PORTRAIT : CAM_DISTANCE;
    const dist = baseDistance * (session.config.ruptura ? 1.48 : 1);
    const cp = Math.cos(session.camPitch);
    const sp = Math.sin(session.camPitch);
    cam.position.set(
      focus.current.x - Math.sin(session.camYaw) * dist * cp,
      focus.current.y + 0.4 + dist * sp,
      focus.current.z - Math.cos(session.camYaw) * dist * cp,
    );
    const lookTarget = new THREE.Vector3(
      focus.current.x,
      focus.current.y + (portrait ? -2.4 : 0.9),
      focus.current.z,
    );
    cam.lookAt(lookTarget);

    // Keep scenery from hiding the fighter: the nearest opaque arena pieces
    // crossed by the camera-to-focus ray become translucent, then are restored.
    const rayDirection = lookTarget.clone().sub(cam.position);
    const rayDistance = rayDirection.length();
    cameraRay.current.set(cam.position, rayDirection.normalize());
    cameraRay.current.far = Math.max(0, rayDistance - 0.45);
    const blocked = new Set<THREE.Mesh>();
    for (const hit of cameraRay.current.intersectObjects(v.arena.group.children, true)) {
      if (hit.point.y < 0.18 || hit.object.userData["cameraNoFade"] === true) continue;
      const mesh = hit.object as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) continue;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      if (!fadedMeshes.current.has(mesh) && materials.every((material) => material.transparent || material.opacity < 0.98)) continue;
      blocked.add(mesh);
      if (blocked.size >= 4) break;
    }
    for (const [mesh, record] of fadedMeshes.current) {
      if (blocked.has(mesh)) continue;
      mesh.material = record.original;
      for (const material of Array.isArray(record.faded) ? record.faded : [record.faded]) material.dispose();
      fadedMeshes.current.delete(mesh);
    }
    for (const mesh of blocked) {
      if (fadedMeshes.current.has(mesh)) continue;
      const original = mesh.material;
      const faded = Array.isArray(original) ? original.map(fadeMaterial) : fadeMaterial(original);
      fadedMeshes.current.set(mesh, { original, faded });
      mesh.material = faded;
    }

    // Shake is added after the rig, and replaced each frame, so it never drifts.
    const s = getSettings().shake ? session.shake * session.shake * 0.35 : 0;
    shakeOff.current.set((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    cam.position.add(shakeOff.current);

    // The last boss changes the sky when his second life bar starts.
    v.arena.mood = session.enemy.vars["phase"] === 2 ? 1 : 0;
    v.arena.update(time, simDt);
    v.fx.update(world, time, simDt, cam, state.size.width, state.size.height);

    frames.current += 1;
    if (frames.current === 5) onReady();
  });

  return null;
}

export default function GameCanvas({
  session,
  layer,
  touch,
  onReady,
}: {
  session: GameSession;
  layer: RefObject<HTMLDivElement | null>;
  touch: boolean;
  onReady: () => void;
}) {
  const settings = useSettings();
  const budget = renderBudget(settings);
  return (
    <Canvas
      flat
      dpr={[1, budget.maxDpr]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: FOV_WIDE, near: 0.5, far: 300, position: [0, 5, -18] }}
    >
      <color attach="background" args={["#14161a"]} />
      <Stage session={session} layer={layer} touch={touch} onReady={onReady} />
      <ToonPass outline={settings.outlines} scale={budget.scale} />
    </Canvas>
  );
}
