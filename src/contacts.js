import * as THREE from 'three';
import { DIM, solveIK } from './rig.js';

// Contact resolution between the two fighters (and each fighter with
// themselves). Bodies are approximated by capsules. Each frame:
//   1. the two torsos are pushed apart if they overlap,
//   2. limbs are re-solved, then relaxed against every capsule they touch,
//      keeping bone lengths exact by re-running the two-bone IK,
//   3. the corrections are low-pass filtered so a limb slides around an
//      obstacle instead of popping.
// The solve restarts from the authored pose every frame, so a limb can never
// get permanently stuck on the wrong side of a body.

const V3 = THREE.Vector3;
const UP = new V3(0, 1, 0);
const ITERATIONS = 9;

const RAD = {
  pelvis: 0.13, belly: 0.112, chest: 0.126, shoulders: 0.088, hips: 0.1, neck: 0.054, head: 0.118,
  upperArm: 0.062, foreArm: 0.054, hand: 0.05, thigh: 0.088, shin: 0.064,
};

const _d1 = new V3();
const _d2 = new V3();
const _r = new V3();
const c1 = new V3();
const c2 = new V3();
const _n = new V3();
const _p1 = new V3();
const _q1 = new V3();
const _p2 = new V3();
const _q2 = new V3();
const _pole = new V3();
const _hc = new V3();
const _tA = new V3();
const _tB = new V3();
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// Closest points between segments p1-q1 and p2-q2. Returns the parameter
// along the first segment; the points are written to c1 and c2.
function closest(p1, q1, p2, q2) {
  _d1.subVectors(q1, p1);
  _d2.subVectors(q2, p2);
  _r.subVectors(p1, p2);
  const a = _d1.lengthSq();
  const e = _d2.lengthSq();
  const f = _d2.dot(_r);
  let s = 0;
  let t = 0;
  if (a <= 1e-9 && e <= 1e-9) {
    s = 0;
    t = 0;
  } else if (a <= 1e-9) {
    t = clamp01(f / e);
  } else {
    const c = _d1.dot(_r);
    if (e <= 1e-9) {
      s = clamp01(-c / a);
    } else {
      const b = _d1.dot(_d2);
      const den = a * e - b * b;
      s = den > 1e-9 ? clamp01((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) {
        t = 0;
        s = clamp01(-c / a);
      } else if (t > 1) {
        t = 1;
        s = clamp01((b - c) / a);
      }
    }
  }
  c1.copy(p1).addScaledVector(_d1, s);
  c2.copy(p2).addScaledVector(_d2, t);
  return s;
}

function makeData(f) {
  const j = f.j;
  const cap = (a, b, r, id) => ({ a, b, r, id });
  const torso = [
    cap(j.P, j.P, RAD.pelvis, 'pelvis'),
    cap(j.P, j.C, RAD.belly, 'belly'),
    cap(j.C, j.N, RAD.chest, 'chest'),
    cap(j.sh[0], j.sh[1], RAD.shoulders, 'shoulders'),
    cap(j.hip[0], j.hip[1], RAD.hips, 'hips'),
    cap(j.N, j.head, RAD.neck, 'neck'),
    cap(j.head, j.head, RAD.head, 'head'),
  ];
  const limb = (kind, i) => {
    const arm = kind === 'arm';
    return {
      kind,
      root: arm ? j.sh[i] : j.hip[i],
      mid: arm ? j.el[i] : j.kn[i],
      end: arm ? j.ha[i] : j.an[i],
      a: arm ? DIM.upperArm : DIM.thigh,
      b: arm ? DIM.foreArm : DIM.shin,
      r1: arm ? RAD.upperArm : RAD.thigh,
      r2: arm ? RAD.foreArm : RAD.shin,
      minMid: arm ? 0.062 : 0.078,
      minEnd: arm ? 0.04 : 0.06,
      ikMid: new V3(),
      ikEnd: new V3(),
      offMid: new V3(),
      offEnd: new V3(),
      obstacles: [],
    };
  };
  return {
    f,
    torso,
    body: [torso[0], torso[1], torso[2], torso[6]],
    limbs: [limb('arm', 0), limb('arm', 1), limb('leg', 0), limb('leg', 1)],
    off: new V3(),
  };
}

// Which of a fighter's own torso capsules each limb segment ignores (the
// ones it grows out of).
const OWN_TORSO = {
  arm: { pelvis: '', belly: '', chest: 'U', shoulders: 'UL', hips: '', neck: 'U', head: 'U' },
  leg: { pelvis: 'U', belly: 'U', chest: '', shoulders: '', hips: 'UL', neck: '', head: '' },
};

export class Contacts {
  constructor(fighters) {
    this.data = fighters.map(makeData);
    for (let k = 0; k < 2; k++) {
      const me = this.data[k];
      const other = this.data[1 - k];
      for (const L of me.limbs) {
        const add = (a, b, r, dyn, skip = '') => L.obstacles.push({ a, b, r, dyn, skipU: skip.includes('U'), skipL: skip.includes('L') });
        for (const c of other.torso) add(c.a, c.b, c.r, false);
        for (const M of other.limbs) {
          add(M.root, M.mid, M.r1, true);
          add(M.mid, M.end, M.r2, true);
        }
        for (const c of me.torso) {
          const skip = OWN_TORSO[L.kind][c.id];
          if (skip !== 'UL') add(c.a, c.b, c.r, false, skip);
        }
        for (const M of me.limbs) {
          if (M === L) continue;
          add(M.root, M.mid, M.r1, true, M.kind === L.kind ? 'U' : '');
          add(M.mid, M.end, M.r2, true);
        }
      }
    }
  }

  reset() {
    for (const D of this.data) {
      D.off.set(0, 0, 0);
      for (const L of D.limbs) {
        L.offMid.set(0, 0, 0);
        L.offEnd.set(0, 0, 0);
      }
    }
  }

  // Call once per frame after both fighters have run update()/solve().
  resolve(dt, instant = false) {
    const k = instant ? 1 : 1 - Math.exp(-30 * dt);
    const [A, B] = this.data;

    // 1. torso separation
    _tA.set(0, 0, 0);
    _tB.set(0, 0, 0);
    for (let it = 0; it < 3; it++) {
      for (const sa of A.body) {
        for (const sb of B.body) {
          closest(_p1.copy(sa.a).add(_tA), _q1.copy(sa.b).add(_tA), _p2.copy(sb.a).add(_tB), _q2.copy(sb.b).add(_tB));
          const R = sa.r + sb.r;
          const d = c1.distanceTo(c2);
          if (d >= R) continue;
          if (d > 1e-5) _n.subVectors(c1, c2).multiplyScalar(1 / d);
          else _n.copy(UP);
          const pen = R - d;
          // sideways shared, vertical taken by whoever is on top
          _tA.x += _n.x * pen * 0.5;
          _tA.z += _n.z * pen * 0.5;
          _tB.x -= _n.x * pen * 0.5;
          _tB.z -= _n.z * pen * 0.5;
          if (c1.y >= c2.y) _tA.y += Math.abs(_n.y) * pen;
          else _tB.y += Math.abs(_n.y) * pen;
        }
      }
    }
    A.off.lerp(_tA, k);
    B.off.lerp(_tB, k);
    for (const D of this.data) {
      const j = D.f.j;
      for (const v of [j.P, j.C, j.N, j.head, j.sh[0], j.sh[1], j.hip[0], j.hip[1]]) v.add(D.off);
      D.f.solveLimbs();
      for (const L of D.limbs) {
        L.ikMid.copy(L.mid);
        L.ikEnd.copy(L.end);
      }
    }

    // 2. limb relaxation
    for (let it = 0; it < ITERATIONS; it++) {
      for (const D of this.data) for (const L of D.limbs) this.relax(L);
    }

    // 3. filter the corrections and restore exact bone lengths
    for (const D of this.data) {
      for (const L of D.limbs) {
        L.offMid.lerp(_n.subVectors(L.mid, L.ikMid), k);
        L.offEnd.lerp(_n.subVectors(L.end, L.ikEnd), k);
        L.mid.copy(L.ikMid).add(L.offMid);
        L.end.copy(L.ikEnd).add(L.offEnd);
        _pole.subVectors(L.mid, L.root);
        solveIK(L.root, L.end, L.a, L.b, _pole, L.mid, L.end, L.minMid, L.minEnd);
      }
    }
  }

  normal(d, L) {
    if (d > 1e-5) return _n.subVectors(c1, c2).multiplyScalar(1 / d);
    // centre lines cross: keep pushing the way the limb is already deflected
    if (L.offMid.lengthSq() > 1e-8) return _n.copy(L.offMid).normalize();
    return _n.copy(UP);
  }

  relax(L) {
    for (const ob of L.obstacles) {
      const w = ob.dyn ? 0.5 : 1;
      if (!ob.skipU) {
        const s = closest(L.root, L.mid, ob.a, ob.b);
        const d = c1.distanceTo(c2);
        const R = L.r1 + ob.r;
        if (d < R && s > 0.12) {
          this.normal(d, L);
          L.mid.addScaledVector(_n, ((R - d) * w) / Math.max(s, 0.4));
        }
      }
      if (!ob.skipL) {
        const s = closest(L.mid, L.end, ob.a, ob.b);
        const d = c1.distanceTo(c2);
        const R = L.r2 + ob.r;
        if (d < R) {
          this.normal(d, L);
          const w0 = 1 - s;
          const den = w0 * w0 + s * s;
          const pen = (R - d) * w;
          L.mid.addScaledVector(_n, (pen * w0) / den);
          L.end.addScaledVector(_n, (pen * s) / den);
        }
        if (L.kind === 'arm') {
          // the hand reaches a little past the wrist
          _hc.subVectors(L.end, L.mid).setLength(0.055).add(L.end);
          closest(_hc, _hc, ob.a, ob.b);
          const dh = c1.distanceTo(c2);
          const Rh = RAD.hand + ob.r;
          if (dh < Rh && dh > 1e-5) L.end.addScaledVector(_n.subVectors(c1, c2).multiplyScalar(1 / dh), (Rh - dh) * w);
        }
      }
    }
    _pole.subVectors(L.mid, L.root);
    solveIK(L.root, L.end, L.a, L.b, _pole, L.mid, L.end, L.minMid, L.minEnd);
  }
}
