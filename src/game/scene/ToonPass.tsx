import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * The one render pipeline: the scene at full resolution into a target, then a
 * single pass that inks depth edges (anime outlines) and grades the color.
 */
export function ToonPass({ outline = true, scale = 1 }: { outline?: boolean; scale?: number }) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);
  const pass = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(2, 2, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true, samples: 4 });
    target.depthTexture = new THREE.DepthTexture(2, 2);
    const material = new THREE.ShaderMaterial({
      uniforms: {
        image: { value: target.texture },
        depthTex: { value: target.depthTexture },
        texel: { value: new THREE.Vector2(1, 1) },
        planes: { value: new THREE.Vector2(0.5, 300) },
        ink: { value: 1 },
      },
      vertexShader: `varying vec2 uvP; void main(){uvP=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `uniform sampler2D image; uniform sampler2D depthTex; uniform vec2 texel; uniform vec2 planes; uniform float ink; varying vec2 uvP;
      // 1/viewZ is linear in screen space on a flat surface, so its second
      // difference is zero on floors and walls and spikes only at real edges.
      float inv(vec2 uv){ float z=texture2D(depthTex,uv).r*2.-1.; return (planes.y+planes.x-z*(planes.y-planes.x))/(2.*planes.x*planes.y); }
      void main(){
        vec3 c=texture2D(image,uvP).rgb;
        float i=inv(uvP);
        float e=abs(inv(uvP+vec2(texel.x,0.))+inv(uvP-vec2(texel.x,0.))-2.*i)+abs(inv(uvP+vec2(0.,texel.y))+inv(uvP-vec2(0.,texel.y))-2.*i);
        float dist=1./i;
        float edge=smoothstep(.018,.05,e/i)*(1.-smoothstep(70.,190.,dist))*ink;
        // Keep the hue of colors brighter than white instead of clipping them.
        float m=max(c.r,max(c.g,c.b));
        if(m>1.) c=mix(c/m,vec3(1.),clamp((m-1.)*.22,0.,.55));
        float g=dot(c,vec3(.299,.587,.114));
        c=clamp(mix(vec3(g),c,1.16),0.,1.);
        c=mix(c,c*vec3(.07,.05,.12),edge);
        c=pow(c,vec3(1./2.2));
        c*=.9+.1*(1.-smoothstep(.35,.9,length(uvP-.5)));
        gl_FragColor=vec4(c,1.);
      }`,
      depthTest: false, depthWrite: false, toneMapped: false,
    });
    const geometry = new THREE.PlaneGeometry(2, 2);
    const scene = new THREE.Scene(); scene.add(new THREE.Mesh(geometry, material));
    return { target, material, geometry, scene, camera: new THREE.Camera() };
  }, []);
  useEffect(() => {
    const w = Math.max(2, Math.round(size.width * dpr * scale));
    const h = Math.max(2, Math.round(size.height * dpr * scale));
    pass.target.setSize(w, h);
    // Lines about 1/600 of the frame height thick, never under a pixel.
    const t = Math.max(1, h / 600);
    pass.material.uniforms["texel"]!.value.set(t / w, t / h);
  }, [size.width, size.height, dpr, scale, pass]);
  useEffect(() => { pass.material.uniforms["ink"]!.value = outline ? 1 : 0; }, [outline, pass]);
  useEffect(() => () => { pass.target.depthTexture?.dispose(); pass.target.dispose(); pass.material.dispose(); pass.geometry.dispose(); }, [pass]);
  useFrame(({ scene, camera }) => {
    const cam = camera as THREE.PerspectiveCamera;
    pass.material.uniforms["planes"]!.value.set(cam.near, cam.far);
    gl.setRenderTarget(pass.target); gl.clear(); gl.render(scene, camera);
    gl.setRenderTarget(null); gl.clear(); gl.render(pass.scene, pass.camera);
  }, 1);
  return null;
}
