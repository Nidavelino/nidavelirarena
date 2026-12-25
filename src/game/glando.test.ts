import { useEffect, useState } from "react";
import * as THREE from "three";
import { getLook } from "./looks";
import { Rig } from "./rig";

const cache = new Map<string, string>();
let sharedRenderer: THREE.WebGLRenderer | null = null;

function getRenderer(size: number): THREE.WebGLRenderer | null {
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

/** Fotografa o busto/rosto 3D de um personagem e guarda em cache como PNG. */
export function capturePortrait(id: string, size = 160): string | null {
  const key = `${id}:${size}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const renderer = getRenderer(size);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x111116);

  // Iluminação dramática estilo retrato de luta
  const hemi = new THREE.HemisphereLight(0xa5b4fc, 0x2b1d19, 1.0);
  const keyLight = new THREE.DirectionalLight(0xfef3c7, 2.2);
  keyLight.position.set(2.2, 3.2, 3.8);
  const rimLight = new THREE.PointLight(0x7dd3fc, 6, 10);
  rimLight.position.set(-2.2, 2.4, -1.5);
  scene.add(hemi, keyLight, rimLight);

  const look = getLook(id);
  const rig = new Rig(look);
  // Gira levemente para o lado (ângulo 3/4 fica muito mais vivo que de frente reta)
  rig.root.rotation.y = 0.28;
  scene.add(rig.root);

  // Calcula a altura aproximada da cabeça usando a escala do modelo
  const scale = look.scale ?? 1;
  const headY = 2.45 * scale;

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
  camera.position.set(0.35 * scale, headY + 0.1 * scale, 2.55 * scale);
  camera.lookAt(0, headY - 0.08 * scale, 0);

  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL("image/png");

  scene.remove(rig.root);
  rig.dispose();

  cache.set(key, url);
  return url;
}

/** Hook React para usar a foto 3D do personagem no Menu. */
export function usePortrait(id: string, size = 160): string | null {
  const [url, setUrl] = useState<string | null>(() => cache.get(`${id}:${size}`) ?? null);

  useEffect(() => {
    const key = `${id}:${size}`;
    const existing = cache.get(key);
    if (existing) {
      setUrl(existing);
      return;
    }
    // Adia 1 frame para não travar a abertura da tela
    const raf = window.requestAnimationFrame(() => {
      const next = capturePortrait(id, size);
      if (next) setUrl(next);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [id, size]);

  return url;
}
