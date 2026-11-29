import * as THREE from 'three';
import { DIM, Rig, frameQuat, rigFromSpec, solveIK } from './rig.js';
import { Body } from './body.js';

export { DIM, Rig, frameQuat, rigFromSpec };

const V3 = THREE.Vector3;
const Q = THREE.Quaternion;
const X_AXIS = new V3(1, 0, 0);
const Z_AXIS = new V3(0, 0, 1);
const _q1 = new Q();
const _t1 = new V3();
const _t2 = new V3();

export const BELTS = {
  white: { name: 'White', color: 0xe9e6dc, skill: 0.22 },
  blue: { name: 'Blue', color: 0x1c46b0, skill: 0.42 },
  purple: { name: 'Purple', color: 0x5b2a8c, skill: 0.6 },
  brown: { name: 'Brown', color: 0x5a3519, skill: 0.76 },
  black: { name: 'Black', color: 0x141414, skill: 0.92 },
};

// Ease with a touch of anticipation at the start and overshoot at the end.
function ease(t) {
  const c = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  return c - 0.035 * Math.sin(Math.PI * 2 * t);
}

// Easing for a chain of key poses: accelerate out of the first, carry speed
// through the middle ones, and settle into the last, so the movement flows
// through each in-between pose instead of stopping on it.
const FLOW = {
  in: (t) => 1 - Math.cos((t * Math.PI) / 2),
  mid: (t) => t,
  out: (t) => Math.sin((t * Math.PI) / 2) + 0.03 * Math.sin(Math.PI * t) * (1 - t),
};

export class Fighter {
  constructor({ gi = 0xf2f0ea, belt = 'white', skin = 0xd9a47a, hair = 0x2a1c12, hairStyle = 'spiky', eyes = {}, headband = null, accent, face = null, tint } = {}) {
    this.body = new Body({ gi, skin, hair, belt: BELTS[belt].color, hairStyle, eyes, headband, accent, face, tint });
    this.group = this.body.group;
    this.cur = new Rig();
    this.from = new Rig();
    this.to = new Rig();
    this.work = new Rig();
    this.t = 1;
    this.dur = 1;
    this.lift = 0;
    this.struggle = 0;
    this.fatigue = 0;
    this.tapping = false;
    this.mood = 'calm';
    this.breath = 0;
    this.blinkT = 2 + Math.random() * 3;
    this.phase = Math.random() * 10;
    this.breathT = Math.random() * 6;

    this.j = {
      P: new V3(), C: new V3(), N: new V3(), head: new V3(),
      sh: [new V3(), new V3()], el: [new V3(), new V3()], ha: [new V3(), new V3()],
      hip: [new V3(), new V3()], kn: [new V3(), new V3()], an: [new V3(), new V3()],
    };
    this.setBelt(belt);
  }

  setBelt(belt) {
    this.body.setBelt(BELTS[belt].color, belt === 'black' ? 0xb3261e : BELTS[belt].color);
  }

  snapTo(rig) {
    this.cur.copy(rig);
    this.from.copy(rig);
    this.to.copy(rig);
    this.t = 1;
    this.lift = 0;
    this.body.resetCloth();
  }

  setTarget(rig, dur = 0.6, lift = 0, flow = null) {
    this.from.copy(this.cur);
    this.to.copy(rig);
    this.t = 0;
    this.dur = Math.max(0.01, dur);
    this.lift = lift;
    this.flow = flow;
  }

  get moving() {
    return this.t < 1;
  }

  update(dt, time) {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / this.dur);
      const e = this.flow ? FLOW[this.flow](this.t) : ease(this.t);
      Rig.lerp(this.from, this.to, e, this.cur);
      if (this.lift) this.cur.p.y += this.lift * Math.sin(Math.PI * Math.min(1, Math.max(0, e)));
    }
    this.solve(time, dt);
  }

  // Pose the skeleton. Geometry is rebuilt separately by commit(), after the
  // contact solver has had its say.
  solve(time, dt = 0) {
    this.solveTorso(time, dt);
    this.solveLimbs();
  }

  solveTorso(time, dt) {
    const w = this.work.copy(this.cur);
    const j = this.j;
    const ph = this.phase;
    const s = this.struggle;

    // Breathing speeds up and deepens with fatigue and effort
    this.breathT += dt * (1.7 + 2.6 * this.fatigue + 1.2 * s);
    const breath = Math.sin(this.breathT);
    const depth = 1 + 1.6 * this.fatigue;
    w.p.y += 0.003 * breath * depth;
    _q1.setFromAxisAngle(X_AXIS, -0.014 * breath * depth + s * 0.05 * Math.sin(time * 15 + ph));
    w.cq.multiply(_q1);
    if (s > 0) {
      w.p.x += s * 0.012 * Math.sin(time * 21 + ph * 2);
      w.p.z += s * 0.012 * Math.sin(time * 17 + ph * 3);
      _q1.setFromAxisAngle(Z_AXIS, s * 0.05 * Math.sin(time * 13 + ph));
      w.cq.multiply(_q1);
      w.hq.multiply(_q1);
    }
    if (this.tapping) w.hand[1].y += 0.07 * Math.abs(Math.sin(time * 16));
    if (w.p.y < 0.118) w.p.y = 0.118;

    j.P.copy(w.p);
    j.C.set(0, DIM.abdomen, 0).applyQuaternion(w.pq).add(j.P);
    j.N.set(0, DIM.chest, 0).applyQuaternion(w.cq).add(j.C);
    if (j.C.y < 0.118) {
      j.N.y += 0.118 - j.C.y;
      j.C.y = 0.118;
    }
    if (j.N.y < 0.1) j.N.y = 0.1;
    j.head.set(0, DIM.neck + DIM.headR, 0).applyQuaternion(w.hq).add(j.N);
    if (j.head.y < DIM.headR + 0.012) j.head.y = DIM.headR + 0.012;

    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      j.sh[i].set(side * DIM.shoulderX, DIM.shoulderY, 0).applyQuaternion(w.cq).add(j.C);
      if (j.sh[i].y < 0.075) j.sh[i].y = 0.075;
      j.hip[i].set(side * DIM.hipX, DIM.hipY, 0).applyQuaternion(w.pq).add(j.P);
      if (j.hip[i].y < 0.1) j.hip[i].y = 0.1;
    }
    this.breath = breath * depth;
  }

  solveLimbs() {
    const w = this.work;
    const j = this.j;
    for (let i = 0; i < 2; i++) {
      _t1.copy(w.hand[i]).applyQuaternion(w.cq).add(j.C);
      _t2.copy(w.elbow[i]).applyQuaternion(w.cq);
      solveIK(j.sh[i], _t1, DIM.upperArm, DIM.foreArm, _t2, j.el[i], j.ha[i], 0.062, 0.04);

      _t1.copy(w.foot[i]).applyQuaternion(w.pq).add(j.P);
      _t2.copy(w.knee[i]).applyQuaternion(w.pq);
      solveIK(j.hip[i], _t1, DIM.thigh, DIM.shin, _t2, j.kn[i], j.an[i], 0.078, 0.06);
    }
  }

  // Rebuild the visible body around the current joints.
  commit(dt = 0) {
    // Blink now and then; otherwise the face follows the fighter's mood
    this.blinkT -= dt;
    if (this.blinkT < -0.11) this.blinkT = 2.2 + Math.random() * 3.5;
    this.body.setFace(this.mood === 'calm' && this.blinkT < 0 ? 'blink' : this.mood);
    this.body.update(this.j, this.work, dt, this.breath);
  }
}
