import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { DIM } from './rig.js';
import { toonMat, setToonColor, outlineMat } from './toon.js';
import { buildHead } from './head.js';

// Procedural gi-clad body, cel shaded. Nothing here is skinned: every frame
// the surfaces are re-lofted around the solved joints, which gives smooth
// elbows, knees and spine without bone weights, and lets cloth parts (lapels,
// belt, skirt) ride on the torso surface.

const V3 = THREE.Vector3;
const Q = THREE.Quaternion;
const TAU = Math.PI * 2;
const AB = DIM.abdomen;
const UV_CELL = 0.075; // metres of cloth per weave-texture tile


// ---------------------------------------------------------------- grid mesh

class Grid {
  constructor(rows, cols, wrap, material, { uRep = 1, vOf = null, vRep = 1, flip = false } = {}) {
    this.flip = flip ? -1 : 1;
    this.rows = rows;
    this.cols = cols;
    this.wrap = wrap;
    this.n = cols + 1;
    const count = rows * this.n;
    this.pos = new Float32Array(count * 3);
    this.nor = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < this.n; j++) {
        uv[(i * this.n + j) * 2] = (j / cols) * uRep;
        uv[(i * this.n + j) * 2 + 1] = vOf ? vOf[i] : (i / Math.max(1, rows - 1)) * vRep;
      }
    }
    const idx = [];
    for (let i = 0; i < rows - 1; i++) {
      for (let j = 0; j < cols; j++) {
        const a = i * this.n + j;
        const b = a + this.n;
        if (flip) idx.push(a, a + 1, b, a + 1, b + 1, b);
        else idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    const g = new THREE.BufferGeometry();
    this.posAttr = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.norAttr = new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.posAttr);
    g.setAttribute('normal', this.norAttr);
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
  }

  // Ink line: a second mesh on the same geometry, drawn as an inverted hull.
  outline(material) {
    const m = new THREE.Mesh(this.mesh.geometry, material);
    m.frustumCulled = false;
    return m;
  }

  set(i, j, v) {
    const k = (i * this.n + j) * 3;
    this.pos[k] = v.x;
    this.pos[k + 1] = v.y;
    this.pos[k + 2] = v.z;
  }

  get(i, j, out) {
    const k = (i * this.n + j) * 3;
    return out.set(this.pos[k], this.pos[k + 1], this.pos[k + 2]);
  }

  // Smooth normals from grid neighbours (wrapping around the seam).
  finish() {
    const { rows, n, cols, pos, nor, wrap } = this;
    if (wrap) {
      for (let i = 0; i < rows; i++) {
        const a = i * n * 3;
        const b = (i * n + cols) * 3;
        pos[b] = pos[a];
        pos[b + 1] = pos[a + 1];
        pos[b + 2] = pos[a + 2];
      }
    }
    for (let i = 0; i < rows; i++) {
      const iu = Math.min(rows - 1, i + 1);
      const id = Math.max(0, i - 1);
      for (let j = 0; j < n; j++) {
        let jl;
        let jr;
        if (wrap) {
          const jj = j % cols;
          jl = (jj + cols - 1) % cols;
          jr = (jj + 1) % cols;
        } else {
          jl = Math.max(0, j - 1);
          jr = Math.min(n - 1, j + 1);
        }
        const l = (i * n + jl) * 3;
        const r = (i * n + jr) * 3;
        const u = (iu * n + j) * 3;
        const d = (id * n + j) * 3;
        const ux = pos[r] - pos[l];
        const uy = pos[r + 1] - pos[l + 1];
        const uz = pos[r + 2] - pos[l + 2];
        const vx = pos[u] - pos[d];
        const vy = pos[u + 1] - pos[d + 1];
        const vz = pos[u + 2] - pos[d + 2];
        let nx = vy * uz - vz * uy;
        let ny = vz * ux - vx * uz;
        let nz = vx * uy - vy * ux;
        const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
        const k = (i * n + j) * 3;
        if (len > 1e-9) {
          const inv = this.flip / len;
          nx *= inv;
          ny *= inv;
          nz *= inv;
        } else {
          nx = 0;
          ny = 1;
          nz = 0;
        }
        nor[k] = nx;
        nor[k + 1] = ny;
        nor[k + 2] = nz;
      }
    }
    this.posAttr.needsUpdate = true;
    this.norAttr.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- profiles

// Torso cross-sections: height above the pelvis centre, half width, front
// depth, back depth.
const PROFILE = [
  [-0.124, 0.001, 0.001, 0.001],
  [-0.118, 0.045, 0.036, 0.04],
  [-0.1, 0.1, 0.075, 0.08],
  [-0.06, 0.158, 0.1, 0.112],
  [-0.01, 0.172, 0.108, 0.118],
  [0.05, 0.16, 0.104, 0.103],
  [0.1, 0.142, 0.1, 0.092],
  [0.16, 0.136, 0.098, 0.088],
  [0.22, 0.146, 0.104, 0.093],
  [0.3, 0.172, 0.118, 0.102],
  [0.38, 0.2, 0.128, 0.11],
  [0.44, 0.212, 0.122, 0.112],
  [0.475, 0.204, 0.108, 0.108],
  [0.5, 0.174, 0.09, 0.1],
  [0.525, 0.138, 0.074, 0.092],
  [0.55, 0.1, 0.06, 0.078],
  [0.58, 0.066, 0.052, 0.062],
];

function profileAt(h, out) {
  const P = PROFILE;
  if (h <= P[0][0]) {
    out[0] = P[0][1];
    out[1] = P[0][2];
    out[2] = P[0][3];
    return out;
  }
  for (let k = 1; k < P.length; k++) {
    if (h <= P[k][0]) {
      const a = P[k - 1];
      const b = P[k];
      const t = (h - a[0]) / (b[0] - a[0]);
      out[0] = a[1] + (b[1] - a[1]) * t;
      out[1] = a[2] + (b[2] - a[2]) * t;
      out[2] = a[3] + (b[3] - a[3]) * t;
      return out;
    }
  }
  const l = P[P.length - 1];
  out[0] = l[1];
  out[1] = l[2];
  out[2] = l[3];
  return out;
}

const TORSO_HS = [
  -0.124, -0.121, -0.115, -0.105, -0.092, -0.07, -0.045, -0.02, 0.01, 0.04, 0.07, 0.1, 0.13, 0.16, 0.19, 0.22, 0.25, 0.28, 0.31,
  0.34, 0.37, 0.4, 0.425, 0.45, 0.47, 0.49, 0.508, 0.525,
];
const TORSO_COLS = 32;
const SE = 0.84; // superellipse exponent: < 1 squares the torso off slightly
const se = (c) => Math.sign(c) * Math.pow(Math.abs(c), SE);

// Limb radius profiles as [u, radius]; u runs 0..1 along the upper bone and
// 1..2 along the lower. Negative u rounds the cap behind the root joint, and
// the trailing entries that step back in u form the inside of the cuff.
const SLEEVE = [
  [-0.215, 0.001], [-0.2, 0.028], [-0.13, 0.058], [-0.04, 0.075], [0.1, 0.078], [0.3, 0.076], [0.55, 0.07], [0.78, 0.064],
  [0.93, 0.062], [1.0, 0.062], [1.07, 0.063], [1.25, 0.064], [1.5, 0.061], [1.72, 0.059], [1.765, 0.059],
  [1.762, 0.051], [1.7, 0.045],
];
const FOREARM = [[1.6, 0.045], [1.8, 0.043], [1.93, 0.038], [2.0, 0.036]];
const TROUSER = [
  [-0.2, 0.001], [-0.18, 0.03], [-0.1, 0.078], [0.0, 0.099], [0.15, 0.1], [0.4, 0.093], [0.7, 0.081], [0.9, 0.075],
  [1.0, 0.074], [1.1, 0.074], [1.3, 0.075], [1.55, 0.071], [1.8, 0.067], [1.865, 0.067], [1.862, 0.058],
  [1.8, 0.05],
];
const SHIN = [[1.72, 0.05], [1.88, 0.047], [1.96, 0.042], [2.0, 0.041]];
const LIMB_COLS = 14;

// Lapel centre line on the torso surface as [height, angle in degrees].
// Angle 0 is the wearer's left side, 90 the front. The left lapel crosses
// over the right; the right one is its mirror image.
const LAPEL_WAY = [
  [0.533, 248], [0.536, 290], [0.537, 325], [0.537, 360], [0.53, 400], [0.5, 424], [0.44, 434], [0.36, 441], [0.28, 448],
  [0.2, 456], [0.12, 464], [0.06, 470], [0.0, 474], [-0.06, 477],
];
const LAPEL_N = 34;
const LAPEL_ACROSS = [-1, -0.62, 0.62, 1];
const LAPEL_HALF = 0.026;

function catmull(way, t) {
  const n = way.length - 1;
  const f = Math.min(n - 1e-6, Math.max(0, t * n));
  const i = Math.floor(f);
  const u = f - i;
  const p0 = way[Math.max(0, i - 1)];
  const p1 = way[i];
  const p2 = way[i + 1];
  const p3 = way[Math.min(n, i + 2)];
  const out = [0, 0];
  for (let k = 0; k < 2; k++) {
    out[k] =
      0.5 *
      (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u * u * u);
  }
  return out;
}

function buildLapel(mirror) {
  const pr = [0, 0, 0];
  const path = [];
  for (let i = 0; i < LAPEL_N; i++) {
    const [h, deg] = catmull(LAPEL_WAY, i / (LAPEL_N - 1));
    path.push([h, (deg * Math.PI) / 180]);
  }
  const hs = [];
  const cs = [];
  const sn = [];
  for (let i = 0; i < LAPEL_N; i++) {
    const a = path[Math.max(0, i - 1)];
    const b = path[Math.min(LAPEL_N - 1, i + 1)];
    profileAt(path[i][0], pr);
    const R = (pr[0] + pr[1]) * 0.5;
    let th = b[0] - a[0];
    let tt = (b[1] - a[1]) * R;
    const len = Math.hypot(th, tt) || 1;
    th /= len;
    tt /= len;
    for (const c of LAPEL_ACROSS) {
      const h = path[i][0] + -tt * c * LAPEL_HALF;
      let ang = path[i][1] + ((th * c * LAPEL_HALF) / R);
      if (mirror) ang = Math.PI - ang;
      hs.push(h);
      cs.push(se(Math.cos(ang)));
      sn.push(se(Math.sin(ang)));
    }
  }
  return { hs, cs, sn };
}

// Angle of the left lapel centre line at height h (front part only).
function lapelAngleAt(h) {
  for (let k = 5; k < LAPEL_WAY.length; k++) {
    const a = LAPEL_WAY[k - 1];
    const b = LAPEL_WAY[k];
    if (h <= a[0] && h >= b[0]) {
      const t = (a[0] - h) / (a[0] - b[0]);
      return ((a[1] + (b[1] - a[1]) * t - 360) * Math.PI) / 180;
    }
  }
  return ((LAPEL_WAY[4][1] - 360) * Math.PI) / 180;
}

// ---------------------------------------------------------------- static parts

function part(geo, mat, pos, scale, rot) {
  const m = new THREE.Mesh(geo, mat);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (scale) m.scale.set(scale[0], scale[1], scale[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

// Copy with welded, smoothed normals: hard-edged boxes need this for their
// ink outline, or the inverted hull splits open along every edge.
function smoothCopy(geo) {
  let g = geo.clone();
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}

// A block that starts at `base` and extends `len` along +Y, optionally
// curled about X (toward the palm) or pointed along `dir`. `taper` scales
// the far end's width.
function segment(w, len, t, base, { curl = 0, dir = null, taper = 1 } = {}) {
  const g = new THREE.BoxGeometry(w, len, t);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setX(i, p.getX(i) * taper);
  g.translate(0, len / 2, 0);
  if (dir) g.applyQuaternion(new Q().setFromUnitVectors(new V3(0, 1, 0), dir.clone().normalize()));
  else if (curl) g.rotateX(curl);
  g.translate(base.x, base.y, base.z);
  return g;
}

// Big, blocky anime hand: a palm, four two-jointed fingers half curled to
// grip, and a thumb. The wrist is at the origin, +Y runs down the fingers,
// +Z is the palm side.
function buildHand(side, mat, ink, bandMat, bandInk) {
  const parts = [segment(0.072, 0.09, 0.034, new V3(0, 0.004, 0), { taper: 1.3 })];
  const fingers = [
    [0.0345, 0.04, 0.031, 0.0185],
    [0.0115, 0.044, 0.034, 0.019],
    [-0.0115, 0.041, 0.032, 0.0185],
    [-0.0345, 0.033, 0.026, 0.017],
  ];
  const c1 = 0.5;
  const c2 = 1.45;
  for (const [x, l1, l2, w] of fingers) {
    const base = new V3(side * x, 0.092, 0.003);
    parts.push(segment(w, l1, 0.022, base, { curl: c1 }));
    const mid = base.clone().add(new V3(0, Math.cos(c1) * l1, Math.sin(c1) * l1));
    parts.push(segment(w * 0.94, l2, 0.02, mid, { curl: c2, taper: 0.86 }));
  }
  const tb = new V3(side * 0.034, 0.02, 0.012);
  const td = new V3(side * 0.72, 0.6, 0.36).normalize();
  parts.push(segment(0.026, 0.044, 0.024, tb, { dir: td }));
  parts.push(segment(0.023, 0.036, 0.021, tb.clone().addScaledVector(td, 0.042), { dir: new V3(side * 0.28, 0.82, 0.5), taper: 0.84 }));
  const geo = mergeGeometries(parts);
  geo.scale(1.12, 1.12, 1.12);
  const hand = part(geo, mat);
  hand.add(new THREE.Mesh(smoothCopy(geo), ink));

  const bandGeo = new THREE.CylinderGeometry(0.046, 0.044, 0.042, 16);
  bandGeo.scale(1, 1, 0.9);
  bandGeo.translate(0, -0.016, 0);
  const band = part(bandGeo, bandMat);
  band.add(new THREE.Mesh(bandGeo, bandInk));
  hand.add(band);
  hand.userData.inks = [hand.children[0], band.children[0]];
  return hand;
}

// Wedge-shaped foot with five separate toes. Ankle at the origin, +Z toward
// the toes, sole at y = -0.056. `s` is +1 for the left foot.
function buildFoot(s, mat, ink) {
  const block = (x0, x1, y0, y1, z0, z1, shape) => {
    const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    if (shape) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const t = (p.getZ(i) - z0) / (z1 - z0);
        shape(p, i, t);
      }
    }
    return g;
  };
  // heel to ball: low at the front, wide at the ball, narrow at the heel
  const parts = [
    block(-0.04, 0.04, -0.056, 0.036, -0.068, 0.15, (p, i, t) => {
      p.setX(i, p.getX(i) * (0.78 + 0.42 * t));
      if (p.getY(i) > 0) p.setY(i, 0.036 - 0.058 * t);
    }),
  ];
  // toes, big toe on the inside
  const toes = [
    [-0.03, 0.03, 0.05, -0.02],
    [-0.006, 0.016, 0.042, -0.026],
    [0.0115, 0.015, 0.037, -0.028],
    [0.028, 0.014, 0.031, -0.03],
    [0.0435, 0.013, 0.025, -0.032],
  ];
  for (const [x, w, len, top] of toes) {
    parts.push(block(s * x - w / 2, s * x + w / 2, -0.056, top, 0.152, 0.152 + len, (p, i, t) => {
      if (p.getY(i) > -0.05 && t > 0.5) p.setY(i, p.getY(i) - 0.008);
    }));
  }
  const geo = mergeGeometries(parts);
  geo.scale(1.1, 1.1, 1.1);
  const foot = part(geo, mat);
  foot.add(new THREE.Mesh(smoothCopy(geo), ink));
  foot.userData.inks = [foot.children[0]];
  return foot;
}

// ---------------------------------------------------------------- body

const _a = new V3();
const _b = new V3();
const _c = new V3();
const _v = new V3();
const _t = new V3();
const _n = new V3();
const _u1 = new V3();
const _u2 = new V3();
const _q = new Q();
const _m = new THREE.Matrix4();
const _pr = [0, 0, 0];
const GRAVITY = -9.8;

export class Body {
  constructor({ gi = 0xf2f0ea, skin = 0xd9a47a, hair = 0x2a1c12, belt = 0xffffff, hairStyle = 'spiky', eyes = {}, headband = null, accent = 0x23222f, face = null, tint = 0xffffff } = {}) {
    // With the face asset, body skin is the face texture's own tone times the fighter's tint
    if (face) skin = face.skinColor.clone().multiply(new THREE.Color(tint));
    this.group = new THREE.Group();
    this.outlines = [];
    const giCol = new THREE.Color(gi);
    const lum = giCol.r * 0.3 + giCol.g * 0.59 + giCol.b * 0.11;
    this.giMat = toonMat(gi, { shade: 0.32, rim: 0.3 });
    this.giMat2 = toonMat(gi, { shade: 0.32, rim: 0.3, side: THREE.DoubleSide });
    this.lapelMat = toonMat(giCol.clone().multiplyScalar(lum > 0.5 ? 0.86 : 1.35), { shade: 0.32, rim: 0.2, side: THREE.DoubleSide });
    this.skinMat = toonMat(skin, { shade: 0.34, rim: 0.22 });
    this.beltMat = toonMat(belt, { shade: 0.32, rim: 0.3, side: THREE.DoubleSide });
    this.barMat = toonMat(belt, { shade: 0.32, rim: 0.3, side: THREE.DoubleSide });
    this.giInk = outlineMat(giCol.clone().multiplyScalar(lum > 0.5 ? 0.16 : 0.22).lerp(new THREE.Color(0x120e1a), 0.5), 0.0034);
    this.skinInk = outlineMat(new THREE.Color(skin).multiplyScalar(0.25), 0.003);
    this.limbInk = outlineMat(new THREE.Color(skin).multiplyScalar(0.16), 0.0042);
    this.beltInk = outlineMat(0x100c14, 0.003);
    this.bandMat = toonMat(accent, { shade: 0.34, rim: 0.3 });

    const g = this.group;
    const add = (grid, ink) => {
      g.add(grid.mesh);
      if (ink) {
        const o = grid.outline(ink);
        g.add(o);
        this.outlines.push(o);
      }
      return grid;
    };
    const inked = (mesh, ink) => {
      const o = new THREE.Mesh(mesh.geometry, ink);
      mesh.add(o);
      this.outlines.push(o);
      return mesh;
    };

    // Torso (jacket and hips in one loft)
    this.torso = add(new Grid(TORSO_HS.length, TORSO_COLS, true, this.giMat, { uRep: 14, vOf: TORSO_HS.map((h) => h / UV_CELL) }), this.giInk);
    this.cx = [];
    this.sz = [];
    for (let j = 0; j < TORSO_COLS; j++) {
      const a = (j / TORSO_COLS) * TAU;
      this.cx.push(se(Math.cos(a)));
      this.sz.push(se(Math.sin(a)));
    }
    this.skirt = add(new Grid(5, TORSO_COLS, true, this.giMat2, { uRep: 15, vRep: 2.4 }), this.giInk);
    this.beltBand = add(new Grid(4, TORSO_COLS, true, this.beltMat, { uRep: 14, vRep: 0.6 }), this.beltInk);
    this.neck = add(new Grid(5, 16, true, this.skinMat), this.skinInk);
    this.chestSkin = add(new Grid(9, 5, false, this.skinMat));
    this.chestSkin.mesh.castShadow = false;
    this.lapels = [buildLapel(false), buildLapel(true)].map((data, k) => {
      const grid = add(new Grid(LAPEL_N, LAPEL_ACROSS.length - 1, false, this.lapelMat, { uRep: 0.7, vRep: 14, flip: k === 1 }));
      grid.data = data;
      return grid;
    });

    // Limbs
    const limbV = (prof, a, b) => prof.map(([u]) => (u <= 1 ? u * a : a + (u - 1) * b) / UV_CELL);
    this.sleeve = [];
    this.forearm = [];
    this.trouser = [];
    this.shin = [];
    this.hand = [];
    this.foot = [];
    this.anklet = [];
    this.bend = [];
    for (let i = 0; i < 2; i++) {
      this.sleeve.push(add(new Grid(SLEEVE.length, LIMB_COLS, true, this.giMat2, { uRep: 5, vOf: limbV(SLEEVE, DIM.upperArm, DIM.foreArm) }), this.giInk));
      this.forearm.push(add(new Grid(FOREARM.length, 10, true, this.skinMat), this.skinInk));
      this.trouser.push(add(new Grid(TROUSER.length, LIMB_COLS + 2, true, this.giMat2, { uRep: 7, vOf: limbV(TROUSER, DIM.thigh, DIM.shin) }), this.giInk));
      this.shin.push(add(new Grid(SHIN.length, 10, true, this.skinMat), this.skinInk));
      this.hand.push(buildHand(i === 0 ? 1 : -1, this.skinMat, this.limbInk, this.bandMat, this.beltInk));
      this.foot.push(buildFoot(i === 0 ? 1 : -1, this.skinMat, this.limbInk));
      this.outlines.push(...this.hand[i].userData.inks, ...this.foot[i].userData.inks);
      const ankGeo = new THREE.CylinderGeometry(0.052, 0.05, 0.05, 16);
      const anklet = part(ankGeo, this.bandMat);
      const ankInk = new THREE.Mesh(ankGeo, this.beltInk);
      anklet.add(ankInk);
      this.outlines.push(ankInk);
      this.anklet.push(anklet);
      g.add(this.hand[i], this.foot[i], anklet);
      this.bend.push(new V3(0, 0, 1), new V3(1, 0, 0));
    }
    this.ringCos = [];
    this.ringSin = [];
    for (let j = 0; j < 32; j++) {
      this.ringCos.push(Math.cos((j / 32) * TAU));
      this.ringSin.push(Math.sin((j / 32) * TAU));
    }

    // Head
    this.headRig = buildHead({ skin, hair, hairStyle, eyes, headband, asset: face, tint });
    this.head = this.headRig.group;
    this.outlines.push(...this.headRig.outlines);
    g.add(this.head);

    // Belt knot and tails
    this.knot = inked(part(new THREE.SphereGeometry(1, 14, 10), this.beltMat, null, [0.034, 0.024, 0.02]), this.beltInk);
    g.add(this.knot);
    this.tails = [];
    for (let i = 0; i < 2; i++) {
      const pts = [new V3(), new V3(), new V3(), new V3()];
      this.tails.push({
        pts,
        prev: pts.map(() => new V3()),
        band: add(new Grid(3, 1, false, this.beltMat, { uRep: 0.5, vRep: 1.4 })),
        bar: add(new Grid(2, 1, false, this.barMat, { uRep: 0.5, vRep: 0.7 })),
      });
    }
    this.clothReset = true;

    // Per-frame torso state
    this.P = new V3();
    this.C = new V3();
    this.N = new V3();
    this.py = new V3();
    this.cy = new V3();
    this.pq = new Q();
    this.cq = new Q();
    this.fc = new V3();
    this.fx = new V3();
    this.fz = new V3();
    this.h = NaN;
    this.w = 0;
    this.df = 0;
    this.db = 0;
    this.breath = 0;
  }

  setBelt(color, bar) {
    setToonColor(this.beltMat, color);
    setToonColor(this.barMat, bar);
  }

  setFace(name) {
    this.headRig.setFace(name);
  }

  resetCloth() {
    this.clothReset = true;
  }

  // ----- torso surface -----

  frame(h) {
    if (h === this.h) return;
    this.h = h;
    const { P, C, N, fc } = this;
    if (h <= 0) {
      fc.copy(P).addScaledVector(this.py, h);
    } else if (h < AB) {
      const s = h / AB;
      const s2 = s * s;
      const s3 = s2 * s;
      fc.copy(P).multiplyScalar(2 * s3 - 3 * s2 + 1);
      fc.addScaledVector(this.py, (s3 - 2 * s2 + s) * AB);
      fc.addScaledVector(C, -2 * s3 + 3 * s2);
      fc.addScaledVector(this.cy, (s3 - s2) * AB);
    } else {
      fc.copy(C).addScaledVector(_t.subVectors(N, C), (h - AB) / DIM.chest);
    }
    let b = Math.min(1, Math.max(0, (h - 0.02) / 0.28));
    b = b * b * (3 - 2 * b);
    _q.slerpQuaternions(this.pq, this.cq, b);
    this.fx.set(1, 0, 0).applyQuaternion(_q);
    this.fz.set(0, 0, 1).applyQuaternion(_q);
    profileAt(h, _pr);
    this.w = _pr[0];
    const chesty = Math.min(1, Math.max(0, (h - 0.14) / 0.2));
    this.df = _pr[1] * (1 + 0.04 * this.breath * chesty);
    this.db = _pr[2];
  }

  // Point on the torso surface. cx/sz are superellipse-shaped cos/sin.
  surface(h, cx, sz, off, scale, out) {
    this.frame(h);
    const d = sz >= 0 ? this.df : this.db;
    let lx = this.w * scale * cx;
    let lz = d * scale * sz;
    if (off) {
      const nx = cx / this.w;
      const nz = sz / d;
      const k = off / (Math.hypot(nx, nz) || 1);
      lx += nx * k;
      lz += nz * k;
    }
    const { fc, fx, fz } = this;
    return out.set(fc.x + fx.x * lx + fz.x * lz, fc.y + fx.y * lx + fz.y * lz, fc.z + fx.z * lx + fz.z * lz);
  }

  // ----- limbs -----

  limb(grid, A, M, E, prof, bendR, B) {
    const a = _u1.subVectors(M, A).length();
    const b = _u2.subVectors(E, M).length();
    _u1.multiplyScalar(1 / (a || 1));
    _u2.multiplyScalar(1 / (b || 1));
    _n.crossVectors(_u1, _u2);
    if (_n.lengthSq() > 1e-5) {
      B.copy(_n).normalize();
    }
    const rb = Math.min(bendR, a * 0.45, b * 0.45);
    const cols = grid.cols;
    for (let i = 0; i < prof.length; i++) {
      const u = prof[i][0];
      const r = prof[i][1];
      const x = u <= 1 ? u * a : a + (u - 1) * b;
      if (x < a - rb) {
        _c.copy(A).addScaledVector(_u1, x);
        _t.copy(_u1);
      } else if (x > a + rb) {
        _c.copy(M).addScaledVector(_u2, x - a);
        _t.copy(_u2);
      } else {
        const s = (x - (a - rb)) / (2 * rb);
        // Quadratic Bezier through (M - u1*rb), M, (M + u2*rb); the weights sum to 1
        _c.copy(M).addScaledVector(_u1, -rb * (1 - s) * (1 - s)).addScaledVector(_u2, rb * s * s);
        _t.copy(_u1).multiplyScalar(1 - s).addScaledVector(_u2, s).normalize();
      }
      _a.crossVectors(_t, B).normalize();
      for (let j = 0; j < cols; j++) {
        const ang = (j / cols) * TAU;
        const co = Math.cos(ang) * r;
        const si = Math.sin(ang) * r;
        _v.set(_c.x + _a.x * co + B.x * si, _c.y + _a.y * co + B.y * si, _c.z + _a.z * co + B.z * si);
        grid.set(i, j, _v);
      }
    }
    grid.finish();
  }

  // ----- per-frame update -----

  update(j, w, dt, breath) {
    this.P.copy(j.P);
    this.C.copy(j.C);
    this.N.copy(j.N);
    this.pq.copy(w.pq);
    this.cq.copy(w.cq);
    this.py.set(0, 1, 0).applyQuaternion(w.pq);
    this.cy.set(0, 1, 0).applyQuaternion(w.cq);
    this.breath = breath;
    this.h = NaN;

    // Torso
    for (let i = 0; i < TORSO_HS.length; i++) {
      for (let k = 0; k < TORSO_COLS; k++) this.torso.set(i, k, this.surface(TORSO_HS[i], this.cx[k], this.sz[k], 0, 1, _v));
    }
    this.torso.finish();

    // Jacket skirt, draped over the thighs
    const SK = [[-0.125, 1.215], [-0.085, 1.17], [-0.035, 1.11], [0.02, 1.06], [0.07, 1.035]];
    for (let i = 0; i < SK.length; i++) {
      for (let k = 0; k < TORSO_COLS; k++) {
        this.surface(SK[i][0], this.cx[k], this.sz[k], 0, SK[i][1], _v);
        if (i < 4) {
          for (let s = 0; s < 2; s++) {
            _a.subVectors(j.kn[s], j.hip[s]);
            const t = Math.min(1, Math.max(0, _b.subVectors(_v, j.hip[s]).dot(_a) / _a.lengthSq()));
            _b.copy(j.hip[s]).addScaledVector(_a, t);
            const R = 0.112 - 0.016 * t;
            const d = _c.subVectors(_v, _b).length();
            if (d < R && d > 1e-5) _v.copy(_b).addScaledVector(_c, R / d);
          }
          if (_v.y < 0.012) _v.y = 0.012;
        }
        this.skirt.set(i, k, _v);
      }
    }
    this.skirt.finish();

    // Belt band
    const BB = [[0.046, 0.006], [0.051, 0.016], [0.091, 0.016], [0.096, 0.006]];
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < TORSO_COLS; k++) this.beltBand.set(i, k, this.surface(BB[i][0], this.cx[k], this.sz[k], BB[i][1], 1.035, _v));
    }
    this.beltBand.finish();

    // Lapels and the skin showing between them
    for (let s = 0; s < 2; s++) {
      const grid = this.lapels[s];
      const { hs, cs, sn } = grid.data;
      const lift = s === 0 ? 0.013 : 0.008;
      let q = 0;
      for (let i = 0; i < LAPEL_N; i++) {
        for (let k = 0; k < 4; k++, q++) {
          const scale = hs[q] < 0.07 ? 1.035 + Math.min(0.14, (0.07 - hs[q]) * 0.95) : 1;
          grid.set(i, k, this.surface(hs[q], cs[q], sn[q], k === 0 || k === 3 ? 0.004 : lift, scale, _v));
        }
      }
      grid.finish();
    }
    for (let i = 0; i < 9; i++) {
      const h = 0.265 + (0.535 - 0.265) * (i / 8);
      const aL = lapelAngleAt(h);
      const aR = Math.PI - aL;
      for (let k = 0; k <= 5; k++) {
        const ang = aL + (aR - aL) * (k / 5);
        this.chestSkin.set(i, k, this.surface(h, se(Math.cos(ang)), se(Math.sin(ang)), 0.0015, 1, _v));
      }
    }
    this.chestSkin.finish();

    // Neck: trapezius rings from the torso, blending into a round column
    const headBase = _b.set(0, -0.078, -0.022).applyQuaternion(w.hq).add(j.head);
    const neckLow = _a.copy(this.N).addScaledVector(this.cy, 0.055);
    for (let i = 0; i < 5; i++) {
      if (i < 2) {
        const h = i === 0 ? 0.49 : 0.532;
        for (let k = 0; k < 16; k++) this.neck.set(i, k, this.surface(h, this.cx[k * 2], this.sz[k * 2], 0, i === 0 ? 0.9 : 0.97, _v));
      } else {
        const f = (i - 2) / 2;
        _c.lerpVectors(neckLow, headBase, f);
        _q.slerpQuaternions(w.cq, w.hq, 0.25 + 0.75 * f);
        _u1.set(1, 0, 0).applyQuaternion(_q);
        _u2.set(0, 0, 1).applyQuaternion(_q);
        const r = i === 2 ? 0.06 : i === 3 ? 0.052 : 0.05;
        for (let k = 0; k < 16; k++) {
          const co = this.ringCos[k * 2] * r;
          const si = this.ringSin[k * 2] * r;
          _v.set(_c.x + _u1.x * co + _u2.x * si, _c.y + _u1.y * co + _u2.y * si, _c.z + _u1.z * co + _u2.z * si);
          this.neck.set(i, k, _v);
        }
      }
    }
    this.neck.finish();

    this.head.position.copy(j.head);
    this.head.quaternion.copy(w.hq);
    this.headRig.update(dt);

    // Limbs, hands and feet
    for (let i = 0; i < 2; i++) {
      const armB = this.bend[i * 2];
      const legB = this.bend[i * 2 + 1];
      this.limb(this.sleeve[i], j.sh[i], j.el[i], j.ha[i], SLEEVE, 0.05, armB);
      this.limb(this.forearm[i], j.sh[i], j.el[i], j.ha[i], FOREARM, 0.05, armB);
      this.limb(this.trouser[i], j.hip[i], j.kn[i], j.an[i], TROUSER, 0.078, legB);
      this.limb(this.shin[i], j.hip[i], j.kn[i], j.an[i], SHIN, 0.078, legB);

      // Hand: Y along the forearm, palm facing into the bend plane
      _u2.subVectors(j.ha[i], j.el[i]).normalize();
      _a.crossVectors(_u2, armB).normalize();
      _b.crossVectors(_u2, _a).normalize();
      this.hand[i].quaternion.setFromRotationMatrix(_m.makeBasis(_b, _u2, _a));
      this.hand[i].position.copy(j.ha[i]).addScaledVector(_u2, -0.004);

      this.placeFoot(i, j, w);
      _u1.subVectors(j.an[i], j.kn[i]).normalize();
      this.anklet[i].position.copy(j.an[i]).addScaledVector(_u1, -0.045);
      this.anklet[i].quaternion.setFromUnitVectors(_t.set(0, 1, 0), _u1);
    }

    this.updateBelt(j, dt);
  }

  placeFoot(i, j, w) {
    const an = j.an[i];
    const s = _u1.subVectors(an, j.kn[i]).normalize();
    // Kneecap direction: the way the knee points out of the hip-ankle line
    const kd = _a.addVectors(j.hip[i], an).multiplyScalar(-0.5).add(j.kn[i]);
    if (kd.lengthSq() < 4e-4) kd.set(0, 0, 1).applyQuaternion(w.pq);
    const f0 = _b.copy(kd).addScaledVector(s, -kd.dot(s));
    if (f0.lengthSq() < 1e-5) f0.set(0, 0, 1).applyQuaternion(w.pq).addScaledVector(s, -_t.set(0, 0, 1).applyQuaternion(w.pq).dot(s));
    f0.normalize();
    const f = _c.copy(f0).multiplyScalar(0.86).addScaledVector(s, 0.4).normalize();
    if (an.y < 0.12 && f.y > 0.06) {
      f.y = 0.06;
      f.normalize();
    }
    const toeY = an.y + f.y * 0.17 - 0.03;
    if (toeY < 0.02) {
      f.y += (0.02 - toeY) / 0.17;
      f.normalize();
    }
    const u = _t.copy(s).multiplyScalar(-1).addScaledVector(f0, 0.6);
    u.addScaledVector(f, -u.dot(f));
    if (u.lengthSq() < 1e-4) u.set(0, 1, 0).addScaledVector(f, -f.y);
    u.normalize();
    _n.crossVectors(u, f).normalize();
    this.foot[i].quaternion.setFromRotationMatrix(_m.makeBasis(_n, u, f));
    this.foot[i].position.copy(an);
    // Keep the sole off the mat when the foot is planted flat
    if (u.y > 0.5 && an.y - 0.056 * u.y < 0.004) this.foot[i].position.y += 0.004 - (an.y - 0.056 * u.y);
  }

  updateBelt(j, dt) {
    // Knot sits on the front of the belt
    const anchor = this.surface(0.071, 0, 1, 0.03, 1.035, _a);
    this.knot.position.copy(anchor);
    this.knot.quaternion.copy(this.pq);
    const out = _b.copy(this.fz);
    const side = _c.copy(this.fx);
    const step = Math.min(dt, 1 / 30);
    const L = 0.058;
    for (let t = 0; t < 2; t++) {
      const tail = this.tails[t];
      const sg = t === 0 ? 1 : -1;
      const { pts, prev } = tail;
      pts[0].copy(anchor).addScaledVector(side, sg * 0.016);
      if (this.clothReset) {
        _t.set(0, -1, 0).addScaledVector(side, sg * 0.45).addScaledVector(out, 0.25).normalize();
        for (let k = 1; k < 4; k++) {
          pts[k].copy(pts[k - 1]).addScaledVector(_t, L);
          prev[k].copy(pts[k]);
        }
      } else if (step > 0) {
        for (let k = 1; k < 4; k++) {
          _t.subVectors(pts[k], prev[k]).multiplyScalar(0.9);
          if (_t.lengthSq() > 0.0036) _t.setLength(0.06);
          prev[k].copy(pts[k]);
          pts[k].add(_t);
          pts[k].y += GRAVITY * step * step;
          pts[k].addScaledVector(side, sg * 1.6 * step * step).addScaledVector(out, 0.8 * step * step);
        }
      }
      for (let it = 0; it < 4; it++) {
        for (let k = 1; k < 4; k++) {
          _t.subVectors(pts[k], pts[k - 1]);
          const d = _t.length() || 1e-6;
          pts[k].copy(pts[k - 1]).addScaledVector(_t, L / d);
          // collide with hips, thighs and the mat
          _t.subVectors(pts[k], this.P);
          const dp = _t.length();
          if (dp < 0.185 && dp > 1e-5) pts[k].copy(this.P).addScaledVector(_t, 0.185 / dp);
          for (let s = 0; s < 2; s++) {
            _u1.subVectors(j.kn[s], j.hip[s]);
            const tt = Math.min(1, Math.max(0, _u2.subVectors(pts[k], j.hip[s]).dot(_u1) / _u1.lengthSq()));
            _u2.copy(j.hip[s]).addScaledVector(_u1, tt);
            _t.subVectors(pts[k], _u2);
            const dl = _t.length();
            if (dl < 0.118 && dl > 1e-5) pts[k].copy(_u2).addScaledVector(_t, 0.118 / dl);
          }
          if (pts[k].y < 0.014) pts[k].y = 0.014;
        }
      }
      // Ribbons
      for (let k = 0; k < 4; k++) {
        const a = pts[Math.max(0, k - 1)];
        const b = pts[Math.min(3, k + 1)];
        _u1.subVectors(b, a).normalize();
        _u2.subVectors(pts[k], this.P).normalize();
        _t.crossVectors(_u1, _u2);
        if (_t.lengthSq() < 1e-4) _t.copy(side);
        _t.setLength(0.019);
        _v.copy(pts[k]).sub(_t);
        _n.copy(pts[k]).add(_t);
        if (k < 3) {
          tail.band.set(k, 0, _v);
          tail.band.set(k, 1, _n);
        }
        if (k >= 2) {
          tail.bar.set(k - 2, 0, _v);
          tail.bar.set(k - 2, 1, _n);
        }
      }
      tail.band.finish();
      tail.bar.finish();
    }
    this.clothReset = false;
  }
}
