import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getCharacter } from "../sim/characters";
import { createWorld, step, tryCast } from "../sim/world";
import type { World } from "../sim/types";
import { Rig } from "./rig";
import { getLook } from "./looks";
import { Fx } from "./fx";
import { ToonPass } from "./ToonPass";
import { renderBudget, useSettings } from "../settings";

const SHOWCASE: Record<string, number> = { claire: 4, guts: 3, severino: 0, zahir: 0, darkkano: 2, john: 4, ember: 4, bruce: 4, draella: 4 };
function PreviewStage({ id, cue, paused }: { id: string; cue: number; paused: boolean }) {
  const { scene, gl } = useThree();
  const view = useRef<{ rig: Rig; world: World; fx: Fx; age: number; summons: Map<number,Rig> } | null>(null);
  useEffect(() => {
    const def = getCharacter(id);
    const world = createWorld({ p1: def, p2: getCharacter("claire"), seed: 14 });
    world.phase = "fight"; world.roundTime = 999;
    const f = world.fighters[0]!; const enemy = world.fighters[1]!;
    f.x=0;f.z=0;f.yaw=0;f.isBot=false;f.ult=100;
    enemy.x=0;enemy.z=4;enemy.isBot=false;enemy.hp=enemy.maxHp=100000;
    const rig = new Rig(getLook(id));const fx = new Fx(null);
    scene.add(rig.root,fx.group);
    tryCast(world,f,SHOWCASE[id] ?? 4);
    view.current = {rig,world,fx,age:0,summons:new Map()};
    gl.domElement.dataset["previewCharacter"]=id;
    gl.domElement.dataset["previewCue"]=String(cue);
    return () => { for(const r of view.current?.summons.values() ?? []){scene.remove(r.root);r.dispose();} scene.remove(rig.root,fx.group);rig.dispose();fx.dispose();view.current=null;};
  }, [id,cue,scene,gl]);
  useFrame(({camera,size},delta)=>{
    const v=view.current;if(!v)return;
    const dt=paused?0:Math.min(delta,.05);v.age+=dt;
    if(v.age<5) step(v.world,dt);
    const f=v.world.fighters[0]!;
    v.rig.update(f,v.world.time,dt);
    for(const summon of v.world.fighters.filter(s=>s.summon)) {
      let r=v.summons.get(summon.id);
      if(!r){r=new Rig(getLook(summon.def.id));v.summons.set(summon.id,r);scene.add(r.root);}
      summon.yaw=Math.sin(v.age)*.3;
      r.update(summon,v.world.time,dt);
    }
    for(const e of v.world.events){
      if(e.type==="burst")v.fx.ring(e.x,e.z,e.radius,e.color,.65);
      if(e.type==="slash")v.fx.slash(f.x,f.y,f.z,f.yaw,e.range,e.arc,e.color);
    }
    v.world.events=[];
    v.fx.update(v.world,v.world.time,dt,camera,size.width,size.height);
    camera.position.set(4+f.x*.5,3.4,6.5+f.z*.5);camera.lookAt(f.x*.5,1.4,f.z*.5);
    gl.domElement.dataset["previewReady"]="1";
  });
  return null;
}
export function CharacterPreview({ id, cue, paused }: { id:string; cue:number; paused:boolean }) {
  const settings = useSettings();
  const budget = renderBudget(settings);
  return <div className="character-preview" role="img" aria-label={`Demonstração de ${getCharacter(id).name}`}>
    <Canvas flat dpr={[1, budget.maxDpr]} gl={{antialias:false}} camera={{near:.5,far:80,fov:42}}>
      <color attach="background" args={["#2b2470"]}/>
      <hemisphereLight args={["#b4bcff","#ff9d6e",0.95]}/>
      <directionalLight position={[3,6,5]} color="#ffe6c4" intensity={2.6}/>
      <pointLight position={[-4,3,-2]} color={getCharacter(id).color} intensity={5}/>
      <mesh rotation-x={-Math.PI/2} position={[0,-.04,0]}><circleGeometry args={[7,16]}/><meshBasicMaterial color="#4a3f9a"/></mesh>
      <mesh rotation-x={-Math.PI/2} position={[0,.008,0]}><ringGeometry args={[2.1,2.15,48]}/><meshBasicMaterial color="#ffb347"/></mesh>
      <PreviewStage id={id} cue={cue} paused={paused}/>
      <ToonPass outline={settings.outlines} scale={budget.scale}/>
    </Canvas>
    <span className="preview-caption">{paused ? "ANIMAÇÃO PAUSADA" : "DEMONSTRAÇÃO DE PODER"}</span>
  </div>;
}
