import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { entryOf } from "../roster";
import type { MatchConfig } from "../session";
import { renderBudget, useSettings } from "../settings";
import { getCharacter } from "../sim/characters";
import type { World } from "../sim/types";
import { createWorld } from "../sim/world";
import { getSkinLook } from "./looks";
import { Rig } from "./rig";
import { ToonPass } from "./ToonPass";
import { getSkinPalette } from "../tavernCatalog";

/** Seconds the screen stays before the fight starts by itself. */
const HOLD = 4.5;

function Duo({ player, enemy, playerSkin, enemySkin }: { player: string; enemy: string; playerSkin?: string | undefined; enemySkin?: string | undefined }) {
  const { scene, gl } = useThree();
  const view = useRef<{ rigs: Rig[]; world: World; panels: THREE.Mesh[] } | null>(null);
  useEffect(() => {
    const defs = [getCharacter(player), getCharacter(enemy)] as const;
    const world = createWorld({ p1: defs[0], p2: defs[1], seed: 3 });
    const rigs = world.fighters.slice(0, 2).map((f, i) => {
      f.vars["versus"] = 1;
      const rig = new Rig(getSkinLook(f.def.id, i === 0 ? playerSkin : enemySkin), getSkinPalette(i === 0 ? playerSkin : enemySkin));
      scene.add(rig.root);
      return rig;
    });
    // One tinted panel behind each fighter; the gap in depth inks the split.
    const geo = new THREE.PlaneGeometry(40, 60);
    const panels = defs.map((d, i) => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(i === 0 ? 0x1c1b1a : 0x141313).lerp(new THREE.Color(d.color), 0.02) }));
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
  }, [player, enemy, playerSkin, enemySkin, scene]);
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

function Card({ id, side, skinId }: { id: string; side: "left" | "right"; skinId?: string | undefined }) {
  const def = getCharacter(id);
  const entry = entryOf(id);
  const displayName = skinId === "skin:john:lucy" ? "Lucy" : skinId === "skin:john:avatar" ? "Avatar Jhon" : def.name;
  const displayTitle = skinId === "skin:john:lucy"
    ? "Feiticeira Elemental"
    : skinId === "skin:john:avatar"
      ? "Mestre dos Quatro Elementos"
      : def.title;
  return (
    <div className={`versus-card versus-${side}`}>
      <p className="title-ink font-display text-4xl leading-none text-primary sm:text-6xl">{displayName}</p>
      <p className="font-display text-xs uppercase tracking-[0.3em] text-foreground/80 sm:text-sm">{displayTitle}</p>
      {entry && <p className="mt-1 max-w-[24ch] text-sm italic text-muted-foreground">“{entry.quote}”</p>}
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
        <color attach="background" args={["#0b0b0c"]} />
        <hemisphereLight args={["#8a94a6", "#4c3c30", 0.8]} />
        <directionalLight position={[2, 6, 7]} color="#d6dcea" intensity={2.3} />
        <pointLight position={[0, 1.2, 3]} color="#ff8b42" intensity={9} distance={12} />
        <Duo player={config.player} enemy={config.enemy} playerSkin={config.playerSkin} enemySkin={config.enemySkin} />
        <ToonPass outline={settings.outlines} scale={budget.scale} />
      </Canvas>
      <div className="pointer-events-none absolute inset-0">
        <Card id={config.player} side="left" skinId={config.playerSkin} />
        <Card id={config.enemy} side="right" skinId={config.enemySkin} />
        {config.arcade && <p className="absolute inset-x-0 top-4 text-center font-display text-xs uppercase tracking-[0.3em] text-muted-foreground sm:text-sm">{config.arcade.label}</p>}
        <p className="versus-vs font-display" aria-hidden>VS</p>
      </div>
      <div className="absolute inset-x-0 bottom-4 flex flex-col items-center gap-2 px-4">
        {auto && <div className="versus-timer" style={{ animationDuration: `${HOLD}s` }} aria-hidden />}
        <button type="button" onClick={onDone} className="mode-button px-8 py-2 font-display text-lg">
          Começar luta
        </button>
      </div>
    </div>
  );
}
