import * as THREE from 'three';

// Cel shading for the characters: two flat tones per light, a cool-tinted
// shadow colour, a crisp rim light, and inverted-hull ink outlines.

let grad = null;
export function gradient() {
  if (grad) return grad;
  // Eight bins across N.L = -1..1. Everything facing away or grazing the
  // light falls in the shadow tone; the rest is one flat lit tone.
  const S = 24;
  const L = 118;
  grad = new THREE.DataTexture(new Uint8Array([S, S, S, S, S, L, L, L]), 8, 1, THREE.RedFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter;
  grad.generateMipmaps = false;
  grad.needsUpdate = true;
  return grad;
}

export function toonMat(color, { shade = 0.3, rim = 0.3, side = THREE.FrontSide, ...rest } = {}) {
  const c = new THREE.Color(color);
  const m = new THREE.MeshToonMaterial({
    color: c,
    gradientMap: gradient(),
    emissive: c.clone().multiply(new THREE.Color(0.84, 0.9, 1.16)).multiplyScalar(shade),
    side,
    ...rest,
  });
  const rimCol = c.clone().lerp(new THREE.Color(0xfff2dc), 0.6).multiplyScalar(rim);
  m.userData.rim = { value: rimCol };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = m.userData.rim;
    sh.fragmentShader = sh.fragmentShader
      .replace('uniform vec3 diffuse;', 'uniform vec3 diffuse;\nuniform vec3 uRim;')
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float rimF = 1.0 - saturate( dot( normalize( normal ), normalize( vViewPosition ) ) );
        totalEmissiveRadiance += uRim * smoothstep( 0.64, 0.7, rimF );`,
      );
  };
  return m;
}

// Recolour a toon material in place (belt rank changes).
export function setToonColor(m, hex, shade = 0.3, rim = 0.3) {
  m.color.setHex(hex);
  m.emissive.copy(m.color).multiply(new THREE.Color(0.84, 0.9, 1.16)).multiplyScalar(shade);
  m.userData.rim.value.copy(m.color).lerp(new THREE.Color(0xfff2dc), 0.6).multiplyScalar(rim);
}

// Back faces pushed out along the normal draw the ink line. Thickness grows
// a little with distance so the line stays readable when zoomed out.
export function outlineMat(color = 0x1a1420, thickness = 0.0032) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, fog: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uThick = { value: thickness };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uThick;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        float oDist = length( ( modelViewMatrix * vec4( transformed, 1.0 ) ).xyz );
        transformed += normalize( normal ) * uThick * clamp( oDist / 3.2, 0.75, 2.2 );`,
      );
  };
  return m;
}
