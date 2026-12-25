import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { getCharacter } from "../sim/characters";
import { createWorld, step, tryCast } from "../sim/world";
import type { World } from "../sim/types";
import { Rig } from "./rig";
import { getLook } from "./looks";
import { Fx } from "./fx";
import { ToonPass } from "./ToonPass";
import { renderBudget, useSettings } from "../settings";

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
}: {
  id: string;
  cue: number;
  paused: boolean;
  idle: boolean;
  abilityIndex?: number | undefined;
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

    const rig = new Rig(getLook(id));
    const fx = new Fx(null);
    scene.add(rig.root, fx.group);

    // O rival fica parado em pose; o seu lutador demonstra a habilidade clicada (ou a padrão).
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
  }, [id, cue, idle, abilityIndex, scene, gl]);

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
}: {
  id: string;
  cue: number;
  paused: boolean;
  idle?: boolean;
  abilityIndex?: number | undefined;
  caption?: string | undefined;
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
        <PreviewStage id={id} cue={cue} paused={paused} idle={idle} abilityIndex={abilityIndex} />
        <ToonPass outline={settings.outlines} scale={budget.scale} />
      </Canvas>
      {!idle && (
        <span className="preview-caption">{paused ? "ANIMAÇÃO PAUSADA" : (caption ?? "DEMONSTRAÇÃO DE PODER")}</span>
      )}
    </div>
  );
}
