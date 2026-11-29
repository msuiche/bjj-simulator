import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Loads the CC0 anime face (see public/face/SOURCE.md). It is a front mask:
// face, ears, eyes, brows and mouth with expression shapes. The skull, hair
// and neck around it are still built in code.

const KINDS = [
  ['FaceBrow', 'brow'], ['FaceMouth', 'mouth'], ['EyeIris', 'iris'], ['EyeHighlight', 'highlight'],
  ['EyeWhite', 'white'], ['Face_00_SKIN', 'skin'], ['FaceEyelash', 'lash'], ['FaceEyeline', 'line'],
];

function toCanvas(image) {
  const c = document.createElement('canvas');
  c.width = image.width;
  c.height = image.height;
  c.getContext('2d').drawImage(image, 0, 0);
  return c;
}

// Average colour of the forehead area of the skin texture.
function sampleSkin(map) {
  const c = toCanvas(map.image);
  const w = c.width;
  const h = c.height;
  const d = c.getContext('2d').getImageData(Math.round(w * 0.4), Math.round(h * 0.16), Math.round(w * 0.2), Math.round(h * 0.12)).data;
  let r = 0;
  let g = 0;
  let b = 0;
  for (let i = 0; i < d.length; i += 4) {
    r += d[i];
    g += d[i + 1];
    b += d[i + 2];
  }
  const n = d.length / 4;
  return new THREE.Color().setRGB(r / n / 255, g / n / 255, b / n / 255, THREE.SRGBColorSpace);
}

// Repaint the iris texture in another colour, keeping its painted light and dark.
export function tintIris(map, dark, mid, light) {
  const c = toCanvas(map.image);
  const g = c.getContext('2d');
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  const stops = [new THREE.Color(dark), new THREE.Color(mid), new THREE.Color(light)].map((k) => k.convertLinearToSRGB());
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] === 0) continue;
    const l = Math.min(1, Math.max(d[i], d[i + 1], d[i + 2]) / 235);
    const t = l < 0.45 ? l / 0.45 : (l - 0.45) / 0.55;
    const a = l < 0.45 ? stops[0] : stops[1];
    const b = l < 0.45 ? stops[1] : stops[2];
    d[i] = (a.r + (b.r - a.r) * t) * 255;
    d[i + 1] = (a.g + (b.g - a.g) * t) * 255;
    d[i + 2] = (a.b + (b.b - a.b) * t) * 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export async function loadFaceAsset(url = '/face/face.glb') {
  const gltf = await new GLTFLoader().loadAsync(url);
  const parts = [];
  let headBone = null;
  let targets = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const kind = (KINDS.find(([key]) => o.material.name.includes(key)) || [])[1];
    if (!kind) return;
    headBone = headBone || o.userData.headBone;
    targets = targets || o.morphTargetDictionary;
    parts.push({ kind, geometry: o.geometry, map: o.material.map });
  });
  const skin = parts.find((p) => p.kind === 'skin');
  if (!skin || !headBone || !targets) throw new Error('face asset is missing parts');
  return { parts, headBone: new THREE.Vector3().fromArray(headBone), targets, skinColor: sampleSkin(skin.map) };
}
