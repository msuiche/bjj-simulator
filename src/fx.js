import * as THREE from 'three';

// Anime-style motion effects: speed trails behind fast hands and feet, and a
// shockwave ring on the mat when a body lands.

const N = 12; // points kept per trail
const _side = new THREE.Vector3();
const _seg = new THREE.Vector3();
const _view = new THREE.Vector3();

class Trail {
  constructor(color) {
    this.pts = [];
    this.heat = [];
    this.color = new THREE.Color(color);
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(N * 2 * 3);
    this.col = new Float32Array(N * 2 * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.col, 3).setUsage(THREE.DynamicDrawUsage));
    const idx = [];
    for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }),
    );
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  update(p, dt, camera, on) {
    const last = this.pts[this.pts.length - 1];
    const d = last ? last.distanceTo(p) : 0;
    // a snap to a new pose is not motion
    if (!last || d > 0.5 || !on) {
      this.pts.length = 0;
      this.heat.length = 0;
    }
    if (!on) {
      this.mesh.visible = false;
      return;
    }
    if (dt > 0) {
      const speed = d / dt;
      const heat = Math.min(1, Math.max(0, (speed - 1.6) / 2.6));
      this.pts.push(p.clone());
      this.heat.push(heat);
      if (this.pts.length > N) {
        this.pts.shift();
        this.heat.shift();
      }
    }
    const n = this.pts.length;
    let any = false;
    for (let i = 0; i < N; i++) {
      const k = Math.min(i, n - 1);
      const a = this.pts[Math.max(0, k - 1)];
      const b = this.pts[k];
      let w = 0;
      let c = 0;
      if (n > 1 && i < n) {
        _seg.subVectors(b, a);
        _view.subVectors(camera.position, b);
        _side.crossVectors(_seg, _view);
        const f = i / (n - 1);
        if (_side.lengthSq() > 1e-10) {
          w = 0.006 + 0.03 * f;
          _side.setLength(w);
        } else _side.set(0, 0, 0);
        c = this.heat[k] * f * f * 0.85;
        if (c > 0.02) any = true;
      } else _side.set(0, 0, 0);
      const q = b || p;
      this.pos.set([q.x - _side.x, q.y - _side.y, q.z - _side.z, q.x + _side.x, q.y + _side.y, q.z + _side.z], i * 6);
      this.col.set([this.color.r * c, this.color.g * c, this.color.b * c, this.color.r * c, this.color.g * c, this.color.b * c], i * 6);
    }
    this.mesh.visible = any;
    if (any) {
      this.mesh.geometry.attributes.position.needsUpdate = true;
      this.mesh.geometry.attributes.color.needsUpdate = true;
    }
  }
}

export class MotionFx {
  constructor(scene, fighters, colors) {
    this.fighters = fighters;
    this.trails = fighters.map((f, i) => [0, 1, 2, 3].map(() => new Trail(colors[i])));
    this.meshes = [];
    for (const set of this.trails) for (const t of set) {
      scene.add(t.mesh);
      this.meshes.push(t.mesh);
    }
    // shockwave rings
    this.rings = [0, 1].map(() => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.86, 1, 64),
        new THREE.MeshBasicMaterial({ color: 0xfff1d0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      scene.add(m);
      this.meshes.push(m);
      return { m, t: 1 };
    });
  }

  shock(x, z, power = 1) {
    const r = this.rings.find((q) => q.t >= 1) || this.rings[0];
    r.t = 0;
    r.power = power;
    r.m.position.set(x, 0.012, z);
    r.m.visible = true;
  }

  update(dt, camera, trailsOn) {
    this.fighters.forEach((f, i) => {
      const j = f.j;
      const pts = [j.ha[0], j.ha[1], j.an[0], j.an[1]];
      for (let k = 0; k < 4; k++) this.trails[i][k].update(pts[k], dt, camera, trailsOn);
    });
    for (const r of this.rings) {
      if (r.t >= 1) continue;
      r.t = Math.min(1, r.t + dt / 0.5);
      const e = 1 - (1 - r.t) * (1 - r.t);
      r.m.scale.setScalar(0.25 + e * (0.9 + 0.7 * r.power));
      r.m.material.opacity = 0.75 * (1 - r.t) * (1 - r.t) * r.power;
      if (r.t >= 1) r.m.visible = false;
    }
  }
}
