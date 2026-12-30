import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Rig, type LookDef } from "../game/scene/rig";
import { getLook } from "../game/scene/looks";
import type { Fighter } from "../game/sim/types";
import {
  PLAYABLE,
  REGIONS,
  storiesOf,
  type RegionId,
  type SurvivalStory,
} from "../data/survivalStories";

function BossPreview({ story }: { story: SurvivalStory }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    let rig: Rig;
    let frame = 0;
    let observer: ResizeObserver | undefined;
    let floor: THREE.Mesh | undefined;
    let ring: THREE.Mesh | undefined;

    try {
      const width = Math.max(1, host.clientWidth);
      const height = 420;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
      camera.position.set(0, 3.2, 10.5);
      camera.lookAt(0, 2.65, 0);

      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.setAttribute("aria-label", `Prévia 3D do chefe ${story.boss.name}`);
      host.appendChild(renderer.domElement);

      scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x34303b, 2.1));
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(-3.5, 6, 4.5);
      scene.add(key);
      const rim = new THREE.DirectionalLight(new THREE.Color(story.palette.accent), 1.4);
      rim.position.set(4, 3, -4);
      const bossBackLight = new THREE.PointLight(
        story.id === "operacao-geada-vermelha" ? 0xff1a1a : new THREE.Color(story.palette.accent),
        2.2,
        10,
        2,
      );
      bossBackLight.position.set(-1.2, 2.35, -2.8);
      scene.add(rim, bossBackLight);

      floor = new THREE.Mesh(
        new THREE.CircleGeometry(2.05, 48),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(story.palette.accent), transparent: true, opacity: 0.1 }),
      );
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.015;
      scene.add(floor);

      ring = new THREE.Mesh(
        new THREE.RingGeometry(1.75, 1.82, 48),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(story.palette.accent), transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.025;
      scene.add(ring);

      const bossId = `surv-chefe-${story.id}`;
      const look: LookDef = getLook(bossId);
      rig = new Rig(look);
      scene.add(rig.root);

      // The Rig animation only needs this lightweight stand-in fighter.
      const previewFighter = {
        id: -1,
        def: { id: bossId },
        x: 0,
        y: 0,
        z: 0,
        yaw: 0,
        speedNow: 0,
        dead: false,
        vars: {},
        grounded: true,
        anim: { name: "idle", t: 0, dur: 1 },
        hp: 100,
        summon: false,
        statuses: [],
        hitFlash: 0,
      } as unknown as Fighter;

      const resize = () => {
        const nextWidth = Math.max(1, host.clientWidth);
        renderer.setSize(nextWidth, height, false);
        camera.aspect = nextWidth / height;
        camera.updateProjectionMatrix();
      };
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(resize);
        observer.observe(host);
      }

      let previous = 0;
      const animate = (now: number) => {
        const time = now / 1000;
        const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 1 / 60;
        previous = now;
        previewFighter.yaw = time * 0.32;
        rig.update(previewFighter, time, dt);
        renderer.render(scene, camera);
        frame = window.requestAnimationFrame(animate);
      };
      frame = window.requestAnimationFrame(animate);

      return () => {
        window.cancelAnimationFrame(frame);
        observer?.disconnect();
        rig.dispose();
        floor?.geometry.dispose();
        (floor?.material as THREE.Material | undefined)?.dispose();
        ring?.geometry.dispose();
        (ring?.material as THREE.Material | undefined)?.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        if (renderer.domElement.parentElement === host) host.removeChild(renderer.domElement);
      };
    } catch {
      setFailed(true);
      return;
    }
  }, [story.id, story.boss.name, story.palette.accent]);

  return (
    <div className="overflow-hidden rounded-md border border-border/60 bg-gradient-to-b from-muted/40 to-background">
      <div className="flex items-center justify-between px-3 pt-2">
        <span className="font-display text-xs tracking-widest text-muted-foreground">CHEFE FINAL</span>
        <span className="text-sm font-semibold text-foreground">{story.boss.name}</span>
      </div>
      <div ref={hostRef} className="relative h-[420px] w-full">
        {failed && (
          <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
            Prévia 3D indisponível neste dispositivo.
          </div>
        )}
      </div>
    </div>
  );
}

/** Survival: pick a region, then a story, then play. */
export function SurvivalSelect({ onPlay, onBack }: { onPlay: (story: SurvivalStory) => void; onBack: () => void }) {
  const [region, setRegion] = useState<RegionId>("norte");
  const [story, setStory] = useState<SurvivalStory | null>(null);

  return (
    <div className="mx-auto flex min-h-full w-full max-w-md flex-col gap-4 px-4 py-6">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <button type="button" onClick={onBack} className="mode-chip flex items-center gap-2 px-3 py-2 text-sm">
          <ArrowLeft className="size-4" aria-hidden />
          Voltar
        </button>
        <h2 className="truncate font-display text-2xl uppercase tracking-widest text-primary">Survival</h2>
      </div>

      <div className="grid grid-cols-4 gap-2" role="group" aria-label="Região">
        {REGIONS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={region === r.id}
            onClick={() => {
              setRegion(r.id);
              setStory(null);
            }}
            className={`border px-1 py-2 font-display text-sm tracking-wider ${region === r.id ? "border-primary text-primary" : "border-border text-muted-foreground"}`}
          >
            {r.name}
          </button>
        ))}
      </div>
      <p className="text-center text-xs text-muted-foreground">{REGIONS.find((r) => r.id === region)?.biome}</p>

      <div className="flex flex-col gap-2">
        {storiesOf(region).map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={story?.id === s.id}
            onClick={() => setStory(s)}
            className={`panel border-l-4 p-3 text-left ${story?.id === s.id ? "outline outline-1 outline-primary" : ""}`}
            style={{ borderLeftColor: s.palette.accent }}
          >
            <span className="block font-display text-lg tracking-wider text-foreground">
              {s.title}
              {!PLAYABLE.includes(s.id) && <span className="ml-2 text-xs font-semibold text-destructive">· Indisponível</span>}
            </span>
            <span className="block text-xs text-muted-foreground">{s.summary}</span>
          </button>
        ))}
      </div>

      {story && (
        <section className="panel flex flex-col gap-3 p-3">
          <BossPreview key={story.id} story={story} />
          <p className="text-sm text-muted-foreground">{story.summary}</p>
          {story.reward && <p className="text-xs text-primary">Recompensa: {story.reward}</p>}
          {PLAYABLE.includes(story.id) ? (
            <button
              type="button"
              onClick={() => onPlay(story)}
              className="mode-button px-4 py-3 text-center font-display text-xl"
            >
              Jogar
            </button>
          ) : (
            <p role="status" className="text-center text-sm text-muted-foreground">
              Indisponível no momento.
            </p>
          )}
        </section>
      )}
    </div>
  );
}
