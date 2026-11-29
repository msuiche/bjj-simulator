import * as THREE from 'three';

const V3 = THREE.Vector3;
const Q = THREE.Quaternion;
const Y_AXIS = new V3(0, 1, 0);

// Body dimensions in metres (roughly a 1.78 m adult).
export const DIM = {
  abdomen: 0.22,
  chest: 0.30,
  shoulderX: 0.19,
  shoulderY: 0.25,
  neck: 0.07,
  headR: 0.105,
  upperArm: 0.30,
  foreArm: 0.27,
  hipX: 0.10,
  hipY: -0.02,
  thigh: 0.44,
  shin: 0.43,
};

export function frameQuat(up, fwd) {
  const y = up.clone().normalize();
  const z = fwd.clone().addScaledVector(y, -fwd.dot(y));
  if (z.lengthSq() < 1e-8) z.set(y.y, y.z, y.x).addScaledVector(y, -(y.y * y.x + y.z * y.y + y.x * y.z));
  z.normalize();
  const x = new V3().crossVectors(y, z);
  return new Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

// A rig is the full numeric pose of one fighter. Limb targets are stored in
// body-local space (hands relative to the chest, feet relative to the pelvis)
// so limbs follow the torso naturally when a body rolls between poses.
export class Rig {
  constructor() {
    this.p = new V3();
    this.pq = new Q();
    this.cq = new Q();
    this.hq = new Q();
    this.hand = [new V3(), new V3()];
    this.elbow = [new V3(), new V3()];
    this.foot = [new V3(), new V3()];
    this.knee = [new V3(), new V3()];
  }

  copy(o) {
    this.p.copy(o.p);
    this.pq.copy(o.pq);
    this.cq.copy(o.cq);
    this.hq.copy(o.hq);
    for (let i = 0; i < 2; i++) {
      this.hand[i].copy(o.hand[i]);
      this.elbow[i].copy(o.elbow[i]);
      this.foot[i].copy(o.foot[i]);
      this.knee[i].copy(o.knee[i]);
    }
    return this;
  }

  clone() {
    return new Rig().copy(this);
  }

  // t may run slightly outside 0..1 (anticipation and overshoot).
  static lerp(a, b, t, out) {
    out.p.lerpVectors(a.p, b.p, t);
    out.pq.slerpQuaternions(a.pq, b.pq, t);
    out.cq.slerpQuaternions(a.cq, b.cq, t);
    out.hq.slerpQuaternions(a.hq, b.hq, t);
    for (let i = 0; i < 2; i++) {
      out.hand[i].lerpVectors(a.hand[i], b.hand[i], t);
      out.foot[i].lerpVectors(a.foot[i], b.foot[i], t);
      out.elbow[i].lerpVectors(a.elbow[i], b.elbow[i], t);
      out.knee[i].lerpVectors(a.knee[i], b.knee[i], t);
      if (out.elbow[i].lengthSq() < 1e-6) out.elbow[i].copy(b.elbow[i]);
      if (out.knee[i].lengthSq() < 1e-6) out.knee[i].copy(b.knee[i]);
      out.elbow[i].normalize();
      out.knee[i].normalize();
    }
    return out;
  }
}

// Build a rig from a world-space authored spec. `sign` (+1/-1) rotates the
// whole pose 180 degrees about the vertical axis.
export function rigFromSpec(s, sign = 1) {
  const v = (a) => new V3(a[0] * sign, a[1], a[2] * sign);
  const r = new Rig();
  r.p.copy(v(s.p));
  r.pq.copy(frameQuat(v(s.pu), v(s.pf)));
  r.cq.copy(frameQuat(v(s.cu), v(s.cf)));
  r.hq.copy(s.hu ? frameQuat(v(s.hu), v(s.hf || s.cf)) : r.cq);
  const C = new V3(0, DIM.abdomen, 0).applyQuaternion(r.pq).add(r.p);
  const cInv = r.cq.clone().invert();
  const pInv = r.pq.clone().invert();
  const hands = [s.lh, s.rh];
  const elbows = [s.le, s.re];
  const feet = [s.lf, s.rf];
  const knees = [s.lk, s.rk];
  for (let i = 0; i < 2; i++) {
    r.hand[i].copy(v(hands[i])).sub(C).applyQuaternion(cInv);
    r.elbow[i].copy(v(elbows[i])).normalize().applyQuaternion(cInv);
    r.foot[i].copy(v(feet[i])).sub(r.p).applyQuaternion(pInv);
    r.knee[i].copy(v(knees[i])).normalize().applyQuaternion(pInv);
  }
  return r;
}

const _dir = new V3();
const _perp = new V3();
const _upPerp = new V3();
const _tmp = new V3();

// Analytic two-bone IK. The middle joint bends toward `pole`; if that would
// push it through the mat it is swung upward around the root-target axis.
export function solveIK(root, target, a, b, pole, outMid, outEnd, minMidY, minEndY) {
  _tmp.copy(target);
  if (_tmp.y < minEndY) _tmp.y = minEndY;
  _dir.subVectors(_tmp, root);
  let d = _dir.length();
  if (d < 1e-5) {
    _dir.set(0, -1, 0);
    d = 1e-5;
  } else {
    _dir.multiplyScalar(1 / d);
  }
  d = Math.min(Math.max(d, Math.abs(a - b) + 0.01), a + b - 0.004);
  const cosA = (a * a + d * d - b * b) / (2 * a * d);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _perp.copy(pole).addScaledVector(_dir, -pole.dot(_dir));
  if (_perp.lengthSq() < 1e-6) {
    _perp.set(_dir.y, _dir.z, _dir.x);
    _perp.addScaledVector(_dir, -_perp.dot(_dir));
  }
  _perp.normalize();
  outMid.copy(root).addScaledVector(_dir, a * cosA).addScaledVector(_perp, a * sinA);
  if (outMid.y < minMidY) {
    _upPerp.copy(Y_AXIS).addScaledVector(_dir, -_dir.y);
    if (_upPerp.lengthSq() > 1e-4) {
      _upPerp.normalize();
      for (let s = 0.15; s <= 1.001; s += 0.17) {
        _tmp.copy(_perp).multiplyScalar(1 - s).addScaledVector(_upPerp, s).normalize();
        outMid.copy(root).addScaledVector(_dir, a * cosA).addScaledVector(_tmp, a * sinA);
        if (outMid.y >= minMidY) break;
      }
    }
  }
  outEnd.copy(root).addScaledVector(_dir, d);
}
