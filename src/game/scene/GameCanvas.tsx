import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { GameSession } from "../session";
import { buildArena, FOG_COLOR, type Arena } from "./arena";
import { Fx } from "./fx";
import { getLook } from "./looks";
import { Rig } from "./rig";

// Camera feel.
const CAM_DISTANCE = 8.6;
const CAM_DISTANCE_PORTRAIT = 10.5;
const CAM_FOLLOW = 12;
const FOV_WIDE = 58;
const FOV_PORTRAIT = 74;

interface View {
  arena: Arena;
  fx: Fx;
  rigs: Map<number, Rig>;
}

function Stage({ session, layer, touch, onReady }: { session: GameSession; layer: RefObject<HTMLDivElement | null>; touch: boolean; onReady: () => void }) {
  const scene = useThree((s) => s.scene);
  const view = useRef<View | null>(null);
  const focus = useRef(new THREE.Vector3(session.player.x, 1.8, session.player.z));
  const frames = useRef(0);
  const shakeOff = useRef(new THREE.Vector3());

  useEffect(() => {
    const arena = buildArena();
    if (touch) arena.sun.shadow.mapSize.set(1024, 1024);
    const fx = new Fx(layer.current);
    scene.add(arena.group, fx.group);
    scene.fog = new THREE.Fog(FOG_COLOR, 60, 250);
    const v: View = { arena, fx, rigs: new Map() };
    view.current = v;
    return () => {
      scene.remove(arena.group, fx.group);
      scene.fog = null;
      arena.dispose();
      fx.dispose();
      for (const rig of v.rigs.values()) {
        scene.remove(rig.root);
        rig.dispose();
      }
      view.current = null;
    };
  }, [scene, layer, touch]);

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
      v.fx.clear();
    };
  }, [session, scene]);

  // The one stepper: input, rules, then everything that draws them.
  useFrame((state, delta) => {
    const v = view.current;
    if (!v) return;
    const dt = Math.min(delta, 0.05);
    session.tick(dt);
    const world = session.world;
    const time = state.clock.elapsedTime;
    const simDt = session.paused ? 0 : dt;

    // Fighters.
    for (const f of world.fighters) {
      let rig = v.rigs.get(f.id);
      if (!rig) {
        rig = new Rig(getLook(f.def.id));
        v.rigs.set(f.id, rig);
        scene.add(rig.root);
      }
      rig.update(f, time, simDt);
    }
    if (v.rigs.size > world.fighters.length) {
      for (const [id, rig] of v.rigs) {
        if (world.fighters.some((f) => f.id === id)) continue;
        scene.remove(rig.root);
        rig.dispose();
        v.rigs.delete(id);
      }
    }

    // Events of this step.
    const playerId = session.player.id;
    for (const e of session.frameEvents) {
      if (e.type === "hit") {
        v.fx.sparks(e.x, e.y, e.z, e.color, Math.min(26, 5 + Math.round(e.amount)), e.heavy ? 12 : 8, 0.5);
        if (e.amount >= 0.5) v.fx.number(e.x, e.y, e.z, String(Math.max(1, Math.round(e.amount))), e.targetId === playerId ? "#ff6b6b" : "#ffe066", e.heavy);
      } else if (e.type === "heal") {
        const f = world.fighters.find((o) => o.id === e.targetId);
        if (f) {
          v.fx.number(f.x, f.y + 1.6, f.z, `+${Math.round(e.amount)}`, "#4ade80", false);
          v.fx.sparks(f.x, f.y + 1.2, f.z, 0x4ade80, 10, 4, 0.7, -6);
        }
      } else if (e.type === "slash") {
        const f = world.fighters.find((o) => o.id === e.fighterId);
        if (f) v.fx.slash(f.x, f.y, f.z, f.yaw, e.range, e.arc, e.color);
      } else if (e.type === "burst") {
        if (e.kind === "ring") v.fx.ring(e.x, e.z, e.radius, e.color, 0.6);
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
        if (f) v.fx.sparks(f.x, 1.2, f.z, 0xffffff, 40, 12, 0.9);
      } else if (e.type === "phase" && e.phase === "countdown") {
        v.fx.clear();
      }
    }

    // Third-person camera behind the player.
    const cam = state.camera as THREE.PerspectiveCamera;
    const portrait = state.size.width < state.size.height;
    const fov = portrait ? FOV_PORTRAIT : FOV_WIDE;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const p = session.player;
    const k = 1 - Math.exp(-CAM_FOLLOW * dt);
    focus.current.x += (p.x - focus.current.x) * k;
    focus.current.y += (p.y * 0.6 + 1.8 - focus.current.y) * k;
    focus.current.z += (p.z - focus.current.z) * k;
    const dist = portrait ? CAM_DISTANCE_PORTRAIT : CAM_DISTANCE;
    const cp = Math.cos(session.camPitch);
    const sp = Math.sin(session.camPitch);
    cam.position.set(
      focus.current.x - Math.sin(session.camYaw) * dist * cp,
      focus.current.y + 0.4 + dist * sp,
      focus.current.z - Math.cos(session.camYaw) * dist * cp,
    );
    cam.lookAt(focus.current.x, focus.current.y + (portrait ? -2.4 : 0.9), focus.current.z);
    // Shake is added after the rig, and replaced each frame, so it never drifts.
    const s = session.shake * session.shake * 0.35;
    shakeOff.current.set((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
    cam.position.add(shakeOff.current);

    v.arena.update(time, simDt);
    v.fx.update(world, time, simDt, cam, state.size.width, state.size.height);

    frames.current += 1;
    if (frames.current === 5) onReady();
  });

  return null;
}

export default function GameCanvas({ session, layer, touch, onReady }: { session: GameSession; layer: RefObject<HTMLDivElement | null>; touch: boolean; onReady: () => void }) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      camera={{ fov: FOV_WIDE, near: 0.5, far: 300, position: [0, 5, -18] }}
    >
      <color attach="background" args={["#24123f"]} />
      <Environment resolution={64} environmentIntensity={0.7}>
        <color attach="background" args={["#2a1a4a"]} />
        <Lightformer form="rect" intensity={2.2} color="#b9a2ff" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} />
        <Lightformer form="rect" intensity={3} color="#ff9a5c" position={[-6, 1, -7]} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.4} color="#6a8cff" position={[7, 1.5, 6]} rotation-y={Math.PI} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#ff6a9a" position={[0, -5, 0]} rotation-x={-Math.PI / 2} scale={[14, 14, 1]} />
      </Environment>
      <Stage session={session} layer={layer} touch={touch} onReady={onReady} />
      <EffectComposer multisampling={touch ? 0 : 4}>
        <Bloom mipmapBlur luminanceThreshold={1} intensity={0.75} radius={0.7} />
        <Vignette darkness={0.45} offset={0.3} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  );
}
