import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/** One nearest-filtered low-resolution frame, with ordered color dithering. */
export function RetroPass() {
  const { gl, size } = useThree();
  const pass = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true });
    const material = new THREE.ShaderMaterial({
      uniforms: { image: { value: target.texture }, resolution: { value: new THREE.Vector2(1, 1) } },
      vertexShader: `varying vec2 uvP; void main(){uvP=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `uniform sampler2D image; uniform vec2 resolution; varying vec2 uvP;
      void main(){ vec3 c=texture2D(image,uvP).rgb; c=c/(c+vec3(1.)); c=pow(c,vec3(1./2.2));
      vec2 p=mod(floor(uvP*resolution),4.); float b=mod(p.x*2.+p.y*3.,4.)/4.-.375;
      c=floor(clamp(c+b/100.,0.,1.)*63.+.5)/63.;
      float edge=(1.-smoothstep(.28,.85,length(uvP-.5))); c*=.86+.14*edge;
      gl_FragColor=vec4(c,1.); }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    const scene = new THREE.Scene(); scene.add(new THREE.Mesh(geometry, material));
    return { target, material, geometry, scene, camera: new THREE.Camera() };
  }, []);
  useEffect(() => {
    const h = Math.min(600, Math.max(260, Math.round(size.height / 1.8)));
    const w = Math.round(h * size.width / size.height);
    pass.target.setSize(w, h);
    pass.material.uniforms["resolution"]!.value.set(w, h);
  }, [size.width, size.height, pass]);
  useEffect(() => () => { pass.target.dispose(); pass.material.dispose(); pass.geometry.dispose(); }, [pass]);
  useFrame(({ scene, camera }) => {
    gl.setRenderTarget(pass.target); gl.clear(); gl.render(scene, camera);
    gl.setRenderTarget(null); gl.clear(); gl.render(pass.scene, pass.camera);
  }, 1);
  return null;
}
