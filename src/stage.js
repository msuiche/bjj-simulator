import * as THREE from 'three';
import {
  woodTexture, plasterTexture, tatamiTextures, shojiTexture, scrollTexture, beamTexture, skyTexture, cookieTexture, softDot,
} from './textures.js';

// The dojo: a timber hall with tatami, a wall of tall lattice windows on the
// -Z side that the low sun comes through, shoji on the opposite wall, a
// kamiza with a scroll, and paper lanterns.

const R = 7; // half room size
const H = 4.4; // ceiling height
const WIN_LO = 1.02;
const WIN_HI = 4.0;
const WIN_ROWS = 5;
const WIN_COLS = 3;
const BAR = 0.045;

// Sun direction (travelling into the room and down).
export const SUN_DIR = new THREE.Vector3(0.1, -0.3, 1).normalize();

// 1 where sunlight passes the window wall at (x, y), 0 where timber blocks it.
function inWindow(x, y) {
  if (y < WIN_LO || y > WIN_HI || Math.abs(x) > R) return 0;
  const lx = x - Math.round(x / 2) * 2;
  if (Math.abs(lx) > 0.92) return 0;
  const cu = ((lx + 0.92) / 1.84) * WIN_COLS;
  const cv = ((y - WIN_LO) / (WIN_HI - WIN_LO)) * WIN_ROWS;
  const du = Math.abs(cu - Math.round(cu)) * (1.84 / WIN_COLS);
  const dv = Math.abs(cv - Math.round(cv)) * ((WIN_HI - WIN_LO) / WIN_ROWS);
  if (du < BAR / 2 || dv < BAR / 2) return 0;
  return 1;
}

export function buildStage() {
  const group = new THREE.Group();
  const noAO = [];

  const floorTex = woodTexture({ tone: [164, 112, 66], planks: 10, seed: 2 }, [11.6, 5.8]);
  const darkTex = woodTexture({ tone: [70, 44, 27], planks: 3, seed: 5, contrast: 0.7 }, [1, 1]);
  const mats = {
    floor: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.34, metalness: 0 }),
    dark: new THREE.MeshStandardMaterial({ map: darkTex, roughness: 0.55 }),
    darker: new THREE.MeshStandardMaterial({ map: darkTex, color: 0xc4a88c, roughness: 0.7 }),
    plaster: new THREE.MeshStandardMaterial({ map: plasterTexture([4, 1.5]), roughness: 0.95 }),
  };

  const box = (w, h, d, x, y, z, mat, receive = true) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.receiveShadow = receive;
    group.add(m);
    return m;
  };

  // ----- floor and tatami -----
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  group.add(floor);

  const tt = tatamiTextures();
  const tatamiMat = new THREE.MeshStandardMaterial({ map: tt.map, normalMap: tt.normal, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.82 });
  const spots = [];
  for (let ix = 0; ix < 4; ix++) {
    for (let iz = 0; iz < 4; iz++) {
      const bx = -3 + ix * 2;
      const bz = -3 + iz * 2;
      if ((ix + iz) % 2 === 0) spots.push([bx - 0.5, bz, 0, 0], [bx + 0.5, bz, 0, 0]);
      else spots.push([bx, bz - 0.5, 1, 0], [bx, bz + 0.5, 1, 0]);
    }
  }
  for (let i = -4; i <= 4; i += 2) spots.push([i, -4.5, 1, 1], [i, 4.5, 1, 1]);
  for (let i = -3; i <= 3; i += 2) spots.push([-4.5, i, 0, 1], [4.5, i, 0, 1]);
  const tatami = new THREE.InstancedMesh(new THREE.BoxGeometry(0.994, 0.05, 1.994), tatamiMat, spots.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let seed = 9;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  spots.forEach(([x, z, rot, ring], i) => {
    dummy.position.set(x, -0.025, z);
    dummy.rotation.set(0, rot ? Math.PI / 2 : 0, 0);
    dummy.updateMatrix();
    tatami.setMatrixAt(i, dummy.matrix);
    const v = 0.93 + rnd() * 0.12;
    if (ring) col.setRGB(0.5 * v, 0.17 * v, 0.13 * v);
    else col.setRGB(0.78 * v, 0.66 * v, 0.38 * v + rnd() * 0.03);
    tatami.setColorAt(i, col);
  });
  tatami.receiveShadow = true;
  group.add(tatami);

  // ----- walls -----
  // Each wall is described in its own frame: u runs along it, the room is on +n.
  const walls = [
    { n: [0, 0, 1], at: -R, kind: 'windows' },
    { n: [0, 0, -1], at: R, kind: 'shoji' },
    { n: [1, 0, 0], at: -R, kind: 'kamiza' },
    { n: [-1, 0, 0], at: R, kind: 'plain' },
  ];
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTexture(), color: new THREE.Color(2.5, 2.15, 1.65) });
  const shojiMat = new THREE.MeshBasicMaterial({ map: shojiTexture(), color: new THREE.Color(0.95, 0.8, 0.62) });

  for (const wl of walls) {
    const wg = new THREE.Group();
    // Local frame: x along the wall, z toward the room
    if (wl.n[2] === 1) wg.position.set(0, 0, wl.at);
    else if (wl.n[2] === -1) {
      wg.position.set(0, 0, wl.at);
      wg.rotation.y = Math.PI;
    } else if (wl.n[0] === 1) {
      wg.position.set(wl.at, 0, 0);
      wg.rotation.y = Math.PI / 2;
    } else {
      wg.position.set(wl.at, 0, 0);
      wg.rotation.y = -Math.PI / 2;
    }
    group.add(wg);
    const wbox = (w, h, d, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      wg.add(m);
      return m;
    };
    const wplane = (w, h, x, y, z, mat) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      wg.add(m);
      return m;
    };

    // posts and beams shared by every wall
    for (let x = -R; x <= R; x += 2) wbox(0.16, H + 0.05, 0.16, x, H / 2 - 0.025, 0.06, mats.dark);
    wbox(R * 2, 0.16, 0.14, 0, H - 0.2, 0.06, mats.dark);
    wbox(R * 2, 0.07, 0.2, 0, 0.985, 0.08, mats.dark);
    wbox(R * 2, 1.0, 0.06, 0, 0.45, 0.02, mats.darker);

    if (wl.kind === 'windows') {
      wplane(R * 2, WIN_HI - WIN_LO, 0, (WIN_HI + WIN_LO) / 2, -0.02, skyMat);
      wbox(R * 2, 0.12, 0.12, 0, WIN_HI + 0.06, 0.05, mats.dark);
      for (let b = -3; b <= 3; b++) {
        const cx = b * 2;
        for (let c = 1; c < WIN_COLS; c++) wbox(BAR, WIN_HI - WIN_LO, 0.05, cx - 0.92 + (c * 1.84) / WIN_COLS, (WIN_HI + WIN_LO) / 2, 0.03, mats.dark);
        for (let r = 1; r < WIN_ROWS; r++) wbox(1.84, BAR, 0.05, cx, WIN_LO + (r * (WIN_HI - WIN_LO)) / WIN_ROWS, 0.03, mats.dark);
      }
      wplane(R * 2, H - WIN_HI, 0, (H + WIN_HI) / 2, 0, mats.plaster);
    } else if (wl.kind === 'shoji') {
      wbox(R * 2, 0.1, 0.12, 0, 2.6, 0.05, mats.dark);
      for (let b = -3; b <= 3; b++) {
        for (const s of [-0.46, 0.46]) wplane(0.9, 1.55, b * 2 + s, 1.8, 0.01, shojiMat);
      }
      wplane(R * 2, H - 2.6, 0, (H + 2.6) / 2, 0, mats.plaster);
      wplane(R * 2, 1.7, 0, 1.8, -0.01, mats.dark);
    } else {
      wplane(R * 2, H - 0.95, 0, (H + 0.95) / 2, 0, mats.plaster);
      wbox(R * 2, 0.1, 0.1, 0, 2.6, 0.04, mats.dark);
    }

    if (wl.kind === 'kamiza') {
      // alcove with the scroll
      wbox(1.5, 0.08, 0.32, 0, 1.03, 0.2, mats.dark);
      wbox(1.5, 0.07, 0.12, 0, 3.05, 0.08, mats.dark);
      const scroll = wplane(0.62, 1.66, 0, 2.08, 0.035, new THREE.MeshStandardMaterial({ map: scrollTexture(), roughness: 0.9 }));
      scroll.receiveShadow = false;
      for (const y of [1.25, 2.91]) {
        const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 10), mats.dark);
        rod.rotation.z = Math.PI / 2;
        rod.position.set(0, y, 0.05);
        wg.add(rod);
      }
      // belt rack
      wbox(1.3, 0.05, 0.07, 3.6, 2.2, 0.07, mats.dark);
      [0xe9e6dc, 0x1c46b0, 0x5b2a8c, 0x5a3519, 0x141414].forEach((c, i) => {
        const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 });
        wbox(0.05, 0.95, 0.012, 3.6 - 0.48 + i * 0.24, 1.72, 0.085, m);
        wbox(0.05, 0.8, 0.012, 3.6 - 0.48 + i * 0.24 + 0.055, 1.795, 0.095, m);
      });
      // name plaques
      const plaque = new THREE.MeshStandardMaterial({ color: 0xcaa878, roughness: 0.7 });
      for (let r = 0; r < 3; r++) for (let c = 0; c < 9; c++) wbox(0.075, 0.26, 0.012, -3.9 + c * 0.11, 2.3 - r * 0.32, 0.07, plaque);
      wbox(1.1, 0.04, 0.05, -3.46, 2.47, 0.07, mats.dark);
    }
    if (wl.kind === 'plain') {
      // sliding entrance doors
      for (const x of [-0.92, 0.92]) wbox(1.8, 2.4, 0.05, x, 1.25, 0.05, mats.dark);
    }
  }

  // ----- ceiling -----
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), mats.darker);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = H;
  group.add(ceil);
  for (let z = -6; z <= 6; z += 2) box(R * 2, 0.26, 0.18, 0, H - 0.13, z, mats.dark, false);
  for (const x of [-3.5, 3.5]) box(0.24, 0.34, R * 2, x, H - 0.4, 0, mats.dark, false);

  // ----- lanterns -----
  const paper = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.7, 0.85) });
  const lanterns = [];
  for (const [x, z] of [[-3.5, -3.2], [3.5, -3.2], [-3.5, 3.2], [3.5, 3.2]]) {
    const lg = new THREE.Group();
    lg.position.set(x, 3.0, z);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.46, 20, 1, true), paper);
    const capGeo = new THREE.CylinderGeometry(0.185, 0.185, 0.03, 20);
    const top = new THREE.Mesh(capGeo, mats.dark);
    top.position.y = 0.24;
    const bottom = new THREE.Mesh(capGeo, mats.dark);
    bottom.position.y = -0.24;
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.8, 6), mats.dark);
    cord.position.y = 0.64;
    lg.add(shade, top, bottom, cord);
    const light = new THREE.PointLight(0xffb870, 7, 11, 2);
    light.position.y = -0.1;
    lg.add(light);
    group.add(lg);
    lanterns.push({ light, base: 7, phase: x + z });
  }

  // ----- sun through the windows -----
  const target = new THREE.Vector3(0, 0.6, 0.2);
  const sunPos = target.clone().addScaledVector(SUN_DIR, -22);
  const angle = 0.3;
  const sun = new THREE.SpotLight(0xffd6a0, 6.4, 0, angle, 0.25, 0);
  sun.position.copy(sunPos);
  sun.target.position.copy(target);
  sun.map = cookieTexture(sunPos, target, angle, -R, inWindow, 1024);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 12;
  sun.shadow.camera.far = 34;
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 3;
  group.add(sun, sun.target);

  group.add(new THREE.HemisphereLight(0xffeedd, 0x3a2c22, 0.3));
  const fill = new THREE.DirectionalLight(0xdfe6ff, 0.3);
  fill.position.set(5, 5, 7);
  group.add(fill);

  // ----- light beams and dust -----
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTexture(WIN_ROWS), transparent: true, opacity: 0.02, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const k = 1 / -SUN_DIR.y;
  for (let b = -2; b <= 2; b++) {
    for (let c = 0; c < WIN_COLS; c++) {
      const x0 = b * 2 - 0.92 + ((c + 0.5) * 1.84) / WIN_COLS;
      const A = new THREE.Vector3(x0, WIN_LO, -R + 0.05);
      const B = new THREE.Vector3(x0, WIN_HI, -R + 0.05);
      const A2 = A.clone().addScaledVector(SUN_DIR, WIN_LO * k);
      const B2 = B.clone().addScaledVector(SUN_DIR, WIN_HI * k);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([A.x, A.y, A.z, B.x, B.y, B.z, B2.x, B2.y, B2.z, A2.x, A2.y, A2.z], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      const m = new THREE.Mesh(g, beamMat);
      m.renderOrder = 5;
      group.add(m);
      noAO.push(m);
    }
  }

  const DUST = 700;
  const dustPos = new Float32Array(DUST * 3);
  const dustSeed = [];
  for (let i = 0; i < DUST; i++) {
    const x = (rnd() * 2 - 1) * 5;
    const y = WIN_LO + rnd() * (WIN_HI - WIN_LO);
    const t = rnd() * y * k * 0.96;
    dustSeed.push([x + SUN_DIR.x * t, y + SUN_DIR.y * t, -R + SUN_DIR.z * t, rnd() * 6.28, 0.4 + rnd()]);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      map: softDot(), size: 0.022, sizeAttenuation: true, transparent: true, opacity: 0.55,
      color: new THREE.Color(1.6, 1.3, 0.95), blending: THREE.AdditiveBlending, depthWrite: false,
    }),
  );
  dust.frustumCulled = false;
  group.add(dust);

  function update(time) {
    for (let i = 0; i < DUST; i++) {
      const s = dustSeed[i];
      dustPos[i * 3] = s[0] + Math.sin(time * 0.11 * s[4] + s[3]) * 0.18;
      dustPos[i * 3 + 1] = s[1] + Math.sin(time * 0.07 * s[4] + s[3] * 2) * 0.12 - ((time * 0.012 * s[4]) % 0.3);
      dustPos[i * 3 + 2] = s[2] + Math.cos(time * 0.09 * s[4] + s[3]) * 0.18;
    }
    dustGeo.attributes.position.needsUpdate = true;
    for (const l of lanterns) l.light.intensity = l.base * (1 + 0.035 * Math.sin(time * 7.3 + l.phase) + 0.02 * Math.sin(time * 17.1 + l.phase * 3));
  }

  return { group, sun, noAO, update };
}
