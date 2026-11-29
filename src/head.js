import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMat, outlineMat, gradient } from './toon.js';
import { faceTextures, FACE_W, FACE_H } from './face.js';
import { tintIris } from './faceAsset.js';

// Anime head: a soft skull with a narrow chin, a drawn face on a patch of
// the front, and hair built from a cap plus tapered spikes.

const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;
const HEAD_SCALE = 1.14;
// Where the middle of the head sits relative to the face asset's head bone
// (metres, after turning the asset to face +Z).
const FACE_CENTRE = new V3(0, 0.073, 0.005);

// Expression shape weights for each mood.
const MOODS = {
  calm: {},
  focus: { Fcl_ALL_Angry: 0.8 },
  strain: { Fcl_BRW_Angry: 1, Fcl_EYE_Close: 0.95, Fcl_MTH_I: 1 },
  blink: { Fcl_EYE_Close: 1 },
};

function unitSphere(w, h) {
  let g = new THREE.SphereGeometry(1, w, h);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-5);
  return g;
}

// Unit-sphere direction -> point on the head (metres, head-local).
export function headShape(x, y, z, s, out) {
  let X = x * 0.083;
  let Y = y * 0.108;
  let Z = z * 0.092;
  if (y < 0) {
    const k = Math.pow(-y, 1.35);
    X *= 1 - 0.47 * k;
    Z *= z < 0 ? 1 - 0.46 * k : 1 - 0.2 * k;
  } else if (z < 0) {
    Z *= 1.06;
  }
  // flatter face
  const front = 0.6 * 0.092;
  if (Z > front) Z = front + (Z - front) * 0.78;
  return out.set(X * s, Y * s, Z * s);
}

function deformed(base, scale, edge) {
  const g = base.clone();
  const p = g.attributes.position;
  const v = new V3();
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i);
    let y = p.getY(i);
    let z = p.getZ(i);
    let s = scale;
    if (edge) {
      const rad = Math.hypot(x, z) || 1e-6;
      const lim = edge(z / rad);
      if (y < lim) {
        const k = Math.sqrt(Math.max(0, 1 - lim * lim)) / rad;
        x *= k;
        z *= k;
        y = lim;
        s = 0.995;
      }
    }
    headShape(x, y, z, s, v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Front of the skull with planar UVs for the drawn face.
function facePatch(base) {
  const src = deformed(base, 1.004);
  const p = src.attributes.position;
  const unit = base.attributes.position;
  const idx = [];
  const ia = src.index.array;
  for (let i = 0; i < ia.length; i += 3) {
    if (unit.getZ(ia[i]) > 0.18 && unit.getZ(ia[i + 1]) > 0.18 && unit.getZ(ia[i + 2]) > 0.18) idx.push(ia[i], ia[i + 1], ia[i + 2]);
  }
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    uv[i * 2] = p.getX(i) / FACE_W + 0.5;
    uv[i * 2 + 1] = p.getY(i) / FACE_H + 0.5;
  }
  src.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  src.setIndex(idx);
  return src;
}

// Point on the head for an azimuth (0 = straight ahead, positive toward the
// character's left) and elevation, both in degrees.
function onHead(az, el, s = 1) {
  const a = az * RAD;
  const e = el * RAD;
  const u = new V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const p = headShape(u.x, u.y, u.z, s, new V3());
  return { p, n: u };
}

// One tapered lock of hair.
function lock(base, dir, len, w, th, bend = new V3(), segs = 4, sides = 6) {
  const d = dir.clone().normalize();
  const side = new V3().crossVectors(d, base).normalize();
  if (side.lengthSq() < 1e-4) side.set(1, 0, 0);
  const out = new V3().crossVectors(side, d).normalize();
  const pos = [];
  const idx = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const k = i === segs ? 0.02 : Math.pow(1 - t, 0.7) * (0.75 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 2.2)));
    const c = base.clone().addScaledVector(d, len * t).addScaledVector(bend, t * t);
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * TAU;
      pos.push(
        c.x + side.x * Math.cos(a) * w * 0.5 * k + out.x * Math.sin(a) * th * 0.5 * k,
        c.y + side.y * Math.cos(a) * w * 0.5 * k + out.y * Math.sin(a) * th * 0.5 * k,
        c.z + side.z * Math.cos(a) * w * 0.5 * k + out.z * Math.sin(a) * th * 0.5 * k,
      );
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      idx.push(a, a + sides, b, b, a + sides, b + sides);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// A spike rooted on the head. `o` blends in the surface normal, `e` is an
// extra direction in head space.
function spike(az, el, len, w, o, e, bend = [0, 0, 0], th = w * 0.55) {
  const { p, n } = onHead(az, el, 1.0);
  const dir = n.clone().multiplyScalar(o).add(new V3(e[0], e[1], e[2]));
  return lock(p, dir, len, w, th, new V3(bend[0], bend[1], bend[2]));
}

const STYLES = {
  // Short, messy and spiky with bangs: the protagonist cut.
  spiky() {
    const g = [];
    for (const az of [-150, -105, -60, -15, 30, 75, 120, 165]) g.push(spike(az, 52, 0.105, 0.06, 1, [0, 0.35, -0.25], [0, -0.012, -0.01]));
    for (const az of [-90, 0, 90, 180]) g.push(spike(az, 78, 0.095, 0.058, 1, [Math.sin(az * RAD) * 0.3, 0.3, -0.3]));
    for (const az of [-165, -128, -92, 92, 128, 165, 180]) g.push(spike(az, 18, 0.1, 0.058, 0.75, [0, -0.3, -0.35], [0, -0.02, 0]));
    for (const az of [-150, 180, 150]) g.push(spike(az, -18, 0.07, 0.05, 0.4, [0, -1, -0.3]));
    // bangs
    const bangs = [[-56, 0.085, -0.3], [-34, 0.07, -0.16], [-12, 0.088, -0.05], [10, 0.066, 0.06], [32, 0.082, 0.18], [55, 0.09, 0.3]];
    for (const [az, len, sx] of bangs) g.push(spike(az, 40, len, 0.04, 0.2, [sx, -1, 0.34], [0, 0, -0.022], 0.016));
    // locks in front of the ears
    for (const s of [1, -1]) g.push(spike(s * 74, 16, 0.07, 0.03, 0.12, [s * 0.05, -1, 0.1], [0, 0, 0.004], 0.014));
    return g;
  },
  // Swept straight back, with a couple of loose strands: the rival cut.
  swept() {
    const g = [];
    for (const az of [-62, -32, 0, 32, 62]) g.push(spike(az, 46, 0.15, 0.062, 0.32, [Math.sin(az * RAD) * 0.25, 0.42, -1], [0, 0.02, 0]));
    for (const az of [-90, -45, 0, 45, 90]) g.push(spike(az, 72, 0.14, 0.06, 0.3, [Math.sin(az * RAD) * 0.2, 0.3, -1], [0, 0.03, 0]));
    for (const az of [-150, -115, 115, 150, 180]) g.push(spike(az, 28, 0.115, 0.06, 0.55, [0, -0.05, -1], [0, 0.025, 0]));
    for (const az of [-155, 180, 155]) g.push(spike(az, -14, 0.085, 0.05, 0.4, [0, -0.8, -0.6]));
    // loose strands over one eye
    g.push(spike(22, 42, 0.1, 0.03, 0.2, [0.22, -1, 0.34], [0, 0, -0.024], 0.014));
    g.push(spike(40, 40, 0.078, 0.028, 0.2, [0.3, -1, 0.3], [0, 0, -0.02], 0.014));
    g.push(spike(-30, 44, 0.05, 0.03, 0.3, [-0.2, -0.7, 0.5], [0, 0, -0.012], 0.014));
    for (const s of [1, -1]) g.push(spike(s * 76, 14, 0.055, 0.028, 0.12, [0, -1, 0.06], [0, 0, 0], 0.014));
    return g;
  },
};

// The CC0 face mask mounted on the skull: toon-lit skin with an ink line,
// eyes recoloured per fighter, and shared expression weights.
function mountFace(group, outlines, asset, { tint, eyes, browColor, ink }) {
  const mask = new THREE.Group();
  mask.rotation.y = Math.PI;
  mask.scale.setScalar(1 / HEAD_SCALE);
  mask.position.copy(FACE_CENTRE).multiplyScalar(-1 / HEAD_SCALE);
  group.add(mask);

  const lit = (map, color = 0xffffff, extra = {}) =>
    new THREE.MeshToonMaterial({ map, color, gradientMap: gradient(), emissive: color, emissiveMap: map, emissiveIntensity: 0.4, ...extra });
  const flat = (map, color) => new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false });
  const order = { skin: 0, mouth: 1, white: 2, iris: 3, highlight: 4, line: 5, lash: 6, brow: 7 };
  const influences = new Array(Object.keys(asset.targets).length).fill(0);

  for (const part of asset.parts) {
    let mat;
    if (part.kind === 'skin') mat = toonMat(tint, { map: part.map, emissiveMap: part.map, shade: 0.34, rim: 0.2 });
    else if (part.kind === 'mouth') mat = lit(part.map, 0xe8d8d8);
    else if (part.kind === 'white') mat = lit(part.map, 0xf2f2f6);
    else if (part.kind === 'iris') mat = lit(tintIris(part.map, eyes.irisDark, eyes.iris, eyes.irisLight), 0xffffff, { alphaTest: 0.5 });
    else if (part.kind === 'highlight') mat = flat(part.map, 0xffffff);
    else if (part.kind === 'brow') mat = flat(part.map, browColor);
    else mat = flat(part.map, 0x18121a);
    const m = new THREE.Mesh(part.geometry, mat);
    m.position.copy(asset.headBone).multiplyScalar(-1);
    m.morphTargetDictionary = asset.targets;
    m.morphTargetInfluences = influences;
    m.renderOrder = order[part.kind];
    m.castShadow = part.kind === 'skin';
    m.receiveShadow = part.kind === 'skin';
    mask.add(m);
    if (part.kind === 'skin') {
      const o = new THREE.Mesh(part.geometry, ink);
      o.position.copy(m.position);
      o.morphTargetDictionary = asset.targets;
      o.morphTargetInfluences = influences;
      mask.add(o);
      outlines.push(o);
    } else if (mat.transparent) {
      outlines.push(m); // blended decals stay out of the AO pass
    }
  }

  const goal = influences.map(() => 0);
  return {
    setFace(name) {
      const mood = MOODS[name] || MOODS.calm;
      for (const key in asset.targets) goal[asset.targets[key]] = mood[key] || 0;
    },
    update(dt) {
      const k = 1 - Math.exp(-22 * dt);
      for (let i = 0; i < influences.length; i++) influences[i] += (goal[i] - influences[i]) * (dt > 0 ? k : 1);
    },
  };
}

export function buildHead({ skin, hair, hairStyle = 'spiky', eyes = {}, headband = null, asset = null, tint = 0xffffff }) {
  const group = new THREE.Group();
  const outlines = [];
  const base = unitSphere(40, 30);
  const skinMat = toonMat(skin, { shade: 0.34, rim: 0.22 });
  const hc = new THREE.Color(hair);
  const hairMat = toonMat(hair, { shade: 0.36, rim: hc.r + hc.g + hc.b > 1.5 ? 0.3 : 0.1 });
  const ink = outlineMat(new THREE.Color(skin).multiplyScalar(0.2), 0.003);
  const hairInk = outlineMat(0x0c0a10, 0.0034);

  const mesh = (geo, mat, line) => {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    if (line) {
      const o = new THREE.Mesh(geo, line);
      group.add(o);
      outlines.push(o);
    }
    return m;
  };

  // The skull: the whole head without the asset. With it, only the back and
  // the underside of the chin are kept, so nothing sits in front of the
  // eyeballs and mouth that live just behind the face.
  const skull = deformed(base, 1);
  if (asset) {
    const unit = base.attributes.position;
    const ia = skull.index.array;
    const idx = [];
    for (let i = 0; i < ia.length; i += 3) {
      const z = Math.max(unit.getZ(ia[i]), unit.getZ(ia[i + 1]), unit.getZ(ia[i + 2]));
      const y = Math.max(unit.getY(ia[i]), unit.getY(ia[i + 1]), unit.getY(ia[i + 2]));
      if (z < 0.06 || y < -0.74) idx.push(ia[i], ia[i + 1], ia[i + 2]);
    }
    skull.setIndex(idx);
    skinMat.side = THREE.DoubleSide;
  }
  mesh(skull, skinMat, ink);

  let face;
  if (asset) {
    const browColor = hc.clone().multiplyScalar(hc.r + hc.g + hc.b > 1.5 ? 0.38 : 0.5);
    face = mountFace(group, outlines, asset, { tint, eyes: { iris: '#b0622a', irisDark: '#4a2010', irisLight: '#f0b060', ...eyes }, browColor, ink });
  } else {
    // Fallback: a drawn face on the bare skull
    const ball = new THREE.SphereGeometry(1, 12, 8);
    for (const s of [1, -1]) {
      const ear = new THREE.Mesh(ball, skinMat);
      ear.position.set(s * 0.08, -0.012, -0.004);
      ear.scale.set(0.007, 0.019, 0.012);
      ear.castShadow = true;
      group.add(ear);
    }
    const tex = faceTextures({ ...eyes, brow: `#${new THREE.Color(hair).multiplyScalar(0.6).getHexString()}` });
    const faceMat = new THREE.MeshToonMaterial({
      map: tex.calm, gradientMap: gradient(), transparent: true, depthWrite: false,
      emissive: 0xffffff, emissiveMap: tex.calm, emissiveIntensity: 0.42,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    const patch = new THREE.Mesh(facePatch(base), faceMat);
    patch.renderOrder = 2;
    group.add(patch);
    outlines.push(patch);
    face = {
      setFace(name) {
        const t = tex[name] || tex.calm;
        if (faceMat.map !== t) {
          faceMat.map = t;
          faceMat.emissiveMap = t;
        }
      },
      update() {},
    };
  }

  // Hair: cap plus locks
  const hairline = (zn) => 0.07 + 0.42 * Math.pow(Math.max(0, zn), 1.5) - 0.52 * Math.pow(Math.max(0, -zn), 1.3);
  mesh(deformed(base, asset ? 1.09 : 1.045, hairline), hairMat, hairInk);
  const locks = mergeGeometries(STYLES[hairStyle]());
  if (asset) locks.scale(1.07, 1.05, 1.08);
  locks.computeVertexNormals();
  mesh(locks, hairMat, hairInk);

  if (headband) {
    const bandMat = toonMat(headband, { shade: 0.34, rim: 0.3 });
    const src = deformed(base, asset ? 1.115 : 1.075);
    const unit = base.attributes.position;
    const ia = src.index.array;
    const idx = [];
    for (let i = 0; i < ia.length; i += 3) {
      const y = (unit.getY(ia[i]) + unit.getY(ia[i + 1]) + unit.getY(ia[i + 2])) / 3;
      if (y > 0.2 && y < 0.4) idx.push(ia[i], ia[i + 1], ia[i + 2]);
    }
    src.setIndex(idx);
    const band = mesh(src, bandMat, null);
    band.material.side = THREE.DoubleSide;
    // knot and tails at the back
    const { p } = onHead(180, 17, asset ? 1.13 : 1.09);
    const tails = mergeGeometries([
      lock(p, new V3(0.3, -1, -0.22), 0.12, 0.034, 0.008, new V3(0.015, -0.01, -0.02)),
      lock(p, new V3(-0.2, -1, -0.3), 0.1, 0.034, 0.008, new V3(-0.015, -0.01, -0.02)),
      new THREE.SphereGeometry(0.016, 8, 6).translate(p.x, p.y, p.z).deleteAttribute('uv').deleteAttribute('normal'),
    ]);
    tails.computeVertexNormals();
    mesh(tails, bandMat, ink);
  }

  group.scale.setScalar(HEAD_SCALE);

  return { group, outlines, setFace: face.setFace, update: face.update };
}
