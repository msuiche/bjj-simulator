import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Final grade in display space: soft vignette, a little lens fringing at the
// frame edge, and fine grain.
const GradeShader = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVignette: { value: 0.42 }, uGrain: { value: 0.028 }, uFringe: { value: 0.0007 } },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime, uVignette, uGrain, uFringe;
    varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      vec2 off = c * r2 * uFringe * 4.0;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      // gentle filmic lift: warm highlights, cooler shadows
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, col * vec3(1.03, 1.0, 0.95), smoothstep(0.35, 1.0, l));
      col = mix(col, col * vec3(0.95, 0.99, 1.06), 1.0 - smoothstep(0.0, 0.35, l));
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.32);
      col *= 1.0 - uVignette * smoothstep(0.12, 0.62, r2);
      col += (hash(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 91.7) - 0.5) * uGrain;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

export function createPost(renderer, scene, camera, noAO = []) {
  const composer = new EffectComposer(renderer);
  composer.renderTarget1.samples = 4;
  composer.renderTarget2.samples = 4;
  composer.addPass(new RenderPass(scene, camera));

  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const gtao = new GTAOPass(scene, camera, size.x, size.y);
  gtao.updateGtaoMaterial({ radius: 0.32, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12, distanceFallOff: 1 });
  gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 5, rings: 2, samples: 12 });
  gtao.blendIntensity = 0.92;
  // Beams, dust and other additive sprites must not write into the AO buffers.
  const baseOverride = gtao.overrideVisibility.bind(gtao);
  gtao.overrideVisibility = () => {
    baseOverride();
    for (const o of noAO) o.visible = false;
  };
  composer.addPass(gtao);

  const bloom = new UnrealBloomPass(size.clone(), 0.24, 0.5, 1.5);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const grade = new ShaderPass(GradeShader);
  composer.addPass(grade);

  return {
    composer,
    gtao,
    bloom,
    setSize(w, h, pr) {
      composer.setPixelRatio(pr);
      composer.setSize(w, h);
    },
    render(dt, time) {
      grade.uniforms.uTime.value = time;
      composer.render(dt);
    },
  };
}
