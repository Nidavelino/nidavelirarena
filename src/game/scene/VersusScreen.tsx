import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { hex } from "../colors";
import { ROSTER } from "../roster";
import type { MatchConfig } from "../session";
import { renderBudget, useSettings } from "../settings";
import { getCharacter } from "../sim/characters";
import type { World } from "../sim/types";
import { createWorld } from "../sim/world";
import { getLook } from "./looks";
import { Rig } from "./rig";
import { ToonPass } from "./ToonPass";

/** Seconds the screen stays before the fight starts by itself. */
const HOLD = 4.5;

function Duo({ player, enemy }: { player: string; enemy: string }) {
  const { scene, gl } = useThree();
  const view = useRef<{ rigs: Rig[]; world: World; panels: THREE.Mesh[] } | null>(null);
  useEffect(() => {
    const defs = [getCharacter(player), getCharacter(enemy)] as const;
    const world = createWorld({ p1: defs[0], p2: defs[1], seed: 3 });
    const rigs = world.fighters.slice(0, 2).map((f) => {
      f.vars["versus"] = 1;
      const rig = new Rig(getLook(f.def.id));
      scene.add(rig.root);
      return rig;
    });
    // One tinted panel behind each fighter; the gap in depth inks the split.
    const geo = new THREE.PlaneGeometry(40, 60);
    const panels = defs.map((d, i) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(d.color).multiplyScalar(0.5).lerp(new THREE.Color(i === 0 ? 0x2a3cc0 : 0xb0263c), 0.35) }));
      m.rotation.z = -0.28;
      scene.add(m);
      return m;
    });
    view.current = { rigs, world, panels };
    return () => {
      for (const r of rigs) { scene.remove(r.root); r.dispose(); }
      for (const p of panels) { scene.remove(p); (p.material as THREE.Material).dispose(); }
      geo.dispose();
      view.current = null;
    };
  }, [player, enemy, scene]);
  useFrame(({ camera, size, clock }, delta) => {
    const v = view.current;
    if (!v) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const portrait = size.width < size.height;
    // Slide in from the sides, then hold the pose.
    const slide = Math.pow(Math.max(0, 1 - t / 0.55), 2) * 9;
    const cam = camera as THREE.PerspectiveCamera;
    v.world.fighters.slice(0, 2).forEach((f, i) => {
      const side = i === 0 ? -1 : 1;
      f.x = side * ((portrait ? 0.85 : 1.9) + slide);
      f.y = portrait ? (i === 0 ? 1.1 : -2.3) : 0;
      f.z = 0;
      f.yaw = -side * 0.42;
      v.rigs[i]?.update(f, t, dt);
      const panel = v.panels[i];
      if (panel) panel.position.set(side * 20.4, 0, -4 - i * 0.8);
    });
    cam.position.set(0, portrait ? 1.6 : 1.75, portrait ? 14 : 8.4);
    cam.lookAt(0, portrait ? 1.0 : 1.5, 0);
    gl.domElement.dataset["versusReady"] = "1";
  });
  return null;
}

function Card({ id, side }: { id: string; side: "left" | "right" }) {
  const def = getCharacter(id);
  const entry = ROSTER.find((r) => r.id === id);
  return (
    <div className={`versus-card versus-${side}`}>
      <p className="title-ink font-display text-4xl leading-none sm:text-6xl" style={{ color: hex(def.color) }}>{def.name}</p>
      <p className="text-sm font-black uppercase tracking-widest text-foreground">{def.title}</p>
      {entry && <p className="mt-1 max-w-[22ch] text-sm italic text-foreground/90">“{entry.quote}”</p>}
    </div>
  );
}

/** Both fighters strike their pose before the match. */
export function VersusScreen({ config, onDone }: { config: MatchConfig; onDone: () => void }) {
  const settings = useSettings();
  const budget = renderBudget(settings);
  const [auto] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => done.current(), HOLD * 1000);
    return () => window.clearTimeout(id);
  }, [auto]);
  const a = getCharacter(config.player);
  const b = getCharacter(config.enemy);
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-background" role="dialog" aria-label={`${a.name} contra ${b.name}`}>
      <Canvas flat dpr={[1, budget.maxDpr]} gl={{ antialias: false }} camera={{ near: 0.5, far: 80, fov: 36 }}>
        <color attach="background" args={["#1b1650"]} />
        <hemisphereLight args={["#b4bcff", "#ff9d6e", 0.95]} />
        <directionalLight position={[2, 6, 7]} color="#ffe6c4" intensity={2.6} />
        <Duo player={config.player} enemy={config.enemy} />
        <ToonPass outline={settings.outlines} scale={budget.scale} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0">
        <Card id={config.player} side="left" />
        <Card id={config.enemy} side="right" />
        <p className="versus-vs title-ink font-display" aria-hidden>VS</p>
      </div>
      <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 px-4">
        {auto && <div className="versus-timer" style={{ animationDuration: `${HOLD}s` }} aria-hidden />}
        <button type="button" onClick={onDone} className="mode-button px-8 py-3 font-display text-2xl">
          Começar luta
        </button>
      </div>
    </div>
  );
}
